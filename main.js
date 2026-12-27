// الربط: تحكم، واجهة، ولعب جماعي.
// كل لاعب يبث موقعه وأوامره في presence. لاعب واحد (المضيف) يحسب حالة المطعم ويبثها. إذا غاب، يكمّل أقدم لاعب باقي.
{
const $ = i => document.getElementById(i), store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
let room = null, db = null, playing = false, S = null, host = false, seq = 0, acts = [], joined = 0, myId = 'me', lastSend = 0, hostSeen = 0, hostKey = '', beat = 0, saveAt = 0, lastSave = '';
const me = { x: 7.9, z: 6.4, r: Math.PI, mv: 0, name: '', look: 0 }, keys = {}, joy = { x: 0, y: 0, id: null };
const num = (v, d = 0) => Number.isFinite(v) ? v : d;

// ---------- الاتصال ----------
const conn = (async () => { try { room = await (window.claude?.use ? claude.use('room') : null); room?.onPeers(() => { if (!playing) lobby(); }, () => { room = null; if (S && !host) promote(); }); } catch { room = null; } lobby(); })();
const dbReady = (async () => { try { db = await (window.claude?.use ? claude.use('db') : null); } catch { db = null; } })();
const wait = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
const self = () => room?.peers().find(p => p.sameTab)?.peer || myId;
function crew() { // اللاعبين الحاضرين فعلاً، الأقدم أول
  const now = Date.now(), a = room ? room.peers().filter(p => !p.sameTab && p.kind === 'viewer' && p.presence.pl && now - p.updatedAt < 6000).map(p => ({ id: p.peer, d: p.presence })) : [];
  return a.filter(p => Array.isArray(p.d.p)).sort((a, b) => num(a.d.j) - num(b.d.j) || (a.id < b.id ? -1 : 1));
}
function lobby() {
  if (playing || !View.ready) return; const c = crew(); $('play').disabled = c.length > 2;
  $('stat').textContent = c.length > 2 ? 'المطعم مليان، في 3 لاعبين جوّا' : c.length ? 'جوّا هلأ: ' + c.map(p => String(p.d.n || 'لاعب').slice(0, 12)).join(' و ') : room && !window.Hara ? 'لسا ما حدا دخل. ادخل وأصحابك بيلحقوك من نفس الرابط' : '';
}
setInterval(lobby, 1500);

const saveKey = () => 'hara-save' + (window.Hara && Hara.code ? '-' + Hara.code : ''); // نسخة مستقلة: حفظ لكل غرفة
async function loadSave() {
  let a = store.get(saveKey()) || (window.Hara ? store.get('hara-save') || await Hara.start() : null), b = null;
  await wait(dbReady, 2500); if (db) try { const s = await wait(db.doc('game/save').get(), 3000); if (s?.exists) b = JSON.parse(JSON.stringify(s.data())); } catch { }
  const ok = v => v && Array.isArray(v.S) && v.S.length >= 6 && Array.isArray(v.dc) && Array.isArray(v.u) && num(v.L) >= 1 && v.L <= MAXL; if (!ok(a)) a = null; if (!ok(b)) b = null;
  if (!a || !b) return a || b; return num(b.te) > num(a.te) ? b : a;
}
let saving = false;
async function save() {
  const v = saveOf(S), k = JSON.stringify(v); if (k === lastSave) return; lastSave = k; store.set(saveKey(), v);
  if (host && db && !saving) { saving = true; try { await db.doc('game/save').set(v); } catch { } saving = false; }
}

$('start').onsubmit = async e => {
  e.preventDefault(); if (playing || !View.ready) return; Sound.wake(); Screen.full(1); me.name = $('name').value.trim() || 'شيف'; store.set('hara-me', { name: me.name, look: me.look });
  $('play').disabled = true; $('stat').textContent = 'عم نجهّز المطبخ...'; await wait(conn, 4000); if (window.Hara) await Hara.join(); if (room) await new Promise(r => setTimeout(r, 1200));
  if (crew().length > 2) { lobby(); return; } if (window.Hara && Hara.code) $('team').onclick = Hara.invite;
  if (!adopt()) { S = newState(await loadSave() || undefined); if (!adopt()) host = true; }
  else if (window.Hara) { const mine = store.get(saveKey()); if (mine && num(mine.te) > num(S.te) + num(S.sm[0]) && await loadSave()) { const ep = num(S.ep); S = newState(mine); S.ep = ep + 1; S.hs = Date.now(); host = true; } } // نفس الغرفة وحفظي أحدث: الكل بيكمّل عليه
  playing = true; joined = Date.now(); const l = layout(S.L); me.x = 7.9; me.z = l.D - 1.4; $('menu').hidden = true; $('game').hidden = false; View.resetEvents(); send(true); if (!store.get('hara-help2')) { store.set('hara-help2', 1); $('help').hidden = false; }
};
const better = (a, b) => num(a.ep) - num(b.ep) || num(b.hs) - num(a.hs); // >0 يعني a أحق بالإدارة
function adopt() { // خذ الحالة من المضيف
  const hs = crew().filter(p => p.d.s && Array.isArray(p.d.s.G) && Array.isArray(p.d.s.K)).sort((a, b) => better(b.d.s, a.d.s) || (a.id < b.id ? -1 : 1)); if (!hs.length) return false;
  const h = hs[0]; if (host) { const c = better(h.d.s, S); if (c < 0 || (c === 0 && self() < h.id)) return true; host = false; room.presence({ s: null }); }
  const k = h.id + h.d.s.t + '/' + h.d.s.ne + '/' + h.d.s.m; if (k !== hostKey) { hostKey = k; hostSeen = performance.now(); try { S = unpack(h.d.s); } catch { return false; } S.H = S.H || {}; S.A = S.A || {}; } return true;
}
function promote() { if (!S) return; host = true; S.ep = num(S.ep) + 1; S.hs = Date.now(); }
function netTick(now) {
  if (!room) { host = true; return; }
  const found = adopt();
  if (!host && (!found || now - hostSeen > 4000)) { const c = crew().filter(p => !p.d.s); if (now - hostSeen > 1500 && (!c.length || joined < num(c[0].d.j) || (joined === c[0].d.j && self() < c[0].id))) promote(); }
  if (host) for (const p of crew().slice(0, 3)) for (const a of Array.isArray(p.d.a) ? p.d.a : []) if (Array.isArray(a) && num(a[0]) > num(S.A[p.id])) { S.A[p.id] = a[0]; try { command(S, p.id, a); } catch { } }
}
function send(force) {
  const now = performance.now(); if (!room || (!force && now - lastSend < 85)) return; lastSend = now;
  const o = { pl: 1, j: joined, n: me.name, l: me.look, p: [+me.x.toFixed(2), +me.z.toFixed(2), +me.r.toFixed(2), me.mv], a: acts, k: Math.floor(now / 1000), w: S.ph === 2 && S.by === self() ? wView() : 0 };
  if (host) { const ids = new Set([self(), ...crew().map(p => p.id)]); if (S.by && !ids.has(S.by)) S.by = null; if (S.tr.d && !ids.has(S.tr.d)) S.tr = { ...parkCar(S), g: S.tr.g, l: S.tr.l }; for (const k of Object.keys(S.H)) if (!ids.has(k) && !/^e\d$/.test(k)) { delete S.H[k]; delete S.A[k]; } o.s = pack(S); }
  room.presence(o).catch(() => { });
}
function act(...a) { const c = [++seq, ...a]; if (host) command(S, self(), c); else { acts = [...acts, c].slice(-6); send(true); } }

// ---------- التحكم ----------
const pad = $('pad'), stick = $('stick'), knob = stick.firstElementChild;
pad.onpointerdown = e => { joy.id = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch { } const [px, py] = Screen.at(e); joy.cx = Math.max(70 + Screen.in[0], px); joy.cy = Math.min(Screen.h - 70 - Screen.in[3], py); stick.style.left = joy.cx - 62 + 'px'; stick.style.bottom = Screen.h - joy.cy - 62 + 'px'; pad.onpointermove(e); };
pad.onpointermove = e => { if (e.pointerId !== joy.id) return; const [px, py] = Screen.at(e); let x = px - joy.cx, y = py - joy.cy; const d = Math.hypot(x, y), m = 46; if (d > m) { x *= m / d; y *= m / d; } joy.x = Math.abs(x) + Math.abs(y) < 7 ? 0 : x / m; joy.y = Math.abs(x) + Math.abs(y) < 7 ? 0 : y / m; knob.style.transform = `translate(${x}px,${y}px)`; };
pad.onpointerup = pad.onpointercancel = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; stick.style.left = stick.style.bottom = ''; };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.code === 'Escape') closeAll(); if (!playing || busy()) return; keys[e.code] = 1; if ((e.code === 'Space' || e.code === 'KeyE') && !e.repeat) { e.preventDefault(); press(); } });
addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
document.addEventListener('contextmenu', e => e.preventDefault());

