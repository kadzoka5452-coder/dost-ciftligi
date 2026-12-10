'use strict';
/* =========================================================
   Gölge Kadir 2
   - Saldırılar: Kadir hedefe kara bir hızla atılır; sırayla tek
     kesik, çift pençe ve yerden fırlayan gölge dikenleri. Arkasında
     gölge izleri kalır. Hepsi otomatiktir.
   - Ruh çekme: gölge Kadir'in yakınında ölen yaratığın ruhu ona
     uçar ve içine çekilir; her ruh +5 can.
   - Çıldırma: Kadir bayıldığı yerde kalkar, kontrol oyuncudan alınır.
     Önce bulunduğu yerdeki canavarları temizler, sonra köye koşup
     köylüleri kovalar. Köylüler kaçar; yakalananlar 3 vuruşta bayılır
     ve ertesi sabah kendine gelir. Mehlika ✨ ile sakinleştirince biter.
   ========================================================= */
const SH2 = { dash: null, atk: 0, planT: 0, fx: [], trail: [], souls: [], mons: null, monMap: '', sil: new Map(), trailT: {}, lastK: {} };
const SH2_TYPES = ['slash', 'claw', 'spike'], SH2_NHP = 30, SH2_NDMG = 11;
const SH2_SCREAM = ['İmdat!', 'Kaçııın!', 'Gölge geliyor!', 'Aaaa!', 'Yardım edin!'];
const sh2Shadowy = p => !!(p && p.bd && !p.faint && (p.bd.r || p.bd.s >= .3));
const sh2Rmp = () => typeof BOND !== 'undefined' && BOND.rmp && bondIsK(me) && !me.faint;
const sh2Ease = q => 1 - Math.pow(1 - q, 3);

// ---------------- Kadir'in cihazı: hedef seçimi ve atılma ----------------
function sh2Target(meh) {
  const list = (W.mons && W.mons[me.map]) || [], rmp = BOND.rmp, reach = rmp ? 2.8 : 5;
  let best = null, bs = 1e9;
  for (const mo of list) {
    const mx = mo.rx ?? mo.x, my = mo.ry ?? mo.y, d = Math.hypot(mx - me.x, my - me.y); if (d > reach) continue;
    const pr = !rmp && meh && meh.map === me.map ? Math.hypot(mx - (meh.rx ?? meh.x), my - (meh.ry ?? meh.y)) * .6 : 0;
    if (d + pr < bs) { bs = d + pr; best = { kind: 'mon', id: mo.id, x: mx, y: my }; }
  }
  if (best || !rmp) return best;
  for (const [id, s] of Object.entries(W.npcs || {})) {
    if (s.map !== me.map || (s.vs && s.vs.ko)) continue; const nx = s.rx ?? s.x, ny = s.ry ?? s.y, d = Math.hypot(nx - me.x, ny - me.y);
    if (d < 2.8 && d < bs) { bs = d; best = { kind: 'npc', id, x: nx, y: ny }; }
  }
  return best;
}
function sh2Reach(tx, ty) {
  // atılma noktası: hedefin 0,8 kare önü; duvara çarparsa son boş nokta
  const dx = tx - me.x, dy = ty - me.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, end = Math.max(0, d - .8);
  let lx = me.x, ly = me.y;
  for (let s = .1; s <= end; s += .1) { const x = me.x + ux * s, y = me.y + uy * s; if (collides(x, y)) break; lx = x; ly = y; }
  return [lx, ly];
}
function sh2Strike(tg) {
  const type = SH2_TYPES[SH2.atk++ % 3], k = BOND.rmp ? 1 : BOND.shd, m = MAPS[me.map] || {};
  const pow = Math.round((10 + 32 * k) * (1 + (m.mine || 0) / 20));
  const dx = tg.x - me.x, dy = tg.y - me.y; me.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
  me.emote = null; me.walk = null;
  const to = type === 'spike' ? [me.x, me.y] : sh2Reach(tg.x, tg.y);
  SH2.dash = { type, tg, pow, crit: k > .8 && Math.random() < .3, from: [me.x, me.y], to, t0: performance.now(), hit: 0, back: !BOND.rmp };
  BOND.k++; BOND.atype = type; BOND.last = { x: Math.round(tg.x * 100) / 100, y: Math.round(tg.y * 100) / 100, n: tg.kind === 'npc' ? tg.id : '' };
  BOND.cd = BOND.rmp ? .85 : Math.max(.7, 1.6 - .9 * k);
  sh2Snd(type === 'spike' ? 'slam' : 'dash');
}
// atılma zamanlaması (sn): gidiş, vuruş anında bekleme, dönüş
const SH2_OUT = .16, SH2_HOLD = .14, SH2_BACK = .24, SH2_SPIKE = .28;
function sh2DashTick() {
  const D = SH2.dash; if (!D) return;
  const u = (performance.now() - D.t0) / 1000;
  if (D.type === 'spike') {
    if (!D.hit && u >= SH2_SPIKE) { D.hit = 1; sh2Hit(D, 1.25); }
    if (u > SH2_SPIKE + .25) SH2.dash = null; return;
  }
  if (u < SH2_OUT) { const q = sh2Ease(u / SH2_OUT); me.x = D.from[0] + (D.to[0] - D.from[0]) * q; me.y = D.from[1] + (D.to[1] - D.from[1]) * q; me.moving = true; }
  else if (u < SH2_OUT + SH2_HOLD) { me.x = D.to[0]; me.y = D.to[1]; if (!D.hit) { D.hit = 1; sh2Hit(D, D.type === 'claw' ? 1.3 : 1.15); } if (D.type === 'claw' && D.hit === 1 && u > SH2_OUT + .09) { D.hit = 2; sh2Hit(D, 1.3, .6); } }
  else if (D.back && u < SH2_OUT + SH2_HOLD + SH2_BACK) { const q = sh2Ease((u - SH2_OUT - SH2_HOLD) / SH2_BACK); const x = D.to[0] + (D.from[0] - D.to[0]) * q, y = D.to[1] + (D.from[1] - D.to[1]) * q; if (!collides(x, y)) { me.x = x; me.y = y; } }
  else SH2.dash = null;
}
function sh2Hit(D, range, mul = 1) {
  const tg = D.tg;
  if (tg.kind === 'npc') act({ k: 'npcHit', id: tg.id, dmg: SH2_NDMG, x: me.x, y: me.y });
  else act({ k: 'attack', x: tg.x, y: tg.y + .3, dir: me.dir, pow: Math.round(D.pow * mul), crit: D.crit, range, arc: -1, kb: .9 });
  if (typeof shake === 'function') shake(D.type === 'spike' ? 3.2 : 2);
}

