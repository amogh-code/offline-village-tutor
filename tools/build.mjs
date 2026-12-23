// Builds index.html (for the web) and village-quilt.html (one file, no internet) from src/.
// Everything is turned into ES5, so it also runs on phones from 2016.
import { build } from 'esbuild'; import ts from 'typescript'; import { minify } from 'terser'; import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { createHash } from 'node:crypto';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), b64 = f => 'data:font/woff;base64,' + readFileSync(new URL('../' + f, import.meta.url)).toString('base64');
const out = await build({ entryPoints: ['src/main.js'], bundle: true, format: 'iife', write: false, target: 'es2017', charset: 'utf8' });
const old = ts.transpileModule(out.outputFiles[0].text, { compilerOptions: { target: ts.ScriptTarget.ES5, lib: ['es5'], ignoreDeprecations: '5.0' } }).outputText;
const js = (await minify(old, { ecma: 5, compress: { passes: 2 }, mangle: true, format: { ascii_only: false } })).code.replace(/<\/script/g, '<\\/script');
const css = read('src/style.css').replace(/\n/g, ''), fonts = read('src/fonts.css').replace('/*Quilt*/', () => b64('fonts/Quilt.woff')).replace('/*QuiltK*/', () => b64('fonts/QuiltK.woff')).replace(/\n/g, '');
const sign = read('src/signature.js');
const page = (extra, tail) => read('src/page.html').replace('/*CSS*/', () => css).replace('/*FONTS*/', () => fonts).replace('/*JS*/', () => extra + js).replace('<!--SIGN-->', () => tail);
const pocket = page('window.POCKET=1;', '<script>' + sign.replace(/<\/script/g, '<\\/script') + '</script>');
writeFileSync('village-quilt.html', pocket);
const kb = Math.round(Buffer.byteLength(pocket) / 1024);
const web = page('window.KB=' + kb + ';', '<script src="https://amogh-code.github.io/signature.js" defer></script>');
writeFileSync('index.html', web);
const v = createHash('sha1').update(web).digest('hex').slice(0, 10);
writeFileSync('sw.js', `// Keeps the quilt on the phone after the first visit.
var NAME = 'quilt-${v}', FILES = ['./', 'https://amogh-code.github.io/signature.js'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(NAME).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { if (n !== NAME && n.indexOf('quilt-') === 0) return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok && (e.request.mode === 'navigate' || FILES.indexOf(e.request.url) > 0)) { var c = r.clone(); caches.open(NAME).then(function (s) { s.put(e.request.mode === 'navigate' ? './' : e.request, c); }); } return r; }).catch(function () { return caches.match(e.request.mode === 'navigate' ? './' : e.request); }));
});
`);
console.log('index.html', Math.round(web.length / 1024), 'KB, village-quilt.html', kb, 'KB, script', Math.round(js.length / 1024), 'KB');
