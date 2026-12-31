// VERSION and PAGES are filled in by the postbuild hook in astro.config.ts.
const CACHE = 'pages-__VERSION__';
const PAGES = '__PAGES__';

addEventListener('install', (event) => {
  skipWaiting();
  // Let Chromium answer navigations from the cache without starting this worker.
  event.addRoutes?.({ condition: { requestMode: 'navigate' }, source: { cacheName: CACHE } });
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PAGES.map((url) => new Request(url, { cache: 'reload' })))));
});

// Also clears the caches of the former Gatsby service worker.
addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => clients.claim()),
  );
});

addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith(caches.match(event.request, { ignoreSearch: true }).then((hit) => hit ?? fetch(event.request)));
});
