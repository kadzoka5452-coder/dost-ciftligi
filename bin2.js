'use strict';
/* =========================================================
   Satış Sandığı v4: çiftlikteki 📦 kutuya gelince açılan pencere.
   Sol: çantandaki satılabilir eşyalar (sekmeli) · Sağ: seçili eşya,
   birim fiyat, adet seçici, toplam, "Kutuya koy". Altta: bugün kutuya
   konanlar ve sabah ödenecek toplam, son koyulanı geri alma.
   Satış oyunun kendi eylemleriyle yapılır (act ship / unship).
   ========================================================= */
const B4 = { cat: 0, sel: null, qty: 1 };
const b4T = s => (typeof tl === 'function' ? tl(s) : s);
const b4Unit = id => Math.round(IT[id].sell * (1 + Math.min(1, Math.max(0, typeof shipMul === 'function' ? shipMul(id) : 0))));
function b4Kind(id) {
  const it = IT[id];
  if (typeof CROPS !== 'undefined' && CROPS[id]) return 0;
  if (typeof ANIMAL_IT !== 'undefined' && ANIMAL_IT.has(id)) return 1;
  if (id.startsWith('f_') && !(typeof FURN !== 'undefined' && FURN[id])) return 2;
  if (it.food || it.heal) return 3;
  return 4;
}
const B4_CATS = ['🌾 Ürünler', '🥚 Hayvan', '🐟 Balık', '🍲 Yiyecek', '💎 Diğer'];
function b4Items() {
  const seen = new Map();
  for (const s of inv) if (s && IT[s.id] && IT[s.id].sell && (!IT[s.id].tool || s.id === 'sword' || IT[s.id].weapon)) seen.set(s.id, (seen.get(s.id) || 0) + s.n);
  return [...seen.entries()].map(([id, n]) => ({ id, n, k: b4Kind(id) }));
}
function b4Modal() {
  let m = $('binModal'); if (m) return m;
  m = document.createElement('div'); m.id = 'binModal'; m.className = 'modal hidden';
  m.innerHTML = `<div class="card s4Card b4Card"><h2>📦 ${b4T('Satış Sandığı')} <span class="money">₺ <span></span></span></h2>
    <p class="hint">${b4T('Kutuya koyduğun her şey gece satılır, parası sabah gelir.')}</p><div class="s4 b4"></div>
    <button class="big" id="binClose">${b4T('Kapat')}</button></div>`;
  document.body.appendChild(m);
  m.querySelector('#binClose').onclick = () => m.classList.add('hidden');
  m.addEventListener('click', e => { if (e.target === m) m.classList.add('hidden'); });
  return m;
}
function b4Ship(id, n) {
  if (!n || invCount(id) < n) return;
  lastShip = { item: id, n };
  act({ k: 'ship', item: id, n, mul: typeof shipMul === 'function' ? shipMul(id) : 0 });
  sfx('coin', .5); b4Pop(id, n); B4.qty = 1; b4Later();
}
function b4Pop(id, n) {
  const box = document.querySelector('#binModal .b4Crate'); if (!box) return;
  const p = document.createElement('div'); p.className = 'b4Fly'; p.innerHTML = `<img src="${ICON_URL[id]}" alt="">+${fmtTL(b4Unit(id) * n)}`;
  box.appendChild(p); setTimeout(() => p.remove(), 900);
}
function b4Later() { clearTimeout(b4Later.t); b4Later.t = setTimeout(() => { const m = $('binModal'); if (m && !m.classList.contains('hidden')) b4Render(); }, 240); }
function b4Render() {
  const m = b4Modal(), box = m.querySelector('.b4');
  m.querySelector('h2 .money span').textContent = fmtTL(W.money).replace(' ₺', '');
  const all = b4Items(), cats = B4_CATS.map((t, i) => [t, all.filter(q => q.k === i)]).filter(c => c[1].length);
  if (B4.cat >= cats.length) B4.cat = 0;
  const list = cats[B4.cat] ? cats[B4.cat][1] : [];
  if (!list.some(q => q.id === B4.sel)) { const cur = inv[selIdx] && list.find(q => q.id === inv[selIdx].id); B4.sel = cur ? cur.id : list[0] ? list[0].id : null; B4.qty = 1; }
  const tile = q => `<button class="s4Tile${q.id === B4.sel ? ' on' : ''}" data-id="${q.id}"><img src="${ICON_URL[q.id]}" alt=""><b>${IT[q.id].n}</b><span class="s4Pr">${b4Unit(q.id)} ₺</span><i class="s4Have">${q.n}</i></button>`;
  let det = `<div class="s4Empty">🎒 ${b4T('Çantanda satılacak bir şey yok.')}<br>${b4T('Ürün, balık, cevher ya da hayvan ürünü topla, buraya getir.')}</div>`;
  if (B4.sel) {
    const id = B4.sel, have = invCount(id), u = b4Unit(id), bonus = u > IT[id].sell;
    B4.qty = Math.max(1, Math.min(B4.qty, have));
    det = `<div class="s4Hero"><img src="${ICON_URL[id]}" alt=""></div>
      <div class="s4Name">${IT[id].n}</div>${IT[id].d ? `<div class="s4Desc">${IT[id].d}</div>` : ''}
      <div class="s4Tags"><span><em>₺</em><b>${u}</b>${b4T('tanesi')}</span>${bonus ? `<span class="b4Bonus"><em>⭐</em><b>+%${Math.round((u / IT[id].sell - 1) * 100)}</b>${b4T('beceri')}</span>` : ''}</div>
      <div class="s4Own">${b4T('Çantanda:')} <b>${have}</b></div>
      <div class="s4Qty"><button data-q="-1">−</button><span><b>${B4.qty}</b> ${b4T('adet')}</span><button data-q="1">+</button><button data-q="10" class="sm">+10</button><button data-q="max" class="sm">${b4T('Hepsi')}</button></div>
      <div class="s4Tot"><span>${b4T('Sabah gelecek')}</span><b>${fmtTL(u * B4.qty)}</b></div>
      <button class="s4Buy b4Go">📦 ${b4T('Kutuya koy')}</button>`;
  }
  const bi = W.binItems || {}, rows = Object.entries(bi).filter(([id, n]) => n > 0 && IT[id]);
  const crate = `<div class="b4Crate"><div class="b4Lbl">${b4T('Bugün kutuda')}</div>
      <div class="b4In">${rows.length ? rows.map(([id, n]) => `<span title="${IT[id].n}"><img src="${ICON_URL[id]}" alt=""><i>${n}</i></span>`).join('') : `<em>${b4T('Kutu boş')}</em>`}</div>
      <div class="b4Sum"><span>${b4T('Sabah ödenecek')}</span><b>${fmtTL(W.bin || 0)}</b></div>
      ${lastShip ? `<button class="b4Undo">↩️ ${b4T('Geri al')}: <img src="${ICON_URL[lastShip.item]}" alt=""> ×${lastShip.n}</button>` : ''}</div>`;
  box.innerHTML = `${cats.length ? `<div class="s4Tabs">${cats.map(([t, l], i) => `<button data-c="${i}" class="${i === B4.cat ? 'on' : ''}">${b4T(t)}<i>${l.length}</i></button>`).join('')}</div>` : ''}
    <div class="s4Body"><div class="s4Grid">${list.map(tile).join('') || `<div class="s4Empty">${b4T('Boş')}</div>`}</div><div class="s4Det">${det}</div></div>${crate}`;
  box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { B4.cat = +b.dataset.c; B4.sel = null; sfx('click', .4); b4Render(); });
  box.querySelectorAll('.s4Tile').forEach(b => b.onclick = () => { if (B4.sel !== b.dataset.id) { B4.sel = b.dataset.id; B4.qty = 1; sfx('click', .4); b4Render(); } });
  box.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const mx = Math.max(1, invCount(B4.sel)), q = b.dataset.q; B4.qty = q === 'max' ? mx : Math.max(1, Math.min(mx, B4.qty + +q)); b4Render(); });
  const go = box.querySelector('.b4Go'); if (go) go.onclick = () => b4Ship(B4.sel, B4.qty);
  const un = box.querySelector('.b4Undo'); if (un) un.onclick = () => { undoShip(); b4Later(); };
  const sel = box.querySelector('.s4Tile.on'); if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
}
function openBin() { B4.qty = 1; B4.sel = null; b4Render(); b4Modal().classList.remove('hidden'); sfx('door', .3); }

