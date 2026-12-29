/* Service worker de Kev OS: solo recursos estáticos; nunca datos personales (TECH-001 §2.4). */
const VERSION = '866b9ed812d8';
const CACHE = `kevos-shell-${VERSION}`;
const ASSETS = ["./assets/index-B9TvtE5S.css","./assets/index-CWno3rdW.js","./icon-192.png","./icon-512.png","./icon.svg","./index.html","./manifest.webmanifest"];

self.addEventListener('install', (event) => {
  // addAll es atómico: si falta un recurso, la instalación falla y sigue la versión anterior.
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kevos-shell-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const key = req.mode === 'navigate' ? './index.html' : req;
      return (await cache.match(key, { ignoreSearch: true, ignoreVary: true })) ?? fetch(req);
    }),
  );
});
