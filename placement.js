'use strict';
/* =========================================================
   Bina yerleştirme (elle konumlandırma + çevirme), eşya çevirme,
   kolay toprak sürme, dükkanda ilan panosu
   ========================================================= */
// ---------------- çevrilmiş sprite önbelleği ----------------
const FLIPC = {};
function flipSpr(key, sp) { const c = FLIPC[key]; if (c && c.src === sp) return c.img; const img = mirror(sp); FLIPC[key] = { src: sp, img }; return img; }

// ---------------- toprak: çiftlikte her yer ----------------
const TILLABLE = () => [TT.G, TT.D, TT.S];
function canTillAny(m, x, y) {
  return m.id === 'farm' && TILLABLE().includes(tget(m, x, y)) && !mapSolid(m, x, y) && !plotSolid(x, y) && !m.warps[K(x, y)] && !m.acts[K(x, y)] && !O(m.id)[K(x, y)] && !W.soil[K(x, y)];
}

// ---------------- binalar: konum kaydı ----------------
function applyPlotPos() { if (!W || !W.plotPos) return; for (const [k, p] of Object.entries(W.plotPos)) if (PLOTS[k]) { PLOTS[k].x = p.x; PLOTS[k].y = p.y; PLOTS[k].flip = !!p.flip; } }
function plotTiles(k, x, y) { const p = PLOTS[k], out = []; for (let yy = y - p.h + 1; yy <= y; yy++) for (let xx = x; xx < x + p.w; xx++) out.push([xx, yy]); return out; }
function plotFree(k, x, y) {
  const m = MAPS.farm;
  for (const [tx, ty] of plotTiles(k, x, y)) {
    if (tx < 2 || ty < 3 || tx >= m.w - 2 || ty >= m.h - 2) return 'Haritanın kenarına çok yakın';
    if (!TILLABLE().includes(tget(m, tx, ty)) || mapSolid(m, tx, ty)) return 'Burada su, uçurum ya da başka bir yapı var';
    if (m.warps[K(tx, ty)] || m.acts[K(tx, ty)]) return 'Yol ya da kapı önü kapanır';
    if (inRect(m.pen, tx, ty)) return 'Hayvan ağılının üstüne yapılamaz';
    for (const [k2, p2] of Object.entries(PLOTS)) if (k2 !== k && ((W.built && W.built[k2]) || (W.build && W.build.b === k2 && W.build.placed !== false)) && inPlot(p2, tx, ty)) return 'Başka bir binanın üstüne denk geliyor';
    const s = W.soil[K(tx, ty)]; if (s && s.c) return 'Ekili bir tarlanın üstüne yapılamaz';
    const o = O('farm')[K(tx, ty)]; if (o && (o.k.startsWith('p_') || o.k === 'forage')) return 'Önce oradaki eşyayı kaldır';
  }
  return null;
}
// host
function placeBuildAction(a, r) {
  const k = a.b, p = PLOTS[k]; if (!p) return;
  const moving = !!(W.built && W.built[k]), pending = W.build && W.build.b === k && W.build.placed === false;
  if (!moving && !pending) { r.msg = 'Önce Usta Ahmet\'ten sipariş ver'; return; }
  const why = plotFree(k, a.x, a.y); if (why) { r.msg = why; return; }
  W.plotPos = W.plotPos || {}; W.plotPos[k] = { x: a.x, y: a.y, flip: !!a.flip }; applyPlotPos();
  const op = O('farm'); for (const [tx, ty] of plotTiles(k, a.x, a.y)) { delete op[K(tx, ty)]; delete W.soil[K(tx, ty)]; }
  if (pending) { W.build.placed = true; r.msg = `🏗️ ${p.n} inşaatı başladı! Usta Ahmet ${W.build.left} gün içinde bitirecek.`; }
  else r.msg = `🏗️ ${p.n} yeni yerine taşındı!`;
  r.ok = true; dirty = true;
}

