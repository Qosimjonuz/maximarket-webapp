/* MaxiMarket Service Worker — PWA offline + kesh
   Muhim: HTML/JS/CSS uchun "network-first" — sayt yangilansa, ilova ham
   darhol yangi versiyani oladi (eski kesh muammosi bo'lmaydi).
   API (Railway) hech qachon keshlanmaydi — doim jonli ma'lumot. */
const VERSION = 'v25';
const STATIC_CACHE = 'maximarket-static-' + VERSION;
const APP_SHELL = ['/', '/index.html', '/style.css', '/app.js', '/lock.js', '/i18n.js', '/delivery.js', '/newyear.js', '/newyear.css', '/manifest.json', '/icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((c) => c.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== STATIC_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // API va boshqa domenlar (Railway, Telegram, rasmlar) — keshlamaymiz, jonli
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Bosh sahifa har xil havola bilan (?p=, utm, fbclid) ochilishi mumkin: hammasi bitta kesh yozuvi
  const isHome = url.pathname === '/' || url.pathname === '/index.html';
  const isProduct = url.pathname === '/product/' || url.pathname === '/product/index.html';
  const key = isHome ? '/index.html' : isProduct ? '/product/' : req;

  // O'z saytimizning HTML/JS/CSS/rasm — avval tarmoq, offline bo'lsa kesh
  event.respondWith(
    // no-cache: brauzer keshini ham serverdan tekshiradi (GitHub Pages 10 daqiqa eski faylni ushlab turmasin)
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(STATIC_CACHE).then((c) => c.put(key, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(key).then((c) => c || caches.match('/index.html')))
  );
});
