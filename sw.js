// Simpan halaman supaya apps boleh dibuka tanpa internet.
// Versi internet diutamakan. Senarai ubat tidak disimpan di sini: halaman sendiri menyimpan maklumat terakhir.
const SIMPANAN = 'qr-ubat-7';
const FAIL = ['./', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png', 'ikon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SIMPANAN).then(c => c.addAll(FAIL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('qr-ubat-') && k !== SIMPANAN).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const kunci = e.request.mode === 'navigate' ? './' : e.request;
  const net = fetch(e.request).then(async r => {
    if (r.ok) await (await caches.open(SIMPANAN)).put(kunci, r.clone());
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const ada = await caches.match(kunci);
    if (!ada) return net;
    const lambat = new Promise(r => setTimeout(() => r(ada), 4000));
    return Promise.race([net.catch(() => ada), lambat]);
  })());
});
