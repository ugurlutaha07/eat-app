// Çevrimdışı açılış ve bildirimler.
const AD = 'eat-2';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(AD).then((c) => c.addAll(['./', 'arsiv/arsiv.json']))); });
// Yalnızca eski sürümün kopyası silinir; aile fotoğrafları ('foto') kalır.
self.addEventListener('activate', (e) => e.waitUntil(caches.delete('eat-1').then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), kok = new URL(self.registration.scope).pathname;
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(kok)) return;
  // Her ekran aynı ana sayfadan açılır: uzantısız adreslerde daima güncel ana sayfa istenir.
  const ekran = e.request.mode === 'navigate' && !/\.\w+$/.test(u.pathname);
  const sabit = /\/(_expo\/static|assets)\//.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open('eat-2'), k = ekran ? kok : u.origin + u.pathname;
    if (sabit) { const v = await c.match(k); if (v) return v; }
    try { const r = await fetch(ekran ? kok : e.request, ekran ? { cache: 'no-cache' } : undefined); if (r.ok) c.put(k, r.clone()); else if (ekran) return (await c.match(kok)) || r; return r; }
    catch (x) { const v = await c.match(k); if (v) return v; throw x; }
  })());
});
self.addEventListener('push', (e) => { const d = e.data ? e.data.json() : {}; e.waitUntil(self.registration.showNotification(d.title || 'Eat App', { body: d.body, icon: 'ikon-192.png', badge: 'ikon-192.png', data: { url: d.url || '/' } })); });
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const u = self.registration.scope.replace(/\/$/, '') + e.notification.data.url;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => l[0] ? l[0].focus().then((w) => w.navigate(u)) : self.clients.openWindow(u)));
});
