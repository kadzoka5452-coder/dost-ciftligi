'use strict';
/* =========================================================
   Piksel sanat sprite üretici. Şekiller küçük tuvallere
   çizilir, kenarları keskinleştirilir ve koyu dış çizgi
   eklenir. Hiçbir harici resim dosyası kullanılmaz.
   ========================================================= */
const OUTC = '#2a1b12';
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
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
  const c = cnv(w, h), g = c.getContext('2d');
  fn(g); crisp(c); if (ol) outline(c, ol); return c;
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
  for (const t of Object.keys(CROPS)) {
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
function playerSpr(color, dir, frame) { return charSpr(playerLook(color), dir, frame); }
function charSpr(look, dir, frame) {
  const key = JSON.stringify(look) + dir + frame; if (PCACHE[key]) return PCACHE[key];
  if (dir === 2) return PCACHE[key] = mirror(charSpr(look, 1, frame));
  const c = cnv(16, 24), g = c.getContext('2d'), r = (x, y, w, h, col) => sR(g, x, y, w, h, col);
  const skin = look.skin || '#f3c391', skinD = shade(skin, -35), hair = look.hair || '#5a3418', hairL = shade(hair, 30);
  const pants = look.pants || '#3d5a8a', pantsD = shade(pants, -25), shoe = look.armB || '#4a2d1a';
  const sh = look.shirt || '#3498db', shD = shade(sh, -40), shL = shade(sh, 35);
  const hs = look.hs || (look.long ? 'long' : look.bun ? 'bun' : 'short');
  const side = dir === 1, skirt = look.dress ? (look.pants || sh) : null;
  // bacaklar
  const legC = skirt ? skin : pants, legD = skirt ? skinD : pantsD;
  if (side) { const a = frame === 1 ? -1 : frame === 2 ? 1 : 0; r(6 + a, 17, 2, 5, legD); r(8 - a, 17, 2, 5, legC); r(5 + a, 21, 3, 2, shoe); r(7 - a, 21, 3, 2, shoe); }
  else { const l = frame === 1 ? 1 : 0, rr = frame === 2 ? 1 : 0; r(5, 17, 2, 5 - l, legC); r(9, 17, 2, 5 - rr, legD); r(5, 22 - l, 2, 1, shoe); r(9, 22 - rr, 2, 1, shoe); }
  // arka saç
  if (hs === 'long') { if (dir === 3) r(4, 4, 8, 10, hair); else if (side) r(8, 5, 4, 8, hair); else { r(3, 6, 2, 7, hair); r(11, 6, 2, 7, hair); } }
  if (hs === 'pony') { if (dir === 3) r(7, 6, 3, 8, hair); else if (side) { r(11, 5, 2, 7, hair); r(12, 7, 1, 4, hairL); } }
  const scarf = look.hat === 'scarf';
  if (!scarf) {
    if (hs === 'wavy') { if (dir === 3) { r(4, 4, 8, 11, hair); for (let y = 6; y < 15; y += 2) { r(3, y, 1, 1, hair); r(12, y + 1, 1, 1, hair); } } else if (side) { r(8, 5, 4, 9, hair); r(12, 7, 1, 2, hair); r(12, 11, 1, 2, hair); } else { r(3, 6, 2, 8, hair); r(11, 6, 2, 8, hair); r(2, 8, 1, 2, hair); r(13, 10, 1, 2, hair); } }
    if (hs === 'braid') { if (dir === 3) { for (let y = 6; y < 17; y += 2) { r(7, y, 2, 2, hair); r(7, y, 1, 1, hairL); } r(7, 17, 2, 1, '#e84393'); } else if (side) { for (let y = 7; y < 15; y += 2) { r(11, y, 2, 2, hair); r(12, y, 1, 1, hairL); } } else { for (let y = 8; y < 15; y += 2) { r(11, y, 2, 2, hair); r(11, y, 1, 1, hairL); } r(11, 15, 2, 1, '#e84393'); } }
    if (hs === 'pig') { const t = (x) => { for (let y = 6; y < 13; y++) r(x, y, 2, 1, y % 2 ? hair : hairL); r(x, 6, 2, 1, '#e84393'); }; if (dir === 3) { t(2); t(12); } else if (side) t(11); else { t(1); t(13); } }
    if (hs === 'afro') { if (dir === 3) r(2, 1, 12, 11, hair); else { r(2, 2, 12, 5, hair); r(2, 6, 2, 5, hair); r(12, 6, 2, 5, hair); } }
    if (hs === 'bob') { if (dir === 3) r(3, 4, 10, 7, hair); else if (side) r(7, 4, 5, 7, hair); else { r(3, 6, 2, 5, hair); r(11, 6, 2, 5, hair); } }
  }
  // gövde
  r(4, 11, 8, 6, sh); r(11, 11, 1, 6, shD); r(4, 11, 8, 1, shL);
  if (skirt) { r(3, 16, 10, 3, skirt); r(12, 16, 1, 3, shade(skirt, -40)); r(3, 18, 10, 1, shade(skirt, -40)); } else r(4, 16, 8, 1, '#5a3a1a');
  if (look.apron && dir !== 3) { if (side) r(4, 12, 3, 6, look.apron); else { r(5, 12, 6, 6, look.apron); r(5, 12, 6, 1, shade(look.apron, -30)); } }
  else if (dir === 0 && !skirt) r(7, 11, 2, 2, shD);
  if (look.armC) { const a = look.armC, aD = shade(a, -40), aL = shade(a, 45); r(4, 11, 8, 5, a); r(4, 11, 8, 1, aL); r(11, 11, 1, 5, aD); r(3, 11, 2, 2, aL); r(11, 11, 2, 2, a); if (dir !== 3) { r(7, 12, 2, 3, aD); r(5, 15, 6, 1, aD); } }
  const sw = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  if (side) { r(7, 12 + sw, 2, 4, shD); r(7, 15 + sw, 2, 2, skin); }
  else { r(3, 11 + sw, 1, 4, sh); r(3, 15 + sw, 1, 1, skin); r(12, 11 - sw, 1, 4, shD); r(12, 15 - sw, 1, 1, skinD); }
  // kafa
  r(4, 4, 8, 7, skin); r(4, 10, 8, 1, skinD);
  const fem = look.g === 'f';
  const eye = look.eye || '#1d1d1d', noHair = hs === 'bald' || hs === 'mohawk';
  if (dir === 3) { if (!noHair) { r(4, 4, 8, 6, hair); r(5, 4, 3, 1, hairL); } }
  else if (side) {
    if (!noHair) { r(8, 4, 4, 5, hair); r(4, 4, 8, 2, hair); }
    r(5, 7, 1, 2, eye); if (fem) r(4, 7, 1, 1, '#1d1d1d'); r(3, 7, 1, 2, skin);
  } else {
    if (!noHair) { r(4, 4, 8, 2, hair); r(4, 6, 1, 3, hair); r(11, 6, 1, 3, hair); r(5, 4, 3, 1, hairL); }
    else { r(4, 6, 1, 2, hs === 'mohawk' ? skinD : hair); r(11, 6, 1, 2, hs === 'mohawk' ? skinD : hair); }
    r(6, 7, 1, 2, eye); r(9, 7, 1, 2, eye);
    if (fem) { r(5, 7, 1, 1, '#1d1d1d'); r(10, 7, 1, 1, '#1d1d1d'); r(7, 9, 2, 1, '#d9706a'); }
    r(5, 9, 1, 1, '#f19b8a'); r(10, 9, 1, 1, '#f19b8a');
  }
  if (look.scar && dir !== 3) { const sc = '#8a2a2a'; if (side) { r(5, 7, 1, 2, '#d8d8d8'); r(4, 5, 1, 1, sc); r(5, 6, 1, 1, sc); r(6, 8, 1, 1, sc); r(6, 9, 1, 1, sc); } else { r(9, 7, 1, 2, '#d8d8d8'); r(8, 5, 1, 1, sc); r(9, 6, 1, 1, sc); r(10, 8, 1, 1, sc); r(10, 9, 1, 1, sc); } }
  if (!scarf && !look.hat && !look.armH) {
    if (hs === 'curly') { if (dir === 3) r(3, 3, 10, 8, hair); else { r(3, 3, 10, 3, hair); for (const x of [3, 5, 7, 9, 11]) r(x, 2, 2, 1, hair); r(3, 6, 1, 3, hair); r(12, 6, 1, 3, hair); r(5, 3, 1, 1, hairL); r(9, 3, 1, 1, hairL); } }
    if (hs === 'mohawk') { r(7, 0, 2, 5, hair); r(7, 0, 1, 4, hairL); if (dir === 3) r(7, 4, 2, 6, hair); }
    if (hs === 'side' && dir !== 3) { r(4, 3, 8, 2, hair); r(3, 4, 6, 2, hair); r(4, 5, 3, 1, hair); r(5, 3, 3, 1, hairL); }
  }
  if (dir !== 3 && look.beard) {
    const bt = look.beard;
    if (bt === 'stubble') { for (let x = 5; x < 11; x += 2) r(x + (side ? -1 : 0), 9, 1, 1, shade(hair, -10)); r(side ? 4 : 6, 10, side ? 3 : 4, 1, shade(skinD, -10)); }
    else if (bt === 'mus') { if (side) r(3, 8, 3, 1, hair); else { r(6, 8, 4, 1, hair); r(5, 9, 1, 1, hair); r(10, 9, 1, 1, hair); } }
  }
  if (dir !== 3 && look.glasses) {
    const gc = '#2a2a2a', lens = look.glasses === 'sun' ? '#1d2a3a' : null;
    if (side) { r(4, 6, 3, 1, gc); r(4, 7, 1, 1, gc); r(6, 7, 1, 1, gc); if (lens) r(5, 7, 1, 1, lens); r(7, 6, 4, 1, gc); }
    else { r(5, 6, 3, 1, gc); r(8, 6, 3, 1, gc); r(5, 7, 1, 1, gc); r(7, 7, 1, 1, gc); r(8, 7, 1, 1, gc); r(10, 7, 1, 1, gc); if (lens) { r(6, 7, 1, 1, lens); r(9, 7, 1, 1, lens); } }
  }
  if (hs === 'spiky' && !look.hat) { r(4, 3, 8, 2, hair); for (const x of [4, 6, 8, 10]) r(x, 1 + (x % 4 ? 0 : 1), 2, 2, hair); r(6, 1, 1, 1, hairL); }
  if ((hs === 'bun' || look.bun) && !look.hat) { r(6, 1, 4, 3, hair); r(7, 1, 2, 1, hairL); }
  if (look.beard && look.beard !== 'stubble' && look.beard !== 'mus' && dir !== 3) { if (side) { r(4, 8, 5, 3, hair); r(3, 9, 1, 2, hair); } else { r(4, 8, 8, 3, hair); r(6, 9, 4, 1, skinD); } }
  // şapkalar
  const hc = look.hatCol;
  if (look.hat === 'straw') { const h = hc || '#e8bf62', hd = shade(h, -45); r(2, 4, 12, 1, h); r(2, 5, 12, 1, hd); r(4, 1, 8, 3, h); r(4, 3, 8, 1, shD); r(5, 1, 3, 1, shade(h, 40)); }
  if (look.hat === 'cap') { const h = hc || '#2f5d8a'; r(4, 2, 8, 3, h); r(5, 2, 3, 1, shade(h, 40)); if (dir === 0) r(4, 5, 8, 1, shade(h, -30)); else if (side) r(2, 4, 4, 1, shade(h, -30)); }
  if (look.hat === 'helmet') { const h = hc || '#f2c230'; r(3, 2, 10, 3, h); r(4, 1, 8, 1, h); r(3, 5, 10, 1, shade(h, -50)); r(5, 1, 3, 1, shade(h, 50)); if (dir !== 3) r(side ? 3 : 7, 2, 2, 2, '#fff7c2'); }
  if (look.hat === 'beanie') { const h = hc || '#c0392b'; r(4, 1, 8, 4, h); r(4, 4, 8, 1, shade(h, -40)); r(7, 0, 2, 1, '#f6f0e2'); for (let x = 5; x < 12; x += 2) r(x, 2, 1, 2, shade(h, -20)); }
  if (look.hat === 'bow') { const h = hc || '#ff6b8b'; if (dir !== 3) { r(side ? 8 : 9, 2, 4, 3, h); r(side ? 9 : 10, 3, 2, 1, shade(h, -40)); } else { r(6, 2, 4, 3, h); } }
  if (scarf && !look.armH) { const h = hc || '#c0587a', hd = shade(h, -35), hl = shade(h, 30);
    if (dir === 3) { r(3, 3, 10, 9, h); r(4, 11, 8, 3, hd); r(5, 4, 3, 1, hl); }
    else if (side) { r(3, 3, 9, 3, h); r(8, 5, 4, 7, h); r(3, 10, 6, 2, hd); r(3, 5, 1, 1, h); r(5, 3, 3, 1, hl); r(11, 8, 1, 4, hd); }
    else { r(3, 3, 10, 3, h); r(3, 5, 2, 6, h); r(11, 5, 2, 6, h); r(4, 10, 8, 2, hd); r(5, 3, 4, 1, hl); r(3, 11, 1, 2, hd); r(12, 11, 1, 2, hd); } }
  if (look.hat === 'bandana') { const h = hc || '#c0392b'; r(4, 3, 8, 2, h); r(5, 3, 2, 1, shade(h, 40)); for (let x = 5; x < 12; x += 3) r(x, 4, 1, 1, '#ffffff'); if (dir !== 0) r(side ? 11 : 7, 4, 2, 3, shade(h, -20)); }
  if (look.hat === 'beret') { const h = hc || '#2c3e50'; r(3, 2, 10, 2, h); r(4, 1, 7, 1, h); r(8, 0, 1, 1, h); r(4, 2, 4, 1, shade(h, 30)); }
  if (look.hat === 'flower') { const cols = ['#ff6b8b', '#ffd84a', '#ffffff', '#b48cff', '#ff9f43']; for (let i = 0; i < 5; i++) { r(4 + i * 2 - (i > 2 ? 1 : 0), 3 - (i % 2), 2, 2, cols[i]); } r(4, 4, 8, 1, '#3f8f2c'); }
  if (look.armH) { const h = look.armH, hd = shade(h, -45), hl = shade(h, 50);
    r(3, 2, 10, 4, h); r(4, 1, 8, 1, h); r(3, 5, 10, 1, hd); r(5, 2, 3, 1, hl);
    if (dir === 0) { r(7, 1, 2, 5, hd); r(3, 6, 1, 3, h); r(12, 6, 1, 3, h); } else if (side) { r(3, 6, 2, 3, h); r(10, 5, 3, 4, h); } else r(4, 6, 8, 4, h); }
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
