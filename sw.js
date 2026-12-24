// Keeps the quilt on the phone after the first visit.
var NAME = 'quilt-ea5f556ccd', FILES = ["./","product.html","about.html","made.html","play.html","quilt.js?bbd96ae525","quilt.css?bbd96ae525","fonts/Quilt.woff","fonts/QuiltK.woff","https://amogh-code.github.io/signature.js"];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(NAME).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { if (n !== NAME && n.indexOf('quilt-') === 0) return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
function plain(u) { return u.split('#')[0].replace(/index\.html$/, '').replace(/(\/|\.html)\?.*$/, '$1'); }
self.addEventListener('fetch', function (e) {
  var r = e.request, u = r.url, own = u.indexOf(self.registration.scope) === 0; if (r.method !== 'GET' || !own && FILES.indexOf(u) < 0) return;
  if (/quilt\.(js|css)\?|\.woff$/.test(u)) { e.respondWith(caches.match(r).then(function (c) { return c || fetch(r); })); return; } // these never change under one name
  if (u.indexOf('village-quilt.html') >= 0) return;
  e.respondWith(fetch(r).then(function (a) { if (a.ok) { var c = a.clone(); caches.open(NAME).then(function (s) { s.put(r.mode === 'navigate' ? plain(u) : r, c); }); } return a; }).catch(function () { return caches.match(r.mode === 'navigate' ? plain(u) : r).then(function (c) { return c || (r.mode === 'navigate' ? caches.match('./') : Response.error()); }); }));
});
