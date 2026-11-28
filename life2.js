'use strict';
/* =========================================================
   Zanaat makineleri (kavanoz, fıçı, peynir, mayonez, dokuma,
   eritme fırını, arı kovanı) ve Köy Defteri (paket bağışları,
   oda ödülleri, kasabayı yeniden canlandırma)
   ========================================================= */
const FRUITS = ['straw', 'karpuz', 'berry'], VEGS = ['carrot', 'potato', 'corn', 'domates', 'pumpkin', 'patlican', 'lahana'];
const CROP_COL = { straw: '#e0303a', karpuz: '#e8505a', berry: '#5a2a7a', carrot: '#f08a24', potato: '#c9a36b', corn: '#f4d03f', domates: '#e8402e', pumpkin: '#e67e22', patlican: '#6a3a8a', lahana: '#8ac860' };
const absMin = () => W.day * 1440 + W.time;
const MACHINES = {
  p_jar: { n: 'Kavanoz', hint: 'Meyve koyarsan reçel, sebze koyarsan turşu yapar.' },
  p_keg: { n: 'Fıçı', hint: 'Meyve ya da sebze koyarsan taze sıkılmış su yapar.' },
  p_cheese: { n: 'Peynir Makinesi', hint: 'Süt ya da keçi sütü koy.' },
  p_mayo: { n: 'Mayonez Makinesi', hint: 'Yumurta ya da ördek yumurtası koy.' },
  p_loom: { n: 'Dokuma Tezgahı', hint: 'Yün ya da tavşan yünü koy.' },
  p_furnace: { n: 'Eritme Fırını', hint: '5 cevher + 1 kömür koyarsan külçe yapar (bakır, demir, altın).' },
  p_hive: { n: 'Arı Kovanı', hint: 'Kendi kendine her 3 günde bir bal yapar.', auto: 1 },
};
function machineOut(k, id) {
  const it = IT[id];
  if (k === 'p_jar' && (FRUITS.includes(id) || VEGS.includes(id))) return { out: 'jar_' + id, n: 1, need: 1, mins: 1440 };
  if (k === 'p_keg' && (FRUITS.includes(id) || VEGS.includes(id))) return { out: 'keg_' + id, n: 1, need: 1, mins: 2160 };
  if (k === 'p_cheese' && (id === 'milk' || id === 'gmilk')) return { out: id === 'milk' ? 'peynir' : 'keci_peynir', n: 1, need: 1, mins: 220 };
  if (k === 'p_mayo' && (id === 'egg' || id === 'duckegg')) return { out: id === 'egg' ? 'mayonez' : 'ordek_mayonez', n: 1, need: 1, mins: 180 };
  if (k === 'p_loom' && (id === 'wool' || id === 'rfur')) return { out: 'kumas', n: 1, need: 1, mins: 1000 };
  if (k === 'p_furnace' && ['copper', 'iron', 'gold'].includes(id) && it) return { out: id + '_kulce', n: 1, need: 5, coal: 1, mins: 120 };
  return null;
}
const ARTISAN = new Set();
Object.assign(PDEF, { ccboard: { fw: 2, fh: 1, solid: 1 } });
USE_ANIM.add('📥');
SHIP_CATS.push(['🫙', 'Zanaat ürünleri']);
function lifeItems2() {
  const mk2 = (id, o) => { IT[id] = o; ARTISAN.add(id); };
  for (const c of [...FRUITS, ...VEGS]) {
    const b = IT[c]; if (!b) continue; const fr = FRUITS.includes(c);
    mk2('jar_' + c, { n: fr ? `Ev Yapımı ${b.n} Reçeli` : `${b.n} Turşusu`, e: '🫙', sell: Math.round(b.sell * 2 + 50), food: fr ? 25 : 15, d: 'Kavanozda yapıldı. Sat ya da Köy Defteri\'ne bağışla.' });
    mk2('keg_' + c, { n: `${b.n} Suyu`, e: '🧃', sell: Math.round(b.sell * 2.25 + 30), food: 20, d: 'Fıçıda yapılmış taze sıkım.' });
  }
  mk2('peynir', { n: 'Peynir', e: '🧀', sell: 300, food: 30 }); mk2('keci_peynir', { n: 'Keçi Peyniri', e: '🧀', sell: 480, food: 35 });
  mk2('mayonez', { n: 'Mayonez', e: '🫙', sell: 190 }); mk2('ordek_mayonez', { n: 'Ördek Mayonezi', e: '🫙', sell: 320 });
  mk2('kumas', { n: 'Kumaş', e: '🧵', sell: 700, d: 'Dokuma tezgahında yünden dokundu.' }); mk2('bal', { n: 'Bal', e: '🍯', sell: 160, food: 20, d: 'Arı kovanından taze süzme bal.' });
  mk2('copper_kulce', { n: 'Bakır Külçe', e: '🟧', sell: 110 }); mk2('iron_kulce', { n: 'Demir Külçe', e: '⬜', sell: 240 }); if (IT.gold) mk2('gold_kulce', { n: 'Altın Külçe', e: '🟨', sell: 520 });
  Object.assign(IT, {
    c_jar: { n: 'Kavanoz', e: '🫙', place: 'p_jar', d: 'Meyveden reçel, sebzeden turşu yapar (1 gün).' },
    c_keg: { n: 'Fıçı', e: '🛢️', place: 'p_keg', d: 'Meyve ve sebzeden taze su yapar (1,5 gün). Daha değerli.' },
    c_cheese: { n: 'Peynir Makinesi', e: '🧀', place: 'p_cheese', d: 'Sütten peynir yapar (birkaç saat).' },
    c_mayo: { n: 'Mayonez Makinesi', e: '🥚', place: 'p_mayo', d: 'Yumurtadan mayonez yapar (3 saat).' },
    c_loom: { n: 'Dokuma Tezgahı', e: '🧶', place: 'p_loom', d: 'Yünden kumaş dokur (yaklaşık 1 gün).' },
    c_furnace: { n: 'Eritme Fırını', e: '🔥', place: 'p_furnace', d: '5 cevher + 1 kömürden külçe yapar (2 saat).' },
    c_hive: { n: 'Arı Kovanı', e: '🐝', place: 'p_hive', d: 'Kendi kendine her 3 günde bir bal verir.' },
  });
}
function lifeRecipes() {
  RECIPES.push({ id: 'c_jar', out: 1, need: { wood: 30, copper: 2 } }, { id: 'c_keg', out: 1, need: { wood: 40, copper: 1, iron: 1 } },
    { id: 'c_mayo', out: 1, need: { wood: 15, stone: 15, copper: 1 } }, { id: 'c_cheese', out: 1, need: { wood: 30, stone: 30, copper: 3 } },
    { id: 'c_loom', out: 1, need: { wood: 50, iron: 2 } }, { id: 'c_furnace', out: 1, need: { stone: 25, copper: 10 } }, { id: 'c_hive', out: 1, need: { wood: 40, hay: 10, copper: 2 } });
}
// host: makineye koy / ürünü al
function machineAction(m, objs, key, o, a, r, add) {
  if (!o || !MACHINES[o.k]) return;
  if (a.k === 'mcollect') {
    if (!o.out || o.done > absMin()) return;
    add(o.out, o.n || 1); W.stats = W.stats || {}; W.stats.art = (W.stats.art || 0) + (o.n || 1); r.msg = `🧺 ${IT[o.out].n} aldın!`; r.ok = true;
    if (o.k === 'p_hive') { o.done = absMin() + 3 * 1440; } else { delete o.out; delete o.done; delete o.n; }
    return;
  }
  if (o.out) { r.msg = 'Makine zaten çalışıyor'; return; }
  const mo = machineOut(o.k, a.item); if (!mo) { r.msg = MACHINES[o.k].hint; return; }
  if ((a.have || 0) < mo.need) { r.msg = `${mo.need} tane ${IT[a.item].n} gerekli`; return; }
  if (mo.coal && (a.coal || 0) < mo.coal) { r.msg = 'Eritmek için 1 kömür de gerekli (madenin ilk katlarında bulunur)'; return; }
  add(a.item, -mo.need); if (mo.coal) add('coal', -mo.coal);
  o.out = mo.out; o.n = mo.n; o.done = absMin() + mo.mins; r.msg = `⚙️ ${MACHINES[o.k].n} çalışıyor…`; r.ok = true;
}
function machinePlaced(o) { if (o.k === 'p_hive') { o.out = 'bal'; o.n = 1; o.done = absMin() + 3 * 1440; } }
// istemci: makinenin önündeki eylem
function machineCtx(o, f, id) {
  const M = MACHINES[o.k], ready = o.out && o.done <= absMin();
  if (ready) return { e: '🧺', fn: () => act({ k: 'mcollect', x: f.x, y: f.y }) };
  if (o.out) return { e: '⏳', fn: () => { const left = o.done - absMin(); toast(`⏳ ${M.n}: ${IT[o.out].n} hazırlanıyor · ${left >= 1440 ? Math.ceil(left / 1440) + ' gün' : Math.max(1, Math.ceil(left / 60)) + ' saat'} kaldı`); } };
  const mo = id && machineOut(o.k, id);
  if (mo) return { e: '📥', fn: () => { if (invCount(id) < mo.need) return toast(`${mo.need} tane ${IT[id].n} gerekli`); if (mo.coal && invCount('coal') < 1) return toast('Ayrıca 1 kömür gerekli'); act({ k: 'mload', x: f.x, y: f.y, item: id, have: invCount(id), coal: invCount('coal') }); sfx('pickup'); } };
  return { e: '⚙️', fn: () => toast(`⚙️ ${M.n}: ${M.hint}`) };
}

