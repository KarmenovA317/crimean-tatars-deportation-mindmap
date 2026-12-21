// Offline support. Pages, code and data are fetched fresh when online; fonts and images come from the cache.
const CACHE = 'deportation-map-v1';
const FILES = ['./', 'index.html', 'data.json', 'css/styles.css', 'js/app.js', 'js/util.js', 'js/mindmap.js', 'js/panel.js', 'js/views.js',
  'assets/icon.svg', 'assets/map-shapes.json', 'assets/fonts/cormorant.woff2', 'assets/fonts/cormorant-italic.woff2', 'assets/fonts/inter.woff2'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES);
  const data = await (await cache.match('data.json')).json();
  await cache.addAll(Object.values(data.images).map(i => 'assets/img/' + i.file));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const fixed = /\/assets\/(img|fonts)\//.test(url.pathname);
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), kept = await cache.match(e.request, { ignoreSearch: true });
    if (fixed && kept) return kept;
    try {
      const fresh = await fetch(e.request);
      if (fresh.ok) cache.put(e.request, fresh.clone());
      return fresh;
    } catch (err) { if (kept) return kept; throw err; }
  })());
});
