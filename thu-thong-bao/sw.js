/* Service worker trang thử thông báo – bản 2.
 * Không dùng thư viện Firebase ở đây: Firebase không tự hiện khi nghĩ app đang mở, iPhone thì
 * nhận sai trạng thái đó và có thể khoá quyền nhận nếu có lần đẩy tin mà không hiện gì.
 * Bản này tự hiện MỌI lần nhận tin, dù app đang mở hay đóng. */
var BAN = 2;
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var p = {};
  try { p = e.data ? e.data.json() : {}; } catch (x) { p = { notification: { body: e.data ? e.data.text() : '' } }; }
  var n = p.notification || {}, d = p.data || {};
  var link = (p.fcmOptions && p.fcmOptions.link) || d.link || './';
  e.waitUntil(self.registration.showNotification(n.title || d.title || 'Nhắc chấm công', {
    body: n.body || d.body || '',
    icon: n.icon || '../icon-192.png',
    badge: '../icon-192.png',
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
