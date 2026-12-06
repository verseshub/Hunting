const CACHE = 'game-ohota-v3-20261206';
const APP = ['./', './index.html', './assets/v-mire-zhivotnyh.mp3'];
const OPTIONAL = ['./manifest.webmanifest', './assets/icon-192.png', './assets/icon-512.png', './assets/apple-touch-icon.png'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(APP);
    await Promise.all(OPTIONAL.map(path => cache.add(path).catch(() => null)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('game-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const u = new URL(event.request.url);
  if (u.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (event.request.mode === 'navigate') {
      const local = await cache.match('./index.html');
      if (local) return local;
      return fetch(event.request);
    }
    return (await cache.match(event.request)) || fetch(event.request);
  })());
});
