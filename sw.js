/* Cho app chạy không cần mạng: lưu sẵn các file của app. Có mạng thì lấy bản mới nhất. */
const CACHE = 'nhim-app-v2';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'dien-thoai.js', 'bao-cao.js', 'muc-luc.js', 'ky-nang.js', 'ky-nang-anh.js', 'ky-nang-mon.js',
  'vendor/pdf.min.js', 'vendor/pdf.worker.min.js', 'manifest.webmanifest', 'icon/icon-192.png', 'icon/icon-512.png', 'phien-ban.txt'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // mạng trước (lấy bản mới), quá 4 giây hoặc mất mạng thì dùng bản đã lưu
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const net = await Promise.race([fetch(e.request, { cache: 'no-cache' }), new Promise((_, rej) => setTimeout(() => rej(new Error('cham')), 4000))]);
      if (net && net.ok) cache.put(e.request, net.clone());
      return net;
    } catch {
      return (await cache.match(e.request, { ignoreSearch: true })) || (await cache.match('index.html')) || Response.error();
    }
  })());
});
