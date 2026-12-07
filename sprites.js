'use strict';
/* =========================================================
   Piksel sanat sprite üretici. Şekiller küçük tuvallere
   çizilir, kenarları keskinleştirilir ve koyu dış çizgi
   eklenir. Hiçbir harici resim dosyası kullanılmaz.
   ========================================================= */
const OUTC = '#2a1b12';
// küçük sprite tuvalleri CPU'da açılır: piksel okuma (gölge, kenar, renk) GPU'dan ~25 kat hızlı, çizimi de yavaşlatmaz.
// büyük tuvaller (harita zemini vb.) GPU'da kalır.
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; if (w * h <= 65536) c.getContext('2d', { willReadFrequently: true }); return c; }
function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
function shade(h, amt) { const [r, g, b] = hexRGB(h); const f = v => Math.max(0, Math.min(255, v + amt)); return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }
function crisp(c) {
  const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 3; i < a.length; i += 4) a[i] = a[i] >= 110 ? 255 : 0;
  g.putImageData(d, 0, 0); return c;
}
function outline(c, col = OUTC) {
  const w = c.width, h = c.height, g = c.getContext('2d'), d = g.getImageData(0, 0, w, h), a = d.data, o = new Uint8ClampedArray(a);
  const [r, gg, b] = hexRGB(col);
  const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (a[i + 3]) continue;
    if (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1)) { o[i] = r; o[i + 1] = gg; o[i + 2] = b; o[i + 3] = 255; }
  }
  g.putImageData(new ImageData(o, w, h), 0, 0); return c;
}
function mk(w, h, fn, ol = OUTC) {
  const c = cnv(w, h), g = c.getContext('2d', { willReadFrequently: true });
  fn(g); crisp(c); if (ol) outline(c, ol); if (w === 16 && h === 16) { c._fn = fn; c._ol = ol; } return c;
}
// simgeleri 2 kat çözünürlükte yeniden çiz (aynı çizim tarifiyle, daha ince detay)
// elle çizilenler hemen; geri kalanı oyun açıldıktan sonra parça parça (açılışı yavaşlatmasın)
function hiOne(k) { const c = ICON[k]; if (!c || !c._fn || c.width !== 16 || c._hi) return false; try { const h = cnv(32, 32), g = h.getContext('2d'); g.imageSmoothingEnabled = false; g.scale(2, 2); c._fn(g); crisp(h); if (c._ol) outline(h, c._ol); h._hi = 1; ICON[k] = h; if (ICON_URL[k]) ICON_URL[k] = h.toDataURL(); return true; } catch (e) { return false; } }
function hiIcons() {
  if (typeof iconOverrides === 'function') iconOverrides();
  const keys = Object.keys(ICON).filter(k => ICON[k] && ICON[k]._fn && !ICON[k]._hi); let i = 0;
  const step = () => { const t = performance.now(); while (i < keys.length && performance.now() - t < 12) hiOne(keys[i++]); if (i < keys.length) setTimeout(step, 30); else if (typeof refreshInvUI === 'function') { try { buildHotbar(); refreshInvUI(); } catch (e) { } } };
  setTimeout(step, 400);
}
function mirror(c) { const m = cnv(c.width, c.height), g = m.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return m; }
// şekil yardımcıları
const sE = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const sP = (g, pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); };
const sL = (g, x1, y1, x2, y2, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
const sR = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

const ICON = {}, ICON_URL = {}, SPR = {};
const WOOD = '#a0683a', WOODL = '#c48a52', METAL = '#c3ccd3', METALD = '#7e8a93';

function buildIcons() {
  ICON.hoe = mk(16, 16, g => { sL(g, 3, 14, 11, 5, 2, WOOD); sP(g, [8, 2, 14, 2, 14, 6, 12, 6, 12, 4, 8, 4], METAL); sR(g, 13, 2, 1, 4, METALD); });
  ICON.can = mk(16, 16, g => { sL(g, 10, 9, 14, 4, 2, '#5f87a3'); sR(g, 2, 6, 9, 8, '#7fa6c2'); sR(g, 3, 7, 2, 6, '#a9cbe0'); g.strokeStyle = '#5f87a3'; g.lineWidth = 1.5; g.beginPath(); g.arc(6.5, 6, 3, Math.PI, 0); g.stroke(); sR(g, 2, 12, 9, 2, '#5f87a3'); });
  ICON.scythe = mk(16, 16, g => { sL(g, 3, 14, 9, 3, 2, WOOD); g.strokeStyle = METAL; g.lineWidth = 2.5; g.beginPath(); g.arc(4, 9, 9, -1.25, -0.2); g.stroke(); });
  ICON.pick = mk(16, 16, g => { sL(g, 8, 14, 8, 5, 2, WOOD); g.strokeStyle = METAL; g.lineWidth = 2.5; g.beginPath(); g.arc(8, 11, 7, -2.7, -0.45); g.stroke(); });
  ICON.axe = mk(16, 16, g => { sL(g, 4, 14, 10, 3, 2, WOOD); sP(g, [8, 2, 13, 1, 14, 7, 10, 7], METAL); sR(g, 13, 2, 1, 5, '#e8eef2'); });
  ICON.rod = mk(16, 16, g => { sL(g, 2, 14, 13, 2, 1.6, WOOD); sR(g, 13, 3, 1, 8, '#e8e8e8'); sE(g, 13, 12, 1.8, 1.8, '#e74c3c'); sR(g, 3, 12, 2, 2, '#555'); });

  const sack = col => mk(16, 16, g => { sE(g, 8, 10.5, 5.5, 4.8, '#d9b57c'); sR(g, 6, 3, 4, 4, '#c49a5e'); sR(g, 5, 5, 6, 1.5, '#8a5a2e'); sE(g, 8, 11, 2.6, 2.6, col); sR(g, 4, 9, 1, 3, '#ecd1a0'); });
  ICON.s_carrot = sack('#f08a24'); ICON.s_potato = sack('#b08850'); ICON.s_straw = sack('#e0303a'); ICON.s_corn = sack('#f4d03f'); ICON.s_pumpkin = sack('#e67e22');
  ICON.carrot = mk(16, 16, g => { sP(g, [2, 14, 9, 6, 12, 9], '#f08a24'); sL(g, 5, 11, 8, 8, 1, '#ffb35c'); sL(g, 10, 7, 12, 2, 1.5, '#4caf50'); sL(g, 11, 7, 15, 4, 1.5, '#3d9440'); sL(g, 10, 6, 8, 2, 1.5, '#5cc23f'); });
  ICON.potato = mk(16, 16, g => { sE(g, 8, 9, 6, 4.5, '#c9a36b'); sE(g, 7, 7.5, 3.5, 2, '#dfc08e'); sR(g, 5, 9, 1, 1, '#94703f'); sR(g, 10, 10, 1, 1, '#94703f'); sR(g, 9, 7, 1, 1, '#94703f'); });
  ICON.straw = mk(16, 16, g => { sE(g, 8, 9.5, 4.8, 4.2, '#e0303a'); sP(g, [3.5, 10, 12.5, 10, 8, 15], '#e0303a'); sE(g, 6.5, 8.5, 1.6, 1.6, '#ff6b6b'); for (const [a, b] of [[6, 11], [9, 9], [10, 12], [8, 13], [7, 7]]) sR(g, a, b, 1, 1, '#ffe08a'); sP(g, [4, 5, 12, 5, 8, 8], '#4caf50'); sR(g, 7.5, 2, 1, 4, '#3d9440'); });
  ICON.corn = mk(16, 16, g => { sE(g, 8, 8, 3, 6, '#f4d03f'); for (let y = 4; y < 13; y += 2) for (let x = 6; x < 11; x += 2) sR(g, x, y, 1, 1, '#d9b023'); sP(g, [3, 15, 7, 4, 7, 15], '#5cae3e'); sP(g, [13, 15, 9, 5, 9, 15], '#4a9a33'); });
  ICON.pumpkin = mk(16, 16, g => { sE(g, 8, 10, 6.5, 5, '#e67e22'); sE(g, 8, 10, 2.5, 5, '#f39c3c'); sR(g, 5, 7, 1, 7, '#c0631a'); sR(g, 10, 7, 1, 7, '#c0631a'); sR(g, 7, 3, 2, 3, '#6e4220'); sE(g, 11, 4, 2, 1.2, '#4caf50'); });
  ICON.hay = mk(16, 16, g => { sR(g, 2, 5, 12, 9, '#e2c25a'); for (let x = 3; x < 14; x += 2) sR(g, x, 5, 1, 9, '#caa83e'); sR(g, 2, 8, 12, 2, '#8a5a2e'); sR(g, 2, 4, 3, 1, '#f0d77a'); sR(g, 9, 3, 2, 2, '#f0d77a'); });
  ICON.wood = mk(16, 16, g => { sR(g, 2, 5, 10, 7, WOOD); sR(g, 2, 6, 10, 1, WOODL); sR(g, 2, 10, 10, 1, '#7a4a24'); sE(g, 12, 8.5, 2.6, 3.5, '#e0b27a'); sE(g, 12, 8.5, 1.2, 1.6, '#b98446'); });
  const rockI = spk => mk(16, 16, g => { sE(g, 8, 9.5, 6, 4.8, '#8f8f8f'); sE(g, 6.5, 8, 3, 2, '#b8b8b8'); sR(g, 9, 11, 3, 1, '#6d6d6d'); if (spk) for (const [a, b] of [[5, 10], [10, 8], [8, 12], [11, 11]]) sR(g, a, b, 2, 2, spk); });
  ICON.stone = rockI(null); ICON.copper = rockI('#e67e22'); ICON.iron = rockI('#eef3f6');
  ICON.gem = mk(16, 16, g => { sP(g, [8, 2, 13, 7, 8, 14, 3, 7], '#9b4fff'); sP(g, [8, 2, 13, 7, 8, 7], '#c79bff'); sP(g, [3, 7, 8, 7, 8, 14], '#7a35d6'); sR(g, 6, 5, 1, 2, '#fff'); });
  ICON.egg = mk(16, 16, g => { sE(g, 8, 9, 4.5, 5.5, '#f7ecd9'); sE(g, 6.5, 7, 1.5, 2, '#ffffff'); sE(g, 10, 12, 2, 1.2, '#e3d3b8'); });
  ICON.milk = mk(16, 16, g => { sR(g, 4, 6, 8, 9, '#f6f6f6'); sR(g, 6, 3, 4, 3, '#ececec'); sR(g, 6, 1, 4, 2, '#3d7fd6'); sR(g, 4, 9, 8, 3, '#7fb3f0'); sR(g, 5, 6, 1, 3, '#fff'); });
  const fishI = (c, belly, fin) => mk(16, 16, g => { sP(g, [5, 8, 1, 4, 1, 12], fin); sE(g, 9, 8, 5.5, 3.6, c); sE(g, 9.5, 9.6, 4, 1.4, belly); sP(g, [7, 5, 10, 2, 11, 5], fin); sR(g, 12, 7, 1, 1, '#111'); sR(g, 8, 6, 2, 1, shade(c, 40)); });
  ICON.f_hamsi = fishI('#7f9bb0', '#dfe8ee', '#5e7a8f'); ICON.f_sazan = fishI('#b59a52', '#e8d9a8', '#8f7536'); ICON.f_levrek = fishI('#6e8f7a', '#d5e3d8', '#4c6b57');
  ICON.f_alabalik = fishI('#c27a8a', '#f2d6dc', '#9b5565'); ICON.f_balon = mk(16, 16, g => { sE(g, 8, 8, 6, 5.5, '#e8c75a'); sE(g, 8, 10, 4, 2.5, '#fff3c2'); for (const [a, b] of [[3, 4], [13, 4], [2, 9], [14, 9], [8, 2]]) sR(g, a, b, 1, 1, '#a0822a'); sR(g, 10, 6, 2, 2, '#fff'); sR(g, 11, 7, 1, 1, '#111'); });
  ICON.f_ahtapot = mk(16, 16, g => { for (const [a, b] of [[4, 3], [7, 6], [9, 10], [12, 13]]) sL(g, a + 1, 9, b, 15, 2, '#d9534f'); sE(g, 8, 6, 5, 4.5, '#e25c58'); sR(g, 5, 5, 2, 2, '#fff'); sR(g, 9, 5, 2, 2, '#fff'); sR(g, 6, 6, 1, 1, '#111'); sR(g, 10, 6, 1, 1, '#111'); });
  ICON.coin = mk(12, 12, g => { sE(g, 6, 6, 4.5, 4.5, '#f4c430'); sE(g, 6, 6, 2.6, 2.6, '#e0a81e'); sR(g, 4, 3, 2, 1, '#fff2a8'); });
}
function buildAnimals() {
  const chick = f => mk(16, 16, g => {
    sR(g, 8, 13, 1, 3 - f, '#f5a623'); sR(g, 11, 13, 1, 2 + f, '#f5a623');
    sP(g, [12, 5, 15, 8, 12, 11], '#ececec'); sE(g, 9, 10, 5, 4, '#fafafa'); sE(g, 10, 10.5, 3, 2, '#e3e3e3');
    sE(g, 5, 6 + f * .5, 3, 3, '#fafafa'); sR(g, 4, 2 + f * .5, 3, 2, '#e74c3c'); sR(g, 3, 8 + f * .5, 1, 2, '#e74c3c');
    sP(g, [2.5, 5.5 + f * .5, 0.5, 6.5 + f * .5, 2.5, 7.5 + f * .5], '#f5a623'); sR(g, 4, 5 + f * .5, 1, 1, '#111');
  });
  const cow = f => mk(24, 20, g => {
    const legs = f ? [[7, 1], [10, 0], [16, 0], [19, 1]] : [[7, 0], [10, 1], [16, 1], [19, 0]];
    for (const [x, u] of legs) { sR(g, x, 13, 2, 5 - u, '#f2f2f2'); sR(g, x, 17 - u, 2, 1, '#3b2a1e'); }
    sL(g, 21, 7, 22.5, 12, 1, '#d8d8d8'); sR(g, 22, 12, 2, 2, '#2b2b2b');
    sR(g, 6, 5, 16, 9, '#f7f7f7'); sE(g, 6.5, 9.5, 1.5, 4.5, '#f7f7f7'); sE(g, 21, 9.5, 1.5, 4.5, '#f7f7f7');
    sE(g, 10, 8, 2.6, 2, '#2b2b2b'); sE(g, 16, 10.5, 3, 2, '#2b2b2b'); sE(g, 19, 6.5, 1.6, 1.4, '#2b2b2b'); sE(g, 14, 13.5, 2, 1.2, '#f2b8b8');
    sR(g, 1, 3, 6, 7, '#f7f7f7'); sR(g, 0, 7, 4, 4, '#f2b8b8'); sR(g, 1, 8, 1, 1, '#a46a6a'); sR(g, 3, 5, 1, 1, '#111');
    sR(g, 2, 1, 1, 2, '#efe2c4'); sR(g, 5, 1, 1, 2, '#efe2c4'); sR(g, 6, 3, 2, 1, '#f2b8b8');
  });
  SPR.chicken = [chick(0), chick(1)]; SPR.chickenR = SPR.chicken.map(mirror);
  SPR.cow = [cow(0), cow(1)]; SPR.cowR = SPR.cow.map(mirror);
  SPR.heart = mk(9, 8, g => { sE(g, 2.5, 2.5, 2.2, 2.2, '#ff4d6d'); sE(g, 6.5, 2.5, 2.2, 2.2, '#ff4d6d'); sP(g, [0.5, 3, 8.5, 3, 4.5, 7.5], '#ff4d6d'); sR(g, 2, 1, 1, 1, '#ffc2cf'); });
  SPR.bang = mk(9, 13, g => { sR(g, 1, 1, 7, 11, '#ffffff'); sR(g, 4, 3, 1, 5, '#e74c3c'); sR(g, 4, 9, 1, 1, '#e74c3c'); });
  SPR.think = mk(11, 9, g => { sE(g, 6, 4, 4.5, 3.5, '#ffffff'); sR(g, 3, 4, 5, 1, '#e2c25a'); sE(g, 1.5, 7.5, 1, 1, '#ffffff'); });
}
function makeTree(seed, kind) {
  const R = mulberry(seed);
  const pal = kind === 1 ? ['#24572a', '#2f7334', '#3f8f40', '#5aad52'] : ['#2c6a29', '#3c8a33', '#56a845', '#7cc95a'];
  const c = cnv(32, 44), g = c.getContext('2d');
  sR(g, 13, 26, 6, 16, '#6e4220'); sR(g, 13, 26, 2, 16, '#8f5a2e'); sR(g, 11, 40, 10, 3, '#6e4220'); sR(g, 17, 30, 1, 6, '#55321a');
  const cl = [[16, 17, 12], [8, 21, 7], [24, 21, 7], [16, 9, 9], [10, 13, 6.5], [22, 13, 6.5]];
  for (const [x, y, r] of cl) sE(g, x, y + 2, r, r * .95, pal[0]);
  for (const [x, y, r] of cl) sE(g, x - 1, y, r - 1.5, r * .9 - 1.5, pal[1]);
  for (const [x, y, r] of cl) sE(g, x - 2.5, y - 2.5, r * .5, r * .45, pal[2]);
  for (const [x, y, r] of cl.slice(3)) sE(g, x - 3, y - 3.5, r * .22, r * .2, pal[3]);
  crisp(c);
  // doku
  const d = g.getImageData(0, 0, 32, 44), a = d.data;
  for (let i = 0; i < 90; i++) { const x = 3 + Math.floor(R() * 26), y = 2 + Math.floor(R() * 26), j = (y * 32 + x) * 4; if (a[j + 3] && y < 27) { const [r, gg, b] = hexRGB(R() < .5 ? pal[0] : pal[2]); a[j] = r; a[j + 1] = gg; a[j + 2] = b; } }
  g.putImageData(d, 0, 0);
  if (kind === 2) for (let i = 0; i < 9; i++) { const x = 6 + Math.floor(R() * 20), y = 5 + Math.floor(R() * 18); sR(g, x, y, 2, 2, '#e8473c'); sR(g, x, y, 1, 1, '#ff9a8a'); }
  if (kind === 3) for (let i = 0; i < 14; i++) { const x = 5 + Math.floor(R() * 22), y = 4 + Math.floor(R() * 20); sR(g, x, y, 1, 1, '#ffd1e3'); sR(g, x + 1, y, 1, 1, '#ff9ec4'); }
  return outline(c, '#1a2e14');
}
function buildWorld() {
  SPR.trees = [makeTree(11, 0), makeTree(23, 1), makeTree(37, 2), makeTree(51, 3), makeTree(64, 0), makeTree(78, 1)];
  const rock = (big, spk) => mk(16, 16, g => {
    if (big) { sE(g, 8, 10, 6.8, 5.5, '#7d8486'); sE(g, 7, 8.5, 5, 3.8, '#9aa2a4'); sE(g, 5.5, 7, 2.2, 1.6, '#c3c9ca'); sR(g, 9, 12, 3, 1, '#626a6c'); }
    else { sE(g, 8, 11, 4.5, 3.4, '#868d8f'); sE(g, 7, 10, 2.5, 1.8, '#b2b9ba'); }
    if (spk) for (const [a, b] of [[4, 10], [10, 7], [9, 12], [12, 10]]) { sR(g, a, b, 2, 2, spk); sR(g, a, b, 1, 1, '#ffffff'); }
  }, '#2b2a2a');
  SPR.rock = rock(true); SPR.pebble = rock(false);
  SPR.ore = { copper: rock(true, '#e67e22'), iron: rock(true, '#dfe8ee'), gem: rock(true, '#b05cff') };
  SPR.stump = mk(16, 16, g => { sR(g, 3, 8, 10, 6, '#6e4220'); sR(g, 3, 8, 3, 6, '#8f5a2e'); sR(g, 1, 13, 14, 2, '#6e4220'); sE(g, 8, 8, 5, 2.4, '#d6a46c'); sE(g, 8, 8, 2.5, 1.2, '#b98446'); });
  SPR.twig = mk(16, 16, g => { sL(g, 3, 12, 13, 10, 1.6, '#7a4a24'); sL(g, 9, 11, 11, 7, 1, '#7a4a24'); sE(g, 11.5, 6.5, 1.8, 1.2, '#5cae3e'); });
  SPR.grass = [0, 1].map(v => mk(16, 16, g => {
    const bl = v ? [[1, 9], [4, 12], [7, 10], [10, 13], [12, 8]] : [[2, 11], [5, 9], [8, 13], [11, 10]];
    bl.forEach(([x, h], i) => sP(g, [x, 15, x + 1.6, 15 - h, x + 3.4, 15], ['#3f8f2c', '#5aae3b', '#73c749'][i % 3]));
  }, '#25501b'));
  // ürün sprite'ları (16x24, alt kısım karenin dibine oturur)
  const lf = '#3f9b2f', lfL = '#62c443';
  const base = {
    0: g => { sR(g, 6, 18, 1, 1, '#4a2d16'); sR(g, 9, 19, 1, 1, '#4a2d16'); sR(g, 7, 20, 2, 1, '#4a2d16'); },
    1: g => { sL(g, 8, 21, 8, 17, 1, lf); sE(g, 6, 16.5, 2.2, 1.2, lfL); sE(g, 10, 16.5, 2.2, 1.2, lfL); },
    2: g => { sL(g, 8, 21, 8, 12, 1.4, lf); sE(g, 5, 15, 3, 1.5, lfL); sE(g, 11, 13.5, 3, 1.5, lfL); sE(g, 5.5, 18.5, 2.5, 1.2, lf); sE(g, 10.5, 18, 2.5, 1.2, lf); },
  };
  const ready = {
    carrot: g => { for (const [x, y] of [[4, 9], [8, 7], [12, 9], [6, 11], [10, 11]]) sL(g, 8, 20, x, y, 1.4, x % 4 ? lf : lfL); sE(g, 8, 20.5, 3, 1.8, '#f08a24'); sR(g, 7, 19, 2, 1, '#ffb35c'); },
    potato: g => { sE(g, 8, 15, 6.5, 5, lf); sE(g, 7, 13.5, 4, 3, lfL); for (const [a, b] of [[5, 12], [10, 11], [8, 15], [12, 15]]) { sR(g, a, b, 2, 2, '#ffffff'); sR(g, a, b, 1, 1, '#ffe27a'); } sE(g, 4.5, 20.5, 2, 1.4, '#c9a36b'); sE(g, 11.5, 20.5, 2, 1.4, '#c9a36b'); },
    straw: g => { sE(g, 8, 17, 6.5, 4, lf); sE(g, 7, 15.5, 4, 2.5, lfL); for (const [a, b] of [[4, 19], [11, 18], [8, 20.5], [6, 16]]) { sE(g, a, b, 1.6, 1.6, '#e0303a'); sR(g, a - 1, b - 1, 1, 1, '#ff8a8a'); } },
    corn: g => { sL(g, 8, 22, 8, 2, 2, '#5cae3e'); sL(g, 8, 15, 3, 10, 1.5, lf); sL(g, 8, 11, 13, 6, 1.5, lfL); sL(g, 8, 19, 13, 15, 1.5, lf); sL(g, 8, 6, 4, 3, 1.2, lfL); sE(g, 10.5, 12, 1.8, 3.5, '#f4d03f'); sR(g, 10, 10, 1, 1, '#fff2a0'); sR(g, 7, 1, 2, 2, '#e8d27a'); },
    pumpkin: g => { sE(g, 3.5, 15, 3, 2, lf); sE(g, 12.5, 14, 3, 2, lfL); sL(g, 1, 18, 15, 17, 1, lf); sE(g, 8, 18.5, 6, 4.3, '#e67e22'); sE(g, 8, 18.5, 2.2, 4.3, '#f39c3c'); sR(g, 4.5, 16, 1, 5, '#c0631a'); sR(g, 10.5, 16, 1, 5, '#c0631a'); sR(g, 7, 13, 2, 2, '#6e4220'); },
    domates: g => { sL(g, 8, 22, 8, 4, 1.2, '#8a5a2e'); sE(g, 5, 10, 3.5, 2, lf); sE(g, 11, 9, 3.5, 2, lfL); sE(g, 5, 16, 3.5, 2, lfL); sE(g, 11, 15, 3.5, 2, lf); for (const [a, b] of [[4, 12.5], [11, 11.5], [6, 18], [11, 18]]) { sE(g, a, b, 2.3, 2.3, '#e8402e'); sR(g, a - 1, b - 1.5, 1, 1, '#ff9a8a'); sR(g, a - .5, b - 2.5, 1, 1, lf); } },
    karpuz: g => { sE(g, 3.5, 14, 3, 2, lf); sE(g, 12.5, 13, 3, 2, lfL); sL(g, 1, 17, 15, 16, 1, lf); sE(g, 8, 18.5, 6.8, 4.6, '#3f9b4a'); for (const x of [4, 7, 10, 13]) sR(g, x, 14.5, 1, 8, '#2a6a30'); sE(g, 6, 17, 2, 1.2, '#7fd07a'); },
    patlican: g => { sE(g, 8, 13, 6.5, 4.5, lf); sE(g, 7, 11.5, 4, 2.5, lfL); for (const [a, b] of [[5, 17], [10, 17.5], [8, 15]]) { sE(g, a, b, 1.8, 3.2, '#6a3a8a'); sR(g, a - .5, b - 3.5, 1.5, 1.5, '#4a8a3a'); sR(g, a - 1, b - 1, 1, 2, '#9a6aba'); } },
    lahana: g => { sE(g, 8, 17.5, 7, 4.5, '#6aa848'); sE(g, 8, 16.5, 5.5, 3.8, '#8ac860'); sE(g, 8, 16, 3.5, 2.6, '#b0e080'); sL(g, 8, 13.5, 8, 19, .8, '#5a9040'); sL(g, 5, 16, 11, 16, .6, '#5a9040'); },
  };
  const almost = {
    corn: g => { sL(g, 8, 22, 8, 6, 2, '#5cae3e'); sL(g, 8, 16, 3, 12, 1.5, lf); sL(g, 8, 12, 13, 8, 1.5, lfL); sL(g, 8, 19, 13, 16, 1.5, lf); },
    pumpkin: g => { sE(g, 4, 16, 3, 2, lf); sE(g, 12, 15, 3, 2, lfL); sL(g, 1, 18, 15, 17, 1, lf); sE(g, 8, 18.5, 3, 2.3, '#9cc24a'); },
    def: g => { sL(g, 8, 21, 8, 10, 1.5, lf); sE(g, 4.5, 13, 3.5, 1.6, lfL); sE(g, 11.5, 12, 3.5, 1.6, lfL); sE(g, 4.5, 17, 3, 1.4, lf); sE(g, 11.5, 16.5, 3, 1.4, lf); sE(g, 8, 10, 2, 1.5, lfL); },
  };
  SPR.crop = {};
  for (const t of Object.keys(CROPS)) { if (CROP_META[t]) continue;
    SPR.crop[t] = [
      mk(16, 24, base[0], null),
      mk(16, 24, base[1], '#1f3d17'),
      mk(16, 24, base[2], '#1f3d17'),
      mk(16, 24, almost[t] || almost.def, '#1f3d17'),
      mk(16, 24, ready[t], '#1f3d17'),
    ];
  }
}

// ---- Karakter ----
// look: { g:'m'|'f', skin, hs:'short'|'long'|'bun'|'pony'|'spiky'|'bald', hair, shirt, pants, dress, hat:'straw'|'cap'|'helmet'|'beanie'|'bow'|null, hatCol, beard, apron }
const PCACHE = {};
const PLOOK = {};
function playerLook(color) { return PLOOK[color] || (PLOOK[color] = { shirt: color, hair: '#5a3418', hat: 'straw' }); }
// görünüm anahtarı: JSON'a çevirmek pahalı, aynı nesne için 0,4 sn'de bir yenilenir (karakter düzenleyici yerinde değiştirse de yakalanır)
const LOOK_KEY = new WeakMap();
function lookKey(look) { const now = performance.now(), c = LOOK_KEY.get(look); if (c && now - c[1] < 400) return c[0]; const k = JSON.stringify(look); LOOK_KEY.set(look, [k, now]); return k; }
function charSpr(look, dir, frame) {
  const key = (look && typeof look === 'object' ? lookKey(look) : JSON.stringify(look)) + dir + frame; if (PCACHE[key]) return PCACHE[key];
  if (dir === 2) return PCACHE[key] = mirror(charSpr(look, 1, frame));
  // 32×48 yüksek çözünürlüklü karakter (oyunda 16×24 alana çizilir)
  const c = cnv(32, 48), g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const skin = look.skin || '#f3c391', skinD = shade(skin, -28), skinDD = shade(skin, -55);
  const hair = look.hair || '#5a3418', hairD = shade(hair, -38), hairL = shade(hair, 32);
  const sh = look.shirt || '#3498db', shD = shade(sh, -32), shDD = shade(sh, -58), shL = shade(sh, 28);
  const pants = look.pants || '#3d5a8a', pantsD = shade(pants, -30), pantsL = shade(pants, 22);
  const boot = look.armB, shoeC = boot || '#ecebf0', shoeD = boot ? shade(boot, -40) : '#a9a8b4', shoeK = boot ? shade(boot, 30) : '#3a3a48';
  const hsx = look.hs || (look.long ? 'long' : look.bun ? 'bun' : 'short'), HS_BASE = { buzz: 'bald', twin: 'short', emo: 'short', undercut: 'short', dread: 'long', hime: 'long', topknot: 'short', curtain: 'side', shag: 'wavy', sidepony: 'short' }, hs = HS_BASE[hsx] || hsx;
  const side = dir === 1, back = dir === 3, front = dir === 0;
  const skirt = look.dress ? (look.pants || sh) : null, fem = look.g === 'f';
  const scarf = look.hat === 'scarf', capped = !!(look.hat || look.armH);
  const eye = look.eye || '#2a1a14';
  const LONG = ['long', 'wavy', 'pony', 'braid', 'pig', 'bob'].includes(hs);

  // ---------- arka saç (gövdenin arkasında) ----------
  if (!scarf) {
    if (hs === 'long' || hs === 'wavy') {
      if (back) { r(7, 12, 18, 18, hair); r(7, 28, 18, 2, hairD); for (let x = 8; x < 25; x += 3) r(x, 18, 1, 10, hairD); if (hs === 'wavy') for (let y = 14; y < 30; y += 4) { r(6, y, 1, 2, hair); r(25, y + 2, 1, 2, hair); } }
      else if (side) { r(15, 10, 9, 18, hair); r(22, 12, 2, 16, hairD); if (hs === 'wavy') for (let y = 14; y < 28; y += 4) r(24, y, 1, 2, hair); }
      else { r(6, 12, 4, 17, hair); r(22, 12, 4, 17, hair); r(6, 26, 4, 2, hairD); r(22, 26, 4, 2, hairD); if (hs === 'wavy') for (let y = 14; y < 28; y += 4) { r(5, y, 1, 2, hair); r(26, y + 2, 1, 2, hair); } }
    }
    if (hs === 'bob') { if (back) r(7, 10, 18, 12, hair); else if (side) r(14, 9, 10, 13, hair); else { r(6, 11, 4, 11, hair); r(22, 11, 4, 11, hair); } }
    if (hs === 'pony') { if (back) { r(14, 12, 4, 14, hair); r(15, 12, 1, 12, hairL); r(14, 11, 4, 2, '#e84393'); } else if (side) { r(22, 10, 4, 14, hair); r(23, 12, 1, 10, hairL); r(21, 9, 3, 2, '#e84393'); } }
    if (hs === 'braid') { const bx = back ? 14 : side ? 21 : 21, by = back ? 12 : 16; for (let y = by; y < by + 16; y += 3) { r(bx, y, 4, 3, hair); r(bx, y, 2, 1, hairL); r(bx + 3, y + 2, 1, 1, hairD); } r(bx, by + 16, 4, 2, '#e84393'); }
    if (hs === 'pig') { const tail = x => { for (let y = 13; y < 27; y += 2) { r(x, y, 3, 2, hair); r(x, y, 1, 1, hairL); } r(x, 12, 3, 2, '#e84393'); }; if (back) { tail(4); tail(25); } else if (side) tail(22); else { tail(3); tail(26); } }
    if (hs === 'afro') { if (back) r(4, 1, 24, 22, hair); else r(4, 1, 24, 16, hair); r(6, 3, 6, 2, hairL); }
  }

  // ---------- bacaklar ve ayakkabılar ----------
  const shoe = (x, y, w, toeLeft) => { r(x, y, w, 3, shoeC); r(x, y + 2, w, 1, shoeD); if (!boot) { r(x + 1, y, w - 3, 1, shoeK); r(toeLeft ? x : x + w - 2, y + 1, 2, 1, '#ffffff'); } else r(x, y, w, 1, shoeK); };
  if (side) {
    const ph = frame === 1 ? 1 : frame === 2 ? -1 : 0, fx = 13 - ph * 3, bx = 15 + ph * 3;
    if (!skirt) { r(bx, 36, 5, 8, pantsD); r(fx, 36, 5, 8, pants); r(fx + 4, 37, 1, 6, pantsD); r(fx + 1, 39, 1, 4, pantsL); }
    else { r(bx + 1, 39, 3, 5, skinD); r(fx + 1, 39, 3, 5, skin); }
    shoe(bx - 1, 43, 6, true); shoe(fx - 1, 43, 6, true);
  } else {
    const lu = frame === 1 ? 1 : 0, ru = frame === 2 ? 1 : 0;
    if (!skirt) {
      r(10, 35, 5, 9 - lu, pants); r(17, 35, 5, 9 - ru, pants); r(14, 35, 4, 3, pants);
      r(10, 35, 1, 9 - lu, pantsL); r(21, 35, 1, 9 - ru, pantsD); r(13, 38, 1, 5 - lu, pantsD); r(18, 39, 1, 4 - ru, pantsD); r(15, 37, 2, 1, pantsD);
      r(10, 41 - lu, 5, 1, pantsD); r(17, 41 - ru, 5, 1, pantsD);
    } else { r(11, 39, 3, 5 - lu, skin); r(18, 39, 3, 5 - ru, skin); r(13, 39, 1, 5 - lu, skinD); r(20, 39, 1, 5 - ru, skinD); }
    if (back) { r(9, 43 - lu, 6, 3, shoeC); r(9, 45 - lu, 6, 1, shoeD); r(17, 43 - ru, 6, 3, shoeC); r(17, 45 - ru, 6, 1, shoeD); }
    else { shoe(9, 43 - lu, 6, true); shoe(17, 43 - ru, 6, false); }
  }

  // ---------- gövde (kapüşonlu) ----------
  const arm = (x, y, col, colD, hand) => { r(x, y, 3, 10, col); r(x, y, 1, 10, colD === shDD ? shD : shL); r(x, y + 9, 3, 1, colD); r(x, y + 10, 3, 2, hand); r(x, y + 11, 3, 1, skinD); };
  if (side) {
    r(11, 23, 10, 12, sh); r(18, 23, 3, 12, shD); r(11, 33, 10, 2, shD);
    r(17, 21, 5, 4, shD); r(18, 22, 3, 2, shDD); // kapüşon
    r(11, 24, 1, 9, shL); r(12, 25, 1, 5, '#d8d8de'); r(12, 30, 1, 1, '#9a9aa4');
    if (skirt) { r(10, 33, 12, 7, skirt); r(10, 39, 12, 1, shade(skirt, -40)); r(14, 34, 1, 5, shade(skirt, -25)); }
  } else {
    r(9, 23, 14, 12, sh); r(20, 23, 3, 12, shD); r(9, 33, 14, 2, shD); r(10, 24, 1, 9, shL);
    if (back) { r(10, 21, 12, 6, shD); r(11, 22, 10, 4, sh); r(11, 25, 10, 1, shD); r(15, 27, 2, 6, shD); }
    else {
      r(10, 21, 12, 3, shD); r(11, 22, 10, 1, sh); r(14, 22, 4, 2, skinD); // yaka ve boyun
      r(14, 24, 4, 9, shDD); r(14, 24, 1, 9, shD); // iç tişört / fermuar açıklığı
      r(12, 24, 1, 6, '#d8d8de'); r(19, 24, 1, 6, '#d8d8de'); r(12, 30, 1, 1, '#9a9aa4'); r(19, 30, 1, 1, '#9a9aa4');
      r(10, 30, 3, 1, shDD); r(19, 30, 3, 1, shDD);
    }
    if (skirt) { r(8, 33, 16, 7, skirt); r(8, 39, 16, 1, shade(skirt, -40)); for (const x of [11, 15, 19]) r(x, 34, 1, 5, shade(skirt, -25)); r(8, 33, 16, 1, shade(skirt, 25)); }
  }
  if (look.apron && !back) { const a = look.apron, aD = shade(a, -30); if (side) { r(10, 25, 4, 11, a); r(10, 35, 4, 1, aD); } else { r(11, 25, 10, 11, a); r(11, 35, 10, 1, aD); r(12, 23, 1, 2, a); r(19, 23, 1, 2, a); r(13, 29, 6, 3, aD); r(14, 29, 4, 2, a); } }
  if (look.armC) {
    const a = look.armC, aD = shade(a, -42), aL = shade(a, 45);
    if (side) { r(11, 24, 10, 9, a); r(11, 24, 10, 1, aL); r(18, 25, 3, 8, aD); r(14, 22, 7, 4, a); r(15, 22, 4, 1, aL); }
    else { r(9, 24, 14, 9, a); r(10, 25, 5, 1, aL); r(20, 25, 2, 8, aD); if (!back) { r(15, 25, 2, 7, aD); r(11, 28, 3, 1, aD); r(18, 28, 3, 1, aD); } r(6, 22, 5, 4, a); r(21, 22, 5, 4, a); r(6, 22, 5, 1, aL); r(21, 22, 5, 1, aL); r(9, 32, 14, 2, '#5a3a1a'); r(15, 32, 2, 2, '#e8bf62'); }
  }
  const sw = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  if (look.noArm) { } else if (side) { const ax = 14 - sw * 2; r(ax, 24, 4, 10, shD); r(ax, 24, 1, 10, sh); r(ax, 33, 4, 1, shDD); r(ax, 34, 4, 2, skin); r(ax, 35, 4, 1, skinD); }
  else { arm(6, 24 + sw, sh, shD, skin); arm(23, 24 - sw, shD, shDD, skin); }
  // ---------- üst kıyafet tipleri ----------
  const top = look.top || 'hoodie', t2 = look.top2 || '#f6f0e2';
  if (top !== 'hoodie' && !back) {
    if (top === 'tshirt') { if (!side) { r(12, 24, 1, 6, sh); r(19, 24, 1, 6, sh); r(12, 30, 1, 1, sh); r(19, 30, 1, 1, sh); r(14, 22, 4, 2, skin); r(14, 24, 4, 9, sh); r(15, 24, 2, 2, shD); } else r(12, 25, 1, 6, sh); }
    if (top === 'stripes') { for (let y = 25; y < 34; y += 3) side ? r(11, y, 10, 1, t2) : r(9, y, 14, 1, t2); if (!side) { r(12, 24, 1, 6, sh); r(19, 24, 1, 6, sh); } }
    if (top === 'jacket') { if (!side) { r(13, 23, 6, 11, t2); r(13, 23, 1, 11, shDD); r(18, 23, 1, 11, shDD); r(15, 26, 2, 1, shade(t2, -30)); r(15, 29, 2, 1, shade(t2, -30)); r(10, 21, 3, 3, shD); r(19, 21, 3, 3, shD); } else { r(11, 23, 3, 11, t2); r(14, 23, 1, 11, shDD); } }
    if (top === 'sweater') { const kn = shade(sh, -18); for (let y = 25; y < 34; y += 2) for (let x = side ? 12 : 10; x < (side ? 21 : 23); x += 2) r(x + (y % 4 ? 1 : 0), y, 1, 1, kn); if (!side) { r(12, 24, 1, 6, sh); r(19, 24, 1, 6, sh); r(11, 21, 10, 3, shade(sh, 25)); r(14, 22, 4, 2, skin); } }
    if (top === 'overalls') { const p = pants, pD = shade(pants, -30); if (!side) { r(11, 23, 2, 6, p); r(19, 23, 2, 6, p); r(12, 27, 8, 8, p); r(12, 27, 8, 1, shade(p, 20)); r(14, 29, 4, 3, pD); r(12, 27, 1, 1, '#e8c86a'); r(19, 27, 1, 1, '#e8c86a'); } else { r(14, 23, 2, 5, p); r(11, 27, 10, 8, p); r(11, 27, 10, 1, shade(p, 20)); } }
    if (top === 'vest') { if (!side) { r(9, 24, 4, 10, t2); r(19, 24, 4, 10, t2); r(12, 24, 1, 10, shade(t2, -35)); r(19, 24, 1, 10, shade(t2, -35)); } else r(15, 24, 6, 10, t2); }
  }
  if (top === 'tshirt' && !look.noArm) { if (side) { const ax = 14 - sw * 2; r(ax, 29, 4, 5, skin); r(ax, 29, 1, 5, skinD); } else { r(6, 29 + sw, 3, 5, skin); r(23, 29 - sw, 3, 5, skin); r(6, 29 + sw, 1, 5, skinD); r(25, 29 - sw, 1, 5, skinD); } }

  // ---------- kafa ----------
  if (side) {
    r(8, 9, 13, 13, skin); r(9, 22, 10, 1, skin); r(7, 16, 1, 2, skin); r(9, 21, 9, 2, skinD); r(18, 10, 3, 12, skinD);
    r(16, 15, 2, 3, skinD); r(17, 16, 1, 1, skinDD); // kulak
  } else {
    r(9, 9, 14, 13, skin); r(10, 22, 12, 1, skin); r(11, 23, 10, 0, skin);
    r(9, 19, 1, 3, skinD); r(22, 19, 1, 3, skinD); r(10, 22, 12, 1, skinD);
    if (!back) { r(8, 14, 1, 4, skin); r(23, 14, 1, 4, skin); r(8, 15, 1, 2, skinD); r(23, 15, 1, 2, skinD); }
  }
  // yüz
  if (front) {
    const es = look.es || 'normal', ms = look.ms || 'smile', L = '#1d120c';
    const eyeAt = (x, outer) => {
      if (es === 'wink' && x === 18) { r(x, 16, 1, 1, L); r(x + 1, 15, 2, 1, L); r(x + 3, 16, 1, 1, L); r(x, 18, 4, 1, skinD); }
      else if (es === 'cute') { r(x - (outer < x ? 1 : 0), 13, 5, 1, L); r(outer, 12, 1, 2, L); r(x - (outer < x ? 1 : 0), 14, 5, 4, '#ffffff'); r(x, 14, 4, 4, eye); r(x, 14, 4, 1, shade(eye, -45)); r(x, 14, 2, 2, '#ffffff'); r(x + 2, 16, 1, 1, '#ffffff'); r(x + 1, 17, 2, 1, shade(eye, 55)); r(x - (outer < x ? 1 : 0), 18, 5, 1, skinD); }
      else if (es === 'tired') { r(x, 14, 4, 1, L); r(x, 15, 4, 3, '#ffffff'); r(x + 1, 15, 3, 3, eye); r(x, 15, 4, 1, shade(skin, -20)); r(x, 18, 4, 1, shade(skin, -40)); r(x, 19, 4, 1, shade(skin, -20)); }
      else if (es === 'happy') { r(x, 16, 1, 1, L); r(x + 1, 15, 2, 1, L); r(x + 3, 16, 1, 1, L); r(x, 18, 4, 1, skinD); }
      else if (es === 'sleepy') { r(x, 15, 4, 1, L); r(x, 16, 4, 2, '#ffffff'); r(x + 1, 16, 3, 2, eye); r(x, 16, 4, 1, shade(skin, -18)); r(x, 18, 4, 1, skinD); }
      else if (es === 'dot') { r(x + 1, 15, 2, 3, eye); r(x + 1, 15, 1, 1, shade(eye, 60)); }
      else if (es === 'round') { r(x - (outer < x ? 1 : 0), 13, 5, 1, L); r(x - (outer < x ? 1 : 0), 14, 5, 4, '#ffffff'); r(x, 14, 4, 4, eye); r(x, 14, 4, 1, shade(eye, -40)); r(x, 14, 2, 2, '#ffffff'); r(x + 2, 17, 1, 1, shade(eye, 50)); r(x - (outer < x ? 1 : 0), 18, 5, 1, skinD); }
      else if (es === 'sharp') { r(x, 14, 4, 1, L); r(outer, 13, 1, 1, L); r(outer < x ? x + 3 : x, 15, 1, 1, L); r(x, 15, 4, 2, '#ffffff'); r(x + 1, 15, 2, 2, eye); r(x + 1, 15, 1, 1, '#ffffff'); r(x, 17, 4, 1, skinD); }
      else { r(x, 14, 4, 1, L); r(outer, 13, 1, 2, L); r(x, 15, 4, 3, '#ffffff'); r(x + 1, 15, 3, 3, eye); r(x + 1, 15, 3, 1, shade(eye, -40)); r(x + 1, 15, 1, 1, '#ffffff'); r(x + 2, 17, 1, 1, shade(eye, 45)); r(x, 18, 4, 1, skinD); }
      if (fem && es !== 'happy' && es !== 'dot' && !(es === 'wink' && x === 18)) { r(outer, 12, 1, 1, L); r(outer === x - 1 ? x - 1 : x + 4, 15, 1, 1, L); }
    };
    eyeAt(10, 9); eyeAt(18, 22);
    const br = look.brow, bc = shade(hair, -20);
    if (br === 'thick') { r(9, 11, 5, 2, bc); r(18, 11, 5, 2, bc); } else if (br === 'angry') { r(10, 11, 2, 1, bc); r(12, 12, 2, 1, bc); r(20, 11, 2, 1, bc); r(18, 12, 2, 1, bc); } else if (br === 'worried') { r(10, 12, 2, 1, bc); r(12, 11, 2, 1, bc); r(20, 12, 2, 1, bc); r(18, 11, 2, 1, bc); } else if (br === 'thin') { r(10, 12, 4, 1, bc); r(18, 12, 4, 1, bc); }
    if (look.frk) for (const [x, y] of [[10, 19], [12, 20], [11, 21], [20, 19], [22, 20], [21, 21]]) r(x, y, 1, 1, shade(skin, -45));
    if (look.blush) { r(9, 19, 3, 2, '#f08a9a'); r(20, 19, 3, 2, '#f08a9a'); }
    if (look.scar) { r(18, 15, 4, 3, '#dcdcdc'); r(19, 16, 2, 1, '#b8b8b8'); for (let i = 0; i < 8; i++) r(17 + (i >> 1), 12 + i, 1, 1, '#8a2a2a'); }
    r(16, 18, 1, 1, skinD); // burun
    const lip = fem ? '#d9506a' : '#b0605a';
    if (ms === 'grin') { r(14, 20, 4, 1, L); r(14, 21, 4, 1, '#ffffff'); r(15, 22, 2, 1, lip); r(13, 19, 1, 1, L); r(18, 19, 1, 1, L); }
    else if (ms === 'flat') { r(14, 20, 4, 1, shade(lip, -25)); }
    else if (ms === 'o') { r(15, 20, 2, 2, '#5a2020'); r(15, 20, 2, 1, lip); }
    else if (ms === 'smirk') { r(14, 20, 3, 1, lip); r(17, 19, 1, 1, lip); }
    else if (ms === 'tongue') { r(14, 20, 4, 1, L); r(15, 21, 2, 2, '#e8607a'); r(15, 21, 2, 1, '#c84060'); }
    else if (ms === 'sad') { r(15, 20, 2, 1, lip); r(14, 21, 1, 1, lip); r(17, 21, 1, 1, lip); }
    else if (ms === 'cat') { r(13, 20, 1, 1, L); r(14, 21, 1, 1, L); r(15, 20, 2, 1, L); r(17, 21, 1, 1, L); r(18, 20, 1, 1, L); }
    else if (ms === 'teeth') { r(13, 19, 6, 1, L); r(13, 20, 6, 2, '#ffffff'); r(13, 22, 6, 1, lip); r(15, 20, 1, 2, '#d8d8d8'); r(17, 20, 1, 2, '#d8d8d8'); }
    else if (ms === 'pout') { r(15, 20, 2, 2, lip); r(15, 20, 1, 1, '#f0a0b0'); }
    else { r(15, 20, 2, 1, lip); if (fem) r(15, 21, 2, 1, '#e8909a'); }
    r(10, 19, 2, 1, '#f5a090'); r(20, 19, 2, 1, '#f5a090');
  } else if (side) {
    const es = look.es || 'normal', ms = look.ms || 'smile';
    if (es === 'happy') { r(9, 16, 1, 1, '#1d120c'); r(10, 15, 2, 1, '#1d120c'); }
    else if (es === 'dot') { r(9, 15, 2, 3, eye); }
    else if (es === 'sleepy') { r(9, 15, 3, 1, '#1d120c'); r(9, 16, 3, 2, '#ffffff'); r(9, 16, 2, 2, eye); r(9, 18, 3, 1, skinD); }
    else { r(9, 14, 3, 1, '#1d120c'); r(9, 15, 3, es === 'sharp' ? 2 : 3, '#ffffff'); r(9, 15, 2, es === 'sharp' ? 2 : 3, eye); r(9, 15, 2, 1, shade(eye, -40)); r(9, 15, 1, 1, '#ffffff'); r(9, 18, 3, 1, skinD); }
    if (fem) r(12, 13, 1, 2, '#1d120c');
    if (look.scar) { r(9, 15, 3, 3, '#dcdcdc'); for (let i = 0; i < 7; i++) r(9 + (i >> 1), 12 + i, 1, 1, '#8a2a2a'); }
    r(7, 18, 1, 1, skinD); if (ms === 'grin') { r(8, 20, 3, 1, '#1d120c'); r(8, 21, 2, 1, '#ffffff'); } else if (ms === 'o') r(8, 20, 2, 2, '#5a2020'); else if (ms === 'tongue') { r(8, 20, 3, 1, '#1d120c'); r(8, 21, 2, 1, '#e8607a'); } else r(9, 20, 2, 1, fem ? '#d9506a' : '#b0605a'); r(12, 19, 2, 1, '#f5a090');
  }

  // ---------- saç (üst ve kâkül) ----------
  const noTop = scarf || hs === 'bald' || hs === 'mohawk';
  if (!noTop) {
    const H = hair, D = hairD, L = hairL;
    if (back) {
      r(8, 3, 16, 19, H); r(7, 6, 18, 14, H); r(10, 1, 12, 3, H); r(8, 19, 16, 3, D);
      if (!capped && !LONG) for (const [x, y, w, h] of [[6, 8, 2, 4], [24, 7, 2, 5], [9, 0, 3, 2], [14, 0, 4, 1], [20, 0, 3, 2], [7, 18, 2, 3], [23, 18, 2, 3], [12, 21, 2, 2], [18, 21, 2, 2]]) r(x, y, w, h, H);
      for (let x = 10; x < 23; x += 4) r(x, 9 + (x % 3) * 2, 1, 5, D); r(11, 3, 5, 1, L); r(12, 4, 2, 1, L);
    } else if (side) {
      r(9, 3, 14, 9, H); r(8, 6, 16, 6, H); r(15, 9, 9, 10, H); r(8, 9, 7, 4, H); r(7, 10, 2, 2, H);
      r(8, 12, 2, 2, H); r(11, 12, 2, 2, H); r(19, 18, 4, 2, D); r(22, 10, 2, 8, D);
      if (!capped && !LONG) for (const [x, y, w, h] of [[10, 1, 3, 2], [14, 0, 4, 3], [19, 1, 3, 3], [23, 4, 3, 3], [24, 8, 2, 4], [23, 14, 2, 3]]) r(x, y, w, h, H);
      r(11, 4, 5, 1, L); r(10, 5, 2, 1, L); r(17, 8, 1, 6, D); r(20, 7, 1, 7, D);
    } else {
      // tepe
      r(8, 4, 16, 7, H); r(7, 6, 18, 6, H); r(10, 2, 12, 3, H);
      if (!capped) {
        if (hs === 'spiky') for (const [x, y, w, h] of [[8, 0, 3, 5], [13, 0, 3, 3], [18, 0, 3, 4], [23, 1, 3, 5], [5, 4, 3, 4], [24, 5, 3, 3]]) r(x, y, w, h, H);
        else if (hs === 'curly' || hs === 'afro') { for (let x = 7; x < 25; x += 3) { r(x, 1 + (x % 2), 3, 3, H); r(x, 1 + (x % 2), 1, 1, L); } r(5, 6, 3, 6, H); r(24, 6, 3, 6, H); }
        else if (!LONG && hs !== 'bun') for (const [x, y, w, h] of [[6, 7, 2, 5], [5, 9, 2, 2], [24, 6, 2, 6], [25, 9, 2, 2], [9, 1, 2, 2], [13, 0, 4, 2], [19, 1, 3, 2], [22, 3, 2, 2], [7, 4, 2, 2]]) r(x, y, w, h, H);
      }
      // kâkül
      if (hs === 'side') { r(9, 9, 14, 3, H); r(9, 12, 8, 2, H); r(9, 14, 4, 2, H); r(17, 12, 6, 1, H); r(9, 15, 2, 1, D); r(13, 13, 4, 1, D); }
      else if (LONG || hs === 'bun') { r(9, 9, 14, 3, H); r(9, 12, 3, 2, H); r(13, 12, 6, 1, H); r(20, 12, 3, 2, H); r(12, 12, 1, 1, D); r(19, 12, 1, 1, D); }
      else { r(9, 9, 14, 3, H); for (const [x, y, w, h] of [[9, 12, 2, 3], [11, 12, 3, 3], [14, 12, 2, 2], [16, 12, 2, 3], [18, 12, 3, 3], [21, 12, 2, 2]]) r(x, y, w, h, H); r(12, 14, 1, 1, D); r(19, 14, 1, 1, D); r(15, 13, 1, 1, D); }
      // yan perçemler
      if (hs !== 'afro') { r(7, 10, 3, LONG ? 13 : 9, H); r(22, 10, 3, LONG ? 13 : 9, H); r(7, LONG ? 22 : 18, 2, 1, D); r(23, LONG ? 22 : 18, 2, 1, D); r(9, 12, 1, 6, D); r(22, 12, 1, 6, D); }
      // ışık ve gölge
      r(11, 4, 5, 1, L); r(10, 5, 2, 1, L); r(17, 3, 3, 1, L); r(20, 5, 1, 5, D); r(14, 6, 1, 4, D);
    }
    if (hs === 'bun' && !capped) { r(12, 0, 8, 5, H); r(13, 0, 3, 1, L); r(12, 4, 8, 1, D); }
  } else if (hs === 'mohawk' && !scarf) {
    if (!back) { r(9, 9, 1, 3, hairD); r(22, 9, 1, 3, hairD); }
    r(9, 5, 14, 5, shade(skin, -12)); if (!capped) { r(13, 0, 6, 10, hair); r(14, 0, 2, 9, hairL); r(17, 1, 1, 8, hairD); }
  } else if (hs === 'bald' && !scarf) { r(10, 5, 12, 5, skin); r(11, 5, 3, 1, shade(skin, 25)); }
  if (front && (hs === 'bald' || hs === 'mohawk')) { r(10, 12, 4, 1, hairD); r(18, 12, 4, 1, hairD); }

  // ---------- yeni saç modelleri (ek çizim) ----------
  if (!scarf && hsx !== hs) {
    const H = hair, Dk = hairD, Lt = hairL;
    if (hsx === 'buzz') { if (back) r(9, 3, 14, 12, shade(H, 10)); else if (side) r(9, 4, 13, 7, shade(H, 10)); else { r(9, 4, 14, 6, shade(H, 10)); r(9, 10, 1, 3, Dk); r(22, 10, 1, 3, Dk); } for (let i = 0; i < 10; i++) r(10 + (i * 5) % 12, 5 + (i * 3) % 5, 1, 1, Dk); }
    if (hsx === 'twin' && !capped) { const bun = (x) => { r(x, 0, 6, 6, H); r(x + 1, 0, 2, 1, Lt); r(x, 5, 6, 1, Dk); r(x + 2, 2, 2, 2, Dk); }; if (side) bun(18); else { bun(5); bun(21); } }
    if (hsx === 'topknot' && !capped) { r(13, 0, 6, 4, H); r(14, 0, 2, 1, Lt); r(13, 4, 6, 1, '#c0392b'); }
    if (hsx === 'emo' && !back) { if (side) { r(8, 9, 7, 7, H); r(8, 15, 3, 1, Dk); } else { r(9, 9, 10, 9, H); r(9, 17, 6, 1, Dk); r(11, 10, 1, 6, Lt); r(18, 9, 2, 3, Dk); } }
    if (hsx === 'undercut' && !back) { const sk2 = shade(skin, -14); if (side) { r(17, 12, 6, 6, sk2); r(17, 11, 6, 1, Dk); r(9, 2, 14, 6, H); r(11, 2, 4, 1, Lt); } else { r(7, 10, 3, 9, sk2); r(22, 10, 3, 9, sk2); r(9, 1, 14, 5, H); r(12, 1, 5, 1, Lt); } }
    if (hsx === 'dread') { const strand = (x, y0, len) => { for (let y = y0; y < y0 + len; y += 2) { r(x, y, 2, 2, H); r(x, y + 1, 2, 1, Dk); } }; if (back) for (let x = 7; x < 25; x += 3) strand(x, 10, 18); else if (side) for (const x of [15, 18, 21]) strand(x, 10, 16); else for (const x of [5, 7, 23, 25]) strand(x, 10, 16); }
    if (hsx === 'hime' && !back) { if (side) { r(8, 9, 8, 4, H); r(8, 12, 8, 1, Dk); } else { r(9, 9, 14, 4, H); r(9, 13, 14, 1, Dk); r(6, 10, 3, 17, H); r(23, 10, 3, 17, H); r(6, 26, 3, 1, Dk); r(23, 26, 3, 1, Dk); } }
    if (hsx === 'curtain' && front) { r(9, 9, 14, 3, H); r(9, 12, 5, 4, H); r(18, 12, 5, 4, H); r(14, 12, 4, 1, H); r(15, 9, 2, 3, Dk); r(9, 15, 2, 1, Dk); r(21, 15, 2, 1, Dk); }
    if (hsx === 'shag' && !back) { if (side) { r(20, 16, 4, 6, H); } else { for (const [x, y] of [[6, 18], [24, 18], [7, 21], [23, 21], [10, 13], [20, 13]]) r(x, y, 2, 3, H); } }
    if (hsx === 'sidepony' && !capped) { if (side) { r(22, 9, 4, 12, H); r(23, 10, 1, 10, Lt); } else if (front) { r(23, 9, 4, 13, H); r(24, 10, 1, 11, Lt); r(22, 9, 3, 2, '#e84393'); } else { r(6, 9, 4, 13, H); r(6, 9, 3, 2, '#e84393'); } }
  }

  // ---------- sakal, gözlük ----------
  if (look.beard && !back) {
    const bt = look.beard;
    if (bt === 'stubble') { for (let y = 19; y < 23; y++) for (let x = (side ? 8 : 10) + (y % 2); x < (side ? 17 : 22); x += 2) r(x, y, 1, 1, shade(skin, -32)); }
    else if (bt === 'mus') { if (side) { r(8, 19, 4, 1, hair); r(8, 20, 1, 1, hair); } else { r(13, 19, 6, 1, hair); r(12, 20, 1, 1, hair); r(19, 20, 1, 1, hair); } }
    else { if (side) { r(8, 20, 9, 3, hair); r(9, 23, 7, 1, hair); r(9, 20, 3, 1, skinD); } else { r(9, 19, 2, 3, hair); r(21, 19, 2, 3, hair); r(10, 21, 12, 2, hair); r(11, 23, 10, 1, hair); r(13, 24, 6, 1, hairD); r(13, 19, 6, 1, hair); r(14, 21, 4, 1, '#8a4a40'); } }
  }
  if (look.glasses && !back) {
    const gc = '#26262c', lens = look.glasses === 'sun' ? '#1d2a3a' : null;
    if (side) { r(8, 14, 5, 1, gc); r(8, 18, 5, 1, gc); r(8, 15, 1, 3, gc); r(12, 15, 1, 3, gc); r(13, 15, 4, 1, gc); if (lens) r(9, 15, 3, 3, lens); }
    else { for (const x of [9, 18]) { r(x, 14, 5, 1, gc); r(x, 18, 5, 1, gc); r(x, 15, 1, 3, gc); r(x + 4, 15, 1, 3, gc); if (lens) { r(x + 1, 15, 3, 3, lens); r(x + 1, 15, 1, 1, '#5a7a9a'); } } r(14, 15, 4, 1, gc); }
  }

  // ---------- şapkalar ----------
  const hc = look.hatCol;
  if (look.hat === 'straw') { const h = hc || '#e8bf62', hd = shade(h, -45), hl = shade(h, 35); r(3, 8, 26, 2, h); r(3, 10, 26, 1, hd); r(9, 1, 14, 7, h); r(9, 6, 14, 2, '#c0392b'); r(10, 2, 5, 1, hl); for (let x = 5; x < 28; x += 3) r(x, 8, 1, 1, hd); for (let x = 10; x < 22; x += 3) r(x, 3, 1, 3, hd); }
  if (look.hat === 'cap') { const h = hc || '#2f5d8a', hd = shade(h, -35); r(8, 3, 16, 7, h); r(10, 4, 5, 1, shade(h, 35)); r(15, 2, 2, 1, hd); r(15, 4, 1, 6, hd); if (front) r(8, 9, 16, 2, hd); else if (side) r(3, 8, 8, 2, hd); else r(12, 8, 8, 1, '#e8e8ec'); }
  if (look.hat === 'helmet') { const h = hc || '#f2c230', hd = shade(h, -45); r(7, 2, 18, 8, h); r(9, 1, 14, 1, h); r(5, 9, 22, 2, hd); r(15, 2, 2, 7, hd); r(10, 3, 4, 1, shade(h, 45)); if (!back) r(side ? 6 : 14, 5, 4, 3, '#fff7c2'); }
  if (look.hat === 'beanie') { const h = hc || '#c0392b', hd = shade(h, -38); r(8, 2, 16, 9, h); r(7, 8, 18, 3, hd); r(14, 0, 4, 3, '#f6f0e2'); for (let x = 9; x < 24; x += 2) r(x, 3, 1, 5, shade(h, -18)); }
  if (look.hat === 'bow') { const h = hc || '#ff6b8b', hd = shade(h, -40); const bx = side ? 16 : 19; if (!back) { r(bx, 3, 3, 4, h); r(bx + 5, 3, 3, 4, h); r(bx + 3, 4, 2, 2, hd); r(bx, 3, 1, 1, shade(h, 40)); } else { r(12, 4, 3, 4, h); r(17, 4, 3, 4, h); r(15, 5, 2, 2, hd); } }
  if (scarf && !look.armH) {
    const h = hc || '#c0587a', hd = shade(h, -35), hl = shade(h, 30);
    if (back) { r(6, 3, 20, 20, h); r(8, 20, 16, 6, hd); r(9, 4, 6, 1, hl); for (let x = 9; x < 24; x += 4) r(x, 8, 1, 12, hd); }
    else if (side) { r(7, 3, 17, 7, h); r(15, 8, 9, 15, h); r(7, 8, 2, 4, h); r(8, 21, 10, 4, hd); r(10, 4, 5, 1, hl); r(22, 10, 2, 13, hd); }
    else { r(6, 3, 20, 8, h); r(6, 9, 4, 15, h); r(22, 9, 4, 15, h); r(8, 22, 16, 4, hd); r(9, 4, 8, 1, hl); r(10, 10, 12, 1, hd); r(6, 22, 2, 4, hd); r(24, 22, 2, 4, hd); r(14, 24, 4, 3, h); }
  }
  if (look.hat === 'bandana') { const h = hc || '#c0392b', hd = shade(h, -30); r(8, 7, 16, 4, h); r(9, 7, 4, 1, shade(h, 40)); for (let x = 10; x < 23; x += 4) r(x, 9, 1, 1, '#ffffff'); r(8, 10, 16, 1, hd); if (!front) { const kx = side ? 22 : 14; r(kx, 9, 3, 3, h); r(kx + 1, 12, 2, 4, hd); } }
  if (look.hat === 'beret') { const h = hc || '#2c3e50'; r(7, 3, 18, 5, h); r(5, 5, 4, 3, h); r(16, 1, 1, 2, h); r(8, 3, 7, 1, shade(h, 35)); r(7, 7, 18, 1, shade(h, -35)); }
  if (look.hat === 'flower') { const cols = ['#ff6b8b', '#ffd84a', '#ffffff', '#b48cff', '#ff9f43', '#ff6b8b']; r(7, 9, 18, 1, '#3f8f2c'); for (let i = 0; i < 6; i++) { const x = 7 + i * 3; r(x, 6 + (i % 2), 3, 3, cols[i]); r(x + 1, 7 + (i % 2), 1, 1, '#f4d03f'); } }
  if (look.armH) {
    const h = look.armH, hd = shade(h, -45), hl = shade(h, 50);
    r(7, 2, 18, 10, h); r(9, 1, 14, 1, h); r(10, 3, 5, 1, hl); r(7, 11, 18, 1, hd);
    if (front) { r(15, 2, 2, 9, hd); r(15, 11, 2, 5, h); r(7, 12, 3, 9, h); r(22, 12, 3, 9, h); r(7, 20, 3, 1, hd); r(22, 20, 3, 1, hd); }
    else if (side) { r(7, 11, 3, 3, h); r(15, 11, 9, 10, h); r(19, 12, 1, 8, hd); r(10, 5, 4, 1, hd); }
    else { r(7, 11, 18, 10, h); r(8, 20, 16, 1, hd); r(15, 3, 2, 17, hd); }
  }
  crisp(c); outline(c);
  return PCACHE[key] = c;
}
function buildIcons2() {
  ICON.c_fence = mk(16, 16, g => { sR(g, 1, 5, 14, 2, WOOD); sR(g, 1, 10, 14, 2, WOOD); sR(g, 2, 2, 3, 13, WOODL); sR(g, 11, 2, 3, 13, WOODL); });
  ICON.c_chest = mk(16, 16, g => { sR(g, 1, 5, 14, 10, '#9b6534'); sR(g, 1, 3, 14, 4, '#c48a52'); sR(g, 1, 7, 14, 1, '#6e4220'); sR(g, 7, 6, 2, 3, '#f1c40f'); sR(g, 1, 3, 1, 12, '#c9a53e'); sR(g, 14, 3, 1, 12, '#c9a53e'); });
  ICON.c_torch = mk(16, 16, g => { sR(g, 7, 7, 2, 8, '#4a4a56'); sR(g, 5, 2, 6, 6, '#3a3a44'); sR(g, 6, 3, 4, 4, '#ffe28a'); sR(g, 4, 1, 8, 1, '#3a3a44'); });
  ICON.c_scarecrow = mk(16, 16, g => { sR(g, 7, 5, 2, 10, '#7a4a24'); sR(g, 2, 7, 12, 2, '#7a4a24'); sE(g, 8, 4, 3, 3, '#e2c25a'); sR(g, 4, 1, 8, 2, '#c49a3e'); sR(g, 5, 9, 6, 4, '#3d6fc4'); sR(g, 7, 4, 1, 1, '#222'); sR(g, 9, 4, 1, 1, '#222'); });
  ICON.c_sprinkler = mk(16, 16, g => { sE(g, 8, 10, 6, 3.5, '#8f8f98'); sR(g, 7, 4, 2, 7, '#b8b8c2'); sR(g, 3, 9, 10, 2, '#b8b8c2'); sE(g, 8, 4, 2, 1.5, '#4b94dd'); });
  ICON.c_sprinkler2 = mk(16, 16, g => { sE(g, 8, 10, 6, 3.5, '#c9a53e'); sR(g, 7, 4, 2, 7, '#f1c40f'); sR(g, 3, 9, 10, 2, '#f1c40f'); sE(g, 8, 4, 2, 1.5, '#9b4fff'); sR(g, 2, 6, 2, 2, '#4b94dd'); sR(g, 12, 6, 2, 2, '#4b94dd'); });
  ICON.fert = mk(16, 16, g => { sE(g, 8, 10, 5.5, 4.8, '#6e4a2a'); sR(g, 6, 3, 4, 4, '#5a3a22'); sR(g, 5, 5, 6, 1, '#8a5a2e'); sE(g, 8, 10.5, 2.5, 2, '#5cae3e'); });
  ICON.hammer = mk(16, 16, g => { sL(g, 4, 14, 10, 5, 2, WOOD); sR(g, 7, 1, 7, 4, '#8f8f98'); sR(g, 7, 1, 7, 1, '#c3ccd3'); });
}

function initSprites() {
  buildIcons(); buildIcons2(); buildAnimals(); buildWorld(); if (typeof buildMore === 'function') buildMore();
  ICON.chicken = SPR.chicken[0]; ICON.cow = mk(24, 20, g => g.drawImage(SPR.cow[0], 0, 0), null);
  for (const k in ICON) ICON_URL[k] = ICON[k].toDataURL();
}
