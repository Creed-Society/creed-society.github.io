/* Creed — modo app y sin internet.
   - Archivos de la página: se sirven de la copia guardada y se actualizan en segundo plano.
   - Fotos: se guardan conforme se ven.
   Sube el número de SHELL cuando cambies la página para que todos reciban la versión nueva. */
const SHELL = 'creed-shell-v11', IMGS = 'creed-imgs-v2';
const FILES = ['./', 'index.html', 'styles.css?v=17', 'app.js?v=17', 'manifest.webmanifest',
  'assets/isotipo.png', 'assets/logotipo.png', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'icons/favicon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    // Borra todo lo guardado por versiones anteriores, incluidas fotos de prendas que ya no están en la página.
    .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== IMGS).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const staleWhileRevalidate = (req) => caches.open(SHELL).then(async (c) => {
  const hit = await c.match(req);
  const net = fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
  return hit || net;
});
const cacheFirst = (req) => caches.open(IMGS).then(async (c) => {
  const hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok || r.type === 'opaque') c.put(req, r.clone());
  return r;
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin && /\.(jpe?g|png|webp)$/i.test(url.pathname)) { e.respondWith(cacheFirst(req)); return; }
  if (url.origin === location.origin || url.host.endsWith('fonts.googleapis.com') || url.host.endsWith('fonts.gstatic.com')) {
    e.respondWith(staleWhileRevalidate(req));
  }
});