const busy = () => !!pl || !!document.querySelector('.sheet:not([hidden])');
const SOLID = () => solids(S), free = (x, z, sol) => isFree(S, x, z, sol);
// السيارة: وانت سايق، موقعك هو موقعها
let car = null, offT = 0;
function carTick() {
  const mine = S.u[2] && S.tr.d === self() && performance.now() > offT;
  if (mine && !car) { car = { v: 0 }; me.x = S.tr.x; me.z = S.tr.z; me.r = S.tr.r; Sound.play('truck'); } else if (!mine && car) leaveCar(0); $('exit').hidden = !car || busy();
}
function leaveCar(tell) { const r = me.r > 0 ? 1.57 : -1.57; if (tell) act('v', 0, [+me.x.toFixed(2), +me.z.toFixed(2), r]); car = null; offT = performance.now() + 1500; me.z = layout(S.L).D + 6.9; me.mv = 0; }
$('exit').onclick = () => { if (car) { closeAll(); Sound.play('put'); leaveCar(1); } };
function drive(dt, wx, wz, d) {
  const q = street(layout(S.L)); let k = 0; if (d > .08) { let a = Math.atan2(wx, wz) - me.r; a = Math.atan2(Math.sin(a), Math.cos(a)); me.r += Math.max(-3.4 * dt, Math.min(3.4 * dt, a)); k = Math.max(.12, Math.cos(a)) * Math.min(1, d); }
  car.v += (k * (9 + S.u[2]) - car.v) * Math.min(1, dt * (k ? 1.8 : 4)); me.r = Math.atan2(Math.sin(me.r), Math.cos(me.r)); me.x = Math.max(q.x0 + 3, Math.min(q.x1 - 3, me.x + Math.sin(me.r) * car.v * dt)); me.z = Math.max(q.r0, Math.min(q.r1, me.z + Math.cos(me.r) * car.v * dt)); me.mv = car.v > .3 ? 1 : 0;
}
function move(dt) {
  let x = joy.x + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), y = joy.y + (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0); const d = Math.hypot(x, y);
  const yc = Math.cos(View.YAW), ys = Math.sin(View.YAW); if (car) return drive(dt, x * yc + y * ys, -x * ys + y * yc, d); me.mv = 0; if (d < .08) return; if (d > 1) { x /= d; y /= d; }
  const c = Math.cos(View.YAW), s = Math.sin(View.YAW), wx = x * c + y * s, wz = -x * s + y * c, v = (3.7 + .65 * S.u[0]) * dt, sol = SOLID(); me.r = Math.atan2(wx, wz); me.mv = 1;
  if (!free(me.x, me.z, sol)) { // اشتريتوا إشي فوقي: اطلع لأقرب مكان فاضي
    out: for (let q = .2; q < 5; q += .2) for (let a = 0; a < 6.28; a += .5) if (free(me.x + Math.cos(a) * q, me.z + Math.sin(a) * q, sol)) { me.x += Math.cos(a) * q; me.z += Math.sin(a) * q; break out; }
  }
  if (free(me.x + wx * v, me.z, sol)) me.x += wx * v; if (free(me.x, me.z + wz * v, sol)) me.z += wz * v;
}
let uiT = -1e4; document.addEventListener('click', e => { if (performance.now() - uiT < 320) { e.stopPropagation(); e.preventDefault(); } }, true);
let focus = null, fa = null, warnId = '', warnT = 0, hintT = 0, warnMsg = '';
const held = () => S.H[self()] || [];
function pick() { let best = 1.05, f = null, a = null; for (const t of targets(S)) { if ((t.id[0] === 'g') !== !!car) continue; const dx = Math.max(0, Math.abs(me.x - t.x) - (t.hx || t.h)), dz = Math.max(0, Math.abs(me.z - t.z) - t.h); let d = Math.hypot(dx, dz) + Math.hypot(t.hx ? 0 : me.x - t.x, me.z - t.z) * .12; if (d > best) continue; const q = describe(S, held(), t.id); if (!q) continue; if (t.id === 'bin' || q.op === 'prices') d += .25; if (d > best) continue; best = d; f = t; a = q; } focus = f; fa = a; }
function press() {
  if (!focus || !fa) return; const ui = { sup: openSupply, pay: openCash, prices: openPrices, meat: openScale, sheep: openDeal, trade: openBook, market: openBook, drive: () => act('v', 1) }[fa.op]; if (ui) { uiT = performance.now(); joy.x = joy.y = 0; Sound.play('tap'); return ui(); }
  const id = focus.id + fa.op, now = performance.now(); if (fa.warn && !(warnId === id && now - warnT < 2200)) { warnId = id; warnT = now; warnMsg = fa.warn; Sound.play('raw'); return; }
  act('i', focus.id, fa.warn ? 1 : 0); warnId = '';
}
$('act').onpointerdown = e => { e.preventDefault(); Sound.wake(); press(); };

