// قواعد اللعبة: بيانات + محاكاة. لا يوجد رسم هنا. اللاعب المضيف فقط يشغّل step().
const ST = ['fry', 'board', 'oven', 'spit', 'grill', 'stove', 'coal', 'pizza', 'burger'];
const ST_NAME = ['قلّاية', 'طاولة تحضير', 'فرن حجر', 'سيخ شاورما', 'منقل فحم', 'غاز', 'ركن الأراجيل', 'فرن البيتزا', 'صاج البرغر'];
// t: ثواني الاستواء، w: مهلة قبل الحرق (0 = لا يحترق)
const DISH = [
  { n: 'فلافل', st: 0, t: 7, w: 9, p: 9, u: 0 },
  { n: 'حمص', st: 1, t: 5, w: 0, p: 9, u: 0 },
  { n: 'شاي بنعنع', st: 5, t: 5, w: 10, p: 7, u: 160 },
  { n: 'مناقيش', st: 2, t: 8, w: 7, p: 15, u: 520 },
  { n: 'شاورما', st: 3, t: 9, w: 9, p: 23, u: 1300 },
  { n: 'كباب', st: 4, t: 10, w: 6, p: 30, u: 2400 },
  { n: 'كنافة', st: 2, t: 11, w: 5, p: 36, u: 3600 },
  { n: 'مقلوبة', st: 5, t: 16, w: 8, p: 50, u: 5800 },
  { n: 'أرجيلة', st: 6, t: 8, w: 16, p: 24, u: 950 },
  { n: 'بطاطا مقلية', st: 0, t: 6, w: 8, p: 10, u: 240 },
  { n: 'فتوش', st: 1, t: 6, w: 0, p: 13, u: 380 },
  { n: 'عصير برتقال', st: 1, t: 4, w: 0, p: 12, u: 450 },
  { n: 'قهوة عربية', st: 5, t: 6, w: 8, p: 11, u: 700 },
  { n: 'كبة مقلية', st: 0, t: 9, w: 7, p: 25, u: 1700 },
  { n: 'شيش طاووق', st: 4, t: 9, w: 7, p: 28, u: 2000 },
  { n: 'مسخّن', st: 2, t: 12, w: 6, p: 40, u: 4400 },
  { n: 'بقلاوة', st: 2, t: 10, w: 6, p: 33, u: 3000 },
  { n: 'سمك مشوي', st: 4, t: 12, w: 6, p: 46, u: 5000 },
  { n: 'منسف', st: 5, t: 18, w: 9, p: 68, u: 9000 },
  { n: 'بيتزا مارغريتا', st: 7, t: 9, w: 7, p: 32, u: 1500 },
  { n: 'بيتزا سجق', st: 7, t: 11, w: 6, p: 42, u: 2800 },
  { n: 'بيتزا خضار', st: 7, t: 10, w: 7, p: 36, u: 2200 },
  { n: 'بيتزا دجاج', st: 7, t: 12, w: 6, p: 46, u: 3800 },
  { n: 'برغر لحمة', st: 8, t: 8, w: 7, p: 29, u: 1200 },
  { n: 'تشيز برغر', st: 8, t: 9, w: 6, p: 36, u: 2100 },
  { n: 'برغر دجاج', st: 8, t: 9, w: 7, p: 32, u: 1800 },
  { n: 'دبل برغر', st: 8, t: 12, w: 6, p: 50, u: 4200 }
];
// البضاعة عند التاجر: c سعر الوحدة، b كم وحدة بالصندوق، f طازة وبتخرب
const GOODS = [
  { n: 'حمص حب', c: 1.4, b: 5 }, { n: 'خضرة', c: 1.4, b: 5, f: 1 }, { n: 'شاي ونعنع', c: 1.4, b: 5 }, { n: 'طحين', c: 1.4, b: 5 }, { n: 'جبنة وزعتر', c: 2.4, b: 5 },
  { n: 'لحمة', c: 5, b: 5, f: 1 }, { n: 'رز', c: 3.4, b: 5 }, { n: 'معسّل وفحم', c: 4, b: 5 }, { n: 'خروف', c: 55, b: 1 },
  { n: 'بطاطا', c: 1.6, b: 5 }, { n: 'دجاج', c: 4, b: 5, f: 1 }, { n: 'سمك', c: 9, b: 5, f: 1 }, { n: 'برتقال', c: 1.5, b: 5, f: 1 }, { n: 'قهوة وهيل', c: 2.2, b: 5 }, { n: 'فستق وسمنة', c: 5, b: 5 },
  { n: 'موزاريلا', c: 3, b: 5, f: 1 }, { n: 'سجق', c: 4, b: 5, f: 1 }, { n: 'خبز برغر', c: 1.5, b: 5, f: 1 }
], GN = GOODS.length;
// كل صنف شو بياخذ من المخزن: [بضاعة، كمية]
const NEED = [[[0, 1], [1, 1]], [[0, 2]], [[2, 1]], [[3, 1], [4, 1]], [[5, 1], [3, 1]], [[5, 1], [1, 2]], [[4, 3], [3, 1]], [[6, 2], [5, 1], [1, 1]], [[7, 1]],
  [[9, 2]], [[1, 2], [3, 1]], [[12, 2]], [[13, 1]], [[5, 1], [6, 1]], [[10, 1], [1, 1]], [[10, 2], [3, 1], [1, 1]], [[14, 1], [3, 1]], [[11, 1], [1, 1]], [[5, 2], [6, 2], [4, 1]],
  [[3, 1], [15, 1], [1, 1]], [[3, 1], [15, 1], [16, 1]], [[3, 1], [15, 1], [1, 2]], [[3, 1], [15, 1], [10, 1]], [[17, 1], [5, 1], [1, 1]], [[17, 1], [5, 1], [15, 1]], [[17, 1], [10, 1], [1, 1]], [[17, 1], [5, 2], [15, 1]]];
const SHOPS = [
  { n: 'ملحمة الحارة', d: 'المحل اللي جنب المطعم. بتوزن وبتبيع لحمة للناس', c: 1400 },
  { n: 'زريبة الخرفان', d: 'حظيرة آخر الشارع. بتشتري خرفان من التاجر وبتفاصل الزباين', c: 2200 },
  { n: 'مشوى الخرفان', d: 'سيخ وجمر جنب الزريبة. بتشوي خروف كامل، بتبيعه صحون أو بتوصّله ذبيحة للبيوت', c: 2900 }
];
const PAINT = [['حجر طبيعي', '', 0], ['أصفر شامي', '#d9a441', 180], ['أحمر قرميدي', '#a9472f', 180], ['أزرق نيلي', '#2d5f8a', 260], ['أخضر زيتوني', '#6f7d45', 260], ['وردي مغربي', '#c9826b', 340], ['أبيض كلسي', '#e9dfca', 340]];
const ART = [['سادة', 0], ['نجوم هندسية', 450], ['ورق وغصون', 700], ['أقواس مخططة', 1000], ['سما الحارة بالليل', 1700]];
const FLOOR = ['بلاط فخار', 'بلاط شامي أزرق', 'زخرفة نجوم', 'رخام ملكي'];
const DECOR = [
  { n: 'الأرضية', d: ['بلاط شامي أزرق', 'زخرفة نجوم', 'رخام ملكي'], c: [420, 1700, 5200] },
  { n: 'الإضاءة', d: ['فوانيس بتضوّي الصالة بالليل', 'فوانيس زيادة للمطبخ والأطراف', 'ثريات كبيرة، نور كامل'], c: [320, 1300, 4000] },
  { n: 'الزرع', d: ['أصص عند الباب', 'نخيل بالزوايا', 'جهنمية على الجدران'], c: [200, 900, 3000] },
  { n: 'السجاد', d: ['سجادة الممر', 'سجاد تحت الطاولات'], c: [550, 2600] },
  { n: 'الجدران', d: ['نقشة وأقواس', 'خشب محفور ولوحات'], c: [800, 3600] },
  { n: 'النافورة', d: ['نافورة قدّام الباب'], c: [6000] },
  { n: 'الجلسة العربية', d: ['مجلس بمخدات وصينية قدّام المحل', 'دلّات قهوة وأرجيلة نحاس وخيمة قماش', 'عازف عود بيعزف للزباين'], c: [650, 1900, 4800] }
];
const EXPAND = [850, 2500, 5500, 10000, 17000, 27000, 42000], EXPAND_N = ['محل صغير', 'مطعم حي', 'مطعم كبير', 'بيت شامي', 'قصر شامي', 'صالة أفراح', 'خان الحارة', 'سرايا السلطان'], MAXL = 8;
const UP = [
  { n: 'جزمة سريعة', d: 'كل اللاعبين بيمشوا أسرع', c: [600, 2200] },
  { n: 'صينية', d: 'احمل صحن زيادة بنفس الوقت', c: [850, 3400] },
  { n: 'سيارة نقل', d: 'سيارتكم الخاصة، بتسوقوها. سوق الجملة أرخص 35%، وفيها بتوصلوا ذبايح. مستوى 2: حمولة مضاعفة', c: [1500, 4500] },
  { n: 'نظام الدفع', d: 'مستوى 1: الشاشة بتحسبلك الباقي. مستوى 2: ماكينة بطاقات', c: [700, 2600] },
  { n: 'موتور للسيخ', d: 'سيخ الخروف بيلف لحاله وما بينحرق', c: [1600] },
  { n: 'مخزن أكبر', d: 'بيوسع كمية أكبر من كل بضاعة', c: [450, 1600, 4800] },
  { n: 'برّاد', d: 'اللحمة والخضرة وكل إشي طازة بيخرب منه أقل بالليل. مستوى 2: ما بيخرب إشي', c: [750, 2800] }
];
// الموظفين: c [توظيف، تدريب]، w الأجرة باليوم
const STAFF = [
  { n: 'طبّاخ', d: 'بياخذ المكونات، بيطبخ، وبيحط الصحون على الرف', c: [750, 1700], w: 60 },
  { n: 'نادل', d: 'بياخذ الطلبات وبيودّي الصحون من الرف للطاولات', c: [600, 1400], w: 45 },
  { n: 'كاشير', d: 'بيقعد على الصندوق وبيرجّع الباقي مزبوط', c: [450, 1100], w: 34 },
  { n: 'عامل', d: 'بينظّف الطاولات وبينزّل البضاعة من سيارة التاجر', c: [380, 950], w: 28 },
  { n: 'بيّاع', d: 'بيبيع بالملحمة والزريبة، وبيشوي وبيقلّب الخروف', c: [700, 1500], w: 48 },
  { n: 'طبّاخ ثاني', d: 'بيشتغل مع الطباخ الأول بنفس المطبخ', c: [2400, 3600], w: 80 },
  { n: 'نادل ثاني', d: 'بيقسم الطاولات مع النادل الأول', c: [1900, 3000], w: 60 },
  { n: 'عامل ثاني', d: 'تنظيف أسرع للصالات الكبيرة', c: [1200, 2200], w: 38 }
];
// كل موظف شو شغله. الثلاثة الأخار مساعدين
const ROLE = [0, 1, 2, 3, 4, 0, 1, 3], SN = STAFF.length;
const wageOf = (s, i) => Math.round(STAFF[i].w * [0, 1, 1.5][s.em[i]]), wages = s => s.em.reduce((t, _, i) => t + wageOf(s, i), 0);
// بيوت بتطلب ذبايح. x نسبة لعرض المطعم إذا r
const HOMES = [{ n: 'بيت أبو سمير', x: -20 }, { n: 'بيت أم خالد', x: 24, r: 1 }, { n: 'صالة الأفراح', x: 33, r: 1 }];
const ROAST_T = 48, ROAST_P = 16, TRAY = 10, MARKET = .65, homeX = (l, h) => HOMES[h].x + (HOMES[h].r ? l.W : 0), carBox = s => [0, 12, 24][s.u[2]];
const EQ_COST = [480, 1900], TABLE_MAX = [4, 6, 8, 12, 15, 18, 24, 28], DAY_LEN = 300, WIPE = 2.6;
const tableCost = T => 130 + (T - 2) * (T - 2) * 9 + (T - 2) * 70;

