'use strict';
/* =========================================================
   Gölge ile Işık'ın bağı (Kadir ve Mehlika aynı oyundayken)
   - Mehlika'nın canı azaldıkça Kadir eksik canla orantılı olarak gölge
     formuna geçer; form güçlendikçe yakındaki yaratıklara kendiliğinden
     gölge darbeleri savurur (önce Mehlika'ya yakın olanlara).
   - Kadir bayılırsa Mehlika'nın onu kaldırmak için 1 dakikası vardır.
     Kaldırmazsa Kadir tamamen gölgeye teslim olur, kontrol oyuncudan
     çıkar ve köylülere saldırmaya başlar. Yalnızca Mehlika yanına gidip
     ✨ ile onu sakinleştirebilir.
   Durum her oyuncunun kendi cihazında hesaplanır, pubMe().bd ile
   herkese yayılır; darbe görüntüleri bd.k sayacından üretilir.
   ========================================================= */
const BOND = { shd: 0, rmp: false, cd: 0, k: 0, tgt: null, hits: 0, last: null, warned: {}, seenK: {}, fx: [], hintT: 0, banner: null, goneT: 0 };
const BOND_WAIT = 60000, BOND_MIN = .15, BOND_ACT = .3, BOND_REACH = 6;
const BOND_SCREAM = ['Aaa! Gölge!', 'İmdat! Kadir\'e bir şey oldu!', 'Kaçın! Gözleri kıpkırmızı!', 'Dur evlat, benim ben!', 'Yardım edin!', 'Bu Kadir değil… bu gölge!'];
const bondAll = () => [me, ...Object.values(others)];
const bondIsK = p => !!p && typeof isKadir === 'function' && isKadir(p.name);
const bondIsM = p => !!p && typeof isMehlika === 'function' && isMehlika(p.name);
const bondMeh = () => bondAll().find(p => p !== me && bondIsM(p)) || (bondIsM(me) ? me : null);
const bondMapName = id => (MAPS[id] && (MAPS[id].n || MAPS[id].name)) || 'köy';
const bondPos = s => [s.rx ?? s.x, s.ry ?? s.y];

