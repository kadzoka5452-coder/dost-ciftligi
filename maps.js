'use strict';
/* =========================================================
   Haritalar: çiftlik, kasaba, göl, maden ve iç mekanlar.
   Her harita: zemin kareleri + eşyalar (props) + geçişler
   (warps) + etkileşim noktaları (acts). Hepsi her iki
   cihazda aynı tohumla üretilir, böylece senkron kalır.
   ========================================================= */
const TT = { VOID: 0, G: 1, D: 2, C: 3, W: 4, S: 5, F: 6, WALL: 7, R: 8, RW: 9, FOR: 10, CL: 11, FEN: 12, BR: 13 };
const SOLID_T = new Set([TT.VOID, TT.W, TT.WALL, TT.RW, TT.FOR, TT.CL, TT.FEN]);
const MAPS = {};
// Çiftlikteki inşaat arsaları (x,y = sol-alt köşe)
const PLOTS = {
  coop: { n: 'Kümes', x: 11, y: 10, w: 5, h: 4, sx: 10, sy: 10, label: 'Kümes Arsası', price: 1500, need: { wood: 60, stone: 30 }, days: 3, info: 'Tavuk alabilmek için gerekli (8 tavuk)' },
  barn: { n: 'Ahır', x: 37, y: 9, w: 7, h: 5, sx: 36, sy: 9, label: 'Ahır Arsası', price: 3000, need: { wood: 100, stone: 60, copper: 10 }, days: 4, info: 'İnek alabilmek için gerekli (6 inek)' },
  silo: { n: 'Silo', x: 17, y: 10, w: 2, h: 3, sx: 19, sy: 9, label: 'Silo Arsası', price: 600, need: { stone: 40, copper: 5 }, days: 2, info: 'Biçilen saman siloya gider, hayvanlar her sabah kendiliğinden beslenir' },
};
const inPlot = (p, x, y) => x >= p.x && x < p.x + p.w && y > p.y - p.h && y <= p.y;
const tget = (m, x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h) ? TT.VOID : m.t[y * m.w + x];
const tset = (m, x, y, v) => { if (x >= 0 && y >= 0 && x < m.w && y < m.h) m.t[y * m.w + x] = v; };
function fill(m, x0, y0, x1, y1, v) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) tset(m, x, y, v); }
function newMap(id, w, h, v, o = {}) { const m = { id, w, h, t: new Uint8Array(w * h).fill(v), props: [], warps: {}, acts: {}, lights: [], rugs: [], wins: [], ...o }; MAPS[id] = m; return m; }
function addWarp(m, x0, y0, x1, y1, to, tx, ty, dir) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m.warps[K(x, y)] = { to, tx: tx + (x - x0), ty: ty + (y - y0), dir }; }
function addAct(m, x0, y0, x1, y1, k) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m.acts[K(x, y)] = k; }
// Eşya tanımları: ayak izi (fw x fh kare, (x,y) sol-alt köşe)
const PDEF = {
  bld: { fw: 1, fh: 1, solid: 1 }, oak: { fw: 1, fh: 1, solid: 1 }, pine: { fw: 1, fh: 1, solid: 1 }, sakura: { fw: 1, fh: 1, solid: 1 }, blossom: { fw: 1, fh: 1, solid: 1 },
  bush: { fw: 1, fh: 1, solid: 1 }, fountain: { fw: 3, fh: 3, solid: 1 }, well: { fw: 1, fh: 1, solid: 1 }, windmill: { fw: 2, fh: 2, solid: 1 },
  mine: { fw: 3, fh: 2, solid: 1 }, bench: { fw: 2, fh: 1, solid: 1 }, lamp: { fw: 1, fh: 1, solid: 1, light: [8, -26, 46] }, torch: { fw: 1, fh: 1, solid: 0, light: [8, -12, 60] },
  bin: { fw: 1, fh: 1, solid: 1 }, mailbox: { fw: 1, fh: 1, solid: 1 }, woodpile: { fw: 2, fh: 1, solid: 1 }, barrel: { fw: 1, fh: 1, solid: 1 }, crate: { fw: 1, fh: 1, solid: 1 },
  boat: { fw: 2, fh: 1, solid: 0 }, rockd: { fw: 1, fh: 1, solid: 1 }, sign: { fw: 1, fh: 1, solid: 1 },
  bed: { fw: 1, fh: 2, solid: 1 }, chair: { fw: 1, fh: 1, solid: 1 },
  books: { fw: 1, fh: 1, solid: 1 }, crates: { fw: 1, fh: 1, solid: 1 }, sacks: { fw: 1, fh: 1, solid: 1 }, basket: { fw: 1, fh: 1, solid: 1 }, firewood: { fw: 1, fh: 1, solid: 1 },
  coatrack: { fw: 1, fh: 1, solid: 1 }, vase: { fw: 1, fh: 1, solid: 1 }, guitar: { fw: 1, fh: 1, solid: 1 }, easel: { fw: 1, fh: 1, solid: 1 }, toybox: { fw: 1, fh: 1, solid: 1 },
  trunk: { fw: 1, fh: 1, solid: 1 }, globe: { fw: 1, fh: 1, solid: 1 }, cabinet: { fw: 2, fh: 1, solid: 1 }, candles: { fw: 1, fh: 1, solid: 1 }, pot: { fw: 1, fh: 1, solid: 1 },
  bucket: { fw: 1, fh: 1, solid: 1 }, catbed: { fw: 1, fh: 1, solid: 1 }, boots: { fw: 1, fh: 1, solid: 0 }, broom: { fw: 1, fh: 1, solid: 0 }, lift: { fw: 2, fh: 2, solid: 1 }, bed2: { fw: 2, fh: 2, solid: 1 }, table: { fw: 2, fh: 1, solid: 1 }, stove: { fw: 2, fh: 1, solid: 1 }, fireplace: { fw: 2, fh: 1, solid: 1, light: [16, -8, 40] },
  shelf: { fw: 2, fh: 1, solid: 1 }, bookshelf: { fw: 2, fh: 1, solid: 1 }, counter: { fw: 1, fh: 1, solid: 1 }, desk: { fw: 3, fh: 1, solid: 1 }, plant: { fw: 1, fh: 1, solid: 1 },
  sofa: { fw: 2, fh: 1, solid: 1 }, anvil: { fw: 1, fh: 1, solid: 1 }, forge: { fw: 2, fh: 1, solid: 1, light: [16, -8, 44] }, wardrobe: { fw: 1, fh: 1, solid: 1 },
};
function addProp(m, k, x, y, o = {}) { const d = PDEF[k]; const p = { k, x, y, fw: d.fw, fh: d.fh, solid: d.solid, ...o }; m.props.push(p); return p; }
function placeBuilding(m, b, x, y, to, ax, ay) {
  const d = BLD[b]; addProp(m, 'bld', x, y, { b, fw: d.w, fh: d.h });
  const dx = x + d.door; if (to) addWarp(m, dx, y, dx, y, to, ax, ay, 3);
  return dx;
}
function occupied(m, x, y, margin) {
  for (const p of m.props) if (x >= p.x - margin && x <= p.x + p.fw - 1 + margin && y >= p.y - p.fh + 1 - margin && y <= p.y + margin) return true;
  for (let dy = -margin; dy <= margin; dy++) for (let dx = -margin; dx <= margin; dx++) if (m.warps[K(x + dx, y + dy)]) return true;
  return false;
}
function clearGround(m, x, y, r = 1) {
  if (tget(m, x, y) !== TT.G) return false;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const t = tget(m, x + dx, y + dy); if (t === TT.D || t === TT.C || t === TT.BR || t === TT.FEN) return false; }
  return !occupied(m, x, y, 1);
}
function scatterTrees(m, n, kinds, avoid) {
  const R = mulberry(m.seed * 7 + 3); let c = 0, g = 0;
  while (c < n && g++ < 6000) {
    const x = 2 + Math.floor(R() * (m.w - 4)), y = 4 + Math.floor(R() * (m.h - 7));
    if (!clearGround(m, x, y) || (avoid && avoid(x, y))) continue;
    const k = kinds[Math.floor(R() * kinds.length)]; addProp(m, k, x, y, { v: Math.floor(R() * 6) }); c++;
  }
}
function forestProps(m) {
  const R = mulberry(m.seed * 13 + 1);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (tget(m, x, y) === TT.FOR && R() < .78)
    m.props.push({ k: R() < .55 ? 'pine' : 'oak', x, y, fw: 1, fh: 1, solid: 0, v: Math.floor(R() * 6), jx: Math.round((R() - .5) * 8), jy: Math.round((R() - .5) * 6) });
}
function room(id, w, h, o) {
  const m = newMap(id, w, h, TT.VOID, { indoor: true, ...o });
  fill(m, 0, 0, w - 1, 1, TT.WALL); fill(m, 0, 2, 0, h - 1, TT.WALL); fill(m, w - 1, 2, w - 1, h - 1, TT.WALL); fill(m, 0, h - 1, w - 1, h - 1, TT.WALL);
  fill(m, 1, 2, w - 2, h - 2, TT.F);
  const ex = o.exit; tset(m, ex, h - 1, TT.F); addWarp(m, ex, h - 1, ex, h - 1, o.to, o.out[0], o.out[1], 0);
  m.mat = [ex, h - 1]; m.arrive = [ex, h - 2];
  return m;
}