function layout(L) {
  const W = [14, 17.1, 20.2, 20.2, 23.3, 26.4, 26.4, 29.5][L - 1], D = [10, 10, 10, 14, 14, 14, 18, 18][L - 1];
  return { W, D, door: { x: 7.9, z: D }, reg: { x: 6.2, z: D - 1.3 } };
}
const KPOS = [[2.2, .6], [3.6, .6], [.6, 2.2], [.6, 3.7], [.6, 5.1], [.6, 6.5], [2.3, 9.4], [.6, 7.95], [2.9, 6.6]];
const sideK = k => k > 1 && k !== 6 && k !== 8; // جهاز على الحيط الشمال: وجهه لليمين
// بواب المطبخ بالحيط بين المطبخ والصالة: من، إلى
const kdoors = D => [[1.1, 2.35], [D - 3.6, D - 2.05]];
// ---------- ترتيب المكان ----------
// كل غرض إله رمز: t طاولة، k جهاز، p زرع، f نافورة، m مجلس، r سجادة. s.ps فيه بس اللي تغيّر مكانه عن الأصلي
function basePos(s, id) {
  const { W, D } = layout(s.L), n = +id.slice(1), k = id[0];
  if (k === 't') { const [col, row] = n < 8 ? [n >> 1, n % 2] : n < 12 ? [n - 8, 2] : n < 18 ? [4 + ((n - 12) / 3 | 0), n % 3] : n < 24 ? [n - 18, 3] : [6, n - 24]; return [9.3 + col * 3.1, 2 + row * 4]; }
  return k === 'k' ? n === 6 ? [2.3, D - .6] : KPOS[n] : k === 'p' ? [[6.45, D + .8], [9.4, D + .8], [6.75, .55], [W - .55, .55], [W - .6, D - .55]][n] : k === 'f' ? [12, D + 2.2] : k === 'm' ? [3.3, D + 1.3] : [10.1 + n * 3, 4];
}
const posOf = (s, id) => (s.ps && s.ps[id]) || basePos(s, id);
const tablePos = (s, i) => { const [x, z] = posOf(s, 't' + i); return { x, z }; };
const sizeOf = id => id[0] === 'k' ? sideK(+id[1]) ? [.5, .62] : [.62, .5] : { t: [1.25, .62], p: [.3, .3], f: [1.2, 1.2], m: [2.05, 1], r: [1.42, .67] }[id[0]];
const itemName = id => ({ t: 'طاولة', k: ST_NAME[+id[1]], p: 'زرعة', f: 'النافورة', m: 'الجلسة', r: 'سجادة' })[id[0]];
const rugs = s => s.dc[3] > 0 ? Math.floor((layout(s.L).W - 8.6) / 3) : 0;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const itemsOf = s => [...range(s.T, i => 't' + i), ...ST.map((_, k) => 'k' + k).filter((_, k) => hasSt(s, k)), ...range([0, 2, 5, 5][s.dc[2]], i => 'p' + i), ...(s.dc[5] ? ['f0'] : []), ...(s.dc[6] ? ['m0'] : []), ...range(rugs(s), i => 'r' + i)].filter(id => !(s.sk && s.sk.includes(id)));
const rectOf = (s, id, p = posOf(s, id)) => { const [a, b] = sizeOf(id); return [p[0] - a, p[1] - b, p[0] + a, p[1] + b]; };
const hits = (a, b) => a[0] < b[2] - .02 && a[2] > b[0] + .02 && a[1] < b[3] - .02 && a[3] > b[1] + .02;
// وين مسموح ينحط كل نوع: صالة، مطبخ، رصيف
function zonesOf(s, id) {
  const { W, D } = layout(s.L), hall = [6.1, .03, W - .03, D - .03], kit = [.03, .03, 5.34, D - .03], out = [-9, D + .28, W + 14, D + 3.42];
  return { t: [hall], k: [kit], p: [hall, out, kit], f: [out, hall], m: [out, hall], r: [hall] }[id[0]];
}
// كل المساحات الممنوعة: أغراض ثانية، باب، طابور الكاشير، ومداخل المحلات
function blocks(s, id) {
  if (id[0] === 'r') return []; const l = layout(s.L), { W, D } = l;
  return [[4.35, 0, 5.65, 1.1], [3.3, D - .85, 3.9, D], [5.34, 2.35, 6.06, 5.4], [l.reg.x - .42, l.reg.z - .75, l.reg.x + .42, l.reg.z + .75], ...kdoors(D).map(([a, b]) => [4.4, a, 7, b]), [6.66, D - 4.2, 7.95, D], [7, D - 1.2, 8.8, D + 3.5], [-6.9, D, -2.5, D + 1.6], [W + .9, D, W + 5.7, D + 1.6], [W + 6.4, D, W + 13.2, D + 1.6],
    ...itemsOf(s).filter(o => o !== id && o[0] !== 'r').map(o => rectOf(s, o))];
}
const fits = (s, id, x, z, bl = blocks(s, id)) => { const r = rectOf(s, id, [x, z]); return zonesOf(s, id).some(q => r[0] >= q[0] - .01 && r[1] >= q[1] - .01 && r[2] <= q[2] + .01 && r[3] <= q[3] + .01) && !bl.some(b => hits(r, b)); };
// 0 تمام، 1 المكان مش فاضي، 2 بيسكّر الطريق
function placeErr(s, id, x, z, bl) { if (!Number.isFinite(x) || !Number.isFinite(z) || !fits(s, id, x, z, bl)) return 1; return id[0] === 'r' || reachable({ ...s, ps: { ...s.ps, [id]: [x, z] } }) ? 0 : 2; }
function findSpot(s, id) {
  const b = basePos(s, id), bl = blocks(s, id), [a, c] = sizeOf(id), l = []; for (const q of zonesOf(s, id)) for (let x = q[0] + a; x <= q[2] - a + .01; x += .4) for (let z = q[1] + c; z <= q[3] - c + .01; z += .4) l.push([r2(x), r2(z)]);
  l.sort((p, q) => Math.hypot(p[0] - b[0], p[1] - b[1]) - Math.hypot(q[0] - b[0], q[1] - b[1])); let n = 0; for (const p of l) if (fits(s, id, p[0], p[1], bl)) { if (!placeErr(s, id, p[0], p[1], bl)) return p; if (++n > 40) break; } return null;
}
// بعد التوسيع: أي غرض صار محشور بينتقل لأقرب مكان فاضي
function settle(s) { for (const id of itemsOf(s)) { const p = posOf(s, id); if (placeErr(s, id, p[0], p[1])) { const q = findSpot(s, id); if (q) s.ps[id] = q; } } }
// الحالة بعد الشراء، والأغراض الجديدة اللي بدها مكان
function after(s, kind, i) { const t = { ...s, dc: s.dc.slice(), ps: { ...s.ps }, sk: [] }; if (kind === 'table') t.T++; else if (kind === 'dish') t.D |= 1 << i; else if (kind === 'decor') t.dc[i]++; return t; }
const gains = (s, kind, i) => { if (!['table', 'dish', 'decor'].includes(kind)) return []; const o = itemsOf(s); return itemsOf(after(s, kind, i)).filter(id => !o.includes(id)); };
const inUse = (s, id) => id[0] === 't' ? s.G.some(g => g.tb === +id.slice(1) && g.p < 4) : id[0] === 'k' && s.K[+id[1]].length > 0;
const cleanPs = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => /^(t(1?[0-9]|2[0-7])|k[0-8]|p[0-4]|f0|m0|r[0-6])$/.test(k) && Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)));

