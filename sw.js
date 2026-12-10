/* Offline shell: serve from cache first, so the studio opens instantly on weak coverage. */
var CACHE = 'voicelib-v10';
var FILES = ['./', './index.html'];

self.addEventListener('install', function (e) {
    self.skipWaiting();
    e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
});

self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
    if (e.request.method !== 'GET') return;
    var req = e.request;
    e.respondWith(
        caches.match(req, { ignoreSearch: true }).then(function (hit) {
            var net = fetch(req).then(function (res) {
                if (res && res.ok) {
                    var copy = res.clone();
                    caches.open(CACHE).then(function (c) { c.put(req, copy); });
                }
                return res;
            }).catch(function () { return hit || caches.match('./index.html'); });
            return hit || net;
        })
    );
});
