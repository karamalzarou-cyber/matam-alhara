// الصوت كله مولّد بالكود: عود (وتر مشدود)، ناي، دربكة، ومؤثرات المطعم والشارع. لا يوجد ملفات صوت.
const Sound = (() => {
  let ac, out, music, fx, wet, noise, timer = 0, vol = { m: .7, f: .8 }, on = true, dk = 0;
  try { vol = { ...vol, ...JSON.parse(localStorage.getItem('hara-vol') || '{}') }; } catch { }
  const amb = {}, st = { night: 0, guests: 0, cook: 0, water: 0, smoke: 0, sheep: 0, near: 0 };

  function setup() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); const sr = ac.sampleRate;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; out = ac.createGain(); out.connect(comp).connect(ac.destination);
    noise = ac.createBuffer(1, sr * 2, sr); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    // صدى حوش حجر
    const ir = ac.createBuffer(2, sr * 2.2, sr); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length; lp += ((Math.random() * 2 - 1) - lp) * (.5 - t * .4); d[i] = lp * Math.pow(1 - t, 3.2); } }
    const cv = ac.createConvolver(); cv.buffer = ir; const wg = ac.createGain(); wg.gain.value = .75; wet = ac.createGain(); wet.connect(cv).connect(wg).connect(out);
    music = ac.createGain(); fx = ac.createGain(); music.connect(out); fx.connect(out); const ms = ac.createGain(); ms.gain.value = .42; music.connect(ms).connect(wet); const fs = ac.createGain(); fs.gain.value = .12; fx.connect(fs).connect(wet);
    for (const [k, type, f, q] of [['sizzle', 'highpass', 4200, .4], ['murmur', 'bandpass', 420, .8], ['water', 'bandpass', 1500, .5], ['street', 'lowpass', 260, .3]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; s.playbackRate.value = k === 'murmur' ? .6 : 1; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(fx); s.start(); amb[k] = g; }
    levels(); timer = setInterval(tick, 150);
  }
  function levels() { if (!ac) return; out.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, .05); music.gain.setTargetAtTime(vol.m * 1.25 * (dk ? .3 : 1), ac.currentTime, .1); fx.gain.setTargetAtTime(vol.f * (dk ? .55 : 1), ac.currentTime, .1); }

  // ---- آلات ----
  const plucks = {};
  function pluck(f) { // Karplus-Strong بوترين متقاربين متل العود
    const k = Math.round(f * 10); if (plucks[k]) return plucks[k]; const sr = ac.sampleRate, n = Math.floor(sr * 1.9), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
    for (const det of [1, 1.0035]) { const P = sr / (f * det) - .5, N = Math.floor(P), fr = P - N, r = new Float32Array(N + 1); let lp = 0; for (let i = 0; i <= N; i++) { lp += ((Math.random() * 2 - 1) - lp) * .42; r[i] = lp; } const pp = Math.floor(N * .14); for (let i = N; i >= pp; i--) r[i] -= r[i - pp] * .85; let p = 0, prev = 0; const dec = Math.pow(.001, 1 / (f * 2.1)); for (let i = 0; i < n; i++) { const a = r[p], c = r[(p + 1) % (N + 1)], v = a + (c - a) * fr, o = (v * .62 + prev * .38) * dec; prev = v; r[p] = o; p = (p + 1) % (N + 1); d[i] += o; } }
    let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= .9 / mx * Math.min(1, (n - i) / 2000); return plucks[k] = b;
  }
  function oud(f, t, v) { const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = pluck(f); b.type = 'peaking'; b.frequency.value = 240; b.gain.value = 5; b.Q.value = .8; g.gain.value = v; s.connect(b).connect(g).connect(music); s.start(t); }
  function nay(f, t, len, v) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain(), n = ac.createBufferSource(), nb = ac.createBiquadFilter(), ng = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .12); o2.frequency.setValueAtTime(f * 2, t); g2.gain.value = .12; l.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .009, t + len * .6); l.connect(lg); lg.connect(o.frequency);
    n.buffer = noise; n.loop = true; nb.type = 'bandpass'; nb.frequency.value = f * 2; nb.Q.value = 2.5; ng.gain.value = .22; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .14); g.gain.setValueAtTime(v, t + len * .7); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(g); o2.connect(g2).connect(g); n.connect(nb).connect(ng).connect(g); g.connect(music); [o, o2, n, l].forEach(x => { x.start(t); x.stop(t + len + .05); });
  }
  function drum(kind, t, v) { // دُم، تك
    if (kind === 'd') { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(155, t); o.frequency.exponentialRampToValueAtTime(68, t + .09); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .42); o.connect(g).connect(music); o.start(t); o.stop(t + .45); }
    hiss(t, kind === 'd' ? 300 : kind === 'r' ? 7200 : 2500, kind === 'd' ? 1 : 1.6, kind === 'r' ? .05 : .07, kind === 'd' ? v * .25 : v, music);
  }
  function hiss(t, f, q, len, v, to) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b).connect(g).connect(to || fx); s.start(t, Math.random()); s.stop(t + len + .02); }

  // ---- اللحن ---- المقامات بالسنت من نغمة ري، وكل جملة [درجة، طول بالضربات]
  const MAQ = { hijaz: [0, 100, 400, 500, 700, 800, 1000], bayati: [0, 150, 300, 500, 700, 800, 1000], nahawand: [0, 200, 300, 500, 700, 800, 1100], rast: [0, 200, 350, 500, 700, 900, 1050] };
  const PH = [
    [[0, 1], [1, .5], [2, .5], [3, 1], [2, .5], [1, .5], [2, 1.5], [1, .5], [0, 2]], [[4, 1], [3, .5], [2, .5], [3, .5], [4, .5], [5, 1], [4, 1.5], [3, .5], [2, 2]],
    [[7, 1], [6, .5], [5, .5], [4, 1], [5, .5], [4, .5], [3, .5], [2, .5], [1, 1], [0, 2]], [[0, .5], [2, .5], [3, .5], [4, .5], [5, .5], [4, .5], [3, .5], [2, .5], [3, 1], [1, 1], [0, 2]],
    [[4, 1.5], [5, .5], [4, .5], [3, .5], [2, 1], [3, .5], [2, .5], [1, 1], [0, 2]], [[2, .5], [2, .5], [3, .5], [2, .5], [1, 1], [0, 1], [-1, .5], [0, .5], [1, 1], [0, 2]],
    [[7, .5], [8, .5], [7, .5], [6, .5], [7, 1], [5, 1], [6, .5], [5, .5], [4, 1], [4, 2]], [[-3, 1], [0, 1], [1, .5], [2, .5], [1, 1], [0, 1.5], [-1, .5], [0, 2]]
  ];
  const SONG = [0, 0, 1, 2, 0, 4, 6, 2, 3, 3, 1, 2, 5, 5, 7, 0], MODES = ['hijaz', 'bayati', 'nahawand', 'rast'];
  const freq = (m, d) => { const n = MAQ[m].length, o = Math.floor(d / n); return 146.83 * Math.pow(2, (MAQ[m][d - o * n] + o * 1200) / 1200); };
  let bar = 0, next = 0;
  function phrase() {
    const night = st.night > .5, bt = 60 / (night ? 74 : 92), m = MODES[Math.floor(bar / 16) % 4], ph = PH[SONG[bar % 16]], rest = bar % 16 === 15, t = next; let b = 0;
    for (const [d, l] of ph) {
      const at = t + b * bt + (Math.random() - .5) * .014, f = freq(m, d); b += l;
      if (night && bar % 4 > 1) { nay(f * 4, at, l * bt * .96, .085); if (l >= 1) oud(f, at, .22); } else { oud(f * 2, at, .42 + Math.random() * .1); if (l >= 1.5) for (let i = 1; i < l * 4; i++) oud(f * 2, at + i * bt / 4, .16 + .04 * (i % 2)); if (l === 1 && Math.random() < .3) oud(freq(m, d + 1) * 2, at + bt * .82, .16); }
    }
    for (const [q, d] of [[0, -7], [2, -3], [4, -7], [6, rest ? -3 : -4]]) oud(freq(m, d), t + q * bt, .34);
    if (bar % 16 > 1 && !rest) for (let k = 0; k < 2; k++) { const v = night ? .16 : .26; [['d', 0], ['t', .5], ['t', 1.5], ['d', 2], ['t', 3]].forEach(([w, q]) => drum(w, t + (k * 4 + q) * bt, w === 'd' ? v * 1.5 : v * .7)); if (!night) for (let q = 0; q < 8; q++) drum('r', t + (k * 4 + q / 2) * bt, q % 2 ? .035 : .018); if (k && bar % 4 === 3) [3.25, 3.5, 3.75].forEach(q => drum('t', t + (4 + q) * bt, v * .5)); }
    next += 8 * bt; bar++;
  }
  function tick() {
    if (!ac || ac.state !== 'running') return; const now = ac.currentTime; if (next < now) next = now + .15; if (next - now < .5 && vol.m > 0 && on) phrase();
    const g = (k, v) => amb[k].gain.setTargetAtTime(v, now, .4); g('sizzle', Math.min(3, st.cook) * .012); g('murmur', Math.min(10, st.guests) * .012 * (.75 + Math.sin(now * 1.7) * .25)); g('water', st.water * .035); g('street', .05 + st.near * .05);
    if (st.night > .6 && Math.random() < .09) { const f = 4100 + Math.random() * 500; for (let i = 0; i < 4; i++) tone(f, i * .055, .035, 'sine', .012); }
    if (st.smoke && Math.random() < .12) for (let i = 0; i < 9; i++) tone(170 + Math.random() * 120, i * .07 + Math.random() * .03, .05, 'sine', .035, 330);
    if (st.guests && Math.random() < .02) tone(2300 + Math.random() * 900, 0, .12, 'sine', .02); if (st.sheep && Math.random() < .008) baa(.09);
  }

  // ---- مؤثرات ----
  const tone = (f, at, len, type = 'triangle', v = .12, f2) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(fx); o.start(t); o.stop(t + len); };
  const his = (at, ...a) => hiss(ac.currentTime + at, ...a);
  function baa(v = .16) { const t = ac.currentTime, o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), b = ac.createBiquadFilter(), g = ac.createGain(), p = 270 + Math.random() * 110; o.type = 'sawtooth'; o.frequency.setValueAtTime(p, t); o.frequency.linearRampToValueAtTime(p * .86, t + .7); b.type = 'bandpass'; b.frequency.value = 1050; b.Q.value = 1.6; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .06); g.gain.setValueAtTime(v, t + .5); g.gain.linearRampToValueAtTime(0, t + .75); l.frequency.value = 9; lg.gain.value = v * .45; l.connect(lg).connect(g.gain); o.connect(b).connect(g).connect(fx); [o, l].forEach(x => { x.start(t); x.stop(t + .8); }); }
  const coin = (at, v = .07) => { tone(2637, at, .16, 'sine', v); tone(3951, at + .01, .22, 'sine', v * .7); };
  const S = {
    ding: () => { tone(1320, 0, .3); tone(1760, .09, .35); }, great: () => [784, 988, 1318].forEach((f, i) => tone(f, i * .07, .22)),
    thunder: () => { his(0, 160, .6, 2.6, .6); his(.12, 90, .7, 3.4, .7); tone(52, .05, 1.8, 'sine', .22, 32); his(.02, 900, .5, .4, .14); }, door: () => { tone(150, 0, .32, 'sawtooth', .025, 210); tone(95, .05, .16, 'sine', .14, 70); his(.02, 700, 2, .2, .06); }, swing: () => { his(0, 420, 1.5, .16, .07); tone(130, .02, .12, 'sine', .08, 85); },
    take: () => { his(0, 3200, 2, .05, .12); tone(1900, .02, .12, 'sine', .05); }, put: () => { tone(170, 0, .1, 'sine', .22, 90); his(0, 5200, .6, .5, .09); }, bin: () => { tone(120, 0, .18, 'sine', .2, 60); his(.02, 900, 1, .16, .16); },
    cash: () => { his(0, 2600, 3, .05, .2); tone(140, .02, .1, 'sine', .15); tone(2093, .08, .5, 'sine', .12); coin(.16); coin(.24); coin(.34); }, coin: () => coin(0), paper: () => his(0, 5200, .7, .12, .12),
    serve: () => { tone(2100, 0, .15, 'sine', .07); his(0, 2800, 3, .04, .14); tone(880, .1, .2); }, order: () => { his(0, 6000, 1, .06, .07); his(.09, 6400, 1, .05, .07); his(.17, 5800, 1, .07, .07); }, clean: () => { his(0, 3600, .8, .16, .1); his(.18, 4200, .8, .16, .1); },
    angry: () => { tone(240, 0, .4, 'sawtooth', .06, 110); }, short: () => tone(240, 0, .4, 'sawtooth', .06, 110), over: () => tone(300, 0, .3, 'triangle', .08, 180), raw2: () => tone(320, 0, .2, 'triangle', .09, 240), fire: () => { his(0, 1800, .5, .6, .2); tone(520, 0, .15, 'square', .04); tone(520, .2, .15, 'square', .04); }, burnt: () => his(0, 1400, .6, .5, .2), raw: () => tone(260, 0, .3, 'sawtooth', .05, 120),
    buy: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .09, .3)), bell: () => { tone(1568, 0, .9, 'sine', .14); tone(3136, 0, .5, 'sine', .05); tone(1568, .25, 1, 'sine', .14); },
    phone: () => { for (let i = 0; i < 2; i++) for (let j = 0; j < 6; j++) tone(j % 2 ? 980 : 1240, i * .55 + j * .05, .06, 'sine', .07); }, truck: () => { tone(330, 0, .32, 'sawtooth', .07); tone(415, 0, .32, 'sawtooth', .06); tone(330, .42, .4, 'sawtooth', .07); tone(415, .42, .4, 'sawtooth', .06); }, goods: () => { [0, .16, .34].forEach(a => { tone(110, a, .12, 'sine', .25, 60); his(a, 700, 1, .1, .2); }); }, gift: () => S.buy(), baa: () => baa(), cut: () => { his(0, 2100, 1.5, .05, .16); tone(150, .02, .07, 'sine', .16, 80); }, tap: () => tone(620, 0, .05, 'triangle', .07, 780)
  };
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  return {
    play(n) { if (on && ac && ac.state === 'running' && S[n]) S[n](); }, wake() { try { if (!ac) setup(); if (ac.state !== 'running') ac.resume(); } catch (e) { console.warn(e); } }, set(o) { Object.assign(st, o); }, vol, get ac() { return ac; }, duck(v) { if (v !== dk) { dk = v; levels(); } }, // لما حدا يحكي بيوطى صوت اللعبة
    level(k, v) { vol[k] = v; try { localStorage.setItem('hara-vol', JSON.stringify(vol)); } catch { } levels(); }, get bars() { return bar; },
    async render(sec, night) { const O = OfflineAudioContext, W = window.AudioContext, c = new O(2, 44100 * sec, 44100); window.AudioContext = function () { return c; }; setup(); window.AudioContext = W; clearInterval(timer); st.night = night; bar = 2; next = .1; while (next < sec) phrase(); return c.startRendering(); }
  };
})();
