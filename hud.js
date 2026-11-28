'use strict';
/* =========================================================
   HUD 2.0: saat panelinde gün/gece kadranı (güneş ve ay döner,
   gökyüzü rengi saate göre değişir), can/enerji çubuklarında
   değer ipucu ve azalınca nabız, para artınca küçük zıplama.
   ========================================================= */
function hudInit() {
  const cb = $('clockBox'); if (!cb || $('clockDial')) return;
  const d = document.createElement('div'); d.id = 'clockDial'; d.innerHTML = '<div class="sky"></div><div class="orb"></div><div class="hill"></div>'; cb.insertBefore(d, cb.firstChild);
  for (const id of ['energyBox', 'hpBox']) { const b = $(id); if (b && !b.querySelector('.barTip')) { const t = document.createElement('span'); t.className = 'barTip'; b.appendChild(t); b.addEventListener('click', () => { b.classList.add('show'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('show'), 1600); }); } }
}
const mixHex = (a, b, t) => { const A = hexRGB(a), B = hexRGB(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
let hudMoney = null;
function hudTick() {
  if (typeof running === 'undefined' || !running || !W) return; hudInit();
  const t = W.time % 1440, ph = (t - 360 + 1440) % 1440, day = ph < 780, a = day ? 180 + ph / 780 * 180 : 180 + (ph - 780) / 660 * 180;
  const orb = document.querySelector('#clockDial .orb'), sky = document.querySelector('#clockDial .sky');
  if (orb) { orb.style.transform = `rotate(${a}deg) translate(15px) rotate(${-a}deg)`; orb.style.background = day ? 'radial-gradient(circle, #fff6b0 30%, #ffc23a 70%)' : 'radial-gradient(circle at 35% 35%, #ffffff, #c8d4e8 70%)'; orb.style.boxShadow = day ? '0 0 8px #ffd23a' : '0 0 6px #b8c8ff'; }
  if (sky) {
    let top, bot; const h = t / 60;
    if (h >= 7 && h < 17) { top = '#5ab0e8'; bot = '#a8dcf8'; }
    else if (h >= 17 && h < 20) { const q = (h - 17) / 3; top = mixHex('#5ab0e8', '#2a2858', q); bot = mixHex('#a8dcf8', '#f08a4a', Math.min(1, q * 1.4)); }
    else if (h >= 5 && h < 7) { const q = (h - 5) / 2; top = mixHex('#1a2048', '#5ab0e8', q); bot = mixHex('#3a3a6a', '#f8c08a', q); }
    else { top = '#101838'; bot = '#2a3060'; }
    sky.style.background = `linear-gradient(${top}, ${bot})`;
  }
  const en = $('energyBox'), hp = $('hpBox');
  if (en) { en.classList.toggle('low', energy / ENERGYMAX < .2); const tip = en.querySelector('.barTip'); if (tip) tip.textContent = `Enerji ${Math.round(energy)}/${ENERGYMAX}`; }
  if (hp && typeof HPMAX !== 'undefined') { hp.classList.toggle('low', me.hp / HPMAX < .25); const tip = hp.querySelector('.barTip'); if (tip) tip.textContent = `Can ${Math.round(me.hp)}/${HPMAX}`; }
  if (hudMoney !== null && W.money > hudMoney) { const g = $('goldRow'); if (g) { g.classList.remove('bump'); void g.offsetWidth; g.classList.add('bump'); } }
  hudMoney = W.money;
}
setInterval(() => { try { hudTick(); } catch (e) { } }, 400);
