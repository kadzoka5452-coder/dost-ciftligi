'use strict';
/* =========================================================
   Cila: üst üste binmeyen bildirim yığını, otomatik kayıt
   göstergesi, ek klavye kısayolları (M harita, G ifadeler,
   fare tekerleği ile eşya seçimi) ve ayarlarda kısayol listesi.
   ========================================================= */
// ---------------- bildirim yığını ----------------
const TOASTS = { box: null, list: [] };
function toastStack(msg) {
  msg = String(msg == null ? '' : msg); if (!msg) return;
  if (!TOASTS.box) { TOASTS.box = document.createElement('div'); TOASTS.box.id = 'toasts'; document.body.appendChild(TOASTS.box); }
  // aynı mesaj art arda gelirse çoğalt, yenisini açma
  const last = TOASTS.list[TOASTS.list.length - 1];
  if (last && last.msg === msg && !last.gone) { last.n++; last.el.querySelector('.tn').textContent = '×' + last.n; last.el.classList.remove('bump'); void last.el.offsetWidth; last.el.classList.add('bump'); clearTimeout(last.tm); last.tm = setTimeout(() => toastGone(last), toastDur(msg)); return; }
  const el = document.createElement('div'); el.className = 'toastI'; el.innerHTML = '<span class="tm"></span><span class="tn"></span>'; el.querySelector('.tm').textContent = msg;
  TOASTS.box.appendChild(el); const it = { msg, el, n: 1, gone: false }; TOASTS.list.push(it);
  requestAnimationFrame(() => el.classList.add('show'));
  while (TOASTS.list.filter(x => !x.gone).length > 3) toastGone(TOASTS.list.find(x => !x.gone));
  it.tm = setTimeout(() => toastGone(it), toastDur(msg));
}
const toastDur = msg => Math.min(4800, 1900 + msg.length * 35);
function toastGone(it) {
  if (!it || it.gone) return; it.gone = true; clearTimeout(it.tm); it.el.classList.remove('show'); it.el.classList.add('hide');
  setTimeout(() => { it.el.remove(); TOASTS.list = TOASTS.list.filter(x => x !== it); }, 260);
}
// ---------------- kayıt göstergesi ----------------
function saveBlip() {
  let b = document.getElementById('saveBlip'); if (!b) { b = document.createElement('div'); b.id = 'saveBlip'; b.textContent = '💾 Kaydedildi'; document.body.appendChild(b); }
  b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
}
addEventListener('load', () => {
  // game.js en son yüklenir: sarmalayıcıları burada kur
  toast = toastStack;
  const _save = saveWorld;
  saveWorld = function () { const r = _save.apply(this, arguments); try { if (role === 'host' && W && running) { const now = Date.now(); if (!saveWorld.t || now - saveWorld.t > 15000) { saveWorld.t = now; saveBlip(); } } } catch (e) { } return r; };
});
// ---------------- ek kısayollar ----------------
const KEY_HELP = [
  ['W A S D / Oklar', 'Yürü'], ['E · Boşluk · Enter', 'Etkileşim / alet kullan'], ['1 – 8 · Fare tekerleği', 'Eşya seç'],
  ['I · Tab', 'Çanta'], ['M', 'Dünya haritası'], ['G', 'İfadeler'], ['T', 'Sohbet'], ['Q / R', 'Yüzük gücü'], ['Esc', 'Menü'],
];
addEventListener('keydown', e => {
  if (typeof running === 'undefined' || !running || e.repeat) return;
  const tag = document.activeElement && document.activeElement.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  const k = e.key.toLowerCase();
  if (k === 'm' && typeof openWorldMap === 'function') { e.preventDefault(); const wm = document.getElementById('worldMap') || document.getElementById('wmModal'); if (wm && !wm.classList.contains('hidden')) wm.classList.add('hidden'); else openWorldMap(); }
  else if (k === 'g' && typeof toggleEmotes === 'function') { e.preventDefault(); toggleEmotes(); }
});
addEventListener('wheel', e => {
  if (typeof running === 'undefined' || !running || e.target.id !== 'c' || typeof selectSlot !== 'function') return;
  const now = Date.now(); if (addEventListener._wh && now - addEventListener._wh < 90) return; addEventListener._wh = now;
  selectSlot(((selIdx + (e.deltaY > 0 ? 1 : -1)) % HOT_N + HOT_N) % HOT_N);
}, { passive: true });
// ayarlarda kısayol listesi (sadece klavyeli cihazlarda)
const _backupRowP = backupRow;
backupRow = function (row) {
  _backupRowP(row);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const d = document.createElement('div'); d.className = 'keyHelp'; d.innerHTML = KEY_HELP.map(([k, v]) => `<div><kbd>${k}</kbd><span>${v}</span></div>`).join('');
    row('⌨️ Klavye kısayolları', d);
  }
};
