'use strict';
/* =========================================================
   Platform seçimi: oyun açılınca "Nerede oynuyorsun?"
   Solda Bilgisayar, sağda Telefon / Tablet. Seçime göre kontroller
   (joystick, eylem tuşu, tuş ipuçları) ve grafik ayarı uyarlanır.
   Ayarlar → Oynanış'tan değiştirilebilir.
   ========================================================= */
const plT = s => (typeof tl === 'function' ? tl(s) : s);
function applyPlatform(p, save) {
  SETTINGS.plat = p; setPlatform(p);
  // telefonda varsayılan grafik: Hızlı (oyuncu kendisi seçmediyse) — piksel sanatı yine keskin kalır
  if (!SETTINGS.gqUser) { SETTINGS.gq = p === 'pc' ? 2 : 1; try { resize(); } catch (e) { } }
  if (save !== false) saveSettings();
}
function platformAsk(force) {
  if ($('platPick')) return;
  const cur = SETTINGS.plat || (IS_PC ? 'pc' : 'mob');
  const d = document.createElement('div'); d.id = 'platPick';
  d.innerHTML = `<div class="ppBox"><div class="ppHead"><b>${plT('Nerede oynuyorsun?')}</b><span>${plT('Kontroller seçtiğin cihaza göre ayarlanır.')}</span></div>
    <div class="ppCards">
      <button class="ppCard" data-p="pc"><div class="ppArt pc"><i class="scr"></i><i class="kb"></i><i class="ms"></i></div><b>🖥️ ${plT('Bilgisayar')}</b><small>${plT('Klavye ve fare')}</small><div class="ppKeys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><kbd>E</kbd></div></button>
      <button class="ppCard" data-p="mob"><div class="ppArt mob"><i class="ph"></i><i class="jy"></i><i class="bt"></i></div><b>📱 ${plT('Telefon / Tablet')}</b><small>${plT('Dokunmatik ekran')}</small><div class="ppKeys"><span>👆 ${plT('Dokun: yürü')}</span><span>👆👆 ${plT('Çift dokun: koş')}</span><span>✋ ${plT('Basılı tut: takip et')}</span></div></button>
    </div>
    <label class="ppRem"><input type="checkbox" id="ppRem" ${SETTINGS.platRem ? 'checked' : ''}> ${plT('Bir daha sorma')}</label></div>`;
  document.body.appendChild(d);
  let sel = cur; const mark = () => d.querySelectorAll('.ppCard').forEach(c => c.classList.toggle('on', c.dataset.p === sel)); mark();
  const done = p => { SETTINGS.platRem = $('ppRem').checked; applyPlatform(p); d.classList.add('out'); setTimeout(() => d.remove(), 220); removeEventListener('keydown', key, true); if (typeof sfx === 'function') sfx('click', .6); };
  d.querySelectorAll('.ppCard').forEach(c => { c.onclick = () => done(c.dataset.p); c.onmouseenter = () => { sel = c.dataset.p; mark(); }; });
  const key = e => { if (e.key === 'ArrowLeft' || e.key === 'a') { sel = 'pc'; mark(); } else if (e.key === 'ArrowRight' || e.key === 'd') { sel = 'mob'; mark(); } else if (e.key === 'Enter' || e.key === ' ') done(sel); else return; e.preventDefault(); e.stopImmediatePropagation(); };
  addEventListener('keydown', key, true);
}
addEventListener('load', () => {
  if (SETTINGS.plat) applyPlatform(SETTINGS.plat, false);
  if (!SETTINGS.platRem || !SETTINGS.plat) platformAsk();
  // Ayarlar → Oynanış: platform
  const _br = backupRow; backupRow = function (row) {
    _br(row); const b = document.createElement('div'); b.className = 'seg';
    for (const [v, n] of [['pc', '🖥️ ' + plT('Bilgisayar')], ['mob', '📱 ' + plT('Telefon')]]) { const x = document.createElement('button'); x.textContent = n; x.className = (SETTINGS.plat || (IS_PC ? 'pc' : 'mob')) === v ? 'on' : ''; x.onclick = () => { applyPlatform(v); b.querySelectorAll('button').forEach(y => y.classList.toggle('on', y === x)); }; b.appendChild(x); }
    row('🎮 ' + plT('Platform'), b, plT('Kontrolleri bilgisayara ya da dokunmatik ekrana göre ayarla'));
  };
  if (typeof SET_TABS !== 'undefined') SET_TABS[2][2].push('Platform');
});
