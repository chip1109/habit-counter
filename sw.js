// オフラインでも開けるように、アプリ本体をキャッシュする。
// ファイルを更新したら VERSION を上げると、利用者の端末も新しい版に切り替わる。
const VERSION = 'v2';
const SHELL = ['./', 'index.html', 'app.js', 'art.js', 'shop.js', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !font) return;
  if (!font) {
    // アプリ本体はネット優先（更新をすぐ届ける）、つながらなければキャッシュ
    const key = req.mode === 'navigate' ? 'index.html' : req;
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(key, c)); }
      return r;
    }).catch(() => caches.match(key, {ignoreSearch: true}).then(hit => hit || caches.match('index.html'))));
    return;
  }
  // フォントはキャッシュ優先
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
    return r;
  })));
});
