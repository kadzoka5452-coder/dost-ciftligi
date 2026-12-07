const CACHE = 'yesiltepe-7c2ec05ace';
const ASSETS = ['./', 'index.html', 'bundle.js', 'bundle.css', 'manifest.json', 'favicon.svg', 'favicon-32.png', 'icon-192.png', 'icon-512.png', 'assets/village/brick_house_1.png', 'assets/village/brick_house_2.png', 'assets/village/brick_house_3.png', 'assets/village/brick_house_4.png', 'assets/village/brick_ware_1.png', 'assets/village/brick_ware_2.png', 'assets/village/brick_ware_3.png', 'assets/village/brick_ware_4.png', 'assets/village/wood_house_1.png', 'assets/village/wood_house_2.png', 'assets/village/wood_house_3.png', 'assets/village/wood_house_4.png', 'assets/village/wood_ware_1.png', 'assets/village/wood_ware_2.png', 'assets/village/wood_ware_3.png', 'assets/village/wood_ware_4.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
