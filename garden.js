'use strict';
/* =========================================================
   Bahçe dekorları (bank, kamp ateşi, taş çit, yollar...),
   çanta yükseltmesi ve satış kutusundan geri alma
   ========================================================= */
const GARDEN = {
  bench:     { n: 'Ahşap Bank', price: 350, sit: 1, d: 'Bahçene bir bank. Önüne gelip otur.' },
  campfire:  { n: 'Kamp Ateşi', price: 250, light: 1, d: 'Çıtırdayan ateş. Geceleri etrafı aydınlatır.' },
  sfence:    { n: 'Taş Çit', price: 40, d: 'Yan yana koyunca birleşen taş duvar.' },
  lamppost:  { n: 'Bahçe Lambası', price: 600, light: 1, d: 'Demir direkli fener. Geceleri yanar.' },
  birdbath:  { n: 'Kuş Banyosu', price: 450, d: 'Taş kuş banyosu. Bazen kuşlar uğrar.' },
  planter:   { n: 'Çiçek Saksısı', price: 180, d: 'Mevsim çiçekleriyle dolu büyük saksı.' },
  gnome:     { n: 'Bahçe Cücesi', price: 300, d: 'Kırmızı külahlı neşeli cüce.' },
  picnic:    { n: 'Piknik Masası', price: 500, sit: 1, d: 'Kareli örtülü masa. Önüne gelip otur.' },
  haybale:   { n: 'Saman Balyası', price: 120, d: 'Kır havası katan saman balyası.' },
  signpost:  { n: 'Yön Tabelası', price: 150, d: 'Ahşap yön tabelası.' },
  stonepath: { n: 'Taş Yol', price: 15, walk: 1, d: 'Üstünden yürünen taş döşeme.' },
  woodpath:  { n: 'Tahta Yol', price: 12, walk: 1, d: 'Üstünden yürünen tahta döşeme.' },
};
const BAG_CAP = [16, 24, 36], BAG_PRICE = [0, 2000, 10000], BAG_NAME = ['', 'Büyük Sırt Çantası', 'Gezgin Çantası'];
let bagLv = 0, lastShip = null;
const invCap = () => BAG_CAP[Math.min(bagLv, BAG_CAP.length - 1)];
const GSPR = {};