// ---------------- Kadir'in cihazında: gölge seviyesi, otomatik darbe, kontrolden çıkma ----------------
function bondTick(dt) {
  if (!running || !W || !bondIsK(me)) { me.bd = null; return; }
  const meh = bondMeh(), now = Date.now();
  if (!meh) {   // Mehlika oyundan çıktıysa öfke birkaç saniyede söner
    if (BOND.rmp && (BOND.goneT += dt) > 5) bondCalm(null);
    BOND.shd = Math.max(0, BOND.shd - dt); bondPub(0); return;
  }
  BOND.goneT = 0;
  if (me.faint && !BOND.rmp) {
    const left = BOND_WAIT - (now - faintT);
    $('faintDoc').classList.add('hidden');
    bondFaintText(Math.max(0, Math.ceil(left / 1000)), meh.name);
    if (left <= 0) bondRampage();
    bondPub(Math.max(0, Math.ceil(left / 1000))); return;
  }
  bondFaintText(-1);
  if (BOND.rmp) { BOND.shd = 1; bondHunt(dt); bondPub(0); return; }
  // Mehlika'nın eksik canıyla orantılı gölge (yalnız aynı haritadayken)
  let tgt = 0;
  if (meh.map === me.map) { const miss = meh.faint ? 1 : 1 - Math.max(0, Math.min(HPMAX, meh.hp ?? HPMAX)) / HPMAX; tgt = miss >= BOND_MIN ? miss : 0; }
  BOND.shd += (tgt - BOND.shd) * Math.min(1, dt * (tgt > BOND.shd ? 2.5 : 1.2)); if (BOND.shd < .02) BOND.shd = 0;
  if (BOND.shd >= .55 && !BOND.warnShd) { BOND.warnShd = 1; toast(`🌑 ${meh.name} tehlikede, gölgen uyanıyor!`); } else if (BOND.shd < .2) BOND.warnShd = 0;
  BOND.cd -= dt;
  if (BOND.shd >= BOND_ACT && BOND.cd <= 0 && !me.sleep && !anyModalOpen()) bondStrikeMon(meh);
  bondPub(0);
}
function bondPub(fl) { const s = Math.round(BOND.shd * 100) / 100; me.bd = (s || fl || BOND.rmp || BOND.k) ? { s, r: BOND.rmp ? 1 : 0, f: fl, k: BOND.k, x: BOND.last ? BOND.last.x : 0, y: BOND.last ? BOND.last.y : 0, n: BOND.last ? BOND.last.n : '' } : null; }
// en yakın yaratık: Mehlika'ya yakın olanlar öncelikli
function bondStrikeMon(meh) {
  const list = (W.mons && W.mons[me.map]) || []; let best = null, bs = 1e9;
  for (const mo of list) {
    const mx = mo.rx ?? mo.x, my = mo.ry ?? mo.y, dk = Math.hypot(mx - me.x, my - me.y);
    if (dk > BOND_REACH) continue;
    const dm = meh.map === me.map ? Math.hypot(mx - meh.x, my - meh.y) : 99, sc = Math.min(dk, dm * .7);
    if (sc < bs) { bs = sc; best = mo; }
  }
  if (!best) return;
  const k = BOND.shd, mx = best.rx ?? best.x, my = best.ry ?? best.y, m = MAPS[me.map] || {};
  const pow = Math.round((10 + 32 * k) * (1 + (m.mine || 0) / 20));
  const dx = mx - me.x, dy = my - me.y; me.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
  act({ k: 'attack', x: mx, y: my + .3, dir: me.dir, pow, crit: k > .8 && Math.random() < .3, range: .7 + .5 * k, arc: -1, kb: .5 + .6 * k });
  BOND.cd = 1.5 - .9 * k; BOND.k++; BOND.last = { x: Math.round(mx * 100) / 100, y: Math.round(my * 100) / 100, n: '' };
}
// ---- kontrolden çıkma ----
function bondRampage() {
  BOND.rmp = true; BOND.tgt = null; BOND.hits = 0; BOND.cd = 1.2;
  me.faint = false; me.hp = HPMAX; energy = Math.max(energy, 30); me.emote = null; me.sleep = false;
  $('faintBox').classList.add('hidden'); bondFaintText(-1);
  sfx('hurt'); if (typeof shake === 'function') shake(6); vibrate && vibrate(200);
  bondBanner(true);
  const meh = bondMeh(), txt = `🌑 ${me.name}'in gölgesi kontrolden çıktı! Köylülere saldırıyor. ${meh ? meh.name : 'Mehlika'}, yanına gidip ✨ ile sakinleştir!`;
  toast(txt); for (const p of Object.values(others)) ixSend(p.id, { k: 'bondRmp', map: me.map });
}
function bondCalm(by) {
  if (!BOND.rmp) return;
  BOND.rmp = false; BOND.tgt = null; BOND.shd = .6; energy = Math.min(energy, 20); me.moving = false;
  bondBanner(false);
  toast(by ? `✨ ${by} gölgeni yatıştırdı. Kendine geldin…` : '🌒 Gölgen yavaşça çekildi. Kendine geldin…');
  for (const p of Object.values(others)) ixSend(p.id, { k: 'bondCalmed', by: by || '' });
}
// uyanık köylüler arasından hedef seç; bu haritada kimse yoksa gölge en kalabalık yere süzülür
function bondPickTarget() {
  const npcs = Object.entries(W.npcs || {}).filter(([id, s]) => s && MAPS[s.map] && !(typeof npcAsleep === 'function' && npcAsleep(id)));
  const here = npcs.filter(([, s]) => s.map === me.map && (!BOND.last || true));
  const pickNear = l => l.reduce((b, e) => { const [x, y] = bondPos(e[1]), d = Math.hypot(x - me.x, y - me.y) + (e[0] === BOND.prev ? 6 : 0); return !b || d < b.d ? { id: e[0], d } : b; }, null);
  if (here.length) return pickNear(here).id;
  if (!npcs.length) return null;
  const cnt = {}; for (const [, s] of npcs) cnt[s.map] = (cnt[s.map] || 0) + 1 + (s.map.startsWith('in_') ? 0 : 10);   // açık havadaki kalabalık önce
  const map = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], [id, s] = npcs.find(([, s]) => s.map === map), [x, y] = bondPos(s);
  // gölge adımı: karanlık bir patlamayla hedefin yanına geçer
  BOND.fx.push({ t: 'burst', map: me.map, x: me.x, y: me.y, at: performance.now() });
  me.map = map; me.x = x + (Math.random() < .5 ? -2 : 2); me.y = y + .5;
  if (collides(me.x, me.y)) { me.x = x; me.y = y + 1; }
  camX = null; if (typeof refreshEditBtn === 'function') refreshEditBtn();
  BOND.fx.push({ t: 'burst', map: me.map, x: me.x, y: me.y, at: performance.now() + 50 });
  return id;
}
function bondHunt(dt) {
  if (anyModalOpen() && typeof closeAllModals === 'function') closeAllModals();
  if (!BOND.tgt || !W.npcs[BOND.tgt] || W.npcs[BOND.tgt].map !== me.map) { BOND.tgt = bondPickTarget(); BOND.hits = 0; }
  const s = BOND.tgt && W.npcs[BOND.tgt]; me.moving = false; if (!s) return;
  const [tx, ty] = bondPos(s), dx = tx - me.x, dy = ty - me.y, d = Math.hypot(dx, dy);
  me.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
  BOND.cd -= dt;
  if (d > 1.1) {
    const sp = 5.2 * dt, nx = me.x + dx / d * sp, ny = me.y + dy / d * sp;
    let moved = false;
    if (!collides(nx, me.y)) { me.x = nx; moved = true; }
    if (!collides(me.x, ny)) { me.y = ny; moved = true; }
    if (!moved) { BOND.stuck = (BOND.stuck || 0) + dt; if (BOND.stuck > 1.2) { me.x = tx + (dx > 0 ? -1 : 1); me.y = ty + .3; BOND.stuck = 0; BOND.fx.push({ t: 'burst', map: me.map, x: me.x, y: me.y, at: performance.now() }); } }
    else BOND.stuck = 0;
    me.moving = moved;
  } else if (BOND.cd <= 0) {
    BOND.k++; BOND.last = { x: Math.round(tx * 100) / 100, y: Math.round(ty * 100) / 100, n: BOND.tgt }; BOND.cd = 1.6; BOND.hits++;
    ixSend('host', { k: 'bondHit', npc: BOND.tgt });
    if (BOND.hits >= 3) { BOND.prev = BOND.tgt; BOND.tgt = null; }
  }
}
function bondFaintText(sec, mname) {
  const box = $('faintBox'); if (!box) return; let sp = $('bondFl');
  if (sec < 0) { if (sp) sp.remove(); return; }
  if (!sp) { sp = document.createElement('div'); sp.id = 'bondFl'; sp.style.cssText = 'margin-top:6px;color:#ff8a8a;font-weight:bold'; box.appendChild(sp); }
  const t = `🌑 ${mname || 'Mehlika'} seni ${sec} sn içinde kaldırmazsa gölgen uyanacak!`; if (sp.textContent !== t) sp.textContent = t;
}
function bondBanner(on) {
  let b = $('bondBan');
  if (!on) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'bondBan'; b.style.cssText = 'position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:60;padding:8px 14px;border-radius:10px;background:rgba(20,0,26,.88);border:2px solid #a0203a;color:#ffd0d6;font:bold 14px/1.3 system-ui,sans-serif;text-align:center;pointer-events:none;box-shadow:0 0 18px rgba(160,20,50,.6)'; document.body.appendChild(b); }
  b.innerHTML = '🌑 Gölge kontrolü ele geçirdi!<br><small style="font-weight:normal">Sadece Mehlika seni sakinleştirebilir.</small>';
}

