// اللعب الجماعي للنسخة المستقلة: نفس واجهة room اللي بيستعملها main.js، بس اتصال مباشر بين الجوالات (PeerJS / WebRTC).
// أول واحد بيدخل برمز الغرفة بيصير نقطة الوصل، والباقي بيتصلوا فيه. إذا طلع، واحد ثاني بياخذ مكانه.
{
const PRE = 'matam-hara-', MAX = 16000, me = Math.random().toString(36).slice(2, 12), peers = new Map(), subs = [];
let mine = {}, hub = null, isHub = false, pj = null, links = new Map(), gen = 0;
const status = t => { const e = document.getElementById('net'); if (e) e.textContent = t; };
// كل إشي جاي من برا بينفحص: أرقام ونصوص بدون رموز HTML
const clean = (v, d = 0) => d > 7 ? null : typeof v === 'number' ? (Number.isFinite(v) ? v : 0) : typeof v === 'string' ? v.replace(/[<>&"'`]/g, '').slice(0, 40) : typeof v === 'boolean' || v === null ? v : Array.isArray(v) ? v.slice(0, 80).map(x => clean(x, d + 1)) : typeof v === 'object' ? Object.fromEntries(Object.entries(v).slice(0, 60).filter(([k]) => /^[\w-]{1,40}$/.test(k) && k !== '__proto__').map(([k, x]) => [k, clean(x, d + 1)])) : null;
const tell = () => subs.forEach(f => f({ peers: room.peers() }));
const put = (id, presence) => { peers.set(id, { peer: id, sameTab: id === me, kind: 'viewer', presence, updatedAt: Date.now() }); };
const drop = id => { if (id !== me && peers.delete(id)) tell(); };
const out = (c, o) => { try { if (c.open && !(c.dataChannel && c.dataChannel.bufferedAmount > 60000)) c.send(o); } catch { } };
const room = {
  peers: () => [...peers.values()], onPeers: f => { subs.push(f); return () => { }; }, connected: () => true,
  presence: async p => { for (const k in p) p[k] === null ? delete mine[k] : mine[k] = p[k]; mine = JSON.parse(JSON.stringify(mine)); put(me, mine); const o = JSON.stringify({ i: me, p: mine }); if (isHub) links.forEach(c => out(c, o)); else if (hub) out(hub, o); }
};
put(me, {});
function recv(s, c) {
  if (typeof s !== 'string' || s.length > MAX) return; let o; try { o = JSON.parse(s); } catch { return; } if (!o || typeof o.i !== 'string' || !/^\w{4,16}$/.test(o.i) || o.i === me) return;
  if (isHub) { if (c.who && c.who !== o.i) return; c.who = o.i; links.forEach(k => k !== c && out(k, s)); }
  if (o.bye) return drop(o.i); if (!o.p || typeof o.p !== 'object' || (!peers.has(o.i) && peers.size > 8)) return; const fresh = !peers.has(o.i); put(o.i, clean(o.p)); if (fresh) tell();
}
const opt = () => ({ debug: 0, ...(window.HARA_PEER || {}) });
// محاولة وحدة: خذ الرمز، وإذا مأخوذ اتصل بصاحبه
function attempt(code, g) {
  return new Promise(done => {
    let over = false; const end = ok => { if (!over) { over = true; clearTimeout(tm); done(ok); } }, tm = setTimeout(() => end(false), 7000), again = () => { if (g === gen) { end(false); retry(code, g); } };
    const p = pj = new Peer(PRE + code, opt());
    p.on('open', () => { if (g !== gen) return p.destroy(); isHub = true; hub = null; links = new Map(); status('الغرفة ' + code + ' جاهزة'); end(true); });
    p.on('connection', c => { if (links.size > 4) return c.close(); c.on('open', () => { links.set(c.peer, c); peers.forEach(v => out(c, JSON.stringify({ i: v.peer, p: v.presence }))); }); c.on('data', s => recv(s, c)); c.on('close', () => { links.delete(c.peer); if (c.who) { drop(c.who); links.forEach(k => out(k, JSON.stringify({ i: c.who, bye: 1 }))); } }); });
    p.on('disconnected', () => { if (isHub && !p.destroyed && g === gen) setTimeout(() => { try { if (p.disconnected && !p.destroyed) p.reconnect(); } catch { } }, 1500); }); // انقطع عن خدمة التعارف، الاتصالات المباشرة شغّالة
    p.on('error', e => {
      if (g !== gen || isHub) return; if (e.type !== 'unavailable-id') { p.destroy(); return again(); } p.destroy();
      const q = pj = new Peer(opt()); let up = false, dead = false; const fail = () => { if (!dead) { dead = true; clearTimeout(ct); q.destroy(); hub = null; for (const id of [...peers.keys()]) if (id !== me && up) drop(id); again(); } }, ct = setTimeout(() => up || fail(), 9000);
      q.on('open', () => { const c = q.connect(PRE + code, { reliable: true, serialization: 'raw' }); c.on('open', () => { up = true; hub = c; status('اتصلت بالغرفة ' + code); room.presence({}); setTimeout(() => end(true), 700); }); c.on('data', s => recv(s, c)); c.on('close', fail); c.on('error', fail); });
      q.on('error', fail);
    });
  });
}
function retry(code, g) { status('عم نحاول نتصل...'); setTimeout(() => { if (g === gen) attempt(code, g); }, 800 + Math.random() * 1800); }
const inp = document.getElementById('code'), get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const fromLink = (location.hash.match(/^#(\d{4,6})$/) || [])[1]; const mk = () => String(100000 + Math.floor(Math.random() * 900000)); inp.value = fromLink || get('hara-code') || mk(); // رمز الغرفة جاي من رابط الدعوة، أو رمز جديد inp.oninput = () => { inp.value = inp.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').slice(0, 6); };
document.getElementById('newCode').onclick = () => { inp.value = mk(); document.getElementById('stat').textContent = 'هاي غرفة جديدة. ابعت الدعوة لأصحابك'; };
window.Hara = {
  code: '', on: () => !Hara.code || isHub || !!hub,
  async invite() { const c = Hara.code || inp.value.trim(); if (c.length < 4) return; const url = location.origin + location.pathname + '#' + c, say = t => { document.getElementById('stat').textContent = t; }; try { if (navigator.share) return await navigator.share({ title: 'مطعم الحارة', text: 'تعال نلعب سوا بنفس المطعم. رمز الغرفة ' + c, url }); await navigator.clipboard.writeText(url); say('انتسخ الرابط، ابعته لأصحابك'); } catch (e) { if (e && e.name !== 'AbortError') say('ابعت لأصحابك رمز الغرفة: ' + c); } },
  start: async () => { try { const r = await fetch('start.json'); return r.ok ? await r.json() : null; } catch { return null; } },
  async join() { if (inp.value.trim().length < 4) inp.value = mk(); const c = inp.value.trim(); try { localStorage.setItem('hara-code', c); } catch { } this.code = c.length >= 4 ? c : ''; if (!this.code) return; document.getElementById('stat').textContent = 'عم نتصل بالغرفة...'; await Promise.race([attempt(this.code, ++gen), new Promise(r => setTimeout(r, 12000))]); }
};
window.claude = { use: async n => n === 'room' ? room : null };
addEventListener('pagehide', () => { const o = JSON.stringify({ i: me, bye: 1 }); if (isHub) links.forEach(c => out(c, o)); else if (hub) out(hub, o); try { pj && pj.destroy(); } catch { } });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
// تطبيق على الشاشة
const alone = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone;
if (alone) document.getElementById('fullB').hidden = true; else document.getElementById('install').hidden = !matchMedia('(pointer: coarse)').matches;
document.getElementById('invite').onclick = () => Hara.invite();
document.getElementById('install').onclick = () => { document.getElementById('how').hidden = false; }; document.getElementById('howOk').onclick = () => { document.getElementById('how').hidden = true; };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