function buildGarden() {
  const wood = '#b07a42', woodL = '#d09a5a', woodD = '#7a4a24', st = '#9aa0a8', stL = '#c3c8ce', stD = '#6c727c';
  GSPR.bench = mk(16, 16, g => { sR(g, 1, 5, 14, 2, woodD); sR(g, 1, 4, 14, 1, wood); sR(g, 1, 9, 14, 3, wood); sR(g, 1, 9, 14, 1, woodL); sR(g, 2, 12, 2, 4, woodD); sR(g, 12, 12, 2, 4, woodD); sR(g, 2, 6, 1, 3, woodD); sR(g, 13, 6, 1, 3, woodD); });
  GSPR.campfire = mk(16, 16, g => { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; sE(g, 8 + Math.cos(a) * 6, 12 + Math.sin(a) * 2.6, 1.8, 1.4, i % 2 ? st : stD); } sL(g, 4, 13, 12, 10, 2, woodD); sL(g, 4, 10, 12, 13, 2, wood); });
  GSPR.lamppost = mk(16, 30, g => { sR(g, 7, 9, 2, 19, '#3a3a44'); sR(g, 5, 27, 6, 2, '#3a3a44'); sR(g, 7, 9, 1, 19, '#5a5a66'); sR(g, 4, 2, 8, 8, '#3a3a44'); sR(g, 5, 3, 6, 6, '#ffe28a'); sR(g, 5, 3, 2, 6, '#fff3c0'); sR(g, 3, 1, 10, 1, '#3a3a44'); sR(g, 6, 0, 4, 1, '#3a3a44'); });
  GSPR.birdbath = mk(16, 18, g => { sR(g, 6, 8, 4, 8, st); sR(g, 6, 8, 1, 8, stL); sR(g, 4, 15, 8, 2, stD); sE(g, 8, 6, 7, 2.6, st); sE(g, 8, 5.6, 5.5, 1.6, '#5aa7e0'); sR(g, 5, 5, 3, 1, '#a8dcff'); });
  GSPR.planter = mk(16, 16, g => { sP(g, [3, 9, 13, 9, 12, 15, 4, 15], '#b8643a'); sR(g, 2, 8, 12, 2, '#d07a4a'); sR(g, 4, 11, 8, 1, '#8e4626'); const fl = ['#e84393', '#f4d03f', '#ffffff', '#9b59b6', '#ff7a3a']; sE(g, 8, 6, 6, 3, '#3f8a3a'); for (let i = 0; i < 6; i++) sE(g, 4 + i * 1.6, 4 + (i % 2) * 2.5, 1.4, 1.4, fl[i % 5]); });
  GSPR.gnome = mk(16, 18, g => { sE(g, 8, 16, 4.5, 1.6, '#3a5a2a'); sR(g, 5, 10, 6, 6, '#3d6fc4'); sR(g, 5, 14, 6, 2, '#5a3a1a'); sE(g, 8, 8, 3, 2.6, '#f3c391'); sP(g, [8, 9, 4.5, 13, 11.5, 13], '#f5f5f5'); sP(g, [5, 7, 11, 7, 8, 0], '#d0202a'); sR(g, 6, 7, 1, 1, '#2a1a14'); sR(g, 9, 7, 1, 1, '#2a1a14'); });
  GSPR.picnic = mk(32, 18, g => { sR(g, 2, 13, 28, 2, woodD); sR(g, 4, 15, 2, 3, woodD); sR(g, 26, 15, 2, 3, woodD); sR(g, 3, 4, 26, 6, '#f5f5f5'); for (let x = 3; x < 29; x += 4) for (let y = 4; y < 10; y += 3) if (((x - 3) / 4 + (y - 4) / 3) % 2 === 0) sR(g, x, y, 2, 3, '#d0303a'); sR(g, 3, 10, 26, 1, '#b0202a'); sR(g, 6, 11, 2, 4, woodD); sR(g, 24, 11, 2, 4, woodD); sE(g, 11, 4, 2, 1.5, '#c0392b'); sR(g, 18, 2, 2, 3, '#f4d03f'); });
  GSPR.haybale = mk(16, 14, g => { sR(g, 1, 3, 14, 10, '#d9b34a'); sR(g, 1, 3, 14, 2, '#ecd27a'); sR(g, 1, 11, 14, 2, '#a8842a'); sR(g, 4, 3, 1, 10, '#a8842a'); sR(g, 11, 3, 1, 10, '#a8842a'); for (let i = 0; i < 6; i++) sR(g, 2 + i * 2.3, 6 + (i % 3), 1, 1, '#f5e29a'); });
  GSPR.signpost = mk(16, 22, g => { sR(g, 7, 6, 2, 16, woodD); sP(g, [2, 3, 12, 3, 15, 5.5, 12, 8, 2, 8], wood); sR(g, 2, 3, 10, 1, woodL); sP(g, [14, 10, 4, 10, 1, 12.5, 4, 15, 14, 15], wood); sR(g, 4, 10, 10, 1, woodL); sR(g, 4, 5, 6, 1, woodD); sR(g, 6, 12, 6, 1, woodD); });
  GSPR.stonepath = mk(16, 16, g => { for (const [x, y, w, h] of [[1, 1, 6, 6], [8, 1, 7, 5], [1, 8, 5, 7], [7, 7, 8, 8]]) { sR(g, x, y, w, h, st); sR(g, x, y, w, 1, stL); sR(g, x, y + h - 1, w, 1, stD); } }, null);
  GSPR.woodpath = mk(16, 16, g => { for (let i = 0; i < 4; i++) { sR(g, 0, i * 4, 16, 3.5, i % 2 ? wood : woodL); sR(g, 0, i * 4 + 3, 16, 1, woodD); sR(g, (i * 5) % 12 + 2, i * 4 + 1, 1, 1, woodD); } }, null);
  for (const k of Object.keys(GARDEN)) {
    const s = GSPR[k] || null;
    ICON['c_' + k] = mk(16, 16, g => {
      if (k === 'sfence') { sR(g, 1, 6, 14, 8, st); sR(g, 1, 6, 14, 2, stL); sR(g, 1, 13, 14, 1, stD); sR(g, 7, 8, 1, 5, stD); sR(g, 3, 10, 1, 3, stD); sR(g, 11, 10, 1, 3, stD); return; }
      if (k === 'campfire') { g.drawImage(s, 0, 0); sP(g, [5, 11, 8, 2, 11, 11], '#ff8a2a'); sP(g, [6.5, 11, 8, 5, 9.5, 11], '#ffe066'); return; }
      const sc = Math.min(1, 15 / s.width, 15 / s.height); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, s.width, s.height, Math.round(8 - s.width * sc / 2), Math.round(16 - s.height * sc), Math.round(s.width * sc), Math.round(s.height * sc));
    }, null);
  }
}

