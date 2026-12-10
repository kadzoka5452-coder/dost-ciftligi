'use strict';
/* =========================================================
   Çizim: harita zemini, eşyalar, varlıklar, ışık, geçiş
   ========================================================= */
let Z = 3, camX = null, camY = null;
const SNAP = v => Math.round(v * Z) / Z; // dünya koordinatını ekran pikseline yuvarla
const particles = [], shakes = {};
const PFONT = '"Pixelify Sans", monospace';
const fade = { a: 0, dir: 0, cb: null };
function startFade(cb) { if (fade.dir) return; fade.dir = 1; fade.cb = cb; if (typeof me !== 'undefined') me.walk = null; }

// büyük harita resmini yalnızca ekranda görünen kısmıyla çiz (telefonlarda çok daha hızlı)
function blitVisible(g, img, ox, oy, cx, cy, vw, vh) {
  const sx = Math.max(0, Math.floor(cx - ox) - 1), sy = Math.max(0, Math.floor(cy - oy) - 1);
  const sw = Math.min(img.width - sx, Math.ceil(vw) + 3), sh = Math.min(img.height - sy, Math.ceil(vh) + 3);
  if (sw > 0 && sh > 0) g.drawImage(img, sx, sy, sw, sh, ox + sx, oy + sy, sw, sh);
}
function resize() {
  // grafik kalitesi: q=3 yüksek, 2 dengeli (varsayılan), 1 hızlı. Piksel sanatı CSS ile keskin büyütülür.
  const dpr = Math.min(SETTINGS.gq || 2, devicePixelRatio || 1);
  cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
  cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  Z = Math.max(1, Math.round(Math.min(cv.width, cv.height) / (T * 11)) + (SETTINGS.zoom || 0));
}
addEventListener('resize', resize);
const lightCv = Object.assign(document.createElement('canvas'), { width: 4, height: 4 }), LQ = 4; // ışık haritası 1/4 çözünürlükte
// ışık damgaları: radyal gradyan bir kez çizilir, her karede yalnızca ölçeklenip basılır
const LSTAMP = (() => {
  const mk = (c0, c1) => { const c = cnv(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; };
  return { cut: mk('rgba(0,0,0,.9)', 'rgba(0,0,0,0)'), warm: mk('rgba(255,190,90,1)', 'rgba(255,190,90,0)') };
})();
const KXY_C = new Map(); function KXY(k) { let v = KXY_C.get(k); if (!v) { v = k.split(',').map(Number); if (KXY_C.size > 60000) KXY_C.clear(); KXY_C.set(k, v); } return v; }
// ---------- Mevsimler ----------
let SEASPR = null, seasonDone = -1;
function seasonRecolor(src, sz, mode) {
  const c = cnv(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0);
  if (sz === 0) return c;
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3]) continue;
    const r = a[i], gg = a[i + 1], b = a[i + 2], lum = (r + gg + b) / 3, h = (((i >> 2) * 2654435761) >>> 0) % 7;
    if (gg > r + 6 && gg > b + 6) {
      if (sz === 1) { a[i] = r * .8; a[i + 1] = Math.min(255, gg * .95); a[i + 2] = b * .65; }
      else if (sz === 2) {
        if (mode === 'ground') { const o = h % 3 === 0; a[i] = Math.min(255, lum * (o ? 1.25 : 1.08) + 8); a[i + 1] = Math.min(255, lum * (o ? .95 : 1.06) + 4); a[i + 2] = lum * .45; }
        else { const q = [[1.5, .78, .26], [1.4, 1.08, .3], [1.35, .5, .26]][h % 3]; a[i] = Math.min(255, lum * q[0]); a[i + 1] = Math.min(255, lum * q[1]); a[i + 2] = lum * q[2]; }
      } else {
        if (mode === 'ground' || lum > 78) { const v = 206 + lum * .16 + (h % 3) * 4; a[i] = Math.min(255, v - 8); a[i + 1] = Math.min(255, v - 1); a[i + 2] = Math.min(255, v + 10); }
        else { a[i] = lum * .5; a[i + 1] = lum * .78; a[i + 2] = lum * .74; }
      }
    } else if (sz === 3 && mode === 'ground' && b > r + 25 && b > gg) { a[i] = Math.min(255, r * .55 + 115); a[i + 1] = Math.min(255, gg * .55 + 125); a[i + 2] = Math.min(255, b * .5 + 120); }
  }
  g.putImageData(d, 0, 0); return c;
}
function applySeason(sz) {
  seasonDone = sz;
  const v = list => list.map(c => seasonRecolor(c, sz, 'tree'));
  SEASPR = { oak: v(PSPR.oak), pine: v(PSPR.pine), sakura: sz === 3 ? v(PSPR.sakura.map(c => seasonRecolor(c, 2, 'tree'))) : PSPR.sakura, blossom: v(PSPR.blossom), bush: seasonRecolor(PSPR.bush, sz, 'tree'), trees: v(SPR.trees), grass: v(SPR.grass) };
  for (const m of Object.values(MAPS)) if (!m.indoor) { renderMapBase(m); if (sz) { const c2 = seasonRecolor(m.base, sz, 'ground'); m.base.getContext('2d').drawImage(c2, 0, 0); } m.thumb = null; }
}
const CAVE_PAL = [
  ['#6e6052', '#5e5246', '#827464', '#3a3028', '#463a30', '#56483c', '#2a221c'],
  ['#5c6672', '#4e5864', '#6e7884', '#2c323c', '#363e4a', '#465060', '#1e242c'],
  ['#665a74', '#584c66', '#786c86', '#30283c', '#3a3048', '#4a3e5a', '#201a2a'],
  ['#74503e', '#644232', '#86604c', '#3c2218', '#482a1e', '#5a3628', '#2a160e'],
];

function initGfx() {
  initSprites(); buildProps(); buildIcons3(); buildDecor(); buildContent(); buildLife(); buildLife2(); buildFurni(); buildGarden(); buildAnimals2(); buildStoryIcons(); buildRomanceIcons(); buildCrops(); buildInnSprites(); buildRanchSprites(); buildPoiSprites(); bossIcon(); fishDbIcons(); poiIcons(); hiIcons(); for (const k in ICON) ICON_URL[k] = ICON[k].toDataURL(); buildMaps();
  for (const m of Object.values(MAPS)) prepMap(m);
  if (document.fonts) document.fonts.ready.then(() => { seasonDone = -1; buildProps(); buildInnSprites(); for (const m of Object.values(MAPS)) prepMap(m); }); // yalnızca yazı içeren çizimler yeniden
}

// ---------- Eşya sprite'ları ----------
const SIGNS = {};
function signSpr(text) {
  if (SIGNS[text]) return SIGNS[text];
  const c = cnv(46, 26), g = c.getContext('2d');
  sR(g, 21, 12, 4, 13, '#7a4a24'); sR(g, 1, 1, 44, 13, '#c48a52'); sR(g, 1, 1, 44, 2, '#e0ac70'); sR(g, 1, 12, 44, 2, '#9b6534');
  g.fillStyle = '#4a2a10'; g.font = '8px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 23, 7.5);
  outline(c); return SIGNS[text] = c;
}
const COUNTERS = {};
function propSprite(p) {
  switch (p.k) {
    case 'bld': return PSPR['bld_' + (p.b === 'farmhouse' && W && W.houseLvl ? 'farmhouse' + W.houseLvl : p.b)];
    case 'oak': case 'pine': case 'sakura': case 'blossom': { const L = (SEASPR || PSPR)[p.k]; return L[(p.v || 0) % L.length]; }
    case 'bush': return SEASPR ? SEASPR.bush : PSPR.bush;
    case 'counter': return COUNTERS[p.fw] || (COUNTERS[p.fw] = PSPR.counter(p.fw));
    case 'sign': return signSpr(p.text);
    case 'nboard': return nboardSpr();
    default: return PSPR[p.k];
  }
}
function propPos(p, s) { return [Math.round(p.x * T + (p.fw * T - s.width) / 2 + (p.jx || 0)), (p.y + 1) * T - s.height + (p.jy || 0)]; }

