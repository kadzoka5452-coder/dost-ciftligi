'use strict';
/* =========================================================
   Kümes ve ahır içi, hayvanların içeri/dışarı rutini,
   yemlik ve hayvan mutluluğu
   ========================================================= */
Object.assign(PDEF, { nest: { fw: 1, fh: 1, solid: 1 }, trough: { fw: 4, fh: 1, solid: 1 }, stall: { fw: 1, fh: 1, solid: 1 }, haybale: { fw: 1, fh: 1, solid: 1 } });
const RANCH = { coop: { map: 'in_coop', roam: { x0: 2, y0: 5, x1: 9, y1: 7 }, trough: [3, 3], exit: 6 }, barn: { map: 'in_barn', roam: { x0: 2, y0: 6, x1: 11, y1: 8 }, trough: [4, 4], exit: 7 } };
function buildRanchSprites() {
  const D = (k, w, h, fn) => { PSPR[k] = mk(w, h, fn, OUTC); };
  D('nest', 16, 16, g => { sR(g, 1, 6, 14, 9, '#9b6534'); sR(g, 1, 6, 14, 2, '#c48a52'); sE(g, 8, 8, 6, 2.5, '#e8c860'); for (let x = 3; x < 14; x += 2) sR(g, x, 7, 1, 2, '#c8a040'); });
  D('trough', 64, 16, g => { sR(g, 1, 4, 62, 11, '#7a4a24'); sR(g, 3, 5, 58, 6, '#4a2a14'); sR(g, 1, 4, 62, 1, '#a8703c'); for (const x of [2, 60]) sR(g, x, 13, 2, 3, '#5a3a1a'); });
  D('stall', 16, 26, g => { sR(g, 6, 2, 4, 23, '#7a4a24'); sR(g, 6, 2, 4, 2, '#a8703c'); sR(g, 0, 10, 16, 3, '#9b6534'); sR(g, 0, 18, 16, 3, '#9b6534'); });
  D('haybale', 16, 16, g => { sR(g, 1, 4, 14, 11, '#e8c860'); for (let x = 2; x < 15; x += 2) sR(g, x, 5, 1, 9, '#c8a040'); sR(g, 1, 7, 14, 1, '#8a5a2e'); sR(g, 1, 11, 14, 1, '#8a5a2e'); });
}
function buildRanchMaps() {
  let m = room('in_coop', 12, 9, { name: 'Kümes', wallCol: '#b88a5a', wallSt: 'plank', floorSt: 'dark', exit: 6, to: 'farm', out: [12, 11], seed: 31, wins: [8], rugs: [[2, 5, 9, 7, '#c8a050']] });
  for (let x = 1; x <= 10; x += 2) addProp(m, 'nest', x, 2);
  addProp(m, 'trough', 3, 3); addAct(m, 3, 3, 6, 3, 'trough'); addProp(m, 'haybale', 10, 4); addProp(m, 'haybale', 10, 5); addProp(m, 'bucket', 1, 6);
  m.wd = [['w_cal', 3]]; m.roam = RANCH.coop.roam;
  m = room('in_barn', 14, 10, { name: 'Ahır', wallCol: '#a86a4a', wallSt: 'plank', floorSt: 'dark', exit: 7, to: 'farm', out: [38, 10], seed: 32, wins: [3, 10], rugs: [[2, 6, 11, 8, '#c8a050']] });
  for (const x of [2, 5, 8, 11]) addProp(m, 'stall', x, 3);
  addProp(m, 'trough', 4, 4); addAct(m, 4, 4, 7, 4, 'trough'); addProp(m, 'haybale', 12, 5); addProp(m, 'haybale', 12, 6); addProp(m, 'haybale', 1, 8); addProp(m, 'bucket', 1, 5);
  m.wd = [['w_tools', 6]]; m.roam = RANCH.barn.roam;
}
const homeOf = k => (ANIMALS[k] || ANIMALS.chicken).home;
const animalMap = a => a.in ? RANCH[homeOf(a.k)].map : 'farm';
function doorOf(k) { const p = PLOTS[k], d = BLD[k] ? BLD[k].door : Math.floor(p.w / 2); return [p.x + (p.flip ? p.w - 1 - d : d), p.y]; }
function isDoor(k, x, y) { if (!RANCH[k] || !(W && W.built && W.built[k])) return false; const [dx, dy] = doorOf(k); return x === dx && y === dy; }
// kapı ışınlanmalarını binanın yerine göre güncelle
function syncRanch() {
  if (!W || !MAPS.farm || !MAPS.in_coop) return;
  const key = ['coop', 'barn'].map(k => W.built && W.built[k] ? doorOf(k).join(',') + (PLOTS[k].flip ? 'f' : '') : '-').join('|');
  if (syncRanch.k === key) return; syncRanch.k = key;
  const fm = MAPS.farm; for (const wk of fm._rw || []) delete fm.warps[wk]; fm._rw = [];
  for (const k of ['coop', 'barn']) {
    if (!(W.built && W.built[k])) continue;
    const [dx, dy] = doorOf(k), R = RANCH[k], im = MAPS[R.map];
    fm.warps[K(dx, dy)] = { to: R.map, tx: R.exit, ty: im.h - 2, dir: 3 }; fm._rw.push(K(dx, dy));
    im.warps[K(R.exit, im.h - 1)] = { to: 'farm', tx: dx, ty: dy + 1, dir: 0 };
  }
}
// host: hayvanlar akşam içeri, sabah dışarı
function ranchTick() {
  if (role !== 'host' || !W) return;
  syncRanch();
  const night = W.time >= 1080 || W.time < 420, bad = badWeather() || seasonOf(W.day) === 3;
  for (const a of W.animals) {
    const h = homeOf(a.k); if (!RANCH[h]) { a.in = false; continue; }
    const want = !!(W.built && W.built[h]) && (night || bad);
    if (!!a.in !== want) { a.in = want; const p = roamOf(a.k, a); a.x = ri(p.x0, p.x1) + .5; a.y = ri(p.y0, p.y1) + .5; a.rx = a.x; a.ry = a.y; a.wait = 1; a.mood = a.mood ?? 60; if (!want && !bad) a.mood = Math.min(100, a.mood + 2); }
  }
}
// host: yeni günde yemlik, mutluluk ve ürün
function ranchDay(an, A) {
  an.mood = an.mood ?? 60;
  W.trough = W.trough || {};
  if (!an.fed && W.trough[A.home] > 0) { W.trough[A.home]--; an.fed = 1; }
  an.mood = Math.max(0, Math.min(100, an.mood + (an.fed ? 6 : -18) + (an.pt === W.day - 1 || an.pt === W.day ? 0 : -6)));
  if (an.fed && (an.c = (an.c || 0) + 1) >= A.every) {
    an.c = 0;
    if (!(an.mood < 25 && Math.random() < .5)) { const n = an.mood >= 80 && Math.random() < .35 ? 2 : 1; W.drops.push({ id: W.nid++, map: animalMap(an), x: an.x + (Math.random() - .5) * .6, y: an.y + .4, item: A.prod, n }); }
  }
  an.fed = 0;
}
const moodFace = m => m >= 80 ? '😍 Çok mutlu' : m >= 55 ? '😊 Mutlu' : m >= 30 ? '😐 Durgun' : '😢 Mutsuz';
function petBonus(an) { if (an.pt !== W.day) { an.pt = W.day; an.mood = Math.min(100, (an.mood ?? 60) + 12); } }
// istemci: yemlik
function troughCtx(m) {
  const k = m.id === 'in_coop' ? 'coop' : 'barn', cap = W.animals.filter(a => homeOf(a.k) === k).length, cur = (W.trough && W.trough[k]) || 0, id = selId();
  if (id === 'hay') return { e: '🌾', fn: () => { const need = Math.max(0, cap - cur); if (!need) return toast(`🌾 Yemlik dolu (${cur}/${cap})`); act({ k: 'trough', b: k, n: Math.min(need, invCount('hay')) }); } };
  return { e: '🪣', fn: () => toast(`🪣 Yemlik: ${cur}/${cap} saman. Elinde saman varken bas, hayvanlar ertesi sabah kendiliğinden yesin.`) };
}
function troughAction(a, r) { if (!RANCH[a.b]) return; const n = Math.max(0, a.n | 0); if (!n) return; W.trough = W.trough || {}; W.trough[a.b] = (W.trough[a.b] || 0) + n; r.give.hay = (r.give.hay || 0) - n; r.msg = `🌾 Yemliğe ${n} saman koydun`; r.ok = true; dirty = true; }
function drawRanch(g, m, now) {
  const k = m.id === 'in_coop' ? 'coop' : m.id === 'in_barn' ? 'barn' : null; if (!k) return;
  const cur = (W.trough && W.trough[k]) || 0, [tx, ty] = RANCH[k].trough, cap = Math.max(1, W.animals.filter(a => homeOf(a.k) === k).length);
  const fill = Math.min(1, cur / cap); if (fill <= 0) return;
  g.fillStyle = '#e8c860'; g.fillRect(tx * T + 3, ty * T + T - 11, Math.round(58 * fill), 5); g.fillStyle = '#c8a040'; for (let x = 0; x < 58 * fill; x += 3) g.fillRect(tx * T + 3 + x, ty * T + T - 12, 1, 2);
}