// ---------- الواجهة ----------
const icon = d => View.icons[d].url || (View.icons[d].url = View.icons[d].toDataURL());
function closeAll() { if (watching()) return; if (pl) endPlace(); for (const i of ['supply', 'shop', 'cash', 'scale', 'deal', 'book', 'prices', 'snd', 'help', 'fs']) $(i).hidden = true; if (S && S.ph !== 2) $('sum').hidden = true; }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { if (!$('shop').hidden) doneShop(); closeAll(); });
function openSupply() {
  const want = {}; S.G.forEach(g => g.p === 2 && g.o.forEach((d, i) => { if (!(g.sv >> i & 1)) want[d] = (want[d] || 0) + 1; }));
  $('dishes').innerHTML = DISH.map((d, i) => i).sort((a, b) => (want[b] ? 1 : 0) - (want[a] ? 1 : 0)).map(i => [DISH[i], i]).map(([d, i]) => has(S, i) ? `<button data-d="${i}" ${canMake(S, i) ? '' : 'disabled style="opacity:.5"'} class="${want[i] ? 'want' : ''}">${want[i] ? `<i>${want[i]}</i>` : ''}<img src="${icon(i)}" alt="">${d.n}<small>${canMake(S, i) ? `${ST_NAME[d.st]}، بيكفي ${portions(S, i)}` : 'خلص: ' + NEED[i].filter(([g, n]) => S.st[g] < n).map(([g]) => GOODS[g].n).join(' و')}</small></button>` : '').join(''); $('supply').hidden = false;
}
$('dishes').onclick = e => { const b = e.target.closest('button'); if (b) { act('g', +b.dataset.d); $('supply').hidden = true; } };
const staffUI = row => `<p style="margin:0 4px 6px">الموظف بيشتغل لحاله كل يوم، وأجرته بتنخصم آخر النهار. أجور اليوم: ${wages(S)} ليرة</p>` + STAFF.map((x, i) => { const v = S.em[i], n = v ? `${x.n} (${v > 1 ? 'محترف' : 'مبتدئ'})` : x.n, w = Math.round(x.w * (v ? [1, 1.5][v - 1] : 1)); return row('staff', i, n, `${x.d}. أجرته ${w} باليوم${v === 1 ? '. التدريب بيخليه أسرع' : ''}`, View.pic('staff', i), i > 4 && !v ? 'بدها مطعم كبير' : 'محترف', i === 4 && !S.sh.some(v => v) ? 'لازم يكون عندك ملحمة أو زريبة أول' : '').replace(/<\/div>$/, v ? `<button class="fire" data-f="${i}">${fireId === i ? 'متأكد؟' : 'سرّحه'}</button></div>` : '</div>'); }).join('');
const upPic = i => View.pic('up', i, Math.min(UP[i].c.length, S.u[i] + 1));
let sect = 0; const SECT = [['أكلات المطعم', d => d.st < 7], ['ركن البيتزا', d => d.st === 7], ['ركن البرغر', d => d.st === 8]];
let fireId = -1, tab = 'dish', shopK = '';
function shop() {
  const k = [tab, sect, Math.round(S.m), S.D, S.S, S.L, S.T, S.u, S.dc, S.sh, S.em, S.tr.d, S.wl, S.wo, S.fl, S.G.length + S.V.length > 0, !!S.or].join('|'); if (k === shopK) return; shopK = k; $('shopM').textContent = Math.round(S.m) + ' ليرة';
  document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  const moveB = '<button class="go" data-arr style="min-height:50px;font-size:22px;background:var(--teal);box-shadow:0 4px 0 #0d363e;margin-bottom:6px">رتّب المكان: حرّك أي غرض</button>';
  const row = (kind, i, n, d, img, done, lock) => { const p = price(S, kind, i); return `<div class="row">${img ? `<img src="${img}" alt="">` : ''}<div><b>${n}</b><span>${lock || d}</span></div>${p === null ? `<em>${done || 'كامل'}</em>` : `<button data-k="${kind}" data-i="${i}" ${S.m < p || lock ? 'disabled' : ''}>${p}</button>`}</div>`; };
  const pick3 = (kind, names, cur, pic) => `<h3 style="margin:8px 4px 0;font-size:22px">${{ floor: 'الأرضية', paint: 'لون الحيطان', art: 'رسمة الحيطان' }[kind]}</h3>` + names.map((n, i) => { const p = price(S, kind, i), c = pic(i); return `<div class="row">${c[0] === '#' ? `<span class="sw" style="background:${c}"></span>` : `<img class="sw" src="${c}" alt="">`}<div><b>${n}</b></div><button data-k="${kind}" data-i="${i}" class="${i === cur ? 'on' : ''}" ${i === cur || (p > 0 && S.m < p) ? 'disabled' : ''}>${i === cur ? 'مركّب' : p ? p : 'ركّب'}</button></div>`; }).join('');
  $('shopL').innerHTML = tab === 'dish' ? `<div class="sect">${SECT.map(([n], i) => `<button data-sect="${i}" aria-pressed="${i === sect}">${n}</button>`).join('')}</div>` + (sect && !hasSt(S, 6 + sect) ? `<p style="margin:6px 4px">أول صنف بتشتريه من هون بيجي معه ${ST_NAME[6 + sect]}، وإنتو بتختاروا مكانه بالمطبخ.</p>` : '') + DISH.map((d, i) => i).filter(i => SECT[sect][1](DISH[i])).sort((a, b) => has(S, a) - has(S, b) || DISH[a].u - DISH[b].u).map(i => [DISH[i], i]).map(([d, i]) => row('dish', i, d.n, `بينباع بـ ${d.p}، وبيكلفك ${Math.round(costOf(S, i))}. بياخذ ${NEED[i].map(([g, n]) => GOODS[g].n + (n > 1 ? ' ×' + n : '')).join('، ')}. ${ST_NAME[d.st]}، ${d.t} ثواني${d.w ? `، وبعد ${d.w} ثواني بينحرق` : '، ما بينحرق'}`, icon(i), 'مفتوح')).join('')
    : tab === 'eq' ? ST_NAME.map((n, i) => hasSt(S, i) ? row('eq', i, `${n} (مستوى ${S.S[i] + 1})`, `بيوسع ${S.S[i] + 1}. الترقية: مكان زيادة وأسرع بـ 25%`, View.pic('eq', i, Math.min(2, S.S[i] + 1))) : '').join('') + UP.map((u, i) => i === 2 || i === 4 ? '' : row('up', i, u.n + (i > 4 && S.u[i] ? ` (مستوى ${S.u[i]})` : ''), i === 5 ? `${u.d}. هلأ بيوسع ${storeCap(S)} من كل نوع` : u.d, upPic(i))).join('')
    : tab === 'place' ? moveB + row('expand', 0, S.L < MAXL ? 'توسيع لـ ' + EXPAND_N[S.L] : EXPAND_N[MAXL - 1], `هلأ: ${EXPAND_N[S.L - 1]} (${S.L} من ${MAXL}). التوسيع بيكبّر المكان${S.L < MAXL ? ` وبيوسع ${TABLE_MAX[S.L]} طاولة` : ''}`, View.pic('expand', 0, Math.min(MAXL - 1, S.L)), 'أكبر حجم', S.L < MAXL && (S.G.length || S.V.length || S.or || S.tr.d) ? 'لازم ما يكون في زباين ولا طلبية، والسيارة مصفوفة' : '') + row('table', 0, 'طاولة جديدة', `عندك ${S.T}، والمكان بيوسع ${TABLE_MAX[S.L - 1]}. بتختار وين تنحط`, View.pic('table', 0), 'المكان مليان، وسّع') + SHOPS.map((x, i) => i === 2 && !S.sh[1] ? `<div class="row"><img src="${View.goodsIc[GN].toDataURL()}" alt=""><div><b>${x.n}</b><span>${x.d}. لازم الزريبة أول</span></div><em>${x.c}</em></div>` : row('shop', i, x.n, x.d, View.goodsIc[[5, 8, GN][i]].toDataURL(), 'إلك')).join('') + row('up', 2, UP[2].n + (S.u[2] ? ' (مستوى ' + S.u[2] + ')' : ''), UP[2].d, upPic(2)) + (S.sh[2] ? row('up', 4, UP[4].n, UP[4].d, upPic(4)) : '')
    : tab === 'staff' ? staffUI(row)
    : tab === 'paint' ? pick3('floor', FLOOR.slice(0, S.dc[0] + 1), S.fl, i => View.pic('floor', i, i)) + pick3('paint', PAINT.map(p => p[0]), S.wl[0], i => View.wallPic(i, 0)) + pick3('art', ART.map(p => p[0]), S.wl[1], i => View.wallPic(S.wl[0], i))
    : moveB + DECOR.map((d, i) => row('decor', i, d.n + (d.d.length > 1 ? ` (${Math.min(d.d.length, S.dc[i] + 1)} من ${d.d.length})` : ''), (d.d[S.dc[i]] || d.d[d.d.length - 1]) + '. بقشيش أعلى وزباين أصبر', View.pic('decor', i, Math.min(d.d.length, S.dc[i] + 1)))).join('');
}
$('shopL').onclick = e => { if (watching()) return; const b = e.target.closest('button'); if (b && b.dataset.f) { const i = +b.dataset.f; if (fireId === i) { act('fi', i); fireId = -1; } else fireId = i; shopK = ''; shop(); return; } if (b && b.dataset.sect) { sect = +b.dataset.sect; $('shopL').scrollTop = 0; return shop(); } if (b && 'arr' in b.dataset) return startPlace(); if (b && !b.disabled) { const k = b.dataset.k, i = +b.dataset.i; if (gains(S, k, i).length) startPlace(k, i); else act('b', k, i); } };
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (watching()) return; tab = b.dataset.tab; $('shopL').scrollTop = 0; shop(); });
const openShop = () => { if (!takeShop()) return; shopK = ''; shop(); $('shop').hidden = false; }; $('shopB').onclick = openShop; $('sumShop').onclick = openShop;
$('sndB').onclick = () => { Sound.wake(); closeAll(); sndUI(); $('snd').hidden = false; };
function sndUI() { $('sndL').innerHTML = [['m', 'الموسيقى', 'عود وناي ودربكة'], ['f', 'أصوات المطعم', 'الطبخ والناس والشارع']].map(([k, n, d]) => `<div class="row"><div><b>${n}</b><span>${d}</span></div><div class="lev" style="flex:none">${[[0, 'بلا'], [.35, 'واطي'], [.7, 'وسط'], [1, 'عالي']].map(([v, t]) => `<button data-v="${k},${v}" aria-pressed="${Math.abs(Sound.vol[k] - v) < .15}">${t}</button>`).join('')}</div></div>`).join('') + `<div class="row"><div><b>شكل اللعبة</b><span>التلقائي بيخفف إذا الجوال تعب</span></div><div class="lev" style="flex:none">${[[0, 'تلقائي'], [1, 'خفيف'], [3, 'سينمائي']].map(([v, t]) => `<button data-gfx="${v}" aria-pressed="${View.gfx === v}">${t}</button>`).join('')}</div></div>` + (window.Hara ? `<div class="row"><div><b>أصحابي</b><span>أصوات اللي فاتحين المايك</span></div><div class="lev" style="flex:none">${[[1, 'اسمعهم'], [0, 'اكتمهم']].map(([v, t]) => `<button data-hear="${v}" aria-pressed="${Hara.hear === v}">${t}</button>`).join('')}</div></div>` : ''); $('wave').style.display = Sound.vol.m + Sound.vol.f ? '' : 'none'; }
$('sndL').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.gfx) { View.setGfx(+b.dataset.gfx); return sndUI(); } if (b && b.dataset.hear) { Hara.hear = +b.dataset.hear; return sndUI(); } if (b) { const [k, v] = b.dataset.v.split(','); Sound.level(k, +v); sndUI(); Sound.play('ding'); } };
document.querySelectorAll('.full').forEach(b => b.onclick = async e => { e.preventDefault(); if (!await Screen.full()) { closeAll(); $('fs').hidden = false; } }); $('fsOk').onclick = () => $('fs').hidden = true;
$('helpB').onclick = () => { closeAll(); $('help').hidden = false; }; $('again').onclick = () => location.reload(); View.onlost = () => { if (playing) save(); $('lost').hidden = false; };

