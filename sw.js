/* 妇产科卡库（离线单文件版）Service Worker
   策略：页面走"网络优先"——你在 GitHub 上换掉 index.html 后，下次打开就是新版；
   离线时回落到缓存里的旧版。图片已内嵌在 index.html 里，不需要单独缓存。 */
const CACHE = 'obgyn-single-v1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(r => {
        if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); }
        return r;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(h => h || fetch(req)));
});
