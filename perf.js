'use strict';
/* =========================================================
   Performans korumaları (ilk yüklenen dosya)
   Oyun birçok yerde her karede aynı yazıyı / aynı CSS sınıfını yeniden
   yazıyordu (saat, para, gün, joystick...). Tarayıcı her yazmada sayfa
   düzenini yeniden hesaplar; telefonda bu, yürürken kasmaya yol açıyordu.
   Burada değer değişmemişse yazma atlanır; davranış birebir aynıdır.
   ========================================================= */
(() => {
  // classList.add / remove / toggle: zaten öyleyse dokunma
  const TL = DOMTokenList.prototype, add = TL.add, rem = TL.remove, tog = TL.toggle;
  TL.add = function (...t) { for (const x of t) if (!this.contains(x)) return add.apply(this, t); };
  TL.remove = function (...t) { for (const x of t) if (this.contains(x)) return rem.apply(this, t); };
  TL.toggle = function (t, force) { if (force !== undefined && this.contains(t) === !!force) return !!force; return force === undefined ? tog.call(this, t) : tog.call(this, t, force); };
  // textContent: tek metin düğümü aynı yazıyı taşıyorsa yeniden yazma
  const d = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  Object.defineProperty(Node.prototype, 'textContent', {
    configurable: true, enumerable: d.enumerable, get: d.get,
    set(v) { const c = this.firstChild; if (c && c === this.lastChild && c.nodeType === 3 && c.data === String(v ?? '')) return; d.set.call(this, v); },
  });
  // element.style.xxx = aynı değer: CSSOM zaten atlıyor, ek iş gerekmez
})();

/* ---------- FPS göstergesi (Ayarlar → Görüntü) ----------
   Ekranın üstünde saniyedeki kare sayısını ve en uzun kareyi gösterir;
   telefonda kasmanın nerede olduğunu görmek için. Kendi maliyeti yok denecek kadar az. */
const FPSM = { el: null, n: 0, worst: 0, last: 0, t0: 0, on: false };
function fpsLoop(t) {
  if (!FPSM.on) return;
  if (FPSM.last) FPSM.worst = Math.max(FPSM.worst, t - FPSM.last);
  FPSM.last = t; FPSM.n++;
  if (t - FPSM.t0 >= 500) {
    const fps = Math.round(FPSM.n * 1000 / (t - FPSM.t0)), w = Math.round(FPSM.worst);
    FPSM.el.textContent = fps + ' FPS · ' + w + ' ms'; FPSM.el.className = fps >= 50 && w < 40 ? 'ok' : fps >= 30 ? 'mid' : 'bad';
    FPSM.n = 0; FPSM.worst = 0; FPSM.t0 = t;
  }
  requestAnimationFrame(fpsLoop);
}
function fpsMeter(on) {
  FPSM.on = !!on;
  if (!FPSM.el) { FPSM.el = document.createElement('div'); FPSM.el.id = 'fpsMeter'; document.body.appendChild(FPSM.el); }
  FPSM.el.style.display = on ? '' : 'none';
  if (on) { FPSM.n = 0; FPSM.worst = 0; FPSM.last = 0; FPSM.t0 = performance.now(); requestAnimationFrame(fpsLoop); }
}
addEventListener('load', () => {
  const st = document.createElement('style');
  st.textContent = '#fpsMeter{position:fixed;top:4px;left:50%;transform:translateX(-50%);z-index:60;pointer-events:none;font:700 11px monospace;padding:2px 7px;border-radius:6px;background:rgba(0,0,0,.6);color:#9f9}#fpsMeter.mid{color:#fd6}#fpsMeter.bad{color:#f77}';
  document.head.appendChild(st);
  if (typeof SETTINGS !== 'undefined' && SETTINGS.fps) fpsMeter(true);
  if (typeof backupRow === 'function') {
    const _br = backupRow; backupRow = function (row) {
      _br(row); const b = document.createElement('div'); b.className = 'seg';
      for (const [v, n] of [[1, typeof tl === 'function' ? tl('Açık') : 'Açık'], [0, typeof tl === 'function' ? tl('Kapalı') : 'Kapalı']]) {
        const x = document.createElement('button'); x.textContent = n; x.className = (!!SETTINGS.fps === !!v) ? 'on' : '';
        x.onclick = () => { SETTINGS.fps = v; saveSettings(); fpsMeter(v); b.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === x)); };
        b.appendChild(x);
      }
      row('📈 ' + (typeof tl === 'function' ? tl('FPS göstergesi') : 'FPS göstergesi'), b, typeof tl === 'function' ? tl('Ekranın üstünde kare hızını gösterir') : 'Ekranın üstünde kare hızını gösterir');
    };
  }
  if (typeof SET_TABS !== 'undefined') SET_TABS[0][2].push('FPS göstergesi');
});
