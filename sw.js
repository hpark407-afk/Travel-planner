// 오프라인 보기용: 앱 화면·폰트·Firebase 코드를 저장해 두고, 인터넷이 없으면 저장본을 보여 준다.
// 앱 화면은 항상 인터넷에서 먼저 받아 와서(있으면) 업데이트가 바로 반영된다.
const C = 'tp-shell-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', './index.html', './PretendardVariable.woff2'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const put = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(C).then(c => c.put(req, cp)); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (u.pathname.endsWith('version.txt') || u.pathname.includes('/seeds/')) return;
    if (req.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html')) {
      e.respondWith(fetch(req).then(r => put(new Request(u.origin + u.pathname), r))
        .catch(() => caches.match(u.origin + u.pathname, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
      return;
    }
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(r2 => put(req, r2))));
    return;
  }
  if (u.host === 'www.gstatic.com') {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(r2 => put(req, r2))));
  }
});
