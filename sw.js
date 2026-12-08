/* Cho app cháº¡y khÃ´ng cáº§n máº¡ng: lÆ°u sáºµn cÃ¡c file cá»§a app. CÃ³ máº¡ng thÃ¬ láº¥y báº£n má»›i nháº¥t. */
const CACHE = 'nhim-app-v6';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'dien-thoai.js', 'bao-cao.js', 'muc-luc.js', 'ky-nang.js', 'ky-nang-anh.js', 'ky-nang-mon.js',
  'vendor/pdf.min.js', 'vendor/pdf.worker.min.js', 'manifest.webmanifest', 'icon/icon-192.png', 'icon/icon-512.png', 'phien-ban.txt'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // máº¡ng trÆ°á»›c (láº¥y báº£n má»›i), quÃ¡ 4 giÃ¢y hoáº·c máº¥t máº¡ng thÃ¬ dÃ¹ng báº£n Ä‘Ã£ lÆ°u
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