// أماكن الشارع: ملحمة، تاجر، زريبة، مشوى، موقف سيارة التاجر، والطريق
const street = l => ({ x0: -36, x1: l.W + 39, z1: l.D + 12.4, r0: l.D + 8.4, r1: l.D + 11.6, park: { x: 1.5, z: l.D + 9.2 }, market: { x: -30, z: l.D }, roast: { x: l.W + 16.8, z: l.D }, meat: { x: -4.7, z: l.D }, trade: { x: l.W + 3.3, z: l.D }, pen: { x: l.W + 9.8, z: l.D }, truck: { x: 3.4, z: l.D + 4.2 } });
const has = (s, d) => !!(s.D >> d & 1);
const hasSt = (s, k) => DISH.some((d, i) => d.st === k && has(s, i));
const cap = s => 1 + s.u[1];
const canMake = (s, d) => has(s, d) && NEED[d].every(([g, n]) => s.st[g] >= n);
// السعر من عنا: كل درجة ليرة أو أكثر حسب الصنف. fair = لوين الناس بتتقبل الغلا، بتزيد مع السمعة والديكور
const pstep = d => Math.max(1, Math.round(DISH[d].p / 12)), priceOf = (s, d) => Math.max(1, DISH[d].p + s.pr[d] * pstep(d));
const markup = (s, d) => priceOf(s, d) / DISH[d].p - 1, fair = s => Math.min(.9, Math.max(0, (s.r - 22) / 80) + decorScore(s) * .035), over = (s, d) => Math.max(0, markup(s, d) - fair(s) - .001) * 10;
const portions = (s, d) => Math.min(...NEED[d].map(([g, n]) => Math.floor(s.st[g] / n)));
// سوق اليوم: كل يوم السعر والكمية بيتغيروا، وأحياناً بضاعة بتنقطع. n = كم صندوق ضايل عند أبو محمود
const shopDay = s => s.ph === 2 ? s.d + 1 : s.d, dice = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
function mkt(s, i) { const d = shopDay(s), a = dice(d, i + 1); if (i === 8) return { p: 1, n: 9 }; return { p: d < 2 ? 1 : Math.round((.8 + a * .55) * 20) / 20, n: 99 }; }
const storeCap = s => [30, 60, 120, 240][s.u[5]], comingOf = (s, i) => GOODS[i].b * ((s.or ? s.or[2][i] : 0) + s.tr.g[i]);
// أكثر عدد صناديق مسموح نطلبه: حسب المخزن وحسب التاجر
const maxBox = (s, i, mk) => Math.max(0, i === 8 ? s.sh[1] ? PEN_MAX - s.st[8] - s.tr.g[8] - (s.or ? s.or[2][8] : 0) : 0 : Math.floor((storeCap(s) - s.st[i] - comingOf(s, i)) / GOODS[i].b));
const costOf = (s, d) => NEED[d].reduce((t, [g, n]) => t + n * GOODS[g].c * mkt(s, g).p, 0), boxCost = (s, i, mk) => GOODS[i].c * GOODS[i].b * mkt(s, i).p * (mk ? MARKET : carOff(s));
const billOf = (s, g) => g.o.reduce((t, d) => t + priceOf(s, d), 0);
// كيف الزبون بيدفع: بطاقة، أو ورقة أكبر من الحساب
function payOf(s, g) { const b = billOf(s, g), o = [...new Set([10, 20, 50, 100].map(n => Math.ceil(b / n) * n))].slice(0, 3); return { bill: b, card: s.u[3] > 1 && g.lk % 2 === 0, gave: o[g.lk % 7 % o.length] }; }
const carOff = s => 1 - .1 * s.u[2];
const orderCost = (s, q, mk) => Math.ceil(GOODS.reduce((t, g, i) => t + boxCost(s, i, mk) * (q[i] || 0), 0) - 1e-6);
const sum = a => a.reduce((x, y) => x + y, 0);
const DEBT = 60, PEN_MAX = 6;
const cookRate = (s, k) => 1 + .25 * s.S[k];

function targets(s) {
  const l = layout(s.L), out = [
    { id: 'sup', x: 5, z: .6, h: .65 }, { id: 'bin', x: 3.6, z: l.D - .55, h: .4 }, { id: 'reg', x: l.reg.x, z: l.reg.z, h: .6 }];
  KPOS.forEach((_, k) => { if (!hasSt(s, k)) return; const p = posOf(s, 'k' + k); out.push({ id: 'k' + k, x: p[0], z: p[1], h: .65 }); });
  for (let i = 0; i < 4; i++) out.push({ id: 'c' + i, x: 5.7, z: 2.75 + i * .75, h: .37 });
  const q = street(l); if (s.sh[0]) out.push({ id: 'meat', x: q.meat.x, z: q.meat.z, h: .35, hx: 1.9 }); if (s.sh[1]) out.push({ id: 'pen', x: q.pen.x, z: q.pen.z, h: .4, hx: 3 });
  out.push({ id: 'trade', x: q.trade.x, z: q.trade.z, h: .3, hx: 2.2 }); if (s.or && s.or[0] === 1) out.push({ id: 'truck', x: q.truck.x, z: q.truck.z, h: .8, hx: 1.9 });
  if (s.sh[2]) out.push({ id: 'roast', x: q.roast.x, z: q.roast.z, h: .4, hx: 1.5 });
  if (s.u[2]) { // السيارة، ومحطات الطريق (g...) للي عم يسوق
    if (!s.tr.d) out.push({ id: 'car', x: s.tr.x, z: s.tr.z, h: .8, hx: 1.9 });
    const g = (id, x) => out.push({ id, x, z: l.D + 10, h: 2.2, hx: 2.2 }); g('gmarket', q.market.x); g('ghome', 7.9); if (s.sh[2]) { g('groast', q.roast.x); HOMES.forEach((_, i) => g('gd' + i, homeX(l, i))); }
  }
  for (let i = 0; i < s.T; i++) { const p = tablePos(s, i); out.push({ id: 't' + i, x: p.x, z: p.z, h: .55 }); }
  return out;
}
// جودة الصنف داخل الجهاز: 4 ني، 2 ممتاز، 1 مستوي، 3 محروق
function quality(dish, p) {
  const d = DISH[dish];
  if (p < d.t) return 4;
  if (!d.w) return 2;
  return p > d.t + d.w ? 3 : p < d.t + d.w * .5 ? 2 : 1;
}
const isGood = it => it[1] === 1 || it[1] === 2;

