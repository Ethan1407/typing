// 倉頡打字練習 Service Worker：讓網站可以安裝到手機桌面，沒有網路時也能打開
// 原則：網頁本身「先用網路」（確保拿到最新版）；CSS/JS/圖片「先用快取、背景更新」。
// 使用者的練習紀錄存在 localStorage，Service Worker 完全不會碰到，不影響資料。
const CACHE = 'cj-typing-v1';
const CORE = ['/', '/site.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/favicon.ico'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/_vercel')) return;
  // 網頁：先用網路，失敗（離線）才用快取
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('/'))));
    return;
  }
  // 其他檔案：先用快取，同時在背景更新；帶版本號的檔案換版時，順便刪掉同一個檔案的舊版本
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req);
    const net = fetch(req).then(async res => {
      if (res.ok) {
        if (url.search.includes('v=')) for (const k of await c.keys()) { const u = new URL(k.url); if (u.pathname === url.pathname && u.search !== url.search) c.delete(k); }
        c.put(req, res.clone());
      }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
