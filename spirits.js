'use strict';
/* =========================================================
   Mağara ruhları: madendeki canavarların yeni görünüşü ve sesleri
   Gölge Kırıntısı (slime) · Çığlıkçı (bat) · Ağlayan Ruh (crab)
   Kefenli (skel) · Kara Cin (spirit) · Mühür Bekçisi (boss)
   Davranışlar aynı kalır; çizim, ışık, mermi ve sesler değişir.
   ========================================================= */
const SPI = { eyes: [], st: {}, ambT: 4, beat: 0, beatT: 0, bed: null };
const SPI_K = new Set(['slime', 'bat', 'crab', 'skel', 'spirit', 'kingcrab']);
const GH = { out: '#0c0812', p: '#dfe7f2', pS: '#a9b6c8', pD: '#6c7890', k: '#1a1424', kS: '#2c2238', kL: '#43355a', robe: '#3a3348', robeS: '#28222f', robeL: '#5a5068' };
// düzensiz (dithered) eriyen kenar: alttan saydamlaşan piksel deseni
function ghDither(g, x0, y0, w, h, col, dens = .5, seed = 1) {
  g.fillStyle = col;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = 1 - y / h, r = ((x * 73 + y * 151 + seed * 37) % 100) / 100;
    if (r < q * dens + ((x + y) % 2 ? .08 : 0)) g.fillRect(x0 + x, y0 + y, 1, 1);
  }
}
const ghEye = (g, x, y, c) => { sR(g, x, y, 1, 1, c); };

