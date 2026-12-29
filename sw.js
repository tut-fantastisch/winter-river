// Keeps a copy of the game so it also opens without internet.
// With internet, players always get the newest version, so you never have to change this file.
const CACHE = 'winter-river';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const own = e.request.url.startsWith(self.registration.scope);
  const font = /fonts\.(googleapis|gstatic)\.com/.test(e.request.url);
  if (!own && !font) return;
  e.respondWith(
    fetch(e.request, own ? { cache: 'no-cache' } : undefined).then(r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
      return r;
    }).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: own })).then(r => r || Response.error()))
  );
});
