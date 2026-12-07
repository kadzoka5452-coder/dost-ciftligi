'use strict';
/* =========================================================
   Mehlika girişi: adı "Mehlika" olan bir oyuncu oyuna girdiği anda
   herkesin ekranında gösterişli bir giriş animasyonu oynar.
   - Ekran kararır, altın ışık sütunu iner, ekran parlar ve sarsılır
   - Dönen ışık huzmeleri, harf harf düşen isim, parıltı, taç, yıldız patlaması
   - Fanfar sesi
   - Aynı haritadaysa karakterinin üstünde birkaç saniye ışık sütunu ve parıltı
   Oyuna müdahale etmez (tıklamalar geçer), ~4,6 sn sürer.
   ========================================================= */
const MHK = { seen: new Set(), wasRunning: false, aura: {} };
const isMehlika = n => !!n && String(n).toLocaleLowerCase('tr').replace(/\s+/g, '').includes('mehlika');

// fanfar: yükselen arpej + parıltı + gümbürtü
function mhkFanfare() {
  if (typeof SND === 'undefined' || !SND.ctx || SETTINGS.sfx <= 0) return;
  try {
    nz({ dur: .9, f: 160, g: .45, at: .01 });                                    // gümbürtü
    tn({ type: 'sawtooth', f: 65, f2: 45, dur: .8, g: .12 });
    [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { tn({ type: 'triangle', f, dur: .22, g: .11, when: .25 + i * .085 }); tn({ type: 'square', f: f * 2, dur: .08, g: .025, when: .25 + i * .085 }); });
    [1047, 1319, 1568].forEach(f => tn({ type: 'triangle', f, dur: 1.1, g: .07, when: .8, at: .02 }));   // akor
    for (let i = 0; i < 10; i++) tn({ f: 2200 + Math.random() * 2400, dur: .12, g: .03, when: .9 + i * .07 }); // parıltı
    nz({ dur: 1.2, type: 'highpass', f: 5000, g: .06, when: .8 });
  } catch (e) { }
}

function mhkPlay(name) {
  if (document.getElementById('mhk')) return;
  const up = String(name).toLocaleUpperCase('tr'), sub = typeof EN === 'function' && EN() ? 'has arrived' : 'sahneye çıktı';
  const d = document.createElement('div'); d.id = 'mhk';
  const letters = [...up].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  let sparks = '';
  for (let i = 0; i < 34; i++) {
    const a = Math.random() * Math.PI * 2, r = 120 + Math.random() * 260, dl = (i < 20 ? .45 : 1.15) + Math.random() * .25;
    sparks += `<i style="--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r * .7}px;--d:${dl}s;--s:${.6 + Math.random() * .9}">${i % 3 ? '✦' : '★'}</i>`;
  }
  d.innerHTML = `<div class="mhkVig"></div><div class="mhkRays"></div><div class="mhkBeam"></div><div class="mhkFlash"></div>
    <div class="mhkC"><div class="mhkSp">${sparks}</div><div class="mhkCrown">👑</div><div class="mhkName" data-notl>${letters}</div><div class="mhkSub" data-notl>✨ ${sub} ✨</div></div>`;
  document.body.appendChild(d);
  mhkFanfare();
  setTimeout(() => { try { camShake = Math.max(camShake || 0, 3.2); } catch (e) { } try { if (typeof vibrate === 'function') vibrate([40, 30, 80]); } catch (e) { } }, 380);
  setTimeout(() => d.classList.add('out'), 3900);
  setTimeout(() => d.remove(), 4700);
  MHK.aura[name] = performance.now() + 6500;
}

// karakterin üstünde ışık sütunu + parıltı (dünya koordinatında)
addEventListener('load', () => {
  if (typeof drawPlayer !== 'function') return;
  const orig = drawPlayer;
  drawPlayer = function (g, p, x, y) {
    const id = p && p.name, until = id && MHK.aura[id];
    if (until) {
      const now = performance.now(), left = until - now;
      if (left <= 0) delete MHK.aura[id];
      else {
        const a = Math.min(1, left / 1200), X = x * T, Y = y * T, pulse = .75 + Math.sin(now / 120) * .25;
        g.save(); g.globalCompositeOperation = 'lighter';
        const gr = g.createLinearGradient(0, Y - 70, 0, Y + 4); gr.addColorStop(0, 'rgba(255,215,110,0)'); gr.addColorStop(.6, `rgba(255,215,110,${.35 * a * pulse})`); gr.addColorStop(1, `rgba(255,240,180,${.55 * a})`);
        g.fillStyle = gr; g.fillRect(X - 9, Y - 70, 18, 74);
        g.fillStyle = `rgba(255,225,140,${.35 * a})`; g.beginPath(); g.ellipse(X, Y + 3, 13 * pulse, 4.5 * pulse, 0, 0, 7); g.fill();
        g.restore();
        if (typeof particles !== 'undefined' && Math.random() < .6 * a) particles.push({ x: X + (Math.random() - .5) * 18, y: Y - Math.random() * 26, vx: (Math.random() - .5) * 8, vy: -14 - Math.random() * 16, l: .9, c: Math.random() < .5 ? '#ffe08a' : '#fff6d0', s: Math.random() < .3 ? 2 : 1 });
      }
    }
    return orig(g, p, x, y);
  };
});

// giriş algılama: yeni gelen oyuncular ve oyunu açan Mehlika'nın kendisi
setInterval(() => {
  try {
    const run = typeof running !== 'undefined' && running && typeof me !== 'undefined';
    if (!run) { MHK.wasRunning = false; MHK.seen.clear(); return; }
    const ids = Object.keys(others || {});
    if (!MHK.wasRunning) { // oyun yeni başladı: zaten oradakiler için oynatma, ama Mehlika kendisiyse oynat
      MHK.wasRunning = true; ids.forEach(id => MHK.seen.add(id));
      if (isMehlika(me.name)) setTimeout(() => mhkPlay(me.name), 900);
      return;
    }
    for (const id of ids) {
      if (MHK.seen.has(id)) continue;
      const p = others[id]; if (!p || !p.name) continue; // ad gelene kadar bekle
      MHK.seen.add(id);
      if (isMehlika(p.name)) mhkPlay(p.name);
    }
    for (const id of [...MHK.seen]) if (!others[id]) MHK.seen.delete(id); // çıkıp tekrar girerse yine oynasın
  } catch (e) { }
}, 300);
