'use strict';
/* =========================================================
   Erişilebilirlik ve kontroller
   - Gamepad: sol çubuk/yön tuşları yürür, A eylem, B kapat,
     X çanta, Y ifadeler, LB/RB eşya, Start menü, Select harita.
   - Tuş atama: eylem, çanta, sohbet, harita, ifade tuşları.
   - Yazı boyutu, renk körlüğü modları (SVG renk matrisleri).
   - Fotoğraf modu: arayüzsüz ekran görüntüsü (F2).
   ========================================================= */
if (SETTINGS.txt === undefined) SETTINGS.txt = 'n';
if (SETTINGS.cb === undefined) SETTINGS.cb = 'off';
if (!SETTINGS.keys) SETTINGS.keys = {};
const KEY_DEF = [['act', 'Eylem / etkileşim', 'e'], ['inv', 'Çanta', 'i'], ['chat', 'Sohbet', 't'], ['map', 'Harita', 'm'], ['emo', 'İfadeler', 'g']];
// ---------------- yazı boyutu ve renk körlüğü ----------------
function a11yApply() {
  document.body.classList.toggle('txt-l', SETTINGS.txt === 'l'); document.body.classList.toggle('txt-xl', SETTINGS.txt === 'xl');
  if (!$('cbFilters')) {
    const d = document.createElement('div'); d.id = 'cbFilters'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML = `<svg width="0" height="0"><filter id="cb-deu"><feColorMatrix type="matrix" values="1 0 0 0 0  -0.438 1.438 0 0 0  0.262 -0.562 1.3 0 0  0 0 0 1 0"/></filter><filter id="cb-pro"><feColorMatrix type="matrix" values="1 0 0 0 0  -0.255 1.255 0 0 0  0.303 -0.545 1.242 0 0  0 0 0 1 0"/></filter><filter id="cb-tri"><feColorMatrix type="matrix" values="1 0 0 0 0  0.035 1.532 -0.567 0 0  0.035 -0.51 1.475 0 0  0 0 0 1 0"/></filter><filter id="cb-hc"><feComponentTransfer><feFuncR type="linear" slope="1.25" intercept="-0.1"/><feFuncG type="linear" slope="1.25" intercept="-0.1"/><feFuncB type="linear" slope="1.25" intercept="-0.1"/></feComponentTransfer></filter></svg>`;
    document.body.appendChild(d);
  }
  // düzeltme (daltonizasyon) matrisleri: karışan renkleri ayırt edilebilir tonlara kaydırır
  const f = { off: '', deu: 'url(#cb-deu)', pro: 'url(#cb-pro)', tri: 'url(#cb-tri)', hc: 'url(#cb-hc)' }[SETTINGS.cb] || '';
  const cv = $('c'); if (cv) cv.style.filter = f;
}
addEventListener('load', () => setTimeout(a11yApply, 300));
// ---------------- tuş atama ----------------
const keyOf = id => (SETTINGS.keys[id] || KEY_DEF.find(k => k[0] === id)[2]).toLowerCase();
addEventListener('keydown', e => {
  if (e.__remap || !e.key || e.key.length !== 1) return;
  const tag = document.activeElement && document.activeElement.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  const k = e.key.toLowerCase();
  for (const [id, , def] of KEY_DEF) {
    const bound = keyOf(id);
    if (bound === def) continue;
    if (k === bound) { e.stopImmediatePropagation(); e.preventDefault(); const ev = new KeyboardEvent('keydown', { key: def, bubbles: true }); ev.__remap = 1; dispatchEvent(ev); return; }
    if (k === def) { e.stopImmediatePropagation(); return; } // varsayılan tuş başka işe atandıysa eski işi yapmasın
  }
}, true);
// ---------------- gamepad ----------------
const GP = { prev: [], on: false, axisKeys: { w: 0, a: 0, s: 0, d: 0 }, rep: 0 };
function gpTopModal() { return document.querySelector('.modal:not(.hidden):not(#dayScreen)'); }
function gpClose() {
  const m = gpTopModal(); if (!m) return false;
  const x = m.querySelector('#fr2X, .pzX, .wmX, #lfX, #ch2Close, #arc2Close, #bj2Close, [id$="Close"], .big'); if (x) { x.click(); return true; }
  m.classList.add('hidden'); return true;
}
function gpPoll() {
  requestAnimationFrame(gpPoll);
  const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; const p = pads[0];
  if (!p) { if (GP.on) { GP.on = false; for (const k of 'wasd') keys[k] = false; } return; }
  if (!GP.on) { GP.on = true; toast('🎮 Gamepad bağlandı: A eylem · B geri · X çanta · Y ifadeler · Start menü'); }
  if (typeof running === 'undefined' || !running) return;
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0, dz = .35, b = i => !!(p.buttons[i] && p.buttons[i].pressed);
  const modal = !!gpTopModal();
  const mv = { a: ax < -dz || b(14), d: ax > dz || b(15), w: ay < -dz || b(12), s: ay > dz || b(13) };
  for (const k of 'wasd') { if (modal) keys[k] = false; else if (mv[k] !== !!GP.axisKeys[k]) { keys[k] = mv[k]; GP.axisKeys[k] = mv[k]; } }
  const pressed = i => b(i) && !GP.prev[i];
  if (pressed(0)) { if (modal) { const f = document.activeElement; if (f && f.tagName === 'BUTTON') f.click(); } else doAction(); }
  if (pressed(1)) { if (!gpClose() && typeof dlg !== 'undefined' && dlg) dialogAdvance(); }
  if (pressed(2)) toggleInv();
  if (pressed(3) && !modal) toggleEmotes();
  if (pressed(9)) togglePause();
  if (pressed(8) && !modal) openWorldMap();
  if (pressed(4)) selectSlot((selIdx + HOT_N - 1) % HOT_N);
  if (pressed(5)) selectSlot((selIdx + 1) % HOT_N);
  // pencerelerde yön tuşlarıyla düğmeler arası gezin
  if (modal && (pressed(12) || pressed(13) || pressed(14) || pressed(15))) {
    const btns = [...gpTopModal().querySelectorAll('button:not(:disabled)')].filter(x => x.offsetParent); if (btns.length) { let i = btns.indexOf(document.activeElement); i = (i + (pressed(13) || pressed(15) ? 1 : -1) + btns.length) % btns.length; btns[i].focus(); btns[i].scrollIntoView({ block: 'nearest' }); }
  }
  GP.prev = p.buttons.map(x => x.pressed);
}
addEventListener('gamepadconnected', () => { if (!GP.loop) { GP.loop = 1; requestAnimationFrame(gpPoll); } });
// ---------------- fotoğraf modu ----------------
function photoMode() {
  if (typeof running === 'undefined' || !running) return;
  document.body.classList.add('photo'); sfx && sfx('click');
  setTimeout(() => {
    const cv = $('c'); cv.toBlob(bl => {
      document.body.classList.remove('photo'); if (!bl) return;
      const a = document.createElement('a'), d = new Date(); a.href = URL.createObjectURL(bl); a.download = `yesiltepe-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}${String(d.getSeconds()).padStart(2, '0')}.png`;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      const fl = document.createElement('div'); fl.id = 'photoFlash'; document.body.appendChild(fl); setTimeout(() => fl.remove(), 450);
      toast('📸 Ekran görüntüsü kaydedildi');
    }, 'image/png');
  }, 120);
}
addEventListener('keydown', e => { if (e.key === 'F2') { e.preventDefault(); photoMode(); } });
// ---------------- ayarlar: Erişilebilirlik sekmesi ----------------
if (typeof SET_TABS !== 'undefined') SET_TABS.splice(3, 0, ['acc', '♿ Erişim', ['Yazı boyutu', 'Renk', 'Tuş atama', 'Gamepad', 'Ekran görüntüsü', 'Eski çiftliğim']]);
addEventListener('load', () => { // backup.js bu dosyadan sonra yüklenir
const _backupRowA = backupRow;
backupRow = function (row) {
  _backupRowA(row);
  const seg = (opts, key, after) => { const d = document.createElement('div'); d.className = 'seg'; for (const [v, t] of opts) { const b = document.createElement('button'); b.textContent = t; b.className = SETTINGS[key] === v ? 'on' : ''; b.onclick = () => { SETTINGS[key] = v; saveSettings(); a11yApply(); after && after(); openSettings(); }; d.appendChild(b); } return d; };
  row('🔠 Yazı boyutu', seg([['n', 'Normal'], ['l', 'Büyük'], ['xl', 'Çok büyük']], 'txt'), 'Pencerelerdeki ve bildirimlerdeki yazılar');
  row('🎨 Renk modu', seg([['off', 'Kapalı'], ['deu', 'Döteranopi'], ['pro', 'Protanopi'], ['tri', 'Tritanopi'], ['hc', 'Yüksek kontrast']], 'cb'), 'Renk körlüğü için renk düzeltme');
  const kb = document.createElement('div'); kb.className = 'keyBind';
  for (const [id, n] of KEY_DEF) { const b = document.createElement('button'); b.innerHTML = `<span>${n}</span><kbd>${keyOf(id).toUpperCase()}</kbd>`; b.onclick = () => { b.innerHTML = `<span>${n}</span><kbd>…</kbd>`; const h = e => { e.preventDefault(); e.stopImmediatePropagation(); removeEventListener('keydown', h, true); if (e.key && e.key.length === 1 && /[a-zğüşöçı0-9]/i.test(e.key)) { SETTINGS.keys[id] = e.key.toLowerCase(); saveSettings(); } openSettings(); }; addEventListener('keydown', h, true); }; kb.appendChild(b); }
  const rs = document.createElement('button'); rs.className = 'kbReset'; rs.textContent = 'Varsayılana dön'; rs.onclick = () => { SETTINGS.keys = {}; saveSettings(); openSettings(); }; kb.appendChild(rs);
  row('⌨️ Tuş atama', kb, 'Bir tuşa tıkla, sonra yeni tuşa bas');
  const gp = document.createElement('div'); gp.className = 'keyHelp'; gp.innerHTML = [['Sol çubuk / Yön', 'Yürü'], ['A', 'Eylem'], ['B', 'Geri / kapat'], ['X', 'Çanta'], ['Y', 'İfadeler'], ['LB / RB', 'Eşya seç'], ['Start', 'Menü'], ['Select', 'Harita']].map(([k, v]) => `<div><kbd>${k}</kbd><span>${v}</span></div>`).join('');
  row('🎮 Gamepad', gp, GP.on ? 'Bağlı ✓' : 'Bir gamepad bağla ve bir tuşa bas');
  const ph = document.createElement('button'); ph.className = 'tg on'; ph.textContent = '📸 Çek'; ph.onclick = () => { $('setClose').click(); setTimeout(photoMode, 300); };
  row('📸 Ekran görüntüsü', ph, 'Arayüzsüz fotoğraf çeker (kısayol: F2)');
  if (localStorage.getItem('dc_world_v2_own_backup')) {
    const ob = document.createElement('button'); ob.className = 'tg'; ob.textContent = 'Geri yükle'; ob.onclick = () => { if (!confirm('Arkadaşının çiftliğini devralmadan önceki kendi çiftliğin geri yüklensin mi? Şu anki çiftlik yedek olarak saklanır.')) return; const cur = localStorage.getItem('dc_world_v2'); if (cur) localStorage.setItem('dc_world_v2_b3', cur); localStorage.setItem('dc_world_v2', localStorage.getItem('dc_world_v2_own_backup')); localStorage.removeItem('dc_world_v2_own_backup'); location.reload(); };
    row('🏡 Eski çiftliğim', ob, 'Devralma öncesi kendi çiftliğini geri getir');
  }
};
});
