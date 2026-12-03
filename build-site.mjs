// Packs the site at Docker build time (never at runtime). Reads the untouched
// source tree, writes dist/ with at most: index.html (tiny loader), g.bin
// (the whole page, compressed) and any image/sound the page references.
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

// 3. Assets: ship only the files of assets/ the page references, flattened
//    (every file and folder costs at least one 4 KiB disk block).
html = html.replace(/assets\/([\w.-]+(?:\/[\w.-]+)*)/g, (_, p) => {
  const flat = p.replace(/\//g, '_');
  fs.copyFileSync('assets/' + p, 'dist/' + flat);
  return flat;
});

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
