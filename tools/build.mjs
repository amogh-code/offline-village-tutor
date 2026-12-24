// Builds the site and village-quilt.html (the tool in one file, no internet) from src/.
// Everything is turned into ES5, so it also runs on phones from 2017.
import { build } from 'esbuild'; import ts from 'typescript'; import { minify } from 'terser'; import { readFileSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto';
import '../src/site-words.js'; import { allWords } from '../src/words.js';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), b64 = f => 'data:font/woff;base64,' + readFileSync(new URL('../' + f, import.meta.url)).toString('base64');
const kb = s => Math.round(Buffer.byteLength(s) / 1024), sha = s => createHash('sha1').update(s).digest('hex').slice(0, 10);
async function script(entry) {
  const out = await build({ entryPoints: [entry], bundle: true, format: 'iife', write: false, target: 'es2017', charset: 'utf8', metafile: true });
  const old = ts.transpileModule(out.outputFiles[0].text, { compilerOptions: { target: ts.ScriptTarget.ES5, lib: ['es5'], ignoreDeprecations: '5.0' } }).outputText;
  return { js: (await minify(old, { ecma: 5, compress: { passes: 2 }, mangle: true, format: { ascii_only: false } })).code.replace(/<\/script/g, '<\\/script'), parts: Object.values(out.metafile.outputs)[0].inputs };
}
const css = f => read(f).replace(/\n/g, ''), faces = (a, b) => read('src/fonts.css').replace('/*Quilt*/', () => a).replace('/*QuiltK*/', () => b).replace(/\n/g, '');

// ---- the tool in one file ----
const tool = await script('src/pocket.js'), sign = read('src/signature.js').replace(/<\/script/g, '<\\/script');
const pocket = read('src/page.html').replace('<!--STYLE-->', () => '<style>' + css('src/style.css') + faces(b64('fonts/Quilt.woff'), b64('fonts/QuiltK.woff')) + '</style>').replace('<!--HOME-->', '<p id="home">The Village Quilt</p>').replace('<!--SCRIPT-->', () => '<script>window.POCKET=1;' + tool.js + '</script>').replace('<!--SIGN-->', () => '<script>' + sign + '</script>');
writeFileSync('village-quilt.html', pocket);