// taş çit: komşularla birleşir
function drawStoneFence(g, objs, x, y, X, Y) {
  const is = (a, b) => { const o = objs[K(a, b)]; return o && o.k === 'p_sfence'; };
  const L = is(x - 1, y), R = is(x + 1, y), U = is(x, y - 1);
  const st = '#9aa0a8', stL = '#c3c8ce', stD = '#6c727c';
  const blk = (a, b, w, h) => { g.fillStyle = OUTC; g.fillRect(a - .5, b - .5, w + 1, h + 1); g.fillStyle = st; g.fillRect(a, b, w, h); g.fillStyle = stL; g.fillRect(a, b, w, 1); g.fillStyle = stD; g.fillRect(a, b + h - 1, w, 1); };
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X + 8, Y + 14, 6, 1.8, 0, 0, 7); g.fill();
  if (U) blk(X + 4, Y - 6, 8, 9);
  if (L) blk(X, Y + 3, 6, 10);
  if (R) blk(X + 10, Y + 3, 6, 10);
  blk(X + 3, Y + 1, 10, 12); g.fillStyle = stD; g.fillRect(X + 3, Y + 6, 10, .8); g.fillRect(X + 7, Y + 1, .8, 5); g.fillRect(X + 5, Y + 7, .8, 5); g.fillRect(X + 10, Y + 7, .8, 5);
  g.fillStyle = '#5a9a3a'; g.fillRect(X + 4, Y + 1, 2, 1); g.fillRect(X + 11, Y + 12, 2, 1);
}
// bahçe dekoru çizimi (render.js p_ dalından çağrılır); ents dizisine ekler
function gardenEnt(ents, g, objs, o, x, y, X, Y, now) {
  const k = o.k.slice(2), G2 = GARDEN[k]; if (!G2) return false;
  if (k === 'sfence') { ents.push({ y: y + .8, f: () => drawStoneFence(g, objs, x, y, X, Y) }); return true; }
  const s = GSPR[k]; if (!s) return false;
  if (G2.walk) { ents.push({ y: y - .99, f: () => g.drawImage(s, X, Y) }); return true; }
  ents.push({ y: y + .8, f: () => {
    g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X + s.width / 2, Y + 14.5, Math.min(7, s.width / 2 - 1), 1.8, 0, 0, 7); g.fill();
    g.drawImage(s, X + (k === 'picnic' ? -8 : 0), Y + 16 - s.height);
    if (k === 'campfire') {
      for (let i = 0; i < 3; i++) { const f = Math.sin(now / (70 + i * 23) + i) * 1.2, h = 7 + Math.sin(now / 90 + i * 2) * 2; g.fillStyle = ['#ff5a1a', '#ff9a2a', '#ffe066'][i]; g.beginPath(); g.moveTo(X + 4 + i * 1.5, Y + 12); g.quadraticCurveTo(X + 8 + f, Y + 12 - h - (2 - i), X + 12 - i * 1.5, Y + 12); g.fill(); }
      if (Math.floor(now / 160) % 3 === 0) { g.fillStyle = '#ffd23a'; g.fillRect(X + 6 + (now / 50) % 5, Y + 2 - (now / 30) % 6, 1, 1); }
    }
    if (k === 'lamppost' && isNightLight()) { g.fillStyle = '#ffe9a855'; g.beginPath(); g.arc(X + 8, Y - 8, 6, 0, 7); g.fill(); }
    if (k === 'birdbath' && Math.floor(now / 4000 + x) % 3 === 0) { const bx = X + 3 + Math.round(Math.sin(now / 900) * 3); g.fillStyle = '#7a5a3a'; g.fillRect(bx, Y + 6, 3, 2); g.fillStyle = '#e07a3a'; g.fillRect(bx + 3, Y + 6, 1, 1); g.fillStyle = '#000'; g.fillRect(bx + 2, Y + 6, .8, .8); }
  } });
  return true;
}
function isNightLight() { return W && (W.time >= 1140 || W.time < 360); }
const gardenLight = k => { const G2 = GARDEN[k.slice(2)]; return !!(G2 && G2.light); };

