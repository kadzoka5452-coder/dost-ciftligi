'use strict';
/* =========================================================
   Bina yerleştirme (elle konumlandırma + çevirme), eşya çevirme,
   kolay toprak sürme, meydanda ilan panosu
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
// kabul edilen pano ilanları (oyuncuya özel, dünya koduna göre saklanır)
const accKey = () => 'dc_acc_' + ((W && W.code) || 'x');
function accList() { try { return JSON.parse(localStorage.getItem(accKey()) || '{}'); } catch (e) { return {}; } }
function accSave(o) { localStorage.setItem(accKey(), JSON.stringify(o)); }
// geçerli kabuller: ilan hâlâ panoda ve aynı istekse
function myAccepted() { const A = accList(), out = {}; let ch = false; for (const [id, a] of Object.entries(A)) { const w = W.wish && W.wish[id]; if (w && w.item === a.item && w.day === a.day) out[id] = w; else ch = true; } if (ch) { const k = {}; for (const id of Object.keys(out)) k[id] = A[id]; accSave(k); } return out; }
function acceptWish(id) { const w = W.wish[id]; if (!w) return; const A = accList(); A[id] = { item: w.item, day: w.day }; accSave(A); sfx('click'); toast(bdT(`📋 ${trGen(NPCS[id].n)} ilanını kabul ettin! ☰ Menü › Görevler'de duruyor.`, `📋 You accepted ${NPCS[id].n}'s notice! It's in ☰ Menu › Quests.`)); }
// Türkçe tamlayan eki: Ayşe Yılmaz'ın, Usta Ahmet'in, Fatma Teyze'nin, Aşçı Gül'ün
function trGen(n) { const v = (n.toLocaleLowerCase('tr').match(/[aeıioöuü]/g) || ['e']).pop(), e = { a: 'ın', ı: 'ın', e: 'in', i: 'in', o: 'un', u: 'un', ö: 'ün', ü: 'ün' }[v]; return n + "'" + (/[aeıioöuü]$/i.test(n) ? 'n' : '') + e; }
// menü: hikaye ve görevler
function questsHTML() {
  if (!W) return ''; let h = '';
  const S = W.story, C = S && STORY[S.ch];
  h += '<h3>📖 Hikaye</h3>';
  h += C ? `<div class="qCard"><b>Bölüm ${S.ch + 1}: ${C.t}</b>${C.steps.map(s => { const c = Math.min(storyCount(s), s.n || 1), ok = stepDone(s); return `<div class="${ok ? 'ok' : ''}">${ok ? '✅' : '▫️'} ${s.d}${(s.n || 1) > 1 ? ` (${c}/${s.n})` : ''}</div>`; }).join('')}</div>` : '<div class="qCard">🌻 Hikayeyi tamamladın!</div>';
  h += '<h3>📋 Görevler</h3>'; let any = false;
  for (const [id, w] of Object.entries(myAccepted())) {
    const it = IT[w.item]; if (!it) continue; any = true; const have = invCount(w.item), left = w.exp - W.day;
    h += `<div class="qCard${w.done ? ' ok' : ''}"><b><img class="inl" src="${ICON_URL[w.item] || ''}"> ${NPCS[id].n}: ${w.n} ${it.n}</b><div>${w.done ? '✅ Teslim edildi' : `Sende: ${have}/${w.n} · Ödül: ${fmtTL(wishReward(id))} · ⏳ ${left <= 0 ? 'Son gün!' : (left + 1) + ' gün'}`}</div><small>Teslim için meydandaki ilan panosuna git.</small></div>`;
  }
  const q = W.hunt && W.hunt.active;
  if (q && MONS[q.k]) { any = true; h += `<div class="qCard${q.got >= q.n ? ' ok' : ''}"><b>⚔️ Bahattin: ${q.n} ${MONS[q.k].n} avla</b><div>${q.got >= q.n ? '✅ Tamam! Ödülünü madenin girişinde Bahattin\'den al' : `İlerleme: ${q.got || 0}/${q.n} · Ödül: ${q.pay} ₺`}</div></div>`; }
  if (!any) h += '<div class="qCard dim">Aktif görevin yok. Meydandaki 📋 ilan panosundan görev kabul edebilirsin.</div>';
  return h;
}
function wishReward(id) { const w = W.wish[id], it = IT[w.item]; return (it.sell || 10) * w.n * 3 + TL(50); }
// ---------- meydandaki ilan panosu ----------
// Dünyadaki pano: çatılı, fenerli; üstündeki kâğıtlar gerçek ilanları gösterir.
Object.assign(PDEF, { nboard: { fw: 3, fh: 1, solid: 1, light: [45, -29, 34] } });
const bdT = (tr, en) => (typeof EN === 'function' && EN() ? en : tr);
const NBOARD = {};
function nboardSpr() {
  const label = bdT('İLANLAR', 'NOTICES');
  if (NBOARD[label]) return NBOARD[label];
  return NBOARD[label] = mk(50, 53, g => {
    g.translate(1, 1);
    // taş ayaklar
    for (const x of [3, 37]) { sR(g, x, 46, 8, 6, '#7c7c80'); sR(g, x, 46, 8, 1, '#a8a8ae'); sR(g, x, 51, 8, 1, '#5a5a60'); sR(g, x + 2, 48, 2, 1, '#94949a'); sR(g, x + 5, 49, 2, 1, '#6a6a70'); }
    // direkler
    for (const x of [5, 39]) { sR(g, x, 14, 4, 33, '#6b3f1f'); sR(g, x, 14, 1, 33, '#8a5530'); sR(g, x + 3, 14, 1, 33, '#4a2a12'); for (let y = 20; y < 44; y += 7) sR(g, x + 1, y, 1, 2, '#5a3418'); }
    // mantar pano ve çerçeve
    sR(g, 7, 22, 34, 23, '#5a3418'); sR(g, 7, 22, 34, 1, '#7a4a24'); sR(g, 7, 44, 34, 1, '#3a2010');
    sR(g, 9, 24, 30, 19, '#c08850');
    const R = mulberry(41); for (let i = 0; i < 80; i++) sR(g, 9 + Math.floor(R() * 30), 24 + Math.floor(R() * 19), 1, 1, R() < .5 ? '#a87038' : '#d4a066');
    sR(g, 9, 24, 30, 1, '#9a6a38'); sR(g, 9, 24, 1, 19, '#a87442');
    // alt raf
    sR(g, 6, 45, 36, 2, '#8a5a2e'); sR(g, 6, 45, 36, 1, '#b07a48');
    // tabela
    sR(g, 7, 15, 34, 7, '#c48a52'); sR(g, 7, 15, 34, 1, '#e0ac70'); sR(g, 7, 21, 34, 1, '#8a5a2e');
    for (const x of [8, 39]) sR(g, x, 18, 1, 1, '#f1d27a');
    g.fillStyle = '#4a2a10'; g.font = '7px ' + PFONT; if (g.measureText(label).width > 28) g.font = '6px ' + PFONT;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 24, 18.5);
    // kiremitli saçak
    for (let y = 3; y <= 13; y++) { const ins = Math.max(0, Math.round((13 - y) * .4)), k = (y - 3) % 3; sR(g, ins, y, 48 - ins * 2, 1, k === 0 ? '#b85438' : k === 1 ? '#9c3f2a' : '#6e2a1c'); }
    for (let r = 0; r < 4; r++) { const y = 3 + r * 3; for (let x = r % 2 ? 3 : 6; x < 46; x += 6) sR(g, x, y, 1, 2, '#7e3020'); }
    sR(g, 4, 2, 40, 2, '#5a2014'); sR(g, 4, 2, 40, 1, '#8a3a24');
    sR(g, 0, 14, 48, 1, '#3a1a0c');
    // fener
    sR(g, 43, 16, 4, 1, '#2a1a10'); sR(g, 45, 17, 1, 2, '#2a1a10');
    sR(g, 43, 19, 5, 8, '#2a1a10'); sR(g, 44, 20, 3, 5, '#ffd870'); sR(g, 45, 21, 1, 2, '#fff4c0'); sR(g, 44, 26, 3, 1, '#4a3420');
  });
}
// panodaki durum: yeni ilan var mı, teslime hazır ilan var mı (her karede localStorage okumamak için önbellekli)
const NB_CACHE = { t: 0, acc: {} };
function nbAccepted() { const now = performance.now(); if (now - NB_CACHE.t > 600) { NB_CACHE.t = now; NB_CACHE.acc = myAccepted(); } return NB_CACHE.acc; }
function boardIds() { return Object.keys((W && W.wish) || {}).filter(id => NPCS[id] && IT[W.wish[id].item]).sort((a, b) => (W.wish[a].done ? 1 : 0) - (W.wish[b].done ? 1 : 0)); }
function drawNBoard(g, s, dx, dy, now) {
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(dx + 25, dy + s.height - 2, 24, 3.5, 0, 0, 7); g.fill();
  g.drawImage(s, dx, dy);
  const ids = boardIds().slice(0, 4), acc = nbAccepted();
  const slots = [[11, 26], [26, 27], [12, 35], [27, 35]];
  let fresh = false, ready = false;
  ids.forEach((id, i) => {
    const w = W.wish[id], X = dx + slots[i][0], Y = dy + slots[i][1], mine = !!acc[id];
    if (!w.done && !mine) fresh = true;
    if (!w.done && mine && invCount(w.item) >= w.n) ready = true;
    sR(g, X + 1, Y + 1, 12, 8, '#0000002e');
    sR(g, X, Y, 12, 8, w.done ? '#d8f0d0' : mine ? '#fff3b0' : '#f6f0e2');
    sR(g, X, Y + 7, 12, 1, w.done ? '#b8d8b0' : mine ? '#e8d890' : '#ddd3bf');
    const ic = ICON[w.item]; if (ic) g.drawImage(ic, X + 1, Y + 1, 6, 6);
    sR(g, X + 8, Y + 2, 3, 1, '#9a8a7a'); sR(g, X + 8, Y + 4, 2, 1, '#9a8a7a');
    if (w.done) { sR(g, X + 8, Y + 4, 1, 1, '#3a8a2a'); sR(g, X + 9, Y + 5, 1, 1, '#3a8a2a'); sR(g, X + 10, Y + 2, 1, 3, '#3a8a2a'); }
    sR(g, X + 5, Y - 1, 2, 2, '#d6301f'); sR(g, X + 5, Y - 1, 1, 1, '#ff8a7a');
  });
  if (!ids.length) { const X = dx + 18, Y = dy + 29; sR(g, X, Y, 13, 9, '#e8dcc4'); sR(g, X + 2, Y + 3, 8, 1, '#c4b49a'); sR(g, X + 2, Y + 5, 6, 1, '#c4b49a'); sR(g, X + 6, Y - 1, 2, 2, '#8a8a8a'); }
  // üstte yeni ilan / teslime hazır işareti
  if (ready || fresh) {
    const bx = Math.round(dx + 20), by = Math.round(dy - 8 + Math.sin(now / 260) * 1.5);
    sR(g, bx + 1, by, 8, 11, '#1a0e06'); sR(g, bx, by + 1, 10, 9, '#1a0e06'); sR(g, bx + 4, by + 11, 2, 1, '#1a0e06');
    sR(g, bx + 1, by + 1, 8, 9, ready ? '#7ac05a' : '#ffd84a'); sR(g, bx + 1, by + 1, 8, 1, ready ? '#a8e088' : '#fff0a0');
    if (ready) { sR(g, bx + 2, by + 5, 1, 2, '#1a0e06'); sR(g, bx + 3, by + 6, 1, 2, '#1a0e06'); sR(g, bx + 4, by + 5, 1, 2, '#1a0e06'); sR(g, bx + 5, by + 4, 1, 2, '#1a0e06'); sR(g, bx + 6, by + 3, 1, 2, '#1a0e06'); sR(g, bx + 7, by + 2, 1, 2, '#1a0e06'); }
    else { sR(g, bx + 4, by + 2, 2, 5, '#1a0e06'); sR(g, bx + 4, by + 8, 2, 1, '#1a0e06'); }
  }
}
// pano penceresi: mantar panoya iğnelenmiş ilan kâğıtları
function openBoard() {
  let M = $('boardModal');
  if (!M) { M = document.createElement('div'); M.id = 'boardModal'; M.className = 'modal dyn hidden shop2 board2'; document.body.appendChild(M); }
  NB_CACHE.t = 0;
  const ids = boardIds(), acc = myAccepted(), open = ids.filter(id => !W.wish[id].done).length;
  M.innerHTML = `<div class="card"><h2><span>📋 ${bdT('Köy İlan Panosu', 'Village Notice Board')}</span><span class="bdCount">${bdT(`${open} açık ilan`, `${open} open`)}</span><button class="bdX" id="boardX" aria-label="${bdT('Kapat', 'Close')}">✕</button></h2><div id="boardList"></div><p class="hint bdFoot">${bdT('Bir ilanı kabul et, istenen eşyayı getir, ödülünü al. Kabul ettiklerin ☰ Menü › Görevler\'de durur; süresi dolan ilanın yerine yenisi asılır.', 'Accept a notice, bring what they need and collect your reward. Accepted notices stay in ☰ Menu › Quests; expired ones are replaced with new ones.')}</p><button class="big" id="boardClose">${bdT('Kapat', 'Close')}</button></div>`;
  const close = () => M.classList.add('hidden');
  $('boardClose').onclick = close; $('boardX').onclick = close;
  M.onclick = e => { if (e.target === M) close(); };
  const L = $('boardList'), tilt = [-1.4, 1.1, -.6, 1.6];
  ids.forEach((id, i) => {
    const w = W.wish[id], it = IT[w.item], have = invCount(w.item), mine = !!acc[id], left = w.exp - W.day;
    const n = document.createElement('div'); n.className = 'bdNote' + (w.done ? ' done' : mine ? ' acc' : ''); n.style.setProperty('--r', tilt[i % 4] + 'deg');
    const time = w.done ? '' : `<span class="bdTime${left <= 0 ? ' urgent' : ''}">⏳ ${left <= 0 ? bdT('Son gün!', 'Last day!') : bdT(`${left + 1} gün`, `${left + 1} days`)}</span>`;
    n.innerHTML = `<i class="pin"></i><div class="bdHead"><img class="bdPic" src="${portraitURL(id)}" alt=""><div><b>${NPCS[id].n}</b><small>${bdT('arıyor', 'is looking for')}</small></div>${time}</div>`
      + `<div class="bdWant"><span class="bdIco"><img src="${ICON_URL[w.item] || ''}" alt=""></span><div class="bdWi"><div class="bdQ">${w.n} × <b>${it.n}</b></div><div class="bdBar"><i style="width:${w.done ? 100 : Math.min(100, Math.round(have / w.n * 100))}%"></i></div><small>${w.done ? bdT('Teslim edildi', 'Delivered') : `${bdT('Sende', 'You have')}: ${Math.min(have, w.n)}/${w.n}`}</small></div></div>`
      + `<div class="bdRew"><span>💰 ${fmtTL(wishReward(id))}</span><span>❤️ ${bdT('dostluk', 'friendship')}</span>${mine && !w.done ? `<span class="ok">✔ ${bdT('Kabul ettin', 'Accepted')}</span>` : ''}</div>`;
    if (w.done) n.insertAdjacentHTML('beforeend', `<div class="bdStamp">${bdT('TAMAMLANDI', 'COMPLETED')}</div>`);
    else {
      const b = document.createElement('button'); b.className = 'bdBtn';
      if (!mine) { b.textContent = bdT('📋 Kabul et', '📋 Accept'); b.onclick = () => { acceptWish(id); openBoard(); }; }
      else if (have >= w.n) { b.className += ' give'; b.textContent = bdT('🎁 Teslim et', '🎁 Deliver'); b.onclick = () => { close(); act({ k: 'gift', npc: id, item: w.item, have: invCount(w.item) }); }; }
      else { b.disabled = true; b.textContent = bdT(`${w.n - have} tane daha lazım`, `Need ${w.n - have} more`); }
      n.appendChild(b);
    }
    L.appendChild(n);
  });
  if (!ids.length) L.innerHTML = `<div class="bdEmpty"><i class="pin"></i><b>${bdT('Panoda şu an ilan yok.', 'No notices right now.')}</b><small>${bdT('Yarın tekrar bak!', 'Check again tomorrow!')}</small></div>`;
  M.classList.remove('hidden');
}

function fflipAction(m, objs, a, r) { const fa = furnAt(m, a.x, a.y); if (!fa) return; fa[1].flip = !fa[1].flip; r.ok = true; dirty = true; }