// شو ممكن اللاعب يعمل عند هدف معيّن؟
function describe(s, held, id) {
  const room = held.length < cap(s), k = id[0], n = +id.slice(1);
  if (id === 'sup') return room ? { op: 'sup', t: 'خذ مكونات' } : null;
  if (id === 'bin') return held.length ? { op: 'bin', t: 'ارمي', warn: held.some(isGood) && !held.some(i => i[1] > 2) ? 'أكل منيح! متأكد؟' : '' } : null;
  if (id === 'reg') return s.G.some(g => g.p === 5) ? { op: 'pay', t: 'حاسب' } : { op: 'prices', t: 'الأسعار' };
  if (id === 'meat') return s.V.some(v => v.k === 0 && v.p === 1) ? (s.st[5] >= .5 ? { op: 'meat', t: 'وزّن' } : { op: 'trade', t: 'اطلب لحمة' }) : null;
  if (id === 'pen') return s.V.some(v => v.k === 1 && v.p === 1) && s.st[8] > 0 ? { op: 'sheep', t: 'فاصل' } : s.st[8] < 1 ? { op: 'trade', t: 'اطلب خرفان' } : s.sh[0] ? { op: 'cut', t: 'للملحمة', warn: 'بينقص خروف وبتزيد اللحمة 12.' } : null;
  if (id === 'car') return { op: 'drive', t: 'سوق' };
  if (id === 'gmarket') return { op: 'market', t: 'اشتري جملة' };
  if (id === 'ghome') return sum(s.tr.g) ? { op: 'drop', t: 'نزّل البضاعة' } : null;
  if (id === 'groast') return s.rp >= TRAY && s.tr.l < 2 ? { op: 'load', t: 'حمّل ذبيحة' } : null;
  if (k === 'g') return s.tr.l && s.J.some(j => j.h === +id[2]) ? { op: 'give', t: 'سلّم الذبيحة' } : null;
  if (id === 'roast') {
    const R = s.ro, v = s.V.find(v => v.k === 2 && v.p === 1); if (R && R[0] >= ROAST_T) return { op: 'carve', t: R[2] > 14 ? 'شيل المحروق' : 'قطّعه' };
    if (v && s.rp >= v.v && !(R && R[1] > 9)) return { op: 'plate', t: 'قدّم' }; if (R) return { op: 'turn', t: 'لفّه' };
    return s.st[8] > 0 ? { op: 'spit', t: 'اشوي خروف' } : { op: 'trade', t: 'اطلب خرفان' };
  }
  if (id === 'trade') return { op: 'trade', t: 'التاجر' };
  if (id === 'truck') return s.or && s.or[0] === 1 ? { op: 'unload', t: 'نزّل البضاعة' } : null;
  if (k === 'k') {
    const slots = s.K[n], raw = held.findIndex(i => i[1] === 0 && DISH[i[0]].st === n);
    if (raw >= 0 && slots.length <= s.S[n]) return { op: 'put', t: n === 1 ? 'حضّر' : 'اطبخ', i: raw };
    if (!slots.length || (!room && raw < 0)) return null;
    let best = 0;
    slots.forEach((c, i) => { if (c[1] - DISH[c[0]].t > slots[best][1] - DISH[slots[best][0]].t) best = i; });
    const q = quality(slots[best][0], slots[best][1]);
    if (raw >= 0) return q === 4 ? null : { op: 'swap', i: best, raw, q, t: 'بدّل' };
    return { op: 'take', i: best, q, t: q === 4 ? 'لسا ني' : q === 3 ? 'شيل المحروق' : 'طلّعه', warn: q === 4 ? 'لسا ني، إذا طلع بيخرب!' : '' };
  }
  if (k === 'c') {
    if (s.C[n]) return room ? { op: 'cget', t: 'خذ' } : null;
    return held.length ? { op: 'cput', t: 'حط هون' } : null;
  }
  if (k === 't') {
    if (s.dt >> n & 1) return s.W[n] ? null : { op: 'clean', t: 'نظّف' };
    const g = s.G.find(g => g.tb === n && g.p < 4);
    if (!g) return null;
    if (g.p === 1) return { op: 'order', t: 'خذ الطلب' };
    if (g.p === 2) {
      const want = d => g.o.findIndex((o, i) => o === d && !(g.sv >> i & 1));
      let i = held.findIndex(h => isGood(h) && want(h[0]) >= 0);
      if (i >= 0) return { op: 'serve', t: 'قدّم', i, w: want(held[i][0]) };
      i = held.findIndex(h => h[1] > 2 && want(h[0]) >= 0);
      if (i >= 0) return { op: 'bad', t: 'قدّم', i, warn: held[i][1] === 3 ? 'محروق! الزبون رح يزعل' : 'ني! الزبون رح يزعل' };
    }
  }
  return null;
}

const pad = (a, n, v = 0) => Array.from({ length: n }, (_, i) => a && Number.isFinite(a[i]) ? a[i] : v);
function newState(sv) {
  sv = sv || {}; const fresh = !Array.isArray(sv.st), old = fresh && sv.d;
  const s = Object.assign({
    ep: 1, hs: Date.now(), t: 0, d: 1, ph: 0, tm: 0, m: 60, r: 30, L: 1, T: 2, D: 3, te: 0, g: 0, au: 0, lg: [], rp: 0
  }, sv, { K: ST.map(() => []), C: [0, 0, 0, 0], G: [], V: [], J: [], E: [], ro: null, jt: 30, or: null, dt: 0, W: {}, H: {}, A: {}, e: [], sm: [0, 0, 0, 0, 0, 0, 0], ni: 1, ne: 1, sp: 2, vs: [6, 9, 5] });
  s.S = pad(sv.S, ST.length); s.dc = pad(sv.dc, 7); s.u = pad(sv.u, 7); s.sh = pad(sv.sh, 3); s.em = pad(sv.em, SN); s.bt = pad(sv.bt, GN); s.rp = Number.isFinite(sv.rp) ? sv.rp : 0; s.tr = parkCar(s); s.pr = pad(sv.pr, DISH.length); s.ol = pad(sv.ol, GN);
  s.wl = pad(sv.wl, 2); s.wo = pad(sv.wo, 2, 1); s.fl = Number.isFinite(sv.fl) ? Math.min(sv.fl, s.dc[0]) : s.dc[0];
  s.st = fresh ? pad(old ? [14, 10, 6, 6, 6, 6, 4] : [16, 8], GN) : pad(sv.st, GN); if (!Array.isArray(s.lg)) s.lg = [];
  s.ps = cleanPs(sv.ps); if (sv.d && !sv.v) for (const k in s.ps) if (s.ps[k][1] > (s.L === 4 ? 12 : 8)) s.ps[k][1] = r2(s.ps[k][1] + 2); s.v = 2; // المكان كبر مترين لقدّام
  settle(s); return s;
}
const parkCar = s => ({ ...street(layout(s.L)).park, r: Math.PI / 2, d: 0, g: Array(GN).fill(0), l: 0 });
const saveOf = s => { // طلبية بالطريق أو أكل ناطر ما بيضيعوا بالحفظ
  const st = s.st.map((v, i) => v + GOODS[i].b * ((s.or ? s.or[2][i] : 0) + s.tr.g[i]) + (i === 8 && s.ro ? 1 : 0));
  return { d: s.ph === 2 ? s.d + 1 : s.d, m: Math.round(s.m), r: s.r, L: s.L, T: s.T, D: s.D, S: s.S, dc: s.dc, u: s.u, te: s.te, g: s.g, st, ol: s.ol, sh: s.sh, wl: s.wl, wo: s.wo, fl: s.fl, pr: s.pr, au: s.au, lg: s.lg, em: s.em, rp: s.rp + s.tr.l * TRAY, ps: s.ps, bt: s.bt, v: 2 };
};
const decorScore = s => s.dc.reduce((a, b) => a + b, 0) + (s.wl[0] ? 1 : 0) + (s.wl[1] ? 1 : 0);

// الوقت: المطعم بيفتح 10 الصبح وبيسكّر 12 بالليل
const dayPart = s => s.ph === 0 ? 0 : s.ph === 2 ? 1 : 1 - s.tm / DAY_LEN;
const hourOf = s => 10 + 14 * dayPart(s);
function nightOf(s) { const x = Math.max(0, Math.min(1, (dayPart(s) - .42) / .3)); return x * x * (3 - 2 * x); }
// العتمة: 0 منوّر، 1 ليل بدون أي إضاءة
const darkness = s => nightOf(s) * (1 - [0, .65, .88, 1][s.dc[1]]);

function ev(s, type, x, z, v) { s.e.push([s.ne++, type, Math.round(x * 10), Math.round(z * 10), v || 0]); if (s.e.length > 7) s.e.shift(); }
function rep(s, v) { s.r = Math.max(5, Math.min(50, s.r + v)); }

