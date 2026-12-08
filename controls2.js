'use strict';
/* =========================================================
   Kontroller 2
   PC     : Shift ile koş · Z / X ile önceki / sonraki eşya · hedefin üstünde
            tuş ipucu ([E] Konuş) · büyük eylem tuşu gizlenir
   Mobil  : görünür sanal joystick (dokunduğun yere taşınır), sonuna kadar
            itince koşma · eylem tuşunda eylem adı · basılı tutunca alet
            kullanmaya devam eder · titreşimli geri bildirim
   ========================================================= */
// Platform: oyun açılınca oyuncuya sorulur (platform.js); sorulmadan önce cihazdan tahmin edilir
const DEV_TOUCH = (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
let IS_PC = false, IS_TOUCH = true, JOY_DOM = false; // joystick kaldırıldı
function setPlatform(p) {
  IS_PC = p === 'pc'; IS_TOUCH = !IS_PC;
  document.body.classList.toggle('pc', IS_PC); document.body.classList.toggle('touch', IS_TOUCH);
  try { if (typeof joy !== 'undefined') { joy.id = null; joy.drag = false; joy.dx = joy.dy = 0; } } catch (e) { }
}
setPlatform((typeof SETTINGS !== 'undefined' && SETTINGS.plat) || (!DEV_TOUCH && matchMedia('(hover: hover) and (pointer: fine)').matches ? 'pc' : 'mob'));

// ---------------- koşma ----------------
let RUN_T = 0;
function runMul() {
  if (me.emote || me.faint) return 1;
  if (keys['shift']) return 1.4;
  if (me.walk && me.walk.run) return 1.35; // çift dokunuşla koşu
  if (typeof holdRun === 'function' && holdRun()) return 1.35; // iki kez dokunup basılı tutunca koşarak takip eder
  return 1;
}
// koşarken toz bulutu
setInterval(() => { try {
  if (!running || !me.moving || runMul() <= 1 || typeof particles === 'undefined') return;
  RUN_T++; if (RUN_T % 2) return;
  const m = MAPS[me.map]; if (m && m.indoor) return;
  particles.push({ x: me.x * T + (Math.random() - .5) * 4, y: me.y * T + 2, vx: (Math.random() - .5) * 10, vy: -6 - Math.random() * 6, l: .5, c: '#d8c8a080', s: 2 });
} catch (e) { } }, 90);

// ---------------- eylem adları ----------------
const ACT_LABEL = {
  '💬': 'Konuş', '🎁': 'Hediye ver', '🪑': 'Otur', '🛏️': 'Uyu', '🛒': 'Alışveriş', '🍲': 'Han', '🍳': 'Pişir', '🔨': 'Üret', '⚒️': 'Demirci', '⚔️': 'Avcı',
  '🗃️': 'Sandık', '🧊': 'Buzdolabı', '🧰': 'Sandığı aç', '📋': 'İlanlar', '📜': 'Köy Defteri', '🛗': 'Asansör', '🏪': 'Tezgâh', '🃏': 'Blackjack', '♟️': 'Satranç',
  '🕹️': 'Oyna', '🎉': 'Festival', '🔍': 'İncele', '🔥': 'Fırın', '⚙️': 'Makine', '⏳': 'Bekliyor', '📥': 'Koy', '📤': 'Çantaya al', '📦': 'Sat', '🧺': 'Topla',
  '🤲': 'Al', '🤝': 'Yardım et', '❤️': 'Sev', '🌾': 'Besle', '🪙': 'Dilek tut', '🙏': 'Dua et', '🪣': 'Kuyu', '⛵': 'Kayık', '🔒': 'Kilitli', '👕': 'Gardırop',
  '🛋️': 'Düzenle', '💪': 'Bas!', '🧹': 'Temizle', '📍': 'Yerleştir',
};
// basılı tutunca tekrar eden eylemler (aletler)
const REPEAT_ACT = new Set(['🪏', '🪓', '⛏️', '💧', '✂️', '🗡️', '🌱', '🟤', '🌾', '🧺']);
const KEY_ACT = () => (typeof keyOf === 'function' ? keyOf('act') : 'e').toUpperCase();

// ---------------- DOM: joystick, tuş ipucu, eylem etiketi ----------------
addEventListener('load', () => {
  const jb = document.createElement('div'); jb.id = 'joyBase'; jb.className = 'hidden';
  jb.innerHTML = '<i class="jA u"></i><i class="jA r"></i><i class="jA d"></i><i class="jA l"></i><div id="joyKnob"></div>'; document.body.appendChild(jb);
  const kh = document.createElement('div'); kh.id = 'keyHint'; kh.className = 'hidden'; kh.innerHTML = '<kbd></kbd><span></span>'; document.body.appendChild(kh);
  const ab = $('actBtn'); if (ab) { const l = document.createElement('div'); l.id = 'actLbl'; l.className = 'hidden'; document.body.appendChild(l); }
  // eylem tuşu: bas-tut tekrar + titreşim
  if (ab) {
    let hold = 0, holdT = 0;
    const stop = () => { clearInterval(hold); clearTimeout(holdT); hold = 0; ab.classList.remove('held'); };
    ab.addEventListener('pointerdown', () => {
      ab.classList.add('held'); try { if (typeof vibrate === 'function') vibrate(12); } catch (e) { }
      stop(); ab.classList.add('held');
      holdT = setTimeout(() => { hold = setInterval(() => { if (anyModalOpen() || dlg) return stop(); const a = ctxAction(); if (REPEAT_ACT.has(a.e)) doAction(); }, 240); }, 380);
    });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) ab.addEventListener(ev, stop);
  }
  requestAnimationFrame(ctlFrame);
});
let lastLbl = '';
function ctlFrame() {
  requestAnimationFrame(ctlFrame);
  try { ctlFrame2(); } catch (e) { }
}
function ctlFrame2() {
  const jb = $('joyBase'), kh = $('keyHint'), al = $('actLbl');
  const free = running && !me.sleep && !fade.dir && !anyModalOpen() && !dlg && !(typeof storyPlaying !== 'undefined' && storyPlaying) && !document.body.classList.contains('photo');
  // joystick
  if (jb) {
    if (!JOY_DOM || !free || (joy.id !== null && joy.drag)) { jb.classList.add('hidden'); jb._st = null; } // sürüklerken tuvale çizilir
    else {
      jb.classList.remove('hidden');
      const on = joy.id !== null && joy.drag;
      jb.classList.toggle('on', on); jb.classList.toggle('run', on && runMul() > 1);
      const st = on ? `${joy.ox}|${joy.oy}|${joy.dx.toFixed(2)}|${joy.dy.toFixed(2)}` : '';
      // konum bir kez left/top ile, sonra yalnızca transform ile (GPU katmanı: her karede yeniden boyama/yerleşim yok)
      if (st !== jb._st) {
        jb._st = st; const kn = $('joyKnob');
        if (on) {
          if (!jb._a) { jb._a = [joy.ox, joy.oy]; jb.style.left = joy.ox + 'px'; jb.style.top = joy.oy + 'px'; }
          jb.style.transform = `translate3d(calc(-50% + ${joy.ox - jb._a[0]}px), calc(-50% + ${joy.oy - jb._a[1]}px), 0)`;
          kn.style.transform = `translate3d(${(joy.dx * 42).toFixed(1)}px, ${(joy.dy * 42).toFixed(1)}px, 0)`;
        } else { jb._a = null; jb.style.left = ''; jb.style.top = ''; jb.style.transform = ''; kn.style.transform = ''; }
      }
    }
  }
  // eylem adı
  const nowT = performance.now(); if (!free) ctlFrame2.a = null; else if (!ctlFrame2.t || nowT - ctlFrame2.t > 120) { ctlFrame2.t = nowT; try { ctlFrame2.a = ctxAction().e; } catch (e) { ctlFrame2.a = null; } }
  const a = ctlFrame2.a;
  const lbl = a && ACT_LABEL[a] ? (typeof tl === 'function' ? tl(ACT_LABEL[a]) : ACT_LABEL[a]) : '';
  if (al) { if (!IS_TOUCH || !lbl) al.classList.add('hidden'); else { al.classList.remove('hidden'); if (lbl !== lastLbl) al.textContent = lbl; } }
  lastLbl = lbl;
  // PC: hedefin üstünde tuş ipucu
  if (kh) {
    if (!IS_PC || !lbl || me.moving) kh.classList.add('hidden');
    else {
      const f = front(), dpr = cv.width / innerWidth, x = ((f.x * T + 8) - camX) * Z / dpr, y = ((f.y * T) - camY) * Z / dpr;
      kh.classList.remove('hidden'); kh.style.left = Math.round(x) + 'px'; kh.style.top = Math.round(y - 4) + 'px';
      kh.firstChild.textContent = KEY_ACT(); kh.lastChild.textContent = lbl;
    }
  }
}

// ---------------- PC kısayolları: Z / X eşya değiştir ----------------
addEventListener('keydown', e => {
  try { if (!running || e.repeat) return; } catch (x) { return; }
  const ae = document.activeElement; if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
  if (document.querySelector('.modal:not(.hidden):not(#dayScreen)')) return;
  if (!e.key) return;
  const k = e.key.toLowerCase();
  if ((k === 'z' || k === 'x') && typeof selectSlot === 'function') { e.preventDefault(); selectSlot(((selIdx + (k === 'x' ? 1 : -1)) % HOT_N + HOT_N) % HOT_N); }
});
// pencere odağı kaybolunca basılı kalan tuşları bırak (karakter kendi kendine yürümesin)
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) for (const k in keys) keys[k] = false; });