// ---------- الكاشير ----------
const CLR = { 100: '#7a3b8a', 50: '#2f7d4a', 20: '#2f6fa6', 10: '#b5542e', 5: '#8a7a3a' }, money = (v, tag = 'span') => v >= 5 ? `<${tag} class="note" style="--c:${CLR[v]}">${v}</${tag}>` : `<${tag} class="coin">${v}</${tag}>`;
const cashOf = v => { const o = []; for (const n of [100, 50, 20, 10, 5, 1]) while (v >= n) { o.push(n); v -= n; } return o; };
let bill = 0, back = [], tried = 0;
function openCash() { const g = S.G.find(g => g.p === 5); if (!g) return; closeAll(); bill = g.id; back = []; tried = 0; cashUI(); $('cash').hidden = false; }
function cashUI() {
  const g = S.G.find(g => g.id === bill && g.p === 5); if (!g) { $('cash').hidden = true; return; } const y = payOf(S, g), sum = back.reduce((a, b) => a + b, 0), due = y.gave - y.bill;
  const left = `<div class="bill">${g.o.map(d => `<p><span>${DISH[d].n}</span><span>${priceOf(S, d)}</span></p>`).join('')}<p><span>الحساب</span><span>${y.bill} ليرة</span></p>${y.card ? '<div class="gave">بدّه يدفع بالبطاقة</div>' : `<div class="gave">الزبون عطاك ${cashOf(y.gave).map(v => money(v)).join('')}</div>`}</div>`;
  $('cashB').innerHTML = `<div class="two">${left}<div>` + (y.card ? '<p class="eq">مرّر البطاقة على الماكينة</p><div class="btns"><button class="ok" data-pay="1">مرّر البطاقة</button></div>' : `<p class="eq">${y.gave} − ${y.bill} = <em>${S.u[3] ? due : '؟'}</em></p><div class="till">${[50, 20, 10, 5, 1].map(v => `<button data-c="${v}" aria-label="${v} ليرة">${money(v)}</button>`).join('')}</div><p class="eq" style="margin-top:8px">رجّعت: <em>${sum}</em></p><div class="btns"><button data-un="1" ${back.length ? '' : 'disabled'}>امسح</button><button class="ok" data-pay="1">${tried ? 'متأكد؟ سلّم الباقي' : 'سلّم الباقي'}</button></div>`) + '</div></div>';
}
$('cashB').onclick = e => {
  const b = e.target.closest('button'), g = S.G.find(g => g.id === bill && g.p === 5); if (!b || !g) return; const y = payOf(S, g), sum = back.reduce((a, b) => a + b, 0);
  if (b.dataset.c) { if (sum + +b.dataset.c <= y.gave) { back.push(+b.dataset.c); tried = 0; Sound.play(+b.dataset.c > 1 ? 'paper' : 'coin'); } } else if (b.dataset.un) { back = []; tried = 0; }
  else { if (!y.card && sum !== y.gave - y.bill && !tried) { tried = 1; Sound.play('raw'); cashUI(); return; } act('p', bill, sum); $('cash').hidden = true; return; } cashUI();
};
function openPrices() { closeAll(); priceUI(); $('prices').hidden = false; }
function priceUI() { $('priceL').innerHTML = `<p style="margin:0 4px 6px">إنتو بتحددوا السعر. الزباين هلأ بيتقبلوا لحد ${Math.round(fair(S) * 100)}% فوق سعر السوق، وكل ما زادت السمعة والديكور بيتقبلوا أكثر.</p>` + DISH.map((d, i) => has(S, i) ? `<div class="row"><img src="${icon(i)}" alt=""><div><b>${d.n}</b><span>بيكلفك ${Math.round(costOf(S, i))}، ربحك <strong>${Math.round(priceOf(S, i) - costOf(S, i))}</strong>. ${over(S, i) > 1 ? '<u class="up">غالي كثير، رح يهربوا</u>' : over(S, i) > 0 ? '<u class="up">غالي شوي على زباينك</u>' : markup(S, i) > 0 ? '<u class="dn">سعر ممتاز إلك</u>' : markup(S, i) < 0 ? 'رخيص، بيجيب زباين أكثر' : 'سعر السوق، فيك ترفعه'}</span></div><div class="step" style="flex:none"><button data-p="${i},-1" aria-label="نزّل السعر">−</button><b>${priceOf(S, i)}</b><button data-p="${i},1" aria-label="علّي السعر">+</button></div></div>` : '').join(''); }
$('priceL').onclick = e => { const b = e.target.closest('button'); if (b) { const [i, v] = b.dataset.p.split(','); act('pr', +i, +v); Sound.play('tap'); setTimeout(priceUI, host ? 0 : 350); } };

// ---------- الملحمة والزريبة ----------
let meatId = 0, wt = 0, cutting = false;
function openScale() { const v = S.V.find(v => v.k === 0 && v.p === 1); if (!v) return; closeAll(); meatId = v.id; wt = 0; cutting = false; $('scaleT').textContent = `الزبون بدّه ${v.v / 2} كيلو لحمة`; $('scale').hidden = false; }
$('cutB').onpointerdown = e => { e.preventDefault(); cutting = true; Sound.play('cut'); }; for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => cutting = false);
$('meatOk').onclick = () => { act('m', meatId, +wt.toFixed(1)); $('scale').hidden = true; };
function scaleTick(dt) {
  if ($('scale').hidden) return; const v = S.V.find(v => v.id === meatId && v.p === 1); if (!v) { $('scale').hidden = true; return; } const was = Math.floor(wt); if (cutting) wt = Math.min(6, S.st[5], wt + dt * 1.15); if (Math.floor(wt) > was) Sound.play('cut');
  const P = (w, r) => { const a = Math.PI * (1 - w / 6); return [110 + Math.cos(a) * r, 115 - Math.sin(a) * r]; }, arc = (a, b, c, w) => { const [x, y] = P(a, 88), [X, Y] = P(b, 88); return `<path d="M${x} ${y}A88 88 0 0 1 ${X} ${Y}" fill="none" stroke="${c}" stroke-width="${w}"/>`; }, [nx, ny] = P(wt, 80);
  $('dial').innerHTML = arc(0, 6, '#e3cfa6', 16) + arc(v.v - .15, v.v + .15, '#4ea33c', 18) + [0, 1, 2, 3, 4, 5, 6].map(i => { const [x, y] = P(i, 66); return `<text x="${x}" y="${y + 4}" font-size="12" text-anchor="middle" fill="#40200e">${i / 2}</text>`; }).join('') + `<path d="M110 115L${nx} ${ny}" stroke="#b3311f" stroke-width="4" stroke-linecap="round"/><circle cx="110" cy="115" r="8" fill="#40200e"/>`;
  $('scaleW').textContent = (wt / 2).toFixed(2) + ' كيلو'; $('meatOk').disabled = wt < .2;
}
let dealId = 0; function openDeal() { const v = S.V.find(v => v.k === 1 && v.p === 1); if (!v) return; closeAll(); dealId = v.id; $('deal').hidden = false; dealUI(); }
function dealUI() { const v = S.V.find(v => v.id === dealId && v.p === 1); if (!v) { $('deal').hidden = true; return; } const q = v.a ? `آخر كلام عندي ${v.v} ليرة، ولا بمشي!` : `بعطيك ${v.v} ليرة بهالخروف، شو قلت؟`; if ($('dealQ').textContent !== q) $('dealQ').textContent = q; }
$('dealOk').onclick = () => { act('h', dealId, 1); $('deal').hidden = true; }; $('dealUp').onclick = () => { act('h', dealId, 0); setTimeout(dealUI, 0); };

