'use strict';
/* =========================================================
   Dünya 2.0 — zemin karoları, çimen tutamları, çapalanmış
   toprak, çiçekler ve canavarların görünüm/hareketi
   ========================================================= */
// ---------------- zemin karoları (renderMapBase içinden çağrılır) ----------------
const TILE2 = {};
(function tiles() {
  const GP = { deep: '#4f9632', mid: '#63aa3a', base: '#72b841', light: '#89c952', hi: '#a4da6a' };
  const nz = (x, y) => Math.sin(x * .41 + y * .23) * Math.cos(x * .17 - y * .31) + Math.sin(x * .07 + y * .11) * .5;
  const isPath = v => v === TT.D || v === TT.C || v === TT.BR;
  // çimen
  const grass = (px, R, X, Y, x, y, t, dark) => {
    const n = nz(x, y), base = dark ? '#3f7a33' : n > .4 ? GP.mid : n < -.45 ? GP.light : GP.base;
    px(X, Y, 16, 16, base);
    // yumuşak ton lekeleri
    for (let i = 0; i < 3; i++) { const a = X + Math.floor(R() * 13), b = Y + Math.floor(R() * 13); px(a, b, 3, 2, dark ? '#467f38' : (n > 0 ? GP.base : GP.mid)); }
    // ot yaprakları: koyu gövde + açık uç
    for (let i = 0; i < 6; i++) {
      const a = X + Math.floor(R() * 15), b = Y + 2 + Math.floor(R() * 13), h = 1 + Math.floor(R() * 2);
      px(a, b - h, 1, h + 1, dark ? '#2f6626' : GP.deep); px(a, b - h - 1, 1, 1, dark ? '#5a9a46' : GP.light);
    }
    for (let i = 0; i < 3; i++) px(X + Math.floor(R() * 15), Y + Math.floor(R() * 15), 1, 1, dark ? '#6aa850' : GP.hi);
    if (dark) for (let i = 0; i < 2; i++) { const a = X + Math.floor(R() * 13), b = Y + Math.floor(R() * 13); px(a, b, 2, 1, '#7a5a30'); px(a + 1, b + 1, 1, 1, '#5a4020'); }
    if (t(x, y - 1) === TT.CL) { px(X, Y, 16, 2, '#3e7a2a'); px(X, Y + 2, 16, 1, '#4f8a32'); }
  };
  TILE2[TT.G] = (px, R, X, Y, x, y, t) => grass(px, R, X, Y, x, y, t, false);
  TILE2[TT.FOR] = (px, R, X, Y, x, y, t) => grass(px, R, X, Y, x, y, t, true);
  // toprak yol: kenarlarda düzensiz çimen sarkması
  TILE2[TT.D] = (px, R, X, Y, x, y, t) => {
    px(X, Y, 16, 16, '#cc9e60');
    for (let j = 0; j < 16; j += 4) px(X, Y + j + ((x + y + j) % 3), 16, 1, (j / 4 + x) % 2 ? '#c4955a' : '#d2a568');
    for (let i = 0; i < 7; i++) px(X + Math.floor(R() * 15), Y + Math.floor(R() * 15), 1, 1, R() < .5 ? '#b0824a' : '#e2bd85');
    if (R() < .55) { const a = X + 2 + Math.floor(R() * 11), b = Y + 2 + Math.floor(R() * 11); px(a, b, 3, 2, '#a08868'); px(a, b, 2, 1, '#d0bea0'); px(a + 1, b + 2, 2, 1, '#8a6a44'); }
    if (R() < .35) { const a = X + 2 + Math.floor(R() * 12), b = Y + 2 + Math.floor(R() * 12); px(a, b, 2, 1, '#9a8060'); }
    const edge = (n, side) => {
      if (isPath(n) || n === TT.VOID || n === TT.W) return;
      for (let i = 0; i < 16; i++) {
        const d = 1 + ((i * 7 + x * 3 + y * 5) % 3 === 0 ? 2 : (i * 3 + x + y) % 2);
        const [ex, ey, ew, eh] = side === 0 ? [X + i, Y, 1, d] : side === 1 ? [X + i, Y + 16 - d, 1, d] : side === 2 ? [X, Y + i, d, 1] : [X + 16 - d, Y + i, d, 1];
        px(ex, ey, ew, eh, GP.base);
        const [sx, sy] = side === 0 ? [X + i, Y + d] : side === 1 ? [X + i, Y + 15 - d] : side === 2 ? [X + d, Y + i] : [X + 15 - d, Y + i];
        px(sx, sy, 1, 1, '#a07040');
      }
    };
    edge(t(x, y - 1), 0); edge(t(x, y + 1), 1); edge(t(x - 1, y), 2); edge(t(x + 1, y), 3);
  };
  // arnavut kaldırımı
  TILE2[TT.C] = (px, R, X, Y, x, y) => {
    px(X, Y, 16, 16, '#6e675e');
    for (let r = 0; r < 3; r++) for (let q = -1; q < 3; q++) {
      const w = 6 + ((x + r + q) % 2), sx = X + q * 6 + (r % 2) * 3, sy = Y + r * 5 + 1, c = ['#a39b8e', '#b3ab9e', '#988f82', '#aca496'][(x * 3 + y * 5 + r * 2 + q) & 3];
      const x0 = Math.max(X, sx + 1), x1 = Math.min(X + 16, sx + w); if (x1 - x0 < 2) continue;
      px(x0, sy, x1 - x0, 4, c); px(x0, sy, x1 - x0, 1, shade(c, 28)); px(x0, sy + 3, x1 - x0, 1, shade(c, -28)); px(x0, sy + 1, 1, 2, shade(c, 18));
      if ((x * 7 + y * 3 + r + q) % 11 === 0) px(x0 + 1, sy + 3, 2, 1, '#5a8a3a');
    }
  };
  // su: derinlik, kıyı köpüğü
  TILE2[TT.W] = (px, R, X, Y, x, y, t, m) => {
    const nW = n => n === TT.W || n === TT.BR || n === TT.VOID;
    const deep = nW(t(x - 1, y)) && nW(t(x + 1, y)) && nW(t(x, y - 1)) && nW(t(x, y + 1));
    const top = deep ? '#3a7fcf' : '#4690dc', bot = deep ? '#3172c0' : '#3f86d4';
    for (let j = 0; j < 16; j += 4) px(X, Y + j, 16, 4, j < 8 ? top : bot);
    for (let i = 0; i < 3; i++) { const a = X + Math.floor(R() * 11), b = Y + 1 + Math.floor(R() * 14); px(a, b, 4, 1, '#5ea4ea'); px(a + 1, b - 1, 2, 1, '#78b8f2'); }
    if (deep && R() < .3) px(X + Math.floor(R() * 14), Y + Math.floor(R() * 14), 2, 2, '#2c66b0');
    if (!nW(t(x, y - 1))) { px(X, Y, 16, 2, '#2c63a8'); px(X, Y + 2, 16, 1, '#3672bc'); for (let i = 0; i < 16; i += 3) px(X + i, Y + 3, 2, 1, '#8cc4f2'); }
    if (!nW(t(x, y + 1))) { px(X, Y + 13, 16, 3, '#9ad3f7'); for (let i = 0; i < 16; i += 2) px(X + i, Y + 12 + ((i + x) % 2), 1, 1, '#d8f0ff'); }
    if (!nW(t(x - 1, y))) { px(X, Y, 2, 16, '#8cc9f2'); for (let j = 1; j < 16; j += 3) px(X + 2, Y + j, 1, 1, '#d8f0ff'); }
    if (!nW(t(x + 1, y))) { px(X + 14, Y, 2, 16, '#8cc9f2'); for (let j = 2; j < 16; j += 3) px(X + 13, Y + j, 1, 1, '#d8f0ff'); }
    if (m.fish === 'lake' && R() < .05) { px(X + 4, Y + 6, 6, 4, '#3f9b4a'); px(X + 4, Y + 6, 6, 1, '#5abf5a'); px(X + 6, Y + 8, 1, 2, '#2f7a3a'); px(X + 9, Y + 5, 2, 2, '#ff9ec4'); px(X + 9, Y + 5, 1, 1, '#ffe0ee'); }
  };
  // kum
  TILE2[TT.S] = (px, R, X, Y, x, y) => {
    px(X, Y, 16, 16, '#ead39a');
    for (let j = 2; j < 16; j += 5) for (let i = 0; i < 16; i++) if ((i + j + x * 3) % 7 < 4) px(X + i, Y + j + (((i + x * 2) >> 2) % 2), 1, 1, '#d8bd80');
    for (let i = 0; i < 6; i++) px(X + Math.floor(R() * 15), Y + Math.floor(R() * 15), 1, 1, R() < .5 ? '#cdb070' : '#f8ebc4');
    if (R() < .08) { const a = X + 3 + Math.floor(R() * 9), b = Y + 3 + Math.floor(R() * 9); px(a, b, 2, 2, '#f2d0c0'); px(a, b, 1, 1, '#fff4ea'); }
  };
  // ahşap tahta zemin (diğer zemin stilleri eski çizimde kalır)
  TILE2[TT.F] = (px, R, X, Y, x, y, t, m) => {
    let st = m.floorSt || 'plank'; for (const z of m.fz || []) if (x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3]) st = z[4];
    if (st !== 'plank' && st !== 'dark') return false;
    const fc = st === 'dark' ? '#7a5434' : (m.floorCol || '#b98552');
    px(X, Y, 16, 16, shade(fc, -38));
    for (let r = 0; r < 4; r++) {
      const c = shade(fc, ((x * 5 + r * 3 + y * 7) % 5 - 2) * 6), yy = Y + r * 4, off = ((x * 7 + r * 5 + y * 3) % 4) * 4;
      px(X, yy, 16, 3, c); px(X, yy, 16, 1, shade(c, 18));
      for (let i = 0; i < 16; i += 5) px(X + ((i + r * 3 + x) % 16), yy + 1 + ((i + y) % 2), 2, 1, shade(c, -10));
      px(X + off, yy, 1, 3, shade(fc, -48)); px(X + off + 1, yy, 1, 3, shade(c, 10));
      if ((x * 11 + y * 7 + r) % 6 === 0) { px(X + (off + 2) % 15, yy + 1, 1, 1, '#4a3020'); px(X + (off + 13) % 15, yy + 1, 1, 1, '#4a3020'); }
      if ((x * 13 + y * 3 + r) % 17 === 0) { px(X + (off + 7) % 13, yy + 1, 2, 1, shade(fc, -45)); px(X + (off + 7) % 13, yy + 2, 1, 1, shade(fc, -30)); }
    }
  };
  // mağara zemini ve duvarı
  TILE2[TT.R] = (px, R, X, Y, x, y, t, m) => {
    const P = CAVE_PAL[m.tier || 0]; px(X, Y, 16, 16, P[0]);
    for (let i = 0; i < 4; i++) { const a = X + Math.floor(R() * 13), b = Y + Math.floor(R() * 13); px(a, b, 3, 2, P[1]); px(a, b, 2, 1, P[2]); px(a + 1, b + 2, 2, 1, shade(P[0], -20)); }
    if (R() < .25) { const a = X + 2 + Math.floor(R() * 10), b = Y + 2 + Math.floor(R() * 10); px(a, b, 4, 1, shade(P[0], -30)); px(a + 3, b + 1, 3, 1, shade(P[0], -30)); }
    for (let i = 0; i < 3; i++) px(X + Math.floor(R() * 15), Y + Math.floor(R() * 15), 1, 1, P[2]);
    if (t(x, y - 1) === TT.RW) { px(X, Y, 16, 2, shade(P[0], -35)); px(X, Y + 2, 16, 1, shade(P[0], -18)); }
  };
  TILE2[TT.RW] = (px, R, X, Y, x, y, t, m) => {
    const P = CAVE_PAL[m.tier || 0]; px(X, Y, 16, 16, P[3]);
    for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) { const a = X + q * 8 + ((r + x) % 2) * 3 - 1, b = Y + r * 5 + 1, w = 6, c = (r + q + x) % 3 ? P[4] : shade(P[4], 10); px(Math.max(X, a), b, w, 4, c); px(Math.max(X, a), b, w - 1, 1, P[5]); px(Math.max(X, a), b + 3, w, 1, shade(P[3], -25)); }
    if (t(x, y + 1) === TT.R) { px(X, Y + 12, 16, 4, P[6]); px(X, Y + 11, 16, 1, P[5]); for (let i = 0; i < 16; i += 4) px(X + i + ((x + y) % 3), Y + 14, 2, 2, shade(P[6], -20)); }
    if (m.tier >= 2 && R() < .05) { const c = m.tier === 2 ? '#b05cff' : '#ff7a2e'; px(X + 5, Y + 5, 3, 3, c); px(X + 5, Y + 5, 1, 1, '#fff'); px(X + 8, Y + 7, 1, 1, c); }
  };
  // uçurum: katmanlı kaya, üstte çimen dudağı
  TILE2[TT.CL] = (px, R, X, Y, x, y, t) => {
    px(X, Y, 16, 16, '#86664a');
    for (let r = 0; r < 4; r++) { const yy = Y + r * 4; px(X, yy + 3, 16, 1, '#5e4630'); for (let i = ((x + r) % 2) * 5; i < 16; i += 9) { px(X + i, yy, 6, 3, r % 2 ? '#98785a' : '#8e6e50'); px(X + i, yy, 5, 1, '#b08e6a'); px(X + i + 5, yy, 1, 3, '#6e5236'); } }
    if (t(x, y - 1) !== TT.CL) { px(X, Y, 16, 4, '#5a9a34'); px(X, Y, 16, 1, '#7ab84a'); for (let i = 0; i < 16; i += 2) px(X + i, Y + 4, 1, 1 + ((x * 3 + i) % 3), '#4f8a2c'); }
    if (t(x, y + 1) !== TT.CL) { px(X, Y + 14, 16, 2, '#4a3624'); px(X, Y + 13, 16, 1, '#6e5236'); }
  };
})();