// ---------------- çizimler ----------------
function buildLife2() {
  const D = (k, w, h, fn) => { PSPR[k] = mk(w, h, fn, OUTC); };
  const wood = '#9b6534', woodD = '#6e4220', woodL = '#c48a52';
  D('m_jar', 14, 18, g => { sR(g, 2, 5, 10, 12, '#bfe4f5'); sR(g, 3, 6, 2, 9, '#ffffffaa'); sR(g, 1, 2, 12, 4, '#c9a53e'); sR(g, 1, 2, 12, 1, '#f1d070'); sR(g, 4, 9, 6, 4, '#f6f0e2'); sR(g, 5, 10, 4, 2, '#c0392b'); });
  D('m_keg', 16, 22, g => { sE(g, 8, 12, 7, 9.5, wood); for (const y of [5, 12, 19]) sR(g, 1, y, 14, 2, '#5a5a66'); sR(g, 3, 3, 10, 1, woodL); for (let x = 4; x < 13; x += 3) sR(g, x, 4, 1, 15, woodD); sR(g, 7, 13, 3, 2, '#c9a53e'); sR(g, 8, 15, 1, 2, '#8a8a96'); });
  D('m_cheese', 16, 22, g => { sR(g, 1, 16, 14, 5, wood); sR(g, 2, 3, 2, 14, woodD); sR(g, 12, 3, 2, 14, woodD); sR(g, 1, 2, 14, 3, wood); sR(g, 7, 5, 2, 6, '#8a8a96'); sE(g, 8, 4, 4, 1.5, '#5a5a66'); sR(g, 4, 11, 8, 5, '#f4d03f'); sR(g, 4, 11, 8, 1, '#f8e07a'); });
  D('m_mayo', 16, 20, g => { sR(g, 2, 6, 12, 13, '#e8eef2'); sR(g, 2, 6, 12, 2, '#ffffff'); sR(g, 3, 10, 10, 6, '#3d6fc4'); sR(g, 4, 11, 8, 4, '#5a8ad8'); sE(g, 8, 4, 3.5, 4, '#f6f0e2'); sR(g, 11, 8, 2, 1, '#e74c3c'); });
  D('m_loom', 18, 22, g => { sR(g, 1, 4, 2, 17, woodD); sR(g, 15, 4, 2, 17, woodD); sR(g, 1, 3, 16, 2, wood); sR(g, 1, 14, 16, 2, wood); for (let x = 4; x < 15; x += 2) sR(g, x, 5, 1, 9, '#f6f0e2'); sR(g, 3, 9, 12, 3, '#c0587a'); sR(g, 3, 10, 12, 1, '#e88aaa'); });
  D('m_furnace', 16, 24, g => { sE(g, 8, 14, 7.5, 9, '#8a8f94'); for (const [x, y] of [[3, 9], [9, 7], [5, 15], [11, 13], [7, 20]]) sR(g, x, y, 3, 2, '#6e7378'); sR(g, 5, 2, 6, 5, '#6e7378'); sR(g, 4, 14, 8, 6, '#2a1a14'); sE(g, 8, 14, 4, 1.5, '#2a1a14'); });
  D('m_hive', 16, 22, g => { sR(g, 2, 17, 12, 4, woodD); sR(g, 1, 6, 14, 12, '#f2d27a'); for (const y of [9, 12, 15]) sR(g, 1, y, 14, 1, '#c8a040'); sP(g, [0, 7, 8, 1, 16, 7], '#c0392b'); sR(g, 6, 14, 4, 2, '#3a2a14'); });
  // simgeler
  const small = k => mk(16, 16, g => { const s = PSPR[k]; const sc = Math.min(1, 15 / s.height, 15 / s.width); g.drawImage(s, (16 - s.width * sc) / 2, 16 - s.height * sc, s.width * sc, s.height * sc); }, null);
  for (const k of ['jar', 'keg', 'cheese', 'mayo', 'loom', 'furnace', 'hive']) ICON['c_' + k] = small('m_' + k);
  const jarI = (col, lid = '#c9a53e') => mk(16, 16, g => { sR(g, 4, 5, 8, 10, '#d8eef8'); sR(g, 5, 7, 6, 7, col); sR(g, 5, 7, 1, 6, shade(col, 40)); sR(g, 3, 2, 10, 4, lid); sR(g, 3, 2, 10, 1, shade(lid, 40)); sR(g, 6, 9, 4, 3, '#f6f0e2'); });
  const bottle = col => mk(16, 16, g => { sR(g, 6, 1, 4, 3, '#c9a53e'); sR(g, 6, 4, 4, 2, '#d8eef8'); sR(g, 4, 6, 8, 9, '#d8eef8'); sR(g, 5, 7, 6, 7, col); sR(g, 5, 8, 1, 5, '#ffffff99'); sR(g, 6, 9, 4, 3, '#f6f0e2'); });
  for (const c of [...FRUITS, ...VEGS]) { if (IT['jar_' + c]) ICON['jar_' + c] = jarI(CROP_COL[c] || '#c0392b'); if (IT['keg_' + c]) ICON['keg_' + c] = bottle(CROP_COL[c] || '#e67e22'); }
  const wedge = col => mk(16, 16, g => { sP(g, [1, 13, 15, 13, 15, 6, 4, 4], col); sP(g, [1, 13, 4, 4, 4, 11], shade(col, -20)); for (const [x, y] of [[8, 8], [11, 10], [6, 11]]) sE(g, x, y, 1.2, 1, shade(col, -30)); });
  ICON.peynir = wedge('#f4d03f'); ICON.keci_peynir = wedge('#f6f0e2');
  ICON.mayonez = jarI('#f6f0dc', '#3d6fc4'); ICON.ordek_mayonez = jarI('#f8e8a8', '#3d6fc4'); ICON.bal = jarI('#e8a020', '#8a5a2e');
  ICON.kumas = mk(16, 16, g => { sR(g, 2, 5, 12, 8, '#c0587a'); sR(g, 2, 5, 12, 2, '#e88aaa'); sR(g, 2, 9, 12, 1, '#8a3a5a'); for (let x = 3; x < 14; x += 3) sR(g, x, 7, 1, 5, '#e88aaa'); });
  const bar = col => mk(16, 16, g => { sP(g, [2, 12, 5, 6, 14, 6, 11, 12], col); sP(g, [5, 6, 14, 6, 13, 4, 6, 4], shade(col, 45)); sR(g, 6, 7, 5, 1, shade(col, 60)); });
  ICON.copper_kulce = bar('#d8803a'); ICON.iron_kulce = bar('#b8c0c8'); if (IT.gold_kulce) ICON.gold_kulce = bar('#f1c40f');
  D('ccboard', 32, 26, g => { sR(g, 1, 2, 30, 22, '#7a4a24'); sR(g, 3, 4, 26, 18, '#c89a5a'); for (const [x, y, w, h, c] of [[5, 6, 7, 8, '#f6f0e2'], [14, 5, 6, 7, '#fff3b0'], [22, 7, 5, 6, '#f6f0e2'], [7, 15, 8, 5, '#d8f0d0'], [18, 14, 8, 6, '#f6f0e2']]) { sR(g, x, y, w, h, c); sR(g, x + 1, y + 2, w - 2, 1, '#999'); sR(g, x + w / 2 | 0, y, 1, 1, '#e74c3c'); } });
}
function drawMachine(g, o, X, Y, now) {
  const sp = PSPR['m_' + o.k.slice(2)]; if (!sp) return;
  const ready = o.out && o.done <= absMin(), work = o.out && !ready;
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X + 8, Y + 15, 6, 2, 0, 0, 7); g.fill();
  const shakeX = work && o.k !== 'p_hive' ? Math.round(Math.sin(now / 90) * .6) : 0;
  g.drawImage(sp, X + ((T - sp.width) >> 1) + shakeX, Y + T - sp.height);
  if (work) {
    if (o.k === 'p_furnace') { g.fillStyle = Math.floor(now / 120) % 2 ? '#ff8a2a' : '#ffd23a'; g.fillRect(X + 5, Y + T - 9, 6, 4); }
    else if (o.k === 'p_hive') { for (let i = 0; i < 3; i++) { const a = now / 300 + i * 2.1; g.fillStyle = '#2a1a0a'; g.fillRect(X + 8 + Math.cos(a) * 7, Y - 2 + Math.sin(a * 1.3) * 4, 2, 1); g.fillStyle = '#f4d03f'; g.fillRect(X + 9 + Math.cos(a) * 7, Y - 2 + Math.sin(a * 1.3) * 4, 1, 1); } }
    else for (let i = 0; i < 3; i++) { const t = ((now / 900) + i / 3) % 1; g.fillStyle = `rgba(255,255,255,${.6 * (1 - t)})`; g.beginPath(); g.arc(X + 8 + Math.sin(t * 6 + i) * 2, Y + T - sp.height - t * 10, 1 + t * 1.5, 0, 7); g.fill(); }
  }
  if (ready && ICON[o.out]) {
    const by = Y + T - sp.height - 13 + Math.sin(now / 250) * 1.5;
    g.fillStyle = OUTC; g.fillRect(X + 1, by - 1, 14, 14); g.fillStyle = '#fff8e0'; g.fillRect(X + 2, by, 12, 12); g.fillRect(X + 7, by + 12, 2, 2);
    g.drawImage(ICON[o.out], X + 2, by, 12, 12);
  }
}

