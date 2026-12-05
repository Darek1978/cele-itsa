// Service worker: powiadomienia push aplikacji Cele sprzedażowe ITSA (tylko wyświetla powiadomienia)
var W = new URL(self.location.href).searchParams.get('w') || '';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
async function sha(s) {
  var d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return btoa(String.fromCharCode.apply(null, new Uint8Array(d))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '').slice(0, 22);
}
self.addEventListener('push', function (e) {
  e.waitUntil((async function () {
    var msgs = [];
    try { if (e.data) { var j = e.data.json(); msgs = Array.isArray(j) ? j : [j]; } } catch (x) {}
    if (!msgs.length && W) {
      try {
        var sub = await self.registration.pushManager.getSubscription();
        if (sub) { var r = await fetch(W + '/pull?id=' + (await sha(sub.endpoint))); msgs = (await r.json()).msgs || []; }
      } catch (x) {}
    }
    if (!msgs.length) msgs = [{ k: 'x', title: 'Cele sprzedażowe ITSA', body: 'Są zmiany w danych.', tab: '' }];
    for (var i = 0; i < msgs.length; i++) {
      var m = msgs[i];
      await self.registration.showNotification(m.title || 'Cele sprzedażowe ITSA', { body: m.body || '', icon: 'icon-192.png', tag: (m.k || 'n') + '-' + Date.now() + '-' + i, data: { tab: m.tab || '' } });
    }
  })());
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var tab = (e.notification.data && e.notification.data.tab) || '';
  e.waitUntil((async function () {
    var all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (var i = 0; i < all.length; i++) {
      if ('focus' in all[i]) { if (tab) all[i].postMessage({ tab: tab }); return all[i].focus(); }
    }
    return self.clients.openWindow(tab ? './?tab=' + encodeURIComponent(tab) : './');
  })());
});
