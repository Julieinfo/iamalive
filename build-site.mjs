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
  let core = rest;
  for (const l of literals) if (l && core.startsWith(l)) core = core.slice(l.length);
  for (const l of literals) if (l && core.endsWith(l)) core = core.slice(0, -l.length);
  return core !== rest && literals.has(core);
};
if (ONLY_USED) {
  // Guard: a mood chosen through a variable cannot be detected -> stop the build.
  for (const f of scripts) {
    const src = fs.readFileSync('js/' + f, 'utf8');
    for (const m of src.matchAll(/MascotteCat\.show\s*\(/g)) {
      const args = splitArgs(src, m.index + m[0].length);
      if (args.length > 1 && !/^(['"`])[\w-]*\1$/.test(args[1]))
        throw new Error(`js/${f}: MascotteCat.show(..., ${args[1]}) - the mood must be a plain string like 'happy' so the build knows which cat image to ship`);
    }
  }
}

html = html.replace(/assets\/([\w.\/-]*)/g, (_, ref) => {
  let hits = assets.includes(ref) ? [ref] : assets.filter(f => f.startsWith(ref));
  if (ONLY_USED && !assets.includes(ref)) hits = hits.filter(f => isUsed(f.slice(ref.length)));
  if (!hits.length) console.warn(`WARNING: "assets/${ref}" matches no file in assets/`);
  hits.forEach(f => shipped.add(f));
  return ref.replace(/\//g, '_');
});
for (const f of shipped) fs.copyFileSync('assets/' + f, 'dist/' + f.replace(/\//g, '_'));
console.log('assets shipped: ' + [...shipped].sort().join(', '));

// Option B (WEBP=1): convert every PNG to WebP and point the code at .webp.
//   palette PNGs (pixel-art sprites) -> lossless WebP (pixels unchanged)
//   other PNGs (the mascot)          -> lossy WebP quality 85, alpha kept lossless
if (process.env.WEBP === '1') {
  for (const f of fs.readdirSync('dist').filter(f => f.endsWith('.png'))) {
    const src = 'dist/' + f, dst = src.replace(/\.png$/, '.webp');
    const palette = fs.readFileSync(src)[25] === 3;
    execFileSync('cwebp', ['-quiet', ...(palette ? ['-lossless', '-z', '9'] : ['-q', '85', '-m', '6', '-alpha_q', '100']), src, '-o', dst]);
    fs.unlinkSync(src);
  }
  html = html.replace(/\.png\b/g, '.webp');
}

// Option C (INLINE_MAX=bytes): every file on disk costs at least one 4 KiB
// block, even a 64-byte tile. Files smaller than INLINE_MAX whose name the code
// writes in full ('Punk_run.webp', not 'cat_' + mood) go inside g.bin as
// data: URIs instead. Names built in JS (mascot moods, inventions) stay files.
// (With WEBP=0, inlined PNGs skip the pngquant/oxipng pass of the Dockerfile.)
const INLINE_MAX = Number(process.env.INLINE_MAX || 0);
const mime = { webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', jpg: 'image/jpeg',
  gif: 'image/gif', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav' };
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
