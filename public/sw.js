// public/sw.js
const CACHE = 'terreiro-v2';
const PRECACHE = ['/', '/login', '/manifest.json', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // só GET
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // ignora outros origins (Supabase, YouTube, etc)
  if (url.origin !== self.location.origin) return;

  // ignora rotas de API
  if (url.pathname.startsWith('/api/')) return;

  // NAVEGAÇÃO: network-first, offline cai no cache ou no start_url
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(request, copy));
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || caches.match('/') || Response.error();
        })
    );
    return;
  }

  // ASSETS ESTÁTICOS: cache-first
  const dest = request.destination;
  const isStatic =
    ['style', 'script', 'font', 'image'].includes(dest) ||
    url.pathname.startsWith('/_next/static/');

  if (isStatic) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(request, copy));
          }
          return res;
        });
      })
    );
  }
});