// ---------- Harita zemini ----------
function prepMap(m) {
  renderMapBase(m);
  m.water = []; m.falls = [];
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (tget(m, x, y) === TT.W) {
    m.water.push([x, y]);
    const l = tget(m, x - 1, y), r = tget(m, x + 1, y);
    if (y <= 2 && (l === TT.CL || r === TT.CL || l === TT.FOR || r === TT.FOR)) m.falls.push([x, y]);
  }
  m.lights = []; m.smoke = [];
  for (const p of m.props) {
    const d = PDEF[p.k];
    if (d.light) m.lights.push([p.x * T + d.light[0], (p.y + 1) * T + d.light[1], d.light[2]]);
    if (p.k === 'bld') {
      const s = propSprite(p), [dx, dy] = propPos(p, s);
      for (const [lx, ly, lr] of s.lights || []) m.lights.push([dx + lx, dy + ly, lr || 26]);
      // resimli binada duman gerçek bacadan çıkar; bacası olmayan tüttürmez
      if (s.chimneys) for (const [cx2, cy2] of s.chimneys) m.smoke.push([dx + cx2 - 5, dy + cy2]);
      else if (BLD[p.b].chimney) m.smoke.push([dx + s.width - 22, dy + 2]);
    }
  }
}
function renderMapBase(m) {
  const c = m.base || (m.base = cnv(m.w * T, m.h * T)), g = c.getContext('2d'), R = mulberry(m.seed || 7);
  g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height);
  const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const t = (x, y) => tget(m, x, y);
  const noise = (x, y) => Math.sin(x * .41 + y * .23) * Math.cos(x * .17 - y * .31) + Math.sin(x * .07 + y * .11) * .5;
  const isPath = v => v === TT.D || v === TT.C || v === TT.BR;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const v = t(x, y), X = x * T, Y = y * T;
    if (typeof TILE2 !== 'undefined' && TILE2[v] && TILE2[v](px, R, X, Y, x, y, t, m) !== false) { /* yeni karo */ }
    else switch (v) {
      case TT.VOID: px(X, Y, T, T, '#0e0a08'); break;
      case TT.D: {
        px(X, Y, T, T, '#cfa064');
        for (let i = 0; i < 6; i++) px(X + Math.floor(R() * 15), Y + Math.floor(R() * 15), 2, 1, R() < .5 ? '#b78849' : '#e2bd85');
        if (R() < .5) { const a = X + Math.floor(R() * 13), b = Y + Math.floor(R() * 13); px(a, b, 3, 2, '#a98a6a'); px(a, b, 2, 1, '#cbb08f'); }
        const edge = (n, ex, ey, ew, eh) => { if (isPath(n) || n === TT.VOID) return; px(ex, ey, ew, eh, '#94683a'); for (let i = 0; i < 4; i++) px(ex + (ew > 1 ? Math.floor(R() * ew) : 0), ey + (eh > 1 ? Math.floor(R() * eh) : 0), 1, 1, '#6fb33f'); };
        edge(t(x, y - 1), X, Y, T, 1); edge(t(x, y + 1), X, Y + T - 1, T, 1); edge(t(x - 1, y), X, Y, 1, T); edge(t(x + 1, y), X + T - 1, Y, 1, T);
        break;
      }
      case TT.C: {
        px(X, Y, T, T, '#8f877c');
        for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) { const sx = X + q * 8 + (r % 2) * 4 - 4, sy = Y + r * 4; px(sx + 1, sy + 1, 7, 3, R() < .3 ? '#aaa194' : '#b8afa2'); px(sx + 1, sy + 1, 6, 1, '#cdc5b8'); }
        break;
      }
      case TT.W: {
        const deep = t(x - 1, y) === TT.W && t(x + 1, y) === TT.W && t(x, y - 1) === TT.W && t(x, y + 1) === TT.W;
        px(X, Y, T, T, deep ? '#3f84d1' : '#4b94dd');
        for (let i = 0; i < 3; i++) px(X + Math.floor(R() * 12), Y + Math.floor(R() * 15), 4, 1, '#62a8ec');
        const nW = n => n === TT.W || n === TT.BR || n === TT.VOID;
        if (!nW(t(x, y - 1))) { px(X, Y, T, 3, '#336fb8'); px(X, Y + 3, T, 1, '#3d7cc6'); }
        if (!nW(t(x, y + 1))) px(X, Y + T - 2, T, 2, '#9ad3f7');
        if (!nW(t(x - 1, y))) px(X, Y, 2, T, '#8cc9f2');
        if (!nW(t(x + 1, y))) px(X + T - 2, Y, 2, T, '#8cc9f2');
        if (m.fish === 'lake' && R() < .05) { px(X + 4, Y + 6, 6, 4, '#3f9b4a'); px(X + 5, Y + 7, 2, 1, '#6fd06a'); px(X + 9, Y + 5, 2, 2, '#ff9ec4'); }
        break;
      }
      case TT.S: px(X, Y, T, T, '#ecd59b'); for (let i = 0; i < 6; i++) px(X + Math.floor(R() * 15), Y + Math.floor(R() * 15), 1, 1, R() < .5 ? '#d6bb79' : '#f7e8bd'); break;
      case TT.F: {
        let st = m.floorSt || 'plank'; for (const z of m.fz || []) if (x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3]) st = z[4];
        const fc = st === 'dark' ? '#7a5434' : (m.floorCol || '#b98552');
        if (st === 'tile') { px(X, Y, T, T, '#d8d0c0'); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { px(X + i * 8, Y + j * 8, 8, 8, (i + j + x + y) % 2 ? '#ece6d8' : '#c4baa6'); px(X + i * 8 + 1, Y + j * 8 + 1, 3, 1, '#ffffff60'); } px(X, Y, T, 1, '#a8a090'); px(X, Y, 1, T, '#a8a090'); }
        else if (st === 'stone') { px(X, Y, T, T, '#6e685e'); for (const [a, b, w, h, c] of [[1, 1, 7, 6, '#9a9488'], [9, 1, 6, 8, '#8c8679'], [1, 8, 6, 7, '#928c80'], [8, 10, 7, 5, '#a09a8d']]) { px(X + a, Y + b, w, h, c); px(X + a, Y + b, w, 1, shade(c, 25)); } }
        else if (st === 'herring') {
          px(X, Y, T, T, shade(fc, -35));
          for (let qy = 0; qy < 2; qy++) for (let qx = 0; qx < 2; qx++) {
            const hz = (x * 2 + qx + y * 2 + qy) % 2, X0 = X + qx * 8, Y0 = Y + qy * 8;
            for (let i = 0; i < 2; i++) { const c = shade(fc, ((x * 3 + y * 5 + qx + qy * 2 + i) % 3 - 1) * 10); if (hz) { px(X0, Y0 + i * 4, 8, 3, c); px(X0, Y0 + i * 4, 8, 1, shade(c, 18)); } else { px(X0 + i * 4, Y0, 3, 8, c); px(X0 + i * 4, Y0, 1, 8, shade(c, 18)); } }
          }
        } else {
          px(X, Y, T, T, shade(fc, -32));
          for (let r = 0; r < 4; r++) {
            const off = ((x * 7 + r * 5 + y * 3) % 4) * 4, c = shade(fc, ((x + r * 3 + y * 2) % 3 - 1) * 9);
            px(X, Y + r * 4, T, 3, c); px(X, Y + r * 4, T, 1, shade(c, 16)); px(X + off, Y + r * 4, 1, 3, shade(fc, -40));
            if ((x * 11 + y * 7 + r) % 9 === 0) { px(X + (off + 6) % 14, Y + r * 4 + 1, 2, 1, shade(fc, -45)); }
          }
        }
        break;
      }
      case TT.WALL: {
        if (y <= 1 && x > 0 && x < m.w - 1) {
          const wc = m.wallCol || '#e8c99a', st = m.wallSt || 'stripe';
          px(X, Y, T, T, wc);
          if (st === 'stripe') for (let i = 2; i < T; i += 8) { px(X + i, Y, 3, T, shade(wc, -12)); px(X + i + 1, Y, 1, T, shade(wc, -20)); }
          else if (st === 'flower') { for (const [a, b] of [[3, 3], [11, 11], [11, 3], [3, 11]]) { if ((a + b + x) % 3 === 0) continue; px(X + a, Y + b, 2, 2, shade(wc, -28)); px(X + a - 1, Y + b, 1, 2, shade(wc, 18)); px(X + a + 2, Y + b, 1, 2, shade(wc, 18)); } }
          else if (st === 'diamond') { for (let i = 0; i < T; i++) { px(X + i, Y + ((i + x * 16) % 16), 1, 1, shade(wc, -18)); px(X + i, Y + 15 - ((i + x * 16) % 16), 1, 1, shade(wc, -18)); } px(X + 7, Y + 7, 2, 2, shade(wc, 25)); }
          else if (st === 'dots') { for (let j = 2; j < T; j += 6) for (let i = 2 + (j % 4); i < T; i += 6) px(X + i, Y + j, 2, 2, shade(wc, -22)); }
          else if (st === 'plank') { for (let i = 0; i < T; i += 5) { px(X + i, Y, 1, T, shade(wc, -30)); px(X + i + 1, Y, 1, T, shade(wc, 12)); } if ((x * 7) % 5 === 0) px(X + 3, Y + 6, 1, 1, shade(wc, -45)); }
          else if (st === 'brick') { for (let r = 0; r < 4; r++) { px(X, Y + r * 4 + 3, T, 1, shade(wc, -40)); for (let i = (r % 2) * 4; i < T; i += 8) px(X + i, Y + r * 4, 1, 3, shade(wc, -40)); px(X + ((r * 5 + x * 3) % 12), Y + r * 4, 3, 1, shade(wc, 20)); } }
          if (y === 0) { px(X, Y, T, 3, shade(wc, -75)); px(X, Y + 3, T, 1, shade(wc, -25)); px(X, Y + 4, T, 1, shade(wc, 25)); }
          if (y === 1) {
            if (st !== 'plank' && st !== 'brick') { px(X, Y + 7, T, 9, '#8a5a32'); px(X, Y + 7, T, 1, '#c48a52'); px(X, Y + 8, T, 1, '#6e4220'); px(X + 2, Y + 10, 12, 4, '#7a4c28'); px(X + 2, Y + 10, 12, 1, '#a06a3a'); }
            px(X, Y + 13, T, 3, '#5e3a1e'); px(X, Y + 13, T, 1, '#a8703c');
          }
        } else if (m.indoor && !m.cave && y > 1 && y < m.h - 1 && x > 0 && x < m.w - 1 && t(x, y + 1) === TT.F) {
          let wc = m.wallCol || '#e8c99a'; for (const z of m.zw || []) if (x >= z[0] && x <= z[2] && y + 1 >= z[1] && y + 1 <= z[3]) wc = z[4];
          px(X, Y, T, T, wc); for (let i = 3; i < T; i += 6) px(X + i, Y + 5, 1, 8, shade(wc, -14));
          px(X, Y, T, 4, '#5e3a1e'); px(X, Y, T, 1, '#8a5a32'); px(X, Y + 4, T, 1, shade(wc, -35)); px(X, Y + 13, T, 3, '#7a4c28'); px(X, Y + 13, T, 1, '#a8703c');
        } else { px(X, Y, T, T, '#3b2414'); px(X, Y, T, 1, '#54341e'); }
        break;
      }
      case TT.R: { const P = CAVE_PAL[m.tier || 0]; px(X, Y, T, T, P[0]); for (let i = 0; i < 5; i++) px(X + Math.floor(R() * 14), Y + Math.floor(R() * 14), 2, 2, R() < .5 ? P[1] : P[2]); if (R() < .08) px(X + Math.floor(R() * 12), Y + Math.floor(R() * 12), 3, 2, P[2]); break; }
      case TT.RW: {
        const P = CAVE_PAL[m.tier || 0]; px(X, Y, T, T, P[3]); for (let i = 0; i < 4; i++) { const a = X + Math.floor(R() * 12), b = Y + Math.floor(R() * 12); px(a, b, 5, 4, P[4]); px(a, b, 4, 1, P[5]); }
        if (t(x, y + 1) === TT.R) { px(X, Y + 12, T, 4, P[6]); px(X, Y + 11, T, 1, P[5]); }
        if (m.tier >= 2 && R() < .05) { px(X + 5, Y + 5, 3, 3, m.tier === 2 ? '#b05cff' : '#ff7a2e'); px(X + 5, Y + 5, 1, 1, '#fff'); }
        break;
      }
      case TT.CL: {
        px(X, Y, T, T, '#8a6a48');
        for (let r = 0; r < 4; r++) { px(X, Y + r * 4 + 3, T, 1, '#6e5236'); px(X + ((x * 7 + r * 5) % 13), Y + r * 4, 3, 3, '#9c7b56'); }
        const up = t(x, y - 1);
        if (up !== TT.CL) { px(X, Y, T, 4, '#5a9a34'); for (let i = 0; i < T; i += 2) px(X + i, Y + 4, 1, 1 + ((x + i) % 3), '#5a9a34'); }
        if (t(x, y + 1) !== TT.CL) px(X, Y + T - 2, T, 2, '#5a4430');
        break;
      }
      default: {
        const dark = v === TT.FOR, n = noise(x, y);
        px(X, Y, T, T, dark ? '#3f7a33' : n > .35 ? '#6aae3c' : n < -.45 ? '#7dc04a' : '#74b843');
        for (let i = 0; i < 5; i++) { const a = X + Math.floor(R() * 14), b = Y + 1 + Math.floor(R() * 13); px(a, b, 1, 2, '#559a31'); px(a + 1, b - 1, 1, 2, '#559a31'); }
        for (let i = 0; i < 3; i++) px(X + Math.floor(R() * 15), Y + Math.floor(R() * 15), 1, 1, '#94d35d');
        if (t(x, y - 1) === TT.CL) px(X, Y, T, 3, '#4f8a2c');
      }
    }
    if (v === TT.BR) {
      px(X, Y, T, T, '#4b94dd'); px(X + 1, Y, 14, T, '#a8703c');
      for (let r = 0; r < 4; r++) { px(X + 1, Y + r * 4 + 3, 14, 1, '#7a4a24'); px(X + 1, Y + r * 4, 14, 1, '#c48a52'); }
      if (t(x - 1, y) !== TT.BR) px(X, Y, 2, T, '#6e4220'); if (t(x + 1, y) !== TT.BR) px(X + 14, Y, 2, T, '#6e4220');
    }
  }
  // köşe yumuşatma
  const roundCorners = (type, outCol, foam) => {
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (t(x, y) !== type) continue;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const a = t(x + sx, y), b = t(x, y + sy);
        if (a === type || b === type || a === TT.BR || b === TT.BR || a === TT.CL || b === TT.CL || a === TT.FOR || b === TT.FOR) continue;
        const col = outCol(a);
        for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) {
          const d = (6.5 - i) ** 2 + (6.5 - j) ** 2, X = x * T + (sx < 0 ? i : T - 1 - i), Y = y * T + (sy < 0 ? j : T - 1 - j);
          if (d > 42) px(X, Y, 1, 1, col); else if (foam && d > 26) px(X, Y, 1, 1, foam);
        }
      }
    }
  };
  roundCorners(TT.W, a => a === TT.S ? '#ecd59b' : '#74b843', '#8cc9f2');
  roundCorners(TT.S, a => a === TT.D ? '#cfa064' : '#74b843', null);
  // çiçekler
  if (!m.indoor && !(typeof W !== 'undefined' && W && seasonOf(W.day || 1) === 3)) {
    const FL = ['#ff6b8b', '#ffd84a', '#ffffff', '#b48cff', '#ff9f43', '#6ec6ff'];
    for (let i = 0; i < m.w * m.h / 9; i++) {
      const x = 2 + Math.floor(R() * (m.w - 4)), y = 2 + Math.floor(R() * (m.h - 4));
      if (t(x, y) !== TT.G || (m.field && inRect(m.field, x, y)) || (m.pen && inRect(m.pen, x, y)) || mapSolid(m, x, y)) continue;
      const X = x * T + 3 + Math.floor(R() * 9), Y = y * T + 3 + Math.floor(R() * 9), cc = FL[Math.floor(R() * FL.length)];
      const n2 = 1 + Math.floor(R() * 3);
      for (let k = 0; k < n2; k++) { const fx2 = X + (k === 1 ? 3 : k === 2 ? -2 : 0), fy2 = Y + (k ? 2 : 0), c2 = k ? FL[Math.floor(R() * FL.length)] : cc;
        px(fx2 + 1, fy2 + 2, 1, 3, '#3a8a2a'); px(fx2 + 2, fy2 + 3, 1, 1, '#5aae3b'); px(fx2, fy2 + 4, 1, 1, '#5aae3b');
        px(fx2, fy2, 3, 1, c2); px(fx2 + 1, fy2 - 1, 1, 3, c2); px(fx2 + 1, fy2, 1, 1, '#ffe14d'); px(fx2 + 2, fy2 - 1, 1, 1, shade(c2, 40)); }
    }
  }
  // çit
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (t(x, y) === TT.FEN) {
    const X = x * T, Y = y * T, F = (a, b) => t(a, b) === TT.FEN;
    if (F(x - 1, y) || F(x + 1, y)) for (const ry of [4, 9]) { px(X, Y + ry, T, 4, OUTC); px(X, Y + ry + 1, T, 2, '#b07a42'); px(X, Y + ry + 1, T, 1, '#cf9a5c'); }
    if (F(x, y + 1)) { px(X + 5, Y + 4, 6, T, OUTC); px(X + 6, Y + 4, 4, T, '#b07a42'); }
    px(X + 5, Y, 6, 15, OUTC); px(X + 6, Y + 1, 4, 13, '#9c6634'); px(X + 6, Y + 1, 4, 2, '#d39d5f'); px(X + 9, Y + 3, 1, 11, '#7a4c24');
  }
  // iç mekan süsleri
  for (const [x0, y0, x1, y1, col] of m.rugs) {
    px(x0 * T + 2, y0 * T + 2, (x1 - x0 + 1) * T - 4, (y1 - y0 + 1) * T - 4, shade(col, -40));
    px(x0 * T + 4, y0 * T + 4, (x1 - x0 + 1) * T - 8, (y1 - y0 + 1) * T - 8, col);
    px(x0 * T + 7, y0 * T + 7, (x1 - x0 + 1) * T - 14, (y1 - y0 + 1) * T - 14, shade(col, 30));
    px(x0 * T + 9, y0 * T + 9, (x1 - x0 + 1) * T - 18, (y1 - y0 + 1) * T - 18, col);
  }
  for (const wx of m.wins) {
    const X = wx * T, Y = 3, cc = m.curt || shade(m.wallCol || '#e8c99a', -60);
    px(X - 1, Y, T * 2 + 2, 20, '#5a3a22'); px(X + 1, Y + 2, T * 2 - 2, 16, '#9fd8f5'); px(X + 1, Y + 12, T * 2 - 2, 6, '#7fbe6a'); px(X + 15, Y + 2, 2, 16, '#5a3a22'); px(X + 1, Y + 9, T * 2 - 2, 2, '#5a3a22'); px(X + 3, Y + 3, 4, 2, '#e6f6ff');
    px(X - 1, Y + 20, T * 2 + 2, 2, '#c48a52'); for (let i = 0; i < 4; i++) px(X + 2 + i * 7, Y + 18, 3, 3, ['#ff6b8b', '#ffd84a', '#b48cff', '#ff9f43'][i]);
    for (const cx of [X - 4, X + T * 2 - 1]) { px(cx, Y - 1, 5, 22, cc); px(cx + 1, Y - 1, 1, 22, shade(cc, 30)); px(cx + 3, Y - 1, 1, 22, shade(cc, -25)); }
    px(X - 5, Y - 3, T * 2 + 10, 3, shade(cc, -30)); px(X - 5, Y - 3, T * 2 + 10, 1, shade(cc, 20));
  }
  for (const [k, wx] of m.wd || []) { const sp = PSPR[k]; if (sp) g.drawImage(sp, Math.round(wx * T + (T - sp.width) / 2), Math.round(T + (T - sp.height) / 2) - 3); }
  for (const [k, wx, wy] of m.iwd || []) { const sp = PSPR[k]; if (sp) g.drawImage(sp, Math.round(wx * T + (T - sp.width) / 2), Math.round(wy * T + 2 + (12 - sp.height) / 2)); }
  if (m.down) g.drawImage(SPR.mladder, m.down[0] * T, m.down[1] * T);
  if (m.up) g.drawImage(SPR.mladderUp, m.up[0] * T, m.up[1] * T - 6);
  if (m.mat) { const [x, y] = m.mat; px(x * T + 1, y * T + 3, 14, 10, '#7a3d1e'); px(x * T + 3, y * T + 5, 10, 6, '#b05a2e'); }
}

