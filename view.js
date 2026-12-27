// الرسم: شخصيات ممسوحة من مكتبة Rocketbox، خامات بتفاصيل نافرة، وأكل مبني بتفاصيل صغيرة
const View = (() => {
  const T3 = THREE; T3.ColorManagement.enabled = true;
  // وضع خفيف للجوال: ظل ثابت للمبنى، أضواء أقل، دقة بتتكيّف
  const lite = /[?#&]lite/.test(location.href) || (window.matchMedia && matchMedia('(pointer: coarse)').matches); let need = false;
  const regs = [], C = {}, geo = {}, G = (k, f) => geo[k] || (geo[k] = f());
  const reg = (m, e = 1) => { m.userData.e = e; regs.push(m); return m; };
  // الجوال: مادة أخف بكثير بنفس الشكل تقريباً
  const Std = lite ? function (o) { const { roughness: r = 1, metalness: mt = 0, ...q } = o, m = new T3.MeshPhongMaterial({ ...q, shininess: 4 + 90 * (1 - r) * (1 - r), specular: new T3.Color().setScalar(mt > .5 ? .35 : .22 * (1 - r)) }); m.userData.mt = mt > .5; return FX.shine(m); } : T3.MeshStandardMaterial;
  // أنواع السطوح: m مطفي، g لامع (سيراميك/زيت)، s معدن
  const KIND = { m: [.82, 0, .7], g: [.24, 0, 1], s: [.32, .95, 1.25] };
  const std = (k, o) => reg(new Std({ roughness: KIND[k][0], metalness: KIND[k][1], ...o }), KIND[k][2]);
  const VC = {}; for (const k in KIND) VC[k] = FX.detail(k === 'm' ? reg(new T3.MeshLambertMaterial({ vertexColors: true }), .7) : std(k, { vertexColors: true }), k); VC.c = FX.cloth(new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide }));
  const mat = (c, k = 'm') => C[c + k] || (C[c + k] = Object.assign(new T3.MeshBasicMaterial({ color: c }), { kind: k })); // بينتحول لـ VC وقت الدمج
  const glows = {}; const glow = (c, day = .5, night = day) => glows[c + day + night] || (glows[c + day + night] = Object.assign(new Std({ color: c, emissive: c, roughness: .5 }), { gd: day, gn: night }));
  const M = {};
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T3.Mesh(g, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const box = (w, h, d, m, x, y, z) => mesh(G('b' + [w, h, d], () => {
    if (Math.min(w, h, d) < .03) return new T3.BoxGeometry(w, h, d); const r = Math.min(.025, w / 5, h / 5, d / 5), s = new T3.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
    const g = new T3.ExtrudeGeometry(s, { depth: d - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 1 }); g.translate(0, 0, -(d / 2 - r)); return g;
  }), m, x, y, z);
  const uvs = (g, u, v) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return g; };
  const sph = (r, m, x, y, z) => mesh(G('s' + r, () => new T3.SphereGeometry(r, r < .012 ? 5 : r < .05 ? 9 : 18, r < .012 ? 4 : r < .05 ? 7 : 14)), m, x, y, z);
  const cyl = (a, b, h, m, x, y, z, n = Math.max(a, b) < .03 ? 7 : 22) => mesh(G('c' + [a, b, h, n], () => uvs(new T3.CylinderGeometry(a, b, h, n), Math.max(a, b) * 6.28, n > 12 && h < .15 ? 1 : h)), m, x, y, z);
  const tor = (r, t, m, x, y, z, arc = 6.2832) => { const o = mesh(G('t' + [r, t, arc], () => new T3.TorusGeometry(r, t, t < .01 ? 5 : 8, r < .05 ? 14 : 28, arc)), m, x, y, z); o.rotation.x = Math.PI / 2; return o; };
  const lathe = (key, pts, m, x, y, z, n = 32) => mesh(G('l' + key, () => new T3.LatheGeometry(outward(pts).map(p => new T3.Vector2(p[0], p[1])), n)), m, x, y, z);
  // اتجاه الوجوه لبرّا مهما كان ترتيب النقاط
  function outward(p) { const q = [...p, [0, p[p.length - 1][1]], [0, p[0][1]]]; let a = 0; q.forEach((c, i) => { const n = q[(i + 1) % q.length]; a += c[0] * n[1] - n[0] * c[1]; }); return a < 0 ? [...p].reverse() : p; }
  const grp = (...a) => { const g = new T3.Group(); a.forEach(o => o && g.add(o)); return g; };
  const at = (o, x, y, z, ry) => { o.position.set(x, y, z); if (ry) o.rotation.y = ry; return o; };
  const rot = (o, x, y, z) => { o.rotation.set(x, y, z); return o; };
  const scl = (o, x, y = x, z = x) => { o.scale.set(x, y, z); return o; };
  const rnd = seed => { seed = (seed * 48271 + 12345) % 2147483647 || 1; return () => (seed = seed * 16807 % 2147483647) / 2147483647; };
  const hsh = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const ns = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), l = (a, b, t) => a + (b - a) * t, p = (i, j, k) => hsh(X + i, Y + j, Z + k); return l(l(l(p(0, 0, 0), p(1, 0, 0), u), l(p(0, 1, 0), p(1, 1, 0), u), v), l(l(p(0, 0, 1), p(1, 0, 1), u), l(p(0, 1, 1), p(1, 1, 1), u), v), w); };
  // سطح عضوي: بيشوّه أي شكل وبيلوّنه بتدرجات، للأكل والفحم واللحمة
  function organic(key, base, amp, freq, cols, seed = 0, k = 'm') {
    return new T3.Mesh(G('o' + key + cols + amp + freq + seed, () => {
      const g = base().clone(), p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), A = cols.map(q => new T3.Color(q)), t = new T3.Color();
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = ns(x * freq + seed, y * freq, z * freq), b = ns(x * freq * 2.7 + 9 + seed, y * freq * 2.7, z * freq * 2.7), d = (a * .65 + b * .35 - .5) * 2 * amp; p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d);
        const s = Math.max(0, Math.min(.999, (a * .5 + b * .5 - .22) * 1.75)) * (A.length - 1), j = Math.floor(s); t.copy(A[j]).lerp(A[Math.min(j + 1, A.length - 1)], s - j); c.set([t.r, t.g, t.b], i * 3); }
      g.setAttribute('color', new T3.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
    }), mat('#ffffff', k));
  }
  const S = (r, q = 1) => () => G('S' + r + q, () => new T3.SphereGeometry(r, r < .02 ? 6 : r < .032 ? 9 : r < .058 ? 14 : 20, r < .02 ? 5 : r < .032 ? 7 : r < .058 ? 10 : 14));
  const orb = (r, amp, f, cols, x, y, z, seed, k) => { const o = organic('s' + r, S(r), amp * r, f / r, cols, seed, k); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const slab = (r, h, amp, f, cols, y, seed, k) => { const o = organic('d' + r + h, () => new T3.LatheGeometry([[0, 0], [r * .96, 0], [r, h * .4], [r * .95, h * .95], [r * .8, h], [r * .6, h], [r * .4, h], [r * .2, h], [0, h]].map(p => new T3.Vector2(...p)), 40), amp, f, cols, seed, k); o.position.y = y; o.castShadow = o.receiveShadow = true; return o; };

  // دمج المجسمات الثابتة: أوامر رسم قليلة عشان الجوال
  function bake(root) {
    root.updateMatrixWorld(true); const lift = []; (function find(n) { for (const o of n.children) o.userData.dyn ? n !== root && lift.push(o) : find(o); })(root); lift.forEach(o => root.attach(o)); // المتحرك بيضل لحاله، ما بيندمج
    const inv = root.matrixWorld.clone().invert(), sets = new Map(), rm = [], tm = new T3.Matrix4();
    (function walk(n) { for (const o of n.children) { if (o.userData.dyn) continue; if (o.isMesh && o.visible) { const m = o.material, k = (m.kind || m.uuid) + o.castShadow; if (!sets.has(k)) sets.set(k, { m: m.kind ? VC[m.kind] : m, plain: !!m.kind, cs: o.castShadow, l: [] }); sets.get(k).l.push(o); } walk(o); if (n === root) rm.push(o); } })(root);
    const out = []; for (const b of sets.values()) {
      let n = 0, ni = 0; for (const o of b.l) { n += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = b.plain ? null : new Float32Array(n * 2), K = b.plain ? new Float32Array(n * 3) : null, I = new (n > 65535 ? Uint32Array : Uint16Array)(ni), v = new T3.Vector3(), nm = new T3.Matrix3(); let i = 0, j = 0;
      for (const o of b.l) {
        const g = o.geometry, a = g.attributes, c = a.position.count; tm.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(tm); const q = o.material.color, flip = tm.determinant() < 0;
        for (let e = 0; e < c; e++) { v.fromBufferAttribute(a.position, e).applyMatrix4(tm).toArray(P, (i + e) * 3); v.fromBufferAttribute(a.normal, e).applyMatrix3(nm).normalize().toArray(N, (i + e) * 3); if (K) { const w = (i + e) * 3, vc = a.color; K[w] = q.r * (vc ? vc.getX(e) : 1); K[w + 1] = q.g * (vc ? vc.getY(e) : 1); K[w + 2] = q.b * (vc ? vc.getZ(e) : 1); } else { U[(i + e) * 2] = a.uv.getX(e); U[(i + e) * 2 + 1] = a.uv.getY(e); } }
        const ic = g.index ? g.index.count : c; for (let e = 0; e < ic; e++) I[j + e] = i + (g.index ? g.index.getX(e) : e); if (flip) for (let e = 0; e < ic; e += 3) { const w = I[j + e]; I[j + e] = I[j + e + 1]; I[j + e + 1] = w; } i += c; j += ic;
      }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.setAttribute('normal', new T3.BufferAttribute(N, 3)); if (K) g.setAttribute('color', new T3.BufferAttribute(K, 3)); else g.setAttribute('uv', new T3.BufferAttribute(U, 2)); g.setIndex(new T3.BufferAttribute(I, 1));
      const o = new T3.Mesh(g, b.m); o.castShadow = b.cs; o.receiveShadow = true; o.userData.baked = 1; out.push(o);
    }
    rm.forEach(o => root.remove(o)); out.forEach(o => root.add(o)); return root;
  }
  const drop = o => { scene.remove(o); o.traverse(m => m.userData.baked && m.geometry.dispose()); };
  const dyn = o => { o.userData.dyn = 1; return o; };

  // ---- تحميل ----
  const AV = ['chef_female_01', 'business_male_06', 'male_adult_19', 'female_adult_06', 'male_adult_03', 'male_adult_08', 'male_adult_14', 'male_adult_15', 'male_adult_07', 'male_adult_10', 'female_adult_10', 'female_adult_09', 'female_adult_14'], GUESTS = [4, 5, 6, 7, 8, 9, 10, 11, 12, 2, 3, 7, 10], WOMEN = { 0: 1, 3: 1, 10: 1, 11: 1, 12: 1 };
  const tpl = []; let clips, plantG, cupG;
  const wait = ms => new Promise(r => setTimeout(r, ms)), retry = async f => { for (let i = 0; ; i++) try { return await Promise.race([f(), wait(25000).then(() => { throw new Error('timeout'); })]); } catch (e) { if (i > 1) throw e; await wait(600 * (i + 1)); } };
  async function load(progress) {
    let done = 0; const jobs = [], tl = new T3.TextureLoader(), gl = new GLTFLoader(), P = f => jobs.push(retry(f).then(() => progress(++done / jobs.length)));
    // rep: كم مرة بتتكرر بالمتر
    const T = (n, rep, rough, nsc = 1, soft) => async () => { const f = s => tl.loadAsync('assets/' + n + s + '.webp').then(t => { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = lite ? 3 : 8; if (!s) t.encoding = T3.sRGBEncoding; return t; }); const [map, normalMap] = await Promise.all([f(''), f('_n')]); const o = { map }; if (normalMap && !(lite && !soft)) { o.normalMap = normalMap; o.normalScale = new T3.Vector2(nsc, nsc); } M[n] = reg(soft ? new T3.MeshLambertMaterial(o) : new Std({ ...o, roughness: rough }), .7); if (/tile|kfloor/.test(n)) FX.ground(M[n], 0, n === 'kfloor' ? '.55' : '.5'); if (n === 'street') FX.ground(M[n], 1); };
    const av = i => () => gl.loadAsync('assets/' + AV[i] + '.json').then(g => { const s = g.scene; s.traverse(o => { if (o.isMesh) { const m = o.material; o.castShadow = !lite; o.receiveShadow = !lite; o.frustumCulled = false; o.material = reg(new T3.MeshLambertMaterial({ map: m.map, alphaTest: m.alphaTest, side: m.side }), .55); FX.rim(o.material); o.material.name = m.name; } }); slim(s); if (i === 1) hat(s); tpl[i] = s; });
    P(T('stone', .42, .92, 1.2, 1)); P(T('street', .3, .9, 1.3, 1)); P(T('wood', .8, .5, .8)); P(T('rug', 1, .98, 1, 1)); P(T('kfloor', .5, .45, .7)); P(T('metal', .8, .34, .3)); P(T('tile0', .5, .6, .7));
    P(async () => { const j = await fetch('assets/anims.json').then(r => r.json()); for (const k in j) { const r = {}; for (const b in j[k].r) r[b.replace(/\s/g, '_')] = new Float32Array(j[k].r[b]); j[k].r = r; } clips = j; });
    [0, 1, 2, 3, 4, 5, 10].forEach(i => P(av(i))); P(() => gl.loadAsync('assets/plant.json').then(g => plantG = g.scene)); P(() => gl.loadAsync('assets/teacup.json').then(g => cupG = g.scene)); P(() => Promise.race([document.fonts ? document.fonts.load('40px Lalezar', 'مطعم') : 0, wait(2500)]).catch(() => { }));
    await Promise.all(jobs); M.metal.metalness = .9; M.metal.userData.e = 1.3; if (lite) { M.metal.userData.mt = true; M.metal.specular.setScalar(.3); FX.shine(M.metal); }
    [plantG, cupG].forEach(s => s.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; reg(o.material, .6); } })); cupG.userData.dyn = 1;
    start();
    // الباقي بيتحمّل وانتوا بتلعبوا
    (async () => { for (const n of ['tile1', 'tile2', 'tile3']) await retry(T(n, .5, n === 'tile3' ? .2 : .34, .6)).then(() => key = '').catch(() => { }); for (const i of [6, 7, 8, 9, 11, 12]) await retry(av(i)).catch(() => { }); })();
  }
  // كل شخص قطعة وحدة بصورة وحدة بدل 3 قطع
  function slim(s) {
    const l = []; s.traverse(o => o.isSkinnedMesh && l.push(o)); const n = l.length; if (!n || l.some(o => o.skeleton !== l[0].skeleton && o.skeleton.bones.some((b, i) => b !== l[0].skeleton.bones[i]))) return;
    const c = document.createElement('canvas'), z = 512; c.width = z * n; c.height = z; const g = c.getContext('2d'); let nv = 0, ni = 0;
    l.forEach((o, i) => { g.drawImage(o.material.map.image, i * z, 0, z, z); nv += o.geometry.attributes.position.count; ni += o.geometry.index.count * (o.material.side === T3.DoubleSide ? 2 : 1); });
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), UV = new Float32Array(nv * 2), SI = new Uint8Array(nv * 4), SW = new Float32Array(nv * 4), I = new Uint16Array(ni); let v = 0, j = 0;
    l.forEach((o, i) => {
      const a = o.geometry.attributes, k = a.position.count, x = o.geometry.index; for (let e = 0; e < k; e++) { const w = v + e; P.set([a.position.getX(e), a.position.getY(e), a.position.getZ(e)], w * 3); N.set([a.normal.getX(e), a.normal.getY(e), a.normal.getZ(e)], w * 3); UV[w * 2] = (i + Math.max(.004, Math.min(.996, a.uv.getX(e)))) / n; UV[w * 2 + 1] = a.uv.getY(e); for (const [q, d] of [[a.skinIndex, SI], [a.skinWeight, SW]]) d.set([q.getX(e), q.getY(e), q.getZ(e), q.getW(e)], w * 4); }
      for (let e = 0; e < x.count; e++) I[j++] = v + x.getX(e); if (o.material.side === T3.DoubleSide) for (let e = 0; e < x.count; e += 3) { I[j++] = v + x.getX(e); I[j++] = v + x.getX(e + 2); I[j++] = v + x.getX(e + 1); } v += k;
    });
    const q = new T3.BufferGeometry(), t = new T3.CanvasTexture(c), o = l[0]; t.flipY = false; t.encoding = T3.sRGBEncoding; t.anisotropy = lite ? 2 : 4; [['position', P, 3], ['normal', N, 3], ['uv', UV, 2], ['skinIndex', SI, 4], ['skinWeight', SW, 4]].forEach(([k, a, m]) => q.setAttribute(k, new T3.BufferAttribute(a, m))); q.setIndex(new T3.BufferAttribute(I, 1));
    o.geometry = q; o.material.map = t; o.material.alphaTest = n > 2 ? .4 : 0; o.material.side = T3.FrontSide; l.slice(1).forEach(m => m.parent.remove(m)); if (R) R.initTexture(t);
  }
  function hat(s) { s.updateMatrixWorld(true); let h; s.traverse(o => { if (o.name === 'Bip01_Head') h = o; }); const p = h.getWorldPosition(new T3.Vector3()), f = bake(grp(lathe('fez', [[0, .125], [.07, .125], [.078, .118], [.098, .0], [.1, -.012], [0, -.012]], '#8c1c20'), cyl(.004, .004, .02, '#14100e', 0, .132, 0, 6), rot(box(.012, .012, .09, '#14100e', 0, .134, -.04), 0, 0, 0), cyl(.007, .012, .1, '#14100e', 0, .08, -.094, 8))); f.position.set(p.x, p.y + .165, p.z + .012); f.rotation.x = -.1; s.add(f); f.updateMatrixWorld(true); h.attach(f); }

  // ---- أكل ----  q: 0 ني، 1/2 مستوي، 3 محروق، 4 طلع ني
  const plate = (r = .25, c = '#f1ebe0') => { const p = lathe('pl', [[0, .012], [.6, .012], [.72, .03], [.97, .085], [1, .09], [.985, .075], [.7, .0], [.55, -.012], [0, -.012]], mat(c, 'g'), 0, .012, 0, 40); p.scale.set(r, .55, r); const e = tor(r * .93, .003, mat('#2d5f7d', 'g'), 0, .058, 0); return grp(p, e); };
  const leaf = (x, y, z, s = 1, c = '#3f7a2c') => { const o = orb(.03, .5, 1.6, [c, '#2c5a1e', '#6ea245'], x, y, z, x * 40 + z * 9); o.scale.set(s, .3 * s, s * .8); o.rotation.set(x * 9, z * 50, x * 20); return o; };
  const foods = {}; const food = (d, q) => (foods[d + '_' + q] || (foods[d + '_' + q] = scl(bake(foodRaw(d, q)), .9))).clone();
  function foodRaw(d, q) {
    const raw = q === 0 || q === 4, b = q === 3, B = ['#0f0c0a', '#1d1511', '#2e211a'], k = (r, c) => b ? B : raw ? r : c, g = grp(), r = rnd(d * 31 + 7), add = (...o) => g.add(...o), ring = (n, R, f) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; f(Math.cos(a) * R, Math.sin(a) * R, i, a); } };
    if (d === 0) {
      add(plate(.27)); const cc = k(['#6f8238', '#93a354', '#b3b36c'], ['#4a240c', '#7d431a', '#9c5a24', '#b9823f']);
      ring(6, .125, (x, z, i) => add(orb(.056, .22, 3.2, cc, x, .078, z, i * 3))); [[0, .07, 0], [.05, .155, .03], [-.05, .155, .02], [0, .155, -.055]].forEach(([x, y, z], i) => add(orb(.056, .22, 3.2, cc, x, y, z, 30 + i * 5)));
      if (!raw) { [[.2, .02], [-.19, .06], [.02, -.21], [-.04, .2]].forEach(([x, z]) => add(leaf(x, .06, z, 1.1), leaf(x + .02, .065, z + .02, .8))); const l = rot(mesh(G('lem', () => new T3.SphereGeometry(.05, 14, 8, 0, 3.14)), mat('#e6c62f', 'g'), .17, .07, .13), 0, .6, .4); add(l); }
    }
    if (d === 1) {
      add(lathe('bowl', [[0, .0], [.13, .0], [.21, .05], [.25, .11], [.262, .115], [.24, .115], [.2, .075], [0, .06]], mat('#8a4a2a', 'g'), 0, 0, 0, 40), tor(.25, .006, mat('#c98b5a', 'g'), 0, .115, 0));
      if (raw) for (let i = 0; i < 46; i++) { const a = r() * 6.28, R = Math.sqrt(r()) * .19; add(orb(.026, .12, 1.4, ['#c9a05c', '#dcb877', '#e8cb92'], Math.cos(a) * R, .085 + (1 - R / .19) * .03 + r() * .012, Math.sin(a) * R, i % 6)); }
      else { add(mesh(G('hum', () => { const g = new T3.CircleGeometry(.238, 64, 0, 6.2832); const h = new T3.RingGeometry(.001, .238, 64, 26); h.rotateX(-Math.PI / 2); const p = h.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), R = Math.hypot(x, z), a = Math.atan2(z, x); p.setY(i, .108 + Math.sin(R * 95 + a * 1) * .006 - Math.exp(-(((R - .1) / .03) ** 2)) * .014 + ns(x * 60, 1, z * 60) * .004); } h.computeVertexNormals(); return h; }), mat('#d9b98a', 'g'), 0, 0, 0)); add(tor(.1, .012, mat('#a58416', 'g'), 0, .101, 0)); const o = orb(.05, .1, 1, ['#b08e1c', '#9b7a12'], 0, .1, 0, 1, 'g'); o.scale.set(1.2, .22, 1.2); add(o); for (let i = 0; i < 7; i++) add(orb(.02, .12, 1.4, ['#c79a55', '#dcb877'], r() * .06 - .03, .117 + r() * .01, r() * .06 - .03, i)); for (let i = 0; i < 40; i++) { const a = r() * 6.28, R = .13 + r() * .08; add(sph(.0035, '#a02c17', Math.cos(a) * R, .115, Math.sin(a) * R)); } ring(5, .165, (x, z) => add(leaf(x, .116, z, .7))); }
    }
    if (d === 2) { const c = cupG.clone(); c.scale.setScalar(2.9); c.position.y = .002; add(dyn(c)); add(rot(mesh(G('tea', () => new T3.CircleGeometry(.108, 28)), mat(b ? '#120a07' : raw ? '#c9b58c' : '#6e2508', 'g'), 0, .166, 0), -Math.PI / 2, 0, 0)); if (!raw && !b) add(leaf(.03, .172, 0, 1.2, '#4c9a35'), leaf(-.025, .175, .02, 1.1, '#4c9a35'), leaf(0, .18, -.03, 1, '#5cae40')); }
    if (d === 3) {
      add(cyl(.3, .3, .018, M.wood, 0, .009, 0, 40)); add(slab(.27, .032, .009, 13, k(['#e6d6b4', '#efe2c6', '#dccaa4'], ['#a8662a', '#d09a55', '#e0b676', '#c58840']), .018, 3)); add(slab(.222, .012, .006, 34, k(['#8a8c4c', '#a0a062'], ['#2f3a14', '#4d5a20', '#6b7030', '#3d4518']), .046, 5));
      if (!b) for (let i = 0; i < 90; i++) { const a = r() * 6.28, R = Math.sqrt(r()) * .21; add(scl(sph(.0055, '#e3cc96', Math.cos(a) * R, .061, Math.sin(a) * R), 1.4, .7, .9)); } if (!raw) ring(4, .13, (x, z, i, a) => { const c = box(.27, .004, .004, '#6b4a1c', x, .061, z); c.rotation.y = -a; add(c); });
    }
    if (d === 4) {
      add(plate(.3)); const wrap = (x, z, ry) => { const t = organic('wr', () => new T3.CylinderGeometry(.052, .044, .3, 20, 14), .006, 26, k(['#eadbb8', '#f0e4c8'], ['#8d5522', '#dcb273', '#ecd09a', '#e2bd80']), x * 9); t.castShadow = true; const p = organic('pp', () => new T3.CylinderGeometry(.057, .05, .15, 18, 6), .005, 22, ['#e9e3d4', '#f7f3ea'], 2); p.position.y = -.08; const fl = grp(); for (let i = 0; i < 15; i++) { const a = r() * 6.28, R = r() * .036; const c = [k(['#d79a8c', '#e3b0a2'], ['#5a2c10', '#8d4f20', '#b0702f']), ['#b32a1c', '#cf4a30'], ['#4f8430', '#8ab457'], ['#f1ead8', '#fffaf0']][i % 4 === 3 ? 3 : i % 5 === 1 ? 1 : i % 5 === 2 ? 2 : 0]; const o = orb(.017, .35, 1.6, c, Math.cos(a) * R, .152 + r() * .012, Math.sin(a) * R, i); o.scale.set(1.3, .8, .7); o.rotation.y = a; fl.add(o); } const w = grp(t, p, fl); w.position.set(x, .095, z); w.rotation.set(0, ry, -1.42); return w; };
      add(wrap(-.02, .055, .25), wrap(.0, -.07, -.12)); if (!raw) { add(lathe('dip', [[0, 0], [.04, 0], [.052, .035], [.047, .035], [.04, .024], [0, .022]], mat('#f4f0e8', 'g'), -.2, .035, -.07), leaf(-.2, .065, .06, 1)); for (let i = 0; i < 4; i++) add(rot(cyl(.011, .009, .07, mat('#7d9430', 'g'), -.19 + i * .012, .06, .09 + i * .018, 10), 1.5, 0, .5 + i * .2)); }
    }
    if (d === 5) {
      add(plate(.3, '#efe6d6')); const br = slab(.235, .012, .01, 11, b ? B : ['#a06a30', '#dcb57c', '#e9cd9c'], .035, 8); br.scale.z = .82; add(br);
      [-.085, 0, .085].forEach((z, i) => { const t = organic('kb', () => new T3.CylinderGeometry(.026, .026, .32, 16, 26), .009, 28, k(['#b5605a', '#c9807a', '#d49a90'], ['#23100a', '#4b2210', '#6e3819', '#8a4c24']), i * 7); t.position.set(0, .078, z); t.rotation.z = Math.PI / 2; t.castShadow = true; const s = box(.52, .004, .013, mat('#c4c6c8', 's'), 0, .079, z); add(t, s); });
      if (!raw) { add(orb(.04, .1, 1.2, ['#5a1a10', '#a83220', '#c9442c'], .2, .075, .14, 3, 'g'), orb(.036, .1, 1.2, ['#5a1a10', '#a83220', '#c9442c'], .15, .07, .18, 5, 'g')); [[-.17, .15], [-.13, .17], [-.2, .11]].forEach(([x, z], i) => { const o = tor(.03, .005, mat(i % 2 ? '#8e4a6e' : '#efe2ea', 'g'), x, .062 + i * .006, z); add(o); }); [[-.05, .17], [0, .18], [.05, .165]].forEach(([x, z]) => add(leaf(x, .065, z, 1.1))); }
    }
    if (d === 6) {
      add(lathe('tr', [[0, 0], [.27, 0], [.29, .045], [.298, .046], [.285, .008], [0, .006]], mat('#b07a3a', 's'), 0, 0, 0, 44)); add(slab(.262, .045, .008, 46, k(['#e8d7a6', '#f2e6c4', '#dcc68e'], ['#9c3c06', '#c9620e', '#e0841f', '#eca544']), .008, 4, raw || b ? 'm' : 'g'));
      if (!raw) for (let i = 0; i < 130; i++) { const a = r() * 6.28, R = Math.sqrt(r()) * (i < 90 ? .085 : .2); const o = orb(.0095, .4, 1.5, b ? B : ['#4d7a24', '#84a83c', '#a9bd58'], Math.cos(a) * R, .06 + (i < 90 ? (1 - R / .085) * .016 : 0), Math.sin(a) * R, i % 7); add(o); }
    }
    const slab2 = (r0, h, c, x, y, z, i, m) => { const o = slab(r0, h, .003, 24, b ? B : c, y, i, m); o.position.x = x; o.position.z = z; return o; };
    const bit = (r0, a, x, y, z, i, k) => orb(r0, .3, 1.6, b ? B : a, x, y, z, i, k), S1 = () => mat('#c4c6c8', 's');
    if (d === 9) { add(plate(.27)); for (let i = 0; i < 46; i++) { const a = r() * 6.28, R = Math.sqrt(r()) * .15, c = b ? B[i % 3] : raw ? ['#eadfae', '#f1e8c4'][i % 2] : ['#e0a83a', '#edc057', '#cf8f2a'][i % 3], o = box(.016, .016, .12 + r() * .05, c, Math.cos(a) * R, .045 + (1 - R / .16) * .09 + r() * .015, Math.sin(a) * R); o.rotation.set((r() - .5) * .9, r() * 3.14, 0); add(o); } if (!raw) add(lathe('dip', [[0, 0], [.04, 0], [.052, .035], [.047, .035], [.04, .024], [0, .022]], mat('#a81f16', 'g'), .19, .035, .08)); }
    if (d === 10) { add(lathe('bowl2', [[0, 0], [.13, 0], [.21, .05], [.25, .11], [.262, .115], [.24, .115], [.2, .06], [0, .04]], mat('#e6dcc6', 'g'), 0, 0, 0, 40)); for (let i = 0; i < 26; i++) { const a = r() * 6.28, R = Math.sqrt(r()) * .19; add(leaf(Math.cos(a) * R, .09 + r() * .05, Math.sin(a) * R, 1.3 + r() * .8, ['#4c9a35', '#7dbb4c', '#8f3a5a'][i % 5 ? i % 2 : 2])); } ring(6, .12, (x, z, i) => add(orb(.034, .1, 1.2, ['#a81f16', '#d8442c'], x, .14, z, i, 'g'))); ring(5, .07, (x, z, i) => add(rot(cyl(.032, .032, .01, i % 2 ? '#cfe3a4' : '#7fae4c', x, .16, z, 14), .5, 0, i))); if (!raw) ring(9, .15, (x, z, i, a) => add(rot(box(.05, .008, .045, ['#b9803c', '#d9a860'][i % 2], x, .155 + (i % 3) * .012, z), .5 * Math.sin(i), a, .4))); }
    if (d === 11) { add(plate(.2)); if (raw) [[-.07, 0], [.07, .03], [0, -.1]].forEach(([x, z], i) => add(orb(.075, .05, 4, ['#d9730e', '#f09a2a'], x, .1, z, i, 'g'))); else { add(lathe('jg', [[.077, .25], [.085, .3], [.079, .3], [.074, .25]], mat('#dfe9e6', 'g'), 0, 0, 0, 24), cyl(.06, .058, .03, mat('#dfe9e6', 'g'), 0, .035, 0, 24), cyl(.079, .061, .21, mat('#ee8d18', 'g'), 0, .15, 0, 24), cyl(.074, .074, .01, mat('#ffc468', 'g'), 0, .258, 0, 24), rot(cyl(.007, .007, .3, '#c22a2a', .025, .3, 0, 8), 0, 0, -.2)); const o = cyl(.055, .055, .012, mat('#f09a2a', 'g'), .085, .3, 0, 20); o.rotation.set(0, 0, 1.45); add(o, leaf(-.03, .275, .02, 1.2)); } }
    if (d === 12) { add(cyl(.24, .24, .014, BR(), 0, .01, 0, 36), tor(.24, .008, BR(), 0, .02, 0), dallah(-.08, .02, -.04, raw ? .9 : 1.05)); [[.1, .06], [.03, .15], [.14, -.07]].forEach(([x, z]) => add(lathe('cp', [[0, 0], [.022, 0], [.036, .05], [.032, .05], [0, .01]], mat('#f4f0e8', 'g'), x, .018, z, 14), cyl(.03, .024, .006, b ? '#0c0806' : raw ? '#e9dfc8' : '#4a2a12', x, .058, z, 14))); if (!raw) add(orb(.02, .3, 1.5, ['#4a2510', '#7a4420'], -.02, .03, .17, 1), orb(.02, .3, 1.5, ['#4a2510', '#7a4420'], .02, .03, .2, 2)); }
    if (d === 13) { add(plate(.28)); [[-.1, -.07], [.1, -.07], [-.1, .09], [.1, .09], [0, .01]].forEach(([x, z], i) => { const o = bit(.062, raw ? ['#b98a72', '#cfa58c'] : ['#5a2c10', '#8a4a1c', '#a8642c'], x, i === 4 ? .15 : .085, z, i); o.scale.set(1.75, .95, .95); o.rotation.y = i * .5; add(o); }); if (!raw) add(orb(.03, .1, 1.2, ['#e6c62f', '#f1da5a'], .2, .06, .02, 2, 'g'), leaf(-.2, .06, 0, 1.5), leaf(-.17, .065, .05, 1.2)); }
    if (d === 14) { add(plate(.3, '#efe6d6')); const br = slab(.225, .012, .01, 11, b ? B : ['#a06a30', '#dcb57c', '#e9cd9c'], .035, 8); br.scale.z = .82; add(br); [-.08, .02, .12].forEach((z, i) => { for (let j = 0; j < 6; j++) { const o = bit(.034, raw ? ['#e9b9a0', '#f1cdb8'] : ['#a3541a', '#d08a2c', '#e8ad4c'], -.15 + j * .06, .082, z - .02, i * 7 + j, 'g'); o.scale.set(.9, .85, 1.1); add(o); } add(box(.52, .004, .013, S1(), 0, .082, z - .02)); }); if (!raw) add(lathe('dip', [[0, 0], [.04, 0], [.052, .035], [.047, .035], [.04, .024], [0, .022]], mat('#f4f0e8', 'g'), .22, .035, .15), leaf(-.2, .06, .15, 1.6)); }
    if (d === 15) { add(plate(.33, '#e7e2d6'), slab(.27, .025, .01, 12, k(['#e6d6b4', '#efe2c6'], ['#a8662a', '#d09a55', '#e0b676']), .035, 6)); for (let i = 0; i < 40; i++) { const a = r() * 6.28, R = Math.sqrt(r()) * .21; add(orb(.022, .4, 1.4, b ? B : raw ? ['#e3cfd6', '#c79aa6'] : ['#5a1f2e', '#8a3a44', '#a85a4c'], Math.cos(a) * R, .068, Math.sin(a) * R, i % 6)); } [[-.09, .03, .3], [.1, -.05, 2.2], [.03, .13, 4]].forEach(([x, z, a], i) => { const o = bit(.075, raw ? ['#e9b9a0', '#f1cdb8'] : ['#6e2f0c', '#b0642a', '#d0924a'], x, .12, z, i, 'g'); o.scale.set(1.35, .75, 1); o.rotation.y = a; const h = cyl(.012, .016, .13, '#efe4cc', x + Math.cos(a) * .13, .12, z - Math.sin(a) * .13, 8); h.rotation.set(0, a, 1.4); add(o, h); }); if (!raw) for (let i = 0; i < 16; i++) { const a = r() * 6.28, R = r() * .2; add(scl(sph(.011, '#e6cf9a', Math.cos(a) * R, .15 * (1 - R) + .02, Math.sin(a) * R), 1.6, .8, .8)); } }
    if (d === 16) { add(lathe('tr', [[0, 0], [.27, 0], [.29, .045], [.298, .046], [.285, .008], [0, .006]], mat('#b07a3a', 's'), 0, 0, 0, 44)); for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) { const X = x * .074 + (z & 1) * .037, Z = z * .064; if (Math.hypot(X, Z) > .235) continue; const o = box(.05, .036, .05, mat(b ? B[(x + z) & 1] : raw ? '#ecdcb4' : ['#c27a24', '#d3913a'][(x + z) & 1], 'g'), X, .03, Z); o.rotation.y = .785; o.scale.set(1, 1, 1); add(o); if (!raw && !b) add(orb(.011, .4, 1.5, ['#4d7a24', '#84a83c'], X, .052, Z, (x + 9) % 4)); } }
    if (d === 17) { const pl = plate(.33, '#efe6d6'); pl.scale.z = .75; add(pl); const o = organic('fish', () => { const g = new T3.SphereGeometry(.2, 32, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), t = (x + .2) / .4, w = Math.pow(Math.sin(Math.PI * Math.min(1, .1 + t * .88)), .8); p.setXYZ(i, x * 1.35, p.getY(i) * .3 * (.35 + w * .75), p.getZ(i) * .42 * (.3 + w * .8)); } return g; }, .005, 30, k(['#8d9aa4', '#b9c6cc', '#dfe6e6'], ['#6b4a22', '#a87a3c', '#d9b474', '#8a5a24']), 3, 'g'); o.position.set(-.01, .075, 0); o.castShadow = true; add(o); const tl = mesh(G('ftail', () => { const s = new T3.Shape(); s.moveTo(0, 0); s.lineTo(.09, .075); s.lineTo(.065, 0); s.lineTo(.09, -.075); s.closePath(); return new T3.ExtrudeGeometry(s, { depth: .01, bevelEnabled: false }).rotateX(-Math.PI / 2); }), b ? B[1] : raw ? '#8d9aa4' : '#8a5a24', .24, .072, 0); add(tl, sph(.012, '#f4f0e8', -.2, .1, .035), sph(.007, '#15100c', -.203, .107, .041)); if (!b) for (let i = 0; i < 4; i++) add(rot(box(.004, .004, .09, raw ? '#6d7a84' : '#4a2a10', -.09 + i * .06, .131 - Math.abs(i - 1.5) * .006, 0), 0, .4, 0)); if (!raw) ring(4, .17, (x, z, i) => i % 2 || add(rot(cyl(.045, .045, .01, mat('#efd548', 'g'), x * .6 - .05, .05, z * 1.05 + .02, 20), .15, 0, .1))), add(leaf(.12, .05, .15, 1.6), leaf(-.14, .05, -.15, 1.6)); }
    if (d === 18) { add(cyl(.34, .3, .03, S1(), 0, .015, 0, 40), slab(.31, .014, .008, 12, b ? B : ['#d9b27a', '#ecd2a4'], .03, 9)); const rc = organic('mrice', () => new T3.SphereGeometry(.2, 40, 18, 0, 6.283, 0, 1.5708), .012, 40, k(['#ece2cc', '#f5eedd'], ['#e6c56a', '#f3dc96', '#f7e8b8']), 6); rc.position.y = .045; rc.scale.set(1.3, .62, 1.3); rc.castShadow = true; add(rc); [[0, 0, .185], [.11, .05, .15], [-.1, .07, .15], [.03, -.12, .15], [-.06, -.07, .165]].forEach(([x, z, y], i) => { const o = bit(.062, raw ? ['#7a1f1c', '#b0564a'] : ['#4a2210', '#7a3f1c', '#a8683a'], x, y, z, i, 'g'); o.scale.set(1.3, .8, 1); o.rotation.y = i; add(o); }); if (!raw) { for (let i = 0; i < 26; i++) { const a = r() * 6.28, R = .08 + r() * .14; add(scl(sph(.011, i % 3 ? '#d9a552' : '#f0dfb0', Math.cos(a) * R, .165 - R * R * 2.2 + .01, Math.sin(a) * R), 1.6, .7, .8)); } ring(5, .19, (x, z, i) => add(leaf(x, .11, z, 1.2))); add(lathe('bowlj', [[0, 0], [.05, 0], [.08, .06], [.073, .06], [0, .04]], mat('#f4f0e8', 'g'), .3, .03, .2, 20), cyl(.068, .06, .01, '#fbf8ee', .3, .08, .2, 20)); } }
    if (d > 18 && d < 23) { // بيتزا
      add(cyl(.33, .33, .014, M.wood, 0, .007, 0, 40), slab(.285, .034, .008, 11, k(['#eadbb8', '#f3e8cc'], ['#a8622a', '#d49a50', '#e6bb78']), .014, d)); add(slab(.245, .012, .006, 22, k(['#b8402a', '#e9dfc4', '#f2ead4'], ['#c8501e', '#f0b648', '#f8dc8c', '#e8a03a']), .044, d + 3, raw || b ? 'm' : 'g'));
      const top = (n, f) => { for (let i = 0; i < n; i++) { const a = i * 2.4, R = .215 * Math.sqrt((i + .5) / n); f(Math.cos(a) * R, Math.sin(a) * R, i); } };
      if (d === 19) { top(5, (x, z, i) => add(slab2(.042, .01, k(['#f4efe0'], ['#fbf3dc', '#f3dca8']), x, .054, z, i))); if (!b) top(6, (x, z, i) => add(leaf(z, .066, x, 1.7, '#3f8a2c'))); }
      if (d === 20) top(13, (x, z, i) => add(slab2(.036, .009, k(['#b5362a', '#cf5a46'], ['#7d1a10', '#a82c1c', '#c4452e']), x, .054, z, i)));
      if (d === 21) { top(9, (x, z, i) => add(rot(tor(.027, .007, b ? B[1] : i % 2 ? '#4d8a2c' : '#b03024', x, .06, z), Math.PI / 2, 0, 0))); top(9, (x, z, i) => add(tor(.014, .008, b ? B[0] : '#1d1a18', -z, .06, x))); top(7, (x, z, i) => add(bit(.022, ['#f0e6d2', '#d8c49c'], -x, .06, -z + .02, i))); }
      if (d === 22) { top(12, (x, z, i) => { const o = bit(.03, raw ? ['#e0a58c', '#f0c9b4'] : ['#7a3f12', '#a8601e', '#c98330'], x, .068, z, i, 'g'); o.scale.set(1.3, .7, .9); o.rotation.y = i; add(o); }); if (!b) top(8, (x, z) => add(leaf(-x, .062, z, 1, '#4d8a2c'))); }
      if (!raw) for (let i = 0; i < 4; i++) add(rot(box(.52, .003, .005, '#8a4a1c', 0, .058, 0), 0, i * .7854, 0));
    }
    if (d > 22) { // برغر
      const ch = d === 25, n = d === 26 ? 2 : 1, bun = k(['#e0a860', '#edc48c'], ['#a85f1e', '#cf8a34', '#e2a852']), pat = raw ? ch ? ['#edc2ac', '#f6dccb'] : ['#8e2a26', '#b8504a'] : ch ? ['#b8702a', '#dba04a', '#c98832'] : ['#2f160a', '#54290f', '#6e3a18']; let y = .025; add(plate(.28));
      const dk2 = (r0, h, c, i, m) => { const o = slab2(r0, h, c, -.05, y, 0, i, m); y += h; add(o); }; dk2(.105, .035, bun, 1); if (!raw) { for (let i = 0; i < 11; i++) { const a = i * .571; add(leaf(-.05 + Math.cos(a) * .1, y + .004, Math.sin(a) * .1, 1.5, b ? '#1d1511' : '#6fae3c')); } y += .01; } for (let i = 0; i < n; i++) { dk2(.112, .036, b ? B : pat, 4 + i, 'g'); if (d === 24 || d === 26) { const c = box(.17, .007, .17, mat(b ? '#2e211a' : '#f2b22c', 'g'), -.05, y + .003, 0); c.rotation.y = .5 + i * .7; add(c); y += .007; } } if (!raw) { [[.05, .02], [-.05, -.03], [0, .06]].forEach(([x, z], i) => add(cyl(.045, .045, .01, mat(b ? '#1d1511' : '#c9321f', 'g'), -.05 + x, y + .004, z, 18))); y += .01; }
      const cap2 = organic('bun', () => new T3.SphereGeometry(.112, 28, 12, 0, 6.283, 0, 1.5708), .004, 16, b ? B : bun, 2, 'g'); cap2.position.set(raw ? .13 : -.05, raw ? .04 : y, raw ? .1 : 0); cap2.scale.y = .72; cap2.castShadow = true; add(cap2); for (let i = 0; i < 24; i++) { const a = i * 2.4, R = .085 * Math.sqrt(i / 24), o = scl(sph(.006, '#f4e6c0', cap2.position.x + Math.cos(a) * R, cap2.position.y + .079 * Math.sqrt(1 - (R / .112) ** 2) + .001, cap2.position.z + Math.sin(a) * R), 1.5, .6, .9); add(o); }
      if (!raw) for (let i = 0; i < 22; i++) { const o = box(.014, .014, .1 + r() * .04, b ? B[i % 3] : ['#e0a83a', '#edc057', '#cf8f2a'][i % 3], .15 + (r() - .5) * .1, .04 + (i / 22) * .055, (r() - .5) * .16); o.rotation.set((r() - .5) * .7, r() * 3, 0); add(o); }
    }
    if (d === 8) return hookah(q);
    if (d === 7) {
      const t = plate(.33, '#e7e2d6'); add(t); add(organic('rice', () => new T3.SphereGeometry(.2, 40, 18, 0, 6.283, 0, 1.5708), .012, 40, k(['#ece2cc', '#f5eedd'], ['#a86a22', '#d39a40', '#e4b760', '#c98a34']), 2).translateY(.04)); const top = g.children[g.children.length - 1]; top.scale.set(1.12, .82, 1.12); top.castShadow = true;
      for (let i = 0; i < 210; i++) { const a = r() * 6.28, p = Math.acos(1 - r() * .95), R = .212; const o = cyl(.0045, .0045, .02, b ? '#211813' : raw ? '#f7f0df' : ['#edc877', '#d99c3a', '#f3dba0'][i % 3], Math.sin(p) * Math.cos(a) * R * 1.09, .04 + Math.cos(p) * R * .82, Math.sin(p) * Math.sin(a) * R * 1.09, 5); o.rotation.set(r() * 3, r() * 3, r() * 3); o.castShadow = false; add(o); }
      ring(7, .16, (x, z, i, a) => { const o = slab(.05, .012, .006, 30, k(['#6b4a72', '#d9cfae'], ['#2c1414', '#5a3420', '#7d5228']), 0, i); o.position.set(x, .135, z); o.rotation.set(z * 4.6, 0, -x * 4.6); add(o); }); if (!raw) { [[0, .215, 0, .062], [.07, .2, .03, .04], [-.06, .2, -.04, .045]].forEach(([x, y, z, s], i) => { const o = orb(s, .22, 1.7, b ? B : ['#5e2a0c', '#a3591f', '#c88338'], x, y, z, i * 4, 'g'); o.scale.set(1.35, .75, .9); o.rotation.y = i; add(o); }); for (let i = 0; i < 22; i++) { const o = orb(.012, .1, 1, b ? B : ['#d9a55c', '#f0d29a'], r() * .24 - .12, .205 + r() * .02 - .0, r() * .24 - .12, i % 4); o.scale.set(1.5, .5, .8); add(o); } }
    }
    return g;
  }

  // ---- شخصيات ----
  const PCOL = ['#e2483d', '#2f8fe0', '#37b24d'], q1 = new T3.Quaternion(), q2 = new T3.Quaternion(), q3 = new T3.Quaternion(), a1 = new T3.Vector3(), a2 = new T3.Vector3(), a3 = new T3.Vector3(), a4 = new T3.Vector3(), a5 = new T3.Vector3();
  const blobG = new T3.PlaneGeometry(1.05, 1.05);
  let blobM;
  function person(i) { if (!tpl[i]) i = [4, 5, 10][i % 3];
    const g = grp(), s = cloneSkinned(tpl[i]), bones = {}, f = WOMEN[i] ? 'f' : 'm'; g.add(s); s.traverse(o => { if (o.isBone || /^Bip01/.test(o.name)) bones[o.name] = o; });
    for (const b in bones) if (b !== 'Bip01' && clips && !clips.mi.r[b]) { bones[b].updateMatrix(); bones[b].matrixAutoUpdate = false; }
    const sh = mesh(blobG, blobM, 0, .012, 0); sh.rotation.x = -Math.PI / 2; sh.castShadow = sh.receiveShadow = false; g.add(sh); let sd = null; if (lite) { const l = []; s.traverse(o => o.isSkinnedMesh && l.push(o)); sd = l.map(o => { const m = new T3.SkinnedMesh(o.geometry, shadeM); m.bind(o.skeleton, o.bindMatrix); m.frustumCulled = m.castShadow = m.receiveShadow = false; m.renderOrder = 1; o.parent.add(m); m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); return m; }); }
    g.userData = { sd, bones, f, hip: bones.Bip01.position.y, base: bones.Bip01.position.clone(), qs: {}, t0: Math.random() * 6, ik: 0 }; return g;
  }
  const player = (slot, look) => { const g = person(look), r = mesh(G('ring', () => new T3.RingGeometry(.4, .47, 48)), new T3.MeshBasicMaterial({ color: PCOL[slot], transparent: true, opacity: .9 }), 0, .02, 0); r.rotation.x = -Math.PI / 2; r.castShadow = false; g.add(r); return g; };
  const CREW = [0, 10, 1, 4, 5, 2, 11, 9];
  const guest = seed => person(GUESTS[Math.floor(rnd(seed + 11)() * GUESTS.length)]);
  // توصيل الكف لنقطة (مفصلين)
  function reach(u, side, tx, ty, tz, w) {
    const B = u.bones, up = B['Bip01_' + side + '_UpperArm'], fo = B['Bip01_' + side + '_Forearm'], ha = B['Bip01_' + side + '_Hand']; if (!up || !fo || !ha) return;
    a5.set(tx, ty, tz).applyMatrix4(u.root.matrixWorld); const s = up.getWorldPosition(a1), e = fo.getWorldPosition(a2), h = ha.getWorldPosition(a3), A = s.distanceTo(e), Bb = e.distanceTo(h), dir = a4.copy(a5).sub(s), d = Math.min(dir.length(), (A + Bb) * .98); dir.normalize();
    const cA = Math.max(-1, Math.min(1, (A * A + d * d - Bb * Bb) / (2 * A * d))), pole = new T3.Vector3(side === 'L' ? .6 : -.6, -1, -.25).transformDirection(u.root.matrixWorld); pole.addScaledVector(dir, -pole.dot(dir)).normalize(); const el = dir.clone().multiplyScalar(A * cA).addScaledVector(pole, A * Math.sqrt(1 - cA * cA)).add(s);
    const aim = (bone, from, tip, to) => { q1.setFromUnitVectors(tip.clone().sub(from).normalize(), to.clone().sub(from).normalize()); bone.getWorldQuaternion(q2); q2.premultiply(q1); bone.parent.getWorldQuaternion(q3).invert(); q2.premultiply(q3); bone.quaternion.slerp(q2, w); bone.updateMatrixWorld(true); };
    aim(up, s, e, el); fo.getWorldPosition(a2); ha.getWorldPosition(a3); const end = s.clone().addScaledVector(dir, d); aim(fo, a2, a3, end);
  }
  function pose(g, t, moving, act, sitting, dt, speed = 1) {
    const u = g.userData, c = clips[(u.f) + (sitting ? 's' : moving ? 'w' : 'i')]; u.root = g; u.ph = (u.ph === undefined ? u.t0 : u.ph) + dt * (moving ? speed : 1); const x = (u.ph / c.d % 1) * c.n, i = Math.floor(x) % c.n, j = (i + 1) % c.n, fr = x - Math.floor(x), k = Math.min(1, dt * (moving ? 20 : 9));
    for (const b in c.r) { const o = u.bones[b]; if (!o || !o.matrixAutoUpdate) continue; const r = c.r[b]; q1.fromArray(r, i * 4); q2.fromArray(r, j * 4); q1.slerp(q2, fr); const s = u.qs[b]; if (!s) u.qs[b] = q1.clone(); else s.slerp(q1, k); o.quaternion.copy(u.qs[b]); if (lite && b.includes('Finger')) { o.updateMatrix(); o.matrixAutoUpdate = false; } }
    const hy = (c.y[i] + (c.y[j] - c.y[i]) * fr) * u.hip / (u.f === 'f' ? .919 : .9); u.hy = u.hy === undefined ? hy : u.hy + (hy - u.hy) * k; u.bones.Bip01.position.y = u.hy;
    u.ik += ((act ? 1 : 0) - u.ik) * Math.min(1, dt * 9); if (u.ik > .02) {
      const m = act || u.act; u.act = m; g.updateMatrixWorld(true); const W = u.ik;
      if (m === 'carry') { reach(u, 'L', .17, 1.03, .36, W); reach(u, 'R', -.17, 1.03, .36, W); }
      else if (m === 'work') { const a = t * 8; reach(u, 'L', .16, 1.0, .46 + Math.sin(a * .5) * .03, W); reach(u, 'R', -.12 + Math.sin(a) * .05, 1.02 + Math.abs(Math.cos(a)) * .05, .5, W); }
      else if (m === 'oud') { reach(u, 'L', .4, 1.02, .36, W); reach(u, 'R', -.06 + Math.sin(t * 9) * .035, .86 + Math.sin(t * 9) * .03, .44, W); }
      else if (m === 'smoke') { const p = (t * .16 + u.t0) % 1, v = p < .4 ? Math.sin(p / .4 * Math.PI) : 0; reach(u, 'R', -.14 + v * .11, .86 + v * .38, .42 - v * .2, W); reach(u, 'L', .2, .8, .38, W); }
      else if (m === 'eat') { const p = (t * .45 + u.t0) % 1, v = p < .45 ? Math.sin(p / .45 * Math.PI) : 0; reach(u, 'R', -.12 + v * .08, .84 + v * .42, .42 - v * .22, W); reach(u, 'L', .2, .8, .38, W); }
    }
  }

  // ---- مبنى المطعم ----
  const itemG = {}; let arr = false; // وضع الترتيب: كل غرض مجسم منفصل عشان يتحرك
  let doors = [], stockG = null, stockK = '';
  let R, scene, cam, sun, hemi, world, key = '', ov, cx, spitMeat, water, fires = [], lamps = [];
  const icons = [], goodsIc = [];
  const BR = () => mat('#a8752f', 's'), DW = '#4a2a17', DWg = () => mat('#54301b', 'g');
  function lantern(big, chain) {
    const br = BR(), g = grp(cyl(.006, .006, chain || .5, br, 0, .3 + (chain || .5) / 2, 0, 6), lathe('lt1', [[0, .3], [.018, .29], [.03, .25], [.09, .2], [.135, .15], [.14, .135], [.0, .135]], br, 0, 0, 0, 8), lathe('lt2', [[0, -.21], [.03, -.2], [.05, -.17], [.12, -.13], [.125, -.115], [0, -.115]], br, 0, 0, 0, 8), lathe('lt3', [[.108, .135], [.118, .01], [.108, -.115]], glow('#ffb95e', .35, 2.6), 0, 0, 0, 8));
    for (let i = 0; i < 8; i++) { const a = (i + 0) * .7854; g.add(cyl(.007, .007, .25, br, Math.cos(a) * .117, .01, Math.sin(a) * .117, 6)); } g.add(tor(.12, .006, br, 0, .05, 0), tor(.12, .006, br, 0, -.04, 0)); if (big) g.scale.setScalar(1.7); return g;
  }
  function plant(big) { const g = grp(), p = plantG.clone(); p.userData.dyn = 1; p.scale.setScalar(big ? 1.75 : 1.05); g.add(p); return dyn(g); }
  function arch(w, h, m, d = .34) { const g = grp(), n = 10, r = w / 2; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, b = box(.3, r * Math.PI / n * .97 + .05, d, m, Math.cos(a) * r, h + Math.sin(a) * r, 0); b.rotation.z = a; g.add(b); } for (let y = 0; y < h - .1; y += .34) { const hh = Math.min(.33, h - y); [-r, r].forEach(x => g.add(box(.3 + (Math.round(y / .34) % 2) * .06, hh, d + .02, m, x, y + hh / 2, 0))); } return g; }
  function chair(s) {
    const g = grp(), w = DWg(); [[-.17, -.17], [.17, -.17], [-.18, .18], [.18, .18]].forEach(([x, z]) => { const l = lathe('leg', [[0, 0], [.014, 0], [.019, .06], [.015, .1], [.022, .16], [.022, .3], [.026, .34], [.024, .43], [0, .43]], w, x, 0, z, 10); g.add(l); });
    g.add(box(.44, .035, .43, w, 0, .43, 0)); const cu = organic('cush', () => new T3.SphereGeometry(.21, 24, 14), .006, 14, ['#5c1517', '#7a2220'], 2); cu.scale.set(.98, .2, .95); cu.position.y = .455; cu.castShadow = true; g.add(cu); [.1, .24].forEach(y => g.add(box(.33, .016, .016, w, 0, y, -.17), box(.016, .016, .34, w, -.17, y, 0), box(.016, .016, .34, w, .17, y, 0)));
    for (let i = 0; i < 7; i++) { const a = -.9 + i * .3, x = Math.sin(a) * .235, z = .2 - (1 - Math.cos(a)) * .16 + .0; const b = cyl(i % 6 ? .008 : .015, i % 6 ? .008 : .017, .46, w, x, .67, z + .025, 8); b.rotation.x = .1; g.add(b); } const tr = mesh(G('rail', () => { const c = new T3.CatmullRomCurve3([-.95, -.6, -.3, 0, .3, .6, .95].map(a => new T3.Vector3(Math.sin(a) * .235, 0, .2 - (1 - Math.cos(a)) * .16))); return new T3.TubeGeometry(c, 24, .02, 8); }), w, 0, .9, .05); tr.scale.y = 1.7; g.add(tr); [.62].forEach(y => { const m = tr.clone(); m.position.set(0, y, .025); m.scale.set(1, .8, 1); g.add(m); });
    g.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; return g;
  }
  function table(rug) {
    const g = grp(lathe('ped', [[0, 0], [.3, 0], [.31, .025], [.26, .05], [.12, .08], [.06, .14], [.055, .2], [.085, .3], [.095, .36], [.06, .46], [.045, .52], [.06, .6], [.16, .67], [.2, .7], [0, .7]], DWg(), 0, 0, 0, 28));
    const tp = mesh(G('top', () => { const c = new T3.CircleGeometry(.6, 56); const a = c.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 1.3, a.getY(i) * 1.3); c.rotateX(-Math.PI / 2); return c; }), M.wood, 0, .752, 0); g.add(tp, lathe('edge', [[.55, .7], [.6, .705], [.618, .725], [.615, .745], [.6, .7525], [.59, .7525]], DWg(), 0, 0, 0, 56), tor(.5, .0035, BR(), 0, .7525, 0));
    // شمعة، ملح وفلفل، شوك وسكاكين
    g.add(lathe('cnd', [[0, 0], [.035, 0], [.045, .03], [.045, .08], [.041, .08], [.038, .02], [0, .012]], mat('#c9d3cf', 'g'), 0, .755, 0, 20), cyl(.026, .026, .045, '#efe6cf', 0, .785, 0, 14), scl(sph(.009, glow('#ffc261', 1, 3), 0, .823, 0), 1, 2, 1)); [[.09, '#e9e6de'], [.125, '#33302c']].forEach(([z, c]) => g.add(lathe('sh', [[0, 0], [.017, 0], [.014, .045], [.0, .046]], mat(c, 'g'), .02, .755, z, 12), lathe('shc', [[.015, .045], [.013, .06], [0, .065]], mat('#c6c8ca', 's'), .02, .755, z, 12)));
    [-1, 1].forEach(s => { const e = grp(), st = mat('#cfd2d4', 's'); e.add(box(.11, .004, .15, '#f0e8d8', 0, .002, .17), box(.1, .005, .012, st, 0, .007, .15), box(.035, .005, .022, st, .06, .008, .15), box(.17, .004, .013, st, .02, .007, -.19), lathe('gl', [[0, 0], [.026, 0], [.031, .09], [.028, .09], [.024, .008], [0, .008]], mat('#b9cdd0', 'g'), .13, 0, -.13, 18)); e.position.set(s * .37, .755, 0); e.rotation.y = s > 0 ? Math.PI : 0; g.add(e); const c = chair(s); c.position.x = s * .93; g.add(c); });
    if (rug) { const p = rugP(2.9, 1.95); p.position.y = .012; g.add(p); } return g;
  }
  const rugP = (w, d) => { const g = grp(), p = mesh(G('rg', () => new T3.PlaneGeometry(1, 1)), M.rug); p.rotation.x = -Math.PI / 2; p.scale.set(w, d, 1); p.position.y = .006; p.castShadow = false; g.add(p); for (let i = 0; i < 40; i++) [-1, 1].forEach(s => { const f = box(.06, .004, .008, '#d9c9a4', s * (w / 2 + .025), .005, -d / 2 + (i + .5) * d / 40); f.castShadow = false; g.add(f); }); return g; };
  const slotPos = [[-.28, .1], [.28, .1], [0, -.24]];
  const fireAt = (x, y, z, s) => fires.push([x, y, z, s]);
  const veg = (g, k, x, y, z, i) => { if (k === 0) g.add(orb(.058, .06, 1, ['#8e1a10', '#b92c1c', '#c93a24'], x, y, z, i % 4, 'g'), scl(leaf(x, y + .055, z, .55), 1, .5, 1)); if (k === 1) g.add(orb(.06, .1, 1.1, ['#7a3a4e', '#a05a72', '#c79aa6'], x, y, z, i % 4, 'g')); if (k === 2) { for (let j = 0; j < 4; j++) { const a = j * 1.57 + i; const o = orb(.07, .5, 1.8, ['#2c5a1c', '#4b8a30', '#7fae4c'], x + Math.cos(a) * .04, y + .01, z + Math.sin(a) * .04, j + i); o.scale.set(1, .7, .8); g.add(o); } } };
  function station(k, lv) {
    const st = M.metal, sm = mat('#b9bcbe', 's'), dk = '#1f1d1c', g = grp(), top = m => box(1.28, .05, 1.06, m, 0, .88, 0), stone = () => g.add(box(1.24, .86, 1.0, M.stone, 0, .43, 0));
    const steel = () => { g.add(box(1.24, .74, 1.0, st, 0, .48, 0), box(1.14, .1, .9, dk, 0, .06, 0)); [-.3, .3].forEach(x => g.add(box(.57, .5, .02, st, x, .45, .51), rot(cyl(.01, .01, .3, sm, x, .64, .545, 8), 0, 0, Math.PI / 2))); for (let i = 0; i < 4; i++) g.add(rot(cyl(.026, .03, .03, dk, -.45 + i * .3, .78, .515, 14), Math.PI / 2, 0, 0)); };
    if (k === 0) { steel(); g.add(top(st), box(1.08, .03, .8, dk, 0, .895, .02), scl(orb(.5, .02, 6, ['#b36a12', '#d08b22', '#c07a18'], 0, .9, .02, 3, 'g'), 1.02, .035, .74), box(1.24, .46, .05, st, 0, 1.12, -.5)); slotPos.forEach(([x, z], i) => { if (i > lv) return; const w = mat('#9b9d9f', 's'); g.add(tor(.19, .009, w, x, .955, z), tor(.17, .005, w, x, .92, z)); for (let j = 0; j < 12; j++) { const a = j * .5236; g.add(cyl(.003, .003, .05, w, x + Math.cos(a) * .183, .935, z + Math.sin(a) * .183, 4)); } const h = rot(cyl(.012, .012, .3, dk, x, 1.02, z + .32, 8), 1.2, 0, 0); if (i < 2) g.add(h); }); }
    if (k === 1) { stone(); g.add(top(M.wood), box(.62, .035, .42, '#b98a55', -.05, .925, .1), rot(box(.2, .004, .04, sm, .1, .95, .2), 0, .5, 0), rot(box(.1, .018, .026, dk, -.04, .952, .275), 0, .5, 0)); for (let i = 0; i < 4; i++) veg(g, 0, -.5 + (i % 2) * .11, .96, -.3 + (i >> 1) * .11, i); veg(g, 2, .45, .97, -.28, 2); [['#a08a1c', .2, .24], ['#7c2f1a', .32, .2]].forEach(([c, x, h]) => g.add(lathe('bt' + h, [[0, 0], [.034, 0], [.036, h * .6], [.014, h * .8], [.014, h], [0, h]], mat(c, 'g'), x, .905, -.38, 16))); g.add(lathe('mort', [[0, 0], [.06, 0], [.05, .03], [.075, .1], [.063, .1], [.04, .04], [0, .035]], '#8d8578', .5, .905, .3, 20), rot(cyl(.012, .018, .16, '#7c7468', .5, 1.0, .3, 10), .3, 0, .3)); }
    if (k === 2) { stone(); const d = organic('dome', () => uvs(new T3.SphereGeometry(.62, 36, 18, 0, 6.283, 0, 1.5708), 1, 1), .02, 5, ['#9a7a56', '#b8956a', '#a98760'], 3); d.position.set(0, .9, -.03); d.castShadow = d.receiveShadow = true; g.add(top(M.stone), d, scl(sph(.3, '#0e0907', 0, .92, .42), 1.05, .9, .75), scl(sph(.2, glow('#ff5a14', 2.2), 0, .88, .42), 1.1, .35, .9)); for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8, b = box(.1, .125, .16, i % 2 ? '#8b4a30' : '#9d5a3a', Math.cos(a) * .33, .92 + Math.sin(a) * .31, .55); b.rotation.z = a; g.add(b); } g.add(cyl(.1, .12, .7, '#a98760', 0, 1.7, -.2, 16), cyl(.13, .13, .05, '#8b4a30', 0, 2.05, -.2, 16)); for (let i = 0; i < 5; i++) g.add(rot(cyl(.035, .035, .4, '#5c3a22', -.35 + i * .08, .1 + (i % 2) * .07, .56, 8), 1.57, 0, 0)); fireAt(k, 1.0, .5, .32); }
    if (k === 3) { steel(); spitMeat = dyn(grp()); const r = rnd(8); for (let i = 0; i < 26; i++) { const y = 1.03 + i * .034, R = .15 + .15 * Math.sin(Math.min(1, i / 19) * 1.5); const o = organic('mt' + i, () => new T3.CylinderGeometry(R, R * .97, .042, 26, 1), .035, 9, i % 5 === 3 ? ['#c98a4e', '#e6b988', '#b06a30'] : ['#3c1a0a', '#6e3515', '#94501f', '#b5702f'], i * 5); o.position.set(r() * .012, y, r() * .012); o.castShadow = true; spitMeat.add(o); } spitMeat.add(orb(.075, .06, 1, ['#8e1a10', '#c23421'], 0, 1.97, 0, 1, 'g'), cyl(.012, .012, 1.35, sm, 0, 1.55, 0, 8), cyl(.24, .26, .025, sm, 0, .985, 0)); g.add(top(st), spitMeat, box(.8, 1.2, .05, st, 0, 1.5, -.42), box(.8, .05, .34, st, 0, 2.1, -.28)); [-.24, 0, .24].forEach(x => { g.add(box(.17, .92, .02, glow('#ff4312', 1.5), x, 1.5, -.385)); for (let j = 0; j < 9; j++) g.add(box(.18, .006, .01, dk, x, 1.08 + j * .105, -.37)); }); }
    if (k === 4) { stone(); g.add(box(1.28, .14, 1.06, dk, 0, .93, 0), box(1.14, .03, .92, '#141110', 0, .985, 0)); const r = rnd(4); for (let i = 0; i < 95; i++) { const x = r() * 1.06 - .53, z = r() * .84 - .42, hot = r() < .42; g.add(hot ? scl(mesh(S(.042)(), glow(['#ff3a08', '#e8290a', '#ff6a1c'][i % 3], 1.3), x, 1.0, z), 1, .7, .8) : orb(.042, .4, 1.6, ['#0c0a09', '#2b2725', '#6b6560'], x, 1.008 + r() * .01, z, i % 8)); } for (let i = 0; i < 19; i++) g.add(rot(cyl(.0055, .0055, 1.0, sm, -.54 + i * .06, 1.052, 0, 6), 1.5708, 0, 0)); [-.45, .45].forEach(z => g.add(rot(cyl(.009, .009, 1.16, sm, 0, 1.045, z, 6), 0, 0, 1.5708))); fireAt(k, 1.02, 0, .2); }
    if (k === 5) { steel(); g.add(top(st), box(1.16, .02, .92, '#262423', 0, .905, 0)); slotPos.forEach(([x, z], i) => { if (i > lv) return; g.add(cyl(.09, .1, .02, '#3a3634', x, .92, z), tor(.082, .008, glow('#3f7dff', 2), x, .938, z)); for (let j = 0; j < 4; j++) { const a = j * 1.5708 + .78; const b = box(.17, .014, .014, dk, x + Math.cos(a) * .12, .957, z + Math.sin(a) * .12); b.rotation.y = -a; g.add(b); } }); }
    if (k === 6) { stone(); g.add(top(M.wood), box(.8, .06, .5, mat('#a8752f', 's'), 0, .93, -.2), box(.72, .05, .42, '#141110', 0, .955, -.2)); const r = rnd(6); for (let i = 0; i < 34; i++) { const x = r() * .64 - .32, z = r() * .34 - .37; g.add(r() < .55 ? scl(mesh(S(.036)(), glow('#ff4a12', 1.5), x, .985, z), 1, .7, .9) : orb(.036, .4, 1.6, ['#0c0a09', '#4b4540'], x, .985, z, i % 6)); } [-.5, .5].forEach(x => { const h = hookah(1); h.scale.setScalar(.8); h.position.set(x, .9, -.28); g.add(h); }); fireAt(k, 1, 0, .1); fires.pop(); }
    if (k === 7) { stone(); const d = organic('pdome', () => uvs(new T3.SphereGeometry(.6, 36, 18, 0, 6.283, 0, 1.5708), 1, 1), .01, 16, ['#6e170f', '#a32a1c', '#c23a26'], 3, 'g'); d.position.set(0, .9, -.05); d.castShadow = d.receiveShadow = true; g.add(top(M.stone), d, tor(.602, .02, BR(), 0, .92, -.05), scl(sph(.3, '#0e0907', 0, .92, .4), 1.15, .8, .75), scl(sph(.2, glow('#ff5a14', 2.2), 0, .88, .4), 1.2, .32, .9), cyl(.09, .1, .8, BR(), 0, 1.75, -.22, 16), cyl(.13, .13, .05, BR(), 0, 2.15, -.22, 16)); for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8, b = box(.1, .12, .16, i % 2 ? '#f0e4cc' : '#8c2415', Math.cos(a) * .36, .92 + Math.sin(a) * .29, .53); b.rotation.z = a; g.add(b); } g.add(rot(cyl(.012, .012, 1.25, M.wood, .53, .78, .53, 8), -.12, 0, .08), rot(box(.24, .3, .012, st, .48, 1.48, .45), -.12, 0, .08), at(sign('بيتزا', .8, .32, '#8c2415'), -.12, .45, .52)); fireAt(k, 1.0, .48, .3); }
    if (k === 8) { steel(); g.add(top(st), box(1.0, .035, .72, '#2a2624', -.08, .912, .1), box(1.24, .2, .03, st, 0, 1.0, -.5), box(1.02, .03, .05, dk, -.08, .91, .5)); for (let i = 0; i < 5; i++) g.add(orb(.07, .05, 1.4, ['#a85f1e', '#cf8a34', '#e2a852'], -.48 + i * .15, .95, -.38, i, 'g')); [['#b3271a', .32], ['#e0ac1c', .42], ['#f1ead8', .52]].forEach(([c, x]) => g.add(lathe('sq', [[0, 0], [.036, 0], [.036, .13], [.012, .17], [.006, .22], [0, .22]], mat(c, 'g'), x, .905, -.36, 14))); g.add(rot(box(.09, .006, .12, sm, .5, .92, .2), 0, .4, 0), rot(cyl(.01, .01, .2, dk, .54, .95, .34, 8), 1.2, .4, 0), at(sign('برغر', .8, .32, '#1d5560'), 0, .4, .53)); }
    for (let i = 0; i < lv; i++) g.add(rot(mesh(G('st', () => { const s = new T3.Shape(); for (let i = 0; i < 10; i++) { const a = i * .6283 + 1.5708, r = i % 2 ? .022 : .05; s.lineTo(Math.cos(a) * r, Math.sin(a) * r); } return new T3.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false }); }), mat('#e0a92c', 's'), .5 - i * .13, .65, .525), 0, 0, 0));
    if (k === 0 || k === 4) g.add(lathe('hood', [[.72, 2.32], [.73, 2.42], [.2, 2.8], [.2, 3.2]], M.metal, 0, 0, -.1, 4)), g.children[g.children.length - 1].rotation.y = Math.PI / 4;
    return g;
  }
  function majlis(lv) { const o = grp(), add = (...q) => o.add(...q), D = -1.3; {
      const z = D + 1.3, r = rugP(4, 1.9); r.position.set(3.3, -.005, z); add(r); for (let i = 0; i < 4; i++) { const c = ['#8e1f2a', '#1f5f6b'][i % 2]; add(box(.95, .22, .6, c, 1.85 + i * .97, .13, D + .72), scl(orb(.2, .04, 1, [c, '#d2a24a'], 1.85 + i * .97, .42, D + .5, i), 1.7, 1, .5)); } const b = BR(); add(cyl(.5, .5, .03, b, 3.3, .3, z + .35, 36), tor(.5, .016, b, 3.3, .315, z + .35), cyl(.22, .3, .28, DWg(), 3.3, .14, z + .35, 8)); for (let i = 0; i < 4; i++) add(lathe('cp', [[0, 0], [.022, 0], [.036, .05], [.032, .05], [0, .01]], mat('#f4f0e8', 'g'), 3.05 + i * .15, .318, z + .62, 12));
      if (lv > 1) { add(dallah(3.2, .318, z + .25, 1.1), dallah(3.5, .318, z + .3, .8), at(scl(hookah(1), 1.35), 4.75, 0, z + .4)); [1.35, 5.25].forEach(x => [D + .35, D + 2.3].forEach(w => add(cyl(.035, .035, 2.5, DWg(), x, 1.25, w, 8)))); for (let i = 0; i < 10; i++) { const u = (i + .5) / 10; add(rot(box(.4, .02, 2.1, mat(i % 2 ? '#8e1f2a' : '#e9d6ae', 'c'), 1.35 + 3.9 * u, 2.48 - Math.sin(u * Math.PI) * .22, D + 1.32), 0, 0, 0)); } for (let i = 0; i < 26; i++) add(box(.05, .16, .02, mat(i % 2 ? '#d2a24a' : '#8e1f2a', 'c'), 1.4 + i * .154, 2.4 - Math.sin((i + .5) / 26 * Math.PI) * .2, D + 2.36)); }
    } for (const c of o.children) c.position.x -= 3.3; return grp(o); }
  // مجسم أي غرض بينحط، ومركزه صفر
  function itemMesh(s, id) {
    const n = +id.slice(1), k = id[0]; if (k === 't') return table(s.dc[3] > 1); if (k === 'p') { const g = plant(n > 1); g.rotation.y = n * 2; return grp(g); } if (k === 'm') return majlis(s.dc[6]); if (k === 'r') { const r = rugP(2.8, 1.3); r.position.y = .004; return grp(r); }
    if (k === 'f') { water = dyn(grp()); const g = grp(lathe('fn', [[1.0, .4], [1.02, .44], [1.2, .44], [1.22, .4], [1.12, .34], [1.12, .1], [1.24, .05], [1.24, 0]], M.stone, 0, 0, 0, 8), cyl(1.02, 1.02, .03, M.water || (M.water = FX.water()), 0, .34, 0, 32), lathe('fn2', [[0, 0], [.2, 0], [.2, .4], [.12, .46], [.09, .62], [.1, .78], [.18, .84], [.45, .93], [.47, .97], [.42, .97], [.1, .89], [.06, 1.1], [.09, 1.14], [0, 1.18]], '#cdb990', 0, 0, 0, 28), cyl(.4, .4, .012, M.water, 0, .945, 0, 28), water); for (let i = 0; i < 40; i++) water.add(sph(.016, dropM)); return g; }
    const c = fires.length, g = station(n, s.S[n]); g.rotation.y = n === 6 ? Math.PI : sideK(n) ? Math.PI / 2 : 0; for (let i = c; i < fires.length; i++) { const f = fires[i]; fires[i] = sideK(n) ? [f[2], f[1], 0, f[3], n] : [0, f[1], f[2], f[3], n]; } return grp(g);
  }
  // نفس المجسم بس برا المطعم (صورة أو معاينة)، بدون ما يلمس النار والمي تبعون المكان
  function alone(f) { const a = fires, b = spitMeat, c = water; fires = []; const g = f(); if (water && water !== c) water.children.forEach((o, i) => { const u = i / 40, q = i * 2.4; o.position.set(Math.cos(q) * u * .75, 1.18 + Math.sin(u * 3.3) * .4 - u * .85, Math.sin(q) * u * .75); }); fires = a; spitMeat = b; water = c; return g; }
  function pots(add) { add(box(1.8, .045, .28, M.wood, 3, 2.2, .16)); [2.35, 2.75, 3.15, 3.6].forEach((x, i) => { const c = mat(i % 2 ? '#b06a34' : '#a8752f', 's'); add(lathe('pt' + i % 2, i % 2 ? [[0, 0], [.09, 0], [.12, .05], [.115, .12], [.06, .19], [.05, .24], [.075, .27], [.066, .27], [.04, .24], [0, .2]] : [[0, 0], [.12, 0], [.14, .03], [.14, .14], [.146, .15], [.0, .17], [.02, .19], [.018, .21], [0, .215]], c, x, 2.222, .17, 24)); }); add(rot(cyl(.012, .012, 1.8, BR(), 3, 1.86, .08, 8), 0, 0, 1.5708)); for (let i = 0; i < 7; i++) add(cyl(.005, .005, .2, mat('#c6c8ca', 's'), 2.3 + i * .24, 1.75, .09, 6), scl(sph(i % 2 ? .045 : .035, mat(i % 2 ? '#b9bcbe' : '#a8752f', 's'), 2.3 + i * .24, 1.62, .09), 1, 1.2, .4)); }
  function build(s) {
    if (world) drop(world); world = grp(); water = spitMeat = null; fires = []; lamps = []; doors = []; stockG = null; stockK = ''; for (const k in itemG) delete itemG[k];
    const l = layout(s.L), W = l.W, D = l.D, dc = s.dc, H = 3.1, add = (...o) => world.add(...o);
    const plane = (w, d, m, x, y, z) => { const p = mesh(G('p' + w + ',' + d, () => uvs(new T3.PlaneGeometry(w, d), w, d)), m, x, y, z); p.rotation.x = -Math.PI / 2; p.castShadow = false; add(p); return p; };
    plane(130, 70, M.street, 12, -.03, 8); plane(6, D, M.kfloor, 3, 0, D / 2); plane(W - 6, D, M['tile' + s.fl] || M.tile0, 6 + (W - 6) / 2, 0, D / 2); add(box(.08, .012, D, BR(), 6, .004, D / 2));
    add(box(W + .6, H, .3, M.stone, W / 2, H / 2, -.15), at(box(D + .3, H, .3, M.stone, 0, 0, 0), -.15, H / 2, D / 2, Math.PI / 2)); add(box(W + .7, .1, .42, M.stone, W / 2, H + .04, -.15), at(box(D + .4, .1, .42, M.stone, 0, 0, 0), -.15, H + .04, D / 2, Math.PI / 2));
    add(box(W, .16, .05, DWg(), W / 2, .08, .02), box(.05, .16, D, DWg(), .02, .08, D / 2)); for (let x = 1; x < W; x += 2.6) add(box(.16, .2, .5, M.wood, x, H - .22, .2));
    const low = (x0, x1) => add(box(x1 - x0, .62, .3, M.stone, (x0 + x1) / 2, .31, D + .15), box(x1 - x0 + .1, .07, .4, M.wood, (x0 + x1) / 2, .655, D + .15)); low(-.3, 6.95); low(8.85, W + .3);
    add(at(box(D + .3, .62, .3, M.stone, 0, 0, 0), W + .15, .31, D / 2, Math.PI / 2), at(box(D + .4, .07, .4, M.wood, 0, 0, 0), W + .15, .655, D / 2, Math.PI / 2)); add(at(arch(1.95, 1.4, M.stone), 7.9, 0, D + .15)); { const r = rugP(1.7, 1.05); r.position.set(7.9, -.01, D + .95); add(r); }
    for (let x = 8.2; x < W - .8; x += 3.1) { const X = x + .2; add(box(1.12, 1.34, .04, dyn1('#c9a26a'), X, 1.75, .012)); for (let i = 0; i < 6; i++) add(box(.028, 1.34, .04, DWg(), X - .46 + i * .184, 1.75, .05)); for (let i = 0; i < 6; i++) add(box(1.12, .028, .04, DWg(), X, 1.2 + i * .22, .055)); [-.6, .6].forEach(q => add(box(.09, 1.5, .1, DWg(), X + q, 1.75, .05))); add(box(1.4, .1, .22, M.stone, X, 1.0, .08), box(1.3, .09, .1, DWg(), X, 2.46, .05)); if (dc[4] > 0) add(at(arch(1.4, 1.45, M.stone, .22), X, .62, .1)); }
    if (dc[4] > 0) { for (let x = .15; x < W; x += .3) add(box(.285, .285, .025, mat((x / .3 | 0) % 2 ? '#1f5a66' : '#d9c9a4', 'g'), x, 2.74, .015), rot(box(.13, .13, .012, mat((x / .3 | 0) % 2 ? '#d9c9a4' : '#a34230', 'g'), x, 2.74, .03), 0, 0, .785)); for (let z = .15; z < D; z += .3) add(box(.025, .285, .285, mat((z / .3 | 0) % 2 ? '#1f5a66' : '#d9c9a4', 'g'), .015, 2.74, z), rot(box(.012, .13, .13, mat((z / .3 | 0) % 2 ? '#d9c9a4' : '#a34230', 'g'), .03, 2.74, z), .785, 0, 0)); }
    if (dc[4] > 1) { for (let x = 9.8; x < W - .4; x += 3.1) { const X = x + .15, y = 1.8; add(box(.76, .96, .04, DWg(), X, y, .02), box(.68, .88, .05, BR(), X, y, .025), box(.6, .8, .06, '#1d4f5a', X, y, .03)); for (let i = 0; i < 12; i++) { const a = i * .5236; add(rot(box(.05, .16, .012, mat('#cfa345', 's'), X + Math.cos(a) * .17, y + Math.sin(a) * .17, .066), 0, 0, a - 1.5708)); } add(rot(tor(.09, .012, mat('#cfa345', 's'), X, y, .066), 0, 0, 0)); } for (let x = .6; x < W; x += .5) add(box(.42, .1, .05, DWg(), x, 2.52, .02), box(.12, .06, .07, BR(), x, 2.52, .025)); }
    if (s.wl[0] || s.wl[1]) { const m = wallMat(...s.wl), a = mesh(uvs(new T3.PlaneGeometry(W, 2.45), W / 3.1, 1), m, W / 2, 1.385, .008), b = mesh(uvs(new T3.PlaneGeometry(D, 2.45), D / 3.1, 1), m, .008, 1.385, D / 2); b.rotation.y = Math.PI / 2; a.castShadow = b.castShadow = false; add(a, b); }
    if (s.u[3]) { const X = l.reg.x, Z = l.reg.z; add(rot(box(.03, .3, .4, mat('#26292b', 'g'), X + .2, 1.32, Z), 0, 0, -.2), rot(box(.012, .25, .35, glow('#8fe0b0', .7, 1.4), X + .222, 1.322, Z), 0, 0, -.2)); if (s.u[3] > 1) add(rot(box(.12, .05, .2, mat('#1d5560', 'g'), X + .2, 1.03, Z + .5), 0, .3, .15), rot(box(.07, .012, .07, glow('#bfeaf5', .7, 1.2), X + .2, 1.062, Z + .46), 0, .3, .15)); }
    [6.1, 9.6].forEach(x => add(cyl(.022, .03, 2.4, DWg(), x, 1.85, D + .15, 10), sph(.05, BR(), x, 3.08, D + .15)));
    pots(add);
    { // حيط واطي بين المطبخ والصالة، وعواميد البواب
      const seg = (a, b) => add(box(.24, 1.02, b - a, M.stone, 5.72, .51, (a + b) / 2), box(.34, .06, b - a + .06, M.wood, 5.72, 1.05, (a + b) / 2), box(.02, .3, b - a, mat('#1f5a66', 'g'), 5.85, .16, (a + b) / 2)); seg(5.4, D - 3.6); seg(D - .55, D);
      for (const [a, b] of kdoors(D)) { [a + .06, b - .06].forEach(z => add(box(.17, 2.15, .13, DWg(), 5.72, 1.075, z), box(.21, .07, .17, BR(), 5.72, .04, z))); add(box(.2, .15, b - a + .12, DWg(), 5.72, 2.2, (a + b) / 2), box(.24, .035, b - a + .18, BR(), 5.72, 2.29, (a + b) / 2)); }
      for (const [a, b] of kdoors(D)) [[a + .13, 1], [b - .13, -1]].forEach(([z, q]) => { const w = (b - a - .28) / 2, h = grp(), lf = grp(box(.05, 1.12, w, M.wood, 0, 0, q * w / 2), box(.062, .1, w - .02, DWg(), 0, .5, q * w / 2), box(.062, .1, w - .02, DWg(), 0, -.5, q * w / 2), box(.062, 1.1, .07, DWg(), 0, 0, q * (w - .04)), rot(cyl(.12, .12, .07, mat('#9fc4cc', 'g'), 0, .16, q * w / 2, 20), 0, 0, 1.5708), rot(tor(.125, .014, BR(), .036, .16, q * w / 2), 0, 1.5708, 0), rot(tor(.125, .014, BR(), -.036, .16, q * w / 2), 0, 1.5708, 0), box(.07, .22, .1, BR(), 0, -.12, q * (w - .1))); h.add(lf); bake(h); dyn(h); h.position.set(5.72, .86, z); world.add(h); doors.push({ o: h, k: 0, x: 5.72, z: (a + b) / 2, q, a: 0, v: 0 }); });
      // باب المطعم الكبير: ضلفتين خشب بقوس ومسامير نحاس
      const R0 = .84, leaf = q => { const sh = new T3.Shape(); sh.moveTo(0, 0); sh.lineTo(R0, 0); sh.lineTo(R0, 1.4 + R0); for (let i = 0; i <= 10; i++) { const a = 1.5708 * (1 - i / 10); sh.lineTo(R0 - Math.cos(1.5708 - a) * 0 - Math.sin(1.5708 - a) * R0, 1.4 + Math.cos(1.5708 - a) * R0); } sh.closePath(); const g = grp(mesh(G('gate', () => { const e = new T3.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: false }); return uvs(e, .8, .8); }), M.wood, 0, 0, -.035)); for (let i = 1; i < 5; i++) { const x = i * R0 / 5, h = 1.4 + Math.sqrt(Math.max(0, R0 * R0 - (R0 - x) ** 2)); g.add(box(.012, h - .06, .076, '#2c1709', x, h / 2, 0)); } [.28, .95, 1.55].forEach(y => { g.add(box(R0 - .06, .09, .085, DWg(), R0 / 2 + .02, y, 0)); for (let i = 0; i < 5; i++) [-1, 1].forEach(s => g.add(sph(.02, BR(), .12 + i * .155, y, s * .045))); }); [-1, 1].forEach(s => g.add(sph(.035, BR(), R0 - .1, 1.12, s * .05), rot(tor(.06, .01, BR(), R0 - .1, 1.06, s * .065), 0, 0, 0))); g.scale.x = q; return g; };
      [[7.06, 1], [8.74, -1]].forEach(([x, q]) => { const h = grp(leaf(q)); bake(h); dyn(h); h.position.set(x, .01, D + .12); world.add(h); doors.push({ o: h, k: 1, x: 7.9, z: D + .12, q, a: 0, v: 0 }); });
      // ظل ناعم عند التقاء الحيطان بالأرض وتحت الأغراض: بيثبّتها بمكانها
      const ao = (x, z, w, d, y = .008) => { const o = mesh(poolG, aoM, x, y, z); o.scale.set(w, 1, d); o.castShadow = false; add(o); }; ao(W / 2, 0, W * 1.25, 1.5); ao(0, D / 2, 1.5, D * 1.25); ao(5.7, 3.87, 1.7, 4); ao(5.72, D - 3.6 - (D - 9) / 2, .9, Math.max(1, D - 9) * 1.4); ao(l.reg.x, l.reg.z, 1.6, 2.3); ao(5, .6, 2, 1.8);
      for (const id of itemsOf(s)) if (id[0] !== 'r') { const [x, z] = posOf(s, id), [a, b] = sizeOf(id); if (!arr) id[0] === 't' ? (ao(x, z, 1.7, 1.7, .016), ao(x - .93, z, .9, .9, .016), ao(x + .93, z, .9, .9, .016)) : ao(x, z, a * 3, b * 3, .016); }
    }
    // رف المونة: كل بضاعة عنا مبينة عليه، وبتقل قدّام عينك
    add(box(.05, 1.35, .3, DWg(), 4.02, 1.62, .16), box(.05, 1.35, .3, DWg(), 5.98, 1.62, .16)); [1.08, 1.52, 1.96].forEach(y => add(box(1.98, .035, .32, M.wood, 5, y, .17)));
    const sup = grp(box(1.24, .84, 1.0, M.wood, 0, .42, 0)); [-.4, 0, .4].forEach((x, j) => { [-.18, .18].forEach(q => sup.add(box(.025, .15, .8, '#a87c4c', x + q, .94, 0))); [-.39, .39].forEach(q => sup.add(box(.36, .15, .025, '#96693c', x, .94, q))); sup.add(box(.36, .02, .8, '#96693c', x, .87, 0)); for (let i = 0; i < (j === 2 ? 8 : 18); i++) j === 2 ? veg(sup, 2, x + (i % 2) * .16 - .08, .97, -.28 + (i >> 1) * .18, i) : veg(sup, j, x + (i % 3) * .115 - .115, .945 + (i % 4 === 1 ? .03 : 0), -.3 + (i / 3 | 0) * .118, i); }); sup.add(scl(orb(.24, .1, 1.2, ['#a88c5e', '#c2a678'], -.35, .2, .66, 3), .9, .95, .75), scl(orb(.2, .1, 1.2, ['#a88c5e', '#c2a678'], .12, .17, .66, 5), .9, .95, .75)); add(at(sup, 5, 0, .6));
    for (const id of itemsOf(s)) { const [x, z] = posOf(s, id), n = fires.length, g = itemMesh(s, id); for (let i = n; i < fires.length; i++) { const f = fires[i]; fires[i] = [f[0] + x, f[1], f[2] + z, f[3], f[4]]; } if (arr) { const o = grp(g); dyn(o); bake(o); itemG[id] = o; o.position.set(x, 0, z); world.add(o); } else add(at(g, x, 0, z)); }
    add(box(.7, .86, 3.05, M.stone, 5.7, .43, 3.87), box(.82, .06, 3.15, M.wood, 5.7, .89, 3.87)); for (let i = 0; i < 4; i++) add(cyl(.24, .24, .012, '#8d6238', 5.7, .925, 2.75 + i * .75, 36), tor(.24, .008, BR(), 5.7, .93, 2.75 + i * .75));
    add(lathe('bin', [[0, .0], [.2, 0], [.25, .6], [.26, .62], [.24, .62], [.19, .04], [0, .04]], M.metal, 3.6, 0, D - .55, 28), tor(.25, .012, mat('#8f9294', 's'), 3.6, .62, D - .55), cyl(.225, .225, .01, '#17130f', 3.6, .5, D - .55));
    { const X = l.reg.x, Z = l.reg.z, dk = mat('#26292b', 'g'); add(box(.82, .94, 1.5, M.wood, X, .47, Z), box(.92, .05, 1.6, M.stone, X, .97, Z)); [-.5, 0, .5].forEach(q => add(box(.03, .62, .42, DWg(), X + .42, .48, Z + q))); add(box(.4, .11, .42, dk, X, 1.05, Z), rot(box(.03, .27, .38, dk, X - .02, 1.25, Z), 0, 0, .3), rot(box(.012, .22, .33, glow('#7fb8c9', .5, 1), X - .042, 1.253, Z), 0, 0, .3), rot(box(.02, .1, .14, dk, X + .13, 1.2, Z), 0, 0, -.3), box(.1, .05, .15, dk, X + .15, 1.02, Z + .42), scl(sph(.05, BR(), X + .1, 1.0, Z - .5), 1, .8, 1), cyl(.065, .07, .015, DWg(), X + .1, 1.0, Z - .5), sph(.01, BR(), X + .1, 1.045, Z - .5)); for (let i = 0; i < 9; i++) add(cyl(.024, .024, .007, mat('#d2a02c', 's'), X - .2 + (i % 2) * .055, 1.0 + (i >> 1) * .007, Z + .48, 16)); }
    const lx = []; for (let x = 7.7; x < W; x += 3.1) lx.push(x);
    if (dc[1] > 0) lx.forEach(x => add(at(lantern(dc[1] > 2, .7), x, 2.45, .75))); if (dc[1] > 1) for (let z = 1.9; z < D; z += 2) { add(at(lantern(0, .4), .45, 2.35, z)); add(cyl(.03, .04, 1.1, DWg(), W + .15, 1.2, z, 10), at(lantern(0, .05), W + .15, 1.95, z)); }
    [6.85, 8.95].forEach(x => add(at(lantern(0, .1), x, 1.7, D + .48), box(.03, .03, .35, BR(), x, 2.1, D + .36)));
    // مصادر الضو الفعلية: باب، نار المطبخ، ثم فوانيس الصالة
    const din = [0, 2, 3, 3][dc[1]], dn = lite ? Math.min(2, din) : din; for (let i = 0; i < dn; i++) lamps.push([7.2 + (W - 7.2) * (i + .5) / dn, 2.3, D * .42, [0, 1.5, 1.9, 2.5][dc[1]] * (1 + (din - dn) * .3)]); lamps.push([7.9, 1.7, D + .7, .7], [1.7, 1.9, 2.4, .75 + (dc[1] > 1 ? .8 : 0)]);
    
    if (dc[2] > 2) { const r = rnd(12), vine = (x, y, z) => { const f = r() < .55, o = orb(.0519 - .02, .6, 2, f ? ['#8e1f56', '#c23a7c', '#e070a4'] : ['#28501c', '#41742c', '#6b9a48'], x, y, z, r() * 9 | 0); o.scale.set(2.1, 1.4, 1.4); add(o); }; for (let i = 0; i < 230; i++) { const u = r(); vine(W - 3.6 + u * 3.7, 3.15 - r() * r() * (.4 + u * 1.3), .03 + r() * .22); } for (let i = 0; i < 170; i++) { const u = r(); vine(.03 + r() * .22, 3.15 - r() * r() * (.4 + u), D - 2.8 + u * 2.8); } }
    buildStreet(s, l); bake(world); need = true; if (spitMeat) bake(spitMeat); scene.add(world);
  }
  // علامة المايك فوق راس اللي فاتحه، وبتنوّر وهو عم يحكي
  function micMark(x, y, talk, t) {
    cx.save(); cx.translate(x, y); if (talk) { cx.globalAlpha = .4; cx.fillStyle = '#7be36a'; cx.beginPath(); cx.arc(0, 0, 15 + Math.sin(t * 9) * 2.5, 0, 7); cx.fill(); cx.globalAlpha = 1; }
    cx.fillStyle = talk ? '#2f8a35' : '#3a1c0d'; cx.beginPath(); cx.arc(0, 0, 11, 0, 7); cx.fill(); cx.strokeStyle = cx.fillStyle = '#fff'; cx.lineWidth = 1.6; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(0, -4); cx.lineTo(0, -1); cx.lineWidth = 5; cx.stroke(); cx.lineWidth = 1.6; cx.beginPath(); cx.arc(0, -1, 4.6, .25, 2.9); cx.moveTo(0, 3.8); cx.lineTo(0, 6.4); cx.stroke(); cx.restore();
  }
  const lvl = (s, i) => s.st[i] < 1 ? 0 : Math.min(3, 1 + Math.floor(s.st[i] / (storeCap(s) * .22)));
  function stock(s) { // صناديق الرف حسب الكمية الحقيقية
    const l = GOODS.map((_, i) => i).filter(i => i !== 8 && NEED.some((n, d) => has(s, d) && n.some(x => x[0] === i))), k = l.map(i => i + ':' + lvl(s, i)).join(); if (k === stockK || !world) return; stockK = k; if (stockG) { world.remove(stockG); stockG.traverse(m => m.userData.baked && m.geometry.dispose()); }
    stockG = grp(); l.slice(0, 18).forEach((g, n) => { const v = lvl(s, g), x = 4.18 + (n % 6) * .327, y = 1.1 + (n / 6 | 0) * .44; if (!v) { const e = box(.27, .03, .2, '#7a5a38', x, y + .015, .18); stockG.add(e); return; } const o = goodsM(g), c = [0, .4, .5, .58][v]; o.scale.set(c, c * [0, .7, .9, 1.05][v], c * .9); stockG.add(at(o, x, y, .19)); }); bake(stockG); dyn(stockG); world.add(stockG); need = true;
  }
  // البواب: بتفتح لما حدا يقرّب، وبتسكّر وراه بهزّة خفيفة
  function swing(s, dt) {
    if (!doors.length) return; const who = [...Object.values(ppl).filter(p => p.o.visible).map(p => p.o), ...Object.values(gst).map(g => g.o), ...crewM.filter(Boolean).map(c => c.o)];
    for (const d of doors) { let w = 0; for (const o of who) { const p = o.position, dx = p.x - d.x, dz = p.z - d.z; if (d.k ? Math.abs(dx) < 1.1 && Math.abs(dz) < 1.7 : Math.abs(dz) < .85 && Math.abs(dx) < 1.05) { w = d.k ? 1 : (d.dir || (d.dir = dx > 0 ? -1 : 1)); break; } } if (!w && Math.abs(d.a) < .05) d.dir = 0;
      if (w && !d.on && d.q > 0) Math.hypot(d.x - look.x, d.z - look.z) < 8 && Sound.play(d.k ? 'door' : 'swing'); d.on = !!w; const to = d.k ? w * 1.75 : w * 1.45; d.v += ((to - d.a) * (d.k ? 26 : 60) - d.v * (d.k ? 9 : w ? 12 : 5)) * Math.min(.03, dt); d.a += d.v * Math.min(.03, dt); if (d.k) d.a = Math.max(0, Math.min(1.9, d.a)); d.o.rotation.y = d.k ? d.q * d.a : d.q * d.a; }
  }
  const dyn1 = c => glow(c, .9, .12); // زجاج الشباك: مضوي بالنهار، معتم بالليل
  let dropM;

  // ---- ضو النهار والليل ----
  let shX = 1e9, shZ = 0, shT = 0;
  let fixed = [], poolM, aoM, shadeM; const shU = { value: new T3.Vector2(.5, .2) }, shO = { value: .5 }; const poolG = new T3.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const pts = [], DAY = { h: '#cfe0f2', g: '#8a6a4a', s: '#ffe2b0', b: '#a08a6c' }, DUSK = { h: '#c9a5a0', g: '#6a4630', s: '#ff9a4e', b: '#6b4436' }, NIGHT = { h: '#4a639c', g: '#1c1a22', s: '#7f9be0', b: '#0c0f1a' }, k1 = new T3.Color(), k2 = new T3.Color(); let lit = -1;
  function daylight(s, t, dt) {
    const n = nightOf(s); if (lit < 0) lit = n; lit += (n - lit) * Math.min(1, dt * 1.6); const a = lit < .5 ? DAY : DUSK, b = lit < .5 ? DUSK : NIGHT, f = lit < .5 ? lit * 2 : lit * 2 - 1, mix = k => k1.set(a[k]).lerp(k2.set(b[k]), f), L = layout(s.L);
    hemi.color.copy(mix('h')); hemi.groundColor.copy(mix('g')); sun.color.copy(mix('s')); scene.background.copy(mix('b')); scene.fog.color.copy(scene.background);
    const wet = FX.st.rain; hemi.intensity = (lit < .5 ? .52 - lit * .12 : .5 - f * .2) * (1 + wet * .3) + FX.st.flash * 1.2; sun.intensity = (lit < .5 ? 3.2 - lit * .6 : 2.6 - f * 2.05) * (1 - wet * .62); FX.U.fxL.value = lit; FX.U.fxS.value.set('#9fb6cc').lerp(k2.set('#e39a62'), Math.max(0, 1 - Math.abs(lit - .5) * 2.4)).lerp(k2.set('#0d1526'), Math.max(0, lit * 2 - 1)).multiplyScalar(1 - wet * .35); const an = lit < .5 ? .5 + lit * .9 : lit > .8 ? .4 : .95 - (lit - .5) * 1.8; 
    // الظل بيلحق الكاميرا بخطوات، وعلى الجوال بيترسم بس لما يتغير إشي
    const moved = Math.abs(look.x - shX) > (lite ? 5 : 1) || Math.abs(look.z - shZ) > (lite ? 4 : 1); if (moved) { shX = look.x; shZ = look.z; }
    if (!lite || moved || need || t - shT > 4) { const dv = v3.set(7 + an * 8, 18 - an * 9, 4), ln = dv.length(), d = dv.clone().normalize(), rt = new T3.Vector3(0, 1, 0).cross(d).normalize(), up = d.clone().cross(rt), px = (lite ? 36 : 28) / sun.shadow.mapSize.x, c = new T3.Vector3(shX, 0, shZ), sn = v => Math.round(c.dot(v) / px) * px; sun.target.position.copy(rt.clone().multiplyScalar(sn(rt)).addScaledVector(up, sn(up)).addScaledVector(d, c.dot(d))); sun.position.copy(sun.target.position).addScaledVector(d, ln); R.shadowMap.needsUpdate = lite || (fno & 1) === 0; if (lite) { shT = t; need = false; } }
    const env = .6 - lit * .48; for (const m of regs) m.envMapIntensity = m.userData.e * env; FX.U.fxE.value = env; for (const k in glows) { const m = glows[k]; m.emissiveIntensity = (m.gd + (m.gn - m.gd) * lit) * (1 + lit * .5); }
    // كل ضو إله مكان ثابت، ما بيلحق اللاعب
    pts.forEach((p, i) => { const q = fixed[i]; p.intensity = q ? q[3] * (.12 + .88 * lit) * 1.5 : 0; if (q) { p.position.set(q[0], q[1], q[2]); p.distance = Math.max(lite ? 14 : 11, L.W * .55); } }); if (poolM) poolM.opacity = .95 * lit;
    { const k = 1 / Math.max(9.5, 18 - an * 9); shU.value.set((7 + an * 8) * k, 4 * k); shO.value = (.7 - lit * .24) * (1 - wet * .5); }
  }

  // ---- الشارع والمحلات ----
  const cvTex = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T3.RepeatWrapping; return t; };
  const signs = {}; function sign(str, w, h, bg = '#1d5560', fg = '#ffe2a0') {
    const m = signs[str + bg] || (signs[str + bg] = reg(new Std({ roughness: .6, emissive: '#ffffff', emissiveIntensity: .22, map: cvTex(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = '#d2a24a'; g.lineWidth = 9; g.strokeRect(9, 9, W - 18, H - 18); g.fillStyle = fg; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; let z = H * .62; do g.font = `${z}px Lalezar, Tahoma, sans-serif`; while (g.measureText(str).width > W * .86 && (z -= 4) > 10); g.fillText(str, W / 2, H / 2 + z * .04); }) }), .5)); m.emissiveMap = m.map;
    const p = mesh(new T3.PlaneGeometry(w, h), m); p.position.z = .032; return grp(box(w + .06, h + .06, .06, '#4a2a17'), p);
  }
  // دهان الحيطان والرسمات: c لون، a رسمة
  function wallArt(g, W, H, c, a) {
    const col = PAINT[c][1] || '#d8c09a', k = new T3.Color(col), dark = '#' + k.clone().multiplyScalar(.62).getHexString(), lite = '#' + k.clone().lerp(new T3.Color('#fff4dc'), .55).getHexString(), gold = '#d9ae55', r = rnd(5);
    g.fillStyle = col; g.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? 'rgba(255,245,220,.045)' : 'rgba(50,25,10,.04)'; g.beginPath(); g.ellipse(r() * W, r() * H, 10 + r() * 50, 6 + r() * 26, r() * 3, 0, 7); g.fill(); }
    const base = H * .72, star = (x, y, R, q, f) => { g.beginPath(); for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8, rr = i % 2 ? R * q : R; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); f ? g.fill() : g.stroke(); };
    if (a === 1) { g.lineWidth = 3; for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { const X = (x + .5) * W / 5, Y = H * .12 + y * H * .21; g.strokeStyle = lite; star(X, Y, 44, .72); g.fillStyle = dark; star(X, Y, 25, .6, 1); g.fillStyle = gold; star(X, Y, 10, .6, 1); g.strokeStyle = dark; g.strokeRect(X - W / 10 + 4, Y - 48, W / 5 - 8, 96); } }
    if (a === 2) { g.lineCap = 'round'; for (let x = 0; x < 4; x++) { const X = (x + .5) * W / 4; g.strokeStyle = lite; g.lineWidth = 5; for (const s of [-1, 1]) for (let y = 0; y < 3; y++) { const Y = base - 26 - y * 104; g.beginPath(); g.moveTo(X, Y); g.bezierCurveTo(X + s * 64, Y - 12, X + s * 62, Y - 88, X + s * 18, Y - 76); g.bezierCurveTo(X + s * 2, Y - 62, X + s * 34, Y - 42, X + s * 36, Y - 60); g.stroke(); g.fillStyle = y % 2 ? gold : dark; for (let i = 0; i < 4; i++) { g.save(); g.translate(X + s * (28 + i * 7), Y - 16 - i * 20); g.rotate(s * (.6 + i * .5)); g.beginPath(); g.ellipse(0, 0, 13, 5, 0, 0, 7); g.fill(); g.restore(); } } g.fillStyle = gold; star(X, H * .06, 17, .55, 1); } }
    if (a === 3) for (let x = 0; x < 2; x++) { const X = (x + .5) * W / 2, R = W * .17, Y = H * .4; g.fillStyle = 'rgba(40,20,10,.2)'; g.beginPath(); g.moveTo(X - R, base); g.lineTo(X - R, Y); g.quadraticCurveTo(X - R, Y - R * .95, X, Y - R * 1.35); g.quadraticCurveTo(X + R, Y - R * .95, X + R, Y); g.lineTo(X + R, base); g.fill(); for (let i = 0; i <= 12; i++) { const an = Math.PI * i / 12; g.save(); g.translate(X - Math.cos(an) * R * 1.12, Y - Math.sin(an) * R * 1.25); g.rotate(an - Math.PI / 2); g.fillStyle = i % 2 ? dark : lite; g.fillRect(-13, -19, 27, 38); g.restore(); } for (let y = Y + 4; y < base; y += 24) [-1, 1].forEach(s => { g.fillStyle = Math.round((y - Y) / 24) % 2 ? dark : lite; g.fillRect(X + s * R * 1.12 - 18, y, 36, 24); }); g.fillStyle = gold; star(X, Y + 22, 28, .55, 1); g.strokeStyle = lite; g.lineWidth = 3; star(X, Y + 22, 44, .75); }
    if (a === 4) { const s = g.createLinearGradient(0, 0, 0, base); s.addColorStop(0, '#16264f'); s.addColorStop(.7, '#3f5688'); s.addColorStop(1, '#d98a52'); g.fillStyle = s; g.fillRect(0, 0, W, base); g.fillStyle = '#fff3cf'; for (let i = 0; i < 60; i++) g.fillRect(r() * W, r() * base * .6, 2.5, 2.5); g.beginPath(); g.arc(W * .77, H * .16, 30, 0, 7); g.fill(); g.fillStyle = '#1b2c57'; g.beginPath(); g.arc(W * .79, H * .145, 26, 0, 7); g.fill(); for (let L = 0; L < 2; L++) for (let x = -20, i = 0; x < W; i++) { const w = 46 + r() * 56, h = 60 + r() * 90 + (1 - L) * 60; g.fillStyle = L ? '#3a2430' : '#5b4560'; g.fillRect(x, base - h, w, h); if (r() < .35) { g.beginPath(); g.arc(x + w / 2, base - h, w * .36, Math.PI, 0); g.fill(); } if (L) { g.fillStyle = '#ffc861'; for (let q = 0; q < 4; q++) if (r() < .6) { g.beginPath(); const X = x + 9 + (q % 2) * w * .45, Y = base - h + 16 + (q >> 1) * 34; g.arc(X + 6, Y, 6, Math.PI, 0); g.lineTo(X + 12, Y + 14); g.lineTo(X, Y + 14); g.fill(); } } x += w; } g.fillStyle = '#2b1a26'; g.fillRect(W * .3, base - 225, 26, 225); g.fillRect(W * .3 - 8, base - 180, 42, 9); g.beginPath(); g.moveTo(W * .3 - 3, base - 225); g.lineTo(W * .3 + 13, base - 275); g.lineTo(W * .3 + 29, base - 225); g.fill(); g.strokeStyle = '#241722'; g.lineWidth = 9; g.beginPath(); g.moveTo(W * .56, base); g.quadraticCurveTo(W * .58, base - 90, W * .55, base - 165); g.stroke(); g.lineWidth = 7; for (let i = 0; i < 7; i++) { const an = Math.PI * i / 6; g.beginPath(); g.moveTo(W * .55, base - 165); g.quadraticCurveTo(W * .55 + Math.cos(an) * 40, base - 200 - Math.sin(an) * 20, W * .55 + Math.cos(an) * 66, base - 160 - Math.sin(an) * 34); g.stroke(); } }
    g.fillStyle = dark; g.fillRect(0, base, W, H - base); for (let x = 0; x < W; x += W / 10) { g.strokeStyle = 'rgba(255,235,190,.3)'; g.lineWidth = 3; g.strokeRect(x + 8, base + 26, W / 10 - 16, H - base - 40); } g.fillStyle = gold; g.fillRect(0, base, W, 5); g.fillRect(0, base + 13, W, 3);
  }
  const wallMs = {}; const wallMat = (c, a) => wallMs[c + '_' + a] || (wallMs[c + '_' + a] = reg(new T3.MeshLambertMaterial({ map: cvTex(1024, 820, (g, W, H) => wallArt(g, W, H, c, a), 1) }), .5));
  const artPic = {}; const wallPic = (c, a) => artPic[c + '_' + a] || (artPic[c + '_' + a] = (() => { const k = document.createElement('canvas'); k.width = 1024; k.height = 820; const g = k.getContext('2d'); if (!c && !a) { g.fillStyle = '#d8c09a'; g.fillRect(0, 0, 1024, 820); g.strokeStyle = '#a58a62'; g.lineWidth = 12; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) g.strokeRect(x * 230 - y % 2 * 110, y * 164, 230, 164); } else wallArt(g, 1024, 820, c, a); const s = document.createElement('canvas'); s.width = 150; s.height = 120; s.getContext('2d').drawImage(k, 0, 0, 150, 120); return s.toDataURL('image/jpeg', .8); })());

  const WOOL = ['#b9ad97', '#e9e1d0', '#f4eee2', '#d8ccb6']; let sheepG; const sheep = () => (sheepG || (sheepG = (() => {
    const g = grp(), b = orb(.3, .22, 5, WOOL, 0, .56, 0, 2), hd = '#3a2f28'; b.scale.set(.86, .84, 1.25); const h = orb(.12, .06, 1, ['#2c231d', '#4a3c32'], 0, .74, .46, 1); h.scale.set(.82, .95, 1.4); h.rotation.x = .35; const tp = orb(.1, .3, 3, WOOL, 0, .86, .36, 4); g.add(b, h, tp, orb(.07, .3, 2, WOOL, 0, .6, -.4, 3)); [-1, 1].forEach(s => { const e = orb(.045, .1, 1, [hd, '#4a3c32'], s * .13, .78, .4, 1); e.scale.set(1.5, .5, .8); e.rotation.z = -s * .5; g.add(e, sph(.014, '#0c0a09', s * .085, .79, .53)); [-.22, .22].forEach(z => g.add(cyl(.032, .026, .34, hd, s * .13, .17, z, 7))); }); return bake(g);
  })())).clone();
  function goodsM(i) { // سلة/صندوق لكل بضاعة
    if (i === 8) { const s = sheep(); s.scale.setScalar(.62); s.rotation.y = .7; return grp(s); }
    const g = grp(), c = '#a87c4c', sack = [0, 3, 6, 13, 14].includes(i), r = rnd(i + 3);
    if (sack) { const s = orb(.2, .12, 1.4, ['#a88c5e', '#c9b083'], 0, .17, 0, i); s.scale.set(1.05, .9, .95); g.add(s, cyl(.15, .15, .03, '#8f7447', 0, .31, 0, 16)); const q = { 0: ['#c99b55', '#e3bd80'], 3: ['#efe6d2', '#fffaf0'], 6: ['#f1ead8', '#fffdf5'], 13: ['#3a1d0c', '#6b3a1a'], 14: ['#6f8f35', '#b9c878'] }[i]; for (let j = 0; j < 40; j++) { const a = r() * 6.28, R = Math.sqrt(r()) * .13; g.add(orb(i === 0 ? .024 : .016, .1, 1.2, q, Math.cos(a) * R, .33 + (1 - R / .13) * .05, Math.sin(a) * R, j % 5)); } return g; }
    g.add(box(.5, .03, .36, c, 0, .02, 0)); [-.17, .17].forEach(z => [.07, .16].forEach(y => g.add(box(.5, .07, .02, c, 0, y, z)))); [-.24, .24].forEach(x => g.add(box(.02, .17, .34, '#96693c', x, .11, 0)));
    for (let j = 0; j < 12; j++) { const x = (j % 4) * .115 - .17, z = (j / 4 | 0) * .1 - .1, y = .19; if (i === 1) j % 3 ? g.add(orb(.055, .07, 1, ['#8e1a10', '#c93a24'], x, y, z, j % 4, 'g')) : g.add(orb(.06, .45, 2, ['#2c5a1c', '#7fae4c'], x, y, z, j)); if (i === 2) g.add(orb(.055, .7, 2.2, ['#1f4a18', '#5fa043', '#3a7a2a'], x, y, z, j)); if (i === 4) g.add(j % 2 ? box(.1, .07, .09, '#f6efdc', x, y, z) : orb(.045, .4, 2, ['#4d5a20', '#7d8440'], x, y, z, j)); if (i === 5) { const m = orb(.062, .25, 1.5, ['#7a1f1c', '#a83a32', '#d99a8c'], x, y, z, j, 'g'); m.scale.set(1.1, .7, .9); g.add(m); } if (i === 9) { const m = orb(.058, .2, 1.4, ['#8a6236', '#b98d56', '#cba573'], x, y, z, j); m.scale.set(1.2, .8, .9); g.add(m); } if (i === 10) { const m = orb(.066, .1, 1.3, ['#e0a58c', '#f0c9b4', '#f6dccb'], x, y, z, j, 'g'); m.scale.set(1.15, .8, .9); g.add(m); } if (i === 11) { const m = orb(.06, .06, 3, ['#6f7d87', '#a9b7be', '#e2e8e8'], x, y, z, j, 'g'); m.scale.set(.55, .5, 1.9); m.rotation.y = .3 + (j % 3) * .2; g.add(m); } if (i === 15) g.add(orb(.056, .04, 2, ['#efe9d8', '#fbf8ee'], x, y, z, j % 4, 'g')); if (i === 16) { const m = orb(.05, .08, 2, ['#7d1a10', '#a82c1c', '#c4452e'], x, y, z, j, 'g'); m.scale.set(.62, .62, 2); g.add(m); } if (i === 17) { const m = orb(.062, .05, 1.4, ['#a85f1e', '#cf8a34', '#e2a852'], x, y, z, j, 'g'); m.scale.y = .72; g.add(m); } if (i === 12) g.add(orb(.058, .05, 4, ['#d9730e', '#f09a2a'], x, y, z, j % 4, 'g')); if (i === 7) g.add(j % 2 ? orb(.045, .4, 1.5, ['#0c0a09', '#3a3430'], x, y, z, j) : box(.09, .1, .07, j % 4 ? '#8e1f3a' : '#b0752a', x, y, z)); }
    return g;
  }
  function hookah(q) { // أرجيلة
    const g = grp(), gl = mat(q === 3 ? '#3a2a26' : '#1f6a78', 'g'), br = BR();
    g.add(lathe('hk1', [[0, 0], [.085, 0], [.095, .02], [.115, .09], [.1, .16], [.045, .23], [.04, .26], [0, .26]], gl, 0, 0, 0, 18), tor(.1, .006, br, 0, .12, 0), lathe('hk2', [[0, .25], [.05, .25], [.03, .28], [.014, .31], [.03, .35], [.014, .39], [.014, .47], [.034, .5], [.014, .53], [0, .53]], br, 0, 0, 0, 14), cyl(.085, .07, .012, br, 0, .5, 0, 18), lathe('hk3', [[0, .52], [.03, .53], [.045, .58], [.04, .59], [0, .585]], '#8a4a2a', 0, 0, 0, 14));
    if (q) for (let i = 0; i < 4; i++) { const a = i * 1.57; g.add(scl(q === 3 ? orb(.02, .3, 1.4, ['#0c0a09', '#2e211a'], Math.cos(a) * .018, .605, Math.sin(a) * .018, i) : mesh(S(.02)(), glow('#ff4a12', 1.8), Math.cos(a) * .018, .605, Math.sin(a) * .018), 1, .7, 1)); }
    const c = new T3.CatmullRomCurve3([[.02, .3, .03], [.14, .33, .08], [.2, .12, .1], [.1, .03, .2], [-.08, .06, .19], [-.13, .28, .13], [-.08, .42, .1]].map(p => new T3.Vector3(...p))); g.add(mesh(G('hkh', () => new T3.TubeGeometry(c, 30, .011, 6)), '#8e1f2a'), rot(cyl(.007, .011, .11, br, -.06, .46, .1, 7), .2, 0, -.4)); return g;
  }
  const dallah = (x, y, z, s = 1) => { const b = BR(), g = grp(lathe('dl', [[0, 0], [.07, 0], [.08, .03], [.05, .1], [.035, .13], [.055, .18], [.03, .21], [.008, .25], [0, .27]], b, 0, 0, 0, 18), rot(cyl(.006, .022, .12, b, .075, .15, 0, 8), 0, 0, -.9), rot(tor(.05, .007, b, -.06, .12, 0, 3.6), 0, 0, 1.2)); g.scale.setScalar(s); return at(g, x, y, z); };
  const oudM = () => { const w = DWg(), b = scl(sph(.2, w, 0, 0, 0), .85, 1.15, .5), f = mesh(G('of', () => new T3.CircleGeometry(.19, 26)), '#c99a5c', 0, 0, .02); f.scale.set(.85, 1.15, 1); const g = grp(b, f, mesh(G('oh', () => new T3.CircleGeometry(.045, 16)), '#2a160c', 0, .04, .024), box(.045, .36, .03, w, 0, .39, 0), rot(box(.05, .16, .025, w, 0, .6, -.07), -1.1, 0, 0), box(.1, .015, .015, '#2a160c', 0, -.12, .03)); for (let i = 0; i < 5; i++) g.add(box(.002, .66, .002, '#efe6cf', -.014 + i * .007, .21, .034)); return g; };
  function truck(c, load, cnt = 6, lamb = 0) {
    const g = grp(), p = mat(c, 'g'), dk = '#1c1b1b', gl = mat('#22333c', 'g'), ch = mat('#c6c8ca', 's'); g.add(box(3.7, .14, 1.3, dk, 0, .5, 0), box(1.2, .62, 1.5, p, 1.25, .86, 0), box(.95, .58, 1.4, p, 1.12, 1.44, 0), rot(box(.03, .5, 1.24, gl, 1.63, 1.42, 0), 0, 0, .14), box(.66, .36, 1.42, gl, 1.14, 1.5, 0), box(1.0, .07, 1.44, p, 1.1, 1.75, 0), box(.1, .16, 1.46, ch, 1.87, .58, 0), box(.03, .2, .8, dk, 1.86, .85, 0), box(2.45, .08, 1.5, '#7a5230', -.62, .68, 0));
    [-.56, .56].forEach(z => g.add(scl(sph(.1, glow('#fff0c0', .5, 2.4), 1.85, .88, z), .4, 1, 1), box(.03, .1, .16, glow('#c22218', .4, 1.5), -1.86, .74, z))); [-.74, .74].forEach(z => g.add(box(2.45, .34, .05, p, -.62, .9, z), box(2.3, .05, .07, '#e9c25a', -.62, 1.02, z))); g.add(box(.05, .34, 1.5, p, -1.84, .9, 0)); [-1.15, 1.15].forEach(x => [-.68, .68].forEach(z => g.add(rot(cyl(.33, .33, .22, dk, x, .33, z, 20), 1.5708, 0, 0), rot(cyl(.17, .17, .235, ch, x, .33, z, 14), 1.5708, 0, 0))));
    for (let i = 0; i < lamb; i++) { const b = lambM(1, 1); b.position.set(-.2 - i * 1.15, .73, 0); b.scale.setScalar(.92); g.add(b); }
    if (load) for (let i = 0; i < cnt; i++) { const b = goodsM([1, 0, 4, 3, 5, 6][i]); b.position.set(-1.45 + (i % 3) * .68, .72, -.34 + (i / 3 | 0) * .66); b.scale.setScalar(1.1); g.add(b); } return bake(g);
  }
  // خروف مشوي: q لون النضج، tray = على صينية رز
  function lambM(q, tray) {
    const g = grp(), c = [['#d99a8c', '#c98072', '#e8c0b0'], ['#7a3a16', '#a85a22', '#c98338'], ['#0f0c0a', '#1d1511', '#3a261a']][q], b = grp(), o = (r, x, y, z, a, d, e, i) => { const m = orb(r, .1, 1.3, c, x, y, z, i, 'g'); m.scale.set(a, d, e); b.add(m); return m; };
    o(.24, 0, 0, 0, 1.9, .85, .85, 1); o(.18, .38, .03, 0, 1.2, .9, .9, 2); o(.09, .64, .06, 0, 1.5, .8, .8, 3); [[-.36, 1], [-.36, -1], [.34, 1], [.34, -1]].forEach(([x, z], i) => { const m = o(.09, x, -.1, z * .16, 1, 2, 1, 4 + i); m.rotation.z = i < 2 ? .7 : -.5; const h = cyl(.022, .026, .2, '#e9dcc4', x + (i < 2 ? .16 : -.12), -.28, z * .16, 7); h.rotation.z = i < 2 ? .7 : -.5; b.add(h); });
    if (tray) { const r = slab(.5, .08, .08, 9, ['#e3c169', '#f3e3ae', '#d9a94a'], .04, 3); g.add(cyl(.62, .56, .04, mat('#c6c8ca', 's'), 0, .02, 0, 32), r); b.position.y = .3; for (let i = 0; i < 12; i++) { const a = i * .52; g.add(leaf(Math.cos(a) * .5, .1, Math.sin(a) * .5, 1.4)); } } g.add(b); return g;
  }
  const house = (add, x, w, D, name, c) => { add(box(w, 3.2, .3, M.stone, x, 1.6, D - .15), box(w + .2, .16, .5, M.wood, x, 3.25, D - .1), box(1.1, 2, .1, mat(c, 'g'), x, 1, D + .02), at(arch(1.3, 1.95, M.stone, .3), x, 0, D), at(sign(name, Math.min(w - .4, 2.6), .55, c), x, 2.95, D + .1)); [-1, 1].forEach(q => { const a = x + q * w * .33; add(box(.95, 1.05, .06, DWg(), a, 1.65, D + .02), box(.8, .9, .04, dyn1('#ffcf87'), a, 1.65, D + .05), box(.04, .9, .06, DWg(), a, 1.65, D + .06), box(.8, .04, .06, DWg(), a, 1.65, D + .06), box(1.05, .12, .3, M.wood, a, 1.06, D + .1)); for (let i = 0; i < 5; i++) add(orb(.09, .5, 2, ['#2c5a1c', '#5fa043', '#c7456a'], a - .4 + i * .2, 1.2, D + .14, i)); }); };
  function buildStreet(s, l) {
    const W = l.W, D = l.D, q = street(l), parts = [], part = f => { const g = dyn(grp()); f((...a) => g.add(...a)); bake(g); parts.push(g); }, H = 2.7;
    const front = (add, x0, x1, name, open) => { const w = x1 - x0, x = (x0 + x1) / 2; add(box(w, H, .3, M.stone, x, H / 2, D - 3.5), at(box(3.8, H, .3, M.stone, 0, 0, 0), x0 + .1, H / 2, D - 1.7, Math.PI / 2), at(box(3.8, H, .3, M.stone, 0, 0, 0), x1 - .1, H / 2, D - 1.7, Math.PI / 2)); const f = mesh(uvs(new T3.PlaneGeometry(w, 3.6), w, 3.6), M.kfloor, x, .005, D - 1.6); f.rotation.x = -Math.PI / 2; f.castShadow = false; add(f, at(sign(name, Math.min(3.2, w * .7), .62), x, H + .42, D - 3.3), box(.08, .5, .08, DWg(), x - 1, H + .1, D - 3.4), box(.08, .5, .08, DWg(), x + 1, H + .1, D - 3.4)); };
    const awn = (add, x0, x1, a, b) => { const n = Math.round((x1 - x0) / .4), w = (x1 - x0) / n; for (let i = 0; i < n; i++) add(rot(box(w, .02, 1.0, mat(i % 2 ? a : b, 'c'), x0 + (i + .5) * w, 2.25, D - 3), .42, 0, 0), box(w, .16, .02, mat(i % 2 ? a : b, 'c'), x0 + (i + .5) * w, 1.96, D - 2.53)); };
    // الملحمة
    part(add => {
      front(add, -8.2, -.4, s.sh[0] ? 'ملحمة الحارة' : 'محل للبيع'); if (!s.sh[0]) { for (let i = 0; i < 26; i++) add(box(7.4, .085, .05, mat(i % 2 ? '#8b9094' : '#777c80', 's'), -4.3, .05 + i * .092, D + .12)); add(at(sign('للبيع', 1.3, .5, '#8c2415'), -4.3, 1.45, D + .18)); return; }
      awn(add, -7.9, -.7, '#a32a1c', '#f1e6d0'); add(box(3.8, .92, .7, M.stone, -4.7, .46, D), box(3.9, .06, .8, mat('#e9e4da', 'g'), -4.7, .95, D), box(2.2, .03, .5, mat('#c6c8ca', 's'), -5.3, .99, D)); const r = rnd(7); for (let i = 0; i < 9; i++) { const m = orb(.11, .25, 1.6, ['#7a1f1c', '#a83a32', '#c9584c', '#ead0c0'], -6.2 + (i % 5) * .44, 1.05, D - .1 + (i / 5 | 0) * .24, i, 'g'); m.scale.set(1.2, .6, .9); add(m); }
      add(rot(cyl(.02, .02, 7, mat('#c6c8ca', 's'), -4.4, 2.05, D - 2.2, 8), 0, 0, 1.5708)); for (let i = 0; i < 6; i++) { const x = -7 + i * 1.05, m = orb(.2, .16, 1.5, ['#8e2a24', '#b8463c', '#e6c8b6', '#a83a32'], x, 1.42, D - 2.2, i, 'g'); m.scale.set(.75, 1.75, .55); add(m, cyl(.008, .008, .4, mat('#c6c8ca', 's'), x, 1.88, D - 2.2, 5)); }
      // ميزان
      add(box(.42, .1, .36, mat('#b3311f', 'g'), -3.4, 1.03, D), lathe('scp', [[0, .1], [.22, .11], [.26, .15], [.25, .16], [0, .13]], mat('#c6c8ca', 's'), -3.4, 1.1, D, 24), rot(cyl(.17, .17, .05, mat('#f4efe2', 'g'), -3.4, 1.42, D - .2, 26), 1.5708, 0, 0), rot(box(.012, .13, .012, '#b3311f', -3.4, 1.46, D - .165), 0, 0, -.5)); add(cyl(.34, .36, .75, '#7a5230', -1.7, .38, D - 1.6, 16), rot(box(.3, .12, .02, mat('#c6c8ca', 's'), -1.7, .84, D - 1.6), 0, .5, .4));
    });
    // دكان التاجر
    part(add => {
      const x0 = W + 1, x1 = W + 5.6; front(add, x0, x1, 'بضاعة أبو محمود'); awn(add, x0 + .3, x1 - .3, '#1f5f6b', '#f1e6d0'); add(box(4.2, .55, .7, M.wood, q.trade.x, .28, D - .05)); [0, 1, 2, 3, 4, 7].forEach((i, j) => { const g = goodsM(i); g.position.set(x0 + .65 + j * .66, .56, D - .02); add(g); }); for (let y = 0; y < 3; y++) { add(box(4, .05, .4, M.wood, q.trade.x, .9 + y * .5, D - 3.15)); for (let i = 0; i < 12; i++) add(cyl(.09, .09, .22, mat(['#b3311f', '#d9a441', '#2d5f8a', '#6f7d45'][(i + y) % 4], 'g'), x0 + .5 + i * .32, 1.04 + y * .5, D - 3.12, 12)); } add(scl(orb(.3, .1, 1.2, ['#a88c5e', '#c2a678'], x0 + .5, .25, D - 1.8, 3), 1, .9, .9), scl(orb(.3, .1, 1.2, ['#a88c5e', '#c2a678'], x0 + 1.1, .25, D - 1.9, 5), 1, .9, .9));
    });
    // الزريبة
    part(add => {
      const x0 = W + 6.6, x1 = W + 13, y0 = D - 4, w = x1 - x0, f = mesh(uvs(new T3.PlaneGeometry(w, 4.2), w, 4.2), mat('#a98a52'), (x0 + x1) / 2, .012, D - 1.9); f.rotation.x = -Math.PI / 2; f.castShadow = false; add(f); const rail = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 1.1); [.4, .72, 1.02].forEach(y => add(at(box(L, .07, .05, '#8a6238', 0, 0, 0), (ax + bx) / 2, y, (az + bz) / 2, bz === az ? 0 : Math.PI / 2))); for (let i = 0; i <= n; i++) add(box(.11, 1.2, .11, '#6d4a28', ax + (bx - ax) * i / n, .6, az + (bz - az) * i / n)); }; rail(x0, D + .1, x1, D + .1); rail(x0, y0, x1, y0); rail(x0, y0, x0, D + .1); rail(x1, y0, x1, D + .1);
      add(at(sign(s.sh[1] ? 'خرفان للبيع' : 'زريبة للبيع', 2.4, .55, s.sh[1] ? '#1d5560' : '#8c2415'), q.pen.x, 1.75, D + .1), box(.08, 1.5, .08, DWg(), q.pen.x - 1, 1, D + .06), box(.08, 1.5, .08, DWg(), q.pen.x + 1, 1, D + .06), box(1.6, .3, .5, M.wood, x0 + 1.3, .15, y0 + .7)); const r = rnd(3); for (let i = 0; i < 90; i++) { const h = box(.22, .012, .012, i % 2 ? '#d9b75c' : '#c39a3e', x0 + .6 + r() * 1.5, .3 + r() * .08, y0 + .5 + r() * .4); h.rotation.y = r() * 3; h.castShadow = false; add(h); } add(scl(cyl(.4, .4, .7, '#d1ab52', x1 - .9, .4, y0 + .8, 18), 1));
    });
    // المشوى
    part(add => {
      const x0 = W + 14, x = q.roast.x; add(box(5.5, 2.5, .3, M.stone, x, 1.25, D - 4), box(.3, 1.4, 4, M.stone, x0 + .15, .7, D - 2), box(.3, 1.4, 4, M.stone, W + 19.35, .7, D - 2), at(sign(s.sh[2] ? 'مشوى الخرفان' : 'مشوى للبيع', 2.6, .6, '#8c2415'), x, 2.2, D - 3.8)); const f = mesh(uvs(new T3.PlaneGeometry(5.3, 4), 5.3, 4), M.kfloor, x, .006, D - 2); f.rotation.x = -Math.PI / 2; f.castShadow = false; add(f);
      if (!s.sh[2]) return; [[2.7, .16, 0, -.68], [2.7, .16, 0, .32], [.16, 1, -1.35, -.18], [.16, 1, 1.35, -.18]].forEach(([a, b, c, d]) => add(box(a, .5, b, M.stone, x + c, .25, D + d - .2))); add(box(2.6, .1, .9, '#1a1412', x, .3, D - .38)); const r = rnd(9); for (let i = 0; i < 46; i++) { const o = i % 3 ? orb(.07, .3, 1.4, ['#0c0a09', '#3a3430'], x + r() * 2.3 - 1.15, .38, D - .38 + r() * .7 - .35, i % 5) : mesh(S(.05)(), glow('#ff4a12', 1.8), x + r() * 2.3 - 1.15, .4, D - .38 + r() * .7 - .35); o.castShadow = false; add(o); }
      [-1.55, 1.55].forEach(d => add(cyl(.035, .045, 1.35, mat('#5a5552', 's'), x + d, .68, D - .38, 10), rot(tor(.07, .018, mat('#5a5552', 's'), x + d, 1.36, D - .38, 3.2), 0, 0, 3.14))); add(box(1.5, .07, .6, M.wood, x + 1.3, .85, D - 2.6), box(.08, .85, .5, M.wood, x + .7, .42, D - 2.6), box(.08, .85, .5, M.wood, x + 1.9, .42, D - 2.6)); for (let i = 0; i < 9; i++) add(rot(cyl(.07, .08, .9, '#6d4a28', x - 1.9 + (i % 3) * .17, .1 + (i / 3 | 0) * .15, D - 2.8, 9), 1.5708, 0, 0));
    });
    // الطريق
    part(add => {
      const w = q.x1 - q.x0 + 20, x = (q.x0 + q.x1) / 2, f = mesh(new T3.PlaneGeometry(w, 5.2), M.road || (M.road = FX.ground(new T3.MeshLambertMaterial({ color: '#4a484a', map: M.street.map }), 1)), x, -.012, D + 10); f.rotation.x = -Math.PI / 2; f.castShadow = false; add(f, box(w, .12, .3, M.stone, x, .02, D + 12.7)); for (let i = q.x0 - 6; i < q.x1 + 6; i += 2.6) { const o = box(1.2, .008, .1, '#e8dfca', i, -.006, D + 10); o.castShadow = false; add(o); }
      const spot = (a, c) => { [[-2.3, 0, .1, 2.6], [2.3, 0, .1, 2.6], [0, -1.3, 4.7, .1], [0, 1.3, 4.7, .1]].forEach(([u, n, b, d]) => { const o = box(b, .01, d, c, a + u, 0, D + 9.2 + n); o.castShadow = false; add(o); }); }; spot(q.market.x, '#ffd257'); spot(7.9, '#7fd0c4'); if (s.sh[2]) { spot(q.roast.x, '#ff8a4a'); HOMES.forEach((_, i) => spot(homeX(l, i), '#f1ead8')); }
    });
    // سوق الجملة وبيوت الشمال
    part(add => {
      const m = q.market.x; add(box(7, 3.4, .3, M.stone, m, 1.7, D - 3.6), at(sign('سوق الجملة', 3.4, .8, '#1d5560'), m, 3, D - 3.3), box(.3, 2.6, 3.6, M.stone, m - 3.4, 1.3, D - 1.8), box(.3, 2.6, 3.6, M.stone, m + 3.4, 1.3, D - 1.8)); awn(add, m - 3.2, m + 3.2, '#c98a1f', '#f1e6d0'); for (let i = 0; i < 18; i++) { const g = goodsM([0, 1, 2, 3, 4, 5, 6, 7][i % 8]); g.position.set(m - 2.8 + (i % 6) * 1.1, .02 + (i / 6 | 0) * .34, D - .3 - (i / 6 | 0) * .75); g.scale.setScalar(1.5); add(g); if (i > 5) add(box(1.05, (i / 6 | 0) * .34, .7, M.wood, m - 2.8 + (i % 6) * 1.1, (i / 6 | 0) * .17, D - .3 - (i / 6 | 0) * .75)); }
      house(add, homeX(l, 0), 5, D, HOMES[0].n, '#2d5f8a'); [[-40, -33.5], [-26.5, -22.5], [-17.5, -11.4]].forEach(([a, b]) => add(box(b - a, 2.5, .3, M.stone, (a + b) / 2, 1.25, D - .2))); for (let x = -34; x < -10; x += 8) add(cyl(.05, .07, 3.1, mat('#2a2522', 's'), x, 1.55, D + 7.1, 10), at(lantern(0, .06), x, 3.1, D + 7.1));
    });
    // بيوت اليمين
    part(add => {
      house(add, homeX(l, 1), 5, D, HOMES[1].n, '#6f7d45'); house(add, homeX(l, 2), 7, D, HOMES[2].n, '#8e1f3a'); [[13, 14], [19.5, 21.5], [26.5, 29.5], [36.5, 46]].forEach(([a, b]) => add(box(b - a, 2.5, .3, M.stone, W + (a + b) / 2, 1.25, D - .2))); for (let i = 0; i <= 16; i++) { const u = i / 16; add(sph(.055, glow(['#ffb347', '#ff7a4a', '#ffe08a', '#6fd0c0'][i % 4], .5, 2.4), W + 29.6 + 6.8 * u, 3.5 - Math.sin(u * 9.42) ** 2 * .3, D + .3)); } for (let x = 19; x < 40; x += 8) add(cyl(.05, .07, 3.1, mat('#2a2522', 's'), W + x, 1.55, D + 7.1, 10), at(lantern(0, .06), W + x, 3.1, D + 7.1));
    });
    // رصيف، أعمدة، زينة، وجدران البيوت
    part(add => {
      add(box(q.x1 - q.x0 + 20, .1, .3, M.stone, (q.x0 + q.x1) / 2, .02, D + 7.1)); for (let x = -9; x < W + 13; x += 6) { add(cyl(.05, .07, 3.1, mat('#2a2522', 's'), x, 1.55, D + 7.1, 10), at(lantern(0, .06), x, 3.1, D + 7.1)); }
      [[-11.4, -8.4], [W + 5.7, W + 6.4]].forEach(([a, b]) => add(box(b - a, 2.5, .3, M.stone, (a + b) / 2, 1.25, D - .2))); for (let k = 0; k < 2; k++) { const a = [-3, W - 2][k], b = [3, W + 4][k]; for (let i = 0; i <= 14; i++) { const u = i / 14; add(sph(.045, glow(['#ffb347', '#ff7a4a', '#ffe08a', '#6fd0c0'][i % 4], .5, 2.4), a + (b - a) * u, 3.05 - Math.sin(u * Math.PI) * .5, D + .3 + 6.8 * u)); } }
      add(at(sign('مطعم الحارة', 2.3, .6, '#8c2415'), 7.9, 2.86, D + .2)); [6.45, 9.4].forEach(x => { if (!s.dc[2]) add(cyl(.2, .15, .3, '#a5593a', x, .15, D + .8, 18)); });
    });
    parts.forEach(g => world.add(g)); fixed = [...lamps.slice(0, -2), lamps[lamps.length - 1], lamps[lamps.length - 2]].slice(0, pts.length); lamps.splice(0, lamps.length, ...lamps.filter(q => !fixed.includes(q))); lamps.push([-4.4, 2.1, D + .2, 1.5], [q.trade.x, 2.1, D + .1, 1.4], [q.pen.x, 2.3, D + .8, 1.3], [3, 2.6, D + 6.4, 1.2], [15, 2.6, D + 6.4, 1.2], [q.roast.x, 1.3, D + .4, 1.7], [q.market.x, 2.4, D + .6, 1.5], ...HOMES.map((_, i) => [homeX(l, i), 2.4, D + 1, 1.4]), [-13, 2.6, D + 7.4, 1], [l.W + 27, 2.6, D + 7.4, 1]);
    for (const q of lamps) { const o = new T3.Mesh(poolG, poolM); o.position.set(q[0], .03, q[2] + (q[1] > 2.5 ? 0 : .8)); o.scale.setScalar(5 + q[3] * 1.6); world.add(o); }
  }
  // سيارة البضاعة، الخرفان، الناس بالشارع
  const flock = [], trays = [], crewM = []; let own, ownK = '', spit, spitK = -1, car, carK = '', carX = 60, trader, oudMan, walkers = [];
  function syncStreet(s, dt, t, l, me) {
    const q = street(l), o = s.or, want = o ? (o[0] === 0 ? 0 : o[0] === 1 ? 1 : 2) : 0, k = '_' + (want === 1); if (k !== carK) { carK = k; if (car) drop(car); car = truck('#c9d3cf', want === 1); scene.add(car); }
    const far = l.W + 24, tx = want === 1 || want === 3 ? q.truck.x : want === 2 ? -22 : far; if (want === 0 && carX < -15) carX = far; const d = tx - carX, sp = Math.min(9, 1 + Math.abs(d) * 1.6) * dt; carX = Math.abs(d) < sp ? tx : carX + Math.sign(d) * sp; car.position.set(carX, Math.abs(d) > .1 ? Math.sin(t * 30) * .008 : 0, q.truck.z); car.rotation.y = Math.PI; car.visible = Math.abs(carX - look.x) < 22 && !(want === 0 && Math.abs(d) < .1);
    const n = Math.min(6, s.st[8]); while (flock.length < n) { const o = sheep(); o.position.set(q.pen.x + Math.random() * 3 - 1.5, 0, l.D - 2); scene.add(o); flock.push({ o, w: 0 }); } while (flock.length > n) scene.remove(flock.pop().o);
    for (const f of flock) { f.w -= dt; if (f.w < 0) { f.w = 2 + Math.random() * 5; f.x = l.W + 7.3 + Math.random() * 5; f.z = l.D - 3.3 + Math.random() * 2.7; } const x = f.x - f.o.position.x, z = f.z - f.o.position.z, e = Math.hypot(x, z); if (e > .1 && e < 9) { f.o.position.x += x / e * dt * .55; f.o.position.z += z / e * dt * .55; f.o.position.y = Math.abs(Math.sin(t * 8 + f.x)) * .02; turn(f.o, Math.atan2(x, z), dt * .4); } else if (e >= 9) f.o.position.set(f.x, 0, f.z); }
    // سيارتنا
    if (s.u[2]) {
      const T = s.tr, n = T.g.reduce((a, b) => a + b, 0), kk = s.u[2] + '_' + Math.min(6, n) + '_' + T.l; if (kk !== ownK) { ownK = kk; const p = own && own.position.clone(), r = own ? own.rotation.y : T.r - Math.PI / 2; if (own) drop(own); own = truck(['', '#1f6f7c', '#b3311f'][s.u[2]], n > 0, Math.min(6, n), T.l); if (p) own.position.copy(p); else own.position.set(T.x, 0, T.z); own.rotation.y = r; scene.add(own); }
      const d = T.d && ppl[T.d], p = own.position; if (d) { p.x = d.o.position.x; p.z = d.o.position.z; turn(own, d.r - Math.PI / 2, dt); p.y = d.mv ? Math.sin(t * 34) * .01 : 0; if (d.mv && Math.random() < dt * 6) puff(p.x - Math.sin(d.r) * 2, .35, p.z - Math.cos(d.r) * 2, '#b8aa98', .5, .4, .8); } else { p.set(T.x, 0, T.z); turn(own, T.r - Math.PI / 2, dt); } own.visible = Math.abs(p.x - look.x) < 22;
    } else if (own) { drop(own); own = null; ownK = ''; }
    // السيخ
    const rk = s.ro ? s.ro[2] > 14 ? 2 : s.ro[0] < ROAST_T * .45 ? 0 : s.ro[2] > 8 ? 2 : 1 : -1; if (rk !== spitK) { spitK = rk; if (spit) drop(spit); spit = null; if (rk >= 0) { const b = lambM(rk); b.position.y = -.02; spit = bake(grp(b, rot(cyl(.022, .022, 3.4, mat('#8b8784', 's'), 0, 0, 0, 8), 0, 0, 1.5708), box(.03, .26, .03, DWg(), 1.72, .12, 0))); scene.add(spit); } }
    if (spit) { spit.position.set(q.roast.x, 1.3, l.D - .38); const a = s.u[4] ? t * .9 : s.ro[3] * Math.PI; spit.rotation.x = s.u[4] ? a : spit.rotation.x + (a - spit.rotation.x) * Math.min(1, dt * 4); if (Math.abs(q.roast.x - look.x) < 12) { if (Math.random() < dt * 10) puff(q.roast.x + Math.random() * 2 - 1, .5, l.D - .38, Math.random() < .6 ? '#ff7a1c' : '#ffc04a', .35, .7, .5); if (Math.random() < dt * (s.ro[1] > 16 ? 6 : 1.5)) puff(q.roast.x + Math.random() - .5, 1.6, l.D - .4, s.ro[1] > 16 ? '#1d1714' : '#efe6da', .7, 1, 1.6); } }
    const tn = s.sh[2] ? Math.min(4, Math.ceil(s.rp / 10)) : 0; while (trays.length < tn) { const o = bake(lambM(1, 1)); o.scale.setScalar(.62); scene.add(o); trays.push(o); } while (trays.length > tn) drop(trays.pop()); trays.forEach((o, i) => o.position.set(q.roast.x + .95 + (i % 2) * .75, .89, l.D - 2.75 + (i >> 1) * .34));
    // الموظفين
    for (let i = 0; i < SN; i++) {
      const e = s.E[i]; let g = crewM[i]; if (!e) { if (g) { drop(g.o); crewM[i] = null; } continue; } if (!g) { g = crewM[i] = { o: person(CREW[i]), h: { p: null } }; g.h.p = g.o; g.o.position.set(e.x, 0, e.z); scene.add(g.o); }
      const p = g.o.position, f = Math.min(1, dt * 9), hd = (s.H['e' + i] || [])[0]; if (Math.hypot(e.x - p.x, e.z - p.z) > 4) p.set(e.x, 0, e.z); p.x += (e.x - p.x) * f; p.z += (e.z - p.z) * f; turn(g.o, e.r, dt); npc(g.o, t, !!e.mv, hd ? 'carry' : e.wk ? 'work' : 0, false, dt, 2); setFood(g.h, hd || null); if (g.h.o) g.h.o.position.set(0, 1.04 - (hd[0] === 8 ? .3 : 0), .42);
    }
    if (!trader) { trader = person(2); scene.add(trader); } trader.position.set(q.trade.x, 0, l.D - .95); npc(trader, t, false, 0, false, dt);
    if (s.dc[6] > 2) { if (!oudMan) { oudMan = person(5); const u = oudM(); u.position.set(.05, .82, .3); u.rotation.set(-.15, 0, -1.05); u.traverse(m => m.castShadow = false); oudMan.add(bake(u)); scene.add(oudMan); } { const mp = posOf(s, 'm0'); oudMan.position.set(mp[0] - 1, -.2, mp[1] - .52); }; npc(oudMan, t, false, 'oud', true, dt); }
    if (walkers.length < (lite ? 2 : 3)) { const g = person(GUESTS[walkers.length * 3 + 1]); g.position.set(-10 + walkers.length * 9, 0, l.D + 5.7 + walkers.length * .3); g.userData.dir = walkers.length % 2 ? -1 : 1; scene.add(g); walkers.push(g); } for (const g of walkers) { const u = g.userData; g.position.x += u.dir * dt * 1.25; g.position.z = l.D + 5.9; if (g.position.x > l.W + 16) u.dir = -1; if (g.position.x < -14) u.dir = 1; turn(g, u.dir * Math.PI / 2, dt); npc(g, t, true, 0, false, dt, 1); }
    // زباين المحلات
    const seen = {}, c = [0, 0, 0]; for (const v of s.V) {
      const id = 'v' + v.id; seen[id] = 1; const p = q[VAT[v.k]], i = v.p < 2 ? c[v.k]++ : 0, ex = [-12.5, l.W + 15, l.W + 25][v.k]; let g = gst[id]; if (!g) { g = gst[id] = { o: guest(v.lk) }; g.o.position.set(v.p ? p.x + i : ex, 0, l.D + (v.p ? 1.05 : 3.9)); scene.add(g.o); }
      const out = v.p > 1, gx = out ? ex : p.x + (v.k ? -1 : -.6) + i * 1.1, gz = out ? l.D + 3.9 : l.D + 1.05, a = g.o.position, lane = Math.abs(gx - a.x) > .5; let x = gx - a.x, z = (lane ? l.D + 3 : gz) - a.z; if (lane && Math.abs(z) > .3 && out) x *= .2; const e = Math.hypot(x, z), mv = e > .06; if (mv) { const w = Math.min(e, dt * 2.6); a.x += x / e * w; a.z += z / e * w; turn(g.o, Math.atan2(x, z), dt); } else turn(g.o, Math.PI, dt); npc(g.o, t, mv, 0, false, dt, 1.8);
    } return seen;
  }

  // ---- جزيئات ----
  let puffTex; const puff = FX.puff;

  // ---- تهيئة ----
  let glc;
  function init(gl, overlay) {
    glc = gl; ov = overlay; cx = ov.getContext('2d'); ov.classList.toggle('vg', FX.st.tier < 2);
    gl.addEventListener('webglcontextlost', e => { e.preventDefault(); View.onlost && View.onlost(); }); R = new T3.WebGLRenderer({ canvas: gl, antialias: true, powerPreference: 'high-performance' }); FX.init(R); R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = .96; R.shadowMap.enabled = true; R.shadowMap.type = lite ? T3.PCFShadowMap : T3.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
    const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return new T3.CanvasTexture(c); };
    puffTex = cv(64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    blobM = new T3.MeshBasicMaterial({ map: puffTex, color: '#000000', transparent: true, opacity: .75, depthWrite: false });
    poolM = new T3.MeshBasicMaterial({ map: puffTex, color: '#ff9c46', transparent: true, opacity: 0, depthWrite: false, blending: T3.AdditiveBlending, fog: false });
    // ظل على شكل إنسان، ممدود بعكس الشمس (الجوال ما بيرسم ظل حقيقي للناس عشان السرعة)
    shadeM = new T3.MeshBasicMaterial({ color: '#120a06', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, stencilWrite: true, stencilFunc: T3.EqualStencilFunc, stencilRef: 0, stencilZPass: T3.IncrementStencilOp });
    shadeM.onBeforeCompile = q => { q.uniforms.shU = shU; q.uniforms.shO = shO; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 shU; varying float shH;').replace('#include <project_vertex>', 'vec4 shW = modelMatrix * vec4(transformed, 1.); shH = max(0., shW.y); shW.xz -= shU * shH; shW.y = .028; vec4 mvPosition = viewMatrix * shW; gl_Position = projectionMatrix * mvPosition;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float shO; varying float shH;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a = shO * (1. - .5 * clamp(shH / 1.8, 0., 1.));'); };
    aoM = new T3.MeshBasicMaterial({ map: puffTex, color: '#1a0d05', transparent: true, opacity: .8, depthWrite: false }); dropM = new Std({ color: '#cfeaf2', emissive: '#4f8fa0', emissiveIntensity: .4, roughness: .1 });
    // انعكاسات: سما وأرض وشبابيك
    const eq = cv(256, 128, g => { const r = g.createLinearGradient(0, 0, 0, 128); [[0, '#dfe9f5'], [.45, '#f3dfc2'], [.52, '#a5825c'], [1, '#3a2a1d']].forEach(([a, c]) => r.addColorStop(a, c)); g.fillStyle = r; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffffff'; [20, 95, 170, 225].forEach(x => g.fillRect(x, 18, 16, 26)); g.fillStyle = '#2d2119'; [60, 140, 200].forEach(x => g.fillRect(x, 40, 22, 30)); }); eq.mapping = T3.EquirectangularReflectionMapping; eq.encoding = T3.sRGBEncoding;
    const pm = new T3.PMREMGenerator(R); init.env = pm.fromEquirectangular(eq).texture; pm.dispose();
  }
  function start() {
    // أيقونات الأكل: لقطة من نفس مجسمات اللعبة
    const is = new T3.Scene(), ic = new T3.PerspectiveCamera(24, 1, .1, 20), d1 = new T3.DirectionalLight('#fff2dc', 1.5); is.environment = init.env; is.add(d1, new T3.HemisphereLight('#ffffff', '#a08060', .25)); d1.position.set(2, 4, 2); ic.position.set(0, 1.25, 1.12); ic.lookAt(0, .07, 0); R.setPixelRatio(1); R.setSize(192, 192, false); R.setClearColor(0, 0);
    DISH.forEach((_, d) => { const f = food(d, 1); if (d === 2) f.scale.multiplyScalar(1.25); is.add(f); if (d === 8) { f.scale.setScalar(.46); f.position.y = -.02; } R.render(is, ic); const k = document.createElement('canvas'); k.width = k.height = 192; k.getContext('2d').drawImage(glc, 0, 0); icons.push(k); is.remove(f); });
    GOODS.forEach((_, i) => { const f = i !== 8 ? bake(goodsM(i)) : goodsM(i); if (i === 8) f.children[0].scale.setScalar(.42); is.add(f); R.render(is, ic); const k = document.createElement('canvas'); k.width = k.height = 128; k.getContext('2d').drawImage(glc, 0, 0, 128, 128); goodsIc.push(k); is.remove(f); });
    { const f = bake(lambM(1, 1)); f.scale.setScalar(.42); is.add(f); R.render(is, ic); const k = document.createElement('canvas'); k.width = k.height = 128; k.getContext('2d').drawImage(glc, 0, 0, 128, 128); goodsIc.push(k); is.remove(f); }
    snap = { is, ic };
    scene = new T3.Scene(); scene.environment = init.env; scene.background = new T3.Color(DAY.b); scene.fog = new T3.Fog(DAY.b, 26, 48);
    hemi = new T3.HemisphereLight('#fff', '#888', .6); sun = new T3.DirectionalLight('#fff', 2.4); scene.add(hemi, sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(lite ? 1536 : 2048, lite ? 1536 : 2048); { const c = sun.shadow.camera, e = lite ? 18 : 14; c.left = -e; c.right = e; c.top = e; c.bottom = -e; } sun.shadow.camera.far = 50; sun.shadow.bias = -.0005; sun.shadow.normalBias = .025; sun.shadow.radius = 3;
    for (let i = 0; i < (lite ? 3 : 5); i++) { const p = new T3.PointLight('#ffb468', 0, lite ? 14 : 11, 1.5); pts.push(p); scene.add(p); }
    scene.add(FX.smoke()); cam = new T3.PerspectiveCamera(32, 1, 2, 52); resize(); Screen.on(resize); ready = true;
  }
  // ---- ترتيب المكان: مربعات خضرا وحمرا، والغرض اللي عم ينتقل ----
  let pl = null, cells, cellK = '', foot, ghost, ghostK = ''; const GREEN = new T3.Color('#35c24a'), RED = new T3.Color('#e0301e');
  function placing(s) {
    if (!pl) { if (ghost) { drop(ghost); ghost = null; ghostK = ''; } if (cells) cells.visible = foot.visible = false; cellK = ''; return; }
    if (!cells) { cells = new T3.InstancedMesh(poolG, new T3.MeshBasicMaterial({ transparent: true, opacity: .42, depthWrite: false, fog: false, toneMapped: false }), 7000); cells.frustumCulled = false; foot = new T3.Mesh(poolG, new T3.MeshBasicMaterial({ transparent: true, opacity: .75, depthWrite: false, fog: false, toneMapped: false })); foot.renderOrder = 3; cells.renderOrder = 2; scene.add(cells, foot); }
    const id = pl.id; cells.visible = foot.visible = !!id; for (const k in itemG) { const p = k === id && !pl.pend ? [pl.x, pl.z] : posOf(pl.st, k); itemG[k].position.set(p[0], k === id && !pl.pend && pl.drag ? .12 : 0, p[1]); }
    if (!id) { cellK = ''; return; }
    if (pl.pend && ghostK !== id) { if (ghost) drop(ghost); ghost = grp(alone(() => itemMesh(pl.st, id))); bake(ghost); scene.add(ghost); ghostK = id; } if (ghost && !pl.pend) { drop(ghost); ghost = null; ghostK = ''; } if (ghost) ghost.position.set(pl.x, .06, pl.z);
    const [a, b] = sizeOf(id); foot.position.set(pl.x, .05, pl.z); foot.scale.set(a * 2, 1, b * 2); foot.material.color.copy(pl.err ? RED : GREEN);
    const ck = id + JSON.stringify([pl.st.ps, pl.st.sk]); if (ck === cellK) return; cellK = ck; const bl = blocks(pl.st, id), G = .4, m = new T3.Matrix4().makeScale(G * .9, 1, G * .9); let n = 0;
    for (const q of zonesOf(pl.st, id)) for (let x = q[0] + G / 2; x < q[2]; x += G) for (let z = q[1] + G / 2; z < q[3]; z += G) { if (n >= 7000) break; const r = [x - G / 2, z - G / 2, x + G / 2, z + G / 2]; m.setPosition(x, .035, z); cells.setMatrixAt(n, m); cells.setColorAt(n, bl.some(b => hits(r, b)) ? RED : GREEN); n++; }
    cells.count = n; cells.instanceMatrix.needsUpdate = true; cells.instanceColor.needsUpdate = true;
  }
  // نقطة على الشاشة => مكانها على الأرض
  const ray = new T3.Vector3(); function ground(px, py) { ray.set(px / vw * 2 - 1, 1 - py / vh * 2, .5).unproject(cam).sub(cam.position); const k = -cam.position.y / ray.y; return [cam.position.x + ray.x * k, cam.position.z + ray.z * k]; }
  // ---- صور قائمة الشراء ----
  let snap; const pics = {};
  function room(L) { const g = grp(), l = layout(L), W = l.W, D = l.D, f = mesh(uvs(new T3.PlaneGeometry(W, D), W, D), M['tile' + (L - 1) % 4]); f.rotation.x = -Math.PI / 2; g.add(f, box(W, 1.6, .3, M.stone, 0, .8, -D / 2), box(.3, 1.6, D, M.stone, -W / 2, .8, 0)); for (let i = 0; i < TABLE_MAX[L - 1]; i++) { const p = basePos({ L }, 't' + i); g.add(at(cyl(.75, .3, .7, '#7a4a28', 0, .35, 0, 18), p[0] - W / 2, 0, p[1] - D / 2)); [-1, 1].forEach(q => g.add(box(.45, .75, .45, '#8e1f2a', p[0] - W / 2 + q * 1.15, .37, p[1] - D / 2))); } return g; }
  function model(kind, i, lv) {
    const S = { L: 1, T: 1, S: Array(ST.length).fill(lv), dc: Array(7).fill(lv), ps: {} }, st = mat('#c6c8ca', 's'), dk = mat('#26292b', 'g'), lea = '#7a4424';
    if (kind === 'table') return itemMesh({ ...S, dc: Array(7).fill(0) }, 't0'); if (kind === 'eq') return itemMesh(S, 'k' + i); if (kind === 'expand') return room(Math.min(MAXL, lv + 1));
    if (kind === 'floor' || (kind === 'decor' && i === 0)) { const p = mesh(uvs(new T3.PlaneGeometry(2.4, 2.4), 2.4, 2.4), M['tile' + lv] || M.tile0); p.rotation.x = -Math.PI / 2; return grp(p, box(2.5, .1, 2.5, '#8a6238', 0, -.055, 0)); }
    if (kind === 'staff') { const g = person(CREW[i]); (g.userData.sd || []).forEach(o => o.visible = false); for (let n = 0; n < 12; n++) pose(g, n * .1, false, 0, false, .2); return g; }
    if (kind === 'decor') {
      if (i === 1) { const g = grp(); range(lv, n => g.add(at(lantern(lv > 2, .25), (n - (lv - 1) / 2) * (lv > 2 ? .55 : .42), 0, (n % 2) * .1))); return g; }
      if (i === 2) { const g = grp(plant(lv > 1)); if (lv > 2) for (let n = 0, r = rnd(5); n < 90; n++) { const o = orb(.05, .6, 2, r() < .55 ? ['#8e1f56', '#c23a7c', '#e070a4'] : ['#28501c', '#41742c', '#6b9a48'], r() * 1.5 - .75, 1.75 - r() * r() * .9, -.45 + r() * .15, r() * 9 | 0); o.scale.set(2, 1.4, 1.4); g.add(o); } return g; }
      if (i === 3) return lv > 1 ? itemMesh(S, 't0') : itemMesh(S, 'r0');
      if (i === 4) { const g = grp(box(2.4, 2, .2, M.stone, 0, 1, -.1)); for (let x = -1.05; x < 1.2; x += .3) g.add(box(.285, .285, .025, mat(Math.round(x / .3) % 2 ? '#1f5a66' : '#d9c9a4', 'g'), x, 1.75, .015), rot(box(.13, .13, .012, mat(Math.round(x / .3) % 2 ? '#d9c9a4' : '#a34230', 'g'), x, 1.75, .03), 0, 0, .785)); if (lv > 1) { g.add(box(.9, 1.1, .05, DWg(), 0, .85, .02), box(.76, .96, .06, BR(), 0, .85, .025), box(.66, .86, .07, '#1d4f5a', 0, .85, .03)); for (let n = 0; n < 12; n++) { const a = n * .5236; g.add(rot(box(.06, .2, .012, mat('#cfa345', 's'), Math.cos(a) * .2, .85 + Math.sin(a) * .2, .07), 0, 0, a - 1.5708)); } } else g.add(at(arch(1.3, .5, M.stone, .22), 0, 0, .1)); return g; }
      return itemMesh(S, i === 5 ? 'f0' : 'm0');
    }
    if (i === 0) { const g = grp(); [-.17, .17].forEach(x => g.add(scl(cyl(.12, .1, .42, lea, x, .33, -.08, 18), 1, 1, 1.1), scl(sph(.13, lea, x, .11, .1), .95, .8, 1.9), box(.24, .05, .52, dk, x, .02, .07), tor(.12, .018, '#e9c25a', x, .53, -.08))); return g; }
    if (i === 1) return grp(cyl(.55, .5, .03, st, 0, .02, 0, 36), tor(.54, .02, st, 0, .045, 0), scl(at(food(0, 1), -.24, .05, 0), .8), scl(at(food(1, 1), .24, .05, .02), .8));
    if (i === 2) return truck('#1f6f78', 1, 6);
    if (i === 3) return lv > 1 ? grp(rot(box(.34, .1, .6, mat('#1d5560', 'g'), 0, .1, 0), .25, 0, 0), rot(box(.26, .012, .2, glow('#bfeaf5', .7, 1.2), 0, .2, -.14), .25, 0, 0), ...range(9, n => rot(box(.06, .02, .05, '#f0e8d8', -.08 + n % 3 * .08, .14 - (n / 3 | 0) * .02, .04 + (n / 3 | 0) * .08), .25, 0, 0)), rot(box(.22, .012, .3, '#d2a02c', 0, .02, .42), .1, 0, 0)) : grp(rot(box(.8, .55, .06, dk, 0, .45, 0), -.2, 0, 0), rot(box(.7, .45, .012, glow('#8fe0b0', .7, 1.4), 0, .455, .035), -.2, 0, 0), cyl(.05, .07, .22, dk, 0, .1, -.05, 14), box(.4, .04, .3, dk, 0, .02, 0));
    return grp(box(.5, .35, .4, dk, 0, .2, 0), rot(cyl(.17, .17, .5, st, 0, .42, 0, 22), 0, 0, 1.5708), rot(cyl(.04, .04, .5, st, .45, .42, 0, 12), 0, 0, 1.5708), rot(tor(.15, .03, '#d2a02c', .62, .42, 0), 0, 1.5708, 0));
  }
  function pic(kind, i, lv = 1) {
    const k = kind + i + '_' + lv; if (pics[k]) return pics[k]; const { is, ic } = snap, g = alone(() => model(kind, i, lv)); is.add(g); g.updateMatrixWorld(true);
    const bx = new T3.Box3(), c = new T3.Vector3(0, 1.35, 0); let r = .55; if (kind !== 'staff') { bx.setFromObject(g); bx.getCenter(c); r = bx.getSize(new T3.Vector3()).length() / 2 * .92; } const d = r / Math.sin(ic.fov * Math.PI / 360), wall = kind === 'decor' && (i === 4 || i === 1);
    ic.position.copy(c).addScaledVector(new T3.Vector3(kind === 'staff' ? .25 : .5, kind === 'staff' ? .12 : wall ? .15 : .75, 1).normalize(), d); ic.far = d * 3 + 10; ic.updateProjectionMatrix(); ic.lookAt(c); const auto = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false;
    const cc = R.getClearColor(new T3.Color()).clone(), ca = R.getClearAlpha(); R.setClearColor(0, 0); R.setPixelRatio(1); R.setSize(192, 192, false); R.render(is, ic); const cv = document.createElement('canvas'); cv.width = cv.height = 192; cv.getContext('2d').drawImage(glc, 0, 0); is.remove(g); R.setClearColor(cc, ca); resize(); R.shadowMap.needsUpdate = auto; return pics[k] = cv.toDataURL();
  }
  let camK = 1, fno = 0, ready = false, zoomK = 1;
  let vw, vh, dpr, odpr, slow = 0;
  // الوضوح ما بينزل عن حد معيّن أبداً. إذا الجوال تعب، بنخفف المؤثرات أول، وإذا ما فرق التخفيف بيرجع كل إشي
  const TOP = lite ? 1.75 : 2, LOW = lite ? 1.5 : 1.6, FULL = lite ? 1 : 3; let kept = 0, qmax = TOP, was = 0, hold = 0, odd = 0;
  const fresh = () => { slow = .016; was = 0; odd = 0; frame.q = 0; qmax = gfx === 1 || kept ? LOW : TOP; if (ov) ov.classList.toggle('vg', FX.st.tier < 2); if (cam) resize(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { fresh(); [250, 1000, 2500].forEach(ms => setTimeout(() => { if (cam && (vw !== Screen.w || vh !== Screen.h)) resize(); }, ms)); } }); addEventListener('pageshow', () => fresh());
  function adapt(dt, t) {
    if (dt > .12 && odd < 12) { odd++; return; } if (dt <= .12) odd = 0; slow = slow * .96 + dt * .04; if (t - (frame.q || (frame.q = t + 5)) < 2.5) return; frame.q = t; const lim = lite ? .026 : .03;
    const low = (gfx || FX.st.tier < 2) && qmax === LOW && (gfx || !sun.castShadow);
    if (slow < lim) { was = 0; return; } if (t < hold && slow < .042) return; if (!was) was = slow;
    if (low) { if (slow > was * .88 && slow < .037) { if (!gfx) { FX.st.tier = FULL; sun.castShadow = true; } kept = 0; fresh(); } was = 0; hold = t + 120; slow = .016; return; } // التخفيف ما فرق: الجوال نفسه محدد السرعة، فبنرجّع كل إشي
    slow = .016; frame.q = t + 1.2; if (!gfx && FX.st.tier > 1 && (FX.st.tier > 2 || qmax === LOW)) { FX.st.tier--; ov.classList.toggle('vg', FX.st.tier < 2); } else if (qmax > LOW) { qmax = LOW; kept = 1; resize(); } else if (!gfx) sun.castShadow = false;
  }
  // شكل اللعبة: 0 تلقائي، 1 خفيف، 3 سينمائي
  let gfx = 0; const setGfx = v => { gfx = v; FX.st.tier = v || FULL; hold = kept = 0; if (sun) sun.castShadow = true; fresh(); try { localStorage.setItem('hara-gfx2', v); } catch { } };
  try { gfx = +localStorage.getItem('hara-gfx2') || 0; FX.st.tier = gfx || FULL; } catch { FX.st.tier = FULL; }
  const hidden = () => { const l = []; for (const o of [cells, foot, ghost]) o && l.push(o); return l; };
  let flagged = 0; const rainy = s => s.d % 4 === 0 && s.ph === 1 && s.tm < DAY_LEN * .72 && s.tm > DAY_LEN * .12 ? 1 : 0;
  function cine(s, t, dt) {
    const l = layout(s.L), q = street(l), N = (x, z) => Math.abs(x - look.x) < 12 && Math.abs(z - look.z) < 10; FX.U.fxT.value = t % 3600;
    const fl = fires.filter(f => f[4] !== 4).map(f => [f[0] + .1, f[1] - .12, f[2], f[3] * 2, f[3] * 1.7]); for (const f of fires) if (f[4] === 4) { const c = (s.K[4] || []).length; [[-.12, -.34], [.16, -.05], [-.1, .3], [.24, .32]].forEach(([a, b], i) => fl.push([f[0] + a, f[1] + .01, f[2] + b, .5, (c ? .52 : .3) + (i % 2) * .08])); } if (s.sh[2] && s.ro) for (let i = 0; i < 4; i++) fl.push([q.roast.x - .85 + i * .56, .36, l.D - .38, .62, .7]); FX.flameTick(scene, fl.filter(f => N(f[0], f[2])), YAW);
    for (const f of fires) { if (Math.random() < dt * 7) puff(f[0] + (Math.random() - .5) * f[3] * 2, f[1] + .2, f[2] + (Math.random() - .5) * f[3], Math.random() < .6 ? '#ff7a1c' : '#ffb040', .035 + Math.random() * .03, 1.1 + Math.random(), .9); if (Math.random() < dt * 3) puff(f[0] + (f[4] === 4 ? 0 : -.2), f[1] + (f[4] === 4 ? .35 : 1.2), f[2], '#a9a199', .6, .75, 2.6); }
    (s.K || []).forEach((c, k) => { if (c.length && k !== 4 && k !== 1 && Math.random() < dt * 2.4) { const p = posOf(s, 'k' + k); puff(p[0], 1.2, p[1], '#efece6', .45, .6, 2); } });
    FX.smokeTick(dt, vh * dpr, lit); FX.rayTick(scene, l, lit, v3.copy(sun.position).sub(sun.target.position).normalize().clone());
    if (!flagged) { flagged = 1; const tx = cvTex(256, 160, (g, w, h) => { g.fillStyle = '#8e1f2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e0b354'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#e8c06a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '74px Lalezar, Tahoma, sans-serif'; g.fillText('الحارة', w / 2, h / 2 + 6); }); for (let i = 0; i < 2; i++) FX.flag(scene, 0, 2.6, i, tx); }
    FX.flagTick(dt, [[6.14, 2.62, l.D + .15], [9.64, 2.62, l.D + .15]], Object.values(ppl).map(p => p.o.position)); FX.rainTick(scene, look, rainy(s), l, dt, () => setTimeout(() => Sound.play('thunder'), 500));
  }
  function resize() { vw = Screen.w; vh = Screen.h; dpr = Math.min(qmax, devicePixelRatio || 1); R.setPixelRatio(dpr); R.setSize(vw, vh, false); odpr = Math.min(2, devicePixelRatio || 1); ov.width = vw * odpr; ov.height = vh * odpr; cam.aspect = vw / vh; cam.updateProjectionMatrix(); }

  // ---- كيانات متحركة ----
  const ppl = {}, gst = {}, slotM = {}, cm = [], v3 = new T3.Vector3(), look = new T3.Vector3(9, 0, 4), floats = []; let lastE = -1;
  const YAW = .32;
  const proj = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) * vw / 2, (1 - v3.y) * vh / 2]; };
  function setFood(holder, it) { const k = it ? it.join() : ''; if (holder.k === k) return; if (holder.o) holder.p.remove(holder.o); holder.k = k; holder.o = null; if (it) { holder.o = food(it[0], it[1]); holder.p.add(holder.o); } }
  function goTo(g, pts) { g.path = pts.slice(); }
  let vis = {};
  function syncGuests(s, dt, t) {
    const l = layout(s.L), seen = {}; let q = 0;
    for (const gr of s.G) {
      const tb = tablePos(s, gr.tb), qi = gr.p === 5 || gr.p === 4 ? q++ : 0;
      for (let i = 0; i < gr.n; i++) {
        const id = gr.id + '_' + i; seen[id] = 1; let g = gst[id]; const side = i ? 1 : -1, seat = [tb.x + side * .9, tb.z], dx = i * .5 - (gr.n - 1) * .25;
        if (!g) { const o = guest(gr.lk + i * 977); g = gst[id] = { o, p: -1, path: [] }; scene.add(o); const mid = gr.p >= 1 && gr.p <= 3; o.position.set(mid ? seat[0] : 7.9 + dx, 0, mid ? seat[1] : l.D + 3); }
        if (g.p !== gr.p) {
          const out = () => [...walkTo(s, [g.o.position.x, g.o.position.z], 7.9 + dx, l.D + 1.6), [7.9 + dx, l.D + 5]];
          const at0 = [g.o.position.x, g.o.position.z]; g.hold = i * .5; if (gr.p === 0) goTo(g, walkTo(s, at0, ...seat));
          if (gr.p === 4) goTo(g, walkTo(s, at0, 7.35 + dx * .7, l.reg.z - .2));
          if (gr.p === 6) goTo(g, out());
          if (gr.p === 7) goTo(g, out());
          g.p = gr.p;
        }
        if (gr.p === 5 && !g.path.length) { g.path = [[7.35 + dx * .7, l.reg.z - .2 - qi * .85]]; }
        const sit = gr.p >= 1 && gr.p <= 3 && Math.hypot(g.o.position.x - seat[0], g.o.position.z - seat[1]) < .12; let mv = false;
        if (gr.p >= 1 && gr.p <= 3 && !g.path.length && !sit) g.path = [seat];
        if (g.hold > 0) g.hold -= dt; else if (g.path.length) { const [x, z] = g.path[0], ax = x - g.o.position.x, az = z - g.o.position.z, d = Math.hypot(ax, az), sp = dt * (gr.p === 7 ? 3.8 : 2.9); if (d < sp + .02) { g.o.position.x = x; g.o.position.z = z; g.path.shift(); } else { g.o.position.x += ax / d * sp; g.o.position.z += az / d * sp; turn(g.o, Math.atan2(ax, az), dt); mv = true; } }
        if (sit) turn(g.o, side < 0 ? Math.PI / 2 : -Math.PI / 2, dt); else if (gr.p === 5 && !mv) turn(g.o, -Math.PI / 2, dt);
        const hk = gr.o[i] === 8; npc(g.o, t, mv, sit && gr.p === 3 ? hk ? 'smoke' : 'eat' : 0, sit, dt, gr.p === 7 ? 2.4 : 1.9); if (sit && hk && gr.p === 3 && Math.random() < dt * 1.6) puff(g.o.position.x - side * .3, 1.35, g.o.position.z + .1, '#e9eef0', .55, .35, 2.4);
      }
      // صحون على الطاولة
      for (let i = 0; i < 2; i++) { const h = slotM['t' + gr.tb + i] || (slotM['t' + gr.tb + i] = { p: scene }); h.used = 1; setFood(h, i < gr.n && (gr.sv >> i & 1) && gr.p <= 3 ? [gr.o[i], 1] : null); if (h.o) { h.o.position.set(tb.x + (i ? .33 : -.33), .757, tb.z); h.o.scale.setScalar(.72); if (gr.o[i] === 8) { h.o.position.set(tb.x + (i ? .62 : -.62), 0, tb.z + .62); h.o.scale.setScalar(1.25); } }; }
    }
    for (const id in gst) if (!seen[id] && !vis[id]) { drop(gst[id].o); delete gst[id]; }
    for (let i = 0; i < 28; i++) {
      if (!s.G.some(g => g.tb === i && g.p <= 3)) for (let j = 0; j < 2; j++) { const h = slotM['t' + i + j]; if (h) setFood(h, null); }
      const k = 'd' + i, on = s.dt >> i & 1; if (on && !cm[i]) { const p = tablePos(s, i); cm[i] = at(bake(grp(scl(plate(.2), 1), orb(.03, .5, 2, ['#6b4a20', '#9a6a30'], .03, .035, 0, 1), orb(.02, .5, 2, ['#3f7a2c', '#6ea245'], -.05, .03, .04, 2), at(scl(plate(.17), 1), -.02, .03, .02), orb(.025, .5, 2, ['#7a3a1a', '#b06a30'], -.03, .065, .03, 5), at(plate(.18), .3, 0, .1), orb(.03, .5, 2, ['#c79a55', '#8a5a2a'], .3, .035, .12, 6), rot(box(.13, .012, .11, '#e8dfcd', .24, .012, -.16), 0, .6, .06), orb(.05, .5, 2, ['#e8dfcd', '#cfc2a8'], -.3, .02, -.12, 7), rot(cyl(.028, .024, .09, mat('#b9cdd0', 'g'), .02, .03, -.24, 16), 1.5, 0, .5))), p.x - .06, .757, p.z); scene.add(cm[i]); } else if (!on && cm[i]) { scene.remove(cm[i]); cm[i] = null; }
    }
  }
  // الناس البعاد ما بينحسبوا، وعلى الجوال حركتهم كل إطارين
  const fru = new T3.Frustum(), frm = new T3.Matrix4(), bs = new T3.Sphere(new T3.Vector3(), 2.7), inView = p => { bs.center.set(p.x, .9, p.z); return fru.intersectsSphere(bs); };
  function npc(g, t, mv, act, sit, dt, sp) { const u = g.userData, p = g.position; if (u.ix === undefined) u.ix = Math.random() * 6 | 0; u.acc = (u.acc || 0) + dt; g.visible = Math.abs(p.x - look.x) < 12.5 && Math.abs(p.z - look.z) < 11 && inView(p); if (!g.visible || (lite && (fno + u.ix) % (sit ? 3 : 2))) return; pose(g, t, mv, act, sit, Math.min(.3, u.acc), sp); u.acc = 0; }
  function turn(o, a, dt) { let d = a - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * 12); }

  const wiping = (s, id) => Object.values(s.W).some(w => w[0] === id);
  const nearCook = (s, p) => s.K.some((c, k) => c.some(q => q[1] < DISH[q[0]].t + 1) && Math.hypot(posOf(s, 'k' + k)[0] - p.x, posOf(s, 'k' + k)[1] - p.z) < 1.5);
  function frame(s, players, me, dt, t, focus, guide) {
    const nk = JSON.stringify([s.L, s.T, s.D, s.S, s.dc, s.sh, s.wl, s.fl, s.u[3], !!pl, pl ? 0 : s.ps]); arr = !!pl; if (nk !== key) { key = nk; build(s); }
    placing(s);
    // تكيّف مع سرعة الجهاز
    adapt(dt, t);
    // لاعبين
    const seen = {};
    for (const p of players) {
      seen[p.id] = 1; let g = ppl[p.id]; if (g && g.k !== p.slot + ',' + p.look) { drop(g.o); g = null; }
      if (!g) { g = ppl[p.id] = { o: player(p.slot, p.look), k: p.slot + ',' + p.look, h: [] }; scene.add(g.o); g.o.position.set(p.x, 0, p.z); for (let i = 0; i < 3; i++) g.h.push({ p: g.o }); }
      const o = g.o; if (p.id === me) { o.position.x = p.x; o.position.z = p.z; } else { const f = Math.min(1, dt * 12); if (Math.hypot(p.x - o.position.x, p.z - o.position.z) > 4) o.position.set(p.x, 0, p.z); o.position.x += (p.x - o.position.x) * f; o.position.z += (p.z - o.position.z) * f; }
      turn(o, p.r, dt); const held = s.H[p.id] || []; g.r = p.r; g.mv = p.mv; o.visible = !(s.u[2] && s.tr.d === p.id); if (o.visible) pose(o, t, p.mv, held.length > 0 ? 'carry' : !p.mv && (nearCook(s, p) || wiping(s, p.id)) ? 'work' : 0, false, dt, 2 + s.u[0] * .3);
      g.h.forEach((h, i) => { setFood(h, held[i] || null); if (h.o) h.o.position.set(held.length > 1 ? (i - (held.length - 1) / 2) * .36 : 0, 1.04 + (i === 1 && held.length === 3 ? .13 : 0) - (held[i][0] === 8 ? .3 : 0), .42); });
      p.sx = o.position.x; p.sz = o.position.z;
    }
    for (const id in ppl) if (!seen[id]) { drop(ppl[id].o); delete ppl[id]; }
    vis = syncStreet(s, dt, t, layout(s.L), me); syncGuests(s, dt, t); swing(s, dt); stock(s);
    // أكل على الأجهزة والرف
    for (let k = 0; k < ST.length; k++) for (let i = 0; i < 3; i++) {
      const c = s.K[k][i], h = slotM['k' + k + i] || (slotM['k' + k + i] = { p: scene }), q = c && quality(c[0], c[1]); setFood(h, c ? [c[0], q === 4 ? 0 : q === 2 ? 1 : q] : null);
      if (h.o) { const [a, b] = slotPos[i], kp = pl && pl.id === 'k' + k && !pl.pend ? [pl.x, pl.z] : posOf(s, 'k' + k), x = kp[0] + (sideK(k) ? b + .1 : a), z = kp[1] + (k === 6 ? -b - .15 : sideK(k) ? -a : b + .1); h.o.position.set(x, [.95, .945, .95, .91, 1.06, .97, .91, .95, .935][k], z); h.o.scale.setScalar(k === 4 || k === 0 || k === 8 ? .72 : .8); if (k === 2 || k === 7) h.o.position.x += .34; if (k === 3) h.o.position.x += .2; h.x = x; h.z = z; if (Math.random() < dt * (q === 3 ? 7 : 2)) puff(x, 1.35, z, q === 3 ? '#1d1714' : '#fff6e6', q === 3 ? .7 : .38, 1, 1.3); }
    }
    for (let i = 0; i < 4; i++) { const h = slotM['c' + i] || (slotM['c' + i] = { p: scene }); setFood(h, s.C[i] || null); if (h.o) h.o.position.set(5.7, .935, 2.75 + i * .75); }
    if (spitMeat) spitMeat.rotation.y = t * .9;
    if (water) water.children.forEach((o, i) => { const f = (t * .7 + i / 40) % 1, a = i * 2.4; o.position.set(Math.cos(a) * f * .75, 1.18 + Math.sin(f * 3.3) * .4 - f * .85, Math.sin(a) * f * .75); });
    cine(s, t, dt);
    if (s.dc[6] > 1 && Math.random() < dt) puff(posOf(s, 'm0')[0] + 1.45, 1, posOf(s, 'm0')[1] + .4, '#e9eef0', .4, .3, 2);
    daylight(s, t, dt); fno++;
    // كاميرا
    const l = layout(s.L), tall = vh > vw, m = players.find(p => p.id === me) || { x: l.W / 2, z: l.D / 2 };
    const drv = s.u[2] && s.tr.d === me; camK += ((pl ? 1.25 : drv ? 1.3 : 1) - camK) * Math.min(1, dt * 2); const dist = (tall ? 14.2 : 11.3) * zoomK * camK, outd = m.z > l.D - .1, hw = tall ? 1.5 : 3.9; let tx = Math.max(Math.min(hw, l.W / 2), Math.min(Math.max(l.W - hw + 1, l.W / 2), m.x)), tz = Math.max(tall ? 3 : 2.5, Math.min(l.D - (tall ? 2 : 3), m.z)); if (outd) { tx = Math.max(-31, Math.min(l.W + 34, m.x + (drv && m.mv ? Math.sin(m.r) * 3 : 0))); tz = m.z < l.D + 4 ? Math.min(l.D + 2.5, m.z - .8) : m.z - 1.6; } else if (m.x < 0 || m.x > l.W) { tx = m.x; tz = l.D - .6; } v3.set(tx, 0, tz); if (pl) look.set(pl.cx, 0, pl.cz); else look.lerp(v3, Math.min(1, dt * 4));
    cam.position.set(look.x + Math.sin(YAW) * dist * .62, dist * .8, look.z + Math.cos(YAW) * dist * .62); cam.lookAt(look.x, .7, look.z); cam.updateMatrixWorld(); fru.setFromProjectionMatrix(frm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const warm = []; if (!frame.warm) { frame.warm = 1; world.traverse(o => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; warm.push(o); } }); } // أول إطار بيجهّز الشارع كله، عشان ما يعلّق أول ما تطلعوا
    FX.render(scene, cam, look, lit, hidden(), look.z < l.D + 1); for (const o of warm) o.frustumCulled = true; overlay(s, players, me, dt, t, focus, l, guide);
  }

  // ---- طبقة الفقاعات ----
  const rr = (x, y, w, h, r) => { cx.beginPath(); if (cx.roundRect) return cx.roundRect(x, y, w, h, r); r = Math.min(r, w / 2, h / 2); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); };
  function bubble(x, y, w, h, bg) { cx.fillStyle = 'rgba(50,20,5,.35)'; rr(x - w / 2, y - h + 3, w, h, 11); cx.fill(); cx.fillStyle = bg; rr(x - w / 2, y - h, w, h, 11); cx.fill(); cx.beginPath(); cx.moveTo(x - 7, y - 1); cx.lineTo(x, y + 8); cx.lineTo(x + 7, y - 1); cx.fill(); }
  const pc = v => v > 55 ? '#4ea33c' : v > 28 ? '#eda21b' : '#dc3b26';
  // الكلام بينرسم مرة وبينحفظ كصورة، الرسم من جديد كل إطار ثقيل
  const words = new Map();
  function text(str, x, y, size, fill, stroke) {
    const k = [str, size, fill, stroke, odpr].join('|'); let w = words.get(k);
    if (!w) { if (words.size > 160) words.clear(); const c = document.createElement('canvas'), m = cx; m.font = `${size}px Lalezar, Tahoma, sans-serif`; const W = Math.ceil(m.measureText(str).width) + 14, H = Math.ceil(size * 1.7) + 8; c.width = W * odpr; c.height = H * odpr; cx = c.getContext('2d'); cx.scale(odpr, odpr); try { ink(str, W / 2, H / 2, size, fill, stroke); } finally { cx = m; } words.set(k, w = { c, W, H }); }
    cx.drawImage(w.c, x - w.W / 2, y - w.H / 2, w.W, w.H);
  }
  function ink(str, x, y, size, fill, stroke) { cx.font = `${size}px Lalezar, Tahoma, sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.direction = 'rtl'; if (stroke) { cx.lineWidth = 4; cx.lineJoin = 'round'; cx.strokeStyle = stroke; cx.strokeText(str, x, y); } cx.fillStyle = fill; cx.fillText(str, x, y); }
  function overlay(s, players, me, dt, t, focus, l, guide) {
    cx.setTransform(odpr, 0, 0, odpr, 0, 0); cx.clearRect(0, 0, vw, vh);
    if (pl) { for (const id of itemsOf(pl.st)) if (id !== pl.id) { const p = posOf(pl.st, id), [x, y] = proj(p[0], id[0] === 'r' ? .1 : .9, p[1]); if (!pl.pend) text(itemName(id), x, y, 15, '#fff6e3', '#40200e'); } return; }
    if (focus) { const [x, y] = proj(focus.x, focus.id[0] === 'b' ? 1 : 1.5, focus.z), b = Math.sin(t * 6) * 4; cx.fillStyle = '#ffd257'; cx.strokeStyle = '#5a2b0c'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x - 11, y - 22 + b); cx.lineTo(x + 11, y - 22 + b); cx.lineTo(x, y - 6 + b); cx.closePath(); cx.stroke(); cx.fill(); }
    if (guide && !(focus && focus.id === guide.id)) { // سهم المهمة
      let [x, y] = proj(guide.x, guide.id[0] === 'b' ? 1 : 1.7, guide.z); const m = 58, [iL, iT, iR, iB] = Screen.in, off = x < m + iL || y < 74 + iT || x > vw - m - iR || y > vh - m - iB;
      if (off) { const a = Math.atan2(y - vh / 2, x - vw / 2), k = Math.min((vw / 2 - m) / Math.abs(Math.cos(a) || .001), (vh / 2 - 74) / Math.abs(Math.sin(a) || .001)); x = vw / 2 + Math.cos(a) * k; y = vh / 2 + Math.sin(a) * k; x = Math.max(m + iL, Math.min(vw - m - iR, x)); y = Math.max(74 + iT, Math.min(vh - m - iB, y)); cx.save(); cx.translate(x, y); cx.rotate(a); cx.fillStyle = '#ffd257'; cx.strokeStyle = '#5a2b0c'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(20, 0); cx.lineTo(-10, -15); cx.lineTo(-4, 0); cx.lineTo(-10, 15); cx.closePath(); cx.stroke(); cx.fill(); cx.restore(); }
      else { const b = (t * 1.4) % 1; cx.strokeStyle = `rgba(255,210,87,${1 - b})`; cx.lineWidth = 4; cx.beginPath(); cx.arc(x, y - 14, 10 + b * 16, 0, 7); cx.stroke(); cx.fillStyle = '#ffd257'; cx.beginPath(); cx.arc(x, y - 14, 7, 0, 7); cx.fill(); }
    }
    for (const v of s.V) { // طلب زبون الشارع
      const o = gst['v' + v.id]; if (!o || !o.o.visible || v.p === 0 || v.p === 2) continue; const [x, y] = proj(o.o.position.x, 2.05, o.o.position.z); if (v.p === 3) { text('زعلان!', x, y, 19, '#ff8a70', '#4a150a'); continue; }
      bubble(x, y, 86, 52, '#fffaf0'); cx.drawImage(goodsIc[[5, 8, GN][v.k]], x + 2, y - 50, 38, 38); text(v.k === 2 ? v.v + ' صحن' : v.k ? String(v.v) : v.v / 2 + ' كيلو', x - 20, y - 31, v.k === 1 ? 21 : 16, '#40200e'); cx.fillStyle = '#e5d6b8'; rr(x - 36, y - 10, 72, 5, 2.5); cx.fill(); cx.fillStyle = pc(v.pt); rr(x - 36, y - 10, Math.max(3, 72 * v.pt / 100), 5, 2.5); cx.fill();
    }
    if (s.or && s.or[0] === 1 && car) { const [x, y] = proj(3.4, 2.6, l.D + 4.2); text('وصلت البضاعة', x, y, 19, '#ffe08a', '#4a1f0a'); }
    for (const j of s.J) { const [x, y] = proj(homeX(l, j.h), 2.4, l.D + .4); if (x < -60 || x > vw + 60) continue; bubble(x, y, 62, 56, '#fffaf0'); cx.drawImage(goodsIc[GN], x - 22, y - 55, 44, 44); cx.fillStyle = '#e5d6b8'; rr(x - 25, y - 10, 50, 5, 2.5); cx.fill(); cx.fillStyle = pc(j.t / 1.6); rr(x - 25, y - 10, Math.max(3, 50 * j.t / 160), 5, 2.5); cx.fill(); }
    for (const n in s.W) { const p = tablePos(s, +n), [x, y] = proj(p.x, 1.25, p.z), f = 1 - s.W[n][1] / WIPE; cx.beginPath(); cx.arc(x, y, 17, 0, 7); cx.fillStyle = '#fff7e6'; cx.fill(); cx.lineWidth = 5.5; cx.beginPath(); cx.arc(x, y, 13, -1.571, -1.571 + 6.283 * Math.max(.02, Math.min(1, f))); cx.strokeStyle = '#2f8fa0'; cx.stroke(); }
    if (s.ro && s.sh[2]) { const [x, y] = proj(street(l).roast.x, 2.1, l.D - .4), r = 14, f = s.ro[0] / ROAST_T, hot = s.ro[1] > 9; cx.beginPath(); cx.arc(x, y, r + 3, 0, 7); cx.fillStyle = hot && t * 4 % 2 < 1 ? '#dc3b26' : '#fff7e6'; cx.fill(); cx.lineWidth = 5.5; cx.beginPath(); cx.arc(x, y, r - 1, -1.571, -1.571 + 6.283 * Math.max(.001, Math.min(1, f))); cx.strokeStyle = f >= 1 ? '#4ea33c' : '#eda21b'; cx.stroke(); if (hot && f < 1) text('لفّه!', x, y - 28, 18, '#ffe08a', '#4a1f0a'); }
    for (let i = 0; i < SN; i++) if (s.E[i] && crewM[i] && crewM[i].o.visible) { const p = crewM[i].o.position, [x, y] = proj(p.x, 2.05, p.z); text(STAFF[i].n, x, y, 13, '#ffe9bd', '#5a3412'); }
    s.K.forEach((sl, k) => sl.forEach((c, i) => {
      const d = DISH[c[0]], h = slotM['k' + k + i], q = quality(c[0], c[1]); if (!h || h.x === undefined) return; const [x, y] = proj(h.x, 1.75, h.z), r = 14;
      cx.beginPath(); cx.arc(x, y, r + 3, 0, 7); cx.fillStyle = q === 3 && t * 4 % 2 < 1 ? '#dc3b26' : '#fff7e6'; cx.fill(); cx.lineWidth = 5.5;
      const arc = (f, col) => { cx.beginPath(); cx.arc(x, y, r - 1, -1.571, -1.571 + 6.283 * Math.max(.001, f)); cx.strokeStyle = col; cx.stroke(); };
      if (q === 4) { arc(1, '#eadcc0'); arc(c[1] / d.t, '#eda21b'); } else if (q === 3) text('!', x, y + 1, 24, '#3a1a10'); else { const left = d.w ? 1 - (c[1] - d.t) / d.w : 1; arc(1, '#f3b8a4'); arc(left, left > .5 ? '#4ea33c' : left > .25 ? '#eda21b' : '#dc3b26'); cx.beginPath(); cx.moveTo(x - 6, y); cx.lineTo(x - 1, y + 5); cx.lineTo(x + 7, y - 5); cx.lineWidth = 3.5; cx.strokeStyle = '#3d7f2e'; cx.stroke(); }
    }));
    for (const g of s.G) {
      if (g.p !== 1 && g.p !== 2 && g.p !== 5 && g.p !== 7) continue; const tb = tablePos(s, g.tb), o = gst[g.id + '_0']; let x, y;
      if (g.p < 3) [x, y] = proj(tb.x, 1.72, tb.z); else if (o) [x, y] = proj(o.o.position.x, 2.05, o.o.position.z); else continue;
      if (g.p === 7) { text('زعلان!', x, y, 19, '#ff8a70', '#4a150a'); continue; }
      const n = g.p === 2 ? g.n : 1, w = n * 40 + 14, sh = g.pt < 25 ? Math.sin(t * 40) * 2 : 0; bubble(x + sh, y, w, 52, '#fffaf0');
      if (g.p === 2) g.o.forEach((d, i) => { const ix = x + sh - w / 2 + 7 + i * 40; cx.globalAlpha = g.sv >> i & 1 ? .3 : 1; cx.drawImage(icons[d], ix, y - 51, 40, 40); cx.globalAlpha = 1; if (g.sv >> i & 1) { cx.strokeStyle = '#3d7f2e'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(ix + 11, y - 30); cx.lineTo(ix + 18, y - 23); cx.lineTo(ix + 30, y - 39); cx.stroke(); } });
      else if (g.p === 1) { cx.fillStyle = '#8a3a1a'; rr(x + sh - 11, y - 46, 22, 29, 3); cx.fill(); cx.fillStyle = '#fffaf0'; rr(x + sh - 8, y - 42, 16, 22, 1); cx.fill(); cx.strokeStyle = '#8a3a1a'; cx.lineWidth = 2; [0, 6, 12].forEach(q => { cx.beginPath(); cx.moveTo(x + sh - 5, y - 37 + q); cx.lineTo(x + sh + 5, y - 37 + q); cx.stroke(); }); }
      else { cx.fillStyle = '#e8a92a'; cx.beginPath(); cx.arc(x + sh, y - 31, 13, 0, 7); cx.fill(); cx.strokeStyle = '#a8690e'; cx.lineWidth = 3; cx.stroke(); cx.beginPath(); cx.arc(x + sh, y - 31, 6, 0, 7); cx.stroke(); }
      cx.fillStyle = '#e5d6b8'; rr(x + sh - w / 2 + 7, y - 10, w - 14, 5, 2.5); cx.fill(); cx.fillStyle = pc(g.pt); rr(x + sh - w / 2 + 7, y - 10, Math.max(3, (w - 14) * g.pt / 100), 5, 2.5); cx.fill();
    }
    for (const p of players) { const [x, y] = proj(p.sx, 2.12, p.sz); text(p.name, x, y, 16, '#fff', ['#8f1f17', '#124f86', '#1a6a2c'][p.slot]); if (p.mc) micMark(x, y - 24, p.mc > 1, t); }
    // أحداث
    if (lastE < 0) lastE = s.ne - 1; const fresh = s.e.filter(e => e[0] > lastE); lastE = s.ne - 1;
    for (const [, ty, x, z, v] of fresh) {
      const px = x / 10, pz = z / 10, f = (str, col) => floats.push({ x: px, z: pz, str, col, l: 1.6 });
      if (ty === 'cash') { f('+' + v, '#ffd75e'); for (let i = 0; i < 6; i++) puff(px + Math.random() - .5, 1.3, pz + Math.random() - .5, '#ffcf4a', .3, 1.6, .8); } else if (ty === 'great') f('ممتاز!', '#b6f28a'); else if (ty === 'short') f('الباقي ناقص!', '#ff9a7a'); else if (ty === 'over') f('رجّعت زيادة!', '#ff9a7a'); else if (ty === 'raw2') f('آخر كلام!', '#ffd75e'); else if (ty === 'goods') f('البضاعة بالمخزن', '#b6f28a'); else if (ty === 'load') f('تحمّلت بالسيارة', '#b6f28a'); else if (ty === 'job') f('تلفون: بدهم ذبيحة!', '#ffd75e'); else if (ty === 'gift') f('التاجر بعتلك مونة هدية', '#b6f28a'); else if (ty === 'burnt') f('انحرق', '#ff9a7a'); else if (ty === 'raw') f('خرب، لسا ني', '#ff9a7a'); else if (ty === 'angry') f('-سمعة', '#ff8a70'); else if (ty === 'serve') f(v ? 'يسلمو إيديك!' : 'صحتين', '#fff3c9'); else if (ty === 'clean') for (let i = 0; i < 5; i++) puff(px + Math.random() - .5, 1, pz + Math.random() - .5, '#e6fbff', .4, .7, .7);
      Sound.play({ load: 'goods', job: 'phone', turn: 'put' }[ty] || ty);
    }
    for (const f of floats) { f.l -= dt; const [x, y] = proj(f.x, 1.7 + (1.6 - f.l) * .8, f.z); cx.globalAlpha = Math.min(1, f.l * 2); text(f.str, x, y, 25, f.col, '#4a1f0a'); cx.globalAlpha = 1; } for (let i = floats.length; i--;) if (floats[i].l <= 0) floats.splice(i, 1);
  }
  return { tick: adapt, pic, ground, setPlace: p => (pl = p), init, load, zoom: z => (zoomK = z), frame, get ready() { return ready; }, info: () => R.info.render, lite, wallPic, onlost: null, get gfx() { return gfx; }, setGfx, get rain() { return FX.st.rain; }, dpr: () => dpr, icons, goodsIc, YAW, PCOL, resetEvents: () => lastE = -1 };
})();

