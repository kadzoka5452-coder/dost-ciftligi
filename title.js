'use strict';
/* =========================================================
   Başlangıç ekranı (animasyonlu), ayarlar ve yapımcı
   ========================================================= */
const SET_KEY = 'dc_set_v1';
const SETTINGS = { gq: 2, zoom: 0, ui: 'n', minimap: true, names: true, weather: true, vibe: true, auto: false };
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
  const gq = document.createElement('div'); gq.className = 'seg';
  for (const [v, tx] of [[1, 'Hızlı'], [2, 'Dengeli'], [3, 'Yüksek']]) { const b = document.createElement('button'); b.textContent = tx; b.className = (SETTINGS.gq || 2) === v ? 'on' : ''; b.onclick = () => { SETTINGS.gq = v; SETTINGS.gqUser = 1; saveSettings(); resize(); openSettings(); }; gq.appendChild(b); }
  row('⚡ Grafik kalitesi', gq, 'Oyun takılıyorsa Hızlı seç (FPS artar)');
  row('🗺️ Mini harita', tog('minimap'));
  row('🏷️ İsimleri göster', tog('names'), 'Karakterlerin üstündeki isimler');
  row('🌧️ Hava efektleri', tog('weather'), 'Yağmur, kar, yaprak efektleri');
  const vol = (key, label) => { const b = document.createElement('div'); b.className = 'zoomBox'; const s = document.createElement('input'); s.type = 'range'; s.min = 0; s.max = 1; s.step = .05; s.value = SETTINGS[key]; const v = document.createElement('span'); v.className = 'zv'; v.textContent = Math.round(SETTINGS[key] * 100) + '%'; s.oninput = () => { SETTINGS[key] = +s.value; v.textContent = Math.round(SETTINGS[key] * 100) + '%'; saveSettings(); if (typeof setVolumes === 'function') setVolumes(); }; s.onchange = () => { if (typeof sfx === 'function') sfx(key === 'sfx' ? 'pickup' : 'click'); }; b.append(s, v); row(label, b); };
  vol('sfx', '🔊 Efekt sesi'); vol('amb', '🌿 Ortam sesi'); vol('mus', '🎵 Müzik');
  row('📳 Titreşim', tog('vibe'));
  row('⚔️ Otomatik saldırı', tog('auto'), 'Silahın varsa yakındaki canavara kendiliğinden vurur');
  if (typeof backupRow === 'function') backupRow(row);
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
  const dt = Math.max(0, Math.min(.05, (t - tLast) / 1000)); tLast = t; tAnim += dt;
  const c = TCV(), dpr = Math.min(2, devicePixelRatio || 1), W2 = Math.round(innerWidth * dpr), H2 = Math.round(innerHeight * dpr);
  if (c.width !== W2 || c.height !== H2) { c.width = W2; c.height = H2; }
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const S = Math.max(1, Math.round(Math.min(H2 / 300, W2 / 210))), groundY = H2 * .74;
  // gökyüzü
  const sky = g.createLinearGradient(0, 0, 0, groundY); sky.addColorStop(0, '#5fb4ea'); sky.addColorStop(.7, '#a8dcf6'); sky.addColorStop(1, '#ffe8c0');
  g.fillStyle = sky; g.fillRect(0, 0, W2, H2);
  // güneş
  const sx = W2 * .78, sy = H2 * .2 + Math.sin(tAnim * .4) * 4 * dpr;
  const glow = g.createRadialGradient(sx, sy, 0, sx, sy, 90 * dpr); glow.addColorStop(0, 'rgba(255,240,170,.9)'); glow.addColorStop(1, 'rgba(255,240,170,0)');
  g.fillStyle = glow; g.fillRect(sx - 90 * dpr, sy - 90 * dpr, 180 * dpr, 180 * dpr);
  g.fillStyle = '#fff2a0'; g.beginPath(); g.arc(sx, sy, 26 * dpr, 0, 7); g.fill();
  // bulutlar
  while (tClouds.length < 6) tClouds.push({ x: Math.random() * W2, y: H2 * (.06 + Math.random() * .3), s: .5 + Math.random() * .8, w: 60 + Math.random() * 80 });
  g.fillStyle = 'rgba(255,255,255,.92)';
  for (const cl of tClouds) {
    cl.x += cl.s * 12 * dpr * dt; if (cl.x - cl.w * dpr > W2) { cl.x = -cl.w * 2 * dpr; cl.y = H2 * (.06 + Math.random() * .3); }
    const w = cl.w * dpr; for (const [ox, oy, r] of [[0, 0, .32], [.28, -.12, .3], [.55, 0, .28], [.3, .08, .3]]) { g.beginPath(); g.arc(cl.x + ox * w, cl.y + oy * w, r * w * .6, 0, 7); g.fill(); }
  }
  // tepeler (paralaks)
  const hill = (col, base, amp, freq, spd) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H2); for (let x = 0; x <= W2; x += 8 * dpr) g.lineTo(x, base + Math.sin(x / (freq * dpr) + tAnim * spd) * amp * dpr + Math.sin(x / (freq * .37 * dpr)) * amp * .4 * dpr); g.lineTo(W2, H2); g.closePath(); g.fill(); };
  hill('#7fb8a0', groundY - 70 * dpr, 18, 160, .02); hill('#5f9e5a', groundY - 35 * dpr, 14, 110, .04);
  // zemin
  g.fillStyle = '#74b843'; g.fillRect(0, groundY, W2, H2 - groundY);
  g.fillStyle = '#5a9a34'; for (let i = 0; i < W2 / (10 * dpr); i++) { const x = (i * 37 * dpr) % W2, y = groundY + ((i * 53) % Math.max(1, (H2 - groundY))); g.fillRect(x, y, S, S * 2); }
  g.fillStyle = '#cfa064'; g.fillRect(0, groundY + 34 * S * .6, W2, 10 * S); g.fillStyle = '#b78849'; for (let x = 0; x < W2; x += 23 * S) g.fillRect(x, groundY + 34 * S * .6 + 4 * S, 3 * S, S);
  const draw = (sp, x, y) => { if (sp) g.drawImage(sp, Math.round(x), Math.round(y - sp.height * S), sp.width * S, sp.height * S); };
  // ağaçlar ve ev
  if (typeof PSPR !== 'undefined' && PSPR.oak) {
    const cx = W2 / 2, sw = Math.sin(tAnim * 1.2) * S * .6;
    for (const [dx, k, v] of [[-.47, 'pine', 0], [-.08, 'oak', 1], [.02, 'pine', 2], [.38, 'oak', 2], [.44, 'pine', 1], [.49, 'oak', 0]]) { const sp = PSPR[k][v % PSPR[k].length]; draw(sp, cx + dx * W2 - sp.width * S / 2 + (k === 'oak' ? sw : 0), groundY + 6 * S); }
    const hs = PSPR.bld_farmhouse, hx = W2 * .2 - hs.width * S / 2; draw(hs, hx, groundY + 12 * S);
    // duman
    for (let i = 0; i < 4; i++) { const tt = ((tAnim + i * .9) % 3.6 + 3.6) % 3.6; g.fillStyle = `rgba(240,240,240,${.5 * (1 - tt / 3.6)})`; g.beginPath(); g.arc(hx + hs.width * S - 22 * S + Math.sin(tt * 2 + i) * 3 * S, groundY + 12 * S - hs.height * S + 6 * S - tt * 9 * S, (2 + tt * 1.3) * S, 0, 7); g.fill(); }
    // ekinlerin arkasında ahır
    if (PSPR.bld_barn) { const bs = PSPR.bld_barn; draw(bs, W2 * .6 + 45 * S - bs.width * S / 2, groundY + 22 * S); }
    // tavukların yanında sırtüstü yatan keçi (bacaklar havada)
    if (SPR.goat) { const gs = SPR.goat[Math.abs(Math.floor(tAnim * 5)) % 2] || SPR.goat[0], gx = W2 * .42 - 26 * S, gy = groundY + 24 * S; g.save(); g.translate(Math.round(gx), Math.round(gy - gs.height * S / 2 + 4 * S)); g.rotate(Math.sin(tAnim * 1.6) * .08); g.scale(1, -1); g.drawImage(gs, Math.round(-gs.width * S / 2), Math.round(-gs.height * S / 2), gs.width * S, gs.height * S); g.restore(); }
    // ürünler
    for (let i = 0; i < 6; i++) { const cs = SPR.crop[['carrot', 'pumpkin', 'straw', 'corn', 'carrot', 'potato'][i]][4]; if (cs) g.drawImage(cs, Math.round(W2 * .6 + i * 15 * S), Math.round(groundY + 30 * S - 24 * S), 16 * S, 24 * S); }
    // tavuklar
    for (let i = 0; i < 3; i++) { const fx = W2 * .42 + i * 22 * S + Math.sin(tAnim * .8 + i * 2) * 10 * S, fr = Math.floor(tAnim * 6 + i) % 2, dirR = Math.cos(tAnim * .8 + i * 2) > 0; draw((dirR ? SPR.chickenR : SPR.chicken)[fr], fx, groundY + 24 * S); }
    // yürüyen çiftçi
    const walkX = ((tAnim * 22 * S) % (W2 + 60 * S)) - 30 * S, fr = [0, 1, 0, 2][Math.floor(tAnim * 8) % 4];
    const look = (typeof prof !== 'undefined' && prof.look) || (typeof DEFAULT_LOOK !== 'undefined' ? DEFAULT_LOOK : { shirt: '#3498db', hat: 'straw' });
    g.drawImage(charSpr(look, 2, fr), Math.round(walkX), Math.round(groundY + 36 * S - (fr ? S : 0) - 24 * S), 16 * S, 24 * S);
    draw(SPR.dog && SPR.dogR[Math.floor(tAnim * 8) % 2], walkX - 22 * S, groundY + 36 * S);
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
