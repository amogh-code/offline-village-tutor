// Keeps the quilt on the phone after the first visit.
var NAME = 'quilt-2e26ff8e71', FILES = ['./', 'https://amogh-code.github.io/signature.js'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(NAME).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { if (n !== NAME && n.indexOf('quilt-') === 0) return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok && (e.request.mode === 'navigate' || FILES.indexOf(e.request.url) > 0)) { var c = r.clone(); caches.open(NAME).then(function (s) { s.put(e.request.mode === 'navigate' ? './' : e.request, c); }); } return r; }).catch(function () { return caches.match(e.request.mode === 'navigate' ? './' : e.request); }));
});