// ---------------- sprite'lar ----------------
function spiritSprites() {
  // Gölge Kırıntısı: yerde süzülen kara duman yığını, parlayan çekik gözler
  const wisp = eye => [0, 1].map(f => mk(20, 16, g => {
    ghDither(g, 2, 11, 16, 5, GH.k, .9, 3 + f);
    sE(g, 10, 10, 7.5, 4.2, GH.k); sE(g, 7 + f, 7, 3.6, 3.2, GH.k); sE(g, 12.5 - f * .5, 6.2, 3.8, 3.6, GH.k); sE(g, 10, 4.6 + f * .4, 2.6, 2.4, GH.k);
    sE(g, 8, 6.4, 2.2, 1.6, GH.kS); sE(g, 12.6, 5.6, 2, 1.4, GH.kS); sE(g, 10, 9.6, 6, 2, GH.kS);
    ghDither(g, 5, 0, 10, 4, GH.kS, .5, 7 + f);
    sR(g, 7, 8, 3, 1, eye); sR(g, 11, 8, 3, 1, eye); ghEye(g, 8, 8, '#ffffff'); ghEye(g, 12, 8, '#ffffff');
    sR(g, 9, 10.4, 3, 1, '#0a0610');
  }, GH.out));
  SPR.slime = [wisp('#7dffa0'), wisp('#7ad8ff'), wisp('#e08aff')];
  // Çığlıkçı: çığlık atan solgun maske, yırtık kefen kanatlar
  SPR.bat = [0, 1, 2].map(f => mk(26, 20, g => {
    const wy = [-3, 1, 4][f];
    for (const s of [-1, 1]) {
      const ox = 13, pts = [ox + s * 2, 6, ox + s * 6, 2 + wy * .4, ox + s * 11, wy + 1, ox + s * 12.5, 6 + wy * .6, ox + s * 11, 9 + wy * .4, ox + s * 9.5, 8 + wy * .3, ox + s * 8.5, 11 + wy * .2, ox + s * 7, 9.5, ox + s * 5.5, 12, ox + s * 4, 10];
      sP(g, pts, GH.kS); sL(g, ox + s * 3, 6, ox + s * 11, 1.5 + wy, .7, GH.kL); sL(g, ox + s * 3, 7, ox + s * 8.5, 10 + wy * .2, .5, GH.kL);
    }
    sP(g, [10, 9, 16, 9, 15, 16, 13, 19, 11, 16], GH.kS); ghDither(g, 10, 15, 6, 4, GH.kS, .8, f);
    sE(g, 13, 7, 3.8, 4.6, GH.k);
    sE(g, 13, 7.6, 3, 3.9, GH.p); sE(g, 12.2, 6, 1.6, 1.4, '#ffffff');
    sE(g, 11.6, 6.8, 1.1, 1.4, GH.out); sE(g, 14.4, 6.8, 1.1, 1.4, GH.out); ghEye(g, 11.5, 6.8, '#ff4a4a'); ghEye(g, 14.3, 6.8, '#ff4a4a');
    sE(g, 13, 10.2, 1.1, 1.9 + (f === 1 ? .5 : 0), GH.out); sR(g, 12, 9, 2, .6, GH.pD);
  }, GH.out));
  // Ağlayan Ruh: yüzünü örten uzun siyah saç, yırtık beyaz kefen, uzun kollar
  SPR.crab = [0, 1].map(f => mk(20, 28, g => {
    const sw = f ? 1 : -1;
    sP(g, [6, 11, 14, 11, 16 + sw * .5, 23, 4 + sw * .5, 23], GH.p); sP(g, [7, 12, 9, 12, 7 + sw * .5, 23, 5 + sw * .5, 23], GH.pS); sP(g, [12, 12, 13, 12, 15 + sw * .5, 23, 13, 23], GH.pS);
    ghDither(g, 4 + (f ? 1 : 0), 23, 13, 5, GH.p, .9, 5 + f);
    sL(g, 6, 12, 4 - sw * .3, 20, 1.2, GH.pS); sL(g, 14, 12, 16 - sw * .3, 20, 1.2, GH.pS);
    for (const [hx, d] of [[4 - sw * .3, -1], [16 - sw * .3, 1]]) { sR(g, hx - .5, 20, 1, 2, GH.pD); sR(g, hx + d * .8 - .5, 20.5, 1, 2, GH.pD); }
    sE(g, 10, 6, 3.6, 4, GH.p);
    sP(g, [5.2, 5, 6.5, 1.5, 10, .2, 13.5, 1.5, 14.8, 5, 15.2, 13, 14, 17, 12, 13, 11.3, 6, 10.4, 6, 9.6, 14, 8.6, 6, 8, 13, 6, 17, 4.8, 13], GH.k);
    sR(g, 10, 7, .8, 3, GH.pS); sR(g, 10, 10, .8, 1, '#5a0c18');
    sR(g, 9, 12, .7, 2, '#8ad8ff'); sR(g, 9, 14 + f, .7, 1, '#bfeaff');
    sL(g, 7, 2, 6, 12, .5, GH.kL); sL(g, 13, 2, 14, 12, .5, GH.kL);
  }, GH.out));
  // Kefenli: başlıklı kefen, karanlık yüzde iki kızıl göz, zincirli kemik el ve yeşil fener
  SPR.skel = [0, 1].map(f => mk(20, 26, g => {
    const sw = f ? .8 : -.8;
    sP(g, [6, 8, 14, 8, 17 + sw, 21, 3 + sw, 21], GH.robe); sP(g, [6, 9, 9, 9, 7 + sw, 21, 4 + sw, 21], GH.robeS); sP(g, [12, 10, 13, 10, 15 + sw, 21, 13.5, 21], GH.robeL);
    ghDither(g, 3 + (f ? 1 : 0), 21, 14, 5, GH.robe, .9, 9 + f);
    sE(g, 10, 6.5, 4.8, 5.4, GH.robe); sP(g, [5.4, 6, 10, .6, 14.6, 6], GH.robeL); sE(g, 10, 7.2, 3.2, 3.8, GH.out); sE(g, 10, 7.8, 2.4, 2.8, '#05030a');
    sR(g, 8.6, 7, 1, 1, '#ff3030'); sR(g, 11.2, 7, 1, 1, '#ff3030');
    sL(g, 14, 11, 16.5, 14, 1.4, GH.robe); sR(g, 16, 14, 1.4, 1.2, GH.pS);
    sL(g, 16.6, 15, 16.6, 17, .6, '#8a8a90'); sE(g, 16.6, 18.6, 1.6, 2, '#2a3a2a'); sE(g, 16.6, 18.6, 1, 1.3, '#9aff8a'); sR(g, 16.2, 18.2, .8, .8, '#ffffff');
    sL(g, 6, 11, 4.4, 15, 1.4, GH.robe); sR(g, 3.6, 15, 1.4, 1.2, GH.pS);
    for (let i = 0; i < 4; i++) sR(g, 5 + i * 1.6, 12.5 + (i % 2) * .6, 1, .8, '#77757e');
  }, GH.out));
  // Kara Cin: kıvrık boynuzlar, alev gibi yanan mor gözler, dumandan kuyruk, pençeler
  SPR.spirit = [0, 1].map(f => mk(24, 28, g => {
    const sw = f ? 1.2 : -1.2;
    sP(g, [8, 15, 16, 15, 14 + sw, 21, 12 + sw * 1.6, 26, 9 + sw, 21], GH.k); ghDither(g, 8 + Math.round(sw), 21, 8, 6, GH.k, .9, 13 + f);
    sE(g, 12, 13, 5.4, 4.6, GH.k); sE(g, 12, 12, 4.4, 3.4, GH.kS);
    for (const s of [-1, 1]) { sL(g, 12 + s * 4.6, 12, 12 + s * 8.6, 15 - f * .6, 1.6, GH.k); for (let c = -1; c <= 1; c++) sL(g, 12 + s * 8.6, 15 - f * .6, 12 + s * (9.6 + Math.abs(c) * .2), 16.6 + c * .9 - f * .6, .6, GH.pS); }
    sE(g, 12, 7, 4.2, 4, GH.k); sE(g, 12, 6.4, 3.4, 3, GH.kS);
    sP(g, [8.6, 5, 6.6, 1.8, 5.2, -.4, 7.6, 1.2, 9.6, 3.8], '#cbbfa8'); sP(g, [15.4, 5, 17.4, 1.8, 18.8, -.4, 16.4, 1.2, 14.4, 3.8], '#cbbfa8'); sR(g, 6.4, 1, 1, 1, '#8e826c'); sR(g, 16.6, 1, 1, 1, '#8e826c');
    sP(g, [9, 6, 11.2, 6.8, 9.4, 7.6], '#e07aff'); sP(g, [15, 6, 12.8, 6.8, 14.6, 7.6], '#e07aff'); ghEye(g, 10, 6.8, '#ffffff'); ghEye(g, 13.6, 6.8, '#ffffff');
    sP(g, [9.6, 9.2, 14.4, 9.2, 13.4, 10.8, 10.6, 10.8], '#0a0610'); for (let i = 0; i < 4; i++) sR(g, 10 + i * 1.1, 9.2, .6, .8, '#d8d0c0');
    sL(g, 12, 13.4, 12, 16, .5, '#6a3aa8');
  }, GH.out));
  // Mühür Bekçisi: dev başlıklı varlık, göğsünde altın mühür, zincirler ve boynuz tacı
  const bossF = f => mk(58, 66, g => {
    const sw = f ? 1.5 : -1.5;
    sP(g, [17, 22, 41, 22, 50 + sw, 56, 8 + sw, 56], GH.robeS); sP(g, [20, 24, 29, 24, 24 + sw, 56, 12 + sw, 56], '#1e1928'); sP(g, [34, 26, 38, 26, 45 + sw, 56, 39, 56], GH.robe);
    ghDither(g, 8 + (f ? 2 : 0), 56, 42, 10, GH.robeS, .95, 21 + f);
    sE(g, 29, 18, 13, 14, GH.robeS); sP(g, [16, 18, 29, 1, 42, 18], GH.robe); sE(g, 29, 20, 9, 10, GH.out); sE(g, 29, 21.5, 7, 8, '#03020a');
    sP(g, [20, 10, 15, 2, 13, -1, 18, 3, 22, 7], '#cbbfa8'); sP(g, [38, 10, 43, 2, 45, -1, 40, 3, 36, 7], '#cbbfa8'); sP(g, [27, 4, 29, -1, 31, 4], '#cbbfa8');
    sR(g, 25, 19, 3, 2, '#ffcf5a'); sR(g, 31, 19, 3, 2, '#ffcf5a'); sR(g, 26, 19, 1, 1, '#ffffff'); sR(g, 32, 19, 1, 1, '#ffffff');
    g.strokeStyle = '#ffcf5a'; g.lineWidth = 1.2; g.beginPath(); g.arc(29, 37, 6, 0, 7); g.stroke(); g.beginPath(); g.arc(29, 37, 3, 0, 7); g.stroke();
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; sR(g, 29 + Math.cos(a) * 6 - .5, 37 + Math.sin(a) * 6 - .5, 1, 1, '#fff2b0'); }
    sP(g, [27, 34, 31, 34, 29, 40], '#ffcf5a');
    for (const s of [-1, 1]) {
      sL(g, 29 + s * 11, 26, 29 + s * 18, 40 - f, 3.2, GH.robeS); sE(g, 29 + s * 18, 41 - f, 2.2, 2, GH.pS);
      for (let c = 0; c < 7; c++) { const cx = 29 + s * 18 + s * c * .6, cy = 43 - f + c * 2.2; g.strokeStyle = c % 2 ? '#8a8a96' : '#5e5e6a'; g.lineWidth = 1; g.strokeRect(cx - 1, cy - 1, 2, 2); }
    }
    for (let i = 0; i < 5; i++) { const y = 28 + i * 6; g.strokeStyle = '#4a4a56'; g.lineWidth = .8; g.beginPath(); g.moveTo(17, y); g.quadraticCurveTo(29, y + 4, 41, y); g.stroke(); }
  }, GH.out);
  SPR.kingcrab = [bossF(0), bossF(1)];
  // ganimet simgeleri
  const I = fn => { const c = mk(32, 32, fn, OUTC); c._hi = 1; return c; };
  ICON.jel = I(g => { sE(g, 16, 19, 10, 8, '#3a2c50'); sE(g, 16, 17, 8.4, 6.6, '#5a4878'); sE(g, 12, 14, 3, 2, '#9a88c0'); sE(g, 20, 20, 2, 1.5, '#2a1e3a'); sR(g, 11, 22, 3, 3, '#5a4878'); sR(g, 19, 24, 2, 3, '#5a4878'); });
  ICON.kanat = I(g => { sP(g, [6, 6, 26, 4, 24, 12, 27, 18, 22, 20, 24, 27, 17, 23, 13, 28, 11, 21, 5, 24, 8, 15], '#d8dce8'); sP(g, [9, 8, 22, 6, 20, 12, 12, 13], '#b8bece'); sL(g, 9, 9, 20, 21, 1, '#9aa0b0'); sL(g, 16, 7, 14, 25, 1, '#9aa0b0'); });
  ICON.kabuk = I(g => { sP(g, [16, 3, 24, 16, 22, 24, 16, 28, 10, 24, 8, 16], '#5ab8e8'); sP(g, [16, 6, 21, 16, 16, 25, 11, 16], '#8ad8ff'); sP(g, [16, 8, 18, 14, 14, 14], '#e8f8ff'); sR(g, 12, 18, 2, 2, '#ffffff'); });
  ICON.kor = I(g => { sE(g, 16, 18, 9, 9, '#3a1a5a'); sP(g, [16, 3, 22, 13, 24, 20, 16, 27, 8, 20, 10, 13], '#a050f0'); sP(g, [16, 9, 20, 16, 16, 24, 12, 16], '#e08aff'); sE(g, 16, 18, 2.4, 3, '#ffffff'); });
  ICON.kral_kiskac = I(g => { g.strokeStyle = '#3a2a0a'; g.lineWidth = 4; g.beginPath(); g.arc(16, 16, 11, 0, 7); g.stroke(); g.strokeStyle = '#ffcf5a'; g.lineWidth = 2.4; g.beginPath(); g.arc(16, 16, 11, .4, 5.6); g.stroke(); sP(g, [12, 11, 20, 11, 16, 20], '#ffcf5a'); sE(g, 16, 16, 2, 2, '#fff2b0'); sP(g, [26, 8, 29, 4, 30, 10], '#ffcf5a'); });
  if (typeof refreshInvUI === 'function') { try { buildHotbar(); refreshInvUI(); } catch (e) { } }
}
const _hiIconsSPI = hiIcons;
hiIcons = function () { _hiIconsSPI(); try { spiritSprites(); } catch (e) { console.error('[ruhlar]', e); } };