function interact(s, who, id, force) {
  const held = s.H[who] || (s.H[who] = []), a = describe(s, held, id), n = +id.slice(1);
  const tg = targets(s).find(t => t.id === id);
  if (!a || !tg || ['sup', 'pay', 'prices', 'meat', 'sheep', 'trade', 'drive', 'market'].includes(a.op) || (id[0] === 'g' && s.tr.d !== who) || (a.warn && !force)) return;
  const at = (type, v) => ev(s, type, tg.x, tg.z, v);
  if (a.op === 'bin') { let i = held.findIndex(h => h[1] > 2); held.splice(i < 0 ? held.length - 1 : i, 1); at('bin'); }
  else if (a.op === 'put') { s.K[n].push([held.splice(a.i, 1)[0][0], 0]); at('put'); }
  else if (a.op === 'take' || a.op === 'swap') { if (a.op === 'swap') s.K[n].push([held.splice(a.raw, 1)[0][0], 0]); const c = s.K[n].splice(a.i, 1)[0]; held.push([c[0], a.q]); if (a.q > 2) s.sm[3]++; at(a.q === 2 ? 'great' : a.q === 1 ? 'take' : a.q === 3 ? 'burnt' : 'raw'); }
  else if (a.op === 'cget') { held.push(s.C[n]); s.C[n] = 0; at('take'); }
  else if (a.op === 'cput') { s.C[n] = held.pop(); at('put'); }
  else if (a.op === 'clean' && !/^e\d$/.test(who)) s.W[n] = [who, WIPE];
  else if (a.op === 'clean') { s.dt &= ~(1 << n); at('clean'); }
  else if (a.op === 'unload') unload(s);
  else if (a.op === 'drop') { s.tr.g.forEach((v, i) => s.st[i] += v * GOODS[i].b); s.tr.g = pad([], GN); at('goods'); }
  else if (a.op === 'load') { s.rp -= TRAY; s.tr.l++; at('load'); }
  else if (a.op === 'give') { const i = s.J.findIndex(j => j.h === +id[2]), j = s.J.splice(i, 1)[0]; s.tr.l--; earn(s, j.p); rep(s, 2); at('cash', j.p); at('great'); }
  else if (a.op === 'spit') { s.st[8]--; s.ro = [0, 0, 0, 0]; at('put'); }
  else if (a.op === 'turn') { s.ro[1] = 0; s.ro[3]++; at('turn'); }
  else if (a.op === 'carve') { const c = s.ro[2], n = c < 4 ? TRAY : c <= 14 ? 6 : 0; s.rp = Math.min(40, s.rp + n); s.ro = null; at(n === TRAY ? 'great' : n ? 'take' : 'burnt'); }
  else if (a.op === 'plate') { const v = s.V.find(v => v.k === 2 && v.p === 1), p = v.v * ROAST_P + 2; s.rp -= v.v; earn(s, p); s.sm[4]++; rep(s, 1); v.p = 2; v.w = 8; at('cash', p); }
  else if (a.op === 'cut') { s.st[8]--; s.st[5] += 12; at('put'); }
  else {
    const g = s.G.find(g => g.tb === n && g.p < 4);
    if (a.op === 'order') { g.p = 2; g.pt = Math.min(100, g.pt + 35); at('order'); }
    else if (a.op === 'serve') {
      const h = held.splice(a.i, 1)[0]; g.sv |= 1 << a.w; if (h[1] === 2) g.q++; g.pt = Math.min(100, g.pt + 25);
      at('serve', h[1] === 2 ? 1 : 0);
      if (g.sv === (1 << g.n) - 1) { g.p = 3; g.w = g.o.includes(8) ? 13 : 7; }
    } else if (a.op === 'bad') { held.splice(a.i, 1); g.pt -= 35; rep(s, -3); at('angry'); }
  }
}
function earn(s, v) { s.m += v; s.te += v; s.sm[0] += v; }
function fetchRaw(s, who, d) {
  const held = s.H[who] || (s.H[who] = []);
  if (!DISH[d] || !canMake(s, d) || held.length >= cap(s)) return;
  NEED[d].forEach(([g, n]) => s.st[g] -= n); held.push([d, 0]); ev(s, 'put', 5, .6);
}
// الكاشير: ch = قديش رجّعنا للزبون
function checkout(s, id, ch) {
  const g = s.G.find(g => g.id === id && g.p === 5); if (!g) return; const y = payOf(s, g), l = layout(s.L), due = y.gave - y.bill;
  ch = Math.max(0, Math.min(y.gave, Number.isFinite(ch) ? ch : 0)); const diff = y.card ? 0 : ch - due;
  const dear = Math.max(...g.o.map(d => over(s, d))), pricey = dear > 1, tip = diff || pricey ? 0 : Math.round(y.bill * (decorScore(s) * .03 + g.q * .08 + g.pt / 100 * .15 + (y.card ? .05 : 0)));
  const v = y.bill - Math.max(0, diff) + tip; s.m += v; s.te += Math.max(0, v); s.sm[0] += v; s.sm[1] += g.n;
  rep(s, diff < 0 ? -2 : dear && Math.random() < dear * .22 ? -1 : 1 + (g.q ? 1 : 0)); g.p = 6; g.w = 5; ev(s, 'cash', l.reg.x, l.reg.z, v); if (diff) ev(s, diff < 0 ? 'short' : 'over', l.reg.x + 1, l.reg.z);
}
// التاجر: q عدد الصناديق، pick = أخذها بإيدك من الدكان
function order(s, q, pick) {
  if (!Array.isArray(q)) return; q = pad(q, GN).map((v, i) => Math.max(0, Math.min(maxBox(s, i, pick === 2), v | 0)));
  if (pick === 2 && sum(q) + sum(s.tr.g) > carBox(s)) return; const c = orderCost(s, q, pick === 2), l = layout(s.L), p = street(l); if (!c || s.m - c < -DEBT || (s.or && !pick)) return;
  if (pick !== 2) q.forEach((v, i) => s.bt[i] += v); s.m -= c; s.ol = q.slice(); s.lg = [[s.d, c, q.reduce((a, b) => a + b, 0)], ...s.lg].slice(0, 5);
  if (pick === 2) { q.forEach((v, i) => s.tr.g[i] += v); ev(s, 'load', p.market.x, l.D + 9); } else if (pick) { q.forEach((v, i) => s.st[i] += v * GOODS[i].b); ev(s, 'goods', p.trade.x, p.trade.z + 1, 0); } else { s.or = [0, [15, 8, 5][s.u[2]], q]; ev(s, 'phone', l.reg.x, l.reg.z); }
}
function unload(s) { if (!s.or || s.or[0] !== 1) return; const p = street(layout(s.L)).truck; s.or[2].forEach((v, i) => s.st[i] += v * GOODS[i].b); s.or = [2, 5, pad([], GN)]; ev(s, 'goods', p.x, p.z); }
// الملحمة: w وزن القطعة بنص الكيلو
function sellMeat(s, id, w) {
  const v = s.V.find(v => v.id === id && v.k === 0 && v.p === 1), p = street(layout(s.L)).meat; if (!v || !Number.isFinite(w)) return; w = r1(Math.max(0, Math.min(s.st[5], w))); if (w < .2) return;
  const e = w - v.v, short = e < -.15, good = Math.abs(e) <= .15, pay = Math.round(MEAT_P * (short ? w : v.v)) + (good ? 2 : 0);
  s.st[5] = r1(s.st[5] - w); s.m += pay; s.te += pay; s.sm[0] += pay; s.sm[4]++; rep(s, short ? -1 : good ? 1 : 0); v.p = short ? 3 : 2; v.w = 7; ev(s, 'cash', p.x, p.z + .8, pay); if (good) ev(s, 'great', p.x, p.z);
}
// الخرفان: go 1 = اتفقنا، 0 = زيد شوي
function haggle(s, id, go) {
  const v = s.V.find(v => v.id === id && v.k === 1 && v.p === 1), p = street(layout(s.L)).pen; if (!v || s.st[8] < 1) return;
  if (go) { s.st[8]--; s.m += v.v; s.te += v.v; s.sm[0] += v.v; s.sm[4]++; rep(s, 1); v.p = 2; v.w = 8; ev(s, 'cash', p.x, p.z + 1, v.v); ev(s, 'baa', p.x, p.z); return; }
  const up = 4 + (Math.random() * 7 | 0); if (v.v + up <= v.x) { v.v += up; v.pt = Math.min(100, v.pt + 15); ev(s, 'order', p.x, p.z); } else if (v.a) { v.p = 3; v.w = 8; ev(s, 'angry', p.x, p.z + 1); } else { v.a = 1; ev(s, 'raw2', p.x, p.z + 1); }
}
const MEAT_P = 8, VAT = ['meat', 'pen', 'roast'];
// السعر الحالي لترقية، أو null إذا وصلت للحد
function price(s, kind, i) {
  if (kind === 'dish') return DISH[i] && !has(s, i) ? DISH[i].u : null;
  if (kind === 'eq') return hasSt(s, i) && s.S[i] < 2 ? EQ_COST[s.S[i]] * (i > 1 ? 1.5 : 1) : null;
  if (kind === 'table') return s.T < TABLE_MAX[s.L - 1] ? tableCost(s.T) : null;
  if (kind === 'expand') return s.L < MAXL ? EXPAND[s.L - 1] : null;
  if (kind === 'up') return UP[i] && s.u[i] < UP[i].c.length ? UP[i].c[s.u[i]] : null;
  if (kind === 'staff') return STAFF[i] && s.em[i] < 2 && !(i > 4 && !s.em[i] && s.L < 3) ? STAFF[i].c[s.em[i]] : null;
  if (kind === 'shop') return SHOPS[i] && !s.sh[i] && (i < 2 || s.sh[1]) ? SHOPS[i].c : null;
  if (kind === 'paint') return PAINT[i] ? s.wo[0] >> i & 1 ? 0 : PAINT[i][2] : null;
  if (kind === 'art') return ART[i] ? s.wo[1] >> i & 1 ? 0 : ART[i][1] : null;
  if (kind === 'floor') return i >= 0 && i <= s.dc[0] ? 0 : null;
  if (kind === 'decor') { const c = DECOR[i] && DECOR[i].c[s.dc[i]]; return c || null; }
  return null;
}
function buy(s, kind, i, pl) {
  const c = price(s, kind, i);
  if (c === null || (c > 0 && s.m < c)) return;
  // التوسيع بيغيّر مكان الباب والكاشير، فلازم المطعم يكون فاضي
  if (kind === 'expand' && (s.G.length || s.V.length || s.or || s.tr.d)) return; if (kind === 'staff' && i === 4 && !s.sh.some(v => v)) return;
  const ids = gains(s, kind, i); if (ids.length) { // كل غرض جديد: المكان اللي انختار، أو الأصلي، أو أقرب فاضي
    const t = after(s, kind, i); t.sk = ids.slice(); for (const id of ids) { t.sk.shift(); const w = Array.isArray(pl) && pl.find(p => Array.isArray(p) && p[0] === id), b = basePos(s, id); delete t.ps[id]; if (w && !placeErr(t, id, w[1], w[2])) t.ps[id] = [r2(w[1]), r2(w[2])]; else if (w || placeErr(t, id, b[0], b[1])) { const q = findSpot(t, id); if (!q) return; t.ps[id] = q; } } s.ps = t.ps; for (const e of s.E) if (e) e.k = '';
  }
  s.m -= c;
  if (kind === 'dish') { s.D |= 1 << i; NEED[i].forEach(([g, n]) => s.st[g] += n * 3); } else if (kind === 'eq') s.S[i]++; else if (kind === 'table') s.T++;
  else if (kind === 'staff') s.em[i]++; else if (kind === 'expand') { const od = layout(s.L).D; s.L++; const nd = layout(s.L).D; for (const k in s.ps) if (s.ps[k][1] > od) s.ps[k] = [s.ps[k][0], r2(s.ps[k][1] + nd - od)]; settle(s); const t = s.tr; s.tr = { ...parkCar(s), g: t.g, l: t.l }; s.E = []; } else if (kind === 'up') s.u[i]++; else if (kind === 'shop') { s.sh[i] = 1; if (i) s.st[8] = Math.min(PEN_MAX, s.st[8] + (i === 1 ? 2 : 1)); else s.st[5] += 10; }
  else if (kind === 'paint') { s.wl[0] = i; s.wo[0] |= 1 << i; } else if (kind === 'art') { s.wl[1] = i; s.wo[1] |= 1 << i; } else if (kind === 'floor') s.fl = i;
  else { s.dc[i]++; if (i === 0) s.fl = s.dc[0]; }
  const l = layout(s.L); ev(s, 'buy', l.W / 2, l.D / 2); return true;
}
function startDay(s) {
  if (s.ph === 1) return;
  if (s.ph === 2) s.d++;
  s.by = null; s.bl = []; s.ph = 1; s.tm = DAY_LEN; s.sp = 2; s.sm = [0, 0, 0, 0, 0, 0, 0]; s.vs = [6, 9, 5]; s.J = []; s.jt = 25; if (s.au && !s.or && s.ol.some(v => v)) order(s, s.ol, 0);
  if (s.m < -20 && !DISH.some((_, i) => canMake(s, i)) && !s.or) { s.st[0] += 8; s.st[1] += 4; ev(s, 'gift', 7.9, 5); }
  ev(s, 'bell', layout(s.L).door.x, layout(s.L).D);
}
function command(s, who, a) {
  const [, type, x, y] = a;
  if (s.by && s.by !== who && ['s', 'b', 'mv', 'fi'].includes(type) && s.ph === 2) return; // واحد عم يتسوق، والباقي بيشوفوا وبيستنوا دورهم
  if (type === 'sh') { if (s.ph === 2 && x) { if (!s.by) s.by = who; } else if (s.by === who) s.by = null; return; }
  if (type === 'i' && typeof x === 'string') interact(s, who, x, y);
  else if (type === 'g') fetchRaw(s, who, x);
  else if (type === 'b') { if (buy(s, x, y, a[4])) s.bl = [...(s.bl || []), [++s.bn || (s.bn = 1), who, String(x), y | 0]].slice(-8); }
  else if (type === 'mv' && typeof x === 'string' && Array.isArray(y)) { if (itemsOf(s).includes(x) && !inUse(s, x) && !placeErr(s, x, y[0], y[1])) { s.ps[x] = [r2(y[0]), r2(y[1])]; for (const e of s.E) if (e) e.k = ''; ev(s, 'put', y[0], y[1]); } }
  else if (type === 's') startDay(s);
  else if (type === 'p') checkout(s, x, y); else if (type === 'o') { if (y !== 2 || s.tr.d === who) order(s, x, y); } else if (type === 'm') sellMeat(s, x, y); else if (type === 'h') haggle(s, x, y);
  else if (type === 'fi') { if (s.em[x]) { s.em[x] = 0; delete s.H['e' + x]; for (const n in s.W) if (s.W[n][0] === 'e' + x) delete s.W[n]; } }
  else if (type === 'v') { const t = s.tr, q = street(layout(s.L)); if (x && s.u[2] && !t.d) t.d = who; else if (!x && t.d === who) { t.d = 0; if (Array.isArray(y) && y.every(Number.isFinite)) { t.x = Math.max(q.x0 + 3, Math.min(q.x1 - 3, y[0])); t.z = Math.max(q.r0, Math.min(q.r1, y[1])); t.r = y[2] > 0 ? Math.PI / 2 : -Math.PI / 2; } } }
  else if (type === 'au') s.au = x ? 1 : 0; else if (type === 'pr' && DISH[x]) { const v = s.pr[x] + (y > 0 ? 1 : -1), p = DISH[x].p + v * pstep(x); if (p >= DISH[x].p * .5 && p <= DISH[x].p * 2.5) s.pr[x] = v; }
}
// طريق الزبون لنقطة: بيلف حول الأغراض
const walkTo = (s, from, x, z) => { const p = route(s, { x: from[0], z: from[1] }, (a, b) => Math.hypot(a - x, b - z) < .45) || []; p.push([x, z]); return p; };
function walkTime(s, tb) { const p = tablePos(s, tb), D = layout(s.L).D; let a = [7.9, D + 3], d = 1; for (const b of walkTo(s, a, p.x + .9, p.z)) { d += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } return d / 2.6; }

