const CACHE_NAME = 'birth-chart-v3';

// Paths are relative to this file's own location so the app works whether
// it's served at a domain root or a GitHub Pages project subpath.
const PRECACHE_URLS = [
  './',
  './index.html',
  './404.html',
  './manifest.json',
  './styles/main.css',
  './scripts/app.js',
  './scripts/chart.js',
  './scripts/ephemeris.js',
  './scripts/form.js',
  './scripts/geocode.js',
  './scripts/time.js',
  './scripts/aspects.js',
  './scripts/interpretations.js',
  './scripts/storage.js',
  './vendor/astrochart/astrochart.js',
  './vendor/sweph/src/swisseph.js',
  './vendor/sweph/wasm/swisseph.js',
  './vendor/sweph/wasm/swisseph.wasm',
  './vendor/sweph/wasm/swisseph.data',
  './data/cities.json',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
