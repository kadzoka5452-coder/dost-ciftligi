'use strict';
/* =========================================================
   Binalar, mobilyalar ve süs eşyaları (prosedürel piksel)
   ========================================================= */
const PSPR = {};
// Bina tanımları: w,h kare cinsinden ayak izi; door = kapının soldan kare indeksi
const BLD = {
  farmhouse: { w: 8, h: 6, roof: '#c24d34', wall: '#c98f58', style: 'plank', door: 3, windows: [1, 5.6], chimney: 1, gable: 1, flowers: 1 },
  townhall: { w: 8, h: 6, roof: '#4a4a5e', wall: '#efe6d2', style: 'timber', door: 3, windows: [.7, 5.8], gable: 1, clock: 1 },
  shop: { w: 8, h: 6, roof: '#6a4a33', wall: '#b07a48', style: 'plank', door: 3, windows: [.8, 5.6], sign: 'DÜKKAN', awning: '#f2c94c' },
  house_blue: { w: 7, h: 6, roof: '#3d6fc4', wall: '#f2ead8', style: 'timber', door: 3, windows: [.8, 4.8], chimney: 1, gable: 1, flowers: 1 },
  house_purple: { w: 7, h: 6, roof: '#7a45b0', wall: '#efe3cf', style: 'timber', door: 3, windows: [.8, 4.8], chimney: 1, flowers: 1 },
  cabin: { w: 5, h: 4, roof: '#6e4a2a', wall: '#9b6534', style: 'plank', door: 2, windows: [.4, 3.4] },
  coop: { w: 5, h: 4, roof: '#3a3a48', wall: '#b8352a', style: 'plank', door: 2, barn: 1 },
  barn: { w: 7, h: 5, roof: '#5a3a28', wall: '#a8322a', style: 'plank', door: 3, barn: 1, windows: [.8, 5] },
  house_green: { w: 7, h: 6, roof: '#3f8a52', wall: '#f2ead8', style: 'timber', door: 3, windows: [.8, 4.8], chimney: 1, gable: 1, flowers: 1 },
  fcabin: { w: 5, h: 4, roof: '#4f7a3a', wall: '#7a5232', style: 'plank', door: 2, windows: [.4, 3.4], chimney: 1 },
  inn: { w: 8, h: 6, roof: '#8a3a2a', wall: '#d9b380', style: 'timber', door: 3, windows: [.8, 5.6], sign: 'HAN', chimney: 1, flowers: 1 },
  farmhouse1: { w: 8, h: 6, roof: '#a83a2a', wall: '#d8a46a', style: 'plank', door: 3, windows: [.6, 1.9, 5, 6.3], chimney: 1, gable: 1, flowers: 1 },
  farmhouse2: { w: 8, h: 7, roof: '#5a3a6a', wall: '#efe3cf', style: 'timber', door: 3, windows: [.6, 1.9, 5, 6.3], chimney: 1, gable: 1, flowers: 1, clock: 0 },
  hut_bahattin: { w: 5, h: 4, roof: '#5a5a66', wall: '#8a8a94', style: 'plank', door: 2, windows: [.4, 3.4], chimney: 1 },
  house_kordi: { w: 6, h: 5, roof: '#2a2a3a', wall: '#e0d6c4', style: 'timber', door: 2, windows: [.6, 4.4], chimney: 1 },
  house_kaan: { w: 7, h: 6, roof: '#c47a2a', wall: '#f2ead8', style: 'timber', door: 3, windows: [.8, 4.8], chimney: 1, gable: 1 },
  house_burak: { w: 7, h: 6, roof: '#d0608a', wall: '#f2ead8', style: 'timber', door: 3, windows: [.8, 4.8], chimney: 1, gable: 1, flowers: 1 },
  workshop: { w: 6, h: 5, roof: '#7a5a3a', wall: '#c48a52', style: 'plank', door: 2, windows: [.5, 4.2], sign: 'ATÖLYE', chimney: 1 },
};

