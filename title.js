'use strict';
/* =========================================================
   Başlangıç ekranı (animasyonlu), ayarlar ve yapımcı
   ========================================================= */
const SET_KEY = 'dc_set_v1';
const SETTINGS = { zoom: 0, ui: 'n', minimap: true, names: true, weather: true, vibe: true, auto: false };
try { Object.assign(SETTINGS, JSON.parse(localStorage.getItem(SET_KEY)) || {}); } catch (e) { }
function saveSettings() { localStorage.setItem(SET_KEY, JSON.stringify(SETTINGS)); }
function applySettings() {
  document.body.classList.toggle('ui-s', SETTINGS.ui === 's');
  document.body.classList.toggle('ui-l', SETTINGS.ui === 'l');
  const mini = document.getElementById('mini'); if (mini) mini.classList.toggle('off', !SETTINGS.minimap);
  if (typeof resize === 'function' && typeof cv !== 'undefined') resize();
  if (typeof lockLandscape === 'function') { lockLandscape(); orientCheck(); }
}
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function toggleFullscreen() {
  const el = document.documentElement;
  try {
    if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => fsHelp());
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else fsHelp();
  } catch (e) { fsHelp(); }
}
function fsHelp() { toast('Bu tarayıcı tam ekranı desteklemiyor. Tarayıcı menüsünden "Ana ekrana ekle" dersen oyun tam ekran açılır.'); }
document.addEventListener('fullscreenchange', () => { if (!document.getElementById('settings').classList.contains('hidden')) openSettings(); });

// ---------- Ayarlar penceresi ----------
function openSettings() {
  const R = document.getElementById('setRows'); R.innerHTML = '';
  const row = (label, el, hint) => { const d = document.createElement('div'); d.className = 'setRow'; d.innerHTML = `<div><b>${label}</b>${hint ? `<small>${hint}</small>` : ''}</div>`; d.appendChild(el); R.appendChild(d); };
  const tog = (key, onT = 'Açık', offT = 'Kapalı') => { const b = document.createElement('button'); b.className = 'tg' + (SETTINGS[key] ? ' on' : ''); b.textContent = SETTINGS[key] ? onT : offT; b.onclick = () => { SETTINGS[key] = !SETTINGS[key]; saveSettings(); applySettings(); openSettings(); }; return b; };
  const fs = document.createElement('button'); fs.className = 'tg' + (isFull() ? ' on' : ''); fs.textContent = isFull() ? 'Açık' : 'Kapalı'; fs.onclick = toggleFullscreen;
  row('🖥️ Tam ekran', fs, 'iPhone\'da "Ana ekrana ekle" kullan');
  row('📱 Yatay ekran kilidi', tog('land'), 'Tam ekranda telefonu yan tutunca döndürmeyi kilitler');
  const zw = document.createElement('div'); zw.className = 'zoomBox';
  const zl = document.createElement('span'); zl.className = 'zv';
  const zs = document.createElement('input'); zs.type = 'range'; zs.min = -3; zs.max = 3; zs.step = 1; zs.value = SETTINGS.zoom;
  const zt = () => { zl.textContent = SETTINGS.zoom === 0 ? 'Otomatik' : (SETTINGS.zoom > 0 ? '+' : '') + SETTINGS.zoom; };
  zs.oninput = () => { SETTINGS.zoom = +zs.value; zt(); saveSettings(); applySettings(); }; zt();
  zw.append('🔍−', zs, '🔍+', zl);
  row('Yakınlaştırma', zw, 'Kamera ne kadar yakın olsun');
  const ui = document.createElement('div'); ui.className = 'seg';
  for (const [v, t] of [['s', 'Küçük'], ['n', 'Normal'], ['l', 'Büyük']]) { const b = document.createElement('button'); b.textContent = t; b.className = SETTINGS.ui === v ? 'on' : ''; b.onclick = () => { SETTINGS.ui = v; saveSettings(); applySettings(); openSettings(); }; ui.appendChild(b); }
  row('Arayüz boyutu', ui, 'Tuşlar ve çubuklar');
  row('🗺️ Mini harita', tog('minimap'));
  row('🏷️ İsimleri göster', tog('names'), 'Karakterlerin üstündeki isimler');
  row('🌧️ Hava efektleri', tog('weather'), 'Yağmur, kar, yaprak efektleri');
  const vol = (key, label) => { const b = document.createElement('div'); b.className = 'zoomBox'; const s = document.createElement('input'); s.type = 'range'; s.min = 0; s.max = 1; s.step = .05; s.value = SETTINGS[key]; const v = document.createElement('span'); v.className = 'zv'; v.textContent = Math.round(SETTINGS[key] * 100) + '%'; s.oninput = () => { SETTINGS[key] = +s.value; v.textContent = Math.round(SETTINGS[key] * 100) + '%'; saveSettings(); if (typeof setVolumes === 'function') setVolumes(); }; s.onchange = () => { if (typeof sfx === 'function') sfx(key === 'sfx' ? 'pickup' : 'click'); }; b.append(s, v); row(label, b); };
  vol('sfx', '🔊 Efekt sesi'); vol('amb', '🌿 Ortam sesi'); vol('mus', '🎵 Müzik');
  row('📳 Titreşim', tog('vibe'));
  row('⚔️ Otomatik saldırı', tog('auto'), 'Silahın varsa yakındaki canavara kendiliğinden vurur');
  document.getElementById('settings').classList.remove('hidden');
}

