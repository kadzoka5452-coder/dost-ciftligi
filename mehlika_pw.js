'use strict';
/* =========================================================
   Mehlika'nın güçleri
   👻 Görünmezlik: 5 saniye kimse (canavarlar ve diğer oyuncular)
      onu göremez. Enerjinin %20'si gider, 3 dakikada bir.
      Saldırınca bozulur. Yalnız Kadir haritada yerini görür.
   ✨ Sakinleştir: gölge formundaki Kadir'i (3 kare yakınında)
      ışıkla yatıştırır; gölge geri çekilir, Kadir biraz iyileşir.
   ========================================================= */
const MPW = { ivCd: 180000, ivDur: 5000, ivCost: .2, calmCd: 15000, calmT: 0, fx: [], btn: null, wasIv: false };
const mpwIsM = () => typeof isMehlika === 'function' && typeof me !== 'undefined' && me && isMehlika(me.name);
const mpwKey = () => 'dc_mpwiv_' + ((W && W.code) || 'x');
const mpwLast = () => { try { return +localStorage.getItem(mpwKey()) || 0; } catch (e) { return 0; } };
const mpwLeft = () => Math.max(0, MPW.ivCd - (Date.now() - mpwLast()));
const mpwIv = () => !!(me && me.ivU && Date.now() < me.ivU);
const mpwBusy = () => !running || me.faint || me.sleep || (typeof storyPlaying !== 'undefined' && storyPlaying) || fade.dir || anyModalOpen();
// gölge formundaki Kadir (yakında)
function mpwShadowK(r = 3) {
  return Object.values(others).find(p => p && p.bd && (p.bd.r || p.bd.s >= .3) && p.map === me.map && Math.hypot((p.rx ?? p.x) - me.x, (p.ry ?? p.y) - me.y) < r);
}

// ---------------- sesler ----------------
function mpwSnd(kind) {
  if (typeof SND === 'undefined' || !SND.ctx || SETTINGS.sfx <= 0) return;
  try {
    if (kind === 'in') { nz({ dur: .5, type: 'bandpass', f: 3000, f2: 600, q: 2, g: .12 }); [1568, 1175, 880, 659].forEach((f, i) => tn({ type: 'sine', f, dur: .3, g: .05, when: i * .06 })); }
    else if (kind === 'out') { nz({ dur: .35, type: 'bandpass', f: 600, f2: 2600, q: 2, g: .1 }); [659, 880, 1175].forEach((f, i) => tn({ type: 'sine', f, dur: .25, g: .05, when: i * .05 })); }
    else if (kind === 'calm') { [523, 659, 784, 1047, 1319].forEach((f, i) => tn({ type: 'triangle', f, dur: 1.2, g: .045, at: .08, when: i * .09 })); nz({ dur: 1.4, type: 'highpass', f: 5000, g: .04, at: .3 }); }
  } catch (e) { }
}

// ---------------- görünmezlik ----------------
function mpwInvis() {
  if (!mpwIsM() || mpwBusy()) return;
  if (mpwIv()) return;
  const left = mpwLeft(); if (left > 0) return toast(`👻 Görünmezlik dinleniyor: ${Math.ceil(left / 1000)} sn`);
  const cost = Math.round(ENERGYMAX * MPW.ivCost); if (energy <= cost) return toast('👻 Enerjin yetmiyor. Bir şey ye ya da dinlen.');
  energy -= cost; me.emote = null;
  try { localStorage.setItem(mpwKey(), String(Date.now())); } catch (e) { }
  me.ivU = Date.now() + MPW.ivDur; MPW.wasIv = true;
  mpwBurst(me.map, me.x, me.y, '#e8f0ff'); mpwSnd('in');
  toast(`👻 Görünmezsin! 5 saniye kimse seni göremez (-${cost} enerji)`);
}
function mpwReveal(why) {
  if (!me.ivU) return; me.ivU = 0;
  if (MPW.wasIv) { MPW.wasIv = false; mpwBurst(me.map, me.x, me.y, '#e8f0ff'); mpwSnd('out'); if (why) toast(why); }
}
// saldırınca görünmezlik bozulur
// (game.js en son yüklenir: act sarmalayıcısı load içinde)
function mpwWrapAct() {
  const _actMPW = act;
  act = function (a) {
    if (a && mpwIv() && (a.k === 'attack' || a.k === 'shoot' || a.k === 'tornado' || a.k === 'sunpull')) mpwReveal('👻 Saldırdın, görünmezliğin bozuldu.');
    return _actMPW.apply(this, arguments);
  };
}

