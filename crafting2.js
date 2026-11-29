'use strict';
/* =========================================================
   Üretim 2.0 ve görsel cila
   - Üretim ekranı: kategori sekmeleri, tarif kartları, ayrıntı
     paneli (büyük simge, malzeme çubukları), adet seçici, ilerleme
     çubuklu üretim, sonuç animasyonu.
   - Çanta bilgi paneli: büyük simge + açıklama.
   - Sprite cilası: dış çizgi rengini parçanın koyu tonuna çevirir
     (sel-out), üstten ışık / alttan gölge ekler. Hayvanlara ve
     üretim simgelerine uygulanır.
   - Üretim simgeleri 32 pikselde baştan çizildi.
   ========================================================= */

// ---------------- sprite cilası ----------------
function polishSprite(c, opt = {}) {
  const w = c.width, h = c.height, g = c.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, w, h), a = d.data, o = new Uint8ClampedArray(a);
  const [or, og, ob] = hexRGB(OUTC), isOut = i => a[i + 3] && Math.abs(a[i] - or) < 6 && Math.abs(a[i + 1] - og) < 6 && Math.abs(a[i + 2] - ob) < 6;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? -1 : (y * w + x) * 4;
  const empty = (x, y) => { const i = at(x, y); return i < 0 || !a[i + 3] || isOut(i); };
  const hi = opt.hi ?? 22, lo = opt.lo ?? 26;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = at(x, y); if (!a[i + 3]) continue;
    if (isOut(i)) {
      // sel-out: komşu iç rengin çok koyu tonu (alt kenarlar en koyu kalır)
      let best = -1; for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const j = at(x + dx, y + dy); if (j >= 0 && a[j + 3] && !isOut(j)) { best = j; break; } }
      if (best >= 0) { const f = empty(x, y - 1) ? .42 : .3; o[i] = a[best] * f; o[i + 1] = a[best + 1] * f; o[i + 2] = a[best + 2] * f; }
      continue;
    }
    // üstten ışık, alttan gölge
    if (empty(x, y - 1)) { o[i] = Math.min(255, a[i] + hi); o[i + 1] = Math.min(255, a[i + 1] + hi); o[i + 2] = Math.min(255, a[i + 2] + hi * .8); }
    else if (empty(x, y + 1) || empty(x, y + 2)) { o[i] = Math.max(0, a[i] - lo); o[i + 1] = Math.max(0, a[i + 1] - lo); o[i + 2] = Math.max(0, a[i + 2] - lo * .7); }
  }
  g.putImageData(new ImageData(o, w, h), 0, 0); return c;
}

// ---------------- hayvanlar: cilalı çizim ----------------
const _buildAnimals2C = buildAnimals2;
buildAnimals2 = function () {
  _buildAnimals2C();
  const half = c => { const o = cnv(Math.ceil(c.width / 2), Math.ceil(c.height / 2)), x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return o; };
  for (const [k, set] of Object.entries(AN2)) {
    for (const key of ['walk', 'idle', 'eat']) { set[key].forEach(c => polishSprite(c)); set.R[key] = set[key].map(mirror); }
    SPR[k] = [half(set.walk[1]), half(set.walk[3])]; SPR[k + 'R'] = SPR[k].map(mirror);
    ICON[k] = mk(16, 16, g => { const s = set.idle[0], sc = Math.min(15 / s.width, 15 / s.height); g.imageSmoothingEnabled = false; g.drawImage(s, Math.round(8 - s.width * sc / 2), Math.round(16 - s.height * sc), Math.round(s.width * sc), Math.round(s.height * sc)); }, null);
  }
};
// hayvanlar artık nefes alır (hafif dikey ölçek) ve kuyruk/kulak için ara ara sıçrar
const _drawAnimal2C = drawAnimal2;
drawAnimal2 = function (g, a, X, Y, now) {
  const set = AN2[a.k]; if (!set) return false;
  const moving = a._mvT && now - a._mvT < 180;
  if (moving) return _drawAnimal2C(g, a, X, Y, now);
  // durağanken nefes: çizimi alttan sabit tutarak çok hafif ölçekle
  const br = 1 + Math.sin(now / 520 + a.id) * .025;
  g.save(); g.translate(X, Y + 4); g.scale(1, br); g.translate(-X, -(Y + 4)); const r = _drawAnimal2C(g, a, X, Y, now); g.restore(); return r;
};

