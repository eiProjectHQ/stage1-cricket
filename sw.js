/* Stage 1 Cricket – the offline helper (brief G6 6.3).
   Keeps a copy of the app page so a scorer can reopen it on the same laptop
   with no reception. With reception, the page always comes fresh from the web
   (and the copy is refreshed); only with no reception is the copy used.
   It never touches the requests to the Google Sheet. */
var CACHE = 'stage1cricket-v1';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./']); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;   // the Sheet's requests go straight through
  e.respondWith(fetch(req).then(function (res) {
    if (res.ok && req.mode === 'navigate') { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put('./', copy); }); }
    return res;
  }).catch(function () {
    return caches.open(CACHE).then(function (c) { return c.match(req.mode === 'navigate' ? './' : req, { ignoreSearch: true }); });
  }));
});
