/* COE CRONOS · OMEGA · service worker (cachés «omega-*»: no tocan las del Multicrono, que comparte dominio)
   - La página (index.html) va «primero red»: con internet siempre se abre la última versión publicada;
     sin internet, la última que se guardó.
   - Librerías externas (Excel, PDF, fuentes, foto de fondo): se guardan la primera vez para poder usarlas sin conexión.
   - Cambiar VERSION en cada publicación (también APP_VERSION en index.html). */
const VERSION = '2026.12.10-0220';
const CORE = 'omega-core-' + VERSION;
const EXT = 'omega-ext-v1';
const CORE_FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
                    './icons/apple-touch-icon.png', './icons/icon-maskable-512.png'];
const EXT_FILES = ['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
                   'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js',
                   'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CORE);
    await c.addAll(CORE_FILES.map(u => new Request(u, {cache: 'reload'})));
    const x = await caches.open(EXT);                       // sin red no pasa nada: se guardarán al usarlas
    await Promise.all(EXT_FILES.map(async u => { try { if (!(await x.match(u))) await x.add(new Request(u, {mode: 'no-cors'})); } catch (err) {} }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('omega-core-') && k !== CORE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mismo = url.origin === self.location.origin;
  if (req.mode === 'navigate' || (mismo && /\/(index\.html)?$/.test(url.pathname))) {
    e.respondWith((async () => {                            // primero red: así llega siempre la versión nueva
      try {
        const r = await fetch(req, {cache: 'no-store'});
        if (r.ok) { const c = await caches.open(CORE); await c.put('./index.html', r.clone()); }
        return r;
      } catch (err) {
        return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }
  if (mismo) {                                              // iconos y manifiesto: caché y se refresca detrás
    e.respondWith((async () => {
      const c = await caches.open(CORE), hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    })());
    return;
  }
  e.respondWith((async () => {                              // externos: caché primero (versionados por URL)
    const c = await caches.open(EXT), hit = await c.match(req);
    if (hit) return hit;
    try { const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }
    catch (err) { return Response.error(); }
  })());
});
