// كود اللعبة: من النت أول عشان التحديثات، وإذا ما في نت من النسخة المحفوظة. المجسمات والخطوط: المحفوظ أول.
const C = 'hara-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('hara-') && n !== C).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), own = u.origin === location.origin, font = /(^|\.)(fonts\.googleapis|fonts\.gstatic)\.com$/.test(u.hostname); if (e.request.method !== 'GET' || (!own && !font)) return;
  const net = async c => { const r = await fetch(e.request); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; };
  e.respondWith(caches.open(C).then(async c => { if (font || /\/assets\/|\.(png|jpg)$|three\.min|peerjs/.test(u.pathname)) return await c.match(e.request) || net(c); try { return await net(c); } catch (x) { const m = await c.match(e.request, { ignoreSearch: true }); if (m) return m; throw x; } }));
});