// ---------- دفتر الطلبيات ----------
let cart = Array(GN).fill(0), atShop = false, atMk = false;
function openBook(e) { closeAll(); atMk = !!car && !!focus && focus.id === 'gmarket' && !(e && e.type); atShop = atMk || (!!focus && focus.id === 'trade' && !(e && e.type)); cart = Array(GN).fill(0); $('book').hidden = false; bookUI(); }
$('bookB').onclick = openBook;
const uses = i => i === 8 ? S.sh[1] : i === 5 && S.sh[0] || NEED.some((n, d) => has(S, d) && n.some(x => x[0] === i));
function bookUI() {
  cart = cart.map((v, i) => Math.min(v, maxBox(S, i, atMk))); const c = orderCost(S, cart, atMk), left = carBox(S) - sum(S.tr.g) - sum(cart); $('bookT').textContent = atMk ? 'سوق الجملة' : atShop ? 'دكان أبو محمود' : 'دفتر الطلبيات'; $('bookM').textContent = Math.round(S.m) + ' ليرة';
  $('bookL').innerHTML = `<p style="margin:0 4px 6px">${atMk ? 'بسوق الجملة كل البضاعة موجودة.' : 'البضاعة دايماً موجودة، والأسعار بتتغير كل يوم.'} المخزن بيوسع ${storeCap(S)} من كل نوع.</p>` + GOODS.map((g, i) => uses(i) ? `<div class="row ${S.st[i] < (i === 8 ? 1 : 5) ? 'low' : ''}"><img src="${View.goodsIc[i].toDataURL()}" alt=""><div><b>${g.n}</b><span>عندك <strong>${r1(S.st[i])}</strong>${g.f ? '، طازة وبتخرب' : ''}. ${i === 8 ? 'الواحد' : 'صندوق ' + g.b} بـ ${Math.ceil(boxCost(S, i, atMk))}${i === 8 ? '' : mkt(S, i).p > 1.1 ? ' <u class="up">غالي اليوم</u>' : mkt(S, i).p < .95 ? ' <u class="dn">رخيص اليوم</u>' : ''}</span></div><div class="step" style="flex:none"><button data-g="${i},-1" aria-label="نقّص">−</button><b>${cart[i]}</b><button data-g="${i},1" aria-label="زيد">+</button></div></div>` : '').join('') + (S.lg.length ? `<p class="log">آخر الطلبيات: ${S.lg.map(([d, c, n]) => `يوم ${num(d)}، ${num(n)} صناديق بـ ${num(c)}`).join(' | ')}</p>` : '');
  const over = S.m - c < -DEBT, full = atMk && left < 0, way = S.or && !atShop; $('bookS').textContent = way ? 'في طلبية بالطريق، استنى لتوصل' : full ? 'السيارة ما بتوسع كل هاد' : over ? 'التاجر ما بيدينك أكثر من ' + DEBT + ' ليرة' : c ? `المجموع ${c} ليرة. ${atMk ? `بتتحمّل بالسيارة، ضايل مكان لـ ${left}` : atShop ? 'بتاخذها معك فوراً' : 'بتوصل بالسيارة لقدّام الباب'}` : atMk ? `أرخص بـ 35%. السيارة بتوسع ${left} صندوق` : 'زيد الصناديق اللي بدك ياها';
  $('bookO').textContent = atShop ? 'اشتري' : 'اطلب'; $('bookO').disabled = !c || over || way || full; $('bookR').disabled = !S.ol.some(v => v); $('bookA').textContent = S.au ? 'طلب تلقائي كل صبح: شغّال' : 'طلب تلقائي كل صبح: مطفي';
}
$('bookL').onclick = e => { const b = e.target.closest('button'); if (!b) return; const [i, v] = b.dataset.g.split(',').map(Number); cart[i] = Math.max(0, Math.min(maxBox(S, i, atMk), cart[i] + v)); Sound.play('tap'); const y = $('bookL').scrollTop; bookUI(); $('bookL').scrollTop = y; };
$('bookR').onclick = () => { cart = S.ol.map((v, i) => uses(i) ? Math.min(v, maxBox(S, i, atMk)) : 0); bookUI(); }; $('bookA').onclick = () => { act('au', S.au ? 0 : 1); setTimeout(bookUI, host ? 0 : 350); }; $('bookO').onclick = () => { act('o', cart, atMk ? 2 : atShop ? 1 : 0); $('book').hidden = true; };

