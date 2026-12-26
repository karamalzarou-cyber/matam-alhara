// الشاشة دايماً بالعرض: إذا الجوال بالطول بنلف اللعبة 90 درجة، حتى لو التدوير مقفول
const Screen = (() => {
  const app = document.getElementById('app'), subs = [], S = { w: 0, h: 0, rot: false, in: [0, 0, 0, 0], on: f => subs.push(f), at: e => S.rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY] };
  const touch = window.matchMedia && matchMedia('(pointer: coarse)').matches; let typing = false;
  function fit() {
    const W = innerWidth, H = innerHeight; S.rot = touch && H > W && !typing; S.w = S.rot ? H : W; S.h = S.rot ? W : H; const c = document.documentElement.classList, st = app.style;
    const p = getComputedStyle(document.getElementById('edge')), [t, r, b, l] = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(p['padding' + k]) || 0); S.in = S.rot ? [t, r, b, l] : [l, t, r, b]; ['il', 'it', 'ir', 'ib'].forEach((k, i) => document.documentElement.style.setProperty('--' + k, S.in[i] + 'px')); const use = S.w - S.in[0] - S.in[2]; // شمال، فوق، يمين، تحت
    st.width = S.w + 'px'; st.height = S.h + 'px'; st.transform = S.rot ? `translateX(${W}px) rotate(90deg)` : ''; document.documentElement.style.setProperty('--h', S.h + 'px'); document.documentElement.style.setProperty('--w', S.w + 'px');
    c.toggle('rot', S.rot); c.toggle('tall', S.h > S.w); c.toggle('narrow', S.w <= 480); c.toggle('short', S.h <= 460); c.toggle('mid', use <= 740 && S.w > S.h); scrollTo(0, 0); subs.forEach(f => f());
  }
  // الكتابة بتصير والشاشة طول، عشان الكيبورد يطلع مزبوط
  if (touch) { document.addEventListener('focusin', e => { if (e.target.tagName === 'INPUT') { typing = true; fit(); } }); document.addEventListener('focusout', () => { typing = false; setTimeout(fit, 80); }); }
  addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200)); fit(); for (const ms of [300, 1200, 3000]) setTimeout(() => { if (!typing) fit(); }, ms); // الهوامش أحياناً بتوصل متأخرة
  // auto: عند الدخول، وعلى الجوال بس. بترجع false إذا المكان ما بيسمح
  S.full = async auto => { if (auto && !touch) return false; const d = document, e = d.documentElement, on = d.fullscreenElement || d.webkitFullscreenElement; try { if (on && !auto) { await (d.exitFullscreen || d.webkitExitFullscreen).call(d); return true; } if (!on) { const f = e.requestFullscreen || e.webkitRequestFullscreen; if (!f) return false; await f.call(e, { navigationUI: 'hide' }); } } catch { return false; } try { await screen.orientation.lock('landscape'); } catch { } return true; };
  if (/iPhone|iPod/.test(navigator.userAgent) && !document.documentElement.requestFullscreen && !document.documentElement.webkitRequestFullscreen) document.getElementById('fullB').hidden = true; // الآيفون: اللعبة أصلاً لحد الحواف
  return S;
})();