// ---------- المكان: شو مسدود وشو بينمشى عليه ----------
const solids = s => { const l = layout(s.L), a = [[4.35, 0, 5.65, 1.1], [3.3, l.D - .85, 3.9, l.D], [5.34, 2.35, 6.06, 5.4], [l.reg.x - .42, l.reg.z - .75, l.reg.x + .42, l.reg.z + .75], [5.6, 0, 5.85, 1.1], [5.6, 5.4, 5.85, l.D - 3.6], [5.78, l.D - .55, 6.62, l.D]]; itemsOf(s).forEach(id => { if (id[0] === 'r') return; const [x, z] = posOf(s, id), [u, v] = id[0] === 't' ? [.5, .5] : id[0] === 'p' ? [.2, .2] : id[0] === 'm' ? [2, .95] : sizeOf(id); a.push([x - u, z - v, x + u, z + v]); });
  const q = street(l), D = l.D, W = l.W; a.push([-.35, D - .02, 7.0, D + .32], [8.8, D - .02, W + .35, D + .32], [-.45, -9, -.01, D + .3], [W + .01, -9, W + .95, D + .3]); // جدران المطعم
  a.push(...(s.sh[0] ? [[-8.4, -9, 0, D - 3.2], [-9, -9, -7.95, D + .3], [-6.65, D - .38, -2.75, D + .38]] : [[-9, -9, 0, D + .4]]), [-45, -9, -8.3, D + .3], [W + .9, -9, W + 5.8, D + .34], [W + 5.6, -9, W + 14, D + .25], [W + 13.9, -9, W + 60, D + .35]);
  if (!s.dc[2]) [6.45, 9.4].forEach(x => a.push([x - .2, D + .6, x + .2, D + 1])); if (s.or && s.or[0] === 1) a.push([q.truck.x - 1.95, q.truck.z - .8, q.truck.x + 1.95, q.truck.z + .8]); if (s.u[2] && !s.tr.d) a.push([s.tr.x - 1.95, s.tr.z - .8, s.tr.x + 1.95, s.tr.z + .8]); return a; };
function isFree(s, x, z, sol) { const l = layout(s.L), r = .27, q = street(l); if (z > l.D - 3.2 && (x < 0 || x > l.W || z > l.D - r) ? x < q.x0 || x > q.x1 || z > q.z1 : x < r || z < r || x > l.W - r) return false; return !sol.some(b => x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r); }
// أقصر طريق على مربعات 40 سم. ok(x,z) = وصلنا
let gridK = '', grid = null; const GC = .4, GX = -11;
const nearT = t => { const tb = t.id[0] === 't' && t.id.length < 4 && t.id !== 'tr'; return (x, z) => Math.hypot(Math.max(0, Math.abs(x - t.x) - (t.hx || t.h)), Math.max(0, Math.abs(z - t.z) - t.h)) < .55 && (!tb || Math.abs(x - t.x) < .45); };
// هل بينوصل لكل إشي من الباب؟
function reachable(s) {
  const l = layout(s.L), sol = mesh2(s), { w, h, f } = grid, seen = new Uint8Array(f.length), X = c => GX + c % w * GC, Z = c => (c / w | 0) * GC; let st = -1, bd = 1; for (let c = 0; c < f.length; c++) if (f[c]) { const d = Math.hypot(X(c) - 7.9, Z(c) - l.D - 1.4); if (d < bd) { bd = d; st = c; } } if (st < 0) return false;
  const qu = [st]; seen[st] = 1; for (let i = 0; i < qu.length; i++) { const c = qu[i], x = c % w; for (const n of [x > 0 ? c - 1 : -1, x < w - 1 ? c + 1 : -1, c - w, c + w]) if (n >= 0 && n < f.length && f[n] && !seen[n]) { seen[n] = 1; qu.push(n); } }
  const pts = qu.map(c => [X(c), Z(c)]), any = ok => pts.some(p => ok(p[0], p[1])), at = (x, z, r) => any((a, b) => Math.hypot(a - x, b - z) < r);
  return at(5.4, l.reg.z, .4) && at(7.35, l.reg.z - .2, .4) && targets(s).every(t => t.id === 'car' || t.id === 'truck' || t.id[0] === 'g' || any(nearT(t))) && range(s.T, i => tablePos(s, i)).every((p, i) => (s.sk && s.sk.includes('t' + i)) || (at(p.x - .9, p.z, .45) && at(p.x + .9, p.z, .45)));
}
function mesh2(s) { // مربعات المشي، محفوظة لحد ما يتغير المكان
  const sol = solids(s), k = s.L + JSON.stringify(sol), l = layout(s.L); if (k !== gridK) { const w = Math.ceil((l.W + 31) / GC), h = Math.ceil((l.D + 6.6) / GC), f = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) f[j * w + i] = isFree(s, GX + i * GC, j * GC, sol) ? 1 : 0; grid = { w, h, f }; gridK = k; } return sol;
}
function route(s, e, ok) {
  const sol = mesh2(s);
  const { w, h, f } = grid, X = c => GX + c % w * GC, Z = c => (c / w | 0) * GC; let st = -1, bd = 9; for (let c = 0; c < f.length; c++) if (f[c]) { const d = Math.hypot(X(c) - e.x, Z(c) - e.z); if (d < bd) { bd = d; st = c; } } if (st < 0) return null;
  const from = new Int32Array(f.length).fill(-1), qu = [st]; from[st] = st; let end = -1;
  for (let i = 0; i < qu.length; i++) { const c = qu[i]; if (ok(X(c), Z(c))) { end = c; break; } const x = c % w, z = c / w | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const u = x + a, v = z + b, n = v * w + u; if (u < 0 || v < 0 || u >= w || v >= h || !f[n] || from[n] >= 0 || (a && b && (!f[z * w + u] || !f[v * w + x]))) continue; from[n] = c; qu.push(n); } }
  if (end < 0) return null; const p = []; for (let c = end; c !== st; c = from[c]) p.unshift([X(c), Z(c)]); if (!p.length || bd > .3) p.unshift([X(st), Z(st)]);
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .2); for (let i = 1; i < n; i++) if (!isFree(s, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, sol)) return false; return true; };
  const out = []; let at = [e.x, e.z]; for (let i = 0; i < p.length;) { let j = Math.min(p.length - 1, i + 24); while (j > i && !clear(at, p[j])) j--; out.push(p[j]); at = p[j]; i = j + 1; } return out;
}

