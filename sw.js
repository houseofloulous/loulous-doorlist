/* LouLou Door — always revalidate the app HTML after GitHub Pages deploys. */
const BUILD = 'door-20251209-coat-phone-cache';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('door-') && k !== BUILD).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

function isAppDocument(request) {
  if (request.mode === 'navigate') return true;
  if (request.destination === 'document') return true;
  try {
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return false;
    const path = url.pathname;
    return path === '/' || path === '/index.html' || path.endsWith('/index.html');
  } catch (_) {
    return false;
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !isAppDocument(request)) return;
  event.respondWith((async () => {
    try {
      return await fetch(request, { cache: 'no-store' });
    } catch (err) {
      const cached = await caches.match(request);
      if (cached) return cached;
      throw err;
    }
  })());
});