// ---------------- çıldırma: otomatik sürüş ----------------
function sh2Plan() {
  const m = MAPS[me.map]; if (!m || fade.dir || SH2.dash) return;
  const mons = (W.mons && W.mons[me.map]) || [];
  let tgt = null, bd = 1e9;
  for (const mo of mons) { const x = mo.rx ?? mo.x, y = mo.ry ?? mo.y, d = Math.hypot(x - me.x, y - me.y); if (d < bd) { bd = d; tgt = [x, y]; } }
  if (!tgt) for (const s of Object.values(W.npcs || {})) { if (s.map !== me.map || (s.vs && s.vs.ko)) continue; const x = s.rx ?? s.x, y = s.ry ?? s.y, d = Math.hypot(x - me.x, y - me.y); if (d < bd) { bd = d; tgt = [x, y]; } }
  if (tgt && bd < 2.3) { me.walk = null; return; }
  if (!tgt) tgt = sh2Exit(m);
  if (!tgt) { me.walk = null; return; }
  const path = findPath(m, Math.floor(me.x), Math.floor(me.y), Math.floor(tgt[0]), Math.floor(tgt[1]));
  me.walk = { path, tx: Math.floor(tgt[0]), ty: Math.floor(tgt[1]), act: false, lx: me.x, ly: me.y, ts: performance.now(), sf: 0, run: true, map: me.map };
}
// köylü olmayan yerden çıkış: madenden yukarı, sonra köye; köyde kimse yoksa köylülerin olduğu yere
function sh2Exit(m) {
  if (m.mine && m.up) return [m.up[0] + .5, m.up[1] + .5];
  const legTo = dest => { const r = mapRoute(me.map, dest); if (!r || !r.length) return null; if (LOCKED_HOMES.has(r[0].to) && homesLocked()) return null; return [r[0].x + .5, r[0].y + .5]; };
  if (me.map !== 'town') { const l = legTo('town'); if (l) return l; }
  const maps = {}; for (const s of Object.values(W.npcs || {})) if (!(s.vs && s.vs.ko)) maps[s.map] = (maps[s.map] || 0) + 1;
  for (const id of Object.keys(maps).sort((a, b) => maps[b] - maps[a])) { if (id === me.map) continue; const l = legTo(id); if (l) return l; }
  return null;
}
const SH2_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'];
function sh2Lock() {
  for (const k of SH2_KEYS) keys[k] = false;
  if (typeof joy !== 'undefined') { joy.dx = 0; joy.dy = 0; }
}