function makeBuilding(o) {
  const cw = o.w * 16 + 10, ch = o.h * 16 + 20, c = cnv(cw, ch), g = c.getContext('2d');
  const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const L = 5, R = L + o.w * 16, B = ch - 1, wallH = Math.round(o.h * 16 * .46), wallTop = B - wallH;
  const lights = [];
  // duvar
  const wall = o.wall, wallD = shade(wall, -35), beam = '#5a3a22';
  px(L, wallTop, o.w * 16, wallH, wall);
  if (o.style === 'plank') for (let y = wallTop + 3, r = 0; y < B; y += 4, r++) {
    px(L, y, o.w * 16, 1, wallD); px(L, y - 3, o.w * 16, 1, shade(wall, 14));
    for (let x = L + ((r * 11) % 23); x < R; x += 23) { px(x, y - 3, 1, 3, wallD); }
    for (let x = L + ((r * 7) % 13); x < R; x += 13) px(x, y - 2, 2, 1, shade(wall, -14));
  }
  if (o.style === 'timber') for (let i = 0; i < o.w * 9; i++) px(L + ((i * 37) % (o.w * 16)), wallTop + 3 + ((i * 53) % Math.max(4, wallH - 8)), 1, 1, shade(wall, -10));
  if (o.style === 'timber') {
    px(L, wallTop, o.w * 16, 2, beam);
    for (let x = L; x < R; x += 16) { px(x, wallTop, 2, wallH, beam); }
    px(L, wallTop + Math.round(wallH / 2), o.w * 16, 2, beam);
    px(R - 2, wallTop, 2, wallH, beam);
  }
  px(L, B - 5, o.w * 16, 5, '#6e675e');
  for (let x = L, i = 0; x < R; x += 7, i++) { const c = ['#9a9286', '#8a8276', '#a49c90'][i % 3]; px(x, B - 4, 6, 3, c); px(x, B - 4, 5, 1, shade(c, 25)); px(x, B - 2, 6, 1, shade(c, -25)); }
  px(L, B - 5, o.w * 16, 1, shade(wall, -45));
  // saçak gölgesi
  for (let i = 0; i < 4; i++) { g.globalAlpha = .28 - i * .06; px(L, wallTop + i, o.w * 16, 1, '#000'); } g.globalAlpha = 1;
  // çatı
  const roof = o.roof, roofTop = 14, rows = Math.ceil((wallTop + 2 - roofTop) / 4);
  for (let r = 0; r < rows; r++) {
    const y = roofTop + r * 4, ins = Math.max(0, 5 - r) * 2, x0 = 1 + ins, x1 = cw - 1 - ins;
    const rc = shade(roof, (r % 2 ? 0 : 10) - Math.round(r * 1.2));
    px(x0, y, x1 - x0, 4, rc);
    for (let x = x0 + (r % 2) * 4, k = 0; x < x1; x += 8, k++) {
      const tc = shade(rc, ((k * 7 + r * 3) % 5 - 2) * 5); px(x + 1, y, Math.min(7, x1 - x - 1), 3, tc);
      px(x, y, 1, 4, shade(roof, -50)); px(x + 1, y, Math.min(5, x1 - x - 1), 1, shade(tc, 38)); px(x + 6, y + 1, 1, 2, shade(tc, -18));
    }
    px(x0, y + 3, x1 - x0, 1, shade(roof, -42));
  }
  px(1, wallTop - 1, cw - 2, 2, shade(roof, -55)); px(1, wallTop - 2, cw - 2, 1, shade(roof, 25));
  px(11, roofTop - 1, cw - 22, 2, shade(roof, -30)); px(11, roofTop - 2, cw - 22, 1, shade(roof, 30)); // mahya
  // baca
  if (o.chimney) { const cx = R - 22; px(cx, 2, 11, 20, '#a8604a'); for (let y = 5, r = 0; y < 22; y += 4, r++) { px(cx, y, 11, 1, '#6e3a2a'); for (let x = cx + (r % 2) * 3; x < cx + 11; x += 6) px(x, y - 3, 1, 3, '#6e3a2a'); px(cx + 1, y - 3, 3, 1, '#c8806a'); } px(cx - 2, 0, 15, 3, '#5a5a62'); px(cx - 2, 0, 15, 1, '#8a8a92'); px(cx + 9, 2, 2, 20, '#7a4030'); }
  // üçgen alınlık
  const doorX = L + o.door * 16;
  if (o.gable) {
    const gx = doorX + 8, gw = 26, gy = wallTop - 26;
    for (let i = 0; i < 26; i++) { const half = Math.round(i * gw / 26); px(gx - half, gy + i, half * 2, 1, wall); }
    for (let i = 0; i < 26; i++) { const half = Math.round(i * gw / 26); px(gx - half - 2, gy + i, 2, 1, beam); px(gx + half, gy + i, 2, 1, beam); }
    if (o.clock) { g.fillStyle = beam; g.beginPath(); g.arc(gx, gy + 15, 7, 0, 7); g.fill(); g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(gx, gy + 15, 5.5, 0, 7); g.fill(); px(gx, gy + 11, 1, 4, '#222'); px(gx, gy + 15, 3, 1, '#222'); }
    else { px(gx - 4, gy + 11, 9, 8, beam); px(gx - 3, gy + 12, 7, 6, '#8fcbea'); px(gx, gy + 12, 1, 6, beam); }
  }
  // tente
  if (o.awning) {
    for (let x = L; x < R; x += 8) {
      const a = ((x - L) / 8) % 2 === 0; px(x, wallTop + 2, 8, 7, a ? o.awning : '#fbf3e4');
      g.fillStyle = a ? o.awning : '#fbf3e4'; g.beginPath(); g.arc(x + 4, wallTop + 9, 4, 0, Math.PI); g.fill();
    }
  }
  // pencereler
  for (const wx of o.windows || []) {
    const X = Math.round(L + wx * 16), Y = wallTop + Math.round((wallH - 14) / 2) + (o.awning ? 4 : 0);
    const sh = shade(o.roof, 10), shD = shade(o.roof, -30);
    px(X - 5, Y - 1, 4, 14, OUTC); px(X - 4, Y, 2, 12, sh); px(X - 4, Y + 3, 2, 1, shD); px(X - 4, Y + 8, 2, 1, shD);
    px(X + 15, Y - 1, 4, 14, OUTC); px(X + 16, Y, 2, 12, sh); px(X + 16, Y + 3, 2, 1, shD); px(X + 16, Y + 8, 2, 1, shD);
    px(X - 1, Y - 1, 16, 14, OUTC); px(X, Y, 14, 12, '#f4e8cc'); px(X, Y + 11, 14, 1, '#c8b08a');
    px(X + 2, Y + 2, 10, 8, '#6aa8d8'); px(X + 2, Y + 2, 10, 3, '#8fcbea'); px(X + 2, Y + 7, 10, 3, '#4a88b8');
    px(X + 3, Y + 5, 1, 1, '#ffd88a'); px(X + 9, Y + 6, 2, 1, '#e8b860');
    g.globalAlpha = .55; px(X + 3, Y + 6, 1, 1, '#fff'); px(X + 4, Y + 5, 1, 1, '#fff'); px(X + 5, Y + 4, 1, 1, '#fff'); px(X + 9, Y + 3, 2, 1, '#fff'); g.globalAlpha = 1;
    px(X + 6, Y + 2, 2, 8, '#f4e8cc'); px(X + 2, Y + 5, 10, 1, '#f4e8cc'); px(X + 2, Y + 2, 10, 1, '#3a6a98');
    px(X - 2, Y + 12, 18, 2, '#d8c8a8'); px(X - 2, Y + 12, 18, 1, '#f4e8cc');
    if (o.flowers) { px(X - 2, Y + 14, 18, 3, '#7a4a24'); px(X - 2, Y + 14, 18, 1, '#a06a3a'); for (let i = 0; i < 6; i++) { const fx = X - 1 + i * 3; px(fx, Y + 12, 2, 2, '#4a9a32'); px(fx + (i % 2), Y + 11 - (i % 2), 2, 2, ['#ff6b8b', '#ffd84a', '#b48cff', '#ff9f43', '#ffffff', '#ff6b8b'][i]); } }
    lights.push([X + 7, Y + 6]);
  }
  // kapı
  if (o.barn) {
    px(doorX - 3, B - 26, 22, 26, OUTC); px(doorX - 2, B - 25, 20, 25, '#f2ead8'); px(doorX, B - 23, 16, 23, '#8f2a22');
    for (let x = doorX + 3; x < doorX + 16; x += 4) px(x, B - 23, 1, 23, '#6e1e18');
    g.strokeStyle = '#f2ead8'; g.lineWidth = 2; g.beginPath(); g.moveTo(doorX, B - 23); g.lineTo(doorX + 16, B); g.moveTo(doorX + 16, B - 23); g.lineTo(doorX, B); g.stroke();
    px(doorX + 7, B - 23, 2, 23, '#f2ead8'); px(doorX + 5, B - 13, 2, 3, '#3a3a40');
  } else {
    const dc = o.doorCol || '#7a4422', dcL = shade(dc, 28), dcD = shade(dc, -32);
    px(doorX, B - 27, 16, 27, OUTC); px(doorX + 1, B - 26, 14, 26, '#e8d7b5'); px(doorX + 1, B - 26, 14, 2, '#c8b090');
    px(doorX + 3, B - 23, 10, 22, dc); px(doorX + 3, B - 23, 10, 1, dcD);
    for (const [ax, ay, aw, ah] of [[4, -21, 3, 8], [9, -21, 3, 8], [4, -11, 3, 8], [9, -11, 3, 8]]) { px(doorX + ax, B + ay, aw, ah, dcD); px(doorX + ax + 1, B + ay + 1, aw - 1, ah - 1, dcL); px(doorX + ax + 1, B + ay + 1, aw - 1, ah - 2, dc); }
    px(doorX + 11, B - 13, 2, 2, '#f1c40f'); px(doorX + 11, B - 13, 1, 1, '#fff4b0');
    px(doorX - 1, B - 1, 18, 2, '#8a8276'); px(doorX - 1, B - 1, 18, 1, '#b0a898');
  }
  // tabela
  if (o.sign) {
    const sx = doorX + 8, sy = wallTop - 10;
    px(sx - 23, sy - 1, 46, 12, OUTC); px(sx - 22, sy, 44, 10, '#8a5a2e'); px(sx - 21, sy + 1, 42, 8, '#a8703c');
    g.fillStyle = '#fff3d6'; g.font = '8px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.sign, sx, sy + 5.5);
  }
  outline(c);
  c.lights = lights;
  return c;
}