// ---------- Haritaları kur ----------
function buildMaps() {
  // ===== İç mekanlar =====
  // dec: zemin süsü, wd: duvar süsü [tür, x], fz: zemin bölgeleri [x0,y0,x1,y1,desen]
  const dec = (m, list) => { for (const [k, x, y] of list) addProp(m, k, x, y); };
  let m = room('in_house', 12, 9, { name: 'Evin', wallCol: '#e8c99a', wallSt: 'stripe', floorSt: 'plank', exit: 6, to: 'farm', out: [27, 10], seed: 11, wins: [3, 8], house: 1, fz: [[1, 2, 3, 4, 'tile']] });
  addProp(m, 'bed', 9, 3); addAct(m, 9, 2, 9, 3, 'bed'); addProp(m, 'stove', 1, 2); addAct(m, 1, 2, 2, 2, 'cook'); addProp(m, 'fireplace', 5, 2); m.wake = [8.5, 3.6];
  dec(m, [['firewood', 7, 2], ['coatrack', 1, 7], ['boots', 5, 7], ['basket', 3, 2]]); m.wd = [['w_pans', 1], ['w_cal', 7], ['w_frame', 10]];
  m = room('in_house1', 16, 10, { name: 'Evin', wallCol: '#f0d4a8', wallSt: 'flower', floorSt: 'herring', exit: 8, to: 'farm', out: [27, 10], seed: 21, wins: [4, 10], house: 1, fz: [[1, 2, 4, 4, 'tile']] });
  addProp(m, 'bed', 13, 3); addAct(m, 13, 2, 13, 3, 'bed'); addProp(m, 'stove', 1, 2); addAct(m, 1, 2, 2, 2, 'cook'); addProp(m, 'fireplace', 7, 2); m.wake = [12.5, 3.6];
  dec(m, [['cabinet', 3, 2], ['firewood', 9, 2], ['coatrack', 14, 8], ['catbed', 12, 7], ['boots', 7, 8], ['basket', 1, 5]]); m.wd = [['w_pans', 1], ['w_shelf', 6], ['w_cal', 12], ['w_frame', 14]];
  m = room('in_house2', 22, 12, { name: 'Evin', wallCol: '#e6d8f0', wallSt: 'diamond', floorSt: 'herring', exit: 11, to: 'farm', out: [27, 10], seed: 22, wins: [4, 9, 17], house: 1, fz: [[1, 2, 4, 5, 'tile']] });
  fill(m, 14, 2, 14, 6, TT.WALL); addProp(m, 'bed', 19, 3); addAct(m, 19, 2, 19, 3, 'bed'); addProp(m, 'stove', 1, 2); addAct(m, 1, 2, 2, 2, 'cook'); addProp(m, 'fireplace', 8, 2); m.wake = [18.5, 3.6];
  dec(m, [['cabinet', 3, 2], ['firewood', 10, 2], ['trunk', 15, 2], ['catbed', 20, 6], ['vase', 20, 9], ['coatrack', 1, 10], ['boots', 10, 10]]); m.wd = [['w_pans', 1], ['w_frame', 6], ['w_cal', 12], ['w_land', 15], ['w_clock', 20]];
  m = room('in_inn', 18, 11, { name: 'Han', wallCol: '#c8805a', wallSt: 'brick', floorSt: 'plank', exit: 9, to: 'town', out: [12, 10], seed: 23, rugs: [[6, 8, 11, 9, '#8a3a2a']], wins: [12], fz: [[10, 2, 14, 3, 'tile']] });
  addProp(m, 'counter', 2, 4, { fw: 7 }); addAct(m, 2, 4, 8, 4, 'inn'); addProp(m, 'shelf', 2, 2); addProp(m, 'shelf', 5, 2); addProp(m, 'stove', 11, 2); addProp(m, 'fireplace', 15, 2);
  for (const [tx, ty] of [[3, 7], [9, 7], [13, 6]]) { addProp(m, 'table', tx, ty); addProp(m, 'chair', tx - 1, ty); addProp(m, 'chair', tx + 2, ty); addAct(m, tx - 1, ty, tx - 1, ty, 'seat'); addAct(m, tx + 2, ty, tx + 2, ty, 'seat'); }
  addProp(m, 'bed2', 14, 9); addProp(m, 'barrel', 16, 5); addProp(m, 'barrel', 16, 6); addProp(m, 'plant', 1, 9);
  dec(m, [['crates', 1, 2], ['pot', 10, 2], ['sacks', 13, 2], ['firewood', 14, 2], ['vase', 8, 2], ['candles', 1, 6]]); m.wd = [['w_frame', 7], ['w_wreath', 9], ['w_clock', 14]];
  m = room('in_shop', 14, 10, { name: 'Dükkan', wallCol: '#cfe3c4', wallSt: 'plank', floorSt: 'tile', exit: 7, to: 'town', out: [35, 11], seed: 12, rugs: [[4, 6, 10, 8, '#3f7a5a']], wins: [] });
  addProp(m, 'counter', 2, 5, { fw: 7 }); addAct(m, 2, 5, 8, 5, 'shop'); addProp(m, 'shelf', 1, 2); addProp(m, 'shelf', 4, 2); addProp(m, 'shelf', 7, 2); addProp(m, 'bed', 12, 3); addProp(m, 'plant', 12, 7); addProp(m, 'barrel', 1, 8); addProp(m, 'crate', 2, 8);
  dec(m, [['sacks', 9, 2], ['basket', 10, 2], ['books', 11, 2], ['crates', 1, 4], ['vase', 11, 7], ['broom', 12, 8]]); m.wd = [['w_clock', 10], ['w_cal', 11]];
  m = room('in_hall', 12, 9, { name: 'Muhtarlık', wallCol: '#d9cbe8', wallSt: 'diamond', floorSt: 'herring', exit: 6, to: 'town', out: [24, 11], seed: 13, rugs: [[3, 5, 8, 7, '#3d5a8a']], wins: [5] });
  addProp(m, 'desk', 4, 4); addProp(m, 'bookshelf', 1, 2); addProp(m, 'bookshelf', 8, 2); addProp(m, 'bed', 10, 6); addProp(m, 'plant', 1, 6);
  dec(m, [['globe', 3, 2], ['vase', 7, 2], ['coatrack', 10, 2], ['candles', 10, 3], ['trunk', 1, 4], ['books', 10, 7]]); m.wd = [['w_map', 3], ['w_clock', 7], ['w_frame', 10]];
  m = room('in_blue', 16, 10, { name: 'Yılmaz Evi', wallCol: '#cfe0f2', wallSt: 'flower', floorSt: 'herring', exit: 8, to: 'town', out: [48, 18], seed: 14, rugs: [[6, 5, 11, 8, '#d9534f']], wins: [4, 12], fz: [[8, 2, 12, 3, 'tile']] });
  addProp(m, 'bed2', 1, 3); addProp(m, 'bed', 5, 3); addProp(m, 'bed', 14, 3); addProp(m, 'stove', 9, 2); addProp(m, 'table', 8, 6); addProp(m, 'sofa', 12, 7); addProp(m, 'plant', 1, 7);
  dec(m, [['toybox', 6, 2], ['guitar', 13, 2], ['cabinet', 11, 2], ['books', 3, 2], ['coatrack', 14, 7], ['catbed', 3, 8], ['boots', 7, 8], ['vase', 1, 5]]); m.wd = [['w_frame', 3], ['w_cal', 7], ['w_wreath', 8], ['w_clock', 14]];
  m = room('in_purple', 14, 9, { name: 'Demir Evi', wallCol: '#e6d3ec', wallSt: 'stripe', floorSt: 'plank', exit: 7, to: 'town', out: [45, 35], seed: 15, rugs: [[5, 4, 9, 6, '#7a45b0']], wins: [8], fz: [[1, 2, 4, 5, 'stone']] });
  addProp(m, 'bed2', 11, 3); addProp(m, 'forge', 1, 2); addProp(m, 'anvil', 3, 4); addAct(m, 3, 4, 3, 4, 'smith'); addProp(m, 'table', 6, 5); addProp(m, 'barrel', 1, 6); addProp(m, 'plant', 12, 7);
  dec(m, [['firewood', 4, 2], ['bucket', 5, 2], ['crates', 1, 7], ['candles', 9, 2], ['vase', 10, 7], ['trunk', 13, 4]]); m.wd = [['w_tools', 4], ['w_frame', 6], ['w_cal', 10]];
  m = room('in_cabin', 10, 8, { name: 'Balıkçı Kulübesi', wallCol: '#9a7a52', wallSt: 'plank', floorSt: 'dark', exit: 5, to: 'lake', out: [8, 8], seed: 16, rugs: [[3, 4, 6, 5, '#3d6fc4']], wins: [3] });
  addProp(m, 'bed', 8, 3); addProp(m, 'table', 3, 4); addProp(m, 'barrel', 1, 5); addProp(m, 'crate', 1, 6);
  dec(m, [['bucket', 6, 2], ['basket', 1, 2], ['trunk', 6, 6], ['boots', 4, 6]]); m.wd = [['w_fish', 6], ['w_map', 1], ['w_cal', 8]];
  m = room('in_workshop', 12, 9, { name: 'Atölye', wallCol: '#b8946a', wallSt: 'plank', floorSt: 'dark', exit: 6, to: 'town', out: [8, 20], seed: 17, rugs: [[3, 6, 8, 7, '#8a5a2e']], wins: [8] });
  addProp(m, 'counter', 2, 5, { fw: 6 }); addAct(m, 2, 5, 7, 5, 'build'); addProp(m, 'woodpile', 1, 2); addProp(m, 'table', 8, 3); addProp(m, 'barrel', 10, 6); addProp(m, 'crate', 1, 7); addProp(m, 'anvil', 5, 2);
  dec(m, [['crates', 10, 2], ['broom', 3, 2], ['bucket', 7, 2], ['firewood', 1, 4], ['sacks', 10, 7]]); m.wd = [['w_tools', 3], ['w_tools', 6], ['w_cal', 10]];
  m = room('in_green', 14, 9, { name: 'Kaya Evi', wallCol: '#d4ecd0', wallSt: 'dots', floorSt: 'herring', exit: 7, to: 'town', out: [11, 34], seed: 18, rugs: [[4, 5, 9, 7, '#3f8a52']], wins: [4] });
  addProp(m, 'bed2', 1, 3); addProp(m, 'bed', 12, 3); addProp(m, 'bookshelf', 5, 2); addProp(m, 'table', 6, 5); addProp(m, 'desk', 9, 4); addProp(m, 'plant', 1, 7);
  dec(m, [['easel', 12, 7], ['vase', 8, 2], ['globe', 3, 2], ['coatrack', 1, 5], ['candles', 11, 2], ['boots', 6, 7]]); m.wd = [['w_diploma', 9], ['w_land', 10], ['w_clock', 8]];
  m = room('in_fcabin', 10, 8, { name: 'Ormancı Kulübesi', wallCol: '#8a6a42', wallSt: 'plank', floorSt: 'dark', exit: 5, to: 'forest', out: [11, 21], seed: 19, rugs: [[3, 5, 6, 6, '#6e8a3a']], wins: [5] });
  addProp(m, 'bed', 8, 3); addProp(m, 'fireplace', 2, 2); addProp(m, 'table', 4, 4); addProp(m, 'barrel', 1, 6);
  dec(m, [['firewood', 4, 2], ['basket', 1, 4], ['sacks', 1, 3], ['boots', 6, 6]]); m.wd = [['w_herbs', 7], ['w_land', 1], ['w_herbs', 8]];
  // ===== Çiftlik =====
  m = newMap('farm', 56, 44, TT.G, { name: 'Çiftlik', seed: 101, fish: 'river' });
  fill(m, 0, 0, 55, 1, TT.FOR); fill(m, 0, 2, 55, 2, TT.CL);
  fill(m, 0, 0, 1, 43, TT.FOR); fill(m, 54, 0, 55, 43, TT.FOR); fill(m, 0, 42, 55, 43, TT.FOR);
  for (let y = 0; y < 44; y++) { const cx = 4 + Math.round(Math.sin(y * .22) * 1.3); for (let x = cx - 1; x <= cx + 1; x++) tset(m, x, y, TT.W); }
  fill(m, 27, 10, 28, 43, TT.D); fill(m, 27, 11, 55, 12, TT.D);
  placeBuilding(m, 'farmhouse', 24, 9, 'in_house', 6, 7);
  addProp(m, 'bin', 32, 9); addAct(m, 32, 9, 32, 9, 'bin');
  fill(m, 34, 0, 35, 10, TT.D); addWarp(m, 34, 0, 35, 0, 'forest', 31, 46, 3);
  addWarp(m, 55, 11, 55, 12, 'town', 1, 11, 2);
  addWarp(m, 27, 43, 28, 43, 'lake', 13, 1, 0);
  m.field = { x0: 20, y0: 16, x1: 50, y1: 39 }; m.pen = { x0: 9, y0: 12, x1: 18, y1: 19 };
  m.grove = { x0: 8, y0: 24, x1: 18, y1: 40 };
  m.roam = { coop: { x0: 9, y0: 12, x1: 18, y1: 19 }, barn: { x0: 45, y0: 4, x1: 52, y1: 9 }, pet: { x0: 20, y0: 11, x1: 36, y1: 15 } };
  forestProps(m);

  // ===== Kasaba =====
  m = newMap('town', 60, 44, TT.G, { name: 'Kasaba', seed: 202 });
  fill(m, 0, 0, 59, 1, TT.FOR); fill(m, 0, 2, 59, 3, TT.CL); fill(m, 49, 4, 57, 6, TT.CL);
  fill(m, 0, 0, 1, 43, TT.FOR); fill(m, 58, 0, 59, 43, TT.FOR); fill(m, 0, 42, 59, 43, TT.FOR);
  fill(m, 0, 11, 21, 12, TT.D); fill(m, 20, 11, 40, 26, TT.C); fill(m, 29, 27, 30, 43, TT.D);
  fill(m, 41, 19, 55, 20, TT.D); fill(m, 54, 7, 55, 20, TT.D); fill(m, 53, 7, 53, 7, TT.D); fill(m, 48, 18, 48, 18, TT.D);
  fill(m, 31, 36, 46, 37, TT.D); fill(m, 45, 35, 46, 36, TT.D);
  fill(m, 8, 20, 9, 22, TT.D); fill(m, 8, 21, 19, 22, TT.D);
  placeBuilding(m, 'workshop', 6, 19, 'in_workshop', 6, 7);
  fill(m, 12, 10, 13, 10, TT.D); placeBuilding(m, 'inn', 9, 9, 'in_inn', 9, 9);
  placeBuilding(m, 'townhall', 21, 10, 'in_hall', 6, 7);
  placeBuilding(m, 'shop', 32, 10, 'in_shop', 7, 8);
  placeBuilding(m, 'house_blue', 45, 17, 'in_blue', 8, 8);
  placeBuilding(m, 'house_purple', 42, 34, 'in_purple', 7, 7);
  fill(m, 11, 34, 12, 37, TT.D); fill(m, 11, 36, 30, 37, TT.D);
  placeBuilding(m, 'house_green', 8, 33, 'in_green', 7, 7);
  addProp(m, 'mine', 52, 6); addWarp(m, 53, 6, 53, 6, 'mine', 14, 19, 3);
  addProp(m, 'fountain', 29, 20); addProp(m, 'bench', 24, 24); addProp(m, 'bench', 35, 24); addAct(m, 24, 24, 25, 24, 'seat'); addAct(m, 35, 24, 36, 24, 'seat');
  for (const [x, y] of [[21, 13], [39, 13], [21, 25], [39, 25], [31, 34]]) addProp(m, 'lamp', x, y);
  addProp(m, 'woodpile', 42, 9); addProp(m, 'barrel', 40, 9); addProp(m, 'crate', 50, 9);
  addProp(m, 'sign', 3, 10, { text: '← Çiftlik' }); addProp(m, 'sign', 31, 41, { text: 'Göl ↓' }); addProp(m, 'sign', 56, 9, { text: 'Maden' });
  addWarp(m, 0, 11, 0, 12, 'farm', 54, 11, 1);
  addWarp(m, 29, 43, 30, 43, 'lake', 44, 1, 0);
  scatterTrees(m, 46, ['oak', 'oak', 'pine', 'sakura', 'bush']);
  forestProps(m);

  // ===== Göl =====
  m = newMap('lake', 60, 36, TT.G, { name: 'Göl', seed: 303, fish: 'lake' });
  fill(m, 0, 0, 59, 1, TT.FOR); fill(m, 0, 0, 1, 35, TT.FOR); fill(m, 58, 0, 59, 35, TT.FOR); fill(m, 0, 34, 59, 35, TT.FOR);
  for (let y = 0; y < 36; y++) for (let x = 0; x < 60; x++) {
    const dx = (x + .5 - 31) / 17, dy = (y + .5 - 22) / 8.5, d = dx * dx + dy * dy;
    if (d < 1) tset(m, x, y, TT.W); else if (d < 1.32 && tget(m, x, y) === TT.G) tset(m, x, y, TT.S);
  }
  fill(m, 13, 0, 14, 9, TT.D); fill(m, 8, 8, 46, 9, TT.D); fill(m, 44, 0, 45, 9, TT.D);
  fill(m, 30, 10, 31, 19, TT.BR);
  placeBuilding(m, 'cabin', 6, 7, 'in_cabin', 5, 6);
  addProp(m, 'boat', 37, 24); addProp(m, 'lamp', 29, 10); addProp(m, 'lamp', 12, 10); addProp(m, 'barrel', 11, 6);
  addWarp(m, 13, 0, 14, 0, 'farm', 27, 42, 3);
  addWarp(m, 44, 0, 45, 0, 'town', 29, 42, 3);
  scatterTrees(m, 34, ['oak', 'pine', 'pine', 'sakura', 'bush']);
  { const R = mulberry(77); for (let i = 0; i < 14; i++) { const x = 10 + Math.floor(R() * 42), y = 11 + Math.floor(R() * 22); if (tget(m, x, y) === TT.S && !occupied(m, x, y, 1) && tget(m, x, y - 1) !== TT.BR) addProp(m, 'rockd', x, y); } }
  forestProps(m);

  // ===== Orman =====
  m = newMap('forest', 64, 48, TT.G, { name: 'Orman', seed: 505, fish: 'river', forest: true });
  fill(m, 0, 0, 63, 2, TT.FOR); fill(m, 0, 0, 2, 47, TT.FOR); fill(m, 61, 0, 63, 47, TT.FOR); fill(m, 0, 45, 63, 47, TT.FOR);
  const scx = y => 46 + Math.round(Math.sin(y * .17) * 3);
  for (let y = 0; y < 48; y++) { tset(m, scx(y), y, TT.W); tset(m, scx(y) + 1, y, TT.W); }
  for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) { const dx = (x + .5 - 16) / 5.5, dy = (y + .5 - 11) / 3.8; if (dx * dx + dy * dy < 1) tset(m, x, y, TT.W); }
  fill(m, 31, 24, 32, 47, TT.D); fill(m, 12, 24, 32, 25, TT.D); fill(m, 11, 21, 12, 25, TT.D); fill(m, 31, 10, 32, 24, TT.D); fill(m, 31, 9, 55, 10, TT.D);
  for (const y of [9, 10]) { tset(m, scx(y), y, TT.BR); tset(m, scx(y) + 1, y, TT.BR); }
  placeBuilding(m, 'fcabin', 9, 20, 'in_fcabin', 5, 6);
  addWarp(m, 31, 47, 32, 47, 'farm', 34, 1, 0);
  fill(m, 55, 9, 63, 10, TT.D); addWarp(m, 63, 9, 63, 10, 'deepforest', 1, 19, 2);
  m.clear = [[31, 31, 4], [22, 36, 4], [52, 30, 4], [40, 18, 3], [16, 17, 2], [38, 40, 3]];
  { const R = mulberry(5051), inClear = (x, y) => m.clear.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) <= r);
    for (let y = 3; y < 45; y++) for (let x = 3; x < 61; x++) {
      if (tget(m, x, y) !== TT.G || inClear(x, y) || R() > .4) continue;
      let near = false; for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) { const t = tget(m, x + dx, y + dy); if (t === TT.D || t === TT.BR) { near = true; break; } }
      if (near || occupied(m, x, y, 0)) continue;
      const r = R(); addProp(m, r < .45 ? 'pine' : r < .85 ? 'oak' : 'bush', x, y, { v: Math.floor(R() * 6), jx: Math.round((R() - .5) * 4) });
    } }
  forestProps(m);

  // ===== Yaşlı Orman =====
  m = newMap('deepforest', 52, 40, TT.G, { name: 'Yaşlı Orman', seed: 606, fish: 'lake', forest: true });
  fill(m, 0, 0, 51, 2, TT.FOR); fill(m, 0, 0, 2, 39, TT.FOR); fill(m, 49, 0, 51, 39, TT.FOR); fill(m, 0, 37, 51, 39, TT.FOR);
  fill(m, 30, 3, 44, 5, TT.CL);
  for (let y = 0; y < 40; y++) for (let x = 0; x < 52; x++) { const dx = (x + .5 - 37) / 6, dy = (y + .5 - 10) / 3.6; if (dx * dx + dy * dy < 1) tset(m, x, y, TT.W); }
  for (let y = 2; y <= 6; y++) { tset(m, 37, y, TT.W); tset(m, 38, y, TT.W); }
  fill(m, 0, 19, 24, 20, TT.D); fill(m, 23, 12, 24, 30, TT.D); fill(m, 23, 29, 40, 30, TT.D); fill(m, 23, 12, 30, 13, TT.D);
  addWarp(m, 0, 19, 0, 20, 'forest', 62, 9, 1);
  m.clear = [[16, 30, 4], [40, 24, 4], [10, 9, 3], [33, 18, 3]];
  { const R = mulberry(6061), inClear = (x, y) => m.clear.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) <= r);
    for (let y = 3; y < 37; y++) for (let x = 3; x < 49; x++) {
      if (tget(m, x, y) !== TT.G || inClear(x, y) || R() > .48) continue;
      let near = false; for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) { const t = tget(m, x + dx, y + dy); if (t === TT.D || t === TT.W) { near = true; break; } }
      if (near || occupied(m, x, y, 0)) continue;
      const r = R(); addProp(m, r < .6 ? 'pine' : r < .9 ? 'oak' : 'bush', x, y, { v: Math.floor(R() * 6), jx: Math.round((R() - .5) * 4) });
    } }
  forestProps(m);

  // ===== Maden =====
  m = newMap('mine', 30, 22, TT.RW, { name: 'Maden', seed: 404, indoor: true, cave: true, dark: .5 });
  fill(m, 2, 3, 27, 19, TT.R);
  { const R = mulberry(404); for (let i = 0; i < 26; i++) { const x = 2 + Math.floor(R() * 26), y = R() < .5 ? 3 : 19; if (Math.abs(x - 14.5) > 2) tset(m, x, y, TT.RW); } }
  fill(m, 14, 19, 15, 21, TT.R);
  addWarp(m, 14, 21, 15, 21, 'town', 53, 7, 0);
  addProp(m, 'lift', 18, 18); addAct(m, 18, 18, 19, 18, 'elevator'); m.down = [14, 5];
  for (const [x, y] of [[6, 2], [14, 2], [23, 2], [3, 11], [26, 11]]) addProp(m, 'torch', x, y);
  m.area = { x0: 3, y0: 4, x1: 26, y1: 17 };

  for (const mm of Object.values(MAPS)) finalizeMap(mm);
}