// ---------------- köylüler (ev sahibinde) ----------------
function sh2NpcHit(a, r) {
  const s = W.npcs[a.id], d = NPCS[a.id]; if (!s || !d || s.map !== a.map || (s.vs && s.vs.ko)) return;
  const now = Date.now(), hp = Math.max(0, (s._hp ?? SH2_NHP) - (a.dmg | 0 || SH2_NDMG)); s._hp = hp;
  s.vs = { h: Math.round(hp / SH2_NHP * 100) / 100, ht: now, fl: 1 }; s._flU = now + 4000; s._th = [a.x, a.y];
  const dx = s.x - a.x, dy = s.y - a.y, dd = Math.hypot(dx, dy) || 1, nx = s.x + dx / dd * .6, ny = s.y + dy / dd * .6;
  if (walkableFor(MAPS[s.map], Math.floor(nx), Math.floor(ny))) { s.x = nx; s.y = ny; }
  if (hp <= 0) {
    s.vs = { ko: 1, h: 0, ht: now }; s.path = []; s.legs = []; s._fp = null; s.moving = 0;
    const txt = `💫 ${d.n} korkudan bayıldı!`; showChat('npc', '🌑 Köy', txt); broadcast({ t: 'chat', id: 'npc', name: '🌑 Köy', text: txt });
  }
  r.ok = true;
}
function sh2Flee(s, dt) {
  const m = MAPS[s.map]; if (!m) return;
  if (!s._fp || !s._fp.length) {
    const [tx, ty] = s._th || [s.x, s.y]; let dx = s.x - tx, dy = s.y - ty; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const a = (Math.random() - .5) * 1.3, c = Math.cos(a), sn = Math.sin(a), rx = dx * c - dy * sn, ry = dx * sn + dy * c;
    const gx = Math.max(1, Math.min(m.w - 2, Math.round(s.x + rx * 7))), gy = Math.max(1, Math.min(m.h - 2, Math.round(s.y + ry * 7)));
    s._fp = findPath(m, Math.floor(s.x), Math.floor(s.y), gx, gy).slice(0, 14); if (!s._fp.length) return;
  }
  const [px, py] = s._fp[0], dx = px - s.x, dy = py - s.y, dist = Math.hypot(dx, dy), sp = 4 * dt;
  if (dist <= sp) { s.x = px; s.y = py; s._fp.shift(); } else { s.x += dx / dist * sp; s.y += dy / dist * sp; }
  s.moving = 1; s.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
}
function sh2NpcTick(orig, dt) {
  const now = Date.now(), threats = bondAll().filter(p => p.bd && p.bd.r && !p.faint), held = [], flee = [];
  for (const s of Object.values(W.npcs || {})) {
    if (s.vs && s.vs.ko) { held.push([s, s.talk]); s.talk = now + 1e7; continue; }
    const th = threats.find(p => p.map === s.map && Math.hypot((p === me ? p.x : p.x) - s.x, p.y - s.y) < 8);
    if (th) { if (!s.vs || !s.vs.fl) { s.vs = { h: s.vs && s.vs.h != null ? s.vs.h : 1, fl: 1 }; s._fp = null; } s._flU = now + 3500; s._th = [th.x, th.y]; }
    if (s.vs && s.vs.fl) {
      if (now > (s._flU || 0)) { s.vs = s._hp != null && s._hp < SH2_NHP ? { h: s.vs.h } : null; s.path = []; s.legs = []; s.si = -1; s._fp = null; }
      else { held.push([s, s.talk]); s.talk = now + 1e7; flee.push(s); }
    }
  }
  try { orig(dt); } finally { for (const [s, t] of held) s.talk = t; }
  for (const s of flee) sh2Flee(s, dt);
  for (const [, s] of held) if (s && s.vs && s.vs.ko) s.moving = 0;
}

