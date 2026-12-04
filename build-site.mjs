// Packs the site at Docker build time (never at runtime). Reads the untouched
// source tree, writes dist/ with at most: index.html (tiny loader), g.bin
// (the whole page, compressed, small images included) and the larger
// images/sounds the page references. Options: ONLY_USED, WEBP, INLINE_MAX.
import { transformSync } from 'esbuild';
import { execFileSync } from 'child_process';
import fs from 'fs';

fs.mkdirSync('dist', { recursive: true });
let html = fs.readFileSync('index.html', 'utf8');

// 1. CSS: minify and inline into index.html (one file less).
const cssTag = '<link rel="stylesheet" href="css/style.css">';
if (!html.includes(cssTag)) throw new Error('stylesheet tag not found');
const css = transformSync(fs.readFileSync('css/style.css', 'utf8'), { loader: 'css', minify: true }).code.trim();
html = html.replace(cssTag, () => `<style>${css}</style>`);

// 2. JS: join the <script> files in their index.html order (later files use
//    globals of earlier ones), minify, and inline as one <script>.
const scriptRe = /\s*<script src="js\/([\w-]+\.js)"><\/script>/g;
const scripts = [...html.matchAll(scriptRe)].map(m => m[1]);
if (!scripts.length) throw new Error('no scripts found');
const js = transformSync(scripts.map(f => fs.readFileSync('js/' + f, 'utf8')).join('\n;\n'),
  { loader: 'js', minify: true, format: 'iife', target: 'es2020' }).code.trim();
if (js.includes('</script')) throw new Error('cannot inline: JS contains </script');
let first = true;
html = html.replace(scriptRe, () => (first ? ((first = false), `<script>${js}</script>`) : ''));

// 3. Assets: every "assets/..." string in the page is either a file
//    ("assets/player/Punk_run.png") or the start of a name built in JS
//    ("assets/mascot/cat_" + mood + ".png" -> every file starting like that).
//    Only those files are shipped, flattened ("mascot_cat_happy.png"), because
//    every file and folder costs at least one 4 KiB disk block.
const assets = fs.readdirSync('assets', { recursive: true })
  .map(f => f.split('\\').join('/')).filter(f => fs.statSync('assets/' + f).isFile());
const shipped = new Set();

