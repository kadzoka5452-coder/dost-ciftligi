'use strict';
/* =========================================================
   Han menüsü 2.0 (yeni yemekler + kategoriler) ve
   Buzdolabı penceresi 2.0 (raflar, kategoriler, hepsini koy)
   ========================================================= */
const INN_NEW = {
  h_simit: { n: 'Simit', food: 15, price: 15, d: 'Susamlı, çıtır çıtır. +15 enerji.' },
  h_menemen: { n: 'Menemen', food: 45, price: 60, d: 'Bol domatesli, sahanda. +45 enerji.' },
  h_gozleme: { n: 'Peynirli Gözleme', food: 40, price: 55, d: 'Sacda pişmiş, ıspanaklı peynirli. +40 enerji.' },
  h_pide: { n: 'Kıymalı Pide', food: 70, price: 110, d: 'Taş fırından yeni çıktı. +70 enerji.' },
  h_manti: { n: 'Mantı', food: 80, price: 130, d: 'Yoğurtlu, tereyağlı, pul biberli. +80 enerji.' },
  h_iskender: { n: 'İskender', food: 100, heal: 40, price: 200, d: 'Tereyağı ve domates soslu. +100 enerji, +40 can.' },
  h_karniyarik: { n: 'Karnıyarık', food: 75, price: 120, d: 'Gül\'ün annesinin tarifi. +75 enerji.' },
  h_kumpir: { n: 'Kumpir', food: 60, price: 90, d: 'İçi dolu dolu fırın patates. +60 enerji.' },
  h_baklava: { n: 'Fıstıklı Baklava', food: 35, price: 150, d: 'Kırk kat yufka. +35 enerji, 1 dakika hızlanırsın.' },
  h_kunefe: { n: 'Künefe', food: 40, price: 140, d: 'Sıcak sıcak, uzayan peynirli. +40 enerji.' },
};
const INN_CATS = [
  ['☕ İçecekler', ['cay', 'bcay', 'kahve', 'ayran', 'limonata', 'salep', 'bira']],
  ['🥪 Hafif', ['h_simit', 'tost', 'h_gozleme', 'h_menemen', 'corba', 'borek']],
  ['🍽️ Ana yemekler', ['lahmacun', 'h_pide', 'h_kumpir', 'kofte', 'h_karniyarik', 'h_manti', 'h_iskender']],
  ['🍯 Tatlılar', ['h_baklava', 'h_kunefe']],
];
const _lifeItemsK = lifeItems;
lifeItems = function () {
  _lifeItemsK();
  for (const [id, o] of Object.entries(INN_NEW)) { IT[id] = { e: '🍽️', ...o }; if (!INN_LIST.includes(id)) INN_LIST.push(id); }
};
// baklava: kısa süre hız
if (typeof drinkFx === 'function') { const _drinkFxK = drinkFx; drinkFx = function (id) { _drinkFxK(id); if (id === 'h_baklava') { buffs.spd = Math.max(buffSpd(), .15); buffs.spdUntil = Math.max(buffs.spdUntil, Date.now() + 60000); toast('🍯 Şeker çarptı! 1 dakika daha hızlısın'); } }; }
function innIcons() {
  const I = fn => { const c = mk(32, 32, fn); if (typeof polishSprite === 'function') polishSprite(c); c._hi = 1; return c; };
  const plate = g => { sE(g, 16, 22, 14, 7, '#e8eef2'); sE(g, 16, 21, 12, 5.6, '#ffffff'); sE(g, 16, 21.5, 9, 3.6, '#f0f4f6'); };
  ICON.h_simit = I(g => { sE(g, 16, 17, 12, 10, '#b8682a'); sE(g, 16, 16, 11, 9, '#d8883a'); g.globalCompositeOperation = 'destination-out'; sE(g, 16, 17, 5, 4, '#000'); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; sR(g, 16 + Math.cos(a) * 8, 16 + Math.sin(a) * 6.6, 1.4, .8, '#f6e8c0'); } sE(g, 12, 11, 3, 1.2, '#f0a860'); });
  ICON.h_menemen = I(g => { sE(g, 16, 19, 13, 9, '#2a2a30'); sE(g, 16, 18, 11.5, 7.8, '#d8402a'); for (const [x, y] of [[11, 16], [19, 15], [15, 21], [21, 20]]) { sE(g, x, y, 3, 2.4, '#f8f0d8'); sE(g, x, y, 1.6, 1.4, '#f4b820'); } for (const [x, y] of [[13, 19], [18, 18], [22, 16]]) sR(g, x, y, 2, 1, '#4a9a32'); sR(g, 27, 13, 4, 2.4, '#2a2a30'); });
  ICON.h_gozleme = I(g => { sP(g, [4, 20, 16, 8, 28, 20, 16, 26], '#e8b870'); sP(g, [6, 20, 16, 10, 26, 20, 16, 24], '#f4d08a'); for (const [x, y] of [[12, 17], [17, 14], [20, 19], [14, 21]]) { sR(g, x, y, 2, 1.4, '#c88a3a'); } sL(g, 9, 19, 23, 19, 1, '#5aa83e'); sR(g, 15, 18, 3, 1, '#ffffff'); });
  ICON.h_pide = I(g => { sP(g, [2, 18, 7, 12, 25, 12, 30, 18, 25, 23, 7, 23], '#c8803a'); sP(g, [6, 18, 9, 14, 23, 14, 26, 18, 23, 21, 9, 21], '#a8402a'); for (let x = 9; x < 24; x += 3) sR(g, x, 16 + (x % 2), 2, 1.6, '#6a2a1a'); sR(g, 12, 15, 2, 1, '#5aa83e'); sR(g, 19, 18, 2, 1, '#5aa83e'); });
  ICON.h_manti = I(g => { plate(g); for (const [x, y] of [[11, 19], [15, 18], [19, 19], [13, 22], [17, 22], [21, 21]]) { sE(g, x, y, 2.4, 1.8, '#f6e6c0'); sR(g, x - .5, y - 1.6, 1, 1, '#e8d0a0'); } sE(g, 16, 20.5, 8, 2, '#ffffff'); sE(g, 16, 20, 5, 1.2, '#d8401a'); for (const [x, y] of [[12, 21], [19, 20], [16, 19]]) sR(g, x, y, 1, 1, '#a8201a'); });
  ICON.h_iskender = I(g => { plate(g); for (let i = 0; i < 5; i++) sE(g, 10 + i * 3, 19 + (i % 2), 3, 1.6, '#8a4a2a'); sE(g, 16, 19, 9, 2.4, '#c8401a'); sE(g, 23, 22, 3.4, 2, '#ffffff'); sE(g, 9, 22, 2.4, 1.4, '#e8a83a'); sR(g, 14, 16, 4, 1.4, '#f4d040'); sR(g, 20, 17, 2, 1, '#4a9a32'); });
  ICON.h_karniyarik = I(g => { plate(g); sE(g, 16, 19, 10, 4, '#4a2a5a'); sE(g, 16, 18.4, 8.6, 3, '#6a3a7a'); sE(g, 16, 17.6, 6.6, 1.8, '#a8402a'); for (const x of [12, 16, 20]) sR(g, x, 17, 1.4, 1, '#6a2a1a'); sR(g, 25, 17, 2, 3, '#4a9a32'); sR(g, 14, 16.4, 1, 1, '#f4d040'); });
  ICON.h_kumpir = I(g => { sE(g, 16, 22, 12, 6, '#c8a8a0'); sE(g, 16, 19, 10, 7, '#a87a4a'); sE(g, 16, 18, 8, 5, '#f4e0a0'); for (const [x, y, c] of [[12, 16, '#e83a3a'], [16, 15, '#f4d020'], [19, 17, '#5aa83e'], [14, 19, '#f08a3a'], [18, 20, '#ffffff'], [21, 15, '#8a3a1a']]) sR(g, x, y, 2.4, 1.6, c); });
  ICON.h_baklava = I(g => { for (const [x, y] of [[10, 16], [18, 13], [18, 20], [26, 17]]) { sP(g, [x - 6, y, x, y - 5, x + 6, y, x, y + 5], '#d89a3a'); sP(g, [x - 5, y, x, y - 4, x + 5, y, x, y + 4], '#f2c060'); sL(g, x - 4, y, x + 4, y, .6, '#c8802a'); sE(g, x, y - 1, 1.4, 1, '#6ab040'); } });
  ICON.h_kunefe = I(g => { plate(g); sE(g, 16, 19, 9, 4.6, '#c8601a'); sE(g, 16, 18.4, 8, 3.8, '#f08a2a'); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; sL(g, 16, 18.4, 16 + Math.cos(a) * 7, 18.4 + Math.sin(a) * 3.2, .5, '#ffb04a'); } sE(g, 16, 17.8, 3, 1.4, '#6ab040'); sR(g, 15, 17, 1, 1, '#a8e070'); });
}
const _hiIconsK = hiIcons;
hiIcons = function () { _hiIconsK(); try { innIcons(); } catch (e) { console.error(e); } };

