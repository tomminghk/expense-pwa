'use strict';
/* 離線快取 app 本體。改版時將 VERSION 加一（app.js 嘅 APP_VERSION 同步），舊快取會自動清走。
   用戶資料喺 IndexedDB，唔受快取更新影響。
   策略：程式檔案 network-first（有網就拎最新，冇網先用快取），避免舊版綁住唔更新。 */
const VERSION = 'v24';
const CACHE = 'expense-pwa-' + VERSION;
const OCR_CACHE = 'expense-ocr-v1'; // OCR 檔案大，獨立快取，app 更新唔使重新下載
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=24',
  './i18n.js?v=24',
  './app.js?v=24',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== OCR_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/ocr/')) {
    // OCR 程式同語言包：第一次掃單先下載，之後 cache-first 離線用
    e.respondWith(
      caches.open(OCR_CACHE).then(cache => cache.match(e.request).then(hit => hit || fetch(e.request).then(res => {
        if (res.ok) cache.put(e.request, res.clone());
        return res;
      })))
    );
    return;
  }
  const isCode = e.request.mode === 'navigate' ||
    /\.(html|js|css|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (isCode) {
    // network-first：有網拎最新版並更新快取，冇網用快取
    e.respondWith(
      fetch(e.request, { cache: 'no-cache' }).then(res => { // 每次同 server 對版，唔用 HTTP 快取舊檔
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
  } else {
    // icon 等靜態檔案 cache-first
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }))
    );
  }
});
