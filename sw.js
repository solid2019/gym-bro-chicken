/* Gym Bro Chicken: offline support.
   Put this file next to index.html. Raise the number in CACHE with every release:
   the browser then downloads all files again and removes the old copy. */
'use strict';

const CACHE = 'gym-bro-chicken-v9b';
const PAGE = './';
const ASSETS = [
  PAGE,
  'manifest.json',
  'train.js',
  'coach.js',
  'neutral.png',
  'pumped.png',
  'sleepy.png',
  'beast.png',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png'
];
const NETWORK_TIMEOUT = 3000;   // weak gym signal: fall back to the saved page after 3 s

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // GitHub Pages projects share one origin, so only touch this app's own caches
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith('gym-bro-chicken-') && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

// Fetches a fresh copy and stores it. Rejects when offline.
async function refresh(request, key) {
  const response = await fetch(request);
  if (response.ok && !response.redirected) {
    const cache = await caches.open(CACHE);
    await cache.put(key, response.clone());
  }
  return response;
}

async function servePage(event) {
  const cached = await (await caches.open(CACHE)).match(PAGE);
  const fresh = refresh(new Request(event.request.url, { cache: 'no-cache' }), PAGE);
  event.waitUntil(fresh.catch(() => {}));
  if (!cached) return fresh;
  const timeout = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT, cached));
  const online = fresh.then(response => (response.ok ? response : cached), () => cached);
  return Promise.race([online, timeout]);
}

async function serveAsset(event) {
  const cached = await (await caches.open(CACHE)).match(event.request, { ignoreSearch: true });
  const fresh = refresh(event.request, event.request.url.split('?')[0]);
  if (!cached) return fresh;
  event.waitUntil(fresh.catch(() => {}));
  return cached;
}

const scope = new URL(self.registration.scope);
const pagePaths = [scope.pathname, scope.pathname + 'index.html', scope.pathname + 'index'];
const assetPaths = ASSETS.slice(1).map(url => new URL(url, scope).pathname);

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin) return;
  if (request.mode === 'navigate' && pagePaths.includes(url.pathname)) event.respondWith(servePage(event));
  else if (assetPaths.includes(url.pathname)) event.respondWith(serveAsset(event));
});