// ---------- ترتيب المكان ----------
// pl.buy: شراء ناطر مكان. بدونها: وضع الترتيب، كل غرض بينسحب بالإصبع
let pl = null; const PM = ['تمام، المكان مناسب', 'المكان مش فاضي', 'هيك بيسكّر الطريق'];
function startPlace(kind, i) {
  closeAll(); const l = layout(S.L); pl = { id: null, x: 0, z: 0, err: 0, cx: Math.max(6, Math.min(l.W - 2, me.x)), cz: Math.min(l.D + 1, me.z), got: [], ptr: null, mv: {}, st: S }; keys.KeyW = 0; joy.x = joy.y = 0;
  if (S.ph === 2) $('sum').hidden = true; if (kind) { pl.buy = [kind, i]; pl.ids = gains(S, kind, i); pl.pend = true; if (!nextItem()) return; } $('place').hidden = false; $('app').classList.add('placing'); View.setPlace(pl); placeUI();
}
function endPlace() { pl = null; View.setPlace(null); $('place').hidden = true; $('app').classList.remove('placing'); if (S.ph === 2 && S.by === self()) { shopK = ''; shop(); $('shop').hidden = false; } }
function trial() { const now = performance.now(), t = pl.buy ? after(S, ...pl.buy) : { ...S, ps: { ...S.ps }, sk: [] }; for (const [k, x, z] of pl.got) t.ps[k] = [x, z]; for (const k in pl.mv) if (now < pl.mv[k][2]) t.ps[k] = pl.mv[k].slice(0, 2); if (pl.buy) t.sk = pl.ids.slice(pl.got.length + 1); return t; }
function nextItem() {
  pl.id = pl.ids[pl.got.length]; pl.st = trial(); const b = basePos(pl.st, pl.id), p = placeErr(pl.st, pl.id, b[0], b[1]) ? findSpot(pl.st, pl.id) : b;
  if (!p) { endPlace(); warnId = 'x'; warnMsg = 'ما في مكان فاضي، رتّب الأغراض أول'; warnT = performance.now(); Sound.play('raw'); return false; } pl.x = p[0]; pl.z = p[1]; pl.err = 0; pl.k = ''; pl.cx = p[0]; pl.cz = p[1] + .6; return true;
}
function placeUI(msg) {
  const n = pl.buy && pl.ids.length, t = pl.buy ? `${itemName(pl.id)}${n > 1 ? ` ${pl.got.length + 1} من ${n}` : ''}` : pl.id ? itemName(pl.id) : 'رتّب المكان', d = msg || (pl.id ? PM[pl.err] : 'اسحب أي غرض. ولتشوف باقي المكان اسحب الأرض'), k = [t, d, pl.err, !!pl.id].join(); if (k === pl.ui) return; pl.ui = k;
  $('placeB').hidden = !!pl.watch; $('placeT').textContent = (pl.watch ? pl.watch + ': ' : '') + t; $('placeD').textContent = pl.watch ? (pl.id ? 'عم ننقّي المكان المناسب' : 'ترتيب المكان شغّال') : d; $('placeM').className = msg || (pl.id && pl.err) ? 'bad' : pl.id ? 'good' : ''; $('placeOk').hidden = false; $('placeOk').textContent = pl.buy ? 'حطه هون' : 'خلصت'; $('placeOk').disabled = !!pl.buy && pl.err > 0; $('placeNo').hidden = !pl.buy;
}
const snapTo = v => Math.round(v * 10) / 10, itemAt = (x, z, pad) => itemsOf(pl.st).map(id => { const p = posOf(pl.st, id), [a, b] = sizeOf(id); return { id, p, in: Math.abs(x - p[0]) < a + pad && Math.abs(z - p[1]) < b + pad, d: Math.hypot(x - p[0], z - p[1]) + (id[0] === 'r' ? 50 : 0) }; }).filter(o => o.in).sort((a, b) => a.d - b.d)[0];
const pz = $('place');
pz.onpointerdown = e => {
  if (!pl || pl.watch || pl.ptr || e.target.closest('button')) return; try { pz.setPointerCapture(e.pointerId); } catch { } const [px, py] = Screen.at(e), g = View.ground(px, py), o = pl.ptr = { id: e.pointerId, px, py, sx: px, sy: py, g, moved: 0 }; pl.note = '';
  if (pl.buy) { const [a, b] = sizeOf(pl.id); if (Math.abs(g[0] - pl.x) < a + .5 && Math.abs(g[1] - pl.z) < b + .5) o.off = [pl.x - g[0], pl.z - g[1]]; }
  else { const it = itemAt(...g, .3); if (it && inUse(S, it.id)) { pl.note = it.id[0] === 't' ? 'في زباين على هالطاولة، استنى يخلصوا' : 'في أكل عليه، طلّعه أول'; Sound.play('raw'); } else if (it) { pl.id = it.id; pl.x = it.p[0]; pl.z = it.p[1]; pl.err = 0; pl.k = ''; o.off = [pl.x - g[0], pl.z - g[1]]; pl.drag = true; Sound.play('tap'); } }
};
pz.onpointermove = e => { const o = pl && pl.ptr; if (!o || o.id !== e.pointerId) return; [o.px, o.py] = Screen.at(e); if (Math.hypot(o.px - o.sx, o.py - o.sy) > 9) o.moved = 1; };
pz.onpointerup = pz.onpointercancel = e => {
  const o = pl && pl.ptr; if (!o || o.id !== e.pointerId) return; placeTick(0); pl.ptr = null; pl.drag = false;
  if (pl.buy) { if (!o.off && !o.moved) { pl.x = snapTo(o.g[0]); pl.z = snapTo(o.g[1]); } return; }
  if (pl.id && o.moved) { if (pl.err) { pl.note = PM[pl.err] + '، رجع لمكانه'; Sound.play('raw'); } else { pl.mv[pl.id] = [pl.x, pl.z, performance.now() + 1500]; act('mv', pl.id, [pl.x, pl.z]); } } pl.id = null;
};
function placeTick(dt) {
  const o = pl.ptr, l = layout(S.L);
  if (o) {
    if (o.off) { // عند طرف الشاشة، الكاميرا بتلحق الإصبع
      const m = 64, I = Screen.in, ex = o.moved ? (o.px < m + I[0] ? -1 : o.px > Screen.w - m - I[2] ? 1 : 0) : 0, ez = o.moved ? (o.py < m + I[1] ? -1 : o.py > Screen.h - m - I[3] ? 1 : 0) : 0, c = Math.cos(View.YAW), s = Math.sin(View.YAW);
      pl.cx += (ex * c + ez * s) * 6 * dt; pl.cz += (-ex * s + ez * c) * 6 * dt; const g = View.ground(o.px, o.py); if (o.moved) { pl.x = snapTo(g[0] + o.off[0]); pl.z = snapTo(g[1] + o.off[1]); }
    } else if (o.moved && dt) { const g = View.ground(o.px, o.py); pl.cx += o.g[0] - g[0]; pl.cz += o.g[1] - g[1]; }
    pl.cx = Math.max(-9, Math.min(l.W + 13, pl.cx)); pl.cz = Math.max(0, Math.min(l.D + 4, pl.cz));
  }
  pl.st = trial(); if (pl.id) { if (pl.buy && !gains(S, ...pl.buy).includes(pl.id)) return endPlace(); const k = pl.id + pl.x + ',' + pl.z + JSON.stringify(pl.st.ps); if (k !== pl.k) { pl.k = k; pl.err = placeErr(pl.st, pl.id, pl.x, pl.z); } } placeUI(pl.note);
}
$('placeNo').onclick = () => { if (pl && pl.watch) return; Sound.play('tap'); endPlace(); };
$('placeOk').onclick = () => { if (!pl || pl.watch) return; if (!pl.buy) { Sound.play('tap'); return endPlace(); } placeTick(0); if (!pl || pl.err) return; pl.got.push([pl.id, pl.x, pl.z]); pl.ptr = null; if (pl.got.length < pl.ids.length) { Sound.play('put'); nextItem(); return; } const [k, i] = pl.buy, got = pl.got; act('b', k, i, got); endPlace(); };
// إذا انحط غرض فوق لاعب، بيزيح لأقرب مكان فاضي
let freeAt = 0; function unstick(ts) { if (ts - freeAt < 400 || car) return; freeAt = ts; const sol = SOLID(); if (free(me.x, me.z, sol)) return; for (let r = .2; r < 4; r += .2) for (let a = 0; a < 6.28; a += .4) { const x = me.x + Math.cos(a) * r, z = me.z + Math.sin(a) * r; if (free(x, z, sol)) { me.x = x; me.z = z; return; } } }
// ---------- السوق آخر النهار: واحد بيتسوق والكل بيشوف معه ----------
let claimT = -1e4, seenBuy = -1, wPl = false, sumK = ''; const TABS = ['dish', 'place', 'staff', 'eq', 'decor', 'paint'];
const other = () => S && S.ph === 2 && S.by && S.by !== self() ? crew().find(p => p.id === S.by) : null, watching = () => !!other(), nameOf = id => id === self() ? me.name : String((crew().find(p => p.id === id) || { d: {} }).d.n || 'لاعب').slice(0, 12);
const what = (k, i) => ({ dish: () => DISH[i].n, eq: () => ST_NAME[i], up: () => UP[i].n, table: () => 'طاولة جديدة', expand: () => 'توسيع المطعم', staff: () => STAFF[i].n, shop: () => SHOPS[i].n, decor: () => DECOR[i].n, floor: () => 'أرضية ' + FLOOR[i], paint: () => 'دهان ' + PAINT[i][0], art: () => 'رسمة ' + ART[i][0] }[k] || (() => ''))();
const wView = () => { const b = $('shopL'), o = { t: TABS.indexOf(tab), c: sect, y: +(b.scrollTop / Math.max(1, b.scrollHeight - b.clientHeight)).toFixed(3), o: $('shop').hidden ? 0 : 1 }; if (pl) o.p = [pl.buy ? pl.buy[0] : '', pl.buy ? pl.buy[1] : 0, pl.id || '', +pl.x.toFixed(2), +pl.z.toFixed(2), pl.err, +pl.cx.toFixed(1), +pl.cz.toFixed(1), pl.got]; return o; };
function takeShop() { if (S.ph !== 2) return true; if (watching()) return false; claimT = performance.now(); if (S.by !== self()) act('sh', 1); return true; }
function doneShop() { if (S.ph === 2 && !watching()) { act('sh', 0); claimT = -1e4; } }
const unwatch = () => { if (pl && pl.watch) { pl = null; View.setPlace(null); $('place').hidden = true; $('app').classList.remove('placing'); } $('shop').classList.remove('watch'); $('shop').hidden = true; $('placeB').hidden = false; $('shopT').textContent = 'تطوير المطعم'; };
function watchTick(dt) {
  const p = other(), on = !!p, sh = $('shop'); if (on !== wPl) { wPl = on; if (on) { if (pl) { pl = null; View.setPlace(null); $('place').hidden = true; $('app').classList.remove('placing'); } for (const i of ['supply', 'cash', 'scale', 'deal', 'book', 'prices', 'help']) $(i).hidden = true; Sound.play('ding'); } else unwatch(); }
  const log = S.bl || [], top = log.length ? num(log[log.length - 1][0]) : 0; if (seenBuy < 0 || top < seenBuy) seenBuy = top; else if (top > seenBuy) { seenBuy = top; const [, who, k, i] = log[log.length - 1]; if (S.ph === 2) { const e = $('buyT'); e.textContent = `${who === self() ? 'تم الشراء' : 'شراء جديد من ' + nameOf(who)}: ${what(k, i)}`; e.hidden = false; clearTimeout(e.t); e.t = setTimeout(() => { e.hidden = true; }, 3200); } }
  if (S.ph === 2 && !S.by && (!$('shop').hidden || pl && !pl.watch) && performance.now() - claimT > 2000) takeShop(); // النت قطع لحظة وضاع الدور: خذه من جديد
  if (!on) return; const w = p.d.w && typeof p.d.w === 'object' ? p.d.w : {}, nm = nameOf(p.id), q = Array.isArray(w.p) ? w.p : null;
  let ok = false; if (q) try { // بيشوفوا الغرض وهو عم يتحرك
    const kind = String(q[0]), i = num(q[1]) | 0, id = String(q[2]), buyK = kind ? [kind, i] : null, ids = buyK ? gains(S, kind, i) : []; ok = buyK ? ids.includes(id) : !id || itemsOf(S).includes(id);
    if (ok) { const x = num(q[3], 8), z = num(q[4], 5), n = pl; if (!pl) { pl = { watch: nm, x, z, cx: num(q[6], 8), cz: num(q[7], 5), got: [], mv: {}, st: S, ptr: null }; $('app').classList.add('placing'); $('place').hidden = false; View.setPlace(pl); } if (pl.id !== (id || null)) { pl.x = x; pl.z = z; } const f = Math.min(1, dt * 11); pl.id = id || null; pl.buy = buyK || undefined; pl.ids = ids; pl.pend = !!buyK; pl.drag = !buyK && !!id; pl.err = num(q[5]) | 0; pl.x += (x - pl.x) * f; pl.z += (z - pl.z) * f; pl.cx += (num(q[6], 8) - pl.cx) * f; pl.cz += (num(q[7], 5) - pl.cz) * f; pl.got = (Array.isArray(q[8]) ? q[8] : []).filter(g => Array.isArray(g) && ids.includes(g[0])).map(g => [g[0], num(g[1]), num(g[2])]); pl.st = trial(); $('sum').hidden = sh.hidden = true; placeUI(); }
  } catch { ok = false; }
  if (!ok) { if (pl && pl.watch) { pl = null; View.setPlace(null); $('place').hidden = true; $('app').classList.remove('placing'); } const nt = TABS[num(w.t)] || 'dish', ns = Math.max(0, Math.min(2, num(w.c) | 0)); if (nt !== tab || ns !== sect || sh.hidden || !sh.classList.contains('watch')) { tab = nt; sect = ns; shopK = ''; sh.classList.add('watch'); $('shopT').textContent = 'التسوق هلأ مع ' + nm; $('sum').hidden = true; sh.hidden = false; shop(); } const b = $('shopL'), y = num(w.y) * Math.max(0, b.scrollHeight - b.clientHeight); if (Math.abs(b.scrollTop - y) > 2) b.scrollTop += (y - b.scrollTop) * Math.min(1, dt * 9) + Math.sign(y - b.scrollTop); }
}
$('open').onclick = $('next').onclick = () => { Sound.wake(); act('s'); };
let sumFor = -1;
// المهمة الحالية: عنوان، شرح قصير، هدف للسهم، وصورة
function hint() {
  const H = (t, s, to, ic, w) => ({ t, s, to, ic, w }), h = held(), gi = i => View.goodsIc[i];
  if (performance.now() - warnT < 2200 && warnId) return H(warnMsg, 'اكبس كمان مرة للتأكيد', '', null, 1);
  const tb = g => 't' + g.tb, good = c => quality(c[0], c[1]), ready = S.K.flatMap((k, i) => k.map(c => [i, c])).find(([, c]) => good(c) < 3), low = GOODS.findIndex((g, i) => i !== 8 && uses(i) && S.st[i] < 2);
  if (h.some(i => i[1] > 2)) return H('هاد الصحن خربان', 'ارميه بالزبالة', 'bin', View.icons[h.find(i => i[1] > 2)[0]]);
  const raw = h.find(i => i[1] === 0); if (raw) return H('اطبخ: ' + DISH[raw[0]].n, 'حطه على ' + ST_NAME[DISH[raw[0]].st], 'k' + DISH[raw[0]].st, View.icons[raw[0]]);
  if (h.length) { const g = S.G.find(g => g.p === 2 && h.some(x => g.o.some((o, i) => o === x[0] && !(g.sv >> i & 1)))); return g ? H('قدّم الصحن', 'الطاولة اللي عليها السهم ناطرة', tb(g), View.icons[h[0][0]]) : H('ما حدا طالبه هلأ', 'حطه على الرف لحد ما ينطلب', 'c' + Math.max(0, S.C.indexOf(0)), View.icons[h[0][0]]); }
  const E = S.em, job = S.J[0], jn = job && HOMES[job.h].n, ts = job && `باقي ${Math.ceil(job.t / 10) * 10} ثانية`, own = S.tr, rk = () => S.ro ? S.ro[0] >= ROAST_T ? H('الخروف استوى', 'قطّعه قبل ما ينحرق', 'roast', gi(GN)) : S.ro[1] > 7 ? H('لفّ السيخ', 'الخروف رح ينحرق من جهة وحدة', 'roast', gi(GN)) : null : null;
  if (car) {
    if (own.l) { const j = S.J.find(j => true); if (j) return H('وصّل الذبيحة', `${HOMES[j.h].n}، باقي ${Math.ceil(j.t / 10) * 10} ثانية`, 'gd' + j.h, gi(GN)); }
    if (sum(own.g)) return H('البضاعة بالسيارة', 'ارجع عالمطعم ونزّلها', 'ghome', gi(1)); if (job && S.rp >= TRAY) return H('حمّل ذبيحة لـ ' + jn, 'وقّف قدّام المشوى. ' + ts, 'groast', gi(GN));
    return H('وين رايحين؟', 'سوق الجملة آخر الطريق عالشمال', 'gmarket', gi(1));
  }
  if (S.or && S.or[0] === 1 && !E[3]) return H('وصلت البضاعة', 'اطلع لبرا ونزّلها من السيارة', 'truck', gi(1));
  if (S.ph === 0) return low >= 0 && !S.or ? H('ناقصك ' + GOODS[low].n, 'اطلب من زر البضاعة قبل ما تفتح', '', gi(low)) : H('جاهزين؟', 'افتحوا المطعم، أو اطلعوا تمشّوا بالشارع', '', View.icons[0]); if (S.ph !== 1) return null;
  if (ready && !E[0]) return H('استوى: ' + DISH[ready[1][0]].n, 'طلّعه قبل ما ينحرق', 'k' + ready[0], View.icons[ready[1][0]]);
  if (!E[2] && S.G.some(g => g.p === 5)) return H('في زبون بدّه يحاسب', 'روح على الكاشير وافتح الحساب', 'reg', null);
  let g = S.G.find(g => g.p === 1); if (g && !E[1]) return H('زبون جديد', 'روح خذ الطلب من الطاولة', tb(g), null);
  if (!E[4] && S.sh[2]) { const r = rk(); if (r) return r; } if (job && (own.l || S.rp >= TRAY)) return H('ذبيحة لـ ' + jn, 'اركب السيارة وحمّلها من المشوى. ' + ts, 'car', gi(GN)); if (job && !S.ro) return H('مطلوب ذبيحة كاملة', S.st[8] ? `اشوي خروف لـ ${jn}. ${ts}` : 'اطلب خروف من زر البضاعة. ' + ts, S.st[8] ? 'roast' : '', gi(GN));
  const vs = !E[4] && S.V.find(v => v.p === 1); if (vs) return vs.k === 2 ? H('زبون بدّه مشوي', 'اطلع وقدّمله من المشوى', 'roast', gi(GN)) : vs.k ? H('زبون بدّه خروف', 'اطلع على الزريبة وفاصله', 'pen', gi(8)) : H('زبون بالملحمة', 'اطلع وزنله اللحمة', 'meat', gi(5));
  const cooking = S.K.flat().map(c => c[0]).concat(S.C.filter(Boolean).map(c => c[0]), Object.values(S.H).flat().map(c => c[0]));
  for (const q of S.G) if (q.p === 2) for (let i = 0; i < q.o.length; i++) if (!(q.sv >> i & 1)) { const k = cooking.indexOf(q.o[i]); if (k >= 0) { cooking.splice(k, 1); continue; } if (E[0] && canMake(S, q.o[i])) continue; return canMake(S, q.o[i]) ? H('مطلوب: ' + DISH[q.o[i]].n, 'خذ المكونات من صناديق الخضرة', 'sup', View.icons[q.o[i]]) : H('خلصت بضاعة ' + DISH[q.o[i]].n, 'خذها فوراً من دكان أبو محمود برا', 'trade', View.icons[q.o[i]]); }
  if (S.K.flat().length) return H('الأكل عم يستوي', 'استنى الدائرة تصير خضرا', '', null); if (S.dt && !E[3] && !Object.keys(S.W).length) { let i = 0; while (!(S.dt >> i & 1)) i++; return H('نظّف الطاولة', 'الزباين ما بيقعدوا على طاولة وسخة', 't' + i, null); }
  if (low >= 0 && !S.or) return H('قرّبت تخلص: ' + GOODS[low].n, 'اطلب من زر البضاعة', '', gi(low)); if (S.tm <= 0) return H('سكّرنا الباب', 'خلّصوا الزباين اللي جوّا', '', null);
  if (darkness(S) > .5) return H('المكان معتم', 'الزباين بيزهقوا أسرع، ركّب إضاءة من التطوير', '', null); return H(hands(S) > 2 ? 'الشغل ماشي' : 'الزباين جايين', hands(S) > 2 ? 'الموظفين عم يشتغلوا، تفقّد الشارع والبضاعة' : S.d > 1 ? '' : 'أول طاولة بتوصل بعد شوي', '', null);
}
let guide = null, hintK = ''; const wiping = () => Object.values(S.W).some(w => w[0] === self()); // بيوقف مكانه لحد ما يخلص تنظيف
let cashK = ''; // أي شاشة مفتوحة بتشوف نفس الصندوق لحظة بلحظة
function cashNow() { const m = Math.round(S.m), k = m + '|' + S.m.toFixed(1) + S.bt; $('cashM').textContent = 'الصندوق: ' + m + ' ليرة'; if (k !== cashK) { cashK = k; if (!$('book').hidden) bookUI(); } }
function hud(ps) {
  const T = (i, v) => { if ($(i).textContent !== v) $(i).textContent = v; };
  T('money', String(Math.round(S.m))); T('stars', (S.r / 10).toFixed(1)); { const h = hourOf(S), H = Math.floor(h) % 24, mm = Math.floor(h % 1 * 6) * 10, lf = Math.ceil(S.tm); T('day', 'يوم ' + S.d); T('hour', (H % 12 || 12) + ':' + String(mm).padStart(2, '0') + (H < 12 ? ' ص' : ' م')); T('left', S.ph === 1 ? (S.tm > 0 ? Math.floor(lf / 60) + ':' + String(lf % 60).padStart(2, '0') : 'سكّرنا') : ''); $('left').hidden = S.ph !== 1; $('left').className = S.ph === 1 && S.tm < 30 ? 'soon' : ''; const nt = nightOf(S) > .5; if ($('sky').dataset.n !== String(nt)) { $('sky').dataset.n = nt; $('sky').innerHTML = nt ? '<path fill="#cdd9ff" d="M13 2a8 8 0 1 0 5 12A7 7 0 0 1 13 2z"/>' : '<circle cx="10" cy="10" r="4.500" fill="#ffc93c"/><path stroke="#ffc93c" stroke-width="2" d="M10 0v3M10 17v3M0 10h3M17 10h3M3 3l2 2M15 15l2 2M17 3l-2 2M5 15l-2 2"/>'; } } cashNow(); T('team', window.Hara && !Hara.on() ? 'مش متصل' : ps.length + '/3'); $('clock').lastElementChild.style.transform = `scaleX(${S.ph === 1 ? S.tm / DAY_LEN : 0})`;
  const h = hint(), hk = h ? h.t + h.s : ''; if (hk !== hintK) { hintK = hk; $('hint').hidden = !h; if (h) { T('hintT', h.t); T('hintS', h.s || ''); $('hint').className = h.w ? 'warn' : ''; $('hintI').hidden = !h.ic; if (h.ic) $('hintI').src = h.ic.url || (h.ic.url = h.ic.toDataURL()); } } guide = h && h.to ? targets(S).find(t => t.id === h.to) || null : null; if (!$('deal').hidden) dealUI(); if (!$('cash').hidden && !S.G.some(g => g.id === bill && g.p === 5)) $('cash').hidden = true; $('open').hidden = S.ph !== 0;
  const w = performance.now() - warnT < 2200 && focus && warnId === focus.id + (fa || {}).op; T('act', wiping() ? 'عم تنظّف' : w ? 'متأكد؟' : fa ? fa.t : 'قرّب'); $('act').className = !fa ? 'off' : w || fa.warn ? 'warn' : '';
  if (S.ph === 2 && sumFor !== S.d) { sumFor = S.d; T('sumT', 'خلص يوم ' + S.d); $('sumB').innerHTML = [['دخل اليوم', S.sm[0]], ['زبون انبسط', S.sm[1]], ['طاولة زعلت', S.sm[2]], ['صحن خرب', S.sm[3]], ['بيعة بالشارع', S.sm[4]], ['أجور الموظفين', S.sm[5]], ['بضاعة خربت', num(S.sm[6])]].map(([n, v]) => `<div><b>${num(v)}</b><span>${n}</span></div>`).join(''); closeAll(); $('sum').hidden = false; save(); }
  if (S.ph === 2 && !S.by && performance.now() - claimT > 2500) { if ($('sum').hidden && !busy()) $('sum').hidden = false; }
  if (S.ph === 2) { const k = JSON.stringify(S.bl || []); if (k !== sumK) { sumK = k; const a = S.bl || []; $('sumL').hidden = !a.length; $('sumL').textContent = a.length ? 'اشترينا اليوم: ' + a.map(b => `${what(b[2], b[3])} (${nameOf(b[1])})`).join('، ') : ''; } }
  if (S.ph !== 2) { if (sumFor === S.d || !$('sum').hidden) $('sum').hidden = true; sumFor = -1; }
  if (!$('shop').hidden) shop();
}