function finalizeMap(m) {
  m.solid = new Uint8Array(m.w * m.h);
  for (let i = 0; i < m.t.length; i++) if (SOLID_T.has(m.t[i])) m.solid[i] = 1;
  for (const p of m.props) if (p.solid) for (let y = p.y - p.fh + 1; y <= p.y; y++) for (let x = p.x; x < p.x + p.fw; x++) if (x >= 0 && y >= 0 && x < m.w && y < m.h) m.solid[y * m.w + x] = 1;
  for (const k in m.warps) { const [x, y] = k.split(',').map(Number); m.solid[y * m.w + x] = 0; }
  // haritalar arası bağlantılar (köylüler için)
  m.links = {};
  for (const [k, w] of Object.entries(m.warps)) if (!m.links[w.to]) { const [x, y] = k.split(',').map(Number); m.links[w.to] = { x, y, tx: w.tx, ty: w.ty }; }
}
const mapSolid = (m, x, y) => x < 0 || y < 0 || x >= m.w || y >= m.h || m.solid[y * m.w + x] === 1;

// ---------- Yol bulma ----------
function walkableFor(m, x, y) {
  if (mapSolid(m, x, y)) return false;
  if (m.id === 'farm' && typeof plotSolid === 'function' && plotSolid(x, y)) return false;
  const o = W && W.objs && W.objs[m.id] && W.objs[m.id][K(x, y)];
  return !(o && o.k !== 'grass');
}
function nearestWalkable(m, x, y) {
  if (walkableFor(m, x, y)) return [x, y];
  for (let r = 1; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (walkableFor(m, x + dx, y + dy)) return [x + dx, y + dy];
  return [x, y];
}
function findPath(m, sx, sy, tx, ty) {
  [tx, ty] = nearestWalkable(m, tx, ty);
  const N = m.w * m.h, gS = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const s = sy * m.w + sx, t = ty * m.w + tx; gS[s] = 0;
  const open = [s], h = i => Math.hypot(i % m.w - tx, (i / m.w | 0) - ty);
  let it = 0;
  while (open.length && it++ < 6000) {
    let bi = 0, bf = 1e9; for (let i = 0; i < open.length; i++) { const f = gS[open[i]] + h(open[i]); if (f < bf) { bf = f; bi = i; } }
    const cur = open.splice(bi, 1)[0]; if (cur === t) break; closed[cur] = 1;
    const cx = cur % m.w, cy = cur / m.w | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy;
      if (!walkableFor(m, nx, ny) && !(nx === tx && ny === ty)) continue;
      if (dx && dy && (!walkableFor(m, cx + dx, cy) || !walkableFor(m, cx, cy + dy))) continue;
      const ni = ny * m.w + nx; if (closed[ni]) continue;
      const ng = gS[cur] + (dx && dy ? 1.42 : 1);
      if (ng < gS[ni]) { gS[ni] = ng; from[ni] = cur; if (!open.includes(ni)) open.push(ni); }
    }
  }
  if (from[t] === -1 && s !== t) return [[tx + .5, ty + .5]];
  const path = []; let c = t; while (c !== s && c !== -1) { path.push([c % m.w + .5, (c / m.w | 0) + .5]); c = from[c]; }
  return path.reverse();
}
function mapRoute(a, b) {
  if (a === b) return [];
  const prev = { [a]: null }, q = [a];
  while (q.length) { const c = q.shift(); if (c === b) break; for (const n of Object.keys(MAPS[c].links)) if (!(n in prev)) { prev[n] = c; q.push(n); } }
  if (!(b in prev)) return null;
  const seq = []; let c = b; while (prev[c] !== null) { seq.unshift({ from: prev[c], to: c }); c = prev[c]; }
  return seq.map(s => ({ map: s.from, ...MAPS[s.from].links[s.to], to: s.to }));
}

