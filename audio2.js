'use strict';
/* =========================================================
   Ses 2.0: arayüz sesleri (pencere aç/kapa, sekme, bildirim
   türüne göre çan), kısa müzik parçaları (sabah, görev,
   başarım, seviye) ve yeni ortam sesleri (horoz, baykuş,
   kurbağa, kasaba uğultusu, yaprak hışırtısı).
   ========================================================= */
Object.assign(SFX, {
  ui_open: v => { tn({ type: 'triangle', f: 330, f2: 392, dur: .07, g: .05 * v }); tn({ type: 'sine', f: 660, dur: .06, g: .025 * v, when: .04 }); },
  ui_close: v => { tn({ type: 'triangle', f: 392, f2: 294, dur: .08, g: .045 * v }); },
  ui_tab: v => { nz({ dur: .03, type: 'bandpass', f: 3200, q: 2, g: .06 * v }); tn({ type: 'sine', f: 880, dur: .03, g: .02 * v }); },
  ui_good: v => { [523, 659, 784].forEach((f, i) => tn({ type: 'triangle', f, dur: .12, g: .045 * v, when: i * .07 })); },
  ui_warn: v => { tn({ type: 'square', f: 196, f2: 165, dur: .16, g: .03 * v }); tn({ type: 'square', f: 165, dur: .12, g: .025 * v, when: .12 }); },
  ui_info: v => { tn({ type: 'sine', f: 740, dur: .06, g: .035 * v }); tn({ type: 'sine', f: 988, dur: .07, g: .025 * v, when: .06 }); },
  jingle_morning: v => { [[523, 0], [659, .14], [784, .28], [1047, .46], [988, .62], [1047, .76]].forEach(([f, w]) => tn({ type: 'triangle', f, dur: .22, g: .05 * v, when: w })); [262, 330, 392].forEach(f => tn({ type: 'sine', f, dur: 1.1, g: .025 * v, when: .46 })); },
  jingle_quest: v => { [[587, 0], [740, .1], [880, .2], [1175, .34]].forEach(([f, w]) => tn({ type: 'triangle', f, dur: .2, g: .055 * v, when: w })); tn({ type: 'sine', f: 294, dur: .6, g: .03 * v, when: .34 }); },
  jingle_ach: v => { [[523, 0], [523, .12], [523, .24], [659, .36], [784, .56], [659, .72], [784, .84], [1047, 1.0]].forEach(([f, w], i) => tn({ type: i > 6 ? 'triangle' : 'square', f, dur: i > 6 ? .5 : .1, g: .035 * v, when: w })); [262, 392, 523].forEach(f => tn({ type: 'sine', f, dur: 1, g: .022 * v, when: 1.0 })); },
  rooster: v => { tn({ type: 'sawtooth', f: 520, f2: 700, dur: .18, g: .025 * v, out: SND.amb }); tn({ type: 'sawtooth', f: 720, f2: 880, dur: .42, g: .028 * v, out: SND.amb, when: .2 }); tn({ type: 'sawtooth', f: 880, f2: 520, dur: .5, g: .022 * v, out: SND.amb, when: .62 }); },
  owl: v => { tn({ type: 'sine', f: 420, f2: 380, dur: .3, g: .04 * v, out: SND.amb }); tn({ type: 'sine', f: 400, f2: 360, dur: .55, g: .04 * v, out: SND.amb, when: .45 }); },
  frog: v => { for (let i = 0; i < 2; i++) tn({ type: 'square', f: 180 + Math.random() * 40, f2: 120, dur: .09, g: .018 * v, out: SND.amb, when: i * .14 }); },
  leaves: v => { nz({ dur: .5, type: 'bandpass', f: 2600 + Math.random() * 1200, q: .8, g: .04 * v, at: .15, out: SND.amb }); },
});
// ---------------- pencere aç/kapa sesi ----------------
(function uiSounds() {
  let lastT = 0; const seen = new WeakMap();
  const ping = name => { const now = performance.now(); if (now - lastT < 90) return; lastT = now; sfx(name, .8); };
  addEventListener('load', () => {
    new MutationObserver(list => {
      for (const r of list) { const el = r.target; if (!el.classList || !el.classList.contains('modal') || el.id === 'dayScreen' || el.id === 'menu') continue; const open = !el.classList.contains('hidden'), was = seen.get(el); if (was === open) continue; seen.set(el, open); if (was !== undefined || open) ping(open ? 'ui_open' : 'ui_close'); }
    }).observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
  });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.tabs button, .s2Tabs button, .pzTabs button, .crTabs button, .crCats button, .ch2Lv button, [data-pt], [data-st]'); if (b) sfx('ui_tab', .8); }, true);
})();
// bildirim türüne göre çan
addEventListener('load', () => {
  if (typeof toastStack !== 'function') return;
  const _ts = toast;
  toast = function (msg) { _ts(msg); try { const s = String(msg); const warn = /^(⚠️|❌|💸|🙅|⚖️|😵|🚫)/u.test(s) || /\b(yok|gerekli|Eksik|yetmiyor|olmaz)\b/i.test(s), good = /(\+\s?[\d.,]+\s?₺|kazandın|tamamlandı|üretildi|yükseltildi|ödendi|aldın|REKOR)/i.test(s); if (!/^(🏆|📌)/u.test(s)) sfx(warn ? 'ui_warn' : good ? 'ui_good' : 'ui_info', .7); } catch (e) { } };
});
// sabah müziği
if (typeof showDayScreen === 'function') {
  const _sds = showDayScreen;
  showDayScreen = function (d) { _sds(d); setTimeout(() => { if (!$('dayScreen').classList.contains('hidden')) sfx('jingle_morning', .9); }, 2600); };
}
// ---------------- yeni ortam sesleri ----------------
const _ambientTickA = ambientTick;
let ambA = 0, roosterDay = -1;
ambientTick = function (dt) {
  _ambientTickA(dt);
  if (!SND.ctx || !running || !W) return; ambA -= dt; if (ambA > 0) return; ambA = .5;
  const m = MAPS[me.map], t = W.time, out = !m.indoor, sz = seasonOf(W.day), w = W.weather || 'sun', r = Math.random();
  const night = t >= 1230 || t < 330, evening = t >= 1080 && t < 1260;
  if (m.id === 'farm' && t >= 360 && t < 420 && roosterDay !== W.day && W.built && W.built.coop) { roosterDay = W.day; sfx('rooster', .9); }
  if (out && night && (m.forest || m.id === 'farm') && w !== 'rain' && r < .04) sfx('owl', .9);
  if (out && (evening || night) && sz < 2 && w !== 'storm') { let wn = 0; for (let dy = -5; dy <= 5; dy += 2) for (let dx = -5; dx <= 5; dx += 2) if (tget(m, Math.floor(me.x) + dx, Math.floor(me.y) + dy) === TT.W) wn++; if (wn > 2 && r < .3) sfx('frog', .8); }
  if (out && sz === 2 && (w === 'wind' || m.forest) && r < .12) sfx('leaves', .9);
  // kasabada gündüz hafif uğultu
  if (SND.beds.murmur) { const tgt = m.id === 'town' && t >= 540 && t < 1140 ? .06 : (m.id === 'in_inn' && t >= 660 ? .2 : 0); SND.beds.murmur.target = tgt; SND.beds.murmur.g.gain.setTargetAtTime(tgt, SND.ctx.currentTime, .8); }
};