// ---------------- sesler ----------------
function sh2Snd(kind, v = 1) {
  if (typeof SND === 'undefined' || !SND.ctx || SETTINGS.sfx <= 0) return;
  try {
    if (kind === 'dash') { nz({ dur: .22, type: 'bandpass', f: 300, f2: 2400, q: 1.4, g: .22 * v }); tn({ type: 'sawtooth', f: 110, f2: 55, dur: .25, g: .07 * v }); }
    else if (kind === 'slash') { nz({ dur: .16, type: 'bandpass', f: 4200, f2: 900, q: 1.2, g: .2 * v }); tn({ type: 'square', f: 180, f2: 60, dur: .14, g: .08 * v }); }
    else if (kind === 'claw') { for (let i = 0; i < 2; i++) nz({ dur: .1, type: 'bandpass', f: 5000, f2: 1400, q: 1.5, g: .18 * v, when: i * .09 }); tn({ type: 'sawtooth', f: 240, f2: 90, dur: .2, g: .06 * v }); }
    else if (kind === 'slam') { tn({ f: 70, f2: 35, dur: .4, g: .25 * v }); nz({ dur: .35, type: 'lowpass', f: 500, g: .25 * v }); }
    else if (kind === 'spike') { nz({ dur: .3, type: 'highpass', f: 1800, g: .16 * v }); for (let i = 0; i < 4; i++) tn({ type: 'triangle', f: 900 + i * 260, f2: 300, dur: .08, g: .05 * v, when: i * .03 }); }
    else if (kind === 'soul') { nz({ dur: .6, type: 'bandpass', f: 3000, f2: 300, q: 3, g: .12 * v }); [392, 311, 233].forEach((f, i) => tn({ type: 'sine', f, dur: .5, g: .05 * v, when: .1 + i * .07 })); }
    else if (kind === 'scream') { tn({ type: 'sawtooth', f: 820, f2: 1150, dur: .35, g: .03 * v }); }
  } catch (e) { }
}