// ---------------- herkesin cihazında: uyarılar, darbe görüntüleri, köylü tepkileri ----------------
function bondWatch() {
  if (!running || !W) return;
  for (const p of bondAll()) {
    const b = p.bd; if (!b) continue;
    const key = p.id || 'me';
    if (b.k && BOND.seenK[key] !== undefined && b.k !== BOND.seenK[key] && p.map === me.map) bondStrikeFx(p, b);
    BOND.seenK[key] = b.k || 0;
    if (p !== me && bondIsM(me) && b.f > 0 && !BOND.warned[key]) { BOND.warned[key] = 1; toast(`⚠️ ${p.name} bayıldı! ${b.f} sn içinde kaldırmazsan gölgesi uyanacak!`); }
    if (!(b.f > 0)) BOND.warned[key] = 0;
  }
  // Mehlika'ya Kadir'in nerede olduğunu hatırlat
  if (bondIsM(me)) { const k = Object.values(others).find(p => p.bd && p.bd.r); if (k && Date.now() - BOND.hintT > 15000) { BOND.hintT = Date.now(); toast(k.map === me.map ? `🌑 ${k.name} burada! Yanına git ve ✨ ile sakinleştir.` : `🌑 ${k.name} şu an: ${bondMapName(k.map)}`); } }
}
function bondStrikeFx(p, b) {
  const nowp = performance.now();
  BOND.fx.push({ t: 'strike', map: p.map, from: p, x: b.x, y: b.y, at: nowp, npc: !!b.n });
  if (b.n && W.npcs[b.n]) { const s = W.npcs[b.n]; s.say = { text: BOND_SCREAM[Math.floor(Math.random() * BOND_SCREAM.length)], until: Date.now() + 2200 }; s.bondHit = Date.now(); }
  if (typeof sfx === 'function') sfx('hit', .6);
}
// ---- dünya üstü çizim: gölge şeritleri, patlamalar, geri sayım halkası ----
function bondDraw(nowp) {
  if (typeof ctx === 'undefined' || !running) return;
  BOND.fx = BOND.fx.filter(f => nowp - f.at < 700);
  const fl = bondAll().filter(p => p.map === me.map && p.bd && (p.bd.f > 0 || p.bd.r));
  if (!BOND.fx.length && !fl.length) return;
  const g = ctx; g.save();
  try {
    g.setTransform(Z, 0, 0, Z, -camX * Z, -camY * Z);
    for (const f of BOND.fx) {
      if (f.map !== me.map) continue; const u = (nowp - f.at) / 700; if (u < 0) continue;
      const X = f.x * T, Y = (f.y - .4) * T;
      if (f.t === 'strike') {
        const p = f.from, X0 = (p.rx ?? p.x) * T, Y0 = ((p.ry ?? p.y) - .7) * T, q = Math.min(1, u * 3);
        g.strokeStyle = `rgba(14,2,22,${.85 * (1 - u)})`; g.lineWidth = 3 * (1 - u) + 1; g.lineCap = 'round';
        g.beginPath(); g.moveTo(X0, Y0);
        for (let i = 1; i <= 8; i++) { const t = i / 8 * q, wx = X0 + (X - X0) * t + Math.sin(t * 9 + nowp / 60) * 3 * (1 - t), wy = Y0 + (Y - Y0) * t - Math.sin(t * Math.PI) * 10; g.lineTo(wx, wy); }
        g.stroke();
        if (u > .25) { const r = 4 + 10 * (u - .25); g.fillStyle = `rgba(20,0,30,${.6 * (1 - u)})`; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.fillStyle = `rgba(255,40,60,${.9 * (1 - u)})`; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + f.at; g.fillRect(Math.round(X + Math.cos(a) * r * 1.2), Math.round(Y + Math.sin(a) * r * .8), 1, 1); } }
      } else if (f.t === 'burst') {
        for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 4 + u * 18; g.fillStyle = `rgba(12,0,20,${.8 * (1 - u)})`; g.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r * .6), 2, 2); }
        g.fillStyle = `rgba(10,0,16,${.5 * (1 - u)})`; g.beginPath(); g.ellipse(X, Y + 6, 10 * (1 - u) + 2, 4, 0, 0, 7); g.fill();
      }
    }
    // bayılan Kadir'in üstünde azalan geri sayım halkası
    for (const p of fl) {
      const X = (p.rx ?? p.x) * T, Y = ((p.ry ?? p.y) - 1.9) * T;
      if (p.bd.f > 0) {
        const q = p.bd.f / 60; g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(X, Y, 7, 0, 7); g.fill();
        g.strokeStyle = q < .25 ? '#ff4a4a' : '#c080ff'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * q); g.stroke();
        g.fillStyle = '#fff'; g.font = '6px ' + PFONT; g.textAlign = 'center'; g.fillText(String(p.bd.f), X, Y + 2);
      } else if (p !== me && bondIsM(me)) {
        const d = Math.hypot((p.rx ?? p.x) - me.x, (p.ry ?? p.y) - me.y), a = .6 + .4 * Math.sin(nowp / 200);
        g.fillStyle = `rgba(255,230,150,${a})`; g.font = '9px ' + PFONT; g.textAlign = 'center'; g.fillText(d < 2 ? '✨' : '⬇', X, Y);
      }
    }
  } finally { g.restore(); }
}