// ---------------- üretim simgeleri (32 px, elle) ----------------
function craftIcons() {
  const I = fn => { const c = mk(32, 32, fn); polishSprite(c); c._hi = 1; return c; };
  const WD = { b: '#a8703a', l: '#d09a5a', d: '#6a4020', dd: '#4a2a14' }, ST = { b: '#8f979a', l: '#c3c9ca', d: '#5f676a' }, CU = { b: '#d8853a', l: '#f2b070', d: '#8a4a1a' }, FE = { b: '#9aa4ac', l: '#d0d8dc', d: '#5a646c' };
  const plank = (g, x, y, w, h) => { sR(g, x, y, w, h, WD.b); sR(g, x, y, w, 1, WD.l); sR(g, x, y + h - 1, w, 1, WD.d); for (let i = x + 3; i < x + w - 1; i += 5) sR(g, i, y + 1 + (i % 3), 1, 1, WD.d); };
  ICON.c_fence = I(g => { plank(g, 6, 4, 5, 25); plank(g, 21, 4, 5, 25); sP(g, [6, 4, 8.5, 1, 11, 4], WD.l); sP(g, [21, 4, 23.5, 1, 26, 4], WD.l); plank(g, 3, 10, 26, 4); plank(g, 3, 19, 26, 4); sR(g, 8, 11, 1, 1, '#3a3a3a'); sR(g, 23, 11, 1, 1, '#3a3a3a'); sR(g, 8, 20, 1, 1, '#3a3a3a'); sR(g, 23, 20, 1, 1, '#3a3a3a'); });
  ICON.c_chest = I(g => { sR(g, 3, 13, 26, 15, WD.b); for (let y = 16; y < 28; y += 4) sR(g, 3, y, 26, 1, WD.d); sP(g, [3, 13, 5, 6, 27, 6, 29, 13], WD.l); sR(g, 3, 12, 26, 2, WD.d); sR(g, 3, 6, 3, 22, FE.d); sR(g, 26, 6, 3, 22, FE.d); sR(g, 4, 6, 1, 22, FE.l); sR(g, 27, 6, 1, 22, FE.l); sR(g, 13, 11, 6, 7, '#e8c040'); sR(g, 14, 12, 4, 2, '#fff0a0'); sR(g, 15, 14, 2, 3, '#4a3010'); });
  ICON.c_torch = I(g => { sL(g, 16, 30, 16, 14, 3.4, WD.b); sL(g, 15.2, 30, 15.2, 14, 1, WD.l); sR(g, 12, 12, 8, 4, FE.d); sR(g, 12, 12, 8, 1, FE.l); sE(g, 16, 8, 5, 6.5, '#ff8a2a'); sE(g, 16, 9, 3.4, 4.6, '#ffc040'); sE(g, 16, 10, 1.8, 2.6, '#fff4b0'); sP(g, [13, 5, 16, 0, 19, 5], '#ff8a2a'); });
  ICON.c_scarecrow = I(g => { sL(g, 16, 31, 16, 10, 2.6, WD.d); sL(g, 4, 15, 28, 15, 2.4, WD.d); sR(g, 10, 13, 12, 10, '#4a7ac0'); sR(g, 10, 13, 12, 2, '#6a9ae0'); sR(g, 14, 15, 1, 6, '#3a5a90'); for (const x of [8, 22]) { sL(g, x, 15, x + (x < 16 ? -3 : 3), 19, 1.4, '#e8c860'); } sE(g, 16, 8, 5, 5, '#f0d8a0'); sR(g, 13.5, 7, 1.5, 1.5, '#2a1a10'); sR(g, 17, 7, 1.5, 1.5, '#2a1a10'); sR(g, 14, 10, 4, 1, '#a04a2a'); sP(g, [8, 5, 24, 5, 21, 1, 11, 1], '#c8902a'); sR(g, 7, 5, 18, 2, '#e0b040'); sR(g, 11, 3, 10, 1, '#a04a2a'); });
  ICON.fert = I(g => { sP(g, [7, 9, 25, 9, 27, 29, 5, 29], '#c8a070'); sP(g, [7, 9, 25, 9, 26, 14, 6, 14], '#dcb886'); sR(g, 9, 6, 14, 4, '#a07a4a'); sL(g, 9, 6, 23, 6, 1.4, '#7a5a30'); sE(g, 16, 20, 5.5, 4.5, '#3a8a32'); sE(g, 16, 19, 3.6, 2.8, '#5ab040'); sL(g, 16, 23, 16, 17, 1, '#2a6a22'); sR(g, 6, 27, 20, 2, '#a07a4a'); });
  const spr = (g, M, top) => { sE(g, 16, 25, 11, 4, M.d); sE(g, 16, 23.5, 11, 4, M.b); sE(g, 15, 22.5, 8, 2.4, M.l); sR(g, 13.5, 12, 5, 11, M.d); sR(g, 14, 12, 2, 11, M.l); sE(g, 16, 11, 5, 2.6, M.b); top(g); for (const [x, y] of [[5, 9], [27, 9], [9, 4], [23, 4]]) { sR(g, x, y, 1.6, 1.6, '#7fd0ff'); } };
  ICON.c_sprinkler = I(g => spr(g, CU, g => { sE(g, 16, 9, 3, 2.2, '#5ab0e8'); sR(g, 15, 6, 2, 3, '#8a4a1a'); }));
  ICON.c_sprinkler2 = I(g => spr(g, FE, g => { sE(g, 16, 9, 4, 2.6, '#e0b030'); sR(g, 14.5, 5, 3, 4, '#a07a20'); sE(g, 16, 5, 2.2, 2.2, '#c060f0'); sR(g, 15, 4, 1, 1, '#f0d0ff'); }));
  ICON.ok = I(g => { for (const o of [-4, 4]) { sL(g, 6 + o, 27, 24 + o, 6, 1.6, WD.b); sP(g, [24 + o, 6, 28 + o, 3, 26 + o, 9], FE.l); sP(g, [24 + o, 6, 26 + o, 9, 22.5 + o, 9], FE.d); sP(g, [6 + o, 27, 3 + o, 26, 7 + o, 23], '#e04a3a'); sP(g, [6 + o, 27, 7 + o, 30, 9 + o, 26], '#f0f0f0'); } });
  ICON.c_jar = I(g => { sR(g, 8, 8, 16, 21, '#cfe8f0'); sR(g, 9, 9, 3, 18, '#ffffff'); sR(g, 9, 15, 14, 13, '#d0402a'); sR(g, 9, 15, 14, 2, '#f06a4a'); for (const [x, y] of [[12, 19], [17, 22], [14, 25], [19, 18]]) sR(g, x, y, 2, 2, '#8a1a1a'); sR(g, 7, 4, 18, 5, '#c8962e'); sR(g, 7, 4, 18, 1, '#f0c050'); sR(g, 11, 17, 10, 6, '#f6f0e2'); sR(g, 12, 19, 8, 1, '#a07a4a'); });
  ICON.c_keg = I(g => { sE(g, 16, 16, 11, 13.5, WD.b); sR(g, 5, 4, 22, 25, WD.b); for (const x of [9, 13, 17, 21]) sR(g, x, 4, 1, 25, WD.d); sR(g, 7, 4, 2, 25, WD.l); for (const y of [7, 15, 24]) { sR(g, 4, y, 24, 2.4, FE.d); sR(g, 4, y, 24, 1, FE.l); } sR(g, 13, 18, 6, 4, '#c8962e'); sR(g, 15, 22, 2, 4, '#8a6a20'); sE(g, 16, 4, 11, 2, WD.l); });
  ICON.c_mayo = I(g => { sR(g, 5, 10, 22, 19, ST.b); sR(g, 5, 10, 22, 2, ST.l); sR(g, 5, 27, 22, 2, ST.d); sR(g, 9, 14, 14, 10, '#2a2a30'); sE(g, 16, 19, 4, 3.6, '#fff6d8'); sE(g, 16, 19.5, 2, 1.8, '#f4c040'); sR(g, 10, 4, 12, 6, '#d8d0c0'); sR(g, 12, 2, 8, 3, '#f0e8d8'); sR(g, 24, 13, 3, 3, '#e74c3c'); });
  ICON.c_cheese = I(g => { sR(g, 4, 6, 24, 23, WD.b); sR(g, 4, 6, 24, 2, WD.l); sR(g, 4, 27, 24, 2, WD.d); sR(g, 7, 10, 18, 12, WD.dd); sP(g, [9, 20, 23, 20, 20, 13, 12, 13], '#f4c840'); sP(g, [12, 13, 20, 13, 18, 11, 14, 11], '#ffe080'); sE(g, 13, 17, 1.2, 1.2, '#c8962e'); sE(g, 18, 16, 1.4, 1.4, '#c8962e'); sL(g, 16, 4, 16, 10, 2, FE.d); sE(g, 16, 3, 3, 1.6, FE.b); sR(g, 8, 24, 16, 2, FE.d); });
  ICON.c_loom = I(g => { sR(g, 4, 4, 3, 26, WD.d); sR(g, 25, 4, 3, 26, WD.d); sR(g, 4, 4, 24, 3, WD.b); sR(g, 4, 4, 24, 1, WD.l); sR(g, 4, 21, 24, 3, WD.b); for (let x = 8; x < 25; x += 2) sR(g, x, 7, 1, 14, '#f0e8d8'); sR(g, 7, 12, 18, 6, '#c84a6a'); for (let x = 8; x < 25; x += 4) sR(g, x, 13, 2, 4, '#f08aa8'); sR(g, 6, 9, 20, 1.6, WD.l); sE(g, 28, 16, 2.4, 2.4, WD.d); });
  ICON.c_furnace = I(g => { sP(g, [5, 29, 7, 9, 12, 4, 20, 4, 25, 9, 27, 29], ST.b); for (const [x, y] of [[8, 12], [14, 9], [20, 13], [9, 19], [21, 21], [13, 25]]) { sR(g, x, y, 4, 2, ST.d); sR(g, x, y, 4, 1, ST.l); } sE(g, 16, 20, 6, 6, '#2a1a14'); sR(g, 10, 20, 12, 7, '#2a1a14'); sE(g, 16, 23, 4.5, 3, '#ff7a2a'); sE(g, 16, 24, 3, 2, '#ffd040'); sR(g, 13, 2, 6, 3, ST.d); sR(g, 4, 27, 24, 3, ST.d); });
  ICON.c_hive = I(g => { sR(g, 6, 27, 20, 3, WD.d); for (let i = 0; i < 4; i++) { const y = 9 + i * 4.5; sR(g, 6, y, 20, 4.2, i % 2 ? '#e8b030' : '#f4c440'); sR(g, 6, y, 20, 1, '#ffe080'); sR(g, 6, y + 3.4, 20, .8, '#a07010'); } sP(g, [4, 10, 16, 2, 28, 10], '#c8402a'); sP(g, [6, 10, 16, 4, 26, 10], '#e05a3a'); sE(g, 16, 23, 2.4, 1.8, '#3a2210'); for (const [x, y] of [[26, 6], [5, 16]]) { sE(g, x, y, 1.6, 1.2, '#f4c440'); sR(g, x - .5, y - .8, 1, 1.6, '#2a1a10'); sE(g, x, y - 1.5, 1.4, .8, '#ffffffaa'); } });
}
const _hiIconsC = hiIcons;
hiIcons = function () { _hiIconsC(); try { craftIcons(); } catch (e) { console.error(e); } };