// ---------- الموظفين ----------
const hands = s => s.em.filter(v => v).length;
const demand = (s, skip) => { const need = []; s.G.forEach(g => g.p === 2 && g.o.forEach((d, i) => !(g.sv >> i & 1) && need.push(d))); for (const k in s.H) if (k !== skip) for (const h of s.H[k]) if (h[1] < 3) { const i = need.indexOf(h[0]); if (i >= 0) need.splice(i, 1); } return need; };
function post(s, i) { const l = layout(s.L), q = street(l); if (i > 4) return [[3, 4.6], [7.4, 6.2], [12.4, 4]][i - 5]; return i === 4 ? s.sh[0] ? [q.meat.x, l.D - 1] : [q.pen.x, l.D + .9] : [[3, 3.4], [7.4, 4], [5.4, l.D - 1.3], [10.85, 4]][i]; }
// شو لازم يعمل هلأ: [هدف، تنفيذ، ثواني شغل، مكان الوقفة]
function think(s, i) {
  const me = 'e' + i, h = s.H[me] || (s.H[me] = []), it = h[0], go = (id, t = .7) => { const a = describe(s, h, id); return a ? [id, () => interact(s, me, id, 1), t] : null; }, l = layout(s.L), q = street(l);
  const wants = d => s.G.find(g => g.p === 2 && g.o.some((o, j) => o === d && !(g.sv >> j & 1))), shelf = () => { const c = s.C.indexOf(0); return c >= 0 ? go('c' + c) : null; };
  const J = ROLE[i], twin = s.E.find((e, j) => e && j !== i && ROLE[j] === J && s.em[j]), mine = id => !(twin && twin.k === id && twin.j);
  if (J < 2 && it) {
    if (it[1] > 2) return go('bin'); if (it[1] === 0) return go('k' + DISH[it[0]].st);
    const g = wants(it[0]); if (J === 1 && g) return go('t' + g.tb); return shelf() || (g ? go('t' + g.tb) : go('bin'));
  }
  if (J === 0) {
    for (let k = 0; k < ST.length; k++) if (mine('k' + k) && s.K[k].some(c => quality(c[0], c[1]) < 4)) return go('k' + k);
    const next = () => { const need = demand(s); for (const c of [...s.K.flat(), ...s.C.filter(Boolean)]) { const j = need.indexOf(c[0]); if (j >= 0) need.splice(j, 1); } const busy = k => s.K[k].length + Object.values(s.H).flat().filter(h => h[1] === 0 && DISH[h[0]].st === k).length; return need.find(d => canMake(s, d) && busy(DISH[d].st) <= s.S[DISH[d].st]); };
    return next() === undefined ? null : ['sup', () => { const d = next(); if (d !== undefined) fetchRaw(s, me, d); }, .8];
  }
  if (J === 1) {
    const need = demand(s), c = s.C.findIndex((x, n) => x && need.includes(x[0]) && mine('c' + n)), g = s.G.filter(g => g.p === 1 && mine('t' + g.tb)).sort((a, b) => a.pt - b.pt)[0]; if (g && (c < 0 || g.pt < 60)) return go('t' + g.tb); return c >= 0 ? go('c' + c) : null;
  }
  if (J === 2) { const g = s.G.find(g => g.p === 5); return g ? ['reg', () => { const y = payOf(s, g); checkout(s, g.id, y.gave - y.bill); }, 2.2, post(s, 2)] : null; }
  if (J === 3) { for (let n = 0; n < s.T; n++) if (s.dt >> n & 1 && (!s.W[n] || s.W[n][0] === me) && mine('t' + n)) return go('t' + n, WIPE + .6); return s.or && s.or[0] === 1 ? go('truck', 1.5) : null; }
  const R = s.ro, V = k => s.V.find(v => v.k === k && v.p === 1), rs = [q.roast.x, l.D + .9], pit = () => go('roast', 1) && ['roast', () => { const a = describe(s, h, 'roast'); if (a && a.op !== 'trade') interact(s, me, 'roast', 1); }, 1, rs];
  if (R && (R[0] >= ROAST_T || R[1] > 8)) return pit();
  const m = V(0), sh = V(1), r = V(2); if (m && s.st[5] >= m.v) return ['meat', () => sellMeat(s, m.id, m.v), 2, [q.meat.x, l.D - 1]];
  if (r && s.rp >= r.v) return pit(); if (sh && s.st[8] > 0) return ['pen', () => haggle(s, sh.id, 1), 2, [q.pen.x, l.D + .9]];
  return s.sh[2] && !R && s.ph === 1 && s.rp < TRAY && s.st[8] > 0 ? pit() : null;
}
function staffStep(s, dt) {
  for (const e of s.E) if (e && e.wk && !e.j) e.wk = 0; // بعد ما ينتقل المضيف
  for (const n in s.W) { const q = /^e\d$/.test(s.W[n][0]) && +s.W[n][0][1]; if (q !== false && !(s.em[q] && s.E[q] && s.E[q].wk)) delete s.W[n]; }
  for (let i = 0; i < SN; i++) {
    if (!s.em[i]) { if (s.E[i]) { s.E[i] = null; delete s.H['e' + i]; } continue; }
    const l = layout(s.L), e = s.E[i] || (s.E[i] = { x: 7.9, z: l.D - .6, r: Math.PI, mv: 0 }), lv = s.em[i]; e.cd = (e.cd || 0) - dt;
    if (e.cd <= 0 && !e.wk) {
      e.cd = .4; const j = think(s, i), k = j ? j[0] : '-'; e.j = j;
      if (k !== e.k || !e.p) {
        e.k = k; const t = j && targets(s).find(t => t.id === j[0]), sp = j ? j[3] : post(s, i);
        e.p = route(s, e, sp ? (x, z) => Math.hypot(x - sp[0], z - sp[1]) < .3 : nearT(t));
        if (!e.p) { e.p = []; if (j) { const o = post(s, i); if (isFree(s, o[0], o[1], solids(s))) { e.x = o[0]; e.z = o[1]; } } } e.f = t ? [t.x, t.z] : null;
      }
    }
    let left = dt * (lv > 1 ? 3.2 : 2.4) * (e.z > l.D || e.x < 0 ? 1.45 : 1); e.mv = 0;
    while (e.p && e.p.length && left > 0) { const [x, z] = e.p[0], a = x - e.x, b = z - e.z, d = Math.hypot(a, b); if (d > .01) e.r = Math.atan2(a, b); if (d <= left) { e.x = x; e.z = z; left -= d; e.p.shift(); } else { e.x += a / d * left; e.z += b / d * left; left = 0; } e.mv = 1; }
    if (!e.mv && e.j) { if (e.f) e.r = Math.atan2(e.f[0] - e.x, e.f[1] - e.z); e.wk = (e.wk || 0) + dt; const need = e.j[2] / (lv > 1 ? 1.6 : 1), tn = ROLE[i] === 3 && /^t\d/.test(e.j[0]) ? e.j[0].slice(1) : ''; if (tn && (!s.W[tn] || s.W[tn][0] === 'e' + i)) { if (e.wk > need) delete s.W[tn]; else s.W[tn] = ['e' + i, (1 - e.wk / need) * WIPE]; } if (e.wk > need) { e.wk = 0; const f = e.j[1]; e.j = null; e.p = null; e.cd = .1; f(); } }
  }
}