// ---------------- han menüsü: kategorili ----------------
openInn = function () {
  const L = $('innList'); L.innerHTML = '';
  const listed = new Set();
  const row = id => {
    const it = IT[id]; if (!it || !it.price) return; listed.add(id);
    const r = document.createElement('div'); r.className = 'shopRow';
    r.innerHTML = `<div class="e"><img src="${ICON_URL[id]}" alt=""></div><div class="info"><b>${it.n} — ${it.price} ₺</b>${it.d || ''}${it.food ? `<div class="innEn">⚡ +${it.food}${it.heal ? ` · ❤ +${it.heal}` : ''}</div>` : ''}</div>`;
    for (const n of [1, 5]) { const bt = document.createElement('button'); bt.textContent = n === 1 ? 'Al' : '×5'; bt.disabled = W.money < it.price * n; bt.onclick = () => { if (!canFit(id, n)) return toast('🎒 Envanterde yer yok'); act({ k: 'buy', item: id, n }); setTimeout(openInn, 250); }; r.appendChild(bt); }
    L.appendChild(r);
  };
  for (const [title, ids] of INN_CATS) { const ok = ids.filter(id => INN_LIST.includes(id) && IT[id]); if (!ok.length) continue; const h = document.createElement('div'); h.className = 'innCat'; h.textContent = title; L.appendChild(h); ok.forEach(row); }
  const rest = INN_LIST.filter(id => !listed.has(id) && IT[id]); if (rest.length) { const h = document.createElement('div'); h.className = 'innCat'; h.textContent = '✨ Diğer'; L.appendChild(h); rest.forEach(row); }
  const money = $('innModal').querySelector('h2'); if (money && !money.querySelector('.money')) money.insertAdjacentHTML('beforeend', ' <span class="money">₺ <span id="innMoney"></span></span>');
  const im = $('innMoney'); if (im) im.textContent = fmtTL(W.money).replace(' ₺', '');
  $('innModal').classList.remove('hidden');
};