// ---- the site ----
const all = await script('src/app.js'), sizes = { rain: 0, words: 0, drawings: 0, engine: 0, pages: 0 };
for (const [f, v] of Object.entries(all.parts)) { const n = f.split('/').pop().replace('.js', ''); sizes[n === 'rain-data' ? 'rain' : /words/.test(n) ? 'words' : /scenes|shapes|hero|cloth|stage|mini/.test(n) ? 'drawings' : /jobs|wrong|learner|method|crop|rng|rain|game|sound|main|pocket|unpick|record/.test(n) ? 'engine' : 'pages'] += v.bytesInOutput; }
const scale = all.js.length / Object.values(all.parts).reduce((a, v) => a + v.bytesInOutput, 0); for (const k in sizes) sizes[k] = Math.round(sizes[k] * scale / 1024); // measured before the last squeeze, so scaled to the final size
sizes.letters = Math.round((readFileSync('fonts/Quilt.woff').length + readFileSync('fonts/QuiltK.woff').length) / 1024); sizes.file = kb(pocket);
const js = 'window.KB=' + JSON.stringify(sizes) + ';' + all.js, style = css('src/style.css') + css('src/site.css') + faces('fonts/Quilt.woff', 'fonts/QuiltK.woff'), v = sha(js + style);
writeFileSync('quilt.js', js); writeFileSync('quilt.css', style);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), en = allWords().en;
const fill = h => h.replace(/(<(\w+)[^>]*\sdata-t="([\w.]+)"[^>]*>)(<\/\2>)/g, (m, open, tag, k, end) => { const [a, b] = k.split('.'), w = b ? en[a][b] : en[a]; if (typeof w !== 'string') throw new Error('no words for ' + k); return open + esc(w.replace('{kb}', sizes.file)) + end; });
const PAGES = [['home', './'], ['product', 'product.html'], ['about', 'about.html'], ['made', 'made.html']], out = {};
for (const [name] of PAGES) {
  const src = read('src/site/' + (name === 'home' ? 'index' : name) + '.html'), info = Object.fromEntries(src.match(/<!--(.*?)-->/)[1].split(' | ').map(s => { const i = s.indexOf(':'); return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }));
  const nav = PAGES.map(([n, href], i) => `<a class="peg" data-c="${n}" href="${href}"${n === name ? ' aria-current="page"' : ''}><span data-t="nav.${i}"></span></a>`).join('');
  // old links carried a question mark or a hash, and belong to the tool now
  const head = name === 'home' ? `<script>(function(l){if(l.hash==='#how')l.replace('made.html');else if(l.search.length>1||l.hash.length>1)l.replace('play.html'+l.search+l.hash)})(location)</script>\n` : '';
  out[name === 'home' ? 'index.html' : name + '.html'] = fill(read('src/site/shell.html').replace('{{nav}}', nav).replace('{{main}}', () => src.replace(/<!--.*?-->\s*/, '')).replace('{{head}}', () => head).replace(/\{\{v\}\}/g, v).replace(/\{\{page\}\}/g, name).replace(/\{\{(\w+)\}\}/g, (m, k) => info[k] || ''));
}
out['play.html'] = fill(read('src/page.html').replace('<!--STYLE-->', `<link rel="stylesheet" href="quilt.css?${v}">`).replace('<!--HOME-->', '<a id="home" href="./">The Village Quilt</a>').replace('<!--SCRIPT-->', `<script src="quilt.js?${v}"></script>`).replace('<!--SIGN-->', '<script src="https://amogh-code.github.io/signature.js" defer></script>'));
out['how.html'] = '<!DOCTYPE html><meta charset="utf-8"><title>The Village Quilt</title><meta http-equiv="refresh" content="0;url=made.html"><script>location.replace(location.hash==="#limits"?"about.html#limits":"made.html")</script><a href="made.html">How it’s made</a>\n';
for (const [f, h] of Object.entries(out)) writeFileSync(f, h);
const keep = ['./', 'product.html', 'about.html', 'made.html', 'play.html', `quilt.js?${v}`, `quilt.css?${v}`, 'fonts/Quilt.woff', 'fonts/QuiltK.woff', 'https://amogh-code.github.io/signature.js'];
writeFileSync('sw.js', `// Keeps the quilt on the phone after the first visit.
var NAME = 'quilt-${sha(JSON.stringify(out) + v)}', FILES = ${JSON.stringify(keep)};
self.addEventListener('install', function (e) { e.waitUntil(caches.open(NAME).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { if (n !== NAME && n.indexOf('quilt-') === 0) return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
function plain(u) { return u.split('#')[0].replace(/index\\.html$/, '').replace(/(\\/|\\.html)\\?.*$/, '$1'); }
self.addEventListener('fetch', function (e) {
  var r = e.request, u = r.url, own = u.indexOf(self.registration.scope) === 0; if (r.method !== 'GET' || !own && FILES.indexOf(u) < 0) return;
  if (/quilt\\.(js|css)\\?|\\.woff$/.test(u)) { e.respondWith(caches.match(r).then(function (c) { return c || fetch(r); })); return; } // these never change under one name
  if (u.indexOf('village-quilt.html') >= 0) return;
  e.respondWith(fetch(r).then(function (a) { if (a.ok) { var c = a.clone(); caches.open(NAME).then(function (s) { s.put(r.mode === 'navigate' ? plain(u) : r, c); }); } return a; }).catch(function () { return caches.match(r.mode === 'navigate' ? plain(u) : r).then(function (c) { return c || (r.mode === 'navigate' ? caches.match('./') : Response.error()); }); }));
});
`);
console.log('script', kb(js), 'KB, style', kb(style), 'KB, village-quilt.html', sizes.file, 'KB', JSON.stringify(sizes));