// ---------------- çapalanmış toprak (önbellekli) ----------------
const SOIL_C = {};
function soilSpr(wet, mask) {
  const k = (wet ? 1 : 0) + ':' + mask; if (SOIL_C[k]) return SOIL_C[k];
  const c = cnv(16, 16), g = c.getContext('2d'), px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const B = wet ? '#6a4428' : '#a8743f', D = wet ? '#4e301a' : '#835628', L = wet ? '#86583a' : '#c48e54', E = wet ? '#3a2210' : '#6a4220';
  px(0, 0, 16, 16, B);
  // sıra sıra karık: gölge + tümsek ışığı
  for (const y of [2, 7, 12]) { px(0, y, 16, 1, D); px(0, y + 1, 16, 1, shade(D, 12)); px(0, y + 3, 16, 1, L); }
  for (const [x, y] of [[3, 4], [10, 9], [6, 14], [13, 4]]) { px(x, y, 2, 1, L); px(x, y + 1, 2, 1, D); }
  if (wet) for (const [x, y] of [[2, 5], [11, 10], [7, 0]]) px(x, y, 1, 1, '#a8806a');
  const up = mask & 1, dn = mask & 2, lf = mask & 4, rt = mask & 8;
  if (!up) { px(0, 0, 16, 2, E); px(0, 2, 16, 1, D); }
  if (!dn) { px(0, 15, 16, 1, E); px(0, 14, 16, 1, L); }
  if (!lf) { px(0, 0, 1, 16, E); px(1, 0, 1, 16, D); }
  if (!rt) { px(15, 0, 1, 16, E); }
  return SOIL_C[k] = c;
}