// ---------- Parçacıklar ----------
function fx(k, tx, ty) {
  const col = { till: ['#8a5a30', '#b07a45'], water: ['#7fc4ff', '#bfe4ff'], cut: ['#5aae3b', '#8fd45c'], mine: ['#9aa2a4', '#c3c9ca'], chop: ['#a0683a', '#d6a46c'], harvest: ['#ffe27a', '#ffffff'] }[k];
  if (!col) return;
  for (let i = 0; i < 9; i++) particles.push({ x: tx * T + 8, y: ty * T + 9, vx: (Math.random() - .5) * 60, vy: -30 - Math.random() * 50, l: .5 + Math.random() * .3, c: col[i % 2], s: k === 'water' ? 1 : 2 });
  if (k === 'chop' || k === 'mine') shakes[me.map + ':' + K(tx, ty)] = performance.now();
}

// ---------- Karakterler ----------
function drawPlayer(g, p, x, y) {
  if (p === me && typeof drawSunFx === 'function') drawSunFx(g, Math.round(x * T), Math.round(y * T) + 3, performance.now());
  if (p === me && me.inv && Date.now() < me.inv && Math.floor(Date.now() / 80) % 2) return;
  let X = SNAP(x * T), Y = SNAP(y * T) + 3; // ekran pikseline hizalı: kamera ile aynı adımda kayar, yürürken titremez
  const LK = lookWithGear(p.look || playerLook(p.color), p === me ? gearLook() : p.gl);
  if (!p.faint) p._fa = 0;
  const em = p.faint ? { k: 'lie', faint: 1 } : p.emote && EMOTES[p.emote.k] ? p.emote : null, now = performance.now();
  if (!(em && em.k === 'hug')) { g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X, Y, em && em.k === 'lie' ? 9 : 5, 2, 0, 0, 7); g.fill(); }
  if (em) {
    const look = typeof emoteFace === 'function' ? emoteFace(LK, em) : LK;
    if (em.faint) { if (!p._fa) p._fa = Date.now(); drawFall(g, look, X, Y, Date.now() - p._fa, now); nameTag(g, p.name, X, Y + 8, '#fff'); if (p !== me && Date.now() - p._fa > 1300) emoteIcon(g, '🆘', X + 14, Y - 16); return; }
    if (em.k === 'lie') { g.save(); g.translate(X, Y - 2); g.rotate(-Math.PI / 2); g.drawImage(charSpr(look, 0, 0), -12, -8, 16, 24); g.restore(); nameTag(g, p.name, X, Y + 8, '#fff'); emoteIcon(g, em.faint ? '💫' : '💤', X + 10, Y - 14 + Math.sin(now / 400) * 2); if (em.faint && p !== me) emoteIcon(g, '🆘', X - 10, Y - 16); return; }
    if (em.k === 'sit') { const sp = charSpr(look, p.dir, 0); if (em.seat) { Y -= 7; g.drawImage(sp, 0, 40, 32, 8, X - 8, Y, 16, 4); } g.drawImage(sp, 0, 0, 32, 36, X - 8, Y - 18, 16, 18); g.fillStyle = shade(look.pants || '#3d5a8a', 0); g.fillRect(X - 4, Y - 2, 8, 2); nameTag(g, p.name, X, Y + 5, '#fff'); if (p.say && p.say.until > Date.now()) bubble(g, p.say.text, X, Y - 31); return; }
    if (drawEmote2(g, p, em, look, X, Y, now)) return;
    let dir = p.dir, hop = 0;
    if (em.k === 'dance') { dir = [0, 2, 3, 1][Math.floor(now / 250) % 4]; hop = Math.abs(Math.sin(now / 125)) * -3; }
    if (em.k === 'laugh') hop = Math.abs(Math.sin(now / 90)) * -1.5;
    if (em.k === 'angry') X += Math.round(Math.sin(now / 30));
    if (em.k === 'hug') {
      // gerçek sarılma: iki karakter ortada buluşur, yüz yüze döner, kollarını birbirine dolar, hafifçe sallanır
      const o = em.with === me.id ? me : others[em.with] || (em.with === 'host' ? (role === 'host' ? me : others.host) : null);
      if (!o) { g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X, Y, 5, 2, 0, 0, 7); g.fill(); }
      if (o) {
        const ox = (o === me ? o.x : (o.rx ?? o.x)) * T, oy = (o === me ? o.y : (o.ry ?? o.y)) * T + 3, both = o.emote && o.emote.k === 'hug';
        const el = Date.now() - em.t, k = Math.min(1, el / 380) * Math.min(1, Math.max(0, (4000 - el) / 300)), e = k * k * (3 - 2 * k);
        const dx = ox - X, sd = Math.sign(dx) || 1, gap = Math.max(0, Math.abs(dx) - 7);
        X += sd * gap * (both ? .5 : 1) * e; Y += (oy - Y) * (both ? .5 : 1) * e;
        dir = sd < 0 ? 1 : 2;
        const sway = e > .9 ? Math.sin(now / 260) : 0, hy = -Math.round(Math.abs(Math.sin(now / 520)) * e);
        X = Math.round(X + sway * .8);
        g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X, Y, 5, 2, 0, 0, 7); g.fill();
        g.drawImage(charSpr(e > .6 ? { ...look, noArm: true } : look, dir, 0), X - 8, Y - 23 + hy, 16, 24);
        if (e > .6) { // sarkan kol yerine tek kol öne, karşıdakinin sırtına uzanır (yandan bakışta öbür kol gövdenin arkasında kalır)
          const sh = look.shirt || '#3498db', shD = shade(sh, -30), skin = look.skin || '#f3c391', len = 9, yy = Y - 11 + hy, ax = sd > 0 ? X - 1 : X + 1 - len;
          g.fillStyle = OUTC; g.fillRect(ax - .5, yy - .5, len + 1, 3);
          g.fillStyle = shD; g.fillRect(ax, yy, len, 2); g.fillStyle = sh; g.fillRect(ax, yy, len, .5);
          g.fillStyle = skin; g.fillRect(sd > 0 ? ax + len - 2 : ax, yy, 2, 2);
        }
        nameTag(g, p.name, X, Y, '#fff');
        if (e > .5 && (!both || String(p.id || p.name) < String(o.id || o.name))) { // kalpler bir kez, ikisinin ortasında yükselir
          const mx = (X + ox - sd * gap * .5 * e) / 2;
          for (let i = 0; i < 3; i++) { const ph = (now / 1500 + i / 3) % 1; g.globalAlpha = Math.sin(ph * Math.PI); emoteIcon(g, '❤️', mx + Math.sin(ph * 6 + i * 2) * 6, Y - 28 - ph * 16); }
          g.globalAlpha = 1;
        }
        if (p.say && p.say.until > Date.now()) bubble(g, p.say.text, X, Y - 50);
        return;
      }
    }
    g.drawImage(charSpr(look, dir, em.k === 'dance' ? (Math.floor(now / 250) % 2 ? 1 : 2) : 0), X - 8, Y - 23 + Math.round(hop), 16, 24);
    if (em.k === 'wave') { g.save(); g.translate(X + (dir === 1 ? -6 : 6), Y - 14); g.rotate(Math.sin(now / 120) * .5); g.fillStyle = OUTC; g.fillRect(-1.5, -7, 3, 7); g.fillStyle = (look.skin || '#f3c391'); g.fillRect(-1, -6, 2, 6); g.restore(); }
    nameTag(g, p.name, X, Y, '#fff');
    const icon = { laugh: '😂', wave: '👋', dance: '🎵', love: '❤️', cry: '😢', angry: '💢', hug: '💕' }[em.k];
    if (icon) emoteIcon(g, icon, X + (em.k === 'dance' ? Math.sin(now / 300) * 6 : 0), Y - 42 + Math.sin(now / 300) * 2 - (em.k === 'love' ? ((now / 20) % 10) : 0));
    if (em.k === 'cry') { g.fillStyle = '#7fc4ff'; g.fillRect(X - 3, Y - 15 + (now / 40) % 6, 1, 2); g.fillRect(X + 2, Y - 15 + (now / 40 + 3) % 6, 1, 2); }
    if (p.say && p.say.until > Date.now()) bubble(g, p.say.text, X, Y - 50);
    return;
  }
  const frame = p.moving ? [0, 1, 0, 2][Math.floor(p.anim || 0) % 4] : 0;
  const swing = p.sw > 0 && IT[p.tool], holdRod = p.tool === 'rod' && (p === me ? !!fish : !!p.fb);
  let lean = 0; if (swing && IT[p.tool].tool) { const ss = 1 - p.sw / TOOL_DUR; if (ss > .42 && ss < .72) lean = 1; }
  const LX = X + DIRS[p.dir][0] * lean, LY = Y + DIRS[p.dir][1] * lean;
  if ((swing || holdRod) && p.dir === 3) drawTool(g, p, LX, LY, holdRod);
  g.drawImage(charSpr(LK, p.dir, swing ? (lean ? 2 : 1) : frame), LX - 8, LY - 23 + (p.moving && frame ? -1 : 0), 16, 24);
  if (!swing && !holdRod && p.dir !== 3 && p.tool && IT[p.tool] && !IT[p.tool].tool && ICON[p.tool]) g.drawImage(ICON[p.tool], LX + (p.dir === 1 ? -10 : 1), LY - 15 + (p.moving && frame ? -1 : 0), 9, 9);
  if ((swing || holdRod) && p.dir !== 3) drawTool(g, p, LX, LY, holdRod);
  nameTag(g, p.name, X, Y, '#fff');
  if (p.say && p.say.until > Date.now()) bubble(g, p.say.text, X, Y - 36);
}
function bubble(g, text, X, Y) {
  g.font = '6px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'middle';
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > 74 && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); const L = lines.slice(0, 4);
  const w = Math.min(80, Math.max(...L.map(l => g.measureText(l).width)) + 8), h = L.length * 7 + 5;
  const bx = Math.round(X - w / 2), by = Math.round(Y - h);
  g.fillStyle = OUTC; g.fillRect(bx - 1, by - 1, w + 2, h + 2); g.fillStyle = '#fffbea'; g.fillRect(bx, by, w, h);
  g.fillStyle = OUTC; g.fillRect(X - 2, by + h + 1, 4, 1); g.fillStyle = '#fffbea'; g.fillRect(X - 1, by + h, 2, 2);
  g.fillStyle = '#3b2412'; L.forEach((l, i) => g.fillText(l, X, by + 6 + i * 7));
}
function drawSite(g, p, b) {
  const X = p.x * T, Y = (p.y - p.h + 1) * T, w = p.w * T, h = p.h * T, prog = 1 - b.left / p.days, now = performance.now();
  g.fillStyle = '#a37a4a'; g.fillRect(X, Y + h * .25, w, h * .75);
  g.fillStyle = '#8a6438'; for (let i = 0; i < w; i += 6) g.fillRect(X + i, Y + h * .25 + ((i * 7) % 11), 3, 1);
  g.fillStyle = '#9a948a'; g.fillRect(X, Y + h - 4, w, 4); g.fillStyle = '#b8b2a6'; for (let i = 0; i < w; i += 8) g.fillRect(X + i + 1, Y + h - 4, 6, 2);
  const postH = h * (.45 + prog * .5), top = Y + h - 4 - postH;
  g.fillStyle = OUTC; for (let i = 0; i <= p.w; i++) g.fillRect(X + Math.min(w - 4, i * T) - 1, top - 1, 5, postH + 1);
  g.fillStyle = '#c48a52'; for (let i = 0; i <= p.w; i++) g.fillRect(X + Math.min(w - 4, i * T), top, 3, postH);
  if (prog > .2) { g.fillStyle = '#9b6534'; g.fillRect(X, top + postH * .45, w, 3); g.fillRect(X, top, w, 3); }
  if (prog > .45) { g.strokeStyle = '#9b6534'; g.lineWidth = 2; for (let i = 0; i < p.w; i++) { g.beginPath(); g.moveTo(X + i * T, top + postH * .45); g.lineTo(X + i * T + T, top); g.stroke(); } }
  if (prog > .65) { g.fillStyle = '#7a4a24'; g.beginPath(); g.moveTo(X - 4, top); g.lineTo(X + w / 2, top - 16 * prog); g.lineTo(X + w + 4, top); g.closePath(); g.fill(); g.fillStyle = '#9b6534'; for (let i = 0; i < 3; i++) g.fillRect(X + w * .2 + i * w * .2, top - 6, 2, 6); }
  for (let i = 0; i < 3; i++) { g.fillStyle = OUTC; g.fillRect(X + w - 22, Y + h - 10 - i * 3, 20, 3); g.fillStyle = '#d6a46c'; g.fillRect(X + w - 21, Y + h - 10 - i * 3, 18, 2); }
  g.fillStyle = '#b05a2e'; g.fillRect(X + 3, Y + h - 12, 7, 5); g.fillRect(X + 5, Y + h - 16, 7, 5);
  const sg = signSpr(`İnşaat: ${b.left} gün`); g.drawImage(sg, X + w / 2 - 23, Y + h - 20);
  if (W.npcs.ahmet.work && Math.floor(now / 300) % 2) { g.fillStyle = '#e8d8b8'; for (let i = 0; i < 3; i++) g.fillRect(X + w / 2 + Math.random() * 10 - 5, Y + h - 2 - Math.random() * 6, 2, 2); }
}
function emoteIcon(g, e, X, Y) { g.font = '9px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, X, Y); }
// Orman canlıları (sadece görsel, her cihazda kendi başına)
const CRIT = {};
function critters(m, g, dt, ents, now) {
  let crit = CRIT[m.id];
  if (!crit) { crit = CRIT[m.id] = []; const R = mulberry(m.seed); for (let i = 0; i < 22; i++) { const k = i < 9 ? 'rabbit' : i < 14 ? 'deer' : 'bird'; let x, y, n = 0; do { x = 4 + R() * (m.w - 8); y = 4 + R() * (m.h - 8); n++; } while ((mapSolid(m, x | 0, y | 0) || tget(m, x | 0, y | 0) === TT.W) && n < 50); crit.push({ k, x, y, tx: x, ty: y, wait: R() * 4, dir: 1, fly: 0, hide: 0 }); } }
  for (const c of crit) {
    if (c.hide > 0) { c.hide -= dt; continue; }
    const pd = Math.hypot(c.x - me.x, c.y - me.y);
    if (pd < (c.k === 'deer' ? 4 : 2.5) && !c.flee) { c.flee = 1; const a = Math.atan2(c.y - me.y, c.x - me.x); c.tx = c.x + Math.cos(a) * 7; c.ty = c.y + Math.sin(a) * 7; if (c.k === 'bird') c.fly = 1; }
    const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy), sp = (c.flee ? (c.k === 'bird' ? 6 : c.k === 'deer' ? 5 : 4.5) : (c.k === 'deer' ? .8 : .9)) * dt;
    if (d > .05) {
      const nx = c.x + dx / d * Math.min(sp, d), ny = c.y + dy / d * Math.min(sp, d);
      if (c.fly || (!mapSolid(m, nx | 0, ny | 0) && tget(m, nx | 0, ny | 0) !== TT.W)) { c.x = nx; c.y = ny; c.dir = dx < 0 ? 1 : 2; } else { c.tx = c.x; c.ty = c.y; }
      if (c.fly && d < .3) { c.hide = 6 + Math.random() * 6; c.fly = 0; c.flee = 0; c.x = 4 + Math.random() * (m.w - 8); c.y = 4 + Math.random() * (m.h - 8); c.tx = c.x; c.ty = c.y; }
    } else if ((c.wait -= dt) <= 0) { c.flee = 0; c.wait = 2 + Math.random() * 5; c.tx = Math.max(4, Math.min(m.w - 5, c.x + (Math.random() - .5) * 6)); c.ty = Math.max(4, Math.min(m.h - 5, c.y + (Math.random() - .5) * 6)); }
    const moving = d > .05, set = SPR[c.k + (c.dir === 2 ? 'R' : '')], fr = moving ? Math.floor(now / (c.k === 'bird' ? 90 : 160)) % 2 : 0, s = set[fr];
    ents.push({ y: c.fly ? 99 : c.y, f: () => { const X = Math.round(c.x * T), Y = Math.round(c.y * T) - (c.fly ? 10 : 0); if (!c.fly) { g.fillStyle = '#0002'; g.beginPath(); g.ellipse(X, Y + 3, s.width * .35, 1.5, 0, 0, 7); g.fill(); } g.drawImage(s, X - (s.width >> 1), Y - s.height + 4); } });
  }
}
const WP = { drops: [], flakes: [], leaves: [], flash: 0, next: 5 };
function drawWeather(g, dt, w, now) {
  const Wd = cv.width, Hd = cv.height, dpr = cv.width / innerWidth;
  if (w === 'rain' || w === 'storm') {
    g.fillStyle = w === 'storm' ? 'rgba(20,28,55,.30)' : 'rgba(35,45,75,.18)'; g.fillRect(0, 0, Wd, Hd);
    const N = w === 'storm' ? 260 : 150;
    while (WP.drops.length < N) WP.drops.push({ x: Math.random() * Wd, y: Math.random() * Hd, s: .7 + Math.random() * .6 });
    WP.drops.length = N;
    g.strokeStyle = 'rgba(200,225,255,.75)'; g.lineWidth = 1.5 * dpr; g.beginPath();
    const wind = w === 'storm' ? .35 : .15;
    for (const d of WP.drops) {
      d.y += d.s * Hd * dt * 1.4; d.x += d.s * Hd * dt * wind;
      // !(a <= b): bozuk bir karede NaN olan damla da baştan doğar (yoksa yağmur o oyuncuda kalıcı olarak görünmez kalıyordu)
      if (!(d.y <= Hd)) { d.y = -20; d.x = Math.random() * Wd; } if (!(d.x <= Wd)) d.x = isFinite(d.x) ? d.x % Wd : Math.random() * Wd;
      g.moveTo(d.x, d.y); g.lineTo(d.x - wind * 22 * dpr, d.y - 22 * dpr * d.s);
    }
    g.stroke();
    if (w === 'storm') {
      // şimşek oyun saatinden hesaplanır (saat herkese senkron gelir): bütün oyuncularda aynı anda çakar
      const slot = Math.floor(W.time / 12), h = (n => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; })(W.day * 7919 + slot * 104729), at = slot * 12 + 1 + h * 9, key = W.day + ':' + slot;
      if (h < .8 && W.time >= at && W.time < at + 3 && WP.lastBolt !== key) { WP.lastBolt = key; WP.flash = 1; setTimeout(() => sfx('thunder'), 300 + h * 1500); }
      if (WP.flash > 0) { g.fillStyle = `rgba(235,240,255,${WP.flash * .7})`; g.fillRect(0, 0, Wd, Hd); WP.flash -= dt * 2.5; }
    }
  } else if (w === 'snow') {
    g.fillStyle = 'rgba(200,215,240,.10)'; g.fillRect(0, 0, Wd, Hd);
    while (WP.flakes.length < 160) WP.flakes.push({ x: Math.random() * Wd, y: Math.random() * Hd, s: .3 + Math.random() * .7, p: Math.random() * 6 });
    g.fillStyle = 'rgba(255,255,255,.9)';
    for (const f of WP.flakes) {
      f.y += f.s * Hd * dt * .18; f.x += Math.sin(now / 900 + f.p) * dpr * .6;
      if (!(f.y <= Hd) || !isFinite(f.x)) { f.y = -5; f.x = Math.random() * Wd; }
      const r = (1.6 + f.s * 2.4) * dpr; g.fillRect(f.x, f.y, r, r);
    }
  } else if (w === 'wind') {
    const sz = seasonOf(W.day), cols = sz === 2 ? ['#e8873a', '#d9532e', '#f0c040', '#a86a2a'] : sz === 0 ? ['#ffc0d8', '#ff9ec4', '#ffffff'] : ['#8fd45c', '#6ab04c'];
    while (WP.leaves.length < 45) WP.leaves.push({ x: Math.random() * Wd, y: Math.random() * Hd, s: .5 + Math.random(), p: Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)] });
    for (const l of WP.leaves) {
      l.x += l.s * Wd * dt * .25; l.y += Math.sin(now / 500 + l.p) * dpr * 1.2 + dt * 20 * dpr;
      if (!(l.x <= Wd + 10)) { l.x = -10; l.y = Math.random() * Hd; } if (!(l.y <= Hd)) l.y = 0;
      g.save(); g.translate(l.x, l.y); g.rotate(now / 300 + l.p); g.fillStyle = l.c; g.fillRect(-2.5 * dpr, -1.5 * dpr, 5 * dpr, 3 * dpr); g.restore();
    }
  }
}
const NT_W = {}; if (document.fonts) document.fonts.ready.then(() => { for (const k in NT_W) delete NT_W[k]; });
// köylü isimleri: yalnızca yakındakiler görünür, uzaklaştıkça solar; üst üste binen etiketlerden oyuncuya yakın olan kalır
function npcTagPlan(m) {
  const out = {}; if (!W.npcs || !SETTINGS.names) return out; const cand = [], boxes = [];
  const box = (x, y, n) => { const w = NT_W[n] || n.length * 3.6 + 4; return [x - w / 2 - 1, y - 34, x + w / 2 + 1, y - 25]; };
  for (const p of [me, ...Object.values(others)]) if (p.map === m.id && p.name) boxes.push(box((p === me ? p.x : p.rx) * T, (p === me ? p.y : p.ry) * T + 3, p.name));
  for (const [id, s] of Object.entries(W.npcs)) { if (s.map !== m.id || !NPCS[id]) continue; const nx = s.rx ?? s.x, ny = s.ry ?? s.y, d = Math.hypot(nx - me.x, ny - me.y); if (d <= 4.2) cand.push({ id, x: nx * T, y: ny * T + 3, d }); }
  cand.sort((a, b) => a.d - b.d);
  for (const c of cand) { const b = box(c.x, c.y, NPCS[c.id].n); if (boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) continue; boxes.push(b); out[c.id] = c.d <= 2.4 ? 1 : Math.max(0, 1 - (c.d - 2.4) / 1.8); }
  return out;
}
function nameTag(g, name, X, Y, col) {
  if (!SETTINGS.names) return;
  g.font = '6px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = NT_W[name] || (NT_W[name] = g.measureText(name).width + 4);
  g.fillStyle = '#0006'; g.fillRect(X - w / 2, Y - 33, w, 7);
  g.fillStyle = col; g.fillText(name, X, Y - 29.5);
}
// ---------- Alet animasyonları ----------
const TOOL_DUR = .38;
const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const toolKind = id => { const w = typeof WEAPONS !== 'undefined' && WEAPONS[id]; if (w) return w.type === 'bow' ? 'bow' : w.type === 'dagger' ? 'stab' : 'slash'; return id === 'sword' || id === 'scythe' ? 'slash' : id === 'can' ? 'pour' : id === 'rod' ? 'rod' : IT[id] && IT[id].tool ? 'over' : 'use'; };
function toolAngle(kind, s) {
  if (kind === 'over') return s < .42 ? -.3 - 2.1 * ease(s / .42) : s < .62 ? -2.4 + 3.6 * Math.pow((s - .42) / .2, 1.6) : 1.2 - .5 * ease((s - .62) / .38);
  if (kind === 'slash') return s < .25 ? -.7 - 1.2 * ease(s / .25) : s < .55 ? -1.9 + 3.6 * ease((s - .25) / .3) : 1.7;
  if (kind === 'pour') return .2 + 1.1 * ease(Math.min(1, s * 2.2));
  if (kind === 'rod') return s < .35 ? -.2 - 2 * ease(s / .35) : -2.2 + 2.7 * ease((s - .35) / .3);
  if (kind === 'stab') return 1.45;
  if (kind === 'bow') return 0;
  return 0;
}
function toolPivot(p, X, Y) { return [p.dir === 1 ? X - 3 : p.dir === 2 ? X + 3 : p.dir === 0 ? X + 4 : X + 3, p.dir === 3 ? Y - 13 : Y - 10]; }
function rotFor(p, ang) { return p.dir === 0 ? ang * .8 + .4 : p.dir === 3 ? ang * .7 - .3 : ang; }
function rodTip(p, X, Y) {
  const held = p.sw > 0 ? toolAngle('rod', 1 - p.sw / TOOL_DUR) : .5, a = rotFor(p, held), [px0, py0] = toolPivot(p, X, Y);
  let lx = 10.5 * Math.cos(a) + 11 * Math.sin(a), ly = 10.5 * Math.sin(a) - 11 * Math.cos(a); if (p.dir === 1) lx = -lx;
  return [px0 + lx, py0 + ly];
}
function drawTool(g, p, X, Y, held) {
  const id = p.tool, ic = ICON[id + (p.tlv ? '_' + p.tlv : '')] || ICON[id]; if (!ic) return;
  const kind = toolKind(id), s = held && !(p.sw > 0) ? 1 : 1 - Math.max(0, p.sw) / TOOL_DUR, cb = p.cb || 0;
  if (kind === 'use') { const [qx, qy] = toolPivot(p, X, Y), ang = s < .35 ? -.3 - 1.3 * ease(s / .35) : -1.6 + 2.6 * ease((s - .35) / .45); g.save(); g.translate(qx, qy); if (p.dir === 1) g.scale(-1, 1); g.rotate(rotFor(p, ang)); g.drawImage(ic, -5, -12, 11, 11); g.restore(); return; }
  const ANG = ss => { if (kind === 'slash' && cb === 1) return -.4 - toolAngle('slash', ss); if (kind === 'slash' && cb === 2) return ss < .15 ? -.7 : -.7 + Math.PI * 2 * ease(Math.min(1, (ss - .15) / .6)); return toolAngle(kind, ss); };
  const a = held && !(p.sw > 0) ? .5 : ANG(s);
  let [px0, py0] = toolPivot(p, X, Y);
  if (kind === 'stab') { const push = Math.sin(Math.min(1, s * 1.4) * Math.PI) * 7; px0 += DIRS[p.dir][0] * push; py0 += DIRS[p.dir][1] * push; }
  if (kind === 'bow') { const pull = s < .5 ? s * 2 : 1 - (s - .5) * 2; px0 += DIRS[p.dir][0] * (4 - pull * 2); py0 += DIRS[p.dir][1] * (4 - pull * 2) + 2; }
  const draw = (ang, alpha) => { g.save(); g.globalAlpha = alpha; g.translate(px0, py0); if (p.dir === 1) g.scale(-1, 1); g.rotate(rotFor(p, ang)); g.drawImage(ic, -3, -13, 16, 16); g.restore(); };
  const striking = !held && ((kind === 'over' && s > .42 && s < .68) || (kind === 'slash' && s > .25 && s < (cb === 2 ? .8 : .62)) || (kind === 'stab' && s > .2 && s < .55));
  if (striking && kind !== 'stab') for (let i = 3; i >= 1; i--) draw(ANG(s - i * .045), .1 * (4 - i));
  draw(a, 1);
  if (striking && kind === 'stab') { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(px0 + DIRS[p.dir][0] * 8, py0 + DIRS[p.dir][1] * 8 - 4); g.lineTo(px0 + DIRS[p.dir][0] * 17, py0 + DIRS[p.dir][1] * 17 - 4); g.stroke(); }
  if (striking && kind === 'slash') {
    g.save(); g.translate(px0, py0); if (p.dir === 1) g.scale(-1, 1);
    let a1 = rotFor(p, ANG(s)) - Math.PI / 2 + .55, a0 = rotFor(p, ANG(Math.max(.25, s - .22))) - Math.PI / 2 + .55; if (a0 > a1) [a0, a1] = [a1, a0];
    if (cb === 2) { g.strokeStyle = 'rgba(255,230,120,.3)'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 16, a0, a1); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 13, a0, a1); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 14, a0, a1); g.stroke(); g.restore();
  }
}
// ---------- Ağaç tacı saydamlığı (saklambaç) ----------
// kendi karakterin bir ağacın arkasındaysa (taç onu örtüyorsa) o ağaç yarı saydam çizilir: sen kendini görürsün,
// başka oyuncular ağacın arkasında saklı kalır. kutu: sprite'ın taç kısmı; ty: ağacın gövde satırı
const LEAFY = new Set(['pine', 'oak', 'sakura', 'blossom', 'bush']);
function behindLeaves(m, sx, sy, sw, sh, ty) {
  if (!me || me.map !== m.id || me.sleep || me.y >= ty + .9) return false;
  const px = me.x * T, top = me.y * T - 20, bot = me.y * T - 2;
  return px > sx + 3 && px < sx + sw - 3 && bot > sy + 2 && top < sy + sh - 8;
}
// ---------- Çizim hatası kurtarma ----------
// bir öğenin çizimi yarıda kalırsa: kamerayı geri kur, saydamlık/karışımı sıfırla, hatayı bir kez yaz.
// açık kalmış save() katmanları kare bitince ctxReset ile boşaltılır (kare sonunda meşru açık katman olmaz).
let ctxLeak = false; const entErrSeen = new Set();
function entErr(g, err, tr) {
  const msg = String(err && err.message || err);
  if (!entErrSeen.has(msg) && entErrSeen.size < 40) { entErrSeen.add(msg); console.error('[Yeşiltepe] çizim hatası:', err); }
  try { if (tr) g.setTransform(tr); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; } catch (e) { }
  ctxLeak = true;
}
function ctxReset() {
  if (!ctxLeak) return; ctxLeak = false;
  try { for (let i = 0; i < 16; i++) ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } catch (e) { }
}
// ---------- Efektler ----------
const FX = []; let camShake = 0;
function shake(m) { camShake = Math.max(camShake, m); }
function splash(x, y, n) { for (let i = 0; i < n; i++) particles.push({ x: x * T + (Math.random() - .5) * 6, y: y * T, vx: (Math.random() - .5) * 50, vy: -40 - Math.random() * 50, l: .45 + Math.random() * .25, c: i % 2 ? '#bfe4ff' : '#ffffff', s: 1 }); FX.push({ k: 'ring', x, y, t0: performance.now() }); }
function sparks(x, y, ore) { for (let i = 0; i < 8; i++) particles.push({ x: x * T + 8, y: y * T + 8, vx: (Math.random() - .5) * 120, vy: -60 - Math.random() * 60, l: .25 + Math.random() * .15, c: ore ? (i % 2 ? '#fff6a0' : '#ffb347') : (i % 2 ? '#ffffff' : '#d8d8d8'), s: 1 }); }
function pour(x, y) {
  const [dx, dy] = DIRS[me.dir], sx = me.x * T + dx * 8, sy = me.y * T - 10, tx = x * T + 8, ty = y * T + 10;
  for (let i = 0; i < 14; i++) { const t = .25 + Math.random() * .15; particles.push({ x: sx, y: sy, vx: (tx - sx) / t + (Math.random() - .5) * 10, vy: (ty - sy) / t - 80 * t, l: t, c: i % 3 ? '#7fc4ff' : '#d8f0ff', s: 1 }); }
  setTimeout(() => fx('water', x, y), 250);
}
function fishJump(x, y, item) { FX.push({ k: 'fish', x0: x * T, y0: y * T, item, t0: performance.now() }); }
const prevObjs = {}, prevMons = {}; let diffMap = null;
function diffWorld(m, objs) {
  const cur = {}; for (const [k, o] of Object.entries(objs)) cur[k] = o.k;
  const prev = diffMap === m.id ? prevObjs[m.id] : null, now = performance.now();
  if (prev) for (const [k, kind] of Object.entries(prev)) {
    const c = cur[k]; if (c === kind) continue; const [x, y] = KXY(k);
    if (kind === 'tree' && c === 'stump') {
      const TL2 = SEASPR ? SEASPR.trees : SPR.trees; FX.push({ k: 'treefall', x, y, spr: TL2[(x * 7 + y * 13) % TL2.length], dir: me.x < x + .5 ? 1 : -1, t0: now });
      sfx('treefall', 1, x + .5, y + .5);
    } else if (!c && (kind === 'rock' || kind === 'ore' || kind === 'pebble')) {
      for (let i = 0; i < 14; i++) particles.push({ x: x * T + 8, y: y * T + 9, vx: (Math.random() - .5) * 110, vy: -50 - Math.random() * 70, l: .5 + Math.random() * .3, c: ['#7d8486', '#9aa2a4', '#5e6466'][i % 3], s: 2 + (i % 2) });
      sfx('rockbreak', 1, x + .5, y + .5); shake(2.2);
    } else if (!c && (kind === 'stump' || kind === 'twig')) { for (let i = 0; i < 10; i++) particles.push({ x: x * T + 8, y: y * T + 10, vx: (Math.random() - .5) * 90, vy: -40 - Math.random() * 50, l: .5, c: i % 2 ? '#a0683a' : '#d6a46c', s: 2 }); }
  }
  if (prev) for (const [k, c] of Object.entries(cur)) if (c === 'stump' && !(k in prev)) { const [x, y] = KXY(k), TL2 = SEASPR ? SEASPR.trees : SPR.trees; FX.push({ k: 'treefall', x, y, spr: TL2[(x * 7 + y * 13) % TL2.length], dir: me.x < x + .5 ? 1 : -1, t0: now }); sfx('treefall', 1, x + .5, y + .5); }
  prevObjs[m.id] = cur;
  const ml = (W.mons && W.mons[m.id]) || [], ids = {}; for (const mo of ml) ids[mo.id] = mo;
  const pm = diffMap === m.id ? prevMons[m.id] : null;
  if (pm) for (const mo of ml) { const o = pm[mo.id]; if (o && mo.hit && mo.hit !== o.hit && mo.lh) { dmgNumber(mo.rx ?? mo.x, (mo.ry ?? mo.y) - 1.1, mo.lh, mo.lc, null); if (mo.lc) shake(1.5); } }
  if (pm) for (const [id, mo] of Object.entries(pm)) if (!ids[id]) {
    const col = mo.k === 'slime' ? '#3a2c50' : mo.k === 'bat' ? '#d8dce8' : mo.k === 'crab' ? '#cfe4f4' : mo.k === 'skel' ? '#7a6a8a' : mo.k === 'spirit' ? '#b06aff' : '#ffcf5a';
    for (let i = 0; i < 16; i++) particles.push({ x: (mo.rx ?? mo.x) * T, y: (mo.ry ?? mo.y) * T - 4, vx: (Math.random() - .5) * 100, vy: -30 - Math.random() * 70, l: .5 + Math.random() * .3, c: i % 3 ? col : '#ffffff', s: 2 });
    sfx('mdie', 1, mo.x, mo.y);
  }
  prevMons[m.id] = Object.fromEntries(ml.map(mo => [mo.id, { ...mo }]));
  diffMap = m.id;
}
function drawFX(g, now) {
  for (let i = FX.length - 1; i >= 0; i--) {
    const f = FX[i], t = (now - f.t0) / 1000;
    if (f.k === 'dmg') { if (t > .9) { FX.splice(i, 1); continue; } const yy = f.y * T - t * 22, sc = f.crit ? 1.4 - Math.min(.4, t) : 1; g.save(); g.globalAlpha = t > .6 ? 1 - (t - .6) / .3 : 1; g.font = `${Math.round(8 * sc)}px ${PFONT}`; g.textAlign = 'center'; g.lineWidth = 2; g.strokeStyle = '#000'; const tx = (f.crit ? '!' : '') + f.n; g.strokeText(tx, f.x * T, yy); g.fillStyle = f.col || (f.crit ? '#ffd23a' : '#ffffff'); g.fillText(tx, f.x * T, yy); g.restore(); continue; }
    if (f.k === 'ring') { if (t > .7) { FX.splice(i, 1); continue; } g.strokeStyle = `rgba(255,255,255,${.7 * (1 - t / .7)})`; g.lineWidth = .8; g.beginPath(); g.ellipse(f.x * T, f.y * T + 2, 2 + t * 12, 1 + t * 5, 0, 0, 7); g.stroke(); }
    else if (f.k === 'fish') {
      const d = .6; if (t > d) { FX.splice(i, 1); continue; } const q = t / d, ex = me.x * T, ey = me.y * T - 12;
      const x = f.x0 + (ex - f.x0) * q, y = f.y0 + (ey - f.y0) * q - Math.sin(q * Math.PI) * 26;
      g.save(); g.translate(x, y); g.rotate(q * 6); g.drawImage(ICON[f.item], -8, -8, 16, 16); g.restore();
    }
    else if (f.k === 'treefall') {
      const d = .75; if (t > d + .05) { FX.splice(i, 1); for (let k = 0; k < 18; k++) particles.push({ x: f.x * T + 8 + f.dir * 18, y: f.y * T + 6, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 40, l: .6, c: ['#3e8a36', '#58a84a', '#2e6b2a', '#a0683a'][k % 4], s: 2 }); shake(2.5); continue; }
      const q = Math.min(1, t / d), ang = f.dir * (Math.PI / 2) * q * q;
      g.save(); g.globalAlpha = q > .85 ? 1 - (q - .85) / .15 * .6 : 1; g.translate(f.x * T + 8, f.y * T + 15); g.rotate(ang); g.drawImage(f.spr, -16, -43); g.restore();
    }
  }
}