// ---------------- buzdolabı ----------------
const FR_CATS = [
  ['🥕 Sebze ve meyve', id => (FRUITS.includes(id) || VEGS.includes(id) || (typeof CROPS !== 'undefined' && CROPS[id]) || ['berry', 'mantar', 'findik', 'kekik'].includes(id))],
  ['🥚 Hayvan ürünleri', id => ['egg', 'duckegg', 'milk', 'gmilk', 'peynir', 'keci_peynir', 'mayonez', 'ordek_mayonez', 'bal'].includes(id)],
  ['🥤 İçecekler', id => ['cay', 'bcay', 'kahve', 'ayran', 'limonata', 'salep', 'bira'].includes(id) || id.startsWith('keg_')],
  ['🍲 Yemekler', id => !!(IT[id] && IT[id].food)],
  ['📦 Diğer', () => true],
];
const frCat = id => FR_CATS.findIndex(([, f]) => f(id));
const kitchenItem = id => frCat(id) < 4 || id.startsWith('jar_');
const FR = { key: null };
const _openChestK = openChest;
openChest = function (key) {
  const o = O(me.map)[key]; if (!o || o.k !== 'f_xfridge') return _openChestK(key);
  FR.key = key; chestKey = key;
  let M = $('fridgeModal');
  if (!M) {
    M = document.createElement('div'); M.id = 'fridgeModal'; M.className = 'modal dyn hidden';
    M.innerHTML = `<div class="card fr2"><div class="fr2Head"><h2>🧊 Buzdolabı</h2><span class="fr2Temp">❄ 4°C</span><button class="pzX" id="fr2X">✕</button></div>
      <div class="fr2Body"><div class="fr2Box"><div class="fr2Freezer"><span>DONDURUCU</span><i></i></div><div id="fr2Shelves"></div><div class="fr2Cap"><span id="fr2CapT"></span><div><i id="fr2CapB"></i></div></div></div>
      <div class="fr2Bag"><div class="fr2Lbl">🎒 Çantandaki mutfaklık</div><div id="fr2Inv"></div><button id="fr2All" class="fr2AllB">⬅ Hepsini buzdolabına koy</button><p class="fr2Hint">Buzdolabındakiler mutfakta pişirirken de kullanılır. Bir eşyaya dokun: taşırsın.</p></div></div></div>`;
    document.body.appendChild(M);
    $('fr2X').onclick = () => { M.classList.add('hidden'); chestKey = null; FR.key = null; };
    $('fr2All').onclick = () => { let n = 0; inv.forEach((s, i) => { if (s && kitchenItem(s.id) && !IT[s.id].tool) { inv[i] = null; act({ k: 'chest', key: FR.key, op: 'put', item: s.id, n: s.n }); n += s.n; } }); buildHotbar(); saveInv(); if (n) { toast(`🧊 ${n} malzeme buzdolabına kondu`); sfx('pickup'); } fridgeRender(); };
  }
  fridgeRender(); M.classList.remove('hidden');
};
function fridgeRender() {
  if (!FR.key || $('fridgeModal').classList.contains('hidden') && !FR.key) return;
  const c = O(me.map)[FR.key]; if (!c) return; if (!c.items) c.items = new Array(36).fill(null);
  const S = $('fr2Shelves'); S.innerHTML = '';
  const groups = FR_CATS.map(() => []); c.items.forEach((s, i) => { if (s) groups[frCat(s.id)].push([s, i]); });
  groups.forEach((list, gi) => {
    if (!list.length) return;
    const sh = document.createElement('div'); sh.className = 'fr2Shelf'; sh.innerHTML = `<div class="fr2ShT">${FR_CATS[gi][0]}</div>`; const row = document.createElement('div'); row.className = 'fr2Row';
    for (const [s, i] of list) { const b = document.createElement('button'); b.className = 'fr2Item'; b.title = IT[s.id] ? IT[s.id].n : s.id; b.innerHTML = `<img src="${ICON_URL[s.id]}" alt=""><span>${s.n}</span>`; b.onclick = () => { if (!canFit(s.id, s.n)) return toast('🎒 Envanterde yer yok'); act({ k: 'chest', key: FR.key, op: 'take', slot: i }); sfx('click', .4); setTimeout(fridgeRender, 120); }; row.appendChild(b); }
    sh.appendChild(row); S.appendChild(sh);
  });
  if (!S.children.length) S.innerHTML = '<div class="fr2Empty">Buzdolabı boş.<br><small>Sağdaki malzemelere dokunarak doldur.</small></div>';
  const used = c.items.filter(Boolean).length; $('fr2CapT').textContent = `${used} / ${c.items.length} bölme`; $('fr2CapB').style.width = (used / c.items.length * 100) + '%';
  const I = $('fr2Inv'); I.innerHTML = '';
  inv.forEach((s, i) => { if (!s || !kitchenItem(s.id) || (IT[s.id] && IT[s.id].tool)) return; const b = document.createElement('button'); b.className = 'fr2Item bag'; b.title = IT[s.id].n; b.innerHTML = `<img src="${ICON_URL[s.id]}" alt=""><span>${s.n}</span>`; b.onclick = () => { inv[i] = null; buildHotbar(); saveInv(); act({ k: 'chest', key: FR.key, op: 'put', item: s.id, n: s.n }); sfx('click', .4); fridgeRender(); }; I.appendChild(b); });
  if (!I.children.length) I.innerHTML = '<div class="fr2Empty sm">Çantanda mutfaklık bir şey yok.</div>';
  $('fr2All').disabled = !I.querySelector('button');
}
const _refreshChestK = refreshChest;
refreshChest = function () { if (FR.key && !$('fridgeModal').classList.contains('hidden')) return fridgeRender(); return _refreshChestK(); };
