'use strict';
/* =========================================================
   Açılış ara sahnelerinin yeniden çizimi
   Ofis (gece), yatak odası (telefon), mektup masası, mezarlık
   (gün batımı), çiftliğe varış; Kadir'in gölgesi ve Mehlika'nın
   ışığı için karaktere özel efektler. cine.js her karede önce
   sceneArt'ı dener; false dönerse eski çizim kullanılır.
   ========================================================= */
const SA_SIL = new WeakMap();
const saRnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function saSil(spr, col) {
  let m = SA_SIL.get(spr); if (!m) SA_SIL.set(spr, m = {});
  if (m[col]) return m[col];
  const c = cnv(spr.width, spr.height), g = c.getContext('2d');
  g.drawImage(spr, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  return m[col] = c;
}
function sceneArt(g, sc, t, now, base) {
  const fn = SA_BG[sc.bg]; if (!fn) return false;
  const W2 = 320, H = 180, me2 = (typeof me !== 'undefined' && me && me.look) || DEFAULT_LOOK, who = sc.s3 || '';
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const lin = (y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const glow = (x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const ch = (look, x, y, dir = 0, fr = 0) => g.drawImage(charSpr(look, dir, fr), Math.round(x), Math.round(y), 32, 48);
  const sil = (look, x, y, dir, col, a = 1, s = 1) => { g.globalAlpha = a; g.drawImage(saSil(charSpr(look, dir, 0), col), Math.round(x), Math.round(y), 32 * s, 48 * s); g.globalAlpha = 1; };
  const spr = (sp, x, y, s = 2) => sp && g.drawImage(sp, Math.round(x), Math.round(y - sp.height * s), sp.width * s, sp.height * s);
  const npc = id => (NPCS[id] && NPCS[id].look) || DEFAULT_LOOK;
  // dalgalanan gölge silüeti (Kadir'in gölgesi)
  const wraith = (x, y, s, a, eyes) => {
    const src = saSil(charSpr(me2, 0, 0), '#07020c');
    g.globalAlpha = a;
    for (let r = 0; r < 48; r++) { const off = Math.sin(r * .35 + now / 180) * (1 + r / 48 * 2.2) * s; g.drawImage(src, 0, r, 32, 1, Math.round(x + off), Math.round(y + r * s), 32 * s, Math.ceil(s)); }
    for (let i = 0; i < 6; i++) { const p = ((now / 1600 + i / 6) % 1); g.fillStyle = `rgba(20,4,30,${(1 - p) * .7})`; g.fillRect(Math.round(x + (6 + i * 4) * s + Math.sin(now / 300 + i) * 3), Math.round(y + (2 - p * 14) * s), Math.ceil(2 * s), Math.ceil(2 * s)); }
    g.globalAlpha = 1;
    if (eyes > 0) { glow(x + 16 * s, y + 16 * s, 9 * s, '255,30,40', .35 * eyes); g.globalAlpha = eyes; R('#ff2a3a', x + 11 * s, y + 15.5 * s, 3 * s, 1.5 * s); R('#ff2a3a', x + 19 * s, y + 15.5 * s, 3 * s, 1.5 * s); R('#ffd0d0', x + 12 * s, y + 15.5 * s, 1 * s, 1 * s); R('#ffd0d0', x + 20 * s, y + 15.5 * s, 1 * s, 1 * s); g.globalAlpha = 1; }
  };
  // kişiye özel aura: Kadir'de ayak dibinden sızan karanlık, Mehlika'da altın hale
  const aura = (x, y) => {
    if (who === 'k') { for (let i = 0; i < 12; i++) { const p = ((now / 2000 + i / 12) % 1), xx = x + 4 + saRnd(i) * 24 + Math.sin(now / 400 + i) * 2; g.fillStyle = `rgba(16,2,26,${(1 - p) * .55})`; g.fillRect(Math.round(xx), Math.round(y + 46 - p * 34), 2, 2); } g.fillStyle = 'rgba(10,0,18,.45)'; g.beginPath(); g.ellipse(x + 16, y + 47, 15, 3, 0, 0, 7); g.fill(); }
    else if (who === 'm') { glow(x + 16, y + 26, 30, '255,225,140', .22 + .06 * Math.sin(now / 500)); for (let i = 0; i < 10; i++) { const p = ((now / 2600 + i / 10) % 1); g.fillStyle = `rgba(255,236,160,${(1 - p) * .9})`; g.fillRect(Math.round(x + 2 + saRnd(i + 9) * 28 + Math.sin(now / 500 + i) * 3), Math.round(y + 44 - p * 50), 1, 1); } }
  };
  const robe = (x, y, s = 1, eyes = 0) => {
    g.fillStyle = '#120e18'; g.beginPath(); g.moveTo(x, y - 30 * s); g.quadraticCurveTo(x + 11 * s, y - 30 * s, x + 12 * s, y - 18 * s); g.lineTo(x + 15 * s, y); g.lineTo(x - 15 * s, y); g.lineTo(x - 12 * s, y - 18 * s); g.quadraticCurveTo(x - 11 * s, y - 30 * s, x, y - 30 * s); g.fill();
    g.fillStyle = '#04030a'; g.beginPath(); g.ellipse(x, y - 21 * s, 5 * s, 6 * s, 0, 0, 7); g.fill();
    if (eyes) { g.fillStyle = `rgba(255,58,42,${eyes})`; g.fillRect(Math.round(x - 3 * s), Math.round(y - 22 * s), Math.ceil(1.5 * s), Math.ceil(1.5 * s)); g.fillRect(Math.round(x + 1.5 * s), Math.round(y - 22 * s), Math.ceil(1.5 * s), Math.ceil(1.5 * s)); }
  };
  const bird = (x, y, f, c) => { g.fillStyle = c; const w = f ? 1 : 0; g.fillRect(Math.round(x - 3), Math.round(y - w), 2, 1); g.fillRect(Math.round(x - 1), Math.round(y), 2, 1); g.fillRect(Math.round(x + 1), Math.round(y - w), 2, 1); };
  fn({ g, sc, t, now, base, W2, H, me2, who, R, lin, glow, ch, sil, spr, npc, wraith, aura, robe, bird });
  return true;
}
const SA_BG = {
  // ---------- gece ofis: büyük cam, şehir silueti, masa ----------
  city(o) {
    const { g, sc, t, now, R, lin, glow, ch, who, me2, wraith, aura } = o, home = !!sc.home, gl = !!sc.gl;
    R('#16141f', 0, 0, 320, 180);
    g.fillStyle = lin(14, 118, [[0, '#060a20'], [.65, '#1e1a44'], [1, '#4a2c4c']]); g.fillRect(22, 14, 276, 104);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${.2 + .5 * Math.abs(Math.sin(now / 900 + i * 1.7))})`; g.fillRect(22 + Math.floor(saRnd(i) * 276), 14 + Math.floor(saRnd(i + 50) * 46), 1, 1); }
    glow(250, 34, 26, '230,230,255', .18); R('#e8e6f2', 243, 27, 14, 14); R('#e8e6f2', 241, 29, 18, 10); R('#cfcde0', 248, 31, 3, 3); R('#cfcde0', 252, 36, 2, 2);
    for (let i = 0; i < 16; i++) { const bw = 14 + Math.floor(saRnd(i + 3) * 16), bh = 26 + Math.floor(saRnd(i + 7) * 34), bx = 18 + i * 19; R('#1d2040', bx, 118 - bh, bw, bh); for (let wy = 122 - bh; wy < 114; wy += 5) for (let wx = bx + 2; wx < bx + bw - 2; wx += 4) if (saRnd(wx * 3 + wy) < .18) R('rgba(255,210,140,.45)', wx, wy, 2, 2); }
    for (let i = 0; i < 11; i++) { const bw = 20 + Math.floor(saRnd(i + 20) * 18), bh = 34 + Math.floor(saRnd(i + 30) * 48), bx = 14 + i * 27; R('#0e1026', bx, 118 - bh, bw, bh); R('#15183a', bx, 118 - bh, 2, bh); for (let wy = 122 - bh; wy < 114; wy += 6) for (let wx = bx + 3; wx < bx + bw - 3; wx += 5) { const q = saRnd(wx * 7 + wy * 13 + i); if (q < .32) R(q < .06 ? '#9fd8ff' : '#ffcf7a', wx, wy, 2, 3); } }
    R('#0a0c20', 148, 40, 18, 78); R('#0a0c20', 155, 26, 4, 14); if (Math.floor(now / 700) % 2) { R('#ff3a3a', 156, 24, 2, 2); glow(157, 25, 6, '255,60,60', .5); }
    g.fillStyle = 'rgba(255,255,255,.04)'; g.beginPath(); g.moveTo(60, 14); g.lineTo(90, 14); g.lineTo(40, 118); g.lineTo(10, 118); g.fill(); g.beginPath(); g.moveTo(200, 14); g.lineTo(212, 14); g.lineTo(162, 118); g.lineTo(150, 118); g.fill();
    // yansıma: Kadir'in camdaki gölgesi
    if (home) { g.fillStyle = lin(14, 118, [[0, 'rgba(140,190,240,.85)'], [1, 'rgba(255,200,150,.8)']]); g.fillRect(22, 14, 276, 104); glow(80, 100, 60, '255,230,170', .6); }
    if (who === 'k' && !home) { const pul = .5 + .5 * Math.sin(now / 900); wraith(222, 46, 1.35, .55 + .2 * pul, Math.max(0, Math.sin(now / 1300)) ); }
    R('#2b2838', 18, 10, 284, 4); R('#2b2838', 18, 118, 284, 4); R('#2b2838', 18, 10, 4, 112); R('#2b2838', 298, 10, 4, 112); R('#0d0c14', 112, 14, 3, 104); R('#0d0c14', 206, 14, 3, 104); R('#0d0c14', 22, 66, 276, 2);
    R('#1e1b2a', 0, 122, 320, 18); R('#2a2636', 0, 138, 320, 3);
    g.fillStyle = lin(141, 180, [[0, '#262132'], [1, '#17141f']]); g.fillRect(0, 141, 320, 39); for (let i = 0; i < 9; i++) R('rgba(0,0,0,.18)', 0, 146 + i * 4, 320, 1);
    // saksı bitkisi
    R('#6a3e2a', 34, 140, 16, 14); R('#7e4c34', 32, 138, 20, 3); for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3 + Math.sin(now / 1200 + i) * .04; g.strokeStyle = i % 2 ? '#3f7a3a' : '#2f6430'; g.lineWidth = 3; g.beginPath(); g.moveTo(42, 139); g.quadraticCurveTo(42 + Math.sin(a) * 10, 125, 42 + Math.sin(a) * 18, 116 + Math.abs(i - 4) * 3); g.stroke(); }
    // oyuncu masada
    const px = 154, py = 84; aura(px, py);
    ch(me2, px, py, 0, 0);
    if (who === 'm' && !home) { const ft = (now / 1000) % 9, fly = ft > 4.5; const bx = fly ? 178 + (ft - 4.5) * 34 : 176, by = fly ? 118 - (ft - 4.5) * 26 + Math.sin(ft * 12) * 2 : 118; glow(bx, by, 18, '255,220,130', .45); R('#8a5a34', bx - 3, by - 2, 6, 4); R('#6a4224', bx - 4, by - 1, 2, 2); R('#e8d8c0', bx - 1, by + 1, 3, 1); R('#8a5a34', bx + 2, by - 4, 3, 3); R('#1a1010', bx + 3, by - 3, 1, 1); R('#e8a840', bx + 5, by - 3, 1, 1); if (fly) { R('#6a4224', bx - 2, by - 4 - (Math.floor(now / 80) % 2) * 2, 4, 2); } }
    // monitör ışığı yüze vuruyor
    glow(168, 110, 46, '90,200,240', .16);
    R('#1a1922', 102, 98, 44, 28); R('#0f2a3a', 104, 100, 40, 23);
    if (gl || home) {   // ekranda Yeşiltepe açık: küçük köy, çiftlik evi, iki karakter
      R('#8ccaf0', 104, 100, 40, 9); R('#6fb85a', 104, 109, 40, 14); R('#c8a878', 120, 113, 6, 10); R('#b04a3a', 108, 105, 10, 4); R('#c89a6a', 109, 109, 8, 5); R('#5a3a2a', 112, 111, 2, 3); R('#3a6ad8', 128, 113, 2, 3); R('#e85a9a', 132, 113, 2, 3); R('#f2e2b8', 110, 101, 24, 3); R('#5a3a1a', 112, 102, 20, 1);
    } else for (let i = 0; i < 6; i++) R(i % 3 ? '#5ac8f0' : '#9fe0a0', 107, 103 + i * 3, 8 + Math.floor(saRnd(i + Math.floor(now / 1500)) * 26), 1);
    R('#1a1922', 120, 126, 8, 3);
    R('#5b3d2a', 84, 128, 172, 5); R('#7a5638', 84, 128, 172, 1); g.fillStyle = lin(133, 166, [[0, '#3e2a1e'], [1, '#2a1c14']]); g.fillRect(90, 133, 160, 33); R('#24180f', 90, 133, 160, 2); R('#4a3222', 168, 140, 14, 2);
    R('#e8e4d8', 196, 121, 8, 7); R('#c8c4b8', 204, 123, 2, 3); for (let i = 0; i < 3; i++) { const p = ((now / 1400 + i / 3) % 1); g.fillStyle = `rgba(230,230,240,${(1 - p) * .35})`; g.fillRect(Math.round(198 + i * 2 + Math.sin(now / 300 + i) * 1.5), Math.round(119 - p * 12), 1, 2); }
    R('#e8e0c8', 210, 124, 18, 4); R('#d8d0b8', 212, 122, 16, 2);
    R('#2a2a30', 236, 126, 12, 2); R('#3a3a42', 241, 106, 2, 20); R('#3a3a42', 241, 106, 10, 2); R('#c84a2a', 246, 104, 10, 6); glow(251, 120, 30, '255,200,120', .28);
    // ekran bozulması: zaman geçtikçe artan renk kayması, piksel parçaları ekrandan taşar
    if (gl) {
      const q = Math.min(1, Math.max(0, (t - 2) / 10)), n = Math.floor(3 + q * 14);
      for (let i = 0; i < n; i++) { const y = Math.floor(saRnd(i + Math.floor(now / 90)) * 180), h = 1 + Math.floor(saRnd(i * 3 + Math.floor(now / 70)) * 4 * (q + .3)), dx = (saRnd(i * 7 + Math.floor(now / 60)) - .5) * 30 * q; try { g.drawImage(g.canvas, 0, y, 320, h, dx, y, 320, h); } catch (e) { } R(i % 2 ? `rgba(255,40,80,${.12 * q})` : `rgba(40,220,255,${.12 * q})`, 0, y, 320, h); }
      for (let i = 0; i < 30 * q; i++) { const p = ((now / 1500 + i / 30) % 1), a = saRnd(i) * Math.PI * 2, r = p * 90; R(['#6fb85a', '#8ccaf0', '#c8a878', '#ffd27a'][i % 4], 124 + Math.cos(a) * r, 111 + Math.sin(a) * r * .7, 2, 2); }
      glow(124, 111, 40 + 60 * q, '120,220,255', .25 * q);
    }
  },
  // ---------- oyunun içine düşüş: piksel girdabı ----------
  portal(o) {
    const { g, now, R, glow, sil, me2, who } = o, cx = 160, cy = 90;
    const gold = who === 'm';
    R(gold ? '#140c04' : '#06040e', 0, 0, 320, 180);
    for (let r = 10; r > 0; r--) { g.fillStyle = gold ? `rgba(${120 + r * 12},${80 + r * 8},20,${.08})` : `rgba(${30 + r * 6},${10 + r * 2},${60 + r * 10},${.1})`; g.beginPath(); g.ellipse(cx, cy, r * 18, r * 11, now / 3000 + r * .2, 0, 7); g.fill(); }
    const tiles = [['#6fb85a', '#5a9e48'], ['#c8a878', '#b09060'], ['#8a6a44', '#a07c50'], ['#4b94dd', '#3f84d1'], ['#b04a3a', '#8a3a2a'], ['#e8e0d0', '#c8c0b0']];
    for (let i = 0; i < 46; i++) {
      const p = ((now / 4000 + saRnd(i)) % 1), a = saRnd(i + 7) * Math.PI * 2 + now / 1200 * (1 - p), r = (1 - p) * 190 + 6, s = Math.max(1, Math.round((1 - p) * 12));
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .62, c = tiles[i % tiles.length];
      g.globalAlpha = Math.min(1, (1 - p) * 1.6); R(c[0], x - s / 2, y - s / 2, s, s); R(c[1], x - s / 2, y + s / 4, s, Math.max(1, s / 4)); if (i % 6 === 0) { R('#2f6430', x - s / 2, y - s, s / 3, s / 2); } g.globalAlpha = 1;
    }
    for (let i = 0; i < 4; i++) { const p = ((now / 3000 + i / 4) % 1), a = i * 1.6 + now / 900, r = (1 - p) * 120; R('#6a4a2a', cx + Math.cos(a) * r - 6, cy + Math.sin(a) * r * .6, 12, 2); R('#6a4a2a', cx + Math.cos(a) * r - 5, cy + Math.sin(a) * r * .6 - 3, 2, 8); R('#6a4a2a', cx + Math.cos(a) * r + 3, cy + Math.sin(a) * r * .6 - 3, 2, 8); }
    glow(cx, cy, 50, gold ? '255,220,140' : '160,60,255', .5 + .2 * Math.sin(now / 300));
    // düşen karakter: dönerek küçülür
    const rot = Math.sin(now / 500) * .5, sc2 = 1.2 + .15 * Math.sin(now / 700);
    g.save(); g.translate(cx, cy - 10 + Math.sin(now / 400) * 4); g.rotate(rot); g.drawImage(charSpr(me2, 0, 0), -16 * sc2, -24 * sc2, 32 * sc2, 48 * sc2);
    if (!gold) { g.globalAlpha = .35; g.drawImage(saSil(charSpr(me2, 0, 0), '#120020'), -16 * sc2 + 6, -24 * sc2 + 4, 32 * sc2, 48 * sc2); g.globalAlpha = 1; }
    g.restore();
    // kenarlarda piksel dağılması
    for (let i = 0; i < 60; i++) { const y = Math.floor(saRnd(i * 5 + Math.floor(now / 120)) * 180), x = saRnd(i) < .5 ? Math.floor(saRnd(i + 2) * 30) : 290 + Math.floor(saRnd(i + 3) * 30); R(gold ? 'rgba(255,230,160,.5)' : 'rgba(170,90,255,.45)', x, y, 2, 2); }
  },
  // ---------- final: 40. kat, mührün ardındaki çıkış kapısı ----------
  exitgate(o) {
    const { g, now, R, lin, glow, ch, npc, me2, who } = o;
    R('#0c0812', 0, 0, 320, 180);
    for (let i = 0; i < 26; i++) R('#1c1424', (i * 41) % 320, (i * 23) % 100, 18 + (i % 3) * 6, 9);
    g.fillStyle = lin(118, 180, [[0, '#231a2c'], [1, '#120c18']]); g.fillRect(0, 118, 320, 62);
    for (let i = 0; i < 30; i++) R('#2e2238', saRnd(i) * 320, 122 + saRnd(i + 9) * 56, 4, 2);
    // kırık mühür halkaları yerde
    g.strokeStyle = 'rgba(160,80,220,.35)'; g.lineWidth = 1.5; for (const r of [70, 50]) { g.beginPath(); g.ellipse(160, 146, r, r * .26, 0, .3, Math.PI * 2 - .3); g.stroke(); }
    // taş kapı ve içinden sızan ekran ışığı
    const pul = .5 + .5 * Math.sin(now / 400);
    glow(160, 92, 120, '120,200,255', .35 + .1 * pul);
    R('#4a4052', 122, 40, 76, 100); R('#5a5064', 126, 36, 68, 6); R('#3a3242', 192, 40, 6, 100); g.fillStyle = '#4a4052'; g.beginPath(); g.arc(160, 44, 38, Math.PI, 0); g.fill();
    g.fillStyle = lin(30, 140, [[0, '#dff4ff'], [.5, '#7fd0ff'], [1, '#3a7ad8']]); g.beginPath(); g.moveTo(136, 140); g.lineTo(136, 58); g.arc(160, 58, 24, Math.PI, 0); g.lineTo(184, 140); g.fill();
    // kapının içinde: gerçek dünyadaki oda (masa ve ekran)
    R('rgba(40,30,50,.55)', 140, 112, 40, 4); R('rgba(30,30,40,.6)', 150, 98, 20, 13); R('rgba(220,250,255,.9)', 152, 100, 16, 9);
    for (let i = 0; i < 18; i++) { const p = ((now / 2000 + i / 18) % 1); R('rgba(230,250,255,.8)', 140 + saRnd(i) * 40, 140 - p * 100, 1, 2); }
    // kapı eşiğinde cinlerin geri itilmesi
    for (let i = 0; i < 5; i++) { const x = 40 + i * 14 + Math.sin(now / 600 + i) * 4, y = 128 - i % 2 * 6; g.fillStyle = `rgba(60,10,80,${.5 - i * .05})`; g.beginPath(); g.ellipse(x, y, 9, 14, 0, 0, 7); g.fill(); R('#ff3a3a', x - 3, y - 6, 2, 2); R('#ff3a3a', x + 1, y - 6, 2, 2); }
    // Kadir ve Mehlika (oyundaki görünümleriyle) kapıya yürür
    const all = [me, ...Object.values(others || {})], K = all.find(p => p && typeof isKadir === 'function' && isKadir(p.name)), M = all.find(p => p && typeof isMehlika === 'function' && isMehlika(p.name));
    const kl = (K && K.look) || (who === 'k' ? me2 : npc('can')), ml = (M && M.look) || (who === 'm' ? me2 : npc('elif'));
    const walk = Math.floor(now / 200) % 2;
    glow(214, 128, 26, '40,0,60', .5); ch(kl, 198, 96, 1, walk);
    glow(238, 122, 28, '255,225,140', .45); ch(ml, 226, 96, 1, walk ? 0 : 1);
  },
  // ---------- yatak odası, gece 03:12, telefon kulakta ----------
  phone(o) {
    const { g, now, R, lin, glow, ch, me2, aura, who } = o;
    g.fillStyle = lin(0, 136, [[0, '#15131f'], [1, '#221e30']]); g.fillRect(0, 0, 320, 136); for (let x = 0; x < 320; x += 12) R('rgba(255,255,255,.025)', x, 0, 5, 132);
    R('#2c2638', 0, 130, 320, 6);
    g.fillStyle = lin(136, 180, [[0, '#2e2230'], [1, '#1c1520']]); g.fillRect(0, 136, 320, 44); for (let i = 0; i < 5; i++) R('rgba(0,0,0,.25)', 0, 140 + i * 9, 320, 1); for (let i = 0; i < 12; i++) R('rgba(0,0,0,.2)', (i * 53 + (i % 2) * 20) % 320, 141 + (i % 5) * 9, 1, 8);
    // pencere: ay, yağmur
    R('#0a0d22', 30, 26, 74, 70); glow(80, 44, 22, '220,225,255', .25); R('#e6e4f0', 75, 39, 10, 10); R('#e6e4f0', 73, 41, 14, 6);
    for (let i = 0; i < 26; i++) { const yy = 26 + ((now / 9 + i * 41) % 70); R('rgba(170,190,230,.35)', 32 + (i * 29) % 70, yy, 1, 4); }
    R('#3a3248', 26, 22, 82, 4); R('#3a3248', 26, 96, 82, 4); R('#3a3248', 26, 22, 4, 78); R('#3a3248', 104, 22, 4, 78); R('#3a3248', 65, 26, 3, 70); R('#3a3248', 30, 59, 74, 2);
    const sw = Math.sin(now / 1100) * 2; g.fillStyle = '#4a2a3e'; g.beginPath(); g.moveTo(16, 18); g.lineTo(36, 18); g.quadraticCurveTo(30 + sw, 70, 34 + sw, 120); g.lineTo(16, 120); g.fill(); g.beginPath(); g.moveTo(98, 18); g.lineTo(118, 18); g.lineTo(118, 120); g.lineTo(100 + sw, 120); g.quadraticCurveTo(104 + sw, 70, 98, 18); g.fill(); R('#5a3a4e', 12, 16, 110, 3);
    g.fillStyle = 'rgba(200,210,255,.06)'; g.beginPath(); g.moveTo(34, 136); g.lineTo(104, 136); g.lineTo(130, 176); g.lineTo(40, 176); g.fill();
    // çerçeve, saat
    R('#3a3040', 140, 40, 26, 20); R('#6a7a8a', 142, 42, 22, 16); R('#8a9a7a', 142, 50, 22, 8); R('#2a2228', 150, 46, 6, 8);
    // yatak
    R('#3a2a22', 286, 70, 10, 66); R('#4a3628', 286, 70, 10, 3); R('#3a2a22', 190, 116, 106, 20); g.fillStyle = '#6c6a88'; g.fillRect(192, 104, 92, 14); R('#cfcbe0', 262, 98, 20, 10); R('#b0acc8', 262, 106, 20, 2);
    g.fillStyle = '#34446e'; g.beginPath(); g.moveTo(190, 110); g.quadraticCurveTo(220, 100, 256, 108); g.lineTo(262, 120); g.lineTo(190, 124); g.fill(); R('#2a3860', 196, 116, 60, 2); R('#2a3860', 210, 110, 30, 1);
    // komodin + saat 03:12
    R('#4a3628', 160, 110, 26, 26); R('#5a4432', 160, 110, 26, 2); R('#2e2018', 162, 120, 22, 1); R('#c8a060', 171, 124, 4, 2);
    R('#141218', 164, 102, 16, 8); g.fillStyle = '#ff4a3a'; g.font = '6px ' + PFONT; g.textAlign = 'center'; g.fillText('03:12', 172, 109); glow(172, 106, 10, '255,70,60', .25);
    // oyuncu, telefon kulağında
    const px = 118, py = 88; aura(px, py); ch(me2, px, py, 2, 0);
    glow(px + 24, py + 16, 30, '120,200,255', .3); R('#101016', px + 21, py + 10, 4, 9); R('#7fd0ff', px + 22, py + 11, 2, 7);
    if (who === 'k') { const fl = Math.floor(now / 2500) % 3 === 0; o.wraith(232, py - 14, 1.1, fl ? .5 : .18, fl ? 1 : 0); }
  },
  // ---------- mektup: mum ışığında ahşap masa ----------
  letter(o) {
    const { g, now, R, glow, who } = o;
    R('#3a2416', 0, 0, 320, 180); for (let y = 0; y < 180; y += 30) { R('#2a180e', 0, y, 320, 2); for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(20,10,4,.35)'; g.lineWidth = 1; g.beginPath(); const yy = y + 6 + i * 4; g.moveTo(0, yy); for (let x = 0; x <= 320; x += 16) g.lineTo(x, yy + Math.sin(x / 40 + y + i) * 1.5); g.stroke(); } }
    const fl = .8 + .2 * Math.sin(now / 70) * Math.sin(now / 130);
    glow(44, 70, 170, '255,170,80', .32 * fl);
    // zarf ve mühür
    g.save(); g.translate(250, 140); g.rotate(.18); R('rgba(0,0,0,.35)', -32, -18, 70, 42); R('#d8c79a', -36, -22, 70, 42); g.strokeStyle = '#bba870'; g.beginPath(); g.moveTo(-36, -22); g.lineTo(-1, 2); g.lineTo(34, -22); g.stroke(); g.fillStyle = '#9a2020'; g.beginPath(); g.arc(-1, 2, 7, 0, 7); g.fill(); g.strokeStyle = '#c84040'; g.beginPath(); g.arc(-1, 2, 4, 0, 7); g.stroke(); g.restore();
    // eski fotoğraf
    g.save(); g.translate(64, 146); g.rotate(-.22); R('rgba(0,0,0,.35)', -16, -18, 36, 40); R('#ece4d0', -18, -20, 36, 40); R('#8a7050', -15, -17, 30, 26); R('#a8906a', -15, -2, 30, 11); R('#4a3626', -5, -12, 10, 10); R('#4a3626', -8, -2, 16, 11); R('#d8d8d0', -5, -14, 10, 3); g.restore();
    // tespih
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 1.6 + 2.2; R(i === 0 ? '#c8a040' : '#5a1e1a', 282 + Math.cos(a) * 18, 44 + Math.sin(a) * 12, 3, 3); }
    // mektup kâğıdı
    g.save(); g.translate(160, 90); g.rotate(-.035);
    R('rgba(0,0,0,.4)', -66, -68, 136, 144); R('#efe0b8', -70, -72, 136, 144); R('#e2cf9c', -70, -72, 136, 3); R('#e2cf9c', -70, 69, 136, 3); R('#e8d6a8', -70, -1, 136, 2); R('#f6ead0', -70, 1, 136, 1);
    g.strokeStyle = '#4a3020'; g.lineWidth = 1;
    for (let row = 0; row < 12; row++) { const y = -56 + row * 10; let x = -60; const end = row === 11 ? -10 : 52 - saRnd(row) * 20; while (x < end) { const wl = 6 + saRnd(row * 17 + x) * 14; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < wl; k += 1.5) g.lineTo(x + k, y + Math.sin((x + k) * 1.3 + row) * 1.6 - (saRnd(x + k + row) < .12 ? 2 : 0)); g.stroke(); x += wl + 3; } }
    g.strokeStyle = '#3a2418'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(22, 58); for (let k = 0; k < 36; k++) g.lineTo(22 + k, 58 + Math.sin(k * .7) * 3 - k * .1); g.stroke(); g.beginPath(); g.moveTo(20, 63); g.lineTo(60, 61); g.stroke();
    if (who === 'k') for (let i = 0; i < 5; i++) { const p = .5 + .5 * Math.sin(now / 900 + i); g.fillStyle = `rgba(14,4,22,${.25 + .25 * p})`; g.beginPath(); g.ellipse(-70 + saRnd(i) * 136, i % 2 ? -72 : 72, 10 + p * 8, 6 + p * 5, 0, 0, 7); g.fill(); }
    g.restore();
    // mum
    R('#8a6a2a', 30, 126, 28, 4); R('#b08a3a', 32, 124, 24, 3); R('#efe6cc', 38, 92, 12, 33); R('#fff6dc', 39, 92, 3, 33); R('#e0d4b0', 46, 96, 2, 20); R('#2a2018', 43, 87, 2, 5);
    g.fillStyle = '#ff9a2a'; g.beginPath(); g.moveTo(40, 88); g.quadraticCurveTo(44, 72 - 4 * fl, 48, 88); g.fill(); g.fillStyle = '#ffe28a'; g.beginPath(); g.moveTo(42, 88); g.quadraticCurveTo(44, 78 - 3 * fl, 46, 88); g.fill(); glow(44, 82, 18, '255,220,130', .6 * fl);
    if (who === 'm') for (let i = 0; i < 16; i++) { const p = ((now / 3000 + i / 16) % 1); g.fillStyle = `rgba(255,232,150,${Math.sin(p * Math.PI) * .9})`; g.fillRect(Math.round(100 + saRnd(i) * 130 + Math.sin(now / 700 + i) * 6), Math.round(160 - p * 140), 1, 1); }
  },
  // ---------- mezarlık, gün batımı ----------
  grave(o) {
    const { g, now, R, lin, glow, ch, sil, me2, who, npc, robe, aura, bird } = o;
    g.fillStyle = lin(0, 118, [[0, '#231c3a'], [.5, '#6a3e62'], [.85, '#d08a66'], [1, '#f0b07a']]); g.fillRect(0, 0, 320, 118);
    glow(240, 108, 60, '255,190,120', .35); g.fillStyle = '#ffd59a'; g.beginPath(); g.arc(240, 110, 16, Math.PI, 0); g.fill();
    for (let i = 0; i < 5; i++) { const cx = ((i * 83 + now / 400) % 380) - 30, cy = 26 + i * 11; g.fillStyle = `rgba(60,30,60,${.35 + (i % 2) * .15})`; g.beginPath(); g.ellipse(cx, cy, 34, 4, 0, 0, 7); g.ellipse(cx + 14, cy - 3, 18, 4, 0, 0, 7); g.fill(); }
    // uzak köy ve cami
    g.fillStyle = '#3a2a44'; g.beginPath(); g.moveTo(0, 112); for (let x = 0; x <= 320; x += 16) g.lineTo(x, 104 + Math.sin(x / 50) * 5 + Math.sin(x / 17) * 1.5); g.lineTo(320, 118); g.lineTo(0, 118); g.fill();
    R('#2a1e34', 50, 96, 22, 10); g.fillStyle = '#2a1e34'; g.beginPath(); g.arc(61, 96, 8, Math.PI, 0); g.fill(); R('#2a1e34', 76, 76, 3, 30); g.beginPath(); g.moveTo(75, 76); g.lineTo(77.5, 68); g.lineTo(80, 76); g.fill(); R('#2a1e34', 74, 86, 7, 2); R('#ffd08a', 58, 100, 2, 3);
    // servi ağaçları
    const cyp = (x, h) => { g.fillStyle = '#16121e'; g.beginPath(); g.moveTo(x, 120 - h); g.quadraticCurveTo(x + 10, 120 - h * .5, x + 6, 120); g.lineTo(x - 6, 120); g.quadraticCurveTo(x - 10, 120 - h * .5, x, 120 - h); g.fill(); };
    cyp(18, 86); cyp(36, 62); cyp(292, 92); cyp(308, 70);
    g.fillStyle = lin(116, 180, [[0, '#2e3a2c'], [1, '#1c2419']]); g.fillRect(0, 116, 320, 64); for (let i = 0; i < 50; i++) R('#3a4834', saRnd(i) * 320, 120 + saRnd(i + 70) * 58, 2, 1);
    // demir parmaklık + kargalar
    R('#141018', 0, 112, 320, 1); R('#141018', 0, 120, 320, 1); for (let x = 2; x < 320; x += 7) { R('#141018', x, 108, 1, 14); R('#141018', x - 1, 107, 3, 1); }
    for (const [cx, ph] of [[104, 0], [232, 2]]) { const bob = Math.floor(now / 600 + ph) % 4 === 0 ? 1 : 0; R('#0a080c', cx, 104, 6, 4); R('#0a080c', cx + 4, 101 + bob, 3, 3); R('#0a080c', cx - 2, 105, 2, 2); R('#3a3020', cx + 7, 102 + bob, 2, 1); }
    // arka sıra mezar taşları
    for (const [x, h, k] of [[60, 16, 0], [94, 14, 1], [128, 12, 0], [214, 15, 1], [252, 13, 0]]) { const c = '#4a4a54'; if (k) { R(c, x, 132 - h, 10, h); g.fillStyle = c; g.beginPath(); g.moveTo(x, 132 - h); g.lineTo(x + 5, 126 - h); g.lineTo(x + 10, 132 - h); g.fill(); } else { R(c, x, 130 - h, 10, h + 2); g.fillStyle = c; g.beginPath(); g.arc(x + 5, 130 - h, 5, Math.PI, 0); g.fill(); } R('#3a3a44', x + 8, 130 - h, 2, h + 2); }
    // köylüler (silüet) ve kalabalığın ardındaki kukuletalı
    ['fatma', 'kemal', 'elif'].forEach((id, i) => sil(npc(id), 74 + i * 22, 92 + (i % 2) * 2, 0, '#1a1622', .85, .9));
    robe(270, 138, 1.05, who === 'k' ? .6 + .4 * Math.sin(now / 300) : .5);
    // Osman'ın mezarı
    g.fillStyle = '#4a3426'; g.beginPath(); g.ellipse(163, 150, 30, 8, 0, 0, 7); g.fill(); for (let i = 0; i < 14; i++) R('#5c4232', 140 + saRnd(i) * 46, 146 + saRnd(i + 20) * 8, 3, 2);
    R('#a4a4ae', 150, 104, 26, 40); g.fillStyle = '#a4a4ae'; g.beginPath(); g.arc(163, 104, 13, Math.PI, 0); g.fill(); R('#8a8a94', 172, 98, 4, 46); R('#c4c4cc', 150, 104, 2, 40); R('#8a8a94', 148, 142, 30, 4);
    g.fillStyle = '#4a4a54'; g.font = '6px ' + PFONT; g.textAlign = 'center'; g.fillText('OSMAN', 163, 112); g.fillText('1948-2025', 163, 122); R('#6a6a74', 156, 126, 14, 1);
    for (let i = 0; i < 5; i++) { R('#2e5a2a', 152 + i * 5, 146, 1, 4); R(i % 2 ? '#c0303a' : '#e8e0d0', 151 + i * 5, 144, 3, 3); }
    // kara mum halkası (Mehlika yaklaşınca söner)
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = 163 + Math.cos(a) * 34, y = 152 + Math.sin(a) * 8; R('#0e0c12', x - 1.5, y - 7, 3, 7); if (who === 'm') { for (let k = 0; k < 3; k++) { const p = ((now / 1800 + k / 3 + i * .13) % 1); g.fillStyle = `rgba(200,200,210,${(1 - p) * .35})`; g.fillRect(Math.round(x + Math.sin(now / 400 + k + i) * 2), Math.round(y - 8 - p * 14), 1, 2); } } else { const f = .6 + .4 * Math.sin(now / 90 + i * 2); g.fillStyle = f > .8 ? '#ffd27a' : '#ff8a2a'; g.fillRect(Math.round(x - 1), Math.round(y - 10), 2, 3); glow(x, y - 9, 6, '255,150,60', .35 * f); } }
    // oyuncu
    const px = 206, py = 100;
    if (who === 'k') { g.save(); g.translate(px + 16, py + 47); g.transform(1, 0, 1.55 + .15 * Math.sin(now / 1500), .32, 0, 0); g.globalAlpha = .6; g.drawImage(saSil(charSpr(me2, 1, 0), '#08040e'), -16, -48, 32, 48); g.restore(); g.globalAlpha = 1; }
    if (who === 'm') { g.fillStyle = lin(0, 150, [[0, 'rgba(255,240,190,0)'], [1, `rgba(255,240,190,${.22 + .05 * Math.sin(now / 600)})`]]); g.beginPath(); g.moveTo(150, 0); g.lineTo(176, 0); g.lineTo(200, 156); g.lineTo(126, 156); g.fill(); for (let i = 0; i < 14; i++) { const p = ((now / 4000 + i / 14) % 1); R(`rgba(255,240,180,${Math.sin(p * Math.PI) * .8})`, 140 + saRnd(i) * 46, 10 + p * 140, 1, 1); } }
    aura(px, py); ch(me2, px, py, 1, 0);
    bird(60 + ((now / 40) % 360) - 40, 40 + Math.sin(now / 500) * 3, Math.floor(now / 200) % 2, '#1a1020');
  },
  // ---------- çiftliğe varış (sabah) / gece ----------
  farm(o) { SA_FARM(o, false); },
  night(o) { SA_FARM(o, true); },
  // ---------- rüyalar: eski çizimin üstüne kişiye özel katman ----------
  ritual(o) {
    const { g, sc, t, now, base, who, wraith, glow } = o;
    if (!who) { base(g, sc, t, now); return; }
    base(g, { ...sc, s3: '' }, t, now);
    if (who === 'k') { const rise = Math.min(1, (now % 12000) / 4000); wraith(136, 140 - 64 * rise * 1.5, 1.5, .35 + .5 * rise, rise > .8 ? 1 : rise); glow(160, 120, 90, '60,0,90', .25); }
    else glow(160, 120, 90, '255,220,140', .2);
  },
  well(o) {
    const { g, sc, t, now, base, who, glow, R } = o;
    if (!who) { base(g, sc, t, now); return; }
    base(g, { ...sc, s3: '' }, t, now);
    if (who === 'm') {
      const p = .5 + .5 * Math.sin(now / 700);
      glow(160, 118, 40, '255,230,150', .5 + .2 * p); glow(234, 128, 16, '255,230,150', .7);
      g.strokeStyle = `rgba(255,236,170,${.5 + .3 * p})`; g.lineWidth = 2; g.beginPath(); g.moveTo(228, 128); g.quadraticCurveTo(196, 108 - 6 * p, 166, 118); g.stroke(); g.lineWidth = 1;
      g.fillStyle = 'rgba(255,240,190,.12)'; g.beginPath(); g.moveTo(148, 118); g.lineTo(172, 118); g.lineTo(186, 0); g.lineTo(134, 0); g.fill();
      for (let i = 0; i < 16; i++) { const q = ((now / 2400 + i / 16) % 1); R(`rgba(255,236,160,${1 - q})`, 150 + saRnd(i) * 20 + Math.sin(now / 400 + i) * 3, 118 - q * 100, 1, 1); }
    }
  },
};
function SA_FARM(o, nt) {
  const { g, sc, now, R, lin, glow, ch, spr, npc, aura, bird, me2, who } = o;
  g.fillStyle = nt ? lin(0, 118, [[0, '#070a20'], [1, '#26305a']]) : lin(0, 118, [[0, '#8ccaf0'], [.7, '#cfe6f4'], [1, '#fde2b4']]); g.fillRect(0, 0, 320, 118);
  if (nt) { for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255,255,255,${.25 + .5 * Math.abs(Math.sin(now / 700 + i * 1.3))})`; g.fillRect(Math.floor(saRnd(i) * 320), Math.floor(saRnd(i + 90) * 80), 1, 1); } glow(262, 32, 26, '230,230,255', .25); R('#f2f0d8', 256, 26, 12, 12); R('#f2f0d8', 254, 28, 16, 8); }
  else { glow(64, 70, 70, '255,230,160', .45); R('#fff4c0', 58, 62, 14, 14); R('#fff4c0', 56, 64, 18, 10); for (let i = 0; i < 4; i++) { const cx = ((i * 97 + now / 300) % 400) - 40, cy = 22 + i * 12; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(cx, cy, 20, 5, 0, 0, 7); g.ellipse(cx + 10, cy - 4, 11, 5, 0, 0, 7); g.ellipse(cx - 9, cy - 2, 8, 4, 0, 0, 7); g.fill(); } }
  const hill = (y0, a, f, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 120); for (let x = 0; x <= 320; x += 8) g.lineTo(x, y0 + Math.sin(x / f + a) * 6 + Math.sin(x / (f * .37) + a) * 2); g.lineTo(320, 120); g.fill(); };
  hill(90, 1, 60, nt ? '#1c2a3a' : '#9cc4a0'); for (let i = 0; i < 18; i++) R(nt ? '#16222e' : '#7aa880', saRnd(i) * 320, 92 + saRnd(i + 5) * 10, 3, 4);
  hill(104, 3, 44, nt ? '#1a3024' : '#78b070');
  g.fillStyle = nt ? lin(116, 180, [[0, '#22402a'], [1, '#18301e']]) : lin(116, 180, [[0, '#7cbe62'], [1, '#5a9e48']]); g.fillRect(0, 116, 320, 64);
  for (let i = 0; i < 70; i++) R(nt ? '#1a3420' : '#4e8e3e', saRnd(i) * 320, 118 + saRnd(i + 40) * 60, 1, 2 + (i % 2));
  // patika
  g.fillStyle = nt ? '#3a3a3a' : '#c8a878'; g.beginPath(); g.moveTo(84, 128); g.lineTo(104, 128); g.lineTo(196, 180); g.lineTo(140, 180); g.fill(); for (let i = 0; i < 12; i++) R(nt ? '#2e2e2e' : '#b09060', 100 + i * 7 + saRnd(i) * 10, 132 + i * 4, 3, 2);
  spr(PSPR.bld_farmhouse, 4, 132, .72);
  if (nt) glow(40, 112, 20, '255,210,120', .4);
  // kırık çit, yabani otlar, posta kutusu
  for (let i = 0; i < 7; i++) { const x = 238 + i * 12, lean = i === 3 ? 3 : 0; R(nt ? '#3a2e22' : '#8a6a44', x + lean, 120, 3, 14); if (i < 6 && i !== 3) R(nt ? '#3a2e22' : '#a07c50', x, 124, 12, 2); }
  R(nt ? '#3a2e22' : '#a07c50', 272, 134, 14, 2);
  for (let i = 0; i < 9; i++) { const x = 118 + saRnd(i + 3) * 120, y = 138 + saRnd(i + 8) * 34; if (x > 168 && x < 262 && y < 156) continue; for (let k = 0; k < 4; k++) R(nt ? '#18301a' : '#4a8a30', x + k * 2, y - 2 - (k % 2) * 3, 1, 4 + (k % 2) * 3); if (i % 3 === 0) R(nt ? '#8a8a6a' : '#f0e060', x + 3, y - 7, 2, 2); }
  R(nt ? '#2e2a26' : '#6a5a4a', 112, 116, 2, 14); R(nt ? '#4a3a3a' : '#b04a3a', 108, 110, 10, 7); R(nt ? '#3a2a2a' : '#8a3a2a', 108, 115, 10, 2);
  spr(PSPR.oak && PSPR.oak[0], 266, 124, 1.6); spr(PSPR.pine && PSPR.pine[1], 298, 124, 1.4);
  if (!nt) for (let i = 0; i < 3; i++) bird(((now / 30 + i * 18) % 380) - 30, 36 + i * 5 + Math.sin(now / 400 + i) * 2, Math.floor(now / 180 + i) % 2, '#3a3a4a');
  else for (let i = 0; i < 9; i++) { g.fillStyle = '#e8ff8a'; g.globalAlpha = .5 + .5 * Math.sin(now / 300 + i); g.fillRect(Math.round(160 + Math.sin(now / 900 + i * 2) * 80), Math.round(130 + Math.cos(now / 700 + i) * 20), 2, 2); g.globalAlpha = 1; }
  const px = 182, py = 106;
  aura(px, py);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(px + 16, py + 47, 11, 3, 0, 0, 7); if (sc.who) g.ellipse(px + 58, py + 47, 11, 3, 0, 0, 7); g.fill();
  ch(me2, px, py, sc.who ? 2 : 0, 0); if (sc.who) ch(npc(sc.who), px + 42, py, 1, 0);
  if (who === 'k' && !nt) { g.fillStyle = 'rgba(8,4,14,.35)'; g.beginPath(); g.ellipse(px + 4, py + 47, 18, 3, 0, 0, 7); g.fill(); }
}
try { DARK_BG.add('portal'); DARK_BG.add('exitgate'); FOG_BG.add('exitgate'); } catch (e) { }