// ---------------- Köy Defteri ----------------
const CC_ROOMS = [
  { id: 'tarla', n: 'Tarla Odası', e: '🌾', unlock: 'Bereketli Toprak', ud: 'Ekinler her gece %20 ihtimalle bir gün fazladan büyür.', bundles: [
    { n: 'İlkbahar Paketi', need: [['carrot', 5], ['potato', 5], ['straw', 3]], rew: ['c_sprinkler', 3] },
    { n: 'Yaz Paketi', need: [['corn', 5], ['domates', 5], ['karpuz', 1]], rew: ['s_karpuz', 5] },
    { n: 'Sonbahar Paketi', need: [['pumpkin', 1], ['patlican', 5], ['lahana', 2]], rew: ['c_keg', 1] },
    { n: 'Toplayıcı Paketi', need: [['mushroom', 3], ['berry', 5], ['hazel', 5], ['herb', 3]], rew: ['fert', 20] }] },
  { id: 'hayvan', n: 'Ahır Odası', e: '🐄', unlock: 'Otomatik Yemlik', ud: 'Hayvanlar silo boş olsa bile her gün kendiliğinden beslenir.', bundles: [
    { n: 'Kümes Paketi', need: [['egg', 10], ['duckegg', 3]], rew: ['c_mayo', 1] },
    { n: 'Süt Paketi', need: [['milk', 5], ['gmilk', 2]], rew: ['c_cheese', 1] },
    { n: 'Yün Paketi', need: [['wool', 2], ['rfur', 2]], rew: ['c_loom', 1] }] },
  { id: 'balik', n: 'Balıkçı Odası', e: '🐟', unlock: 'Usta Balıkçı', ud: 'Balık tutarken yeşil çubuk %30 daha geniş olur.', bundles: [
    { n: 'Nehir Paketi', need: [['f_hamsi', 3], ['f_sazan', 2], ['f_alabalik', 1], ['f_turna', 1]], rew: ['c_jar', 2] },
    { n: 'Göl Paketi', need: [['f_levrek', 2], ['f_istavrit', 2], ['f_cipura', 1], ['f_kalkan', 1]], rew: ['$', 1500] },
    { n: 'Nadir Balık Paketi', need: [['f_balon', 1], ['f_ahtapot', 1], ['f_somon', 1]], rew: ['$', 2500] }] },
  { id: 'maden', n: 'Maden Odası', e: '⛏️', unlock: 'Maden Vagonu', ud: 'Haritadan çiftliğe, kasabaya, göle, ormana ve madene anında gidebilirsin.', bundles: [
    { n: 'Cevher Paketi', need: [['copper', 15], ['iron', 10], ['coal', 10]], rew: ['c_furnace', 1] },
    { n: 'Mücevher Paketi', need: [['gem', 2], ['ruby', 1], ['emerald', 1]], rew: ['r_luck', 1] },
    { n: 'Savaşçı Paketi', need: [['jel', 10], ['kanat', 5], ['kabuk', 3], ['kemik', 3]], rew: ['iksir', 5] }] },
  { id: 'mutfak', n: 'Konak Mutfağı', e: '🍲', unlock: 'Bereketli Sofra', ud: 'Yediğin her şey %25 daha fazla enerji verir.', bundles: [
    { n: 'Zanaat Paketi', need: [['jar_straw', 1], ['peynir', 1], ['mayonez', 1], ['bal', 1]], rew: ['c_hive', 1] },
    { n: 'Ev Yemekleri Paketi', need: [['omlet', 1], ['patates_k', 1], ['sutlac', 1], ['kurabiye', 1]], rew: ['$', 2000] },
    { n: 'Şef Paketi', need: [['levrek_i', 1], ['tatli', 1], ['sote', 1], ['kumas', 1]], rew: ['$', 4000] }] },
];
const ccKey = (ri, bi) => CC_ROOMS[ri].id + '_' + bi;
const ccState = (ri, bi) => (W.cc && W.cc[ccKey(ri, bi)]) || [];
const bundleDone = (ri, bi) => CC_ROOMS[ri].bundles[bi].need.every((_, i) => ccState(ri, bi)[i]);
const roomDone = ri => CC_ROOMS[ri].bundles.every((_, bi) => bundleDone(ri, bi));
const unlocked = id => !!(W && W.unlock && W.unlock[id]);
function ccAction(pid, a, r) {
  const R = CC_ROOMS[a.ri], B = R && R.bundles[a.bi]; if (!B) return;
  const [id, n] = B.need[a.i] || []; if (!id) return;
  W.cc = W.cc || {}; const st = W.cc[ccKey(a.ri, a.bi)] || (W.cc[ccKey(a.ri, a.bi)] = []);
  if (st[a.i]) { r.msg = 'Bu zaten bağışlandı'; return; }
  if ((a.have || 0) < n) { r.msg = `${n} tane ${IT[id].n} gerekli`; return; }
  st[a.i] = 1; r.give[id] = (r.give[id] || 0) - n; r.ok = true; dirty = true; r.msg = `📜 ${IT[id].n} bağışlandı`;
  if (bundleDone(a.ri, a.bi)) {
    const [rid, rn] = B.rew; if (rid === '$') W.money += TL(rn); else r.give[rid] = (r.give[rid] || 0) + rn;
    r.msg = `🎁 ${B.n} tamamlandı! Ödül: ${rid === '$' ? rn + ' ₺' : IT[rid].n + (rn > 1 ? ' ×' + rn : '')}`;
    const say = txt => { showChat('npc', '📜 Muhtar Hasan', txt); broadcast({ t: 'chat', id: 'npc', name: '📜 Muhtar Hasan', text: txt }); };
    if (roomDone(a.ri)) { W.unlock = W.unlock || {}; W.unlock[R.id] = true; say(`${R.e} ${R.n} tamamlandı! Kasabaya yeni bir nimet geldi: ${R.unlock}. ${R.ud}`); }
    if (CC_ROOMS.every((_, ri) => roomDone(ri)) && !W.ccFinal) { W.ccFinal = 1; W.money += TL(10000); say('🎉 Bütün odalar tamamlandı! Kasaba yeniden doğdu. Hepimiz adına teşekkürler, işte 10.000 altın! Bu gece şenlik var!'); }
  }
}
let ccRoom = 0;
function openCC() {
  let M = $('ccModal');
  if (!M) {
    M = document.createElement('div'); M.id = 'ccModal'; M.className = 'modal dyn hidden';
    M.innerHTML = `<div class="card wide"><h2>📜 Köy Defteri</h2><p class="hint">Muhtar Hasan kasabayı eski günlerine döndürmek istiyor. Paketleri tamamla, ödülleri ve kasabanın nimetlerini aç!</p><div class="ccTabs" id="ccTabs"></div><div id="ccBody"></div><button class="big" id="ccClose">Kapat</button></div>`;
    document.body.appendChild(M); $('ccClose').onclick = () => M.classList.add('hidden');
  }
  M.classList.remove('hidden'); renderCC(); sfx('click');
}
function renderCC() {
  const M = $('ccModal'); if (!M || M.classList.contains('hidden')) return;
  const tabs = $('ccTabs'); tabs.innerHTML = '';
  CC_ROOMS.forEach((R, ri) => { const b = document.createElement('button'); b.className = (ri === ccRoom ? 'on ' : '') + (roomDone(ri) ? 'done' : ''); b.innerHTML = `<span>${R.e}</span>${R.n}${roomDone(ri) ? ' ✓' : ''}`; b.onclick = () => { ccRoom = ri; renderCC(); }; tabs.appendChild(b); });
  const R = CC_ROOMS[ccRoom], body = $('ccBody'); body.innerHTML = '';
  const total = CC_ROOMS.reduce((a, r, ri) => a + r.bundles.filter((_, bi) => bundleDone(ri, bi)).length, 0), all = CC_ROOMS.reduce((a, r) => a + r.bundles.length, 0);
  const top = document.createElement('div'); top.className = 'ccUnlock' + (roomDone(ccRoom) ? ' got' : '');
  top.innerHTML = `<b>${roomDone(ccRoom) ? '✅' : '🔒'} Oda ödülü: ${R.unlock}</b><br><span></span><div class="hBar"><div style="width:${Math.round(total / all * 100)}%"></div></div><small>Toplam ilerleme: ${total}/${all} paket</small>`;
  top.querySelector('span').textContent = R.ud; body.appendChild(top);
  R.bundles.forEach((B, bi) => {
    const st = ccState(ccRoom, bi), done = bundleDone(ccRoom, bi), card = document.createElement('div'); card.className = 'ccBundle' + (done ? ' done' : '');
    const [rid, rn] = B.rew;
    card.innerHTML = `<div class="ccH"><b>${done ? '🎁' : '📦'} ${B.n}</b><span>Ödül: ${rid === '$' ? rn + ' ₺' : `<img class="inl" src="${ICON_URL[rid] || ''}"> ${IT[rid] ? IT[rid].n : rid}${rn > 1 ? ' ×' + rn : ''}`}</span></div><div class="ccSlots"></div>`;
    const slots = card.querySelector('.ccSlots');
    B.need.forEach(([id, n], i) => {
      const it = IT[id], have = it ? invCount(id) : 0, s = document.createElement('button'); s.className = 'ccSlot' + (st[i] ? ' got' : have >= n ? ' can' : '');
      s.innerHTML = `${ICON_URL[id] ? `<img src="${ICON_URL[id]}">` : '❔'}<span>${st[i] ? '✓' : `${Math.min(have, n)}/${n}`}</span>`;
      s.title = (it ? it.n : id) + ' ×' + n;
      s.onclick = () => { if (st[i]) return toast(`${it.n} zaten bağışlandı`); if (have < n) return toast(`${it ? it.n : id}: ${n} tane gerekli (sende ${have})`); act({ k: 'donate', ri: ccRoom, bi, i, have }); sfx('pickup'); setTimeout(renderCC, 400); };
      slots.appendChild(s);
    });
    const lbl = document.createElement('div'); lbl.className = 'ccNames'; lbl.textContent = B.need.map(([id, n]) => `${IT[id] ? IT[id].n : id} ×${n}`).join(' · '); card.appendChild(lbl);
    body.appendChild(card);
  });
}