// ---------------- sakinleştir ----------------
function mpwCalm(k) {
  if (!mpwIsM() || mpwBusy() || !k) return;
  const left = MPW.calmCd - (Date.now() - MPW.calmT); if (left > 0) return toast(`✨ Işığın toparlanıyor: ${Math.ceil(left / 1000)} sn`);
  MPW.calmT = Date.now(); if (mpwIv()) mpwReveal();
  ixSend(k.id, { k: 'bondCalm' });
  for (const p of Object.values(others)) ixSend(p.id, { k: 'mpwCalmFx', to: k.id, map: me.map });
  mpwCalmFx(me, k); mpwSnd('calm');
  toast(`✨ ${k.name}'in gölgesini ışığınla yatıştırıyorsun…`);
}
function mpwCalmFx(from, to) { MPW.fx.push({ t: 'beam', from, to, map: from.map, at: performance.now() }); }
function mpwBurst(map, x, y, col) { MPW.fx.push({ t: 'burst', map, x, y, col, at: performance.now() }); }

// Kadir tarafı: bondCalm artık kısmi gölgede de çalışır (gölge geri çekilir, 20 sn bastırılır, biraz can)
if (typeof bondCalm === 'function') {
  const _bc = bondCalm;
  bondCalm = function (by) {
    if (BOND.rmp) return _bc(by);
    if (!by || !(BOND.shd > .05)) return;
    BOND.shd = 0; BOND.sup = Date.now() + 20000; me.hp = Math.min(HPMAX, me.hp + 20);
    toast(`✨ ${by} gölgeni yatıştırdı. İçin ısındı… (+20 can)`);
    for (const p of Object.values(others)) ixSend(p.id, { k: 'bondCalmed', by });
  };
}
if (typeof bondTick === 'function') {
  const _bt = bondTick;
  bondTick = function (dt) { _bt(dt); if (BOND.sup && Date.now() < BOND.sup && !BOND.rmp) { BOND.shd = 0; if (typeof bondPub === 'function') bondPub(0); } };
}
const _onIxMPW = onIx;
onIx = function (m) {
  if (m && m.k === 'bondCalm' && typeof BOND !== 'undefined') { const who = String(m.fname || '').slice(0, 20); if (BOND.rmp || BOND.shd > .05) bondCalm(who); return; }
  if (m && m.k === 'mpwCalmFx') { const from = others[m.from] || Object.values(others).find(p => p.name === m.fname), to = m.to === me.id ? me : others[m.to]; if (from && to) mpwCalmFx(from, to); if (to === me || (from && from.map === me.map)) mpwSnd('calm'); return; }
  return _onIxMPW(m);
};

// ---------------- düğmeler ----------------
function mpwButtons() {
  const hud = $('hud'); if (!hud) return null;
  if (MPW.btn && MPW.btn.isConnected) return MPW.btn;
  const wrap = document.createElement('div'); wrap.id = 'mpwBtns';
  wrap.style.cssText = 'position:absolute;right:calc(env(safe-area-inset-right) + 18px);bottom:calc(env(safe-area-inset-bottom) + 318px);display:none;flex-direction:column;gap:6px;z-index:5';
  const mk = (id, fn) => { const b = document.createElement('button'); b.className = 'wood'; b.id = id; b.style.cssText = 'width:66px;height:50px;padding:2px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1'; b.innerHTML = '<span style="font-size:20px"></span><small style="font-size:10px;letter-spacing:.04em"></small>'; b.onclick = e => { e.preventDefault(); e.stopPropagation(); fn(); }; wrap.appendChild(b); return b; };
  mk('mpwCalmBtn', () => mpwCalm(mpwShadowK())); mk('mpwIvBtn', mpwInvis);
  hud.appendChild(wrap); return (MPW.btn = wrap);
}
function mpwSet(b, ic, lb, on, title) {
  if (b.children[0].textContent !== ic) b.children[0].textContent = ic;
  if (b.children[1].textContent !== lb) b.children[1].textContent = lb;
  b.style.opacity = on ? '1' : '.45'; b.style.filter = on ? '' : 'grayscale(1)'; b.title = title;
}
setInterval(() => {
  try {
    const isM = typeof running !== 'undefined' && running && mpwIsM();
    const w = (isM || MPW.btn) ? mpwButtons() : null; if (!w) return;
    if (!isM) { w.style.display = 'none'; return; }
    w.style.display = 'flex';
    const iv = mpwIv(), left = mpwLeft(), cost = Math.round(ENERGYMAX * MPW.ivCost);
    mpwSet($('mpwIvBtn'), '👻', iv ? Math.ceil((me.ivU - Date.now()) / 1000) + ' sn' : left > 0 ? Math.ceil(left / 1000) + ' sn' : 'Görünmez', iv || (left <= 0 && energy > cost), 'Görünmezlik (V): 5 sn kimse seni göremez · -%20 enerji · 3 dk\'da bir');
    const k = mpwShadowK(), cl = MPW.calmCd - (Date.now() - MPW.calmT), cb = $('mpwCalmBtn');
    cb.style.display = Object.values(others).some(p => p && p.bd && (p.bd.r || p.bd.s >= .3)) ? 'flex' : 'none';
    mpwSet(cb, '✨', cl > 0 ? Math.ceil(cl / 1000) + ' sn' : k ? 'Sakinleştir' : 'Yaklaş', !!k && cl <= 0, 'Sakinleştir (B): gölge formundaki Kadir\'i ışığınla yatıştır');
    if (MPW.wasIv && !iv) mpwReveal('👻 Görünmezliğin sona erdi.');
  } catch (e) { }
}, 250);
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const key = (e.key || '').toLowerCase(); if (key !== 'v' && key !== 'b') return;
  const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) return;
  if (!mpwIsM() || !running) return; e.preventDefault();
  if (key === 'v') mpwInvis(); else { const k = mpwShadowK(); if (k) mpwCalm(k); else toast('✨ Gölge formundaki Kadir\'e yaklaş'); }
});

