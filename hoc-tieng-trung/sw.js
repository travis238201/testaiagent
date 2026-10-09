/* Offline: lưu sẵn toàn bộ app; dữ liệu nét chữ (CDN) được lưu dần khi dùng. */
const VERSION = 'htt-v1';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/data-vocab.js', 'js/data-grammar.js', 'js/data-dialogues.js', 'js/data-plan.js', 'js/data-pronun.js', 'js/core.js', 'js/ui.js', 'js/screens.js', 'js/app.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // Mạng trước để nhận bản cập nhật, mất mạng thì dùng bản đã lưu
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return res; }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
  } else if (/cdn\.jsdelivr\.net/.test(url.host)) {
    e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => { const copy = res.clone(); caches.open(VERSION + '-cdn').then((c) => c.put(req, copy)); return res; })));
  }
});
