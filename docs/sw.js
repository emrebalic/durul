// Uygulama dosyalarını telefonda tutar. Bir dosya değişince SURUM artırılmalı.
const SURUM = 'durul-3';
const DOSYA = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css',
  ...['app', 'util', 'store', 'yedek', 'ui', 'nefes', 'manzara', 'grafik', 'yiyecek', 'dusunceler', 'ekran-gun', 'ekran-alis', 'ekran-beden', 'ekran-defter'].map(x => `js/${x}.js`),
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYA.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('durul-') && k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(SURUM).then(async c => (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request)));
});
