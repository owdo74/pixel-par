// Crazy Golf Mastery service worker: makes the game work offline once installed.
//
// When you release a new version of the game, bump CACHE_VERSION.
// Players get the update the next time they open the game while online
// (the game is served from the cache immediately and refreshed in the background).
const CACHE_VERSION = 'pixelpar-v24';

const FILES = [
  './',
  './index.html',
  './editor.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Stale-while-revalidate: answer from the cache straight away (works offline),
// and quietly fetch a fresh copy for next time.
self.addEventListener('fetch', event => {
  const req = event.request;
  const origin = new URL(req.url).origin;
  const fontHost = origin === 'https://fonts.googleapis.com' || origin === 'https://fonts.gstatic.com';
  if (req.method !== 'GET' || (origin !== self.location.origin && !fontHost)) return;
  event.respondWith(
    caches.open(CACHE_VERSION).then(async cache => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const fresh = fetch(req)
        .then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; })
        .catch(() => null);
      if (cached) { event.waitUntil(fresh); return cached; }
      const res = await fresh;
      if (res) return res;
      if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      return Response.error();
    })
  );
});