// ---------------- herkesin cihazında: görüntüler ----------------
function sh2Sil(look, dir) {
  const key = JSON.stringify(look) + dir; let c = SH2.sil.get(key); if (c) return c;
  const src = charSpr(look, dir, 0); c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#1c0628'; g.fillRect(0, 0, c.width, c.height);
  if (SH2.sil.size > 40) SH2.sil.clear(); SH2.sil.set(key, c); return c;
}
function sh2Watch() {
  const now = performance.now(), all = bondAll();
  // atılan Kadir'in arkasında gölge izleri
  for (const p of all) {
    if (!p.bd || !p.bd.d || p.map !== me.map) continue; const key = p.id || 'me';
    if (now - (SH2.trailT[key] || 0) < 28) continue; SH2.trailT[key] = now;
    SH2.trail.push({ x: p === me ? p.x : (p.rx ?? p.x), y: p === me ? p.y : (p.ry ?? p.y), dir: p.dir || 0, look: p.look || (p === me ? me.look : null), at: now });
  }
  // yaratık ölümleri: yakında gölge Kadir varsa ruhu ona uçar
  const list = (W.mons && W.mons[me.map]) || [];
  if (SH2.monMap !== me.map) { SH2.monMap = me.map; SH2.mons = null; }
  const cur = {}; for (const mo of list) cur[mo.id] = { x: mo.rx ?? mo.x, y: mo.ry ?? mo.y, k: mo.k, t: mo.tier };
  if (SH2.mons) for (const [id, mo] of Object.entries(SH2.mons)) if (!cur[id]) {
    const k = all.filter(p => p.map === me.map && sh2Shadowy(p)).sort((a, b) => Math.hypot((a.rx ?? a.x) - mo.x, (a.ry ?? a.y) - mo.y) - Math.hypot((b.rx ?? b.x) - mo.x, (b.ry ?? b.y) - mo.y))[0];
    if (k && Math.hypot((k.rx ?? k.x) - mo.x, (k.ry ?? k.y) - mo.y) < 10) {
      const E = typeof SPI_EYES !== 'undefined' && SPI_EYES[mo.k], col = E ? E.c(mo.t) : '#c080ff';
      SH2.souls.push({ x: mo.x, y: mo.y - .6, to: k, col, at: now + 250, dur: 900 });
    }
  }
  SH2.mons = cur;
  // köylü vuruş anı (yerel saatle)
  for (const s of Object.values(W.npcs || {})) {
    if (!s.vs || !s.vs.ht || s.vs.ht === s._lht) continue; s._lht = s.vs.ht; s._lhit = now;
    if (s.map === me.map) { sfx('hit', .7, s.x, s.y); if (typeof dmgNumber === 'function') dmgNumber(s.rx ?? s.x, (s.ry ?? s.y) - 1.2, SH2_NDMG, false, '#ff6a6a'); if (s.vs.ko) sh2Snd('scream', .8); }
  }
}
const _bondStrikeFx0 = bondStrikeFx;
bondStrikeFx = function (p, b) {
  if (!b.a) return _bondStrikeFx0(p, b);
  SH2.fx.push({ t: b.a, map: p.map, x: b.x, y: b.y, at: performance.now(), seed: Math.random() * 6, dir: p.dir || 0 });
  sh2Snd(b.a === 'spike' ? 'spike' : b.a, p === me ? 1 : .7);
};
function sh2DrawFx(g, now) {
  // gölge izleri
  for (let i = SH2.trail.length - 1; i >= 0; i--) {
    const f = SH2.trail[i], u = (now - f.at) / 260; if (u > 1 || !f.look) { SH2.trail.splice(i, 1); continue; }
    g.globalAlpha = .55 * (1 - u); g.drawImage(sh2Sil(f.look, f.dir), Math.round(f.x * T - 8), Math.round(f.y * T + 3 - 23), 16, 24);
  }
  g.globalAlpha = 1;
  for (let i = SH2.fx.length - 1; i >= 0; i--) {
    const f = SH2.fx[i], u = (now - f.at) / 1000; if (f.map !== me.map || u > .7) { if (u > .7 || f.map !== me.map) SH2.fx.splice(i, 1); continue; }
    const X = f.x * T, Y = (f.y - .45) * T, delay = f.t === 'spike' ? .26 : .14, v = u - delay;
    if (v < 0) continue;
    if (f.t === 'slash') {
      const q = Math.min(1, v / .1), a0 = f.seed - 1.4, a1 = a0 + 2.8 * q, al = Math.max(0, 1 - v / .4);
      for (const [w, c] of [[5, `rgba(10,0,18,${al})`], [2.2, `rgba(170,40,255,${al})`], [.8, `rgba(255,220,255,${al})`]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(X, Y, 11, a0, a1); g.stroke(); }
    } else if (f.t === 'claw') {
      for (let set = 0; set < 2; set++) {
        const vv = v - set * .09; if (vv < 0) continue; const q = Math.min(1, vv / .07), al = Math.max(0, 1 - vv / .4), sgn = set ? -1 : 1;
        for (let j = -1; j <= 1; j++) {
          const ox = j * 3.4, x0 = X - 8 * sgn + ox, y0 = Y - 8, x1 = x0 + 16 * sgn * q, y1 = y0 + 16 * q;
          g.strokeStyle = `rgba(8,0,14,${al})`; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
          g.strokeStyle = `rgba(255,50,90,${al})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        }
      }
    } else if (f.t === 'spike') {
      const rise = v < .08 ? v / .08 : v < .3 ? 1 : Math.max(0, 1 - (v - .3) / .2), gy = Y + 7;
      g.fillStyle = `rgba(10,0,16,${.6 * Math.min(1, v * 6) * (1 - Math.max(0, v - .4) / .3)})`; g.beginPath(); g.ellipse(X, gy, 13, 4.5, 0, 0, 7); g.fill();
      for (let j = 0; j < 6; j++) {
        const a = j / 6 * Math.PI * 2 + f.seed, r = j % 2 ? 7 : 3.5, sx = X + Math.cos(a) * r, sy = gy + Math.sin(a) * r * .4, h = (j % 2 ? 10 : 15) * rise, w = j % 2 ? 2.4 : 3.2;
        g.fillStyle = '#0e0418'; g.beginPath(); g.moveTo(sx - w, sy); g.lineTo(sx, sy - h); g.lineTo(sx + w, sy); g.closePath(); g.fill();
        g.fillStyle = '#7a2ac0'; g.beginPath(); g.moveTo(sx - .6, sy - h * .2); g.lineTo(sx, sy - h); g.lineTo(sx + .8, sy - h * .25); g.closePath(); g.fill();
      }
    }
    // darbe kıvılcımları
    if (v < .35) { const q = v / .35; for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2 + f.seed, r = 3 + q * 15; g.fillStyle = j % 3 ? `rgba(14,0,22,${1 - q})` : `rgba(255,60,110,${1 - q})`; g.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r * .7), 2, 2); } }
  }
  // ruhlar: kıvrılarak gölge Kadir'e uçar, içine çekilir
  for (let i = SH2.souls.length - 1; i >= 0; i--) {
    const s = SH2.souls[i], p = s.to, u = (now - s.at) / s.dur;
    if (u < 0) { sh2SoulOrb(g, s.x * T, s.y * T + Math.sin(now / 90) * 1.5, s.col, 1, now); continue; }
    const tx = (p === me ? p.x : (p.rx ?? p.x)) * T, ty = ((p === me ? p.y : (p.ry ?? p.y)) - .7) * T;
    if (u >= 1) {
      if (!s.done) { s.done = now; sh2Snd('soul', p === me ? 1 : .6); if (p === me) { me.hp = Math.min(HPMAX, me.hp + 5); s.heal = 1; } }
      const w = (now - s.done) / 650; if (w > 1 || p.map !== me.map) { SH2.souls.splice(i, 1); continue; }
      g.strokeStyle = `rgba(140,50,220,${.8 * (1 - w)})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(tx, ty + 9, 4 + w * 13, 1.6 + w * 5, 0, 0, 7); g.stroke();
      g.strokeStyle = `rgba(20,0,30,${.7 * (1 - w)})`; g.beginPath(); g.ellipse(tx, ty + 9, 2 + w * 9, 1 + w * 3, 0, 0, 7); g.stroke();
      if (s.heal) { g.font = '8px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 2; g.strokeStyle = '#000'; g.globalAlpha = 1 - w; g.strokeText('+5', tx + 9, ty - 8 - w * 10); g.fillStyle = '#6aff7a'; g.fillText('+5', tx + 9, ty - 8 - w * 10); g.globalAlpha = 1; }
      continue;
    }
    const e = u * u, sx = s.x * T, sy = s.y * T, cx = (sx + tx) / 2 + Math.sin(s.at) * 18, cy = Math.min(sy, ty) - 22;
    const x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * tx, y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * ty;
    for (let j = 4; j >= 1; j--) { const e2 = Math.max(0, e - j * .05), x2 = (1 - e2) * (1 - e2) * sx + 2 * (1 - e2) * e2 * cx + e2 * e2 * tx, y2 = (1 - e2) * (1 - e2) * sy + 2 * (1 - e2) * e2 * cy + e2 * e2 * ty; sh2SoulOrb(g, x2, y2, s.col, .35 * (1 - j / 5), now); }
    sh2SoulOrb(g, x, y, s.col, 1 - u * .3, now);
  }
}
function sh2SoulOrb(g, x, y, col, a, now) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, a);
  const gr = g.createRadialGradient(x, y, 0, x, y, 6); gr.addColorStop(0, col + 'cc'); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.fillRect(x - 6, y - 6, 12, 12);
  g.fillStyle = '#ffffff'; g.fillRect(Math.round(x - .5), Math.round(y - 1), 1, 2); g.restore();
}
// köylü çizimi: baygın yatar; vurulunca parlar, can barı, panik
function npcKoDraw(g, d, s, X, Y, now) {
  g.save(); g.translate(X, Y - 2); g.rotate(-Math.PI / 2); g.drawImage(charSpr({ ...d.look, es: 'dot', ms: 'o' }, 0, 0), -12, -8, 16, 24); g.restore();
  for (let i = 0; i < 3; i++) { const a = now / 300 + i * 2.1; g.fillStyle = i % 2 ? '#ffe36a' : '#ffffff'; g.fillRect(Math.round(X - 10 + Math.cos(a) * 5), Math.round(Y - 10 + Math.sin(a) * 2), 1, 1); }
  emoteIcon(g, '💫', X - 10, Y - 14 + Math.sin(now / 400));
}
function npcVsDraw(g, d, s, X, Y, now, frame) {
  const v = s.vs, pn = performance.now();
  if (s._lhit && pn - s._lhit < 150) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7; g.drawImage(charSpr(d.look, s.dir, frame || 0), X - 8, Y - 23, 16, 24); g.restore(); }
  if (v.h != null && v.h < 1) { g.fillStyle = OUTC; g.fillRect(X - 7, Y - 27, 14, 3); g.fillStyle = '#e74c3c'; g.fillRect(X - 6, Y - 26, Math.max(0, 12 * v.h), 1); }
  if (v.fl) {
    const b = Math.abs(Math.sin(now / 120)) * 2; g.font = '9px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 2; g.strokeStyle = '#000'; g.strokeText('!', X, Y - 32 - b); g.fillStyle = '#ff4a4a'; g.fillText('!', X, Y - 32 - b);
    const u = (now / 1000 + (d.n || '').length) % 3; if (u < 1.2) bubble(g, SH2_SCREAM[((d.n || '').length + Math.floor(now / 3000)) % SH2_SCREAM.length], X, Y - 40);
    g.fillStyle = '#9fd4ff'; g.fillRect(X + 6, Y - 22 + (now / 60) % 6, 1, 2);
  }
}

addEventListener('load', () => {
  // vuruş: eski uzaktan darbe yerine atılma
  bondStrikeMon = function (meh) { if (SH2.dash || fade.dir) return; const tg = sh2Target(meh); if (tg) sh2Strike(tg); };
  const _bp = bondPub;
  bondPub = function (fl) { _bp(fl); if (me.bd) { me.bd.a = BOND.atype || 'slash'; me.bd.d = SH2.dash && SH2.dash.type !== 'spike' && (performance.now() - SH2.dash.t0) / 1000 < SH2_OUT + .05 ? 1 : 0; } };
  const _bb = bondBanner;
  bondBanner = function (on) { _bb(on); const b = $('bondBan'); if (on && b) b.innerHTML = '🌑 Gölgen kontrolü ele geçirdi, Mehlika\'yı bekle…<br><small style="font-weight:normal">Önce canavarları temizleyecek, sonra köylülerin peşine düşecek. Yalnızca Mehlika\'nın ışığı seni geri getirebilir.</small>'; };
  // ev sahibi: köylü vuruşları ve kaçış
  const _pa = performAction;
  performAction = function (pid, a) { if (a && a.k === 'npcHit') { const r = { give: {}, msg: null, ok: false }; try { sh2NpcHit(a, r); } catch (e) { console.error(e); } return r; } return _pa(pid, a); };
  const _nu = npcUpdate; npcUpdate = function (dt) { sh2NpcTick(_nu, dt); };
  const _nd = npcNewDay; npcNewDay = function () { for (const s of Object.values(W.npcs || {})) { s.vs = null; s._hp = null; s._fp = null; } return _nd(); };
  const _na = npcAction; npcAction = function (pid, a, r) { const s = W.npcs && W.npcs[a.npc]; if (s && s.vs && s.vs.ko) { r.msg = `💫 ${NPCS[a.npc].n} baygın yatıyor. Yarın kendine gelir.`; return; } return _na(pid, a, r); };
  // kontrol: çıldırmışken oyuncu sadece izler
  const ou = update;
  update = function (dt) {
    const rmp = running && sh2Rmp();
    if (rmp) sh2Lock();
    ou(dt);
    try {
      if (running && bondIsK(me)) { sh2DashTick(); if (rmp && !SH2.dash && (SH2.planT -= dt) <= 0) { SH2.planT = .35; sh2Plan(); } }
      if (running) sh2Watch();
    } catch (e) { console.error('[gölge2]', e); }
  };
  const _da = doAction; doAction = function () { if (sh2Rmp()) return; return _da.apply(this, arguments); };
  const _ut = useTile; useTile = function () { if (sh2Rmp()) return; return _ut.apply(this, arguments); };
  addEventListener('keydown', e => { if (!running || !sh2Rmp()) return; const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) return; const k = (e.key || '').toLowerCase(); if (k === 'escape') return; if (/^[a-z0-9 ]$/.test(k) || k === 'tab' || k === 'enter') { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  const orr = render;
  render = function (dt) {
    orr(dt);
    if (!SH2.fx.length && !SH2.trail.length && !SH2.souls.length) return;
    try { const g = ctx; g.save(); g.setTransform(Z, 0, 0, Z, -camX * Z, -camY * Z); sh2DrawFx(g, performance.now()); g.restore(); } catch (e) { }
  };
});
