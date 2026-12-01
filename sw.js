/* Service worker: menyimpan file aplikasi supaya bisa dibuka offline. */
const CACHE = 'ruang-pribadi-v10';
const ASSETS = ['./', 'index.html', 'app.js', 'style.css', 'config.js', 'manifest.webmanifest',
  'favicon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
/* network-first: selalu ambil versi terbaru kalau online, pakai cache kalau offline */
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.includes('/api/') || url.pathname.endsWith('/login')) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {  /* selalu cek versi terbaru ke server */
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./') : undefined)))
  );
});