// ---------------- üretim ekranı ----------------
const CR_CAT = { field: { n: '🌱 Tarla', ids: ['c_fence', 'c_scarecrow', 'fert', 'c_sprinkler', 'c_sprinkler2'] }, mach: { n: '⚙️ Makineler', ids: ['c_jar', 'c_keg', 'c_mayo', 'c_cheese', 'c_loom', 'c_furnace', 'c_hive'] }, misc: { n: '🧰 Eşyalar', ids: ['c_chest', 'c_torch', 'ok'] } };
const CR2 = { cat: 'all', sel: null, qty: 1, busy: false, only: false };
const crCat = id => Object.keys(CR_CAT).find(k => CR_CAT[k].ids.includes(id)) || 'misc';
const crMax = rc => Math.min(99, ...Object.entries(rc.need).map(([id, n]) => Math.floor(invCount(id) / n)));
function renderCraft2() {
  const P = $('craftPane'); if (CR2.busy) return;
  const list = RECIPES.filter(rc => IT[rc.id] && (CR2.cat === 'all' || crCat(rc.id) === CR2.cat) && (!CR2.only || crMax(rc) > 0));
  if (!CR2.sel || !RECIPES.find(r => r.id === CR2.sel)) CR2.sel = (list.find(r => crMax(r) > 0) || list[0] || RECIPES[0]).id;
  const rc = RECIPES.find(r => r.id === CR2.sel), it = IT[rc.id], mx = crMax(rc); CR2.qty = Math.max(1, Math.min(CR2.qty, Math.max(1, mx)));
  const tabs = [['all', '✨ Tümü'], ...Object.entries(CR_CAT).map(([k, v]) => [k, v.n])].map(([k, t]) => `<button data-cat="${k}" class="${CR2.cat === k ? 'on' : ''}">${t}</button>`).join('');
  const tiles = list.map(r => { const m = crMax(r); return `<button class="crTile ${r.id === CR2.sel ? 'sel' : ''} ${m ? 'ok' : 'no'}" data-r="${r.id}"><img src="${ICON_URL[r.id]}" alt=""><span>${IT[r.id].n}</span>${m ? `<i>${m}</i>` : ''}</button>`; }).join('') || '<div class="crEmpty">Bu sekmede yapabileceğin bir şey yok.</div>';
  const need = Object.entries(rc.need).map(([id, n]) => { const have = invCount(id), tot = n * CR2.qty, ok = have >= tot; return `<div class="crNeed ${ok ? 'ok' : 'no'}"><img src="${ICON_URL[id]}" alt=""><span>${IT[id] ? IT[id].n : id}${id.endsWith('_kulce') ? '<em class="crSm">🔥 fırında dökülür</em>' : ''}</span><div class="crBar"><i style="width:${Math.min(100, have / tot * 100)}%"></i></div><b>${have}/${tot}</b></div>`; }).join('');
  P.innerHTML = `<div class="cr2">
    <div class="crLeft"><div class="crCats">${tabs}</div>
      <label class="crOnly"><input type="checkbox" id="crOnly" ${CR2.only ? 'checked' : ''}> Sadece yapabildiklerim</label>
      <div class="crGrid">${tiles}</div></div>
    <div class="crRight">
      <div class="crHead"><div class="crBig"><img src="${ICON_URL[rc.id]}" alt=""></div><div><h3>${it.n}${rc.out > 1 ? ` <small>×${rc.out}</small>` : ''}</h3><div class="crCatTag">${(CR_CAT[crCat(rc.id)] || CR_CAT.misc).n}</div><div class="crHave">Çantanda: <b>${invCount(rc.id)}</b></div></div></div>
      <p class="crDesc">${it.d || ''}</p>
      <div class="crLbl">Malzemeler</div><div class="crNeeds">${need}</div>
      <div class="crQty"><button data-q="-1">−</button><span><b>${CR2.qty}</b>${typeof EN === 'function' && EN() ? `× · ${CR2.qty * rc.out} pcs` : ` kez · ${CR2.qty * rc.out} adet`}</span><button data-q="1">+</button><button data-q="max" class="mx">En çok</button></div>
      <div class="crGo"><div class="crProg"><i id="crProgI"></i></div><button id="crMake" ${mx < CR2.qty || !mx ? 'disabled' : ''}>🔨 Üret</button></div>
    </div></div>`;
  P.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { CR2.cat = b.dataset.cat; CR2.sel = null; renderCraft2(); });
  P.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { CR2.sel = b.dataset.r; CR2.qty = 1; sfx('click', .4); renderCraft2(); });
  P.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const v = b.dataset.q; CR2.qty = v === 'max' ? Math.max(1, mx) : Math.max(1, Math.min(Math.max(1, mx), CR2.qty + (+v))); renderCraft2(); });
  $('crOnly').onchange = e => { CR2.only = e.target.checked; CR2.sel = null; renderCraft2(); };
  $('crMake').onclick = () => craftGo(rc);
}
function craftGo(rc) {
  if (CR2.busy) return; const n = CR2.qty, it = IT[rc.id];
  if (crMax(rc) < n) return toast('Malzeme yetmiyor');
  if (!canFit(rc.id, rc.out * n)) return toast('🎒 Çantada yer yok');
  CR2.busy = true; const btn = $('crMake'), bar = $('crProgI'), dur = Math.min(1600, 450 + n * 120), t0 = performance.now();
  btn.disabled = true; btn.textContent = '🔨 Üretiliyor…'; let lastTick = 0;
  const step = now => {
    const q = Math.min(1, (now - t0) / dur); bar.style.width = (q * 100) + '%';
    if (now - lastTick > 160) { lastTick = now; sfx('tek', .25); }
    if (q < 1) return requestAnimationFrame(step);
    for (const [id, m] of Object.entries(rc.need)) invRemove(id, m * n);
    addInv({ [rc.id]: rc.out * n }); sfx('pickup'); vibrate(30);
    if (typeof gainXP === 'function') try { gainXP('farm', Math.min(20, n * 2)); } catch (e) { }
    const big = document.querySelector('.crBig'); if (big) { big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop'); }
    toast(`🔨 ${rc.out * n} × ${it.n} üretildi!`);
    CR2.busy = false; CR2.qty = 1; setTimeout(() => { if (invTab === 'craft') renderCraft2(); }, 380);
  };
  requestAnimationFrame(step);
}
// çanta bilgi paneli: büyük simge
const _itemInfoC = itemInfo;
itemInfo = function (s) {
  if (!s) return '<div class="iiEmpty">Bir eşyaya dokun, sonra taşımak istediğin yere dokun.</div>';
  const it = IT[s.id] || {}, extra = []; if (it.sell) extra.push(`<span class="iiTag">💰 ${fmtTL(it.sell)}</span>`); if (it.food) extra.push(`<span class="iiTag">⚡ +${it.food}</span>`); if (it.seed && CROPS[it.seed]) extra.push(`<span class="iiTag">🌱 ${CROPS[it.seed].days} gün</span>`);
  return `<div class="ii"><img src="${ICON_URL[s.id]}" alt=""><div><b>${it.n || s.id}</b>${s.n > 1 ? ` <small>×${s.n}</small>` : ''}<div class="iiD">${it.d || ''}</div><div>${extra.join('')}</div></div></div>`;
};
const _refreshInvUIC = refreshInvUI;
refreshInvUI = function () {
  if ($('invModal').classList.contains('hidden')) return;
  if (invTab === 'craft') return renderCraft2();
  return _refreshInvUIC();
};
// karakter sekmesi: istatistikleri satır satır kartlara çevir
const _renderGearTabB = renderGearTab;
renderGearTab = function () {
  _renderGearTabB();
  const st = document.querySelector('#gearPane .gearStats'); if (!st || st.dataset.v2) return; st.dataset.v2 = 1;
  st.innerHTML = st.innerHTML.split('<br>').map(l => { const m = l.match(/^(.*?):\s*(<b>.*<\/b>)$/); return m ? `<div class="gStat"><span>${m[1]}</span>${m[2]}</div>` : `<div class="gStat"><span>${l}</span></div>`; }).join('');
};