// ---------- Başlangıç ekranı ----------
let titleOn = false, tLast = 0, tAnim = 0;
const TCV = () => document.getElementById('titleCv');
function showTitle() {
  document.getElementById('title').classList.remove('hidden');
  document.getElementById('menu').classList.add('hidden');
  if (!titleOn) { titleOn = true; tLast = performance.now(); requestAnimationFrame(titleFrame); }
}
function hideTitle() { titleOn = false; document.getElementById('title').classList.add('hidden'); }
const petals = [], tClouds = [];
function titleFrame(t) {
  if (!titleOn) return;
  const dt = Math.min(.05, (t - tLast) / 1000); tLast = t; tAnim += dt;
  const c = TCV(), dpr = Math.min(2, devicePixelRatio || 1), W2 = Math.round(innerWidth * dpr), H2 = Math.round(innerHeight * dpr);
  if (c.width !== W2 || c.height !== H2) { c.width = W2; c.height = H2; }
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const S = Math.max(1, Math.round(Math.min(H2 / 300, W2 / 210))), groundY = H2 * .74;
  const P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const draw = (sp, x, y, sc = S) => { if (sp) g.drawImage(sp, Math.round(x - sp.width * sc / 2), Math.round(y - sp.height * sc), Math.round(sp.width * sc), Math.round(sp.height * sc)); };
  // gökyüzü: sabah altın saati
  const sky = g.createLinearGradient(0, 0, 0, groundY); sky.addColorStop(0, '#3f86d6'); sky.addColorStop(.55, '#8cc8f0'); sky.addColorStop(.85, '#ffd9a8'); sky.addColorStop(1, '#ffc58a');
  g.fillStyle = sky; g.fillRect(0, 0, W2, H2);
  const sx = W2 * .5, sy = groundY - 150 * dpr + Math.sin(tAnim * .3) * 3 * dpr;
  const glow = g.createRadialGradient(sx, sy, 0, sx, sy, 220 * dpr); glow.addColorStop(0, 'rgba(255,236,170,.95)'); glow.addColorStop(.25, 'rgba(255,220,150,.45)'); glow.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W2, H2);
  g.fillStyle = '#fff5c8'; g.beginPath(); g.arc(sx, sy, 34 * dpr, 0, 7); g.fill();
  // güneş ışınları
  g.save(); g.translate(sx, sy); g.rotate(tAnim * .05); g.fillStyle = 'rgba(255,240,190,.12)'; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-30 * dpr, -W2); g.lineTo(30 * dpr, -W2); g.fill(); } g.restore();
  // bulutlar
  while (tClouds.length < 7) tClouds.push({ x: Math.random() * W2, y: H2 * (.05 + Math.random() * .28), s: .4 + Math.random() * .7, w: 50 + Math.random() * 90 });
  for (const cl of tClouds) {
    cl.x += cl.s * 10 * dpr * dt; if (cl.x - cl.w * dpr > W2) { cl.x = -cl.w * 2 * dpr; cl.y = H2 * (.05 + Math.random() * .28); }
    const w = cl.w * dpr; for (const [col, dy] of [['rgba(255,214,190,.8)', .06], ['rgba(255,255,255,.95)', 0]]) { g.fillStyle = col; for (const [ox, oy, r] of [[0, 0, .3], [.26, -.13, .3], [.52, 0, .27], [.28, .06, .3]]) { g.beginPath(); g.arc(cl.x + ox * w, cl.y + (oy + dy) * w, r * w * .6, 0, 7); g.fill(); } }
  }
  // uzak dağlar (karlı)
  g.fillStyle = '#8fa6c8'; g.beginPath(); g.moveTo(0, groundY);
  const peaks = [[0, .62], [.12, .42], [.24, .56], [.36, .38], [.5, .55], [.64, .4], [.78, .52], [.9, .36], [1, .5]];
  for (const [px, py] of peaks) g.lineTo(px * W2, groundY - (1 - py) * 160 * dpr); g.lineTo(W2, groundY); g.fill();
  g.fillStyle = '#eef3fb'; for (const [px, py] of peaks) if (py < .45) { const X = px * W2, Y = groundY - (1 - py) * 160 * dpr; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 22 * dpr, Y + 20 * dpr); g.lineTo(X - 8 * dpr, Y + 16 * dpr); g.lineTo(X + 4 * dpr, Y + 22 * dpr); g.lineTo(X + 22 * dpr, Y + 20 * dpr); g.fill(); }
  // Yeşiltepe: ortadaki büyük yeşil tepe
  const hillTop = groundY - 120 * dpr, hc = W2 * .52, hw = Math.max(W2 * .34, 260 * dpr);
  const hillY = x => { const u = (x - hc) / hw; return Math.abs(u) > 1.6 ? groundY : hillTop + (groundY - hillTop) * Math.min(1, u * u * .55 + Math.max(0, Math.abs(u) - 1) * .2); };
  g.fillStyle = '#6fae54'; g.beginPath(); g.moveTo(0, groundY); for (let x = 0; x <= W2; x += 4 * dpr) g.lineTo(x, hillY(x)); g.lineTo(W2, groundY); g.fill();
  g.fillStyle = '#88c65e'; g.beginPath(); g.moveTo(0, groundY); for (let x = 0; x <= W2; x += 4 * dpr) g.lineTo(x, hillY(x) + 6 * dpr); g.lineTo(W2, groundY); g.fill();
  // tepedeki kıvrımlı yol
  g.strokeStyle = '#e2c08a'; g.lineWidth = 5 * dpr; g.beginPath(); for (let k = 0; k <= 30; k++) { const v = k / 30, y = groundY - (groundY - hillTop - 8 * dpr) * v, x = hc + Math.sin(v * 9) * hw * .22 * (1 - v); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  // tepe üstünde yel değirmeni (dönen kanatlar)
  if (typeof PSPR !== 'undefined' && PSPR.windmill) {
    const wsc = S * .5, wx = hc + 4 * dpr, wy = hillTop + 10 * dpr; draw(PSPR.windmill, wx, wy, wsc);
    const bx = wx, by = wy - PSPR.windmill.height * wsc * .72; g.save(); g.translate(bx, by); g.rotate(tAnim * .8);
    for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); P(-1.5 * wsc, 0, 3 * wsc, 26 * wsc, '#6e4220'); P(1.5 * wsc, 6 * wsc, 7 * wsc, 18 * wsc, '#f2e6cc'); P(1.5 * wsc, 6 * wsc, 7 * wsc, 1 * wsc, '#c9b48e'); }
    g.restore(); P(bx - 2 * wsc, by - 2 * wsc, 4 * wsc, 4 * wsc, '#3a2a1a');
  }
  // tepe yamacındaki köy evleri (uzaktakiler küçük)
  if (typeof PSPR !== 'undefined' && PSPR.bld_house_blue) {
    const far = S * .26;
    for (const [dx, k] of [[-.62, 'bld_house_purple'], [-.3, 'bld_townhall'], [.34, 'bld_house_green'], [.68, 'bld_inn']]) { const x = hc + dx * hw; draw(PSPR[k], x, hillY(x) + 14 * dpr, far); }
    for (const [dx, k, v] of [[-.85, 'pine', 0], [-.48, 'oak', 2], [.12, 'pine', 1], [.52, 'oak', 4], [.86, 'pine', 2], [-.12, 'oak', 5]]) { const x = hc + dx * hw, sp = PSPR[k][v % PSPR[k].length]; draw(sp, x, hillY(x) + 8 * dpr, far); }
  }
  // ön zemin
  const fg = g.createLinearGradient(0, groundY, 0, H2); fg.addColorStop(0, '#7cc04c'); fg.addColorStop(1, '#5a9a36');
  g.fillStyle = fg; g.fillRect(0, groundY, W2, H2 - groundY);
  for (let i = 0; i < W2 / (7 * dpr); i++) { const x = (i * 41 * dpr) % W2, y = groundY + 6 * dpr + ((i * 67) % Math.max(1, H2 - groundY - 6 * dpr)); P(x, y, S, S * 2, '#4f8f2e'); if (i % 5 === 0) { P(x + 3 * S, y, S * 1.5, S * 1.5, ['#ff8fb8', '#ffe066', '#ffffff', '#b58cff'][i % 4]); } }
  // gölet (sağ) — yansımalı
  const pdx = W2 * .82, pdy = groundY + (H2 - groundY) * .55, prx = Math.min(W2 * .16, 150 * dpr), pry = prx * .28;
  g.fillStyle = '#4a7a3a'; g.beginPath(); g.ellipse(pdx, pdy + 3 * dpr, prx + 5 * dpr, pry + 5 * dpr, 0, 0, 7); g.fill();
  g.fillStyle = '#4fa3e0'; g.beginPath(); g.ellipse(pdx, pdy, prx, pry, 0, 0, 7); g.fill();
  g.fillStyle = '#8fd0ff'; for (let i = 0; i < 4; i++) { const ox = Math.sin(tAnim * .7 + i * 1.7) * prx * .5; P(pdx + ox - 10 * dpr, pdy - pry * .4 + i * pry * .3, 20 * dpr, 1.5 * dpr, '#bfe6ff'); }
  g.fillStyle = '#3f9a4a'; for (const a of [-.7, .55]) { g.beginPath(); g.ellipse(pdx + a * prx, pdy + Math.sin(a * 3) * pry * .3, 9 * dpr, 4 * dpr, 0, 0, 7); g.fill(); }
  P(pdx + .55 * prx - 1 * dpr, pdy - 3 * dpr, 3 * dpr, 3 * dpr, '#ff9ec4');
  // ördek
  { const dxk = pdx + Math.sin(tAnim * .4) * prx * .6, dyk = pdy - pry * .15; P(dxk - 5 * S, dyk - 3 * S, 8 * S, 4 * S, '#f5f5f5'); P(dxk + 1 * S, dyk - 6 * S, 4 * S, 4 * S, '#f5f5f5'); P(dxk + 4 * S, dyk - 5 * S, 2 * S, 1.2 * S, '#ffa01a'); P(dxk + 2.5 * S, dyk - 5.5 * S, .8 * S, .8 * S, '#000'); }
  // ahşap çit (yolun gerisinde)
  const fenceY = groundY + 22 * S;
  for (let x = -((tAnim * 0) % (16 * S)); x < W2 * .66; x += 16 * S) { P(x + 6 * S, fenceY - 12 * S, 3 * S, 13 * S, '#b07a42'); P(x + 6 * S, fenceY - 12 * S, 1 * S, 13 * S, '#d09a5a'); P(x, fenceY - 9 * S, 16 * S, 2 * S, '#b07a42'); P(x, fenceY - 4 * S, 16 * S, 2 * S, '#b07a42'); P(x, fenceY - 9 * S, 16 * S, .7 * S, '#d09a5a'); }
  // toprak yol
  const roadY = groundY + 30 * S; P(0, roadY, W2, 9 * S, '#d9b07a'); P(0, roadY, W2, 1.5 * S, '#e8c896'); P(0, roadY + 8 * S, W2, 1 * S, '#b88a52');
  for (let x = 0; x < W2; x += 19 * S) P(x + (x * 7) % (9 * S), roadY + 3 * S + (x % 3) * S, 2 * S, S, '#b88a52');
  if (typeof PSPR !== 'undefined' && PSPR.oak) {
    const sw = Math.sin(tAnim * 1.2) * S * .6;
    // ön planda çiftlik evi (solda) ve meyve/çiçek ağaçları
    const hs = PSPR.bld_farmhouse2 || PSPR.bld_farmhouse, hx = W2 * .13; draw(hs, hx, fenceY - 2 * S, S * .62);
    for (let i = 0; i < 4; i++) { const tt = ((tAnim + i * .9) % 3.6 + 3.6) % 3.6; g.fillStyle = `rgba(245,245,245,${.5 * (1 - tt / 3.6)})`; g.beginPath(); g.arc(hx + hs.width * S * .45 * .62 - 14 * S + Math.sin(tt * 2 + i) * 3 * S, fenceY - 2 * S - hs.height * S * .62 + 3 * S - tt * 9 * S, (2 + tt * 1.3) * S, 0, 7); g.fill(); }
    const trees = [[.02, 'sakura', 0], [.34, 'blossom', 0], [.42, 'oak', 1], [.6, 'blossom', 1], [.97, 'sakura', 1]];
    for (const [dx, k, v] of trees) { const arr = PSPR[k] || PSPR.oak, sp = arr[v % arr.length]; draw(sp, dx * W2 + sw, fenceY + 2 * S); }
    if (PSPR.well) draw(PSPR.well, W2 * .5, fenceY + 1 * S);
    if (PSPR.mailbox) draw(PSPR.mailbox, W2 * .28, fenceY + 2 * S);
    if (PSPR.bush) { draw(PSPR.bush, W2 * .66, fenceY + 3 * S); draw(PSPR.bush, W2 * .7, fenceY + 4 * S); }
    // ön sırada çiçek tarhı
    for (let i = 0; i < 9; i++) { const fx = W2 * .55 + i * 9 * S, fy = roadY + 18 * S + (i % 2) * 3 * S; P(fx, fy - 4 * S, S, 4 * S, '#3f8a3a'); P(fx - S, fy - 6 * S, 3 * S, 3 * S, ['#ff6b8b', '#ffd23a', '#ffffff', '#b58cff'][i % 4]); P(fx, fy - 5 * S, S, S, '#ffe9a0'); }
    // tavuklar
    for (let i = 0; i < 3; i++) { const fx = W2 * .36 + i * 22 * S + Math.sin(tAnim * .8 + i * 2) * 10 * S, fr = Math.floor(tAnim * 6 + i) % 2, dirR = Math.cos(tAnim * .8 + i * 2) > 0; draw((dirR ? SPR.chickenR : SPR.chicken)[fr], fx, roadY + 22 * S); }
    // yolda yürüyen çiftçi ve köpeği
    const walkX = ((tAnim * 22 * S) % (W2 + 60 * S)) - 30 * S, fr = [0, 1, 0, 2][Math.floor(tAnim * 8) % 4];
    const look = (typeof prof !== 'undefined' && prof.look) || (typeof DEFAULT_LOOK !== 'undefined' ? DEFAULT_LOOK : { shirt: '#3498db', hat: 'straw' });
    g.fillStyle = '#0003'; g.beginPath(); g.ellipse(walkX + 8 * S, roadY + 7 * S, 6 * S, 1.6 * S, 0, 0, 7); g.fill();
    g.drawImage(charSpr(look, 2, fr), Math.round(walkX), Math.round(roadY + 7 * S - (fr ? S : 0) - 24 * S), 16 * S, 24 * S);
    if (SPR.dogR) draw(SPR.dogR[Math.floor(tAnim * 8) % 2], walkX - 14 * S, roadY + 8 * S);
  }
  // uçuşan çiçek yaprakları
  while (petals.length < 26) petals.push({ x: Math.random() * W2, y: Math.random() * H2, s: .4 + Math.random(), p: Math.random() * 6, c: ['#ffc0d8', '#ff9ec4', '#ffffff', '#ffe08a'][Math.floor(Math.random() * 4)] });
  for (const pt of petals) {
    pt.x += pt.s * 30 * dpr * dt; pt.y += (14 + Math.sin(tAnim * 2 + pt.p) * 10) * dpr * dt;
    if (pt.x > W2 + 10 || pt.y > H2 + 10) { pt.x = -10; pt.y = Math.random() * H2 * .7; }
    g.save(); g.translate(pt.x, pt.y); g.rotate(tAnim * 2 + pt.p); g.fillStyle = pt.c; g.fillRect(-2 * dpr, -1.2 * dpr, 4 * dpr, 2.4 * dpr); g.restore();
  }
  // hafif karartma (yazılar okunsun)
  const vg = g.createLinearGradient(0, 0, 0, H2); vg.addColorStop(0, 'rgba(0,0,0,.18)'); vg.addColorStop(.45, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.25)');
  g.fillStyle = vg; g.fillRect(0, 0, W2, H2);
  requestAnimationFrame(titleFrame);
}
function initTitle() {
  document.getElementById('tPlay').onclick = () => { hideTitle(); document.getElementById('menu').classList.remove('hidden'); refreshMenu(); };
  document.getElementById('tSettings').onclick = openSettings;
  try { const sv = JSON.parse(localStorage.getItem('dc_world_v2') || 'null'); const el = document.getElementById('tSave'); if (sv && sv.day && el) el.textContent = `· ${['İlkbahar', 'Yaz', 'Sonbahar', 'Kış'][Math.floor((sv.day - 1) / 28) % 4]} ${(sv.day - 1) % 28 + 1}`; } catch (e) { }
  document.getElementById('tCredits').onclick = () => document.getElementById('credits').classList.remove('hidden');
  document.getElementById('setClose').onclick = () => document.getElementById('settings').classList.add('hidden');
  document.getElementById('credClose').onclick = () => document.getElementById('credits').classList.add('hidden');
  document.getElementById('menuBack').onclick = showTitle;
  document.getElementById('pauseSet').onclick = openSettings;
  applySettings();
  showTitle();
}
