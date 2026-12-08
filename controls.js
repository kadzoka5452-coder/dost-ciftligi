'use strict';
/* =========================================================
   Stardew tarzı kontroller
   - Dokun / tıkla: yanındaki kareyi kullan, uzaktaki kareye yürü
     (oraya varınca o şeyle etkileşime gir)
   - Sürükle: sanal joystick
   - Fare: imlecin altındaki komşu kare hedeflenir, sol / sağ tık kullanır
   - Yatay ekran düzeni ve yön kilidi
   ========================================================= */
const ctl = { hover: null, lastMouse: 0 };
function screenTile(clientX, clientY) {
  const dpr = cv.width / innerWidth, wx = clientX * dpr / Z + camX, wy = clientY * dpr / Z + camY;
  return { x: Math.floor(wx / T), y: Math.floor(wy / T) };
}
const myTile = () => ({ x: Math.floor(me.x), y: Math.floor(me.y) });
function faceTile(x, y) { const dx = x + .5 - me.x, dy = y + .5 - me.y; if (Math.abs(dx) < .05 && Math.abs(dy) < .05) return; me.dir = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
const near1 = (x, y) => { const p = myTile(); return Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) <= 1 && !(x === p.x && y === p.y); };
// front() bunu önce sorar
function ctrlTarget() {
  const now = Date.now();
  if (me.tgt && now - me.tgt.t < 700) return me.tgt;
  if (ctl.hover && now - ctl.lastMouse < 5000 && near1(ctl.hover.x, ctl.hover.y) && !me.walk) return ctl.hover;
  return null;
}
function interesting(m, x, y) {
  const k = K(x, y);
  return !!(O(m.id)[k] || m.acts[k] || npcAt({ x, y }) || animalAt({ x, y }) || (m.id === 'farm' && W.soil[k]) || tget(m, x, y) === TT.W || (typeof propTreeAt === 'function' && propTreeAt(m, x, y)) || !walkableFor(m, x, y));
}
function useTile(x, y) { faceTile(x, y); me.tgt = { x, y, t: Date.now() }; actCD = 0; doAction(); }
function tapAt(clientX, clientY) {
  if (!running || me.sleep || fade.dir || anyModalOpen() || chatOpen) return;
  if (dlg) { dialogAdvance(); return; }
  if (plc.on) { placeTap(screenTile(clientX, clientY)); return; }
  if (editMode && MAPS[me.map].house) { editTap(screenTile(clientX, clientY)); return; }
  if (fish || fishGame || aw) { doAction(); return; }
  if (me.faint) return;
  const t = screenTile(clientX, clientY), p = myTile(), m = MAPS[me.map];
  if (t.x === p.x && t.y === p.y) { if (typeof farmUse === 'function' && farmUse(p.x, p.y)) me.tgt = { x: p.x, y: p.y, t: Date.now() }; actCD = 0; doAction(); return; }
  if (near1(t.x, t.y)) { me.walk = null; useTile(t.x, t.y); return; }
  if (t.x < 0 || t.y < 0 || t.x >= m.w || t.y >= m.h) return;
  const path = findPath(m, p.x, p.y, t.x, t.y); if (!path.length) return;
  // aynı yere hızlıca iki kez dokunursan koşarak gider
  const nowT = performance.now(), run = !!(tapAt.lt && nowT - tapAt.lt < 400 && Math.abs(t.x - tapAt.tx) <= 1 && Math.abs(t.y - tapAt.ty) <= 1);
  tapAt.lt = run ? 0 : nowT; tapAt.tx = t.x; tapAt.ty = t.y;
  me.walk = { path, tx: t.x, ty: t.y, act: interesting(m, t.x, t.y), lx: me.x, ly: me.y, ts: nowT, sf: 0, run, map: me.map };
  ctl.mark = { x: t.x, y: t.y, t: performance.now() };
}
// update() içinden: joystick / tuş yoksa yolu takip et
function walkStep() {
  const w = me.walk; if (!w) return [0, 0];
  if (fade.dir || w.map !== me.map || dlg || anyModalOpen() || me.faint || me.sleep || fish || (me.emote && me.emote.k === 'passout')) { me.walk = null; return [0, 0]; } // kapıdan geçince eski rota silinir, yoksa karakter geri dönüp kapıya basıyordu
  const now = performance.now();
  if (Math.hypot(me.x - w.lx, me.y - w.ly) > .03) { w.lx = me.x; w.ly = me.y; w.ts = now; w.sf = 0; } else if (++w.sf > 15 && now - w.ts > 900) { me.walk = null; return [0, 0]; }
  while (w.path.length) { const [nx, ny] = w.path[0]; if (Math.hypot(nx - me.x, ny + .05 - me.y) < .14) w.path.shift(); else break; }
  if (!w.path.length) { me.walk = null; if (w.act && near1(w.tx, w.ty)) setTimeout(() => useTile(w.tx, w.ty), 30); return [0, 0]; }
  if (w.act && w.path.length <= 1 && near1(w.tx, w.ty) && Math.hypot(w.path[0][0] - me.x, w.path[0][1] - me.y) < .5) { me.walk = null; setTimeout(() => useTile(w.tx, w.ty), 30); return [0, 0]; }
  const [nx, ny] = w.path[0], dx = nx - me.x, dy = ny + .05 - me.y, d = Math.hypot(dx, dy) || 1;
  return [dx / d, dy / d];
}
// varış işareti (dünya koordinatında çizilir)
function drawWalkMark(g, now) {
  // basılı tutarken parmağın altında küçük, nabız gibi atan bir halka
  if (joy.hold && joy.fx != null && joy.id !== null) {
    const p = (Math.sin(now / 160) + 1) / 2;
    g.strokeStyle = `rgba(255,255,255,${.55 + p * .3})`; g.lineWidth = 1; g.beginPath(); g.ellipse(joy.fx * T, joy.fy * T, 4 + p * 1.5, 2 + p * .75, 0, 0, 7); g.stroke();
  }
  const mk2 = ctl.mark; if (!mk2) return; const t = (now - mk2.t) / 600; if (t > 1 || !me.walk) { if (t > 1) ctl.mark = null; return; }
  g.strokeStyle = `rgba(255,255,255,${1 - t})`; g.lineWidth = 1; g.beginPath(); g.ellipse(mk2.x * T + 8, mk2.y * T + 12, 3 + t * 6, 1.5 + t * 3, 0, 0, 7); g.stroke();
}