// atölyede "🌳 Bahçe" sekmesi
function openGardenTab(L) {
  $('buildNote').textContent = 'Bahçe dekorları çantana gelir. Çiftlikte seçip önündeki boş yere koy; baltayla geri alırsın. Bank ve piknik masasına oturulur.';
  for (const k of Object.keys(GARDEN)) {
    const id = 'c_' + k, it = IT[id], row = document.createElement('div'); row.className = 'shopRow';
    row.innerHTML = `<div class="e"><img src="${ICON_URL[id]}" alt=""></div><div class="info"><b>${it.n} — ${it.price} 💰</b>${it.d}</div>`;
    for (const n of GARDEN[k].walk || k === 'sfence' ? [1, 10] : [1]) { const bt = document.createElement('button'); bt.textContent = n === 1 ? 'Al' : '×10'; bt.disabled = W.money < it.price * n; bt.onclick = () => { if (!canFit(id, n)) return toast('🎒 Envanterde yer yok'); act({ k: 'buy', item: id, n }); setTimeout(openBuild, 300); }; row.appendChild(bt); }
    L.appendChild(row);
  }
}
// markette çanta yükseltmesi
function shopBagRow(L) {
  const nx = bagLv + 1, row = document.createElement('div'); row.className = 'shopRow';
  if (nx >= BAG_CAP.length) { row.innerHTML = `<div class="e" style="font-size:26px">🎒</div><div class="info"><b>🎒 Çantan en büyük hâlinde</b>${invCap()} eşya alanı ✓</div>`; L.prepend(row); return; }
  row.innerHTML = `<div class="e" style="font-size:26px">🎒</div><div class="info"><b>${BAG_NAME[nx]} — ${BAG_PRICE[nx]} 💰</b>Envanter alanı ${invCap()} → ${BAG_CAP[nx]} kutu</div>`;
  const bt = document.createElement('button'); bt.textContent = 'Al'; bt.disabled = W.money < BAG_PRICE[nx];
  bt.onclick = () => act({ k: 'bagUp', lv: nx }); row.appendChild(bt); L.prepend(row);
}
function gotBag(lv) { if (lv > bagLv) { bagLv = lv; saveInv(); buildHotbar(); refreshInvUI(); toast(`🎒 ${BAG_NAME[lv]} aldın! Artık ${invCap()} eşya alanın var`); sfx('catch'); if (!$('shop').classList.contains('hidden')) openShop(); } }

// satış kutusu: son koyulanı geri al
function binUndoBtn() {
  let b = $('binUndo'); if (!b) { b = document.createElement('button'); b.id = 'binUndo'; b.className = 'wood'; document.body.appendChild(b); b.onclick = undoShip; }
  if (!lastShip) { b.classList.add('hidden'); return; }
  b.innerHTML = `↩️ Geri al: <img src="${ICON_URL[lastShip.item]}"> ×${lastShip.n}`; b.classList.remove('hidden');
  clearTimeout(binUndoBtn.t); binUndoBtn.t = setTimeout(() => b.classList.add('hidden'), 8000);
}
function undoShip() {
  const b = $('binUndo'); if (b) b.classList.add('hidden');
  if (!lastShip) return toast('Kutuda geri alınacak bir şeyin yok');
  if (!canFit(lastShip.item, lastShip.n)) return toast('🎒 Envanterde yer yok');
  act({ k: 'unship' }); lastShip = null;
}
function binCtx(it, id) {
  return { e: '📦', fn: () => {
    if (it && it.sell) { lastShip = { item: id, n: inv[selIdx].n }; act({ k: 'ship', item: id, n: inv[selIdx].n, mul: shipMul(id) }); setTimeout(binUndoBtn, 50); }
    else if (lastShip) ixAsk(`📦 Son koyduğun ${lastShip.n} ${IT[lastShip.item].n} kutudan geri alınsın mı?`, ok => { if (ok) undoShip(); });
    else toast('Satmak için alttan bir ürün seç');
  } };
}
