'use strict';
/* =========================================================
   Efsanevi yüzükler
   🌪️ Blade Wind: her 2 vuruş birikir, 3. vuruşta en yakın
      canavara kendiliğinden giden, içinden geçtiği herkese
      vuran bir hortum atar. Yürüdükçe "akış" dolar; doluyken
      hasar alırsan rüzgâr kalkanı açılır.
   👊 Sunpownd: dayanıklılık (+savunma). Aldığın hasar "inat"
      olarak birikir. Bekleme süresi dolunca butona bas:
      etraftaki canavarları kendine çeker, önündekilere inat
      ile büyüyen gerçek hasar vurursun ve kısa bir kalkan alırsın.
   ========================================================= */
Object.assign(ARMOR, {
  r_wind: { slot: 'ring', n: 'Blade Wind', atk: .1, spd: .08, col: '#8fd0ff', d: '3. vuruşta canavara giden hortum · yürüdükçe dolan rüzgâr kalkanı', legend: 1 },
  r_sun: { slot: 'ring', n: 'Sunpownd', def: 4, col: '#f0a030', d: 'Dayanıklılık · alınan hasar inat olur · butonla çek ve gerçek hasar vur', legend: 1 },
});
HUNT_SHOP.push('r_wind', 'r_sun'); Object.assign(HUNT_PRICE, { r_wind: 9000, r_sun: 9000 });
const RING = { stacks: 0, flow: 0, shield: 0, shT: 0, grit: 0, gritT: 0, sunCD: 0, lastX: null, lastY: null };
const hasRing = id => gear.ring1 === id || gear.ring2 === id;
const GRIT_MAX = () => Math.round(HPMAX * .5), SUN_CD = 10;

