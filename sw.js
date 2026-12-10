/* Offline service worker for NØVA. Own cache namespace so several apps can share a host. */
const PROJECT = 'nova-store';
const VERSION = 'v1';
const CACHE = 'pwa-' + PROJECT + '-' + VERSION;
const ASSETS = ["./admin-guide.html", "./","./images/test-1794014223895.jpg","./index.html","./products.json"];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(ASSETS);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return k.indexOf('pwa-' + PROJECT + '-') === 0 && k !== CACHE;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Fonts and other cross-origin assets: cache-first, then network.
  if (url.origin !== location.origin) {
    if (!/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
          return res;
        });
      });
    }));
    return;
  }

  // Same-origin: serve from cache immediately, refresh in the background.
  e.respondWith(caches.open(CACHE).then(function (c) {
    const key = url.origin + url.pathname;
    // Data file the admin publishes: always try the network first, fall back to the cache.
    if (/\/products\.json$/.test(url.pathname)) {
      return fetch(req).then(function (res) {
        if (res && res.ok) c.put(key, res.clone());
        return res;
      }).catch(function () {
        return c.match(key).then(function (hit) { return hit || new Response('{}', { status: 503, headers: { 'Content-Type': 'application/json' } }); });
      });
    }
    return c.match(key).then(function (hit) {
      const net = fetch(req).then(function (res) {
        if (res && res.ok) c.put(key, res.clone());
        return res;
      }).catch(function () { return null; });
      return hit || net.then(function (res) {
        return res || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
      });
    });
  }));
});
