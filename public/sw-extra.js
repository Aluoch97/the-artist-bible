/* Runs inside the service worker, before the generated code (vite.config.ts: workbox.importScripts).
   A page load must never be answered with a REDIRECTED response: Safari/Chrome refuse it ("Response served by service worker has redirections").
   The generated worker answers page loads from its saved copy of index.html; when that copy is missing (an older "Tap to update" cleared the saved
   copies) it asked the network for /index.html, and the host answers that with a redirect to "/". This handler answers page loads itself: the saved
   copy when there is one, otherwise the plain network answer for the address that was asked for (a redirect for a page load is passed on as it is,
   which the browser follows). Addresses under /api and the two crawler files are left alone, as before.
   Keep this file plain JavaScript that runs as written: a single syntax error here stops the whole service worker from installing, so phones keep
   an old worker forever (that is what happened from 1.37 to 1.56). tests/swExtra.test.mjs loads it and checks it. */
self.addEventListener('message', function (e) { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.mode !== 'navigate' || req.method !== 'GET') return;
  var path = new URL(req.url).pathname;
  if (/^\/api\//.test(path) || /^\/(sitemap\.xml|robots\.txt)$/.test(path)) return;
  event.stopImmediatePropagation();
  event.respondWith((async function () {
    try {
      var saved = await caches.match('/index.html', { ignoreSearch: true });
      if (saved) return saved;
    } catch (e) { /* fall through to the network */ }
    return fetch(req);
  })());
});
