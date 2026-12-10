'use strict';
/* =========================================================
   Yüzme: gölde ve çiftlikteki derede suya girilir.
   Suda karakterin yalnız başı ve omuzları görünür, kulaç atar,
   etrafında halkalar ve sıçrayan damlalar olur. Yüzerken yavaş
   gidilir, enerji yavaşça azalır, alet kullanılamaz.
   ========================================================= */
const SWIM_MAPS = new Set(['farm', 'lake']);
const SWM = { was: false, strokeT: 0, warnT: 0, drops: [] };
function swimAt(map, x, y) {
  if (!SWIM_MAPS.has(map)) return false; const m = MAPS[map]; if (!m) return false;
  return tget(m, Math.floor(x), Math.floor(y)) === TT.W;
}
const meSwim = () => typeof me !== 'undefined' && me && !me.faint && swimAt(me.map, me.x, me.y);

// suya girilebilsin (yalnız oyuncunun kendi hareketi için; canavarlar ve köylüler giremez)
function swimWrap() {
  const _blockedTileSW = blockedTile;
  blockedTile = function (tx, ty) {
    const m = MAPS[me.map];
    if (m && SWIM_MAPS.has(m.id) && tget(m, tx, ty) === TT.W) { const ob = O(m.id), o = ob && ob[K(tx, ty)]; if (!o || o.k === 'grass') return false; }
    return _blockedTileSW(tx, ty);
  };
  // suda yavaş: koşu yok
  if (typeof runMul === 'function') { const _rm = runMul; runMul = function () { return meSwim() ? .58 : _rm(); }; }
}

function swimSplash(x, y, n = 8, big) {
  for (let i = 0; i < n; i++) particles.push({ x: x * T + (Math.random() - .5) * 8, y: y * T - 1, vx: (Math.random() - .5) * (big ? 80 : 45), vy: -30 - Math.random() * (big ? 70 : 40), l: .4 + Math.random() * .3, c: i % 3 ? '#cfefff' : '#ffffff', s: big && i % 2 ? 2 : 1 });
}
function swimTick(dt) {
  const sw = meSwim();
  if (sw !== SWM.was) {
    SWM.was = sw;
    if (sw) { me.emote = null; fish = null; me.sleep = false; sfx('plop', 1); sfx('water', .8); swimSplash(me.x, me.y, 14, true); if (!SWM.hinted) { SWM.hinted = 1; toast('🏊 Yüzüyorsun! Suda yavaş gidersin ve enerjin yavaşça azalır.'); } }
    else { sfx('water', .6); swimSplash(me.x, me.y, 8); }
  }
  if (!sw) return;
  if (me.emote) me.emote = null;
  // enerji: kulaç atarken daha çok
  const drain = (me.moving ? .9 : .25) * dt;
  if (energy > 3) energy = Math.max(3, energy - drain);
  else if (Date.now() - SWM.warnT > 6000) { SWM.warnT = Date.now(); toast('😮‍💨 Çok yoruldun, kıyıya çık!'); }
  if (me.moving && (SWM.strokeT -= dt) <= 0) { SWM.strokeT = .55; sfx('water', .35); if (Math.random() < .6) swimSplash(me.x, me.y, 3); }
}

// çizim: su çizgisinin altını kes, karakteri aşağı indir, halkalar ve kulaç
function swimDraw(od, g, p, x, y) {
  const X = Math.round(x * T), Y = Math.round(y * T) + 3, now = performance.now(), id = (p.id || '').length + (p.name || '').length;
  const moving = p === me ? me.moving : p.moving, bob = Math.sin(now / 380 + id) * .8, line = Y - 6;
  // arkadaki halka
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.ellipse(X, line + 1, 8, 2.6, 0, Math.PI, 0); g.stroke();
  g.save(); g.beginPath(); g.rect(X - 40, line - 60, 80, 60 + bob * .5); g.clip(); g.translate(0, 8 + bob);
  const keep = { emote: p.emote, sleep: p.sleep, sw: p.sw, tool: p.tool, fb: p.fb }; Object.assign(p, { emote: null, sleep: false, sw: 0, tool: null, fb: null, _swim: 1 });
  try { od(g, p, x, y); } finally { Object.assign(p, keep); p._swim = 0; g.restore(); }
  // su yüzeyi: koyu gölge, parlak öndeki halka
  g.fillStyle = 'rgba(20,60,90,.35)'; g.beginPath(); g.ellipse(X, line + 1.5, 7, 2, 0, 0, Math.PI); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; g.beginPath(); g.ellipse(X, line + 1, 8, 2.6, 0, 0, Math.PI); g.stroke();
  // kulaç: sırayla sağ ve sol kol sudan çıkar
  if (moving) {
    const ph = (now / 550 + id) % 1, side = ph < .5 ? -1 : 1, q = Math.sin((ph % .5) * 2 * Math.PI), skin = (p.look && p.look.skin) || '#f3c391';
    if (q > .15) { const ax = X + side * (5 + q * 2), ay = line - q * 5; g.strokeStyle = OUTC; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(X + side * 4, line); g.lineTo(ax, ay); g.stroke(); g.strokeStyle = skin; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X + side * 4, line); g.lineTo(ax, ay); g.stroke(); g.lineCap = 'butt'; }
    // genişleyen halkalar
    for (let i = 0; i < 2; i++) { const u = ((now / 900) + i / 2 + id * .1) % 1; g.strokeStyle = `rgba(255,255,255,${(.5 * (1 - u)).toFixed(2)})`; g.beginPath(); g.ellipse(X, line + 1, 8 + u * 9, 2.6 + u * 3, 0, 0, 7); g.stroke(); }
  } else { const u = (now / 1600 + id * .1) % 1; g.strokeStyle = `rgba(255,255,255,${(.35 * (1 - u)).toFixed(2)})`; g.beginPath(); g.ellipse(X, line + 1, 8 + u * 6, 2.6 + u * 2, 0, 0, 7); g.stroke(); }
}

addEventListener('load', () => {
  swimWrap();
  const od = drawPlayer;
  drawPlayer = function (g, p, x, y) {
    if (p && p !== me && p.iv) return;
    if (p && !p._swim && !p.faint && swimAt(p.map || me.map, x, y)) return swimDraw(od, g, p, x, y);
    return od(g, p, x, y);
  };
  const ou = update;
  update = function (dt) { ou(dt); try { if (running) swimTick(Math.min(.1, dt)); } catch (e) { } };
  // yüzerken alet ve eylem yok
  const oc = ctxAction;
  ctxAction = function () { if (meSwim()) return { e: '🏊', fn: () => toast('🏊 Yüzerken bunu yapamazsın. Önce kıyıya çık.') }; return oc(); };
});
