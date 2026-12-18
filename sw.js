/* Chấm công Đông Phú Quốc – service worker.
 * 1) Hiện nhắc chấm công: tự hiện MỌI tin nhận được, dù app đang mở hay đóng (thư viện Firebase không hiện khi nghĩ app
 *    đang mở, iPhone lại nhận sai trạng thái đó và có thể khoá quyền nhận). Đã thử trên iPhone + Oppo ngày 01/12/2026.
 * 2) 18/12/2026: lưu sẵn trang app trên máy để mở ngay. Mở app thì hiện bản đã lưu, đồng thời tải bản mới về
 *    (lần mở sau dùng bản mới). Không lưu dữ liệu chấm công: mọi lượt gọi máy chủ vẫn đi thẳng. */
var BAN = 2, KHO = 'dpq-trang-' + BAN;
var GOC = new URL('./', self.location).href;
var SAN = ['./', 'qrcode.js', 'jsQR.js', 'icon-192.png', 'apple-touch-icon.png', 'manifest.webmanifest'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(KHO).then(function (c) {
    return Promise.all(SAN.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('dpq-trang-') === 0 && k !== KHO; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* hiện bản đã lưu ngay, tải bản mới về để lần sau dùng */
function luuRoiCapNhat(e, khoa) {
  var tai = fetch(e.request.mode === 'navigate' ? new Request(GOC, { cache: 'no-cache' }) : e.request).then(function (r) {
    if (r && (r.ok || r.type === 'opaque')) { var ban = r.clone(); caches.open(KHO).then(function (c) { return c.put(khoa, ban); }); }
    return r;
  });
  e.waitUntil(tai.then(function () {}, function () {}));
  return caches.open(KHO).then(function (c) { return c.match(khoa); }).then(function (co) { return co || tai; });
}
self.addEventListener('fetch', function (e) {
  var q = e.request;
  if (q.method !== 'GET') return;
  var u = new URL(q.url);
  /* chỉ trang app (gốc hoặc index.html, kèm ?man=…); thư mục con như thu-thong-bao/ đi thẳng */
  if (q.mode === 'navigate' && (u.origin + u.pathname === GOC || u.origin + u.pathname === GOC + 'index.html')) return e.respondWith(luuRoiCapNhat(e, GOC));
  if (u.origin === self.location.origin && /\.(js|png|webmanifest)$/.test(u.pathname) && !/\/sw\.js$/.test(u.pathname)) {
    return e.respondWith(luuRoiCapNhat(e, u.origin + u.pathname));
  }
  /* phông chữ Google và thư viện Firebase (đường dẫn có số phiên bản) */
  if (u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com' || (u.host === 'www.gstatic.com' && u.pathname.indexOf('/firebasejs/') === 0)) {
    return e.respondWith(luuRoiCapNhat(e, q.url));
  }
});

self.addEventListener('push', function (e) {
  var p = {};
  try { p = e.data ? e.data.json() : {}; } catch (x) { p = { notification: { body: e.data ? e.data.text() : '' } }; }
  var n = p.notification || {}, d = p.data || {};
  var link = (p.fcmOptions && p.fcmOptions.link) || d.link || './';
  e.waitUntil(self.registration.showNotification(n.title || d.title || 'Nhắc chấm công', {
    body: n.body || d.body || '',
    icon: n.icon || 'icon-192.png',
    badge: 'icon-192.png',
    tag: 'nhac-cham-cong',
    renotify: true,
    data: { link: link }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var link = (e.notification.data && e.notification.data.link) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (ds) {
    for (var i = 0; i < ds.length; i++) if ('focus' in ds[i]) return ds[i].focus();
    return self.clients.openWindow(link);
  }));
});