// ---------------- çimen tutamı ve canavar çizimleri ----------------
function world2Sprites() {
  SPR.grass = [0, 1].map(v => mk(16, 16, g => {
    const bl = v ? [[1, 8, -1], [3, 11, 1], [6, 13, -1], [8, 10, 1], [11, 12, 0], [13, 8, 1]] : [[2, 10, 1], [4, 13, -1], [7, 11, 1], [10, 14, 0], [12, 9, -1]];
    const cols = ['#3a8a2a', '#52a83a', '#6cc04a', '#86d45c'];
    bl.forEach(([x, h, bend], i) => { g.fillStyle = cols[i % 4]; g.beginPath(); g.moveTo(x, 15.5); g.quadraticCurveTo(x + .5 + bend, 15 - h * .6, x + 1 + bend * 2, 15 - h); g.lineTo(x + 2.2, 15.5); g.closePath(); g.fill(); });
    if (v) { sE(g, 14.6, 6.6, 1, 1.2, '#e8d070'); sE(g, 2, 6.8, .9, 1.1, '#e8d070'); }
  }, '#25501b'));
  // sümüklü: parlak jöle gövde, kenar ışığı, iri gözler
  const slime = col => [0, 1].map(f => mk(18, 16, g => {
    const h = f ? 5 : 6, w = f ? 7.6 : 6.8, cy = 15 - h;
    sE(g, 9, cy, w, h, shade(col, -28)); sE(g, 9, cy - .6, w - .7, h - .8, col); sE(g, 9, cy + h * .45, w - 1.5, h * .35, shade(col, -40));
    sE(g, 6, cy - h * .45, 2.2, 1.4, shade(col, 85)); sE(g, 11.6, cy - h * .6, .8, .7, shade(col, 85));
    for (const ex of [6.6, 11.4]) { sE(g, ex, cy + .2, 1.4, 1.7, '#ffffff'); sE(g, ex + .2, cy + .5, .9, 1.2, '#16121a'); sR(g, ex - .3, cy - .4, .7, .7, '#ffffff'); }
    sE(g, 9, cy + 2.6, 1.2, .5, shade(col, -55));
  }));
  SPR.slime = [slime('#6fd06a'), slime('#5aa8f0'), slime('#b05cff')];
  // yarasa: zar kanatlar, kemik çizgileri, kürk
  SPR.bat = [0, 1, 2].map(f => mk(22, 14, g => {
    const wy = [-3, 1, 4][f], M = '#4a3a5e', MD = '#2e2440';
    for (const s of [-1, 1]) { const ox = 11, pts = [ox, 6, ox + s * 4, 3 + wy * .3, ox + s * 9, 1 + wy, ox + s * 10.5, 5 + wy * .6, ox + s * 8, 7 + wy * .3, ox + s * 6, 8, ox + s * 4, 7.5]; sP(g, pts, M); sL(g, ox + s * 2, 6, ox + s * 9, 1.5 + wy, .6, MD); sL(g, ox + s * 4, 4 + wy * .3, ox + s * 6, 8, .5, MD); }
    sE(g, 11, 7, 3, 3.2, '#5e4a72'); sE(g, 11, 8.4, 2.2, 1.6, '#76628a');
    sP(g, [9, 5, 9.4, 2, 10.4, 4.8], '#5e4a72'); sP(g, [11.6, 4.8, 12.6, 2, 13, 5], '#5e4a72');
    sR(g, 9.6, 6.4, 1.2, 1.1, '#ff5a4a'); sR(g, 11.8, 6.4, 1.2, 1.1, '#ff5a4a'); sR(g, 9.8, 6.4, .5, .5, '#ffd0c0'); sR(g, 12, 6.4, .5, .5, '#ffd0c0');
    sR(g, 10.2, 9, .6, 1, '#ffffff'); sR(g, 11.4, 9, .6, 1, '#ffffff');
  }));
  // yengeç: desenli kabuk, iri kıskaç, sap gözler
  SPR.crab = [0, 1].map(f => mk(22, 16, g => {
    const S = '#d8683a', SD = '#a8442a', SL = '#f29a6a';
    for (let i = 0; i < 3; i++) { sL(g, 7, 11, 2 - i * .5, 12 + i * 1.4 + (f ? (i % 2 ? 1 : -1) : 0), 1.1, SD); sL(g, 15, 11, 20 + i * .5, 12 + i * 1.4 - (f ? (i % 2 ? 1 : -1) : 0), 1.1, SD); }
    sE(g, 11, 10, 7.4, 4.6, SD); sE(g, 11, 9.4, 6.8, 4, S); sE(g, 10, 8, 4, 1.8, SL); for (const x of [8, 11, 14]) sR(g, x, 10.6, 1.2, .8, SD);
    for (const s of [-1, 1]) { const cx = 11 + s * 8.2, cy = 6 + (f ? s * .8 : 0); sL(g, 11 + s * 5, 9, cx, cy + 2, 1.4, SD); sE(g, cx, cy, 2.8, 2.3, S); sE(g, cx - s * .6, cy - .8, 1.2, .7, SL); sP(g, [cx + s * 1, cy - 1, cx + s * 3.4, cy - 2.6, cx + s * 2.4, cy], SD); }
    sL(g, 9.4, 7, 9, 4, .8, SD); sL(g, 12.6, 7, 13, 4, .8, SD); sE(g, 9, 3.6, 1.1, 1.1, '#ffffff'); sE(g, 13, 3.6, 1.1, 1.1, '#ffffff'); sR(g, 8.8, 3.4, .7, .8, '#111'); sR(g, 12.8, 3.4, .7, .8, '#111');
  }));
}
const _hiIconsW = hiIcons;
hiIcons = function () { _hiIconsW(); try { world2Sprites(); } catch (e) { console.error(e); } };