// Option A (ONLY_USED=1): for a name built in JS, ship only the files whose
// variable part appears as a string in the code: with "cat_" and ".png" in the
// code, "cat_happy.png" is shipped only if "happy" (or "cat_happy.png") is too.
const ONLY_USED = process.env.ONLY_USED === '1';
const literals = new Set([...html.matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g)].map(m => m[2]));
const inventionYears = new Set();
// Les années sont des données numériques, mais servent à construire les chemins PNG.
for (const f of scripts) {
  const source = fs.readFileSync('js/' + f, 'utf8');
  for (const match of source.matchAll(/\byear\s*:\s*(\d{4})/g)) {
    inventionYears.add(match[1]);
  }
}
const isUsed = rest => {
  const inventionImage = /^(\d{4})\.png$/.exec(rest);
  if (inventionImage && inventionYears.has(inventionImage[1])) return true;
  if (literals.has(rest)) return true;
  // rest = (string in code) + mood + (string in code), e.g. "cat_" + "eyes" + ".png".
  // Every prefix/suffix pair is tried on its own: stripping one after the other
  // could also eat into the mood ("cat_" then "e" turns "eyes" into "yes").
  const pre = ['', ...[...literals].filter(l => l && rest.startsWith(l))];
  const suf = ['', ...[...literals].filter(l => l && rest.endsWith(l))];
  return pre.some(p => suf.some(s => (p || s) && p.length + s.length < rest.length &&
    literals.has(rest.slice(p.length, rest.length - s.length))));
};
if (ONLY_USED) {
  // A mood may be a variable (item.expression, exitExpression) as long as each
  // mood is written in full as a string somewhere ('sad', not 's' + 'ad'):
  // those strings decide which cat images ship. Building the name -> error.
  for (const f of scripts) {
    const src = fs.readFileSync('js/' + f, 'utf8');
    for (const m of src.matchAll(/MascotteCat\.show\s*\(/g)) {
      const mood = splitArgs(src, m.index + m[0].length)[1];
      if (mood && /\+|\$\{/.test(mood))
        throw new Error(`js/${f}: MascotteCat.show(..., ${mood}) - write each mood in full ('happy'), do not build it, so the build knows which cat image to ship`);
    }
  }
}

// Names may be URL-encoded in the code ("Track%20Lab.mp3" = "Track Lab.mp3").
// Shipped names get "_" for "/" and spaces, so URLs never need encoding.
const flat = f => f.replace(/[\/ ]/g, '_');
html = html.replace(/assets\/([\w.%\/-]*)/g, (_, encodedRef) => {
  const ref = decodeURIComponent(encodedRef);
  let hits = assets.includes(ref) ? [ref] : assets.filter(f => f.startsWith(ref));
  if (ONLY_USED && !assets.includes(ref)) hits = hits.filter(f => isUsed(f.slice(ref.length)));
  if (!hits.length) console.warn(`WARNING: "assets/${ref}" matches no file in assets/`);
  hits.forEach(f => shipped.add(f));
  return flat(ref);
});
for (const f of shipped) fs.copyFileSync('assets/' + f, 'dist/' + flat(f));
console.log('assets shipped: ' + [...shipped].sort().join(', '));

// Renames a shipped file everywhere the code names it in full.
const renameRef = (from, to) => {
  html = html.replace(new RegExp(`(['"(])${from.replace(/[.]/g, '\\.')}(?=['")])`, 'g'), (_, q) => q + to);
};
const size = f => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
  '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim().split(',').map(Number);

// Option B (WEBP=1): convert every PNG to WebP and point the code at .webp.
//   palette PNGs (pixel-art sprites) -> lossless WebP (pixels unchanged)
//   other PNGs (the mascot, photos)  -> lossy WebP quality 85, alpha kept lossless
// MAX_PX: photos (not pixel art) are shrunk so their longest side is at most
// MAX_PX, or the size given below for images drawn much smaller on screen
// (4x their on-screen size, so they stay sharp on high-DPI screens).
const MAX_PX = Number(process.env.MAX_PX || 0);
const maxPx = { lampe_morse_on: 512, lampe_morse_off: 512, 'key-user-cutout': 256 };
if (process.env.WEBP === '1') {
  for (const f of fs.readdirSync('dist').filter(f => /\.(png|webp)$/.test(f))) {
    const src = 'dist/' + f, name = f.replace(/\.\w+$/, ''), dst = `dist/${name}.webp`;
    const palette = f.endsWith('.png') && fs.readFileSync(src)[25] === 3;
    const [w, h] = size(src), limit = maxPx[name] || MAX_PX;
    const resize = !palette && limit && Math.max(w, h) > limit ? ['-resize', ...(w >= h ? [limit, 0] : [0, limit]).map(String)] : [];
    if (f.endsWith('.webp') && !resize.length) continue;   // already WebP, right size
    execFileSync('cwebp', ['-quiet', ...(palette ? ['-lossless', '-z', '9'] : ['-q', '85', '-m', '6', '-alpha_q', '100']), ...resize, src, '-o', dst + '.tmp']);
    fs.unlinkSync(src);
    fs.renameSync(dst + '.tmp', dst);
    if (resize.length) console.log(`resized ${f}: ${w}x${h} -> longest side ${limit}px`);
  }
  html = html.replace(/\.png\b/g, '.webp');
}

// Option D (MEDIA=1): re-encode sound and video, which are most of the site.
//   music/sounds -> Opus 48 kbps in .webm (the code is pointed at the new name)
//   video        -> 640 px wide max (the intro window is 320 px), H.264 + mono AAC 48 kbps
// MUSIC=0: each music/sound becomes 1 s of silence (~300 B, then inlined into
// g.bin by option C): the game stays silent but nothing 404s or breaks.
if (process.env.MEDIA === '1') {
  const ffmpeg = args => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);
  for (const f of fs.readdirSync('dist')) {
    const src = 'dist/' + f, name = f.replace(/\.\w+$/, '');
    if (/\.(mp3|wav|ogg|m4a)$/.test(f)) {
      ffmpeg(process.env.MUSIC === '0'
        ? ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', '1', '-map_metadata', '-1', '-c:a', 'libopus', '-b:a', '6k', `dist/${name}.webm`]
        : ['-i', src, '-vn', '-map_metadata', '-1', '-c:a', 'libopus', '-b:a', '48k', `dist/${name}.webm`]);
      fs.unlinkSync(src);
      renameRef(f, name + '.webm');
    } else if (f.endsWith('.mp4')) {   // remove_types=6: drop the encoder's info text (SEI)
      ffmpeg(['-i', src, '-map_metadata', '-1', '-vf', "scale='min(640,iw)':-2", '-c:v', 'libx264', '-preset', 'veryslow',
        '-crf', '32', '-c:a', 'aac', '-b:a', '48k', '-ac', '1', '-bsf:v', 'filter_units=remove_types=6', '-movflags', '+faststart', 'dist/tmp.mp4']);
      fs.renameSync('dist/tmp.mp4', src);
    } else continue;
    console.log('re-encoded ' + f);
  }
}

// Option C (INLINE_MAX=bytes): every file on disk costs at least one 4 KiB
// block, even a 64-byte tile. Files smaller than INLINE_MAX whose name the code
// writes in full ('Punk_run.webp', not 'cat_' + mood) go inside g.bin as
// data: URIs instead. Names built in JS (mascot moods, inventions) stay files.
// (With WEBP=0, inlined PNGs skip the pngquant/oxipng pass of the Dockerfile.)
const INLINE_MAX = Number(process.env.INLINE_MAX || 0);
const mime = { webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', jpg: 'image/jpeg',
  gif: 'image/gif', webm: 'audio/webm', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav' };
for (const f of INLINE_MAX ? fs.readdirSync('dist') : []) {
  const type = mime[f.split('.').pop()];
  if (!type || fs.statSync('dist/' + f).size >= INLINE_MAX) continue;
  const ref = new RegExp(`(['"(])${f.replace(/[.]/g, '\\.')}(?=['")])`, 'g');
  if (!ref.test(html)) continue;            // only reached through a built name
  const uri = `data:${type};base64,` + fs.readFileSync('dist/' + f).toString('base64');
  html = html.replace(ref, (_, quote) => quote + uri);
  fs.unlinkSync('dist/' + f);
  console.log('inlined into g.bin: ' + f);
}

function splitArgs(src, i) {               // split "a, b)" at top-level commas
  const args = []; let depth = 0, q = null, cur = '';
  for (; i < src.length; i++) {
    const c = src[i];
    if (q) { cur += c; if (c === '\\') cur += src[++i]; else if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; cur += c; continue; }
    if ('([{'.includes(c)) depth++;
    if (')]}'.includes(c)) { if (depth === 0) break; depth--; }
    if (c === ',' && depth === 0) { args.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  args.push(cur.trim());
  return args;
}

if (!/^<!doctype html>/i.test(html.trimStart())) throw new Error('doctype lost');
if (!/<head>\s*<meta charset="utf-8">/.test(html)) throw new Error('charset must stay first in <head>');

// 4. Compress the whole page with zopfli (raw deflate, 1000 iterations) into g.bin.
//    index.html becomes a ~200-byte loader: fetch g.bin, decompress it with the
//    browser's built-in DecompressionStream, and write the real page.
fs.writeFileSync('/tmp/page.html', html);
fs.writeFileSync('dist/g.bin', execFileSync('zopfli', ['--i1000', '--deflate', '-c', '/tmp/page.html']));
fs.writeFileSync('dist/index.html',
  '<!doctype html><meta charset="utf-8"><script>fetch("g.bin").then(r=>new Response(r.body.pipeThrough(' +
  'new DecompressionStream("deflate-raw"))).text()).then(h=>{document.open();document.write(h);document.close()})</script>');

console.log(fs.readdirSync('dist').map(f => `${f} ${fs.statSync('dist/' + f).size} B`).join('\n'));
