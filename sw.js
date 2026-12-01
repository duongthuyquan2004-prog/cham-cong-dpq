/* Chấm công Đông Phú Quốc – service worker chỉ để hiện nhắc chấm công (không lưu trang, không chặn tải trang).
 * Tự hiện MỌI tin nhận được, dù app đang mở hay đóng (thư viện Firebase không hiện khi nghĩ app đang mở,
 * iPhone lại nhận sai trạng thái đó và có thể khoá quyền nhận). Đã thử trên iPhone + Oppo ngày 01/12/2026. */
var BAN = 1;
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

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