// ---------- Maden katları (her iki cihazda aynı tohumla üretilir) ----------
function buildMineFloor(n) {
  const id = 'mine_' + n; if (MAPS[id]) return MAPS[id];
  const W2 = 34, H2 = 26, tier = n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;
  const m = newMap(id, W2, H2, TT.RW, { name: `Maden · ${n}. Kat`, seed: 7000 + n, indoor: true, cave: true, dark: Math.min(.78, .48 + n * .008), mine: n, tier });
  let best = null;
  for (let attempt = 0; attempt < 6 && !best; attempt++) {
    const R = mulberry(7000 + n * 31 + attempt * 977);
    let g = new Uint8Array(W2 * H2);
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) g[y * W2 + x] = (x < 2 || y < 3 || x >= W2 - 2 || y >= H2 - 2) ? 1 : (R() < .43 ? 1 : 0);
    for (let it = 0; it < 4; it++) {
      const n2 = new Uint8Array(g);
      for (let y = 3; y < H2 - 2; y++) for (let x = 2; x < W2 - 2; x++) { let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) c += g[(y + dy) * W2 + x + dx]; n2[y * W2 + x] = c >= 5 ? 1 : 0; }
      g = n2;
    }
    let sx = -1, sy = -1, bd = 1e9;
    for (let y = 4; y < H2 - 3; y++) for (let x = 3; x < W2 - 3; x++) if (!g[y * W2 + x] && !g[(y + 1) * W2 + x]) { const d = Math.hypot(x - W2 / 2, y - (H2 - 6)); if (d < bd) { bd = d; sx = x; sy = y; } }
    if (sx < 0) continue;
    const seen = new Uint8Array(W2 * H2), q = [sy * W2 + sx]; seen[q[0]] = 1; let cnt = 0;
    while (q.length) { const c = q.pop(); cnt++; const cx = c % W2, cy = c / W2 | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy, ni = ny * W2 + nx; if (nx >= 0 && ny >= 0 && nx < W2 && ny < H2 && !g[ni] && !seen[ni]) { seen[ni] = 1; q.push(ni); } } }
    if (cnt > 180 || attempt === 5) best = { seen, sx, sy };
  }
  for (let i = 0; i < W2 * H2; i++) if (best.seen[i]) m.t[i] = TT.R;
  m.up = [best.sx, best.sy]; m.arrive = [best.sx, best.sy + 1];
  m.open = []; for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) if (m.t[y * W2 + x] === TT.R && Math.hypot(x - best.sx, y - best.sy) > 2.5) m.open.push([x, y]);
  finalizeMap(m);
  if (typeof prepMap === 'function' && typeof PSPR !== 'undefined' && PSPR.oak) prepMap(m);
  return m;
}