// 🌪️ her vuruşta (yakın dövüş veya ok) yük
function windHit(pow) {
  if (!hasRing('r_wind')) return; RING.stacks++;
  if (RING.stacks < 3) return; RING.stacks = 0;
  const tg = nearestMonster(8, true); let ang = Math.atan2(DIRS[me.dir][1], DIRS[me.dir][0]);
  if (tg) ang = Math.atan2((tg.ry ?? tg.y) - .35 - (me.y - .45), (tg.rx ?? tg.x) - me.x);
  act({ k: 'tornado', x: me.x, y: me.y - .45, ang, pow: Math.round(pow * 1.3 + 8) }); sfx('whoosh'); setTimeout(() => sfx('swish'), 90); vibrate(25);
}
// saldırı fonksiyonuna bağlan: gerçekten saldırı yapıldıysa yük say
const _attackWithR = attackWith;
// vuruş gerçekten bir canavara değdi mi? (sunucudaki menzil/açı hesabının aynısı)
function swingHits(w) {
  const list = (W.mons && W.mons[me.map]) || []; if (!list.length) return false;
  if (w.type === 'bow') { const tg = nearestMonster(8, true); return !!tg; }
  const [dx0, dy0] = DIRS[me.dir], range = w.type === 'dagger' ? 1.35 : combo === 2 ? 2 : 1.75, arc = combo === 2 ? -.6 : w.type === 'dagger' ? .35 : .1;
  return list.some(mo => { const dx = mo.x - me.x, dy = mo.y - (me.y - .3), d = Math.hypot(dx, dy); return d <= range && (d <= .6 || (dx * dx0 + dy * dy0) / d >= arc); });
}
attackWith = function (idx, target) { const before = atkCD; _attackWithR(idx, target); if (atkCD > before && atkCD > 0) { const s = inv[idx], w = s && weaponOf(s.id, s.lv); if (w && swingHits(w)) windHit(w.dmg * (1 + gearStats().atk)); } };
// hasar alma: rüzgâr kalkanı, inat ve sunpownd kalkanı
// hurtMe game.js'te tanımlı (en son yüklenir) → kancayı oyun açılınca tak
function ringHooks() { if (hurtMe._r) return; const _hurtMeR = hurtMe; hurtMe = function (dmg, fx0, fy0) {
  if (me.faint || (me.inv && Date.now() < me.inv)) return _hurtMeR(dmg, fx0, fy0);
  if (hasRing('r_wind') && RING.flow >= 100 && !RING.shield) { RING.shield = Math.round(HPMAX * .3); RING.shT = performance.now() + 2500; RING.flow = 0; sfx('whoosh'); dmgNumber(me.x, me.y - 1.6, '🌪️', false, '#8fd0ff'); }
  if (RING.shield > 0) { const a = Math.min(RING.shield, dmg); RING.shield -= a; dmg -= a; if (dmg <= 0) { me.inv = Date.now() + 500; dmgNumber(me.x, me.y - 1.3, 0, false, '#8fd0ff'); return; } }
  if (hasRing('r_sun')) { RING.grit = Math.min(GRIT_MAX(), RING.grit + dmg); RING.gritT = performance.now(); }
  return _hurtMeR(dmg, fx0, fy0);
}; hurtMe._r = 1; }
// 👊 sunpownd: çek + gerçek hasar
function sunPunch() {
  if (!hasRing('r_sun') || RING.sunCD > 0 || me.faint) return;
  const s = inv[selIdx], w = s && isWeapon(s.id) ? weaponOf(s.id, s.lv) : null, base = (w ? w.dmg : 12) * 1.4 + 20;
  const pow = Math.round(base + RING.grit * 1.2);
  act({ k: 'sunpull', x: me.x, y: me.y, dir: me.dir, pow });
  RING.shield = Math.max(RING.shield, Math.round(RING.grit * .6)); RING.shT = performance.now() + 2200; RING.grit = 0; RING.sunCD = SUN_CD;
  me.sw = TOOL_DUR; me.atkTool = 'sword'; me.combo = 2; RING.fx = performance.now(); sfx('hit'); shake(3); vibrate(80);
}
addEventListener('keydown', e => { if (!running || chatOpen || anyModalOpen()) return; if (e.key === 'q' || e.key === 'Q' || e.key === 'r' || e.key === 'R') sunPunch(); });
// her kare: akış, inat azalması, bekleme süresi, arayüz
function ringTick(dt) {
  if (!W || !running) return; ringHooks();
  if (RING.lastX !== null && hasRing('r_wind') && RING.flow < 100) { const d = Math.hypot(me.x - RING.lastX, me.y - RING.lastY); if (d < 1) RING.flow = Math.min(100, RING.flow + d * 9); }
  RING.lastX = me.x; RING.lastY = me.y;
  if (RING.shield && performance.now() > RING.shT) RING.shield = 0;
  if (RING.grit > 0 && performance.now() - RING.gritT > 4000) RING.grit = Math.max(0, RING.grit - dt * HPMAX * .15);
  RING.sunCD = Math.max(0, RING.sunCD - dt);
  ringHud();
}
setInterval(() => { try { ringTick(.1); } catch (e) { } }, 100);
function ringHud() {
  const wnd = hasRing('r_wind'), sun = hasRing('r_sun'); let h = $('ringHud'), b = $('sunBtn');
  if (!h) { h = document.createElement('div'); h.id = 'ringHud'; document.body.appendChild(h); }
  if (!b) { b = document.createElement('button'); b.id = 'sunBtn'; b.innerHTML = '👊<span></span>'; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); sunPunch(); }); document.body.appendChild(b); }
  const hide = !running || anyModalOpen() || storyPlaying || (!wnd && !sun);
  h.classList.toggle('hidden', hide); b.classList.toggle('hidden', hide || !sun);
  if (hide) return;
  let html = '';
  if (wnd) html += `<div class="rh"><b>🌪️</b><span class="dots">${[0, 1].map(i => `<i class="${RING.stacks > i ? 'on' : ''}"></i>`).join('')}</span><div class="bar"><i style="width:${RING.flow}%;background:${RING.flow >= 100 ? '#8fd0ff' : '#5a8ab0'}"></i></div></div>`;
  if (sun) html += `<div class="rh"><b>👊</b><div class="bar"><i style="width:${RING.grit / GRIT_MAX() * 100}%;background:#f0a030"></i></div></div>`;
  if (RING.shield) html += `<div class="rh sh">🛡️ ${RING.shield}</div>`;
  if (h._h !== html) { h._h = html; h.innerHTML = html; }
  const cd = RING.sunCD; b.classList.toggle('cd', cd > 0); b.querySelector('span').textContent = cd > 0 ? Math.ceil(cd) : '';
}
// host eylemleri
function ringAction(a, r, m) {
  W.mons = W.mons || {}; const list = W.mons[m.id] || [];
  if (a.k === 'tornado') { W.proj = W.proj || {}; const pl = W.proj[m.id] || (W.proj[m.id] = []); pl.push({ id: W.nid++, k: 'tornado', own: 'p', pierce: 1, hits: {}, x: a.x, y: a.y, vx: Math.cos(a.ang) * 7, vy: Math.sin(a.ang) * 7, dmg: Math.max(1, a.pow | 0), crit: false, life: 1.2 }); r.ok = true; return; }
  if (a.k === 'sunpull') {
    const pow = Math.max(1, a.pow | 0), [dx0, dy0] = DIRS[a.dir || 0];
    for (const mo of list) { const dx = a.x - mo.x, dy = a.y - mo.y, d = Math.hypot(dx, dy); if (d < 4.2 && d > .9) { const k = Math.min(d - .8, 2.6) / d, nx = mo.x + dx * k, ny = mo.y + dy * k; if (MONS[mo.k].fly || walkableFor(m, Math.floor(nx), Math.floor(ny))) { mo.x = nx; mo.y = ny; } } if (!MONS[mo.k].boss && d < 4.2) { mo.st = 'rec'; mo.t = .8; } }
    for (let i = list.length - 1; i >= 0; i--) { const mo = list[i], dx = mo.x - a.x, dy = mo.y - .3 - a.y, d = Math.hypot(dx, dy); if (d < 2.6) hitMonster(m, list, i, pow, true, dx0 * .4 + dx * .2, dy0 * .4 + dy * .2); }
    r.ok = true; dirty = true;
  }
}
// hortum çizimi
function drawTornado(g, X, Y, now) {
  for (let i = 0; i < 7; i++) { const t = i / 6, w = 3 + t * 7, y = Y + 6 - t * 18, sw = Math.sin(now / 60 + i) * (1.5 + t * 2); g.strokeStyle = `rgba(${200 - i * 6},${230 - i * 4},255,${.8 - t * .35})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(X + sw, y, w, 1.6 + t, 0, 0, 7); g.stroke(); }
  for (let i = 0; i < 4; i++) { const a = now / 90 + i * 1.6; g.fillStyle = '#e8f6ff'; g.fillRect(X + Math.cos(a) * 8, Y - 4 + Math.sin(a) * 6, 1, 1); }
}
// sunpownd vuruş efekti (oyuncunun etrafında şok dalgası)
function drawSunFx(g, X, Y, now) { if (!RING.fx) return; const q = (now - RING.fx) / 450; if (q > 1) return; g.strokeStyle = `rgba(255,170,60,${1 - q})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(X, Y, 8 + q * 34, 3 + q * 12, 0, 0, 7); g.stroke(); }
// yüzük simgeleri
const _iconOverridesR = typeof iconOverrides === 'function' ? iconOverrides : null;
iconOverrides = function () {
  if (_iconOverridesR) _iconOverridesR();
  const I = fn => { const c = mk(32, 32, fn); c._hi = 1; return c; };
  ICON.r_wind = I(g => { g.strokeStyle = '#c8d4e0'; g.lineWidth = 4; g.beginPath(); g.ellipse(16, 20, 10, 8, 0, 0, 7); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(15, 18.5, 9, 6.5, 0, 3.4, 5.8); g.stroke();
    for (let i = 0; i < 4; i++) { g.strokeStyle = ['#8fd0ff', '#bfe6ff', '#5fb4ea', '#e8f6ff'][i]; g.lineWidth = 1.8; g.beginPath(); g.ellipse(16 + Math.sin(i) * 1.5, 11 - i * 2.4, 3 + i * 1.8, 1.4 + i * .3, 0, 0, 7); g.stroke(); } sE(g, 16, 13, 2.5, 2.5, '#5fb4ea'); sE(g, 15.3, 12.3, .9, .9, '#ffffff'); });
  ICON.r_sun = I(g => { g.strokeStyle = '#c8902a'; g.lineWidth = 4.5; g.beginPath(); g.ellipse(16, 20, 10, 8, 0, 0, 7); g.stroke(); g.strokeStyle = '#ffd870'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(15, 18.5, 9, 6.5, 0, 3.4, 5.8); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; sL(g, 16 + Math.cos(a) * 5, 11 + Math.sin(a) * 5, 16 + Math.cos(a) * 9, 11 + Math.sin(a) * 9, 1.6, '#ffb030'); } sE(g, 16, 11, 5, 5, '#f07a20'); sE(g, 16, 11, 3.2, 3.2, '#ffd040'); sE(g, 14.8, 9.8, 1.1, 1.1, '#fff6c0'); });
};