function makePine(seed) {
  const R = mulberry(seed), c = cnv(28, 46), g = c.getContext('2d');
  sR(g, 12, 36, 4, 9, '#6e4220');
  const layers = [[14, 2, 6, 12], [14, 9, 9, 13], [14, 17, 11, 14], [14, 25, 13, 13]];
  for (const [x, y, hw, hh] of layers) { sP(g, [x, y, x + hw, y + hh, x - hw, y + hh], '#245a2e'); sP(g, [x, y + 2, x + hw - 3, y + hh - 1, x - hw + 1, y + hh - 1], '#2f7338'); sP(g, [x - 1, y + 3, x - hw + 3, y + hh - 3, x - 3, y + hh - 3], '#3f8f47'); }
  crisp(c);
  const PD = g.getImageData(0, 0, 28, 46).data; // tek okuma (eskiden her nokta için ayrı GPU okuması vardı)
  for (let i = 0; i < 25; i++) { const x = 4 + Math.floor(R() * 20), y = 5 + Math.floor(R() * 30); if (PD[(y * 28 + x) * 4 + 3]) sR(g, x, y, 1, 1, R() < .5 ? '#1e4d26' : '#4f9c55'); }
  return outline(c, '#122a16');
}

function buildProps() {
  for (const [k, o] of Object.entries(BLD)) PSPR['bld_' + k] = makeBuilding(o);
  PSPR.silo = mk(36, 60, g => {
    sR(g, 4, 14, 28, 44, '#b8b2a6'); sE(g, 18, 14, 14, 9, '#c94a3a'); sE(g, 15, 11, 6, 3, '#e07060');
    for (let y = 20; y < 58; y += 8) sR(g, 4, y, 28, 2, '#8f8a80'); sR(g, 4, 14, 4, 44, '#d0cabe'); sR(g, 26, 14, 6, 44, '#9a948a');
    sR(g, 13, 42, 10, 16, '#6e4220'); sR(g, 13, 42, 10, 2, '#8a5a2e'); sR(g, 16, 22, 4, 4, '#2c3e50');
  });
  PSPR.oak = SPR.trees; PSPR.pine = [makePine(5), makePine(17), makePine(29)];
  PSPR.blossom = [makeTree(91, 3), makeTree(97, 3)];
  // pembe çiçekli ağacı belirginleştir
  PSPR.sakura = [91, 103].map(sd => { const c = makeTree(sd, 0), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) if (a[i + 3] && a[i + 1] > a[i] + 20 && i / 4 / c.width < 30) { const l = a[i + 1]; a[i] = Math.min(255, l + 120); a[i + 1] = Math.max(0, l - 10); a[i + 2] = Math.min(255, l + 80); }
    g.putImageData(d, 0, 0); return c; });
  PSPR.bush = mk(18, 14, g => { sE(g, 9, 8, 8, 5.5, '#2f7334'); sE(g, 8, 6.5, 6, 4, '#3f8f40'); sE(g, 6, 5, 2.5, 1.5, '#5aad52'); for (const [a, b] of [[4, 9], [12, 7], [9, 10]]) sR(g, a, b, 2, 2, '#e8473c'); }, '#1a2e14');
  PSPR.fountain = mk(50, 46, g => {
    sE(g, 25, 34, 23, 10, '#8f8a80'); sE(g, 25, 33, 21, 8.5, '#b8b2a6'); sE(g, 25, 33, 18, 6.5, '#4b94dd'); sE(g, 22, 31, 8, 2, '#8cc9f2');
    sR(g, 22, 12, 6, 20, '#a8a296'); sR(g, 22, 12, 2, 20, '#c8c2b6'); sE(g, 25, 13, 9, 3.5, '#b8b2a6'); sE(g, 25, 12.5, 7, 2.2, '#4b94dd'); sR(g, 24, 4, 2, 8, '#a8a296'); sE(g, 25, 4, 2.5, 2, '#c8c2b6');
  });
  PSPR.well = mk(26, 34, g => { sR(g, 4, 6, 2, 16, '#7a4a24'); sR(g, 20, 6, 2, 16, '#7a4a24'); sP(g, [1, 8, 13, 1, 25, 8], '#b8452f'); sR(g, 2, 7, 22, 2, '#8a3222'); sE(g, 13, 26, 11, 6, '#8f8a80'); sE(g, 13, 24, 10, 4.5, '#b8b2a6'); sE(g, 13, 24, 7, 2.8, '#1d3a5a'); sR(g, 11, 9, 4, 6, '#8a5a2e'); });
  PSPR.windmill = mk(40, 64, g => {
    sP(g, [10, 62, 14, 22, 26, 22, 30, 62], '#c98f58'); for (let y = 26; y < 62; y += 5) sR(g, 12, y, 16, 1, '#a9733f');
    sP(g, [11, 24, 20, 12, 29, 24], '#b8452f'); sR(g, 17, 50, 6, 12, '#6b3f1a'); sR(g, 17, 32, 6, 6, '#8fcbea');
    for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { sL(g, 20, 18, 20 + a * 17, 18 + b * 17, 2, '#6e4220'); sP(g, [20 + a * 6, 18 + b * 6, 20 + a * 17, 18 + b * 17, 20 + a * 13 - b * 4, 18 + b * 13 + a * 4], '#efe6d2'); }
    sE(g, 20, 18, 2.5, 2.5, '#5a3a22');
  });
  PSPR.mine = mk(52, 40, g => { sR(g, 4, 6, 44, 34, '#5a4632'); sR(g, 12, 12, 28, 28, '#140d08'); sR(g, 8, 8, 6, 32, '#8a5a2e'); sR(g, 38, 8, 6, 32, '#8a5a2e'); sR(g, 4, 4, 44, 7, '#9b6534'); sR(g, 4, 4, 44, 2, '#c48a52'); for (let y = 30; y < 40; y += 3) sR(g, 14, y, 24, 1, '#6e4a2a'); sR(g, 18, 26, 2, 14, '#888'); sR(g, 32, 26, 2, 14, '#888'); });
  PSPR.bench = mk(32, 18, g => { sR(g, 2, 4, 28, 3, '#9b6534'); sR(g, 2, 9, 28, 3, '#b07a42'); sR(g, 4, 12, 2, 5, '#5a3a22'); sR(g, 26, 12, 2, 5, '#5a3a22'); sR(g, 2, 4, 28, 1, '#c48a52'); });
  PSPR.lamp = mk(16, 34, g => { sR(g, 7, 10, 2, 22, '#4a4a56'); sR(g, 5, 2, 6, 8, '#3a3a44'); sR(g, 6, 3, 4, 6, '#ffe9a8'); sR(g, 4, 1, 8, 2, '#3a3a44'); sR(g, 5, 31, 6, 2, '#5a5a66'); });
  PSPR.torch = mk(10, 16, g => { sR(g, 4, 6, 2, 9, '#6e4220'); sE(g, 5, 4, 2.5, 3.5, '#ff9a2e'); sE(g, 5, 4.5, 1.2, 2, '#fff0a0'); });
  PSPR.bin = mk(18, 18, g => { sR(g, 1, 4, 16, 13, '#9b6534'); sR(g, 1, 8, 16, 1, '#7a4a24'); sR(g, 1, 12, 16, 1, '#7a4a24'); sR(g, 0, 2, 18, 4, '#c48a52'); sR(g, 7, 5, 4, 3, '#f1c40f'); });
  PSPR.mailbox = mk(12, 22, g => { sR(g, 5, 9, 2, 12, '#7a4a24'); sR(g, 1, 2, 10, 8, '#3d6fc4'); sR(g, 1, 2, 10, 2, '#6a95e0'); sR(g, 10, 3, 1, 4, '#e74c3c'); });
  PSPR.woodpile = mk(32, 18, g => { for (const [x, y] of [[2, 10], [10, 10], [18, 10], [6, 4], [14, 4], [22, 10], [10, -1]]) { if (y < 0) continue; sR(g, x, y, 8, 6, '#9b6534'); sE(g, x + 8, y + 3, 2, 3, '#e0b27a'); } sR(g, 26, 2, 2, 14, '#7a4a24'); sP(g, [24, 2, 30, 2, 29, 6, 25, 6], '#c3ccd3'); });
  PSPR.barrel = mk(14, 18, g => { sE(g, 7, 9, 6, 8, '#9b6534'); sR(g, 1, 4, 12, 1, '#555'); sR(g, 1, 13, 12, 1, '#555'); sE(g, 7, 2.5, 5, 1.8, '#c48a52'); });
  PSPR.crate = mk(16, 16, g => { sR(g, 1, 2, 14, 13, '#b07a42'); sR(g, 1, 2, 14, 2, '#c99158'); g.strokeStyle = '#7a4a24'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(2, 4); g.lineTo(14, 14); g.stroke(); });
  PSPR.boat = mk(40, 18, g => { sP(g, [1, 6, 39, 6, 33, 16, 7, 16], '#8a5a2e'); sR(g, 3, 6, 34, 2, '#c48a52'); sR(g, 12, 8, 2, 7, '#6e4220'); sR(g, 26, 8, 2, 7, '#6e4220'); sL(g, 20, 8, 30, 2, 1, '#c48a52'); });
  PSPR.rockd = SPR.rock;
  // iç mekan
  PSPR.bed = mk(16, 32, g => { sR(g, 1, 2, 14, 29, '#7a4a24'); sR(g, 2, 4, 12, 25, '#f6f0e2'); sR(g, 3, 5, 10, 6, '#ffffff'); sR(g, 2, 13, 12, 16, '#d9534f'); sR(g, 2, 13, 12, 2, '#ef7f7b'); });
  PSPR.bed2 = mk(32, 32, g => { sR(g, 1, 2, 30, 29, '#7a4a24'); sR(g, 2, 4, 28, 25, '#f6f0e2'); sR(g, 4, 5, 10, 6, '#fff'); sR(g, 18, 5, 10, 6, '#fff'); sR(g, 2, 13, 28, 16, '#3d6fc4'); sR(g, 2, 13, 28, 2, '#6a95e0'); });
  PSPR.table = mk(32, 22, g => { sR(g, 1, 2, 30, 10, '#b07a42'); sR(g, 1, 2, 30, 2, '#cf9a5c'); sR(g, 3, 12, 3, 9, '#7a4a24'); sR(g, 26, 12, 3, 9, '#7a4a24'); sE(g, 10, 6, 3, 2, '#f6f0e2'); sE(g, 22, 6, 3, 2, '#f6f0e2'); sE(g, 16, 5, 2, 1.5, '#e67e22'); });
  PSPR.stove = mk(32, 34, g => {
    // fırınlı ocak (sol) + ahşap tezgah (sağ)
    sR(g, 1, 5, 20, 7, '#d8d8de'); sR(g, 1, 5, 20, 1, '#f0f0f4'); for (const x of [4, 8, 13, 17]) { sE(g, x, 8.5, 1.4, 1.4, '#3a3a44'); sR(g, x - .3, 7.3, .8, 1.2, '#c8c8d0'); }
    sR(g, 1, 12, 20, 4, '#3a3a44'); sR(g, 1, 12, 20, 1, '#55555f');
    sE(g, 6, 14, 3.2, 1.4, '#1a1a20'); sE(g, 6, 14, 2, .8, '#e8502a'); sE(g, 6, 14, 1, .4, '#ffb05a');
    sE(g, 15, 14, 3.2, 1.4, '#1a1a20'); sE(g, 15, 14, 2.2, .9, '#2a2a30');
    sR(g, 11, 8, 8, 6, '#9aa4ae'); sR(g, 11, 8, 8, 1.5, '#c3ccd3'); sR(g, 14, 7, 2, 1, '#6e7880'); sR(g, 9.5, 10, 1.5, 1, '#6e7880'); sR(g, 19, 10, 1.5, 1, '#6e7880');
    sR(g, 1, 16, 20, 17, '#ececf2'); sR(g, 1, 16, 1, 17, '#ffffff'); sR(g, 20, 16, 1, 17, '#c0c0c8');
    sR(g, 3, 18, 16, 11, '#c8c8d0'); sR(g, 5, 19, 12, 1.5, '#7a7a84'); sR(g, 5, 21.5, 12, 6, '#2a2a34'); sR(g, 5, 26, 12, 1.5, '#ff9a3a'); sR(g, 6, 22.5, 3, 1, '#4a4a56');
    sR(g, 3, 30, 16, 2.5, '#c8c8d0'); sR(g, 9, 30.8, 4, 1, '#7a7a84');
    sR(g, 21, 12, 10, 4, '#dcb47a'); sR(g, 21, 12, 10, 1, '#ecc890'); sR(g, 21, 16, 10, 17, '#a8763e'); sR(g, 21, 16, 10, 1, '#8a5a2e');
    sR(g, 22, 18, 4, 13, '#b8864a'); sR(g, 27, 18, 3, 13, '#b8864a'); sR(g, 25, 23, 1, 2, '#e8c86a'); sR(g, 27, 23, 1, 2, '#e8c86a');
    sR(g, 22, 10, 8, 3, '#e8c890'); sR(g, 22, 12, 8, 1, '#b8945a'); sP(g, [23, 11.5, 26, 10.5, 27, 11.5, 24, 12], '#ff8a2a'); sR(g, 27, 10, 1.5, 1.5, '#4caf50');
  });
  PSPR.fireplace = mk(32, 38, g => { sR(g, 1, 4, 30, 33, '#9c5a44'); for (let y = 7; y < 36; y += 5) sR(g, 1, y, 30, 1, '#7a4030'); sR(g, 0, 2, 32, 4, '#6b3a2b'); sR(g, 7, 18, 18, 18, '#1a0f08'); sE(g, 16, 31, 6, 4, '#ff7a1e'); sE(g, 16, 31, 3, 3, '#ffe066'); });
  PSPR.shelf = mk(32, 36, g => { sR(g, 1, 1, 30, 34, '#8a5a2e'); for (const y of [10, 20, 30]) sR(g, 3, y, 26, 2, '#5e3a1a'); const it = ['#e67e22', '#e0303a', '#f4d03f', '#6ab04c', '#9b59b6', '#f5ead7']; for (let i = 0; i < 12; i++) { const x = 4 + (i % 4) * 6, y = 4 + Math.floor(i / 4) * 10; sR(g, x, y, 4, 6, it[(i * 5) % 6]); } });
  PSPR.bookshelf = mk(32, 36, g => { sR(g, 1, 1, 30, 34, '#6e4220'); for (const y of [11, 22, 33]) sR(g, 3, y, 26, 2, '#4a2a10'); const it = ['#c0392b', '#2980b9', '#27ae60', '#8e44ad', '#d35400', '#f1c40f']; for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) sR(g, 4 + i * 3, 3 + r * 11, 2, 8, it[(i + r * 3) % 6]); });
  PSPR.counter = w => mk(w * 16, 24, g => { sR(g, 0, 4, w * 16, 20, '#9b6534'); sR(g, 0, 4, w * 16, 4, '#cf9a5c'); for (let x = 12; x < w * 16; x += 16) sR(g, x, 9, 1, 15, '#7a4a24'); sR(g, 6, 0, 10, 5, '#d6c48a'); sE(g, w * 8, 3, 4, 2.5, '#e67e22'); }, null);
  PSPR.desk = mk(48, 24, g => { sR(g, 1, 4, 46, 19, '#7a4422'); sR(g, 1, 4, 46, 3, '#a8703c'); sR(g, 8, 0, 10, 5, '#f6f0e2'); sR(g, 34, 0, 5, 5, '#2c3e50'); sR(g, 20, 10, 8, 10, '#5e3318'); });
  PSPR.plant = mk(16, 24, g => { sR(g, 4, 16, 8, 7, '#c0631a'); sR(g, 3, 15, 10, 2, '#d97a2e'); sE(g, 8, 10, 6, 6, '#3f8f40'); sE(g, 6, 8, 3, 3, '#5aad52'); });
  // kanepe: dış çizgi, sırtlık ve dikişi, iki oturak minderi, kolçaklar, ahşap ayaklar
  PSPR.sofa = mk(32, 22, g => {
    const O = '#3e2350';
    sR(g, 3, 19, 3, 3, '#4a2e1e'); sR(g, 26, 19, 3, 3, '#4a2e1e');
    sR(g, 2, 1, 28, 19, O); sR(g, 3, 2, 26, 8, '#9a64b4'); sR(g, 3, 2, 26, 2, '#b884d0'); sR(g, 15.5, 3, 1, 6, '#7e4c98');
    sR(g, 3, 10, 26, 9, '#6e3f88'); sR(g, 3, 17, 26, 2, '#5a3272');
    sR(g, 5, 9, 11, 6, '#9a64b4'); sR(g, 16.5, 9, 10.5, 6, '#9a64b4'); sR(g, 5, 9, 11, 1.5, '#c08ad6'); sR(g, 16.5, 9, 10.5, 1.5, '#c08ad6'); sR(g, 5, 14, 22, 1, '#5a3272');
    sR(g, 0, 6, 6, 14, O); sR(g, 26, 6, 6, 14, O); sR(g, 1, 7, 4, 12, '#82509c'); sR(g, 27, 7, 4, 12, '#82509c'); sR(g, 1, 7, 4, 2, '#a676c0'); sR(g, 27, 7, 4, 2, '#a676c0');
  });
  PSPR.anvil = mk(18, 16, g => { sR(g, 2, 3, 14, 4, '#5a5a66'); sP(g, [0, 3, 3, 3, 3, 6], '#5a5a66'); sR(g, 6, 7, 6, 4, '#4a4a56'); sR(g, 3, 11, 12, 4, '#3a3a44'); sR(g, 3, 3, 13, 1, '#8a8a96'); });
  PSPR.forge = mk(32, 36, g => { sR(g, 1, 8, 30, 27, '#6e6a66'); for (let y = 11; y < 34; y += 5) sR(g, 1, y, 30, 1, '#55514d'); sR(g, 6, 20, 20, 12, '#2a1a10'); sE(g, 16, 28, 8, 4, '#ff5a1e'); sE(g, 16, 28, 4, 2.5, '#ffe066'); sR(g, 12, 0, 8, 9, '#55514d'); });
  PSPR.wardrobe = mk(16, 32, g => { sR(g, 1, 1, 14, 30, '#7a4a24'); sR(g, 2, 3, 6, 26, '#9b6534'); sR(g, 8, 3, 6, 26, '#9b6534'); sR(g, 7, 15, 1, 3, '#f1c40f'); sR(g, 8, 15, 1, 3, '#f1c40f'); });
}