// ---------------- çizim ----------------
function mpwDrawFx(g, now) {
  for (let i = MPW.fx.length - 1; i >= 0; i--) {
    const f = MPW.fx[i], u = (now - f.at) / 1000;
    if (f.map !== me.map) { if (u > 2) MPW.fx.splice(i, 1); continue; }
    if (f.t === 'burst') {
      if (u > .8) { MPW.fx.splice(i, 1); continue; }
      const X = f.x * T, Y = f.y * T - 8;
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2 + k, r = 4 + u * 22 * (0.6 + (k % 3) * .2); g.globalAlpha = (1 - u / .8) * .9; g.fillStyle = k % 3 ? f.col : '#ffffff'; g.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r * .7 - u * 6), k % 2 ? 2 : 1, k % 2 ? 2 : 1); }
      g.globalAlpha = (1 - u / .8) * .5; g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.ellipse(X, Y + 8, 3 + u * 16, 1 + u * 6, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
    } else if (f.t === 'beam') {
      if (u > 1.6) { MPW.fx.splice(i, 1); continue; }
      const fx = (f.from === me ? me.x : (f.from.rx ?? f.from.x)) * T, fy = (f.from === me ? me.y : (f.from.ry ?? f.from.y)) * T - 10;
      const tx = (f.to === me ? me.x : (f.to.rx ?? f.to.x)) * T, ty = (f.to === me ? me.y : (f.to.ry ?? f.to.y)) * T - 10;
      const a = u < .2 ? u / .2 : u > 1.2 ? 1 - (u - 1.2) / .4 : 1;
      g.save(); g.globalCompositeOperation = 'lighter';
      // ışık şeridi: dalgalı, parlak çekirdek
      for (const [w, c] of [[5, 'rgba(255,220,140,'], [2.4, 'rgba(255,245,210,'], [1, 'rgba(255,255,255,']]) {
        g.strokeStyle = c + (a * .6).toFixed(2) + ')'; g.lineWidth = w; g.beginPath();
        for (let s = 0; s <= 16; s++) { const q = s / 16, x = fx + (tx - fx) * q, y = fy + (ty - fy) * q - Math.sin(q * Math.PI) * 10 + Math.sin(q * 12 - now / 60) * 1.2; s ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      // hedefin etrafında halkalar ve tüyler
      for (let k = 0; k < 3; k++) { const q = ((u * 1.4) + k / 3) % 1; g.strokeStyle = `rgba(255,236,170,${(a * (1 - q) * .8).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(tx, ty + 10, 4 + q * 14, 1.5 + q * 5, 0, 0, 7); g.stroke(); }
      for (let k = 0; k < 8; k++) { const q = ((now / 1400) + k / 8) % 1; g.fillStyle = `rgba(255,250,220,${(a * (1 - q)).toFixed(2)})`; g.fillRect(Math.round(tx - 8 + (k * 37 % 16)), Math.round(ty + 6 - q * 22), 1, 2); }
      g.restore();
    }
  }
}

addEventListener('load', () => {
  mpwWrapAct();
  // görünmez oyuncu: başkaları hiç göremez (isim dahil); kendisi soluk bir siluet görür
  const od = drawPlayer;
  drawPlayer = function (g, p, x, y) {
    if (p !== me && p && p.iv) return;
    if (p === me && mpwIv()) {
      const blink = me.ivU - Date.now() < 1000 && Math.floor(Date.now() / 120) % 2;
      g.save(); g.globalAlpha = blink ? .5 : .28; try { return od(g, p, x, y); } finally { g.restore(); }
    }
    return od(g, p, x, y);
  };
  const orr = render;
  render = function (dt) {
    orr(dt);
    if (!MPW.fx.length) return;
    try { const g = ctx; g.save(); g.setTransform(Z, 0, 0, Z, -Math.round(camX * Z), -Math.round(camY * Z)); mpwDrawFx(g, performance.now()); g.restore(); } catch (e) { }
  };
  // eski ✨ eylemi (bond.js) yerine yeni sakinleştirme
  const oc = ctxAction;
  ctxAction = function () {
    if (mpwIsM() && !me.faint) { const k = mpwShadowK(); if (k) return { e: '✨', fn: () => mpwCalm(k) }; }
    return oc();
  };
});