// ---------------- istemci: yerleştirme modu ----------------
const plc = { on: false, k: null, x: 0, y: 0, flip: false, move: false, want: null };
function placeTarget() {
  if (plc.on || !W || !running) return null;
  if (W.build && W.build.b !== 'house' && W.build.placed === false) return { k: W.build.b, move: false };
  if (plc.want && W.built && W.built[plc.want]) return { k: plc.want, move: true };
  return null;
}
function startPlacement(k, move) {
  if (me.map !== 'farm') return toast('📍 Yer seçmek için çiftliğine git');
  const p = PLOTS[k]; Object.assign(plc, { on: true, k, move, flip: !!p.flip, x: move ? p.x : Math.floor(me.x) - Math.floor(p.w / 2), y: move ? p.y : Math.floor(me.y) - 2 });
  editMode = false; refreshEditBtn(); updatePlaceBar(); toast('📍 Yerleştirmek istediğin yere dokun, sonra ✅ Onayla');
}
function placeTap(t) { const p = PLOTS[plc.k]; plc.x = t.x - Math.floor(p.w / 2); plc.y = t.y + Math.floor(p.h / 2); updatePlaceBar(); }
function updatePlaceBar() {
  let b = $('placeBar');
  if (!b) {
    b = document.createElement('div'); b.id = 'placeBar'; b.className = 'wood hidden';
    b.innerHTML = '<span id="plTxt"></span><button id="plFlip">↻ Çevir</button><button id="plOk">✅ Onayla</button><button id="plNo">✖ Vazgeç</button>';
    document.body.appendChild(b);
    $('plFlip').onclick = () => { plc.flip = !plc.flip; updatePlaceBar(); };
    $('plOk').onclick = () => { const why = plotFree(plc.k, plc.x, plc.y); if (why) return toast('⚠️ ' + why); act({ k: 'placeBuild', b: plc.k, x: plc.x, y: plc.y, flip: plc.flip }); plc.on = false; plc.want = null; updatePlaceBar(); };
    $('plNo').onclick = () => { plc.on = false; if (plc.move) plc.want = null; updatePlaceBar(); };
  }
  let btn = $('placeBtn');
  if (!btn) { btn = document.createElement('button'); btn.id = 'placeBtn'; btn.className = 'hidden'; btn.onclick = () => { const t = placeTarget(); if (t) startPlacement(t.k, t.move); }; document.body.appendChild(btn); }
  const tgt = placeTarget(); btn.classList.toggle('hidden', !(tgt && me.map === 'farm' && !anyModalOpen()));
  if (tgt) btn.textContent = `📍 ${PLOTS[tgt.k].n} için yer seç`;
  b.classList.toggle('hidden', !plc.on);
  if (plc.on) { const why = plotFree(plc.k, plc.x, plc.y); $('plTxt').textContent = why ? `⚠️ ${why}` : `✅ ${PLOTS[plc.k].n} buraya sığıyor`; $('plOk').disabled = !!why; }
}
function drawPlacement(g, m, now) {
  if (!plc.on || m.id !== 'farm') return;
  const p = PLOTS[plc.k], why = plotFree(plc.k, plc.x, plc.y), a = .45 + Math.sin(now / 200) * .15;
  for (const [tx, ty] of plotTiles(plc.k, plc.x, plc.y)) { g.fillStyle = why ? `rgba(230,60,60,${a})` : `rgba(90,220,90,${a})`; g.fillRect(tx * T + .5, ty * T + .5, T - 1, T - 1); }
  const s2 = plc.k === 'silo' ? PSPR.silo : PSPR['bld_' + plc.k]; if (!s2) return;
  const sp = plc.flip ? flipSpr('b_' + plc.k, s2) : s2;
  g.globalAlpha = .7; g.drawImage(sp, plc.x * T + (p.w * T - s2.width) / 2, (plc.y + 1) * T - s2.height); g.globalAlpha = 1;
}

// ---------------- ilan panosu ----------------
function wishReward(id) { const w = W.wish[id], it = IT[w.item]; return (it.sell || 10) * w.n * 3 + 50; }
function openBoard() {
  let M = $('boardModal');
  if (!M) { M = document.createElement('div'); M.id = 'boardModal'; M.className = 'modal dyn hidden'; M.innerHTML = '<div class="card wide"><h2>📋 Köy İlan Panosu</h2><p class="hint">Birkaç köylü aradığını buraya asıyor (en fazla 4 ilan). İstenen eşyayı getir, ödülü kap! Süresi dolan ilan kalkar, yerine yenisi asılır.</p><div id="boardList"></div><button class="big" id="boardClose">Kapat</button></div>'; document.body.appendChild(M); $('boardClose').onclick = () => M.classList.add('hidden'); }
  const L = $('boardList'); L.innerHTML = '';
  const ids = Object.keys(W.wish || {}).filter(id => NPCS[id] && IT[W.wish[id].item]).sort((a, b) => (W.wish[a].done ? 1 : 0) - (W.wish[b].done ? 1 : 0));
  for (const id of ids) {
    const w = W.wish[id], it = IT[w.item], have = invCount(w.item), card = document.createElement('div'); card.className = 'bdCard' + (w.done ? ' done' : '');
    card.innerHTML = `<img class="frPic" src="${portraitURL(id)}"><div class="bdInfo"><b>${NPCS[id].n}</b><div><img class="inl" src="${ICON_URL[w.item] || ''}"> ${w.n} tane <b>${it.n}</b> arıyor</div><small>${w.done ? '✅ Bu ilan tamamlandı' : `Ödül: ${wishReward(id)} 💰 + arkadaşlık · Sende: ${have}/${w.n} · ⏳ ${w.exp - W.day <= 0 ? 'Son gün!' : (w.exp - W.day + 1) + ' gün kaldı'}`}</small></div>`;
    if (!w.done) { const b = document.createElement('button'); b.className = 'jRe'; b.textContent = 'Teslim et'; b.disabled = have < w.n; b.onclick = () => { M.classList.add('hidden'); act({ k: 'gift', npc: id, item: w.item, have: invCount(w.item) }); }; card.appendChild(b); }
    L.appendChild(card);
  }
  if (!ids.length) L.innerHTML = '<p class="hint">Panoda şu an ilan yok. Yarın tekrar bak!</p>';
  M.classList.remove('hidden');
}

function fflipAction(m, objs, a, r) { const fa = furnAt(m, a.x, a.y); if (!fa) return; fa[1].flip = !fa[1].flip; r.ok = true; dirty = true; }