function step(s, dt, players) {
  s.t += dt;
  s.K.forEach((slots, k) => slots.forEach(c => {
    const was = quality(c[0], c[1]); c[1] += dt * (c[1] < DISH[c[0]].t ? cookRate(s, k) : 1);
    const q = quality(c[0], c[1]);
    if (was !== q && (q === 3 || was === 4)) ev(s, q === 3 ? 'fire' : 'ding', ...posOf(s, 'k' + k));
  }));
  if (s.or) { const o = s.or, p = street(layout(s.L)).truck; o[1] -= dt; if (o[0] === 0 && o[1] <= 0) { o[0] = 1; o[1] = 45; ev(s, 'truck', p.x, p.z); } else if (o[0] === 1 && o[1] <= 0) unload(s); else if (o[0] === 2 && o[1] <= 0) s.or = null; }
  // زباين الملحمة والخرفان
  for (const v of s.V) { v.w -= dt; if (v.p === 0 && v.w <= 0) v.p = 1; else if (v.p === 1) { v.pt -= dt * 1.5; if (v.pt <= 0) { v.p = 3; v.w = 8; rep(s, -1); const p = street(layout(s.L))[VAT[v.k]]; ev(s, 'angry', p.x, p.z + 1); } } }
  s.V = s.V.filter(v => v.p < 2 || v.w > 0);
  if (s.ph === 1 && s.tm > 0) for (let k = 0; k < 3; k++) if (s.sh[k] && [s.st[5] >= 2, s.st[8] > 0, s.rp > 0][k] && (s.vs[k] -= dt) <= 0) {
    s.vs[k] = [24, 34, 15][k] * (.8 + Math.random() * .5); if (s.V.filter(v => v.k === k && v.p < 2).length > 1) continue; const b = 58 + (Math.random() * 16 | 0);
    s.V.push({ id: s.ni++, k, lk: Math.random() * 1e4 | 0, p: 0, w: 4, pt: 100, v: k === 1 ? b : k ? Math.min(s.rp, 1 + (Math.random() * 4 | 0)) : 1 + (Math.random() * 5 | 0), x: k === 1 ? b + (Math.random() * 30 | 0) : 0, a: 0 });
  }
  if (s.ro) { const R = s.ro, was = R[0]; R[0] += dt; R[1] = s.u[4] ? 0 : R[1] + dt; const c = R[2]; if (R[1] > 16) R[2] += dt; const p = street(layout(s.L)).roast; if (was < ROAST_T && R[0] >= ROAST_T) ev(s, 'ding', p.x, p.z); if (c < 4 && R[2] >= 4) ev(s, 'fire', p.x, p.z); }
  if (s.ph === 1 && s.sh[2] && s.u[2]) { // طلبات ذبايح بالتلفون
    for (const j of s.J) { j.t -= dt; if (j.t <= 0) rep(s, -1); } s.J = s.J.filter(j => j.t > 0);
    if (s.tm > 75 && (s.jt -= dt) <= 0) { s.jt = 50 + Math.random() * 30; const f = HOMES.map((_, i) => i).filter(i => !s.J.some(j => j.h === i)); if (s.J.length < 2) { const h = f[Math.random() * f.length | 0]; s.J.push({ h, t: 160, p: 220 + 10 * (Math.random() * 7 | 0) }); const r = layout(s.L).reg; ev(s, 'job', r.x, r.z); } }
  }
  staffStep(s, dt);
  for (const n in s.W) { const w = s.W[n]; if (!/^e\d$/.test(w[0]) && (w[1] -= dt) <= 0) { delete s.W[n]; s.dt &= ~(1 << n); const p = tablePos(s, +n); ev(s, 'clean', p.x, p.z); } }
  if (s.ph === 1) {
    s.tm -= dt; s.sp -= dt;
    if (s.tm > 0 && s.sp <= 0) {
      const free = []; for (let i = 0; i < s.T; i++) if (!(s.dt >> i & 1) && !s.G.some(g => g.tb === i && g.p < 4)) free.push(i);
      const crowd = [1.35, 1, .72][Math.min(3, Math.max(1, players + (hands(s) > 1) + (hands(s) > 3))) - 1];
      if (free.length && DISH.some((_, i) => canMake(s, i))) {
        const menu = DISH.flatMap((_, i) => canMake(s, i) ? Array(Math.max(1, Math.min(24, Math.round(10 * Math.exp(-.3 * over(s, i) - .6 * Math.min(0, markup(s, i))))))).fill(i) : []), all = DISH.map((_, i) => i).filter(i => canMake(s, i)), dear = all.reduce((t, i) => t + over(s, i) + Math.min(0, markup(s, i)) * 3, 0) / all.length, n = Math.random() < .25 + .08 * s.L ? 2 : 1, o = [];
        for (let i = 0; i < n; i++) o.push(menu[Math.random() * menu.length | 0]);
        const tb = free[Math.random() * free.length | 0];
        s.G.push({ id: s.ni++, tb, n, lk: Math.random() * 1e4 | 0, p: 0, w: walkTime(s, tb), pt: 100, o, sv: 0, q: 0 });
        s.sp = 1.15 * Math.max(4.5 - Math.max(0, s.T - 12) * .12, (17 - s.T * .9 - s.r * .06)) * Math.max(.75, 1 + .14 * dear) * crowd * (.8 + Math.random() * .4);
      } else s.sp = 1.5;
    }
    if (s.tm <= 0) { s.tm = 0; if (!s.G.length && !s.V.some(v => v.p < 2)) { s.ph = 2; s.bt = pad([], GN); GOODS.forEach((g, i) => { if (g.f) { const v = Math.floor(s.st[i] * [.3, .12, 0][s.u[6]]); s.st[i] -= v; s.sm[6] += v; } }); const w = wages(s); s.sm[5] = w; s.m = Math.max(Math.min(s.m, -DEBT), s.m - w); ev(s, 'bell', 7.9, layout(s.L).D); } }
  }
  const calm = .9 * (1 - Math.min(.35, decorScore(s) * .025)) * (1 + .55 * darkness(s));
  for (const g of s.G) {
    if (g.p === 0) { g.w -= dt; if (g.w <= 0) g.p = 1; }
    else if (g.p === 1 || g.p === 2 || g.p === 5) {
      g.pt -= dt * calm * (g.p === 2 ? (g.n > 1 ? 1.05 : 1.3) : g.p === 5 ? 1.3 : 2);
      if (g.pt <= 0) {
        const p = tablePos(s, g.tb), l = layout(s.L);
        if (g.p === 5) ev(s, 'angry', l.reg.x + 1, l.reg.z); else ev(s, 'angry', p.x, p.z);
        if (g.p === 2 && g.sv) s.dt |= 1 << g.tb;
        g.pt = 0; g.p = 7; g.w = 6; rep(s, -4); s.sm[2]++;
      }
    } else if (g.p === 3) { g.w -= dt; if (g.w <= 0) { g.p = 4; g.w = walkTime(s, g.tb) * .8; g.pt = Math.max(g.pt, 75); s.dt |= 1 << g.tb; } }
    else if (g.p === 4) { g.w -= dt; if (g.w <= 0) g.p = 5; }
    else g.w -= dt;
  }
  s.G = s.G.filter(g => g.p < 6 || g.w > 0);
}
// نسخة مضغوطة للإرسال (الحد 4KB)
const r1 = v => Math.round(v * 10) / 10;
const r2 = v => Math.round(v * 100) / 100;
const pack = s => ({ ...s, W: Object.fromEntries(Object.entries(s.W).map(([n, w]) => [n, [w[0], r1(w[1])]])), E: s.E.map(e => e ? [r2(e.x), r2(e.z), r2(e.r), e.mv, e.wk ? 1 : 0] : 0), ro: s.ro && s.ro.map(r1), jt: r1(s.jt), J: s.J.map(j => ({ ...j, t: Math.round(j.t) })), t: r1(s.t), tm: r1(s.tm), sp: r1(s.sp), m: Math.round(s.m), or: s.or && [s.or[0], r1(s.or[1]), s.or[2]], vs: s.vs.map(r1), V: s.V.map(v => [v.id, v.k, v.lk, v.p, r1(v.w), Math.round(v.pt), v.v, v.x, v.a]), K: s.K.map(k => k.map(c => [c[0], r1(c[1])])),
  G: s.G.map(g => [g.id, g.tb, g.n, g.lk, g.p, r1(g.w), Math.round(g.pt), g.o, g.sv, g.q]) });
// حالة من نسخة أقدم: كمّل الناقص
const fill = s => { while (s.K.length < ST.length) s.K.push([]); s.S = pad(s.S, ST.length); s.W = s.W || {}; s.ps = cleanPs(s.ps); s.em = pad(s.em, SN); s.sh = pad(s.sh, 3); s.u = pad(s.u, 7); s.bt = pad(s.bt, GN); s.st = pad(s.st, GN); s.pr = pad(s.pr, DISH.length); s.ol = pad(s.ol, GN); s.vs = pad(s.vs, 3, 9); s.sm = pad(s.sm, 7); s.J = s.J || []; s.ro = s.ro || null; s.rp = s.rp || 0; s.jt = Number.isFinite(s.jt) ? s.jt : 30; s.tr = s.tr || parkCar(s); s.tr.g = pad(s.tr.g, GN); if (s.or) s.or[2] = pad(s.or[2], GN); return s; };
const unpack = o => fill({ ...JSON.parse(JSON.stringify(o)), E: (o.E || []).map(e => e ? { x: e[0], z: e[1], r: e[2], mv: e[3], wk: e[4] ? .01 : 0 } : null), V: o.V.map(v => ({ id: v[0], k: v[1], lk: v[2], p: v[3], w: v[4], pt: v[5], v: v[6], x: v[7], a: v[8] })), G: o.G.map(g => ({ id: g[0], tb: g[1], n: g[2], lk: g[3], p: g[4], w: g[5], pt: g[6], o: [...g[7]], sv: g[8], q: g[9] })) });
if (typeof module !== 'undefined') module.exports = { DISH, newState, step, command, describe, pack, unpack, targets, quality, layout, tablePos, price, cap, buy, saveOf, KPOS, NEED, GOODS, payOf, canMake, orderCost, street, priceOf, STAFF, wages, solids, isFree, itemsOf, basePos, posOf, placeErr, findSpot, settle, gains, after, HOMES, homeX, WIPE, ROAST_T, TRAY, mkt, maxBox, storeCap, costOf, fair, over, portions, EXPAND, TABLE_MAX, kdoors, UP, DECOR };