// ---------- الحلقة ----------
window.addEventListener('pagehide', () => { if (playing) save(); });
let last = 0, ambAt = 0;
function loop(ts) {
  requestAnimationFrame(loop); const dt = Math.min(.2, (ts - last) / 1000 || .016), t = ts / 1000; last = ts;
  if (!playing) return;
  netTick(ts); const others = crew().slice(0, 2);
  if (host) for (let left = dt; left > 0; left -= .05) step(S, Math.min(.05, left), 1 + others.length);
  if (!busy() && !wiping()) move(dt); else me.mv = 0;
  const id = self(); if (id !== myId) { if (S.H[myId]) { S.H[id] = S.H[myId]; delete S.H[myId]; } if (S.tr.d === myId) S.tr.d = id; myId = id; }
  watchTick(dt); carTick(); unstick(ts); if (pl && !pl.watch) placeTick(dt);
  const order = [{ id, j: joined }, ...others.map(p => ({ id: p.id, j: num(p.d.j) }))].sort((a, b) => a.j - b.j || (a.id < b.id ? -1 : 1)).map(p => p.id), l = layout(S.L);
  const ps = [{ id, x: me.x, z: me.z, r: me.r, mv: me.mv, name: me.name, look: me.look, mc: window.Hara ? Hara.mc : 0, slot: order.indexOf(id) }, ...others.map(p => ({ id: p.id, x: Math.max(-36, Math.min(l.W + 39, num(p.d.p[0], 8))), z: Math.max(0, Math.min(l.D + 12.4, num(p.d.p[1], 5))), r: num(p.d.p[2]), mv: !!p.d.p[3], name: String(p.d.n || 'لاعب').slice(0, 12), mc: num(p.d.mc), look: Math.max(0, Math.min(3, num(p.d.l) | 0)), slot: order.indexOf(p.id) }))];
  pick(); hud(ps); scaleTick(dt); View.frame(S, ps, id, dt, t, focus, guide); if (ts - ambAt > 400) { ambAt = ts; const [wx, wz] = posOf(S, 'f0'), fx = me.x - wx, fz = me.z - wz; Sound.set({ night: nightOf(S), guests: S.G.filter(g => g.p > 0 && g.p < 6).reduce((a, g) => a + g.n, 0) * (me.z > l.D ? .4 : 1), cook: S.K.flat().length * (me.z > l.D ? .3 : 1), water: Math.max(View.rain * (me.z > l.D ? .9 : .5), S.dc[5] ? Math.max(0, 1 - Math.hypot(fx, fz) / 11) : 0), smoke: S.G.some(g => g.p === 3 && g.o.includes(8)) || (S.dc[6] > 1 && me.z > l.D) ? 1 : 0, sheep: S.st[8] && Math.abs(me.x - l.W - 9.8) < 11 ? 1 : 0, near: me.z > l.D ? 1 : 0 }); } send(); if (ts - saveAt > 5000) { saveAt = ts; save(); }
}
const mine = store.get('hara-me') || {}; $('name').value = String(mine.name || '').slice(0, 12); me.look = num(mine.look) & 3;
const looks = () => document.querySelectorAll('[data-look]').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.look === me.look); b.onclick = () => { me.look = +b.dataset.look; looks(); }; }); looks();
const bad = e => { $('play').disabled = true; $('stat').textContent = 'متصفحك ما بيدعم رسم 3D، جرّب متصفح ثاني'; console.error(e); };
$('play').disabled = true;
try { View.init($('gl'), $('ov')); View.load(p => { $('play').textContent = 'عم نحمّل ' + Math.round(p * 100) + '%'; }).then(() => { $('play').textContent = 'يلا نشتغل'; $('play').disabled = false; lobby(); requestAnimationFrame(loop); }).catch(e => { bad(e); $('stat').textContent = 'ما قدرنا نحمّل الصور، تأكد من النت وافتح الصفحة من جديد (' + String(e && (e.message || e.type) || e).slice(0, 80) + ')'; }); } catch (e) { bad(e); }
window.__game = { get S() { return S; }, set S(v) { S = v; }, me, get host() { return host; }, act, get focus() { return focus && focus.id; }, newState, get pl() { return pl; } };
}