// ---------------- Maden Vagonu (hızlı yolculuk) ----------------
const TRAVEL = [['farm', '🏡 Çiftlik', 27.5, 12.5], ['town', '🏘️ Kasaba', 30.5, 23.5], ['lake', '🎣 Göl', 20.5, 9.5], ['forest', '🌲 Orman', 31.5, 44.5], ['mine', '⛏️ Maden', 14.5, 19.6]];
function travelTo(map, x, y) {
  if (fade.dir || me.map === map) return;
  $('worldMap').classList.add('hidden'); sfx('door');
  startFade(() => { Object.assign(me, { map, x, y, dir: 0 }); camX = null; fish = null; particles.length = 0; showMapName(); refreshEditBtn(); });
}
function addTravelButtons() {
  const wm = $('worldMap'); if (!wm) return; let box = $('wmTravel');
  if (!unlocked('maden')) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement('div'); box.id = 'wmTravel'; $('wmClose').parentNode.insertBefore(box, $('wmClose')); }
  box.innerHTML = '<b>🚃 Maden Vagonu</b>'; for (const [map, n, x, y] of TRAVEL) { const b = document.createElement('button'); b.textContent = n; b.disabled = me.map === map; b.onclick = () => travelTo(map, x, y); box.appendChild(b); }
}