// daha özenli satış kutusu çizimi: demir kuşaklı ahşap sandık, eğik kapak, para yuvası ve tabela
function b4Sprite(full) {
  const c = document.createElement('canvas'); c.width = 20; c.height = 22; const g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  R(2, 20, 16, 2, 'rgba(0,0,0,.28)');                         // gölge
  R(2, 9, 16, 11, '#1a0e06'); R(3, 10, 14, 9, '#a8703c');      // gövde
  for (let y = 12; y < 19; y += 3) R(3, y, 14, 1, '#80522a');  // tahta çizgileri
  R(3, 10, 14, 1, '#c88e52');
  R(5, 10, 1, 9, '#5a5a62'); R(14, 10, 1, 9, '#5a5a62');       // demir kuşaklar
  R(5, 10, 1, 1, '#a0a0aa'); R(14, 10, 1, 1, '#a0a0aa'); R(5, 17, 1, 1, '#a0a0aa'); R(14, 17, 1, 1, '#a0a0aa');
  R(3, 18, 14, 1, '#6a4020');
  if (full) { // kapak aralık, ürünler görünüyor
    R(4, 7, 3, 3, '#e0702a'); R(5, 6, 1, 1, '#4a9a2a'); R(8, 6, 3, 4, '#c0302a'); R(9, 5, 1, 1, '#4a9a2a'); R(12, 7, 3, 3, '#f1c40f'); R(13, 6, 1, 1, '#d9a00a');
    R(1, 3, 18, 1, '#1a0e06'); R(1, 4, 18, 3, '#c48a52'); R(2, 4, 16, 1, '#e0aa6a'); R(1, 7, 18, 1, '#1a0e06');
  } else {
    R(1, 6, 18, 1, '#1a0e06'); R(1, 7, 18, 3, '#c48a52'); R(2, 7, 16, 1, '#e0aa6a'); R(1, 9, 18, 1, '#6a4020');
  }
  const ly = full ? 4 : 7; R(8, ly + 1, 4, 1, '#3a2410');      // para yuvası
  R(7, 12, 6, 4, '#1a0e06'); R(8, 13, 4, 2, '#f1c40f'); R(9, 13, 1, 1, '#fff6a8'); // pirinç plaka
  return c;
}
addEventListener('load', () => {
  if (typeof PSPR === 'undefined') return;
  const E = b4Sprite(false), F = b4Sprite(true); PSPR.bin = E;
  setInterval(() => { try { PSPR.bin = (W && W.bin > 0) ? F : E; } catch (e) {} }, 700);
  binCtx = function (it, id) { return { e: '📦', fn: openBin }; };
});