// ---------------- canavar hareketi: zıplama, ezilme, eğilme, darbe parlaması ----------------
function drawMon(g, mo, sp, X, Y, now) {
  const mx = mo.rx ?? mo.x, my = mo.ry ?? mo.y, step = mo._lx !== undefined ? Math.hypot(mx - mo._lx, my - mo._ly) : 0, vx = mo._lx !== undefined ? mx - mo._lx : 0;
  mo._lx = mx; mo._ly = my; if (step > .0005) mo._mt = now; const moving = mo._mt && now - mo._mt < 200;
  let sx = 1, sy = 1, oy = 0, rot = 0;
  if (mo.k === 'slime') {
    if (moving) { const ph = ((now + mo.id * 137) % 620) / 620, air = Math.sin(ph * Math.PI); oy = -air * 5; sy = ph < .12 || ph > .88 ? .78 : 1 + air * .14; sx = 2 - sy; }
    else { const b = Math.sin(now / 340 + mo.id); sy = 1 + b * .05; sx = 1 - b * .05; }
  } else if (mo.k === 'bat') { rot = Math.max(-.35, Math.min(.35, vx * 6)); oy = Math.sin(now / 90 + mo.id) * 1.2; }
  else if (mo.k === 'crab') { rot = moving ? Math.sin(now / 70 + mo.id) * .09 : 0; oy = moving ? -Math.abs(Math.sin(now / 70)) * .8 : 0; }
  else if (moving) oy = -Math.abs(Math.sin(now / 110 + mo.id)) * 1.2;
  const base = Y + 4;
  g.save(); g.translate(X, base + oy); g.rotate(rot); g.scale(sx, sy); g.drawImage(sp, -(sp.width >> 1), -sp.height); g.restore();
  if (mo.hit && Date.now() - mo.hit < 140) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7; g.translate(X, base + oy); g.rotate(rot); g.scale(sx, sy); g.drawImage(sp, -(sp.width >> 1), -sp.height); g.restore(); }
}
