// ---------- Dünya haritası: güney şeridi ve Göl ----------
// worldmap.webp yalnız çiftlik / kasaba / orman bölgelerini kapsıyor. Eskiden altına küçük göl haritası ve tekrarlanan
// bir orman dokusu yapıştırılıyordu; sınırları belli olduğu için sonradan eklenmiş gibi duruyordu. Bu bölüm artık resmin
// kendi üslubunda üretiliyor: resmin çim renkleri, resimden kesilen ağaç çizimleri, gerçek göl haritasına göre boyanmış
// su / kum / yol / iskele / kulübe, resimdeki yollardan göle uzanan patikalar ve resmin alt kenarını örten orman şeridi.
const WMS = { cv: null, h: 0, spr: null };
// resimde çimin üstünde tek başına duran ağaçlar: [x, y, w, h, tür] (worldmap.webp koordinatı)
const WMS_TREES = [[362, 410, 54, 76, 'oak'], [346, 465, 38, 49, 'small'], [238, 452, 52, 76, 'pine'], [368, 500, 46, 50, 'oak'], [246, 527, 54, 78, 'big']];
// her çizimin koyu (çam yeşili) ve açık (sarımsı) tonu da üretilir; orman tek düze görünmesin
const WMS_TONES = [null, [.74, .88, 1.06, 4], [1.1, 1.05, .84, 6]];
function wmsH(x, y, s) { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
function wmsN(x, y, sc, s) {
  const fx = x / sc, fy = y / sc, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, u = tx * tx * (3 - 2 * tx), v = ty * ty * (3 - 2 * ty);
  const a = wmsH(ix, iy, s), b = wmsH(ix + 1, iy, s), c = wmsH(ix, iy + 1, s), d = wmsH(ix + 1, iy + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// ağaç çizimlerini resimden kes: kenardan başlayan çim taşkın dolgusuyla arka plan atılır, en büyük parça (ağacın kendisi) kalır
function wmsSprites() {
  if (WMS.spr) return WMS.spr; const out = [];
  for (const [sx, sy, w, h, kind] of WMS_TREES) {
    const c = cnv(w, h), g = c.getContext('2d'); g.drawImage(WM_IMG, sx, sy, w, h, 0, 0, w, h);
    const id = g.getImageData(0, 0, w, h), d = id.data, N = w * h, bg = new Uint8Array(N), st = [];
    const grass = p => { const r = d[p * 4], gg = d[p * 4 + 1], b = d[p * 4 + 2]; return gg >= 140 && gg > r + 25 && gg > b + 60; };
    const seed = p => { if (!bg[p] && grass(p)) { bg[p] = 1; st.push(p); } };
    for (let x = 0; x < w; x++) { seed(x); seed(N - w + x); } for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
    while (st.length) { const p = st.pop(), x = p % w; if (x > 0) seed(p - 1); if (x < w - 1) seed(p + 1); if (p >= w) seed(p - w); if (p < N - w) seed(p + w); }
    const lab = new Int32Array(N).fill(-1); let best = -1, bestN = 0, L = 0;
    // köşelerden giren komşu ağaç / kaya kırıntıları: yalnız dikdörtgene oturan elipsin içi sayılır
    for (let p = 0; p < N; p++) { const ex = (p % w + .5 - w / 2) / (w / 2), ey = ((p / w | 0) + .5 - h / 2) / (h / 2); if (ex * ex + ey * ey > 1) bg[p] = 1; }
    for (let p = 0; p < N; p++) {
      if (bg[p] || lab[p] >= 0) continue; let n = 0; lab[p] = L; st.push(p);
      while (st.length) { const q = st.pop(), x = q % w; n++; const nb = [x > 0 ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w]; for (const r of nb) if (r >= 0 && r < N && !bg[r] && lab[r] < 0) { lab[r] = L; st.push(r); } }
      if (n > bestN) { bestN = n; best = L; } L++;
    }
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let p = 0; p < N; p++) {
      if (lab[p] !== best) { d[p * 4 + 3] = 0; continue; } const x = p % w, y = p / w | 0;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    for (let p = 0; p < N; p++) if (lab[p] === best) { const x = p % w; let e = 0; for (const r of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (r < 0 || r >= N || lab[r] !== best) e++; if (e >= 2) d[p * 4 + 3] = 170; }
    g.putImageData(id, 0, 0);
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
    for (const [ti, tone] of WMS_TONES.entries()) {
      const c2 = cnv(cw, ch), g2 = c2.getContext('2d'); g2.drawImage(c, x0, y0, cw, ch, 0, 0, cw, ch);
      if (tone) { const t = g2.getImageData(0, 0, cw, ch), q = t.data; for (let i = 0; i < q.length; i += 4) { q[i] = Math.min(255, q[i] * tone[0] + tone[3]); q[i + 1] = Math.min(255, q[i + 1] * tone[1] + tone[3]); q[i + 2] = Math.min(255, q[i + 2] * tone[2] + tone[3]); } g2.putImageData(t, 0, 0); }
      out.push({ c: c2, w: cw, h: ch, k: kind, t: ti });
    }
  }
  return WMS.spr = out;
}
// kalın çizgiyi kademeli gri tonlarla çiz: eşiklerle iç / kenar / gölge bantları elde edilir ('lighten' = en büyüğü kalır)
function wmsStroke(g, pts, w) {
  g.save(); g.globalCompositeOperation = 'lighten'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [ww, col] of [[w + 10, '#696969'], [w + 5, '#878787'], [w, '#ffffff']]) {
    g.strokeStyle = col; g.lineWidth = ww; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (const s of pts.slice(1)) { if (s.length === 6) g.bezierCurveTo(...s); else if (s.length === 4) g.quadraticCurveTo(...s); else g.lineTo(s[0], s[1]); }
    g.stroke();
  }
  g.restore();
}
function wmsCabin(g, x, y, w, h) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  g.fillStyle = 'rgba(20,40,10,.28)'; g.beginPath(); g.ellipse(x + w / 2 + 4, y + h + 1, w / 2 + 3, 5, 0, 0, 7); g.fill();
  const wy = y + 19, wh = h - 19;
  g.fillStyle = '#3a1e0c'; g.fillRect(x + 3, wy - 1, w - 6, wh + 2);
  g.fillStyle = '#a86b38'; g.fillRect(x + 4, wy, w - 8, wh);
  g.fillStyle = '#8a5428'; for (let px = x + 8; px < x + w - 5; px += 5) g.fillRect(px, wy, 1, wh);
  g.fillStyle = '#c58450'; g.fillRect(x + 4, wy, w - 8, 1);
  for (const wx of [x + 9, x + w - 19]) { g.fillStyle = '#3a1e0c'; g.fillRect(wx, wy + 5, 10, 9); g.fillStyle = '#9fd6f0'; g.fillRect(wx + 1, wy + 6, 8, 7); g.fillStyle = '#e8f8ff'; g.fillRect(wx + 2, wy + 7, 3, 2); g.fillStyle = '#3a1e0c'; g.fillRect(wx + 5, wy + 6, 1, 7); }
  const dx = x + Math.round(w / 2) - 5; g.fillStyle = '#3a1e0c'; g.fillRect(dx - 1, y + h - 14, 12, 14); g.fillStyle = '#6a3c1c'; g.fillRect(dx, y + h - 13, 10, 13); g.fillStyle = '#ffd87a'; g.fillRect(dx + 7, y + h - 7, 2, 2);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 4, wy, w - 8, 3);
  // çatı
  g.fillStyle = '#8a8a8a'; g.fillRect(x + w - 19, y - 5, 7, 10); g.fillStyle = '#5a5a5a'; g.fillRect(x + w - 20, y - 6, 9, 3);
  g.beginPath(); g.moveTo(x, wy + 2); g.lineTo(x + w, wy + 2); g.lineTo(x + w - 9, y + 1); g.lineTo(x + 9, y + 1); g.closePath();
  g.fillStyle = '#2a1608'; g.fill(); g.save(); g.clip();
  g.fillStyle = '#7a4c28'; g.fillRect(x + 1, y + 2, w - 2, wy - y);
  for (let ry = y + 2, r = 0; ry < wy + 2; ry += 4, r++) { g.fillStyle = '#5e3a1e'; g.fillRect(x, ry + 3, w, 1); g.fillStyle = '#95603a'; g.fillRect(x, ry, w, 1); for (let rx = x + (r % 2) * 4; rx < x + w; rx += 8) { g.fillStyle = '#5e3a1e'; g.fillRect(rx, ry, 1, 3); } }
  g.restore();
  g.strokeStyle = '#2a1608'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, wy + 2); g.lineTo(x + w, wy + 2); g.lineTo(x + w - 9, y + 1); g.lineTo(x + 9, y + 1); g.closePath(); g.stroke();
  g.fillStyle = '#b07a48'; g.fillRect(x + 10, y + 1, w - 20, 2);
}
// parça parça çalışan üretici: boşta hazırlanırken oyunu dondurmaz (wmSouth gerekirse kalanını bir kerede bitirir)
function* wmsBuild(H) {
  const IW = 1433, IH = 1098, SX = 12.02, SY = 10, OX = 27, OY = 645, c = cnv(IW, H), g = c.getContext('2d');
  const m = MAPS.lake, LX = OX + WORLD.lake[0] * SX, LY = OY + WORLD.lake[1] * SY, LW = m.w * SX, LH = m.h * SY;
  const Y0 = 1056, BH = H - Y0, FADE0 = 1084, spr = wmsSprites();
  yield;
  // --- yol ve dere maskeleri ---
  // maskeler okunmak için: CPU tarafında tutulur (getImageData hızlı olsun)
  const rcv = () => { const k = document.createElement('canvas'); k.width = IW; k.height = BH; return k.getContext('2d', { willReadFrequently: true }); };
  const mg = rcv(); mg.fillStyle = '#000'; mg.fillRect(0, 0, IW, BH);
  const tc = cnv(m.w, m.h), tg = tc.getContext('2d'), tid = tg.createImageData(m.w, m.h);
  for (let y = 4; y < m.h; y++) for (let x = 0; x < m.w; x++) if (tget(m, x, y) === TT.D) { const i = (y * m.w + x) * 4; tid.data[i] = tid.data[i + 1] = tid.data[i + 2] = 255; tid.data[i + 3] = 255; }
  tg.putImageData(tid, 0, 0); mg.imageSmoothingEnabled = true; mg.save(); mg.globalCompositeOperation = 'lighten'; mg.drawImage(tc, LX, LY - Y0, LW, LH); mg.restore();
  const pcx = LX + 14 * SX, tcx = LX + 45 * SX, ty = LY + 6 * SY - Y0;   // göl yollarının orta çizgileri
  wmsStroke(mg, [[353.5, 1062 - Y0], [353.5, 1094 - Y0, pcx, 1086 - Y0, pcx, LY + 5 * SY - Y0]], 23);                       // çiftlik yolu → göl
  wmsStroke(mg, [[1039.5, 1058 - Y0], [1039.5, 1086 - Y0], [1039.5, ty, 1006, ty], [928, ty - 14, 836, ty + 12, tcx + 6, ty]], 22); // kasaba yolu → göl
  yield;
  const rg = rcv(); rg.fillStyle = '#000'; rg.fillRect(0, 0, IW, BH);
  wmsStroke(rg, [[112, 1070 - Y0], [124, 1150 - Y0, 96, 1200 - Y0, 104, 1262 - Y0], [112, 1324 - Y0, 128, 1380 - Y0, 108, H + 20 - Y0]], 24);
  const md = mg.getImageData(0, 0, IW, BH).data, rd = rg.getImageData(0, 0, IW, BH).data;
  yield;
  // --- zemin: çim, dere, kum, su, yol (piksel piksel) ---
  const img = g.createImageData(IW, BH), d = img.data;
  const put = (i, r, gg, b, a) => { d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = a; };
  for (let y = Y0; y < H; y++) { if ((y & 7) === 0) yield; for (let x = 0; x < IW; x++) {
    const i = ((y - Y0) * IW + x) * 4, h1 = wmsH(x, y, 3), fade = y >= IH ? 255 : y < FADE0 ? 0 : Math.round((y - FADE0) / (IH - FADE0) * 255);
    // gürültü yalnız kenar bandında gerekir (en düşük eşik 92; 70 altı hiçbir bandı geçemez)
    const pm = md[i] > 70 ? md[i] + (wmsN(x, y, 4, 5) - .5) * 40 : md[i], rm = rd[i] > 70 ? rd[i] + (wmsN(x, y, 5, 6) - .5) * 40 : rd[i];
    const tx = (x - LX) / SX, ty2 = (y - LY) / SY, inL = tx >= 2 && tx < m.w - 2 && ty2 >= 2 && ty2 < m.h - 2;
    let e = 9; if (inL) { const ex = (tx - 31) / 17, ey = (ty2 - 22) / 8.5; e = ex * ex + ey * ey + (wmsN(x, y, 10, 7) - .5) * .07; }
    if (e < 1) {   // göl
      const sp = wmsH(Math.floor(x / 3), y, 8) > .991;
      if (e > .965) put(i, 176, 224, 252, fade); else if (sp) put(i, 206, 236, 255, fade);
      else if (e > .85) put(i, 58, 148, 238, fade); else if (e > .5 || wmsN(x, y, 16, 9) > .62) put(i, 40, 128, 228, fade); else put(i, 30, 112, 214, fade);
      continue;
    }
    if (pm > 150) {   // yol
      const v = wmsH(x, y, 6), a = y >= FADE0 - 26 ? 255 : 0;
      if (v < .12) put(i, 196, 140, 80, a); else if (v > .9) put(i, 230, 186, 122, a); else if (wmsN(x, y, 7, 11) > .6) put(i, 222, 170, 104, a); else put(i, 214, 162, 98, a);
      continue;
    }
    if (pm > 118) { put(i, 172, 118, 66, y >= FADE0 - 26 ? 255 : 0); continue; }
    if (rm > 150) {   // dere
      const sp = wmsH(Math.floor(x / 3), y, 12) > .985, v = wmsN(x, y, 9, 13);
      if (sp) put(i, 206, 236, 255, fade); else if (rm < 175) put(i, 72, 168, 248, fade); else if (v > .6) put(i, 56, 152, 248, fade); else put(i, 40, 136, 232, fade);
      continue;
    }
    if (rm > 118) { put(i, 64, 120, 46, fade); continue; }
    if (e < 1.32) {   // kum
      if (e < 1.035) put(i, 202, 172, 110, fade); else if (e > 1.28) put(i, 192, 164, 100, fade);
      else if (h1 < .1) put(i, 210, 178, 112, fade); else if (h1 > .92) put(i, 242, 218, 160, fade); else put(i, 228, 198, 132, fade);
      continue;
    }
    // çim (resmin kendi renkleri)
    let r, gg, b; const v = wmsN(x, y, 38, 1) * .45 + wmsN(x, y, 9, 2) * .35 + h1 * .2;
    if (v < .36) [r, gg, b] = [86, 160, 32]; else if (v < .5) [r, gg, b] = [98, 174, 40]; else if (v < .64) [r, gg, b] = [104, 184, 42]; else if (v < .78) [r, gg, b] = [116, 194, 50]; else [r, gg, b] = [124, 202, 56];
    const h2 = wmsH(x, y, 4); if (h2 > .993) [r, gg, b] = [156, 216, 92]; else if (h2 < .006) [r, gg, b] = [70, 140, 26];
    const fl = wmsH(x >> 1, y >> 1, 30); if (fl > .9975) { const fc = wmsH(x >> 1, y >> 1, 31); [r, gg, b] = fc < .4 ? [244, 244, 232] : fc < .75 ? [240, 160, 204] : [250, 222, 92]; }
    if (pm > 92 || rm > 92 || (e < 1.4 && e >= 1.32)) { r = r * .82 | 0; gg = gg * .86 | 0; b = b * .8 | 0; }
    put(i, r, gg, b, (pm > 92 && y >= FADE0 - 26) ? 255 : fade);
  } }
  // resim önce, üstüne zemin (alt kenarda resim yumuşakça çime dönüşür; yollar resmin yoluna bağlanır)
  yield;
  g.drawImage(wmClean(), 0, 0, IW, IH);
  const L = cnv(IW, BH); L.getContext('2d').putImageData(img, 0, 0); g.drawImage(L, 0, Y0);
  const onPath = (x, y) => { if (x < 0 || x >= IW || y < Y0 || y >= H) return false; const i = (((y | 0) - Y0) * IW + (x | 0)) * 4; return md[i] > 60 || rd[i] > 60; };
  // --- düz nesneler: iskele, kayıklar, kayalar ---
  const tile = (x, y) => [LX + x * SX, LY + y * SY];
  { const [px, py] = tile(30, 10), pw = 2 * SX, ph = 10 * SY;
    g.fillStyle = 'rgba(10,50,110,.35)'; g.fillRect(px + 3, py + 6, pw, ph);
    g.fillStyle = '#4a2c14'; g.fillRect(px - 1, py, pw + 2, ph + 1);
    for (let yy = py; yy < py + ph; yy += 4) { g.fillStyle = '#a8743e'; g.fillRect(px, yy, pw, 3); g.fillStyle = '#c08a50'; g.fillRect(px, yy, pw, 1); }
    g.fillStyle = '#3a2210'; for (const yy of [py + 30, py + 62, py + ph - 3]) { g.fillRect(px - 3, yy, 3, 4); g.fillRect(px + pw, yy, 3, 4); } }
  for (const p of m.props) {
    if (p.k === 'boat') { const [bx, by] = tile(p.x + 1, p.y + .5); g.fillStyle = 'rgba(10,50,110,.35)'; g.beginPath(); g.ellipse(bx + 2, by + 3, 16, 6, 0, 0, 7); g.fill(); g.fillStyle = '#3a2210'; g.beginPath(); g.ellipse(bx, by, 16, 6.5, 0, 0, 7); g.fill(); g.fillStyle = '#9a6234'; g.beginPath(); g.ellipse(bx, by - .5, 14.5, 5, 0, 0, 7); g.fill(); g.fillStyle = '#6a3e1c'; g.beginPath(); g.ellipse(bx, by + .5, 11, 3, 0, 0, 7); g.fill(); g.fillStyle = '#c08a50'; g.fillRect(bx - 2, by - 3, 4, 7); }
    else if (p.k === 'rockd') { const [rx, ry] = tile(p.x + .5, p.y + .6); g.fillStyle = '#3a3a3a'; g.fillRect(rx - 4, ry - 3, 8, 6); g.fillStyle = '#9a9a92'; g.fillRect(rx - 3, ry - 2, 6, 4); g.fillStyle = '#c8c8c0'; g.fillRect(rx - 2, ry - 2, 3, 1); }
  }
  // --- ağaçlar ve dikey nesneler: alttan üste sıralı ---
  const ents = [], kinds = k => spr.filter(s => s.k === k), pines = kinds('pine'), oaks = kinds('oak'), smalls = kinds('small'), bigs = kinds('big');
  const blockers = m.props.filter(p => p.k === 'bld').map(p => { const [bx, by] = tile(p.x, p.y - p.fh + 1); return [bx - 4, by - 8, bx + p.fw * SX + 4, by + p.fh * SY + 2]; });
  // taç yol, dere ya da kulübe üstüne düşmesin: haritada yollar okunur kalsın (oyunda da bu ağaçlar yolun kenarında)
  const fits = (x, y, s, sc) => {
    const w = s.w * sc, h = s.h * sc;
    for (const fx of [-.32, 0, .32]) for (const fy of [0, .25, .5, .75, .95]) {
      const px = x + fx * w, py = y - fy * h; if (onPath(px, py)) return false;
      for (const [a, b, c2, d2] of blockers) if (px > a && px < c2 && py > b && py < d2) return false;
    }
    return true;
  };
  const tree = (x, y, s, sc, flip) => { if (!fits(x, y, s, sc)) return; ents.push({ y, f: () => { const w = s.w * sc, h = s.h * sc; g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1); g.drawImage(s.c, -w / 2, -h, w, h); g.restore(); } }); };
  // gölün kendi ağaçları (gerçek konumlarında); üstteki iki sıra resimde zaten çizili
  for (const p of m.props) {
    if (p.y < 3 || !(p.k === 'pine' || p.k === 'oak' || p.k === 'sakura' || p.k === 'bush')) continue;
    const [bx, by] = tile(p.x + .5 + (p.jx || 0) / 24, p.y + 1 + (p.jy || 0) / 24), v = (p.v || 0) + p.x * 7 + p.y * 3;
    const pool = p.k === 'pine' ? pines : p.k === 'bush' || v % 3 === 0 ? smalls : oaks;
    tree(bx, by, pool[v % pool.length], p.k === 'bush' ? .5 : .72 + (v % 5) * .03, v % 2);
  }
  yield;
  // göl dışındaki orman (resmin alt kenarını da örter); arada yer yer küçük açıklıklar
  { const RR = mulberry(4242);
    for (let gy = 1102, row = 0; gy < H + 70; gy += 21, row++) for (let gx = -20 + (row % 2) * 15; gx < IW + 30; gx += 29) {
      const x = gx + (RR() - .5) * 18, y = gy + (RR() - .5) * 12, pick = RR(), sc = .84 + RR() * .24, flip = RR() < .5, alt = RR();
      if (x > LX + 2 * SX - 10 && x < LX + LW - 2 * SX + 10 && y > LY + 3 * SY && y < LY + LH - 2 * SY + 14) continue;
      if (RR() < .05 || (y > 1130 && wmsN(x, y, 120, 21) > .7)) continue;
      const pool = pick < .3 ? pines : pick < .62 ? oaks : pick < .84 ? bigs : smalls;
      tree(x, y, pool[(alt * pool.length) | 0], sc, flip);
    } }
  yield;
  for (const p of m.props) if (p.k === 'bld') { const [bx, by] = tile(p.x, p.y - p.fh + 1); ents.push({ y: by + p.fh * SY, f: () => wmsCabin(g, bx, by, p.fw * SX, p.fh * SY) }); }
    else if (p.k === 'lamp') { const [lx, ly] = tile(p.x + .5, p.y + 1); ents.push({ y: ly, f: () => { g.fillStyle = '#2a1a0a'; g.fillRect(lx - 1, ly - 13, 3, 13); g.fillRect(lx - 3, ly - 17, 7, 5); g.fillStyle = '#ffe680'; g.fillRect(lx - 2, ly - 16, 5, 3); } }); }
    else if (p.k === 'barrel') { const [bx, by] = tile(p.x + .5, p.y + 1); ents.push({ y: by, f: () => { g.fillStyle = '#3a2210'; g.fillRect(bx - 4, by - 10, 9, 10); g.fillStyle = '#9a6234'; g.fillRect(bx - 3, by - 9, 7, 8); g.fillStyle = '#5a3a1e'; g.fillRect(bx - 3, by - 7, 7, 1); g.fillRect(bx - 3, by - 3, 7, 1); } }); }
  ents.sort((a, b) => a.y - b.y); for (let k = 0; k < ents.length; k++) { ents[k].f(); if (k % 120 === 119) yield; }
  WMS.label = [...tile(23, 22.6), m.name];   // ad etiketi her açılışta çizilir (yazı tipi o sırada kesin yüklü)
  WMS.cv = c; WMS.h = H; return c;
}
function wmSouth(H) {
  if (WMS.cv && WMS.h === H) return WMS.cv;
  if (!WMS.job || WMS.jobH !== H) { WMS.job = wmsBuild(H); WMS.jobH = H; }
  try { let r; do r = WMS.job.next(); while (!r.done); return r.value; } finally { WMS.job = null; }
}
// bölge adı, resimdeki adlarla aynı yazı stilinde
function wmsLabel(g) {
  if (!WMS.label) return; const [x, y, name] = WMS.label;
  g.save(); g.font = 'bold 34px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = '#3b1d08'; g.strokeText(name, x, y); g.fillStyle = '#fff3d1'; g.fillText(name, x, y); g.restore();
}
// haritayı ilk açışta takılma olmasın: oyun açıldıktan biraz sonra boşta hazırlanır (openWorldMap ile aynı yükseklik)
addEventListener('load', () => setTimeout(function warm() {
  if (!WM_IMG.naturalWidth || typeof MAPS === 'undefined' || !MAPS.lake) return void setTimeout(warm, 3000);
  let H;
  try { joinWorld(); let maxY = 1098; for (const [id, [, y0]] of Object.entries(WORLD)) if (!WM_IN[id] && MAPS[id]) maxY = Math.max(maxY, 645 + (y0 + MAPS[id].h + 2) * 10); H = Math.ceil(maxY); } catch (e) { return; }
  if (WMS.cv || WMS.job) return; WMS.job = wmsBuild(H); WMS.jobH = H;
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(() => { const end = performance.now() + 8; f({ timeRemaining: () => end - performance.now() }); }, 40);
  const step = dl => {
    const job = WMS.job; if (!job) return;   // bu arada harita açılıp iş bitirilmiş olabilir
    try { do { if (job.next().done) { WMS.job = null; return; } } while (dl.timeRemaining() > 4); }
    catch (e) { WMS.job = null; console.error('[Yeşiltepe] harita güney bölümü hazırlanamadı:', e); return; }
    idle(step);
  };
  idle(step);
}, 4000));