// ---------- Ana çizim ----------
function render(dt) {
  if (seasonOf(W.day) !== seasonDone) applySeason(seasonOf(W.day));
  const g = ctx, m = MAPS[me.map], now = performance.now();
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = m.indoor ? '#0e0a08' : '#2c5a28'; g.fillRect(0, 0, cv.width, cv.height);
  const vw = cv.width / Z, vh = cv.height / Z, mapW = m.w * T, mapH = m.h * T;
  let tx = me.x * T - vw / 2, ty = me.y * T - vh / 2;
  [tx, ty] = camClamp(m, tx, ty, vw, vh);
  if (camX === null || Math.abs(camX - tx) > 160 || Math.abs(camY - ty) > 160) { camX = tx; camY = ty; }
  const k = Math.min(1, dt * 10); camX += (tx - camX) * k; camY += (ty - camY) * k;
  let shx = 0, shy = 0; if (camShake > .05) { shx = (Math.random() - .5) * camShake; shy = (Math.random() - .5) * camShake; camShake *= Math.exp(-dt * 14); } else camShake = 0;
  // kamera, karakterin ekran pikseline göre hizalanır: karakter ekranda pürüzsüz kayar, zemin yine piksele oturur
  const pxW = me.x * T, pyW = me.y * T, freeX = Math.abs(tx - (pxW - vw / 2)) < .01, freeY = Math.abs(ty - (pyW - vh / 2)) < .01; // kenara dayanmışsa kamera sabit kalır
  const cx = freeX ? SNAP(pxW) - SNAP(pxW - camX - shx) : SNAP(camX + shx), cy = freeY ? SNAP(pyW) - SNAP(pyW - camY - shy) : SNAP(camY + shy);
  g.setTransform(Z, 0, 0, Z, -cx * Z, -cy * Z); g.imageSmoothingEnabled = false;
  drawNeighbors(g, m, cx, cy, vw, vh); blitVisible(g, m.base, 0, 0, cx, cy, vw, vh);
  const x0 = Math.floor(cx / T) - 3, y0 = Math.floor(cy / T) - 2, x1 = x0 + vw / T + 6, y1 = y0 + vh / T + 6;
  const vis = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  // su
  for (const [x, y] of m.water) {
    if (!vis(x, y)) continue;
    const ph = (now / 900 + x * .7 + y * 1.3) % 3;
    if (ph < 1) { g.fillStyle = `rgba(255,255,255,${.55 * (1 - Math.abs(ph - .5) * 2)})`; g.fillRect(x * T + ((x * 7 + y * 5) % 11) + 2, y * T + ((x * 3 + y * 7) % 10) + 3, 3, 1); }
  }
  for (const [x, y] of m.falls) {
    g.fillStyle = '#d8f0ff'; for (let i = 0; i < 4; i++) { const yy = (now / 25 + i * 9 + x * 5) % 20; g.fillRect(x * T + 2 + i * 4, y * T + yy - 4, 1, 5); }
    if (tget(m, x, y + 1) === TT.W && y === 2) { g.fillStyle = '#ffffffa0'; g.fillRect(x * T + Math.random() * 14, y * T + 14 + Math.random() * 4, 2, 2); }
  }
  const ents = [];
  // toprak + ürünler
  if (m.id === 'farm') for (const [key, s] of Object.entries(W.soil)) {
    const [x, y] = KXY(key); if (!vis(x, y)) continue;
    const X = x * T, Y = y * T, has = (dx, dy) => !!W.soil[K(x + dx, y + dy)];
    if (typeof soilSpr === 'function') g.drawImage(soilSpr(s.w, (has(0, -1) ? 1 : 0) | (has(0, 1) ? 2 : 0) | (has(-1, 0) ? 4 : 0) | (has(1, 0) ? 8 : 0)), X, Y);
    else { g.fillStyle = s.w ? '#6a4426' : '#a3703f'; g.fillRect(X, Y, T, T); }
    if (s.c && s.c.dead) { ents.push({ y: y + .7, f: () => { g.fillStyle = '#6e4a2a'; for (const [a, h] of [[4, 7], [7, 10], [10, 8], [12, 5]]) g.fillRect(X + a, Y + 14 - h, 1, h); g.fillStyle = '#8a6a3a'; g.fillRect(X + 3, Y + 6, 3, 1); g.fillRect(X + 8, Y + 4, 3, 1); } }); }
    else if (s.c) {
      const cd = CROPS[s.c.t], p = s.c.g / cd.days, st = cropReady(s.c) ? 4 : p === 0 ? 0 : p < .4 ? 1 : p < .75 ? 2 : 3;
      ents.push({ y: y + .7, f: () => { g.drawImage(SPR.crop[s.c.t][st], X, Y - 8, 16, 24); if (st === 4 && Math.floor(now / 350 + x + y) % 6 === 0) { g.fillStyle = '#fff'; g.fillRect(X + 12, Y - 6, 1, 3); g.fillRect(X + 11, Y - 5, 3, 1); } } });
    }
  }
  drawWindowView(g, m, now);
  // pencereden giren ışık
  if (m.indoor && !m.cave && W.time > 420 && W.time < 1110) {
    const a = .13 * Math.sin((W.time - 420) / 690 * Math.PI);
    g.fillStyle = shaftColor(a);
    for (const wx of m.wins) { const X = wx * T; g.beginPath(); g.moveTo(X + 1, 2 * T); g.lineTo(X + 2 * T - 1, 2 * T); g.lineTo(X + 2 * T + 12, 5 * T); g.lineTo(X + 12, 5 * T); g.closePath(); g.fill(); }
  }
  // halılar
  if (W.rugs && W.rugs[m.id]) for (const [k, r] of Object.entries(W.rugs[m.id])) { const [x, y] = KXY(k); g.drawImage(FSPR[r.k], x * T, y * T); }
  // sabit eşyalar (gece binaların pencereleri yanar)
  const wg = typeof winGlow === 'function' ? winGlow(m) : 0;
  for (const p of m.props) {
    if (p.plot && m.id === 'farm' && Object.values(PLOTS).some(q => q.sx === p.x && q.sy === p.y && (W.built && W.built[Object.keys(PLOTS).find(k => PLOTS[k] === q)] || (W.build && PLOTS[W.build.b] === q)))) continue;
    if (p.x + p.fw + 3 < x0 || p.x - 3 > x1 || p.y - p.fh - 4 > y1 || p.y + 4 < y0) continue;
    if (W.felled && W.felled[m.id] && W.felled[m.id][K(p.x, p.y)]) { m.solid[p.y * m.w + p.x] = 0; continue; }
    const s = propSprite(p); if (!s) continue;
    const [dx, dy] = propPos(p, s);
    const shd = m.indoor && p.solid && !m.cave, leafy = m.forest && p.solid && LEAFY.has(p.k);
    ents.push({ y: p.y + .95, f: () => {
      if (shd) { g.fillStyle = '#00000026'; g.fillRect(dx + 2, (p.y + 1) * T - 3, s.width - 4, 4); }
      if (p.k === 'nboard') { drawNBoard(g, s, dx, dy, now); return; }
      const see = leafy && behindLeaves(m, dx, dy, s.width, s.height, p.y);   // kendi karakterin arkadaysa taç yarı saydam
      if (see) g.globalAlpha = .45;
      g.drawImage(s, dx, dy); if (s.night && wg > 0) { g.globalAlpha = wg * (see ? .45 : 1); g.drawImage(s.night, dx, dy); }
      g.globalAlpha = 1;
    } });
  }
  // dinamik nesneler
  const objs = (W.objs && W.objs[m.id]) || {};
  diffWorld(m, objs);
  for (const [key, o] of Object.entries(objs)) {
    const [x, y] = KXY(key); if (!vis(x, y)) continue;
    const X = x * T, Y = y * T, sk = shakes[m.id + ':' + key], sh = sk && now - sk < 250 ? Math.sin((now - sk) / 20) * 1.5 : 0;
    if (o.k === 'tree') ents.push({ y: y + .9, f: () => { g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X + 8, Y + 15, 9, 3, 0, 0, 7); g.fill(); const TL2 = SEASPR ? SEASPR.trees : SPR.trees, ts = TL2[(x * 7 + y * 13) % TL2.length], see = behindLeaves(m, X - 8, Y - 28, ts.width, ts.height, y); if (see) g.globalAlpha = .45; g.drawImage(ts, X - 8 + Math.round(sh), Y - 28); g.globalAlpha = 1; if (o.mx && o.hp < o.mx) { g.fillStyle = '#e8c08a'; g.fillRect(X + 6, Y + 9, 4, 2 + (o.mx - o.hp)); g.fillStyle = '#6e4220'; g.fillRect(X + 6, Y + 9, 4, 1); } } });
    else if (o.k === 'grass') ents.push({ y: y + .4, f: () => g.drawImage((SEASPR ? SEASPR.grass : SPR.grass)[(x + y) % 2], X, Y) });
    else if (o.k.startsWith('f_')) {
      const sp = FSPR[o.k], F2 = FURN[o.k] || {};
      if (F2.wall) ents.push({ y: y + .1, f: () => g.drawImage(sp, X + ((T - sp.width) >> 1), Y + 2) });
      else ents.push({ y: y + .95, f: () => { g.drawImage(o.flip ? flipSpr(o.k, sp) : sp, X + (((o.fw || 1) * T - sp.width) >> 1), Y + T - sp.height); if (o.k === 'f_radio') emoteIcon(g, '🎵', X + 8 + Math.sin(now / 300) * 4, Y - 6 - (now / 40) % 8); if (editMode && me.map === m.id) { g.strokeStyle = '#ffe08a'; g.lineWidth = .7; g.strokeRect(X + .5, Y + .5, (o.fw || 1) * T - 1, T - 1); } } });
    }
    else if (o.k === 'mstall' || o.k === 'mshelf') ents.push({ y: y + .9, f: () => drawMarketObj(g, o, X, Y, now) });
    else if (o.k === 'clue') ents.push({ y: y + .2, f: () => drawClue(g, o, X, Y, now) });
    else if (o.k === 'ladder') ents.push({ y: y + .05, f: () => { g.drawImage(SPR.mladder, X, Y); if (Math.floor(now / 400) % 2) { g.fillStyle = '#ffe08a'; g.fillRect(X + 7, Y - 4, 2, 2); } } });
    else if (o.k === 'mchest') ents.push({ y: y + .8, f: () => { g.drawImage(SPR.mchest, X, Y + 2); if (Math.floor(now / 300) % 3 === 0) { g.fillStyle = '#fff'; g.fillRect(X + 12, Y, 1, 3); g.fillRect(X + 11, Y + 1, 3, 1); } } });
    else if (o.k === 'forage') { const ic = ICON[o.item]; ents.push({ y: y + .5, f: () => { g.fillStyle = '#0002'; g.beginPath(); g.ellipse(X + 8, Y + 14, 4, 1.3, 0, 0, 7); g.fill(); g.drawImage(ic, X + 2.5, Y + 3.5, 11, 11); } }); }
    else if (MACHINES[o.k]) ents.push({ y: y + .8, f: () => drawMachine(g, o, X, Y, now) });
    else if (o.k.startsWith('p_') && gardenEnt(ents, g, objs, o, x, y, X, Y, now)) { }
    else if (o.k.startsWith('p_')) { const ic = ICON['c_' + o.k.slice(2)]; ents.push({ y: y + .8, f: () => { if (o.k === 'p_fence') drawFence(g, objs, x, y, X, Y); else g.drawImage(ic, X, Y - (o.k === 'p_torch' || o.k === 'p_scarecrow' ? 4 : 0), 16, 16); } }); }
    else { const sp = o.k === 'ore' ? SPR.ore[o.o] : SPR[o.k]; ents.push({ y: y + .8, f: () => { g.drawImage(sp, X + Math.round(sh), Y); if (o.mx && o.hp < o.mx && (o.k === 'rock' || o.k === 'ore')) { const fr = 1 - o.hp / o.mx; g.strokeStyle = '#2a2a2a'; g.lineWidth = .8; g.beginPath(); g.moveTo(X + 8, Y + 5); g.lineTo(X + 6, Y + 9); g.lineTo(X + 9, Y + 12); if (fr > .4) { g.moveTo(X + 6, Y + 9); g.lineTo(X + 3, Y + 10); g.moveTo(X + 9, Y + 8); g.lineTo(X + 12, Y + 7); g.lineTo(X + 13, Y + 10); } if (fr > .7) { g.moveTo(X + 9, Y + 12); g.lineTo(X + 12, Y + 14); g.moveTo(X + 4, Y + 7); g.lineTo(X + 5, Y + 4); } g.stroke(); } } }); }
  }
  if (m.id === 'farm') for (const [k, p] of Object.entries(PLOTS)) {
    if (W.built && W.built[k]) { const s2 = k === 'silo' ? PSPR.silo : PSPR['bld_' + k]; const dx = p.x * T + (p.w * T - s2.width) / 2, dy = (p.y + 1) * T - s2.height; ents.push({ y: p.y + .95, f: () => g.drawImage(p.flip ? flipSpr('b_' + k, s2) : s2, dx, dy) }); }
    else if (W.build && W.build.b === k) ents.push({ y: p.y + .95, f: () => drawSite(g, p, W.build) });
  }
  for (const d of W.drops) if ((d.map || 'farm') === m.id) ents.push({ y: d.y, f: () => {
    const X = Math.round(d.x * T), Y = Math.round(d.y * T);
    g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X, Y + 2, 3.5, 1.3, 0, 0, 7); g.fill();
    g.drawImage(ICON[d.item], X - 5.5, Y - 10 + Math.round(Math.sin(now / 250 + d.id) * 1.5), 11, 11);
  } });
  {
    for (const a of W.animals) { if (animalMap(a) !== m.id) continue;
      const ax = a.rx ?? a.x, ay = a.ry ?? a.y, set = SPR[a.k + (a.dir === 2 ? 'R' : '')] || SPR.chicken, sw = set[0].width, sh = set[0].height;
      const fr = Math.floor(now / (sw > 18 ? 300 : 180) + a.id) % 2, pet = ANIMALS[a.k] && ANIMALS[a.k].home === 'pet';
      ents.push({ y: ay, f: () => {
        const X = Math.round(ax * T), Y = Math.round(ay * T);
        let hh = drawAnimal2(g, a, X, Y, now);
        if (!hh) { g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X, Y + 3, sw * .38, 2, 0, 0, 7); g.fill(); g.drawImage(set[fr], X - Math.round(sw / 2), Y - sh + 4); hh = sh; }
        if (a.h && a.h > Date.now()) g.drawImage(SPR.heart, X - 4, Y - hh - 6);
        else if (!a.fed && !pet) g.drawImage(SPR.think, X + 2, Y - hh - 5);
        if (Math.hypot(me.x - ax, me.y - ay) < 2.4 && SETTINGS.names !== false) { g.font = '6px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 2; g.strokeStyle = '#000a'; const nm = animalName(a); g.strokeText(nm, X, Y + 11); g.fillStyle = '#fff6d8'; g.fillText(nm, X, Y + 11); }
      } });
    }
  }
  // canavarlar
  for (const mo of (W.mons && W.mons[m.id]) || []) {
    const mx = mo.rx ?? mo.x, my = mo.ry ?? mo.y, set = mo.k === 'slime' ? SPR.slime[Math.min(2, mo.tier || 0)] : SPR[mo.k], fr = Math.floor(now / (mo.k === 'bat' ? 90 : 260) + mo.id) % set.length, sp = set[fr], fly = MONS[mo.k] && MONS[mo.k].fly;
    ents.push({ y: fly ? my + .5 : my, f: () => {
      let X = Math.round(mx * T), Y = Math.round(my * T) - (fly ? 8 + Math.sin(now / 200 + mo.id) * 2 : 0);
      const wind = mo.st === 'wind'; if (wind) { X += Math.round(Math.sin(now / 25) * 1); if (mo.k === 'slime') Y += 2; }
      g.fillStyle = '#0004'; g.beginPath(); g.ellipse(X, Math.round(my * T) + 3, sp.width * .35, 2, 0, 0, 7); g.fill();
      if (mo.hit && Date.now() - mo.hit < 150) g.globalAlpha = .4;
      if (mo.k === 'spirit') { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(X, Y - 8, 0, X, Y - 8, 18); gr.addColorStop(0, 'rgba(150,70,255,.4)'); gr.addColorStop(1, 'rgba(150,70,255,0)'); g.fillStyle = gr; g.fillRect(X - 18, Y - 26, 36, 36); g.restore(); }
      if (typeof drawMon === 'function') drawMon(g, mo, sp, X, Y, now); else g.drawImage(sp, X - (sp.width >> 1), Y - sp.height + 4); g.globalAlpha = 1;
      if (wind) { if (Math.floor(now / 70) % 2) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.drawImage(sp, X - (sp.width >> 1), Y - sp.height + 4); g.restore(); } g.font = `9px ${PFONT}`; g.textAlign = 'center'; g.lineWidth = 2; g.strokeStyle = '#000'; g.strokeText('!', X, Y - sp.height - 3); g.fillStyle = '#ff4a3a'; g.fillText('!', X, Y - sp.height - 3); }
      if (mo.hp < mo.max) { g.fillStyle = OUTC; g.fillRect(X - 7, Y - sp.height - 1, 14, 3); g.fillStyle = '#e74c3c'; g.fillRect(X - 6, Y - sp.height, Math.max(0, 12 * mo.hp / mo.max), 1); }
    } });
  }
  // oklar ve ateş topları
  for (const q of (W.proj && W.proj[m.id]) || []) {
    const el = q._t ? Math.min(.2, (performance.now() - q._t) / 1000) : 0, qx = q.x + q.vx * el, qy = q.y + q.vy * el;
    ents.push({ y: qy + .6, f: () => {
      const X = qx * T, Y = qy * T; g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X, Y + 9, 3, 1.2, 0, 0, 7); g.fill();
      if (q.k === 'tornado') { drawTornado(g, X, Y, now); return; }
      if (q.own === 'm' && typeof drawSoulOrb === 'function') { drawSoulOrb(g, q, X, Y, now); return; }
      if (q.k === 'fire') { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(X, Y, 0, X, Y, 10); gr.addColorStop(0, 'rgba(255,150,40,.6)'); gr.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = gr; g.fillRect(X - 10, Y - 10, 20, 20); g.restore(); g.drawImage(SPR.fireball, X - 5, Y - 5); if (Math.random() < .5) particles.push({ x: X, y: Y, vx: (Math.random() - .5) * 20, vy: -10, l: .3, c: '#ffb347', s: 1 }); }
      else if (q.k === 'rock') { g.fillStyle = OUTC; g.beginPath(); g.arc(X, Y, 3.6, 0, 7); g.fill(); g.fillStyle = '#8f979a'; g.beginPath(); g.arc(X, Y, 2.6, 0, 7); g.fill(); g.fillStyle = '#b8bec0'; g.fillRect(X - 1.5, Y - 1.5, 1.5, 1); }
      else { g.save(); g.translate(X, Y); g.rotate(Math.atan2(q.vy, q.vx)); g.drawImage(SPR.arrow, -6, -2.5); g.restore(); }
    } });
  }
  // köylüler
  const tagA = npcTagPlan(m), lateTags = [];
  if (W.npcs) for (const [id, s] of Object.entries(W.npcs)) {
    if (s.map !== m.id) continue;
    const d = NPCS[id], nx = s.rx ?? s.x, ny = s.ry ?? s.y;
    const bs = npcAsleep(id) && npcBedSpot(id);
    if (bs) { ents.push({ y: bs[1] / T + 2, f: () => { const sp = charSpr(d.look, 0, 0); g.drawImage(sp, 0, 0, 32, 23, bs[0] - 8, bs[1] + 1, 16, 11.5); g.font = '7px ' + PFONT; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('z Z', bs[0] + 7, bs[1] - 2 + Math.sin(now / 400) * 2); } }); continue; }
    ents.push({ y: ny, f: () => {
      const X = SNAP(nx * T), Y = SNAP(ny * T) + 3, frame = s.moving ? [0, 1, 0, 2][Math.floor(s.anim || 0) % 4] : 0;
      const fa = s.fx ? Math.min(1, (Date.now() - s.fx) / 450) : 1; g.globalAlpha = fa;
      if (s.vs && s.vs.ko && typeof npcKoDraw === 'function') { npcKoDraw(g, d, s, X, Y, now); g.globalAlpha = 1; return; }
      g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X, Y, 5, 2, 0, 0, 7); g.fill();
      g.drawImage(charSpr(d.look, s.dir, frame), X - 8, Y - 23 + (s.moving && frame ? -1 : 0), 16, 24);
      if (s.vs && typeof npcVsDraw === 'function') npcVsDraw(g, d, s, X, Y, now, frame);
      if (s.work) { g.save(); g.translate(X + 3, Y - 10); g.rotate(-1.3 + ((now / 350) % 1) * 2); g.drawImage(ICON.hammer, -3, -13, 16, 16); g.restore(); }
      if (tagA[id]) { const a = fa * tagA[id]; lateTags.push(() => { g.globalAlpha = a; nameTag(g, d.n, X, Y, '#ffe9a8'); g.globalAlpha = 1; }); }
      if (s.say && s.say.until > Date.now()) bubble(g, s.say.text, X, Y - 36);
      const w = W.wish && W.wish[id];
      if (npcAsleep(id)) { g.font = '7px ' + PFONT; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('z Z', X + 6, Y - 38 + Math.sin(now / 400) * 2); }
      g.globalAlpha = 1;
    } });
  }
  if (m.id === 'forest' || m.id === 'deepforest') critters(m, g, dt, ents, now);
  if (typeof paraEnts === 'function') paraEnts(m, g, ents, now);
  const plist = [me, ...Object.values(others)].filter(p => p.map === m.id);
  for (const p of plist) {
    if (p.sleep) continue;
    if (p === me && typeof SLIDE !== 'undefined' && SLIDE.noMe) continue;
    if (p === me) { const pm = pubMe(); me.tool = pm.tool; me.tlv = pm.tlv; me.cb = pm.cb; }
    const px = p === me ? p.x : p.rx, py = p === me ? p.y : p.ry;
    ents.push({ y: py, f: () => drawPlayer(g, p, px, py) });
  }
  if (!me.sleep && running && !fade.dir) {
    const f = front(), X = f.x * T, Y = f.y * T;
    const corners = [[X, Y, 4, 1], [X, Y, 1, 4], [X + 12, Y, 4, 1], [X + 15, Y, 1, 4], [X, Y + 15, 4, 1], [X, Y + 12, 1, 4], [X + 12, Y + 15, 4, 1], [X + 15, Y + 12, 1, 4]];
    g.fillStyle = OUTC; corners.forEach(([a, b, w, h]) => g.fillRect(a - .5, b - .5, w + 1, h + 1)); g.fillStyle = '#fff'; corners.forEach(q => g.fillRect(...q));
  }
  ents.sort((a, b) => a.y - b.y);
  // tek bir öğenin (ör. bozuk veriyle gelen bir oyuncu) hatası karenin geri kalanını durdurmasın
  const entTr = g.getTransform();
  for (const e of ents) { try { e.f(); } catch (err) { entErr(g, err, entTr); } }
  for (const f of lateTags) f(); // köylü isimleri ağaç/binaların arkasında kalmasın
  drawWalkMark(g, now); drawEditOverlay(g, m, now); drawFestDeco(g, m, now); drawPlacement(g, m, now); drawShore(g, m, now); drawRanch(g, m, now);
  if (m.id === 'farm' && W.build && W.build.b === 'house') {
    const X0 = 24 * T - 6, X1 = 32 * T + 6, Y0 = 4 * T - 20, Y1 = 10 * T, u = HOUSE_UPG[W.build.lvl];
    g.fillStyle = OUTC; for (let x = X0; x <= X1; x += 22) g.fillRect(x - 1, Y0, 4, Y1 - Y0);
    g.fillStyle = '#c48a52'; for (let x = X0; x <= X1; x += 22) g.fillRect(x, Y0, 2, Y1 - Y0);
    for (let y = Y0 + 10; y < Y1; y += 24) { g.fillStyle = OUTC; g.fillRect(X0 - 1, y - 1, X1 - X0 + 4, 5); g.fillStyle = '#d6a46c'; g.fillRect(X0, y, X1 - X0 + 2, 3); }
    g.drawImage(signSpr(`Tadilat: ${W.build.left} gün`), 32 * T + 4, 9 * T - 10);
  }
  // duman, fıskiye
  // baca dumanı: bacanın ağzından çıkar, büyüyerek yükselir, rüzgârla sağa kıvrılır; gölge + gövde + parlaklık tek bulut gibi çizilir
  for (let k = 0; k < m.smoke.length; k++) {
    const [sx, sy] = m.smoke[k], ph = k * 1.37, pf = [];
    for (let i = 0; i < 6; i++) {
      const t2 = (now / 1000 + ph + i * .7) % 4.2, f = t2 / 4.2;
      pf.push([sx + 5 + Math.sin(t2 * 1.6 + i + ph) * 1.4 + f * f * 14, sy - t2 * 8, 2 + f * 5, (f < .1 ? f / .1 : 1 - (f - .1) / .9) * .6]);
    }
    for (const [x, y, r, a] of pf) { g.fillStyle = `rgba(96,94,104,${a * .45})`; g.beginPath(); g.arc(x + .8, y + 1, r, 0, 7); g.fill(); }
    for (const [x, y, r, a] of pf) { g.fillStyle = `rgba(222,220,226,${a})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    for (const [x, y, r, a] of pf) { g.fillStyle = `rgba(255,255,255,${a * .6})`; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .45, 0, 7); g.fill(); }
  }
  if (m.id === 'town') { const fx0 = 29 * T + 24, fy0 = 18 * T - 20; g.fillStyle = '#d8f0ff'; for (let i = 0; i < 8; i++) { const t2 = (now / 600 + i / 8) % 1, ang = i / 8 * 6.28; g.fillRect(fx0 + Math.cos(ang) * t2 * 10, fy0 + 4 - Math.sin(t2 * 3.14) * 8 + t2 * 10, 1, 2); } }
  // uyuyan oyuncular
  if (m.house && m.zz && plist.some(p => p.sleep)) { g.font = '8px ' + PFONT; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('Z z', m.zz[0] * T + 8, m.zz[1] * T - 2 + Math.sin(now / 300) * 2); }
  for (let i = particles.length - 1; i >= 0; i--) {
    const q = particles[i]; q.l -= dt; if (q.l <= 0) { particles.splice(i, 1); continue; }
    q.vy += 160 * dt; q.x += q.vx * dt; q.y += q.vy * dt; g.fillStyle = q.c; g.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s);
  }
  for (const p of plist) {
    const fb = p === me ? (fish ? [fish.x, fish.y, fish.st] : null) : p.fb; if (!fb) continue;
    const X = Math.round((p === me ? p.x : p.rx) * T), Y = Math.round((p === me ? p.y : p.ry) * T) + 3, [tx0, ty0] = rodTip(p, X, Y);
    let bx = fb[0] * T + 8, by = fb[1] * T + 8;
    if (fb[2] === 'cast' && p === me) { const q = Math.min(1, (now - fish.t0) / 450); bx = tx0 + (bx - tx0) * q; by = ty0 + (by - ty0) * q - Math.sin(q * Math.PI) * 22; }
    else by += fb[2] === 'bite' ? 2 + Math.sin(now / 35) * 2 : Math.sin(now / 400);
    g.strokeStyle = '#ffffffb0'; g.lineWidth = .6; g.beginPath(); g.moveTo(tx0, ty0); g.quadraticCurveTo((tx0 + bx) / 2, Math.min(ty0, by) - 6, bx, by); g.stroke();
    if (fb[2] !== 'cast' && Math.floor(now / 700) % 2 === 0) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(bx, by + 2, 5, 2, 0, 0, 7); g.stroke(); }
    g.fillStyle = OUTC; g.fillRect(bx - 2, by - 2, 5, 5); g.fillStyle = '#e74c3c'; g.fillRect(bx - 1, by - 1, 3, 2); g.fillStyle = '#fff'; g.fillRect(bx - 1, by + 1, 3, 1);
    if (fb[2] === 'bite') g.drawImage(SPR.bang, X - 4, Y - 43);
  }
  drawFX(g, now);
  // ışık
  const t = W.time;
  g.setTransform(1, 0, 0, 1, 0, 0);
  let eve = 0, dark = 0;
  if (m.cave) dark = m.dark;
  else if (m.indoor) dark = t > 1200 ? .18 : 0;
  else { if (t > 1020 && t < 1200) eve = Math.sin((t - 1020) / 180 * Math.PI) * .16; if (t > 1110) dark = Math.min(.62, (t - 1110) / 240 * .62); }
  if (eve > 0) { g.fillStyle = `rgba(255,120,40,${eve})`; g.fillRect(0, 0, cv.width, cv.height); }
  if (dark > 0) {
    const lw = Math.ceil(cv.width / LQ), lh = Math.ceil(cv.height / LQ);
    if (lightCv.width !== lw || lightCv.height !== lh) { lightCv.width = lw; lightCv.height = lh; }
    const lg = lightCv.getContext('2d');
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, lw, lh);
    lg.fillStyle = m.cave ? `rgba(8,6,4,${dark})` : `rgba(12,18,60,${dark})`; lg.fillRect(0, 0, lw, lh); lg.setTransform(1 / LQ, 0, 0, 1 / LQ, 0, 0);
    lg.globalCompositeOperation = 'destination-out';
    const lights = [...m.lights];
    for (const [key, o] of Object.entries(objs)) if (o.k === 'p_torch' || o.k === 'f_lamp' || (FURN[o.k] && FURN[o.k].light) || gardenLight(o.k)) { const [x, y] = KXY(key); lights.push([x * T + 8, y * T, 50]); }
    for (const p of plist) if (!p.sleep && !(p !== me && p.iv)) lights.push([(p === me ? p.x : p.rx) * T, (p === me ? p.y : p.ry) * T - 8, (m.cave ? 44 : 22) * (p === me && gearStats().glow ? 1.8 : 1)]);
    for (const q of (W.proj && W.proj[m.id]) || []) if (q.k === 'fire') lights.push([q.x * T, q.y * T, 26]);
    for (const [wx, wy, r] of lights) {
      const sx = (wx - cx) * Z, sy = (wy - cy) * Z, rr = r * Z * (1 + Math.sin(now / 300 + wx) * .03);
      if (sx < -rr || sy < -rr || sx > cv.width + rr || sy > cv.height + rr) continue;
      lg.drawImage(LSTAMP.cut, sx - rr, sy - rr, rr * 2, rr * 2);
    }
    g.imageSmoothingEnabled = true; g.drawImage(lightCv, 0, 0, lw * LQ, lh * LQ); g.imageSmoothingEnabled = false;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = dark * .5;
    for (const [wx, wy, r] of m.lights) {
      const sx = (wx - cx) * Z, sy = (wy - cy) * Z, rr = r * .5 * Z;
      if (sx < -rr || sy < -rr || sx > cv.width + rr || sy > cv.height + rr) continue;
      g.drawImage(LSTAMP.warm, sx - rr, sy - rr, rr * 2, rr * 2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // hava durumu
  if (!m.indoor && W.weather && W.weather !== 'sun' && SETTINGS.weather) drawWeather(g, dt, W.weather, now);
  // açık havada bölge geçişi: kayarak
  if (typeof slideDraw === 'function') slideDraw(g);
  // geçiş kararması
  if (fade.dir) {
    fade.a += fade.dir * dt * 5;
    if (fade.dir === 1 && fade.a >= 1) { fade.a = 1; const cb = fade.cb; fade.cb = null; fade.dir = -1; cb && cb(); }
    else if (fade.dir === -1 && fade.a <= 0) { fade.a = 0; fade.dir = 0; }
  }
  if (fade.a > 0) { g.fillStyle = `rgba(0,0,0,${fade.a})`; g.fillRect(0, 0, cv.width, cv.height); }
}