// ---------------- Pencereden görünen dışarısı (saate, mevsime, havaya göre) ----------------
const SKY_KEYS = [[300, '#0b1030', '#1a2450', .22], [360, '#3a3a7a', '#f0906a', .45], [420, '#f6a96a', '#fcd9a0', .75], [480, '#7fc4ef', '#c8ecfb', 1], [1020, '#7fc4ef', '#c8ecfb', 1], [1100, '#e8805a', '#f8c070', .8], [1160, '#7a4a8a', '#e0806a', .55], [1230, '#1d2050', '#3a3a70', .3], [1290, '#0b1030', '#1a2450', .22]];
const hx2 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixC = (a, b, t) => { const A = hx2(a), B = hx2(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
function skyAt(t) {
  if (t <= SKY_KEYS[0][0]) return SKY_KEYS[0].slice(1); const L = SKY_KEYS[SKY_KEYS.length - 1]; if (t >= L[0]) return L.slice(1);
  for (let i = 0; i < SKY_KEYS.length - 1; i++) { const a = SKY_KEYS[i], b = SKY_KEYS[i + 1]; if (t >= a[0] && t <= b[0]) { const q = (t - a[0]) / (b[0] - a[0]); return [mixC(a[1], b[1], q), mixC(a[2], b[2], q), a[3] + (b[3] - a[3]) * q]; } }
  return L.slice(1);
}
let winFlash = 0;
function drawWindowView(g, m, now) {
  if (!m.indoor || m.cave || !m.wins || !m.wins.length) return;
  const t = W.time, sz = seasonOf(W.day), wt = W.weather || 'sun';
  let [top, bot, light] = skyAt(t);
  if (wt === 'rain' || wt === 'storm') { const k = wt === 'storm' ? .72 : .55; top = mixC(top, '#5a6676', k); bot = mixC(bot, '#7a8696', k); light *= .7; }
  else if (wt === 'snow') { top = mixC(top, '#b8c2cc', .45); bot = mixC(bot, '#dde4ea', .45); }
  if (wt === 'storm' && now > winFlash + 2500 && Math.random() < .004) winFlash = now;
  const flash = now - winFlash < 90;
  const night = '#0b1030', dim = c => mixC(c, night, Math.max(0, 1 - light) * .8);
  const ground = dim(['#7fbe6a', '#5aa84a', '#c8823a', '#e8eef2'][sz]), hill = dim(['#5a9a4a', '#3f8a3a', '#a8622a', '#ccd6de'][sz]);
  const leaf = dim(['#4a9a3a', '#3a8a32', '#d0602a', '#f2f6f8'][sz]), trunk = dim('#6e4a2a');
  const isNight = light < .4, dayQ = (t - 420) / 660;
  for (const wx of m.wins) {
    const X = wx * T, Y = 3, gx = X + 1, gy = Y + 2, gw = 2 * T - 2, gh = 16, seed = wx * 7;
    g.save(); g.beginPath(); g.rect(gx, gy, gw, gh); g.clip();
    const gr = g.createLinearGradient(0, gy, 0, gy + gh); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(gx, gy, gw, gh);
    if (isNight) { for (let i = 0; i < 7; i++) { const sx = gx + ((seed * 13 + i * 11) % gw), sy = gy + ((seed * 5 + i * 7) % 8); g.fillStyle = `rgba(255,255,255,${.4 + .5 * Math.abs(Math.sin(now / 600 + i + seed))})`; g.fillRect(sx, sy, 1, 1); } g.fillStyle = '#f2f0d8'; g.beginPath(); g.arc(gx + gw * .7, gy + 4, 2.4, 0, 7); g.fill(); g.fillStyle = top; g.beginPath(); g.arc(gx + gw * .7 + 1.2, gy + 3.4, 2, 0, 7); g.fill(); }
    else if (dayQ > -.1 && dayQ < 1.1 && wt !== 'rain' && wt !== 'storm') { const sx = gx + dayQ * gw, sy = gy + 9 - Math.sin(Math.max(0, Math.min(1, dayQ)) * Math.PI) * 6; g.fillStyle = light > .9 ? '#fff6c0' : '#ffb070'; g.beginPath(); g.arc(sx, sy, 2.2, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,180,.25)'; g.beginPath(); g.arc(sx, sy, 4, 0, 7); g.fill(); }
    if (light > .5 && (wt === 'sun' || wt === 'snow')) { g.fillStyle = 'rgba(255,255,255,.75)'; const cx = gx + ((now / 900 + seed * 3) % (gw + 12)) - 6; g.fillRect(cx, gy + 3, 6, 2); g.fillRect(cx + 1, gy + 2, 3, 1); }
    g.fillStyle = hill; g.beginPath(); g.moveTo(gx, gy + 11); g.quadraticCurveTo(gx + gw * .35, gy + 6, gx + gw * .7, gy + 10); g.lineTo(gx + gw, gy + 9); g.lineTo(gx + gw, gy + gh); g.lineTo(gx, gy + gh); g.fill();
    g.fillStyle = ground; g.fillRect(gx, gy + 12, gw, gh - 12);
    const tx = gx + 5 + (seed % 14); g.fillStyle = trunk; g.fillRect(tx, gy + 8, 1, 5); g.fillStyle = leaf; g.beginPath(); g.arc(tx + .5, gy + 7, 2.6, 0, 7); g.fill();
    if (sz === 0 && !isNight) { g.fillStyle = '#ffb0c8'; g.fillRect(tx - 1, gy + 6, 1, 1); g.fillRect(tx + 1, gy + 8, 1, 1); }
    if (isNight && (seed % 3 === 0)) { g.fillStyle = Math.floor(now / 900 + seed) % 7 ? '#ffd27a' : '#ffe8a8'; g.fillRect(gx + gw - 8, gy + 11, 2, 2); }
    if (wt === 'rain' || wt === 'storm') { g.fillStyle = 'rgba(200,220,240,.75)'; for (let i = 0; i < 8; i++) { const rx = gx + ((now / 6 + i * 37 + seed * 5) % (gw + 4)) - 2, ry = gy + ((now / 3 + i * 53) % (gh + 4)) - 3; g.fillRect(rx, ry, 1, 3); } }
    if (wt === 'snow') { g.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) { const fx = gx + ((i * 29 + seed * 3 + Math.sin(now / 700 + i) * 3) % gw), fy = gy + ((now / 40 + i * 47) % gh); g.fillRect(fx, fy, 1, 1); } }
    if (typeof paraWindow === 'function') paraWindow(g, wx, gx, gy, gw, gh, now);
    if (flash) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(gx, gy, gw, gh); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(gx + 2, gy + 1, 4, 2); g.fillRect(gx + 18, gy + 1, 3, 1);
    g.restore();
    g.fillStyle = '#5a3a22'; g.fillRect(X + 15, gy, 2, gh); g.fillRect(gx, Y + 9, gw, 2);
    for (let i = 0; i < 4; i++) { g.fillStyle = ['#ff6b8b', '#ffd84a', '#b48cff', '#ff9f43'][i]; g.fillRect(X + 2 + i * 7, Y + 18, 3, 3); }
  }
  // geceleri pencereden içeri vuran ay ışığı
  if (isNight && wt !== 'rain' && wt !== 'storm') { g.fillStyle = 'rgba(150,170,255,.06)'; for (const wx of m.wins) { const X = wx * T; g.beginPath(); g.moveTo(X + 1, 2 * T); g.lineTo(X + 2 * T - 1, 2 * T); g.lineTo(X + 2 * T - 8, 5 * T); g.lineTo(X - 6, 5 * T); g.closePath(); g.fill(); } }
}
function shaftColor(a) { const t = W.time, wt = W.weather || 'sun', k = wt === 'rain' || wt === 'storm' ? .35 : wt === 'snow' ? .8 : 1; return t < 540 || t > 960 ? `rgba(255,180,110,${a * k})` : `rgba(255,236,170,${a * k})`; }

// ---------------- Birleşen çitler ----------------
function drawFence(g, objs, x, y, X, Y) {
  const is = (a, b) => { const o = objs[K(a, b)]; return o && o.k === 'p_fence'; };
  const L = is(x - 1, y), R = is(x + 1, y), U = is(x, y - 1), D2 = is(x, y + 1);
  const wood = '#b07a42', woodL = '#d09a5a', woodD = '#7a4a24';
  const rect = (a, b, w, h, c) => { g.fillStyle = OUTC; g.fillRect(a - .5, b - .5, w + 1, h + 1); g.fillStyle = c; g.fillRect(a, b, w, h); };
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X + 8, Y + 14, 4, 1.5, 0, 0, 7); g.fill();
  if (U) { rect(X + 6.5, Y - 9, 3, 12, wood); g.fillStyle = woodL; g.fillRect(X + 6.5, Y - 9, 1, 12); }
  for (const ry of [Y + 3, Y + 8]) {
    if (L) { rect(X, ry, 7, 2.5, wood); g.fillStyle = woodL; g.fillRect(X, ry, 7, .8); }
    if (R) { rect(X + 9, ry, 7, 2.5, wood); g.fillStyle = woodL; g.fillRect(X + 9, ry, 7, .8); }
  }
  rect(X + 5, Y - 1, 6, 15, wood); g.fillStyle = woodL; g.fillRect(X + 5, Y - 1, 2, 15); g.fillStyle = woodD; g.fillRect(X + 9, Y, 2, 14);
  g.fillStyle = woodD; g.fillRect(X + 5, Y - 2, 6, 1.5); g.fillStyle = woodL; g.fillRect(X + 6, Y - 2.5, 4, 1);
  if (!L && !R && !U && !D2) { g.fillStyle = woodD; g.fillRect(X + 6, Y + 5, 4, 1); }
}