// ---------------- işaretçi olayları ----------------
function initControls() {
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && joy.id === null) { ctl.hover = screenTile(e.clientX, e.clientY); ctl.lastMouse = Date.now(); if (near1(ctl.hover.x, ctl.hover.y) && !me.moving && !me.walk) faceTile(ctl.hover.x, ctl.hover.y); }
  });
  cv.addEventListener('pointerleave', () => { ctl.hover = null; });
}
// joystick ile dokunma arasında ayrım (game.js'teki işleyiciler bunları çağırır)
function joyDown(e) {
  const now = performance.now();
  joy.id = e.pointerId; joy.sx = e.clientX; joy.sy = e.clientY; joy.ox = e.clientX; joy.oy = e.clientY; joy.dx = joy.dy = 0; joy.drag = false; joy.t0 = now; joy.mouse = e.pointerType === 'mouse';
  // basılı tutma: parmağın yeri ve aynı yere hızlıca ikinci kez basıldıysa koşu
  joy.hx = e.clientX; joy.hy = e.clientY; joy.hold = false; joy.fx = joy.fy = null; joy.mv = 0;
  let run = false; if (tapAt.lt && now - tapAt.lt < 400 && camX != null) { const t = screenTile(e.clientX, e.clientY); run = Math.abs(t.x - tapAt.tx) <= 1 && Math.abs(t.y - tapAt.ty) <= 1; }
  joy.run = run;
}
// sanal joystick yok: kısa dokunuş oraya yürütür, basılı tutunca karakter parmağı takip eder (holdDir)
function joyMove(e) { joy.hx = e.clientX; joy.hy = e.clientY; joy.mv = Math.max(joy.mv || 0, Math.hypot(e.clientX - joy.sx, e.clientY - joy.sy)); return false; }
function joyUp(e) {
  const mv = Math.max(joy.mv || 0, Math.hypot(e.clientX - joy.sx, e.clientY - joy.sy)); joy.mv = 0;
  // eskiden dokunuş sayılan her şey yine dokunuş: kısa basış oraya yürür / yanındakini kullanır; uzun basış ya da sürükleme bırakınca durur
  if (mv < (joy.mouse ? 8 : 30) && performance.now() - joy.t0 < 700) tapAt(joy.sx, joy.sy);
  joy.drag = false; joy.hold = false; joy.fx = joy.fy = null;
}

// ---------------- basılı tutunca parmağı takip et ----------------
// Parmak ekranda kaldıkça karakter parmağın altındaki noktaya yürür; parmak kayarsa yeni yere döner.
// Kamera karakteri izlediği için parmak bir kenarda durursa karakter o yöne yürümeye devam eder.
const HOLD_MS = 220;
const holdOk = () => running && !dlg && !anyModalOpen() && !chatOpen && !plc.on && !editMode && !fish && !fishGame && !aw && !me.faint && !me.sleep && !fade.dir;
function holdDir() {
  if (joy.id === null || joy.mouse || joy.hx == null || camX == null) return null;
  if (!joy.hold) {
    if (performance.now() - joy.t0 < HOLD_MS && (joy.mv || 0) < 30) return null;
    if (!holdOk()) return null;
    joy.hold = true; me.walk = null; ctl.mark = null;
  }
  if (!holdOk()) { joy.fx = joy.fy = null; return null; }
  const dpr = cv.width / innerWidth, fx = (joy.hx * dpr / Z + camX) / T, fy = (joy.hy * dpr / Z + camY) / T;
  const m = MAPS[me.map]; joy.fx = Math.max(0, Math.min(m.w, fx)); joy.fy = Math.max(0, Math.min(m.h, fy));
  const dx = joy.fx - me.x, dy = joy.fy - me.y, d = Math.hypot(dx, dy);
  return d < .35 ? null : [dx / d, dy / d];
}
const holdRun = () => joy.id !== null && joy.hold && joy.run;

// ---------------- yatay ekran ----------------
function lockLandscape() { try { if (SETTINGS.land && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }
document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) lockLandscape(); });
function orientCheck() {
  const portraitPhone = innerHeight > innerWidth && Math.min(innerWidth, innerHeight) < 600;
  document.body.classList.toggle('land', innerWidth > innerHeight && innerHeight < 560);
  const tip = document.getElementById('rotTip');
  if (tip) tip.classList.toggle('hidden', !(portraitPhone && running && !localStorage.getItem('dc_rot')));
}
addEventListener('resize', orientCheck); addEventListener('orientationchange', () => setTimeout(orientCheck, 200));
setInterval(orientCheck, 1500);