// göz konumları (sprite pikseli) ve renkleri: karanlıkta parlar
const SPI_EYES = {
  slime: { p: [[8.5, 8.5], [12.5, 8.5]], c: t => ['#7dffa0', '#7ad8ff', '#e08aff'][Math.min(2, t || 0)] },
  bat: { p: [[11.5, 7], [14.5, 7]], c: () => '#ff4a4a' }, crab: { p: [[10.4, 8]], c: () => '#8ad8ff' },
  skel: { p: [[9.1, 7.5], [11.7, 7.5]], c: () => '#ff3030' }, spirit: { p: [[10, 7], [14, 7]], c: () => '#e07aff' },
  kingcrab: { p: [[26.5, 20], [32.5, 20]], c: () => '#ffcf5a' },
};

// ---------------- çizim ----------------
if (typeof drawMon === 'function') {
  const _dm = drawMon;
  drawMon = function (g, mo, sp, X, Y, now) {
    if (!SPI_K.has(mo.k) || !MAPS[me.map] || !MAPS[me.map].cave) return _dm(g, mo, sp, X, Y, now);
    const id = mo.id || 0, base = Y + 4, wind = mo.st === 'wind';
    // titreşen saydamlık: arada bir aniden silikleşir
    const fl = Math.sin(now / 47 + id * 3) > .93 || (Math.floor(now / 1700 + id) % 5 === 0 && Math.sin(now / 23 + id) > .4);
    let a = (mo.k === 'crab' ? .82 : mo.k === 'slime' ? .95 : .88) * (fl ? .45 : 1);
    let ox = 0, oy = Math.sin(now / 420 + id) * (mo.k === 'slime' ? .8 : 2), sx = 1, sy = 1;
    if (mo.k === 'bat' && Math.sin(now / 160 + id) > .97) ox = Math.round(Math.sin(now) * 3);
    if (mo.k === 'crab') ox = Math.round(Math.sin(now / 900 + id) * .8);
    if (wind) { sx = 1.08 + Math.sin(now / 30) * .04; sy = .94; a = Math.min(1, a + .1); }
    // yükselen ruh parçacıkları
    const pc = mo.k === 'slime' || mo.k === 'spirit' || mo.k === 'kingcrab' ? GH.kL : GH.pS;
    for (let i = 0; i < (mo.k === 'kingcrab' ? 8 : 3); i++) { const u = ((now / 1400) + i / 3 + id * .13) % 1; g.globalAlpha = (1 - u) * .6 * a; g.fillStyle = pc; g.fillRect(Math.round(X - sp.width * .3 + ((i * 53 + id * 7) % Math.max(1, sp.width * .6))), Math.round(base - 4 - u * sp.height * .7), 1, 1 + (i % 2)); }
    g.save(); g.globalAlpha = a; g.translate(X + ox, base + oy); g.scale(sx, sy); g.drawImage(sp, -(sp.width >> 1), -sp.height); g.restore();
    if (mo.hit && Date.now() - mo.hit < 140) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55; g.translate(X + ox, base + oy); g.scale(sx, sy); g.drawImage(sp, -(sp.width >> 1), -sp.height); g.restore(); }
    // gözler: karanlık katmanının üstüne sonradan çizilsin
    const E = SPI_EYES[mo.k]; if (E && !fl) for (const [ex, ey] of E.p) SPI.eyes.push([X + ox + (ex - sp.width / 2) * sx, base + oy - (sp.height - ey) * sy, E.c(mo.tier), wind]);
    g.globalAlpha = 1;
    spiSound(mo);
  };
}
// ruh mermisi: parlak çekirdek ve kuyruk
function drawSoulOrb(g, q, X, Y, now) {
  const big = q.k === 'fire', boss = q.k === 'rock', col = boss ? [255, 207, 90] : big ? [190, 110, 255] : [130, 255, 170];
  const sp = Math.hypot(q.vx || 0, q.vy || 0) || 1, dx = -(q.vx || 0) / sp, dy = -(q.vy || 0) / sp;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 5; i >= 1; i--) { const r = (big || boss ? 3.4 : 2.4) * (1 - i / 7); g.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(.5 - i * .08).toFixed(2)})`; g.beginPath(); g.arc(X + dx * i * 2.4 + Math.sin(now / 60 + i) * .6, Y + dy * i * 2.4, r, 0, 7); g.fill(); }
  const gr = g.createRadialGradient(X, Y, 0, X, Y, big || boss ? 9 : 7); gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},.65)`); gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`); g.fillStyle = gr; g.fillRect(X - 10, Y - 10, 20, 20);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X, Y, big || boss ? 1.8 : 1.3, 0, 7); g.fill();
  g.restore();
}

// ---------------- sesler ----------------
function spiOk() { return typeof SND !== 'undefined' && SND.ctx && SETTINGS.sfx > 0; }
function spiOut(echo) { return echo && SND.echo ? SND.echo : SND.sfx; }
// titreşimli (vibrato) ton: inilti, ağlama
function spiVox({ f = 300, f2, dur = 1, g = .05, vib = 6, depth = 8, type = 'sine', when = 0, out, lp = 1800 }) {
  const c = SND.ctx, t = c.currentTime + when, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), e = c.createGain(), fl = c.createBiquadFilter();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  l.frequency.value = vib; lg.gain.value = depth; l.connect(lg); lg.connect(o.frequency);
  fl.type = 'lowpass'; fl.frequency.value = lp;
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + dur * .25); e.gain.exponentialRampToValueAtTime(.0008, t + dur);
  o.connect(fl); fl.connect(e); e.connect(out || SND.sfx); o.start(t); l.start(t); o.stop(t + dur + .05); l.stop(t + dur + .05);
}
// fısıltı: hızlı değişen dar bantlı gürültü (sesli harf gibi)
function spiWhisper(v = 1, out) { const n = 4 + Math.floor(Math.random() * 5); for (let i = 0; i < n; i++) nz({ dur: .09 + Math.random() * .12, type: 'bandpass', f: 1400 + Math.random() * 2600, q: 7 + Math.random() * 5, g: .05 * v, at: .03, when: i * (.08 + Math.random() * .07), out }); }
const SPI_SFX = {
  slime: v => { spiVox({ f: 70, f2: 48, dur: .7, g: .14 * v, vib: 18, depth: 10, type: 'sawtooth', lp: 380 }); nz({ dur: .5, type: 'lowpass', f: 300, g: .1 * v }); },
  bat: v => { spiVox({ f: 900, f2: 1500, dur: .45, g: .06 * v, vib: 30, depth: 60, type: 'sawtooth', lp: 3200, out: spiOut(1) }); nz({ dur: .4, type: 'bandpass', f: 2600, f2: 4200, q: 3, g: .08 * v }); },
  crab: v => { spiVox({ f: 520, f2: 360, dur: 1.4, g: .05 * v, vib: 5, depth: 14, out: spiOut(1) }); spiVox({ f: 780, f2: 540, dur: 1.2, g: .025 * v, vib: 6, depth: 18, when: .15 }); },
  skel: v => { spiWhisper(1.4 * v, spiOut(1)); nz({ dur: .5, type: 'highpass', f: 4000, g: .05 * v, at: .1 }); },
  spirit: v => { spiVox({ f: 95, f2: 55, dur: .8, g: .14 * v, vib: 24, depth: 14, type: 'sawtooth', lp: 700 }); nz({ dur: .7, type: 'bandpass', f: 500, f2: 200, q: 1.5, g: .12 * v }); },
  kingcrab: v => { spiVox({ f: 62, f2: 40, dur: 1.6, g: .2 * v, vib: 9, depth: 6, type: 'sawtooth', lp: 500 }); spiVox({ f: 93, f2: 60, dur: 1.4, g: .1 * v, vib: 11, depth: 8, type: 'square', lp: 400 }); for (let i = 0; i < 5; i++) tn({ type: 'triangle', f: 1800 + Math.random() * 900, dur: .06, g: .03 * v, when: .3 + i * .09, out: spiOut(1) }); },
};
function spiSound(mo) {
  if (!spiOk()) return; const k = mo.id, prev = SPI.st[k]; SPI.st[k] = mo.st;
  if (mo.st === 'wind' && prev !== 'wind') { const d = Math.hypot((mo.rx ?? mo.x) - me.x, (mo.ry ?? mo.y) - me.y); if (d < 11) try { SPI_SFX[mo.k] && SPI_SFX[mo.k](Math.max(.15, 1 - d / 11)); } catch (e) { } }
}
// ölüm: ruh dağılırken yükselen uğultu
if (typeof SFX !== 'undefined') {
  const _md = SFX.mdie;
  SFX.mdie = v => { if (!MAPS[me.map] || !MAPS[me.map].cave) return _md(v); spiVox({ f: 300, f2: 900, dur: .7, g: .06 * v, vib: 12, depth: 30, out: spiOut(1) }); nz({ dur: .8, type: 'bandpass', f: 600, f2: 4000, q: 2, g: .1 * v }); };
}
// madende ortam: derin uğursuz uğultu, uzak inlemeler, fısıltılar, yakında ruh varken kalp atışı
function spiAmbient(dt) {
  if (!spiOk() || !running || !W) return;
  const m = MAPS[me.map], inMine = m && m.cave && /^mine_/.test(me.map);
  if (!SPI.bed) {
    const c = SND.ctx, o1 = c.createOscillator(), o2 = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain(), f = c.createBiquadFilter();
    o1.type = 'sawtooth'; o2.type = 'sine'; o1.frequency.value = 41.2; o2.frequency.value = 58.3; l.frequency.value = .13; lg.gain.value = 3; l.connect(lg); lg.connect(o1.frequency);
    f.type = 'lowpass'; f.frequency.value = 220; g.gain.value = 0; o1.connect(f); o2.connect(f); f.connect(g); g.connect(SND.amb); o1.start(); o2.start(); l.start(); SPI.bed = g;
  }
  SPI.bed.gain.setTargetAtTime(inMine ? .07 : 0, SND.ctx.currentTime, 1.2);
  if (!inMine) return;
  const deep = Math.min(1, (m.mine || 1) / 40);
  if ((SPI.ambT -= dt) <= 0) {
    SPI.ambT = 5 + Math.random() * (11 - deep * 5);
    const r = Math.random(), A = SND.echo || SND.amb;
    if (r < .35) spiWhisper(.7 + deep * .5, A);
    else if (r < .6) spiVox({ f: 160 + Math.random() * 60, f2: 110, dur: 2.4, g: .03 + deep * .02, vib: 4, depth: 6, out: A });
    else if (r < .75) spiVox({ f: 700 + Math.random() * 300, f2: 420, dur: 1.8, g: .015 + deep * .015, vib: 7, depth: 20, out: A });
    else if (r < .88) { for (let i = 0; i < 3; i++) tn({ type: 'triangle', f: 1900 + Math.random() * 700, dur: .05, g: .025, when: i * .14, out: A }); }
    else { nz({ dur: 1.6, type: 'bandpass', f: 300, f2: 120, q: 2, g: .06 + deep * .04, at: .4, out: A }); }
  }
  // yakındaki ruh sayısıyla hızlanan kalp atışı
  let near = 9; for (const mo of (W.mons && W.mons[me.map]) || []) near = Math.min(near, Math.hypot((mo.rx ?? mo.x) - me.x, (mo.ry ?? mo.y) - me.y));
  if (near < 5) {
    SPI.beatT -= dt; if (SPI.beatT <= 0) { const k = 1 - near / 5; SPI.beatT = 1.1 - k * .55; tn({ f: 58, f2: 40, dur: .16, g: .1 + k * .12 }); tn({ f: 52, f2: 36, dur: .16, g: .07 + k * .1, when: .18 }); }
  } else SPI.beatT = 0;
}

addEventListener('load', () => {
  const ou = update;
  update = function (dt) { ou(dt); try { spiAmbient(Math.min(.1, dt)); } catch (e) { } };
  // gözler karanlığın üstünde parlar
  const orr = render;
  render = function (dt) {
    orr(dt);
    if (!SPI.eyes.length) return;
    try {
      const g = ctx; g.save(); g.setTransform(Z, 0, 0, Z, -camX * Z, -camY * Z); g.globalCompositeOperation = 'lighter';
      for (const [x, y, c, w] of SPI.eyes) {
        const r = w ? 4.5 : 3; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c + 'cc'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
        g.fillStyle = c; g.fillRect(Math.round(x - .5), Math.round(y - .5), 1, 1);
      }
      g.restore();
    } catch (e) { }
    SPI.eyes.length = 0;
  };
});