// ---------------- ağ: köylüye vurulunca dostluk düşer (sunucu), uyarılar ----------------
const _onIxBond = onIx;
onIx = function (m) {
  const who = String(m.fname || '').slice(0, 20);
  switch (m.k) {
    case 'bondHit': {
      if (role !== 'host' || !W.npcs || !W.npcs[m.npc]) return;
      const fr = W.friend[who] || (W.friend[who] = {}); fr[m.npc] = Math.max(0, (fr[m.npc] || 0) - 40); dirty = true; return;
    }
    case 'bondRmp': toast(bondIsM(me) ? `🌑 ${who}'in gölgesi kontrolden çıktı (${bondMapName(m.map)})! Yanına gidip ✨ ile sakinleştir!` : `🌑 ${who}'in gölgesi kontrolden çıktı! Mehlika onu sakinleştirmeli.`); BOND.hintT = Date.now(); return;
    case 'bondCalm': if (BOND.rmp) bondCalm(who); return;
    case 'bondCalmed': toast(m.by ? `✨ ${m.by}, ${who}'in gölgesini yatıştırdı.` : `🌒 ${who} kendine geldi.`); return;
  }
  return _onIxBond(m);
};

addEventListener('load', () => {
  // gölge formu: Kadir'in hazır gölge çizimi (silüet, ruhlar, fırtına) bağ seviyesiyle kullanılır
  if (typeof drawPlayer === 'function') {
    const od = drawPlayer;
    drawPlayer = function (g, p, x, y) {
      const s = p && p.bd && p.bd.s;
      if (!s || s < .05 || (KDR.who && KDR.k > 0) || document.getElementById('kdr')) return od(g, p, x, y);
      KDR.who = p; KDR.k = Math.min(1, s);
      try { return od(g, p, x, y); } finally { KDR.who = null; KDR.k = 0; }
    };
  }
  // kontrol gölgedeyken oyuncunun hareketi ve eylemleri geçersiz
  if (typeof update === 'function') {
    const ou = update;
    update = function (dt) {
      const lock = BOND.rmp && bondIsK(me), x0 = me.x, y0 = me.y, m0 = me.map;
      ou(dt);
      if (lock && me.map === m0) { me.x = x0; me.y = y0; }
      try { bondTick(Math.min(.1, dt)); bondWatch(); } catch (e) { console.error('[bond]', e); }
    };
  }
  if (typeof render === 'function') { const orr = render; render = function (dt) { orr(dt); try { bondDraw(performance.now()); } catch (e) { } }; }
  if (typeof ctxAction === 'function') {
    const oc = ctxAction;
    ctxAction = function () {
      if (BOND.rmp && bondIsK(me)) return { e: '🌑', fn: () => toast('🌑 Gölge kontrolde… Mehlika\'yı bekle.') };
      if (bondIsM(me) && !me.faint) {
        const k = Object.values(others).find(p => p.bd && p.bd.r && p.map === me.map && Math.hypot((p.rx ?? p.x) - me.x, (p.ry ?? p.y) - me.y) < 2);
        if (k) return { e: '✨', fn: () => { ixSend(k.id, { k: 'bondCalm' }); sfx('coin', .6); toast(`✨ ${k.name}'in gölgesini yatıştırıyorsun…`); } };
      }
      return oc();
    };
  }
  if (typeof attackWith === 'function') { const oa = attackWith; attackWith = function (...a) { if (BOND.rmp && bondIsK(me)) return; return oa(...a); }; }
  if (typeof hurtMe === 'function') { const oh = hurtMe; hurtMe = function (...a) { if (BOND.rmp && bondIsK(me)) return; return oh(...a); }; }
  if (typeof onNewDay === 'function') { const on = onNewDay; onNewDay = function (d) { if (BOND.rmp) { BOND.rmp = false; bondBanner(false); } BOND.shd = 0; return on(d); }; }
});
