'use strict';
/* =========================================================
   Mağaza v4 — Köy Dükkânı ve Han menüsü
   Sol: kategori sekmeleri · Orta: eşya ızgarası · Sağ: seçili eşyanın
   ayrıntısı (büyük simge, etkiler, adet seçici, toplam, Satın al).
   Satın alma oyunun kendi eylemleriyle yapılır (act buy / bagUp).
   ========================================================= */
const S4 = { kind: null, cat: 0, sel: null, qty: 1 };
const s4T = s => (typeof tl === 'function' ? tl(s) : s);
function s4Cats(kind) {
  if (kind === 'inn') {
    const listed = new Set(), cats = [];
    for (const [title, ids] of INN_CATS) { const ok = ids.filter(id => INN_LIST.includes(id) && IT[id] && IT[id].price); ok.forEach(i => listed.add(i)); if (ok.length) cats.push([title, ok]); }
    const rest = INN_LIST.filter(id => !listed.has(id) && IT[id] && IT[id].price); if (rest.length) cats.push(['✨ Diğer', rest]);
    return cats;
  }
  const sz = seasonOf(W.day), seeds = [], animals = [], food = [], other = ['$bag'];
  for (const id of SHOP_LIST) {
    const it = IT[id]; if (!it || !it.price) continue;
    if (it.seed) { if (CROPS[it.seed].s.includes(sz)) seeds.push(id); }
    else if (it.animal) animals.push(id); else if (it.food) food.push(id); else other.push(id);
  }
  return [['🌱 Tohumlar', seeds], ['🐔 Hayvanlar', animals], ['☕ Yiyecek', food], ['🎒 Çanta ve diğer', other]].filter(c => c[1].length);
}
// eşya bilgisi: ad, fiyat, açıklama, etiketler, alınabilir mi
function s4Info(kind, id) {
  if (id === '$bag') {
    const nx = bagLv + 1, max = nx >= BAG_CAP.length;
    return { n: max ? '🎒 ' + s4T('Çantan en büyük hâlinde') : BAG_NAME[nx], icon: null, emo: '🎒', price: max ? 0 : BAG_PRICE[nx], d: max ? `${invCap()} ${s4T('eşya alanı')} ✓` : `${s4T('Envanter alanı')} ${invCap()} → ${BAG_CAP[nx]} ${s4T('kutu')}`, tags: [], single: 1, done: max, bag: nx };
  }
  const it = IT[id], tags = []; let d = it.d || '';
  if (it.food) tags.push(['⚡', '+' + it.food, s4T('enerji')]);
  if (it.heal) tags.push(['❤', '+' + it.heal, s4T('can')]);
  if (it.seed) {
    const c = CROPS[it.seed]; tags.push(['⏱', c.days, s4T('gün')]); if (c.regrow) tags.push(['🔁', c.regrow, s4T('günde bir')]); tags.push(['₺', IT[it.seed].sell, s4T('satış')]);
    d = c.s.map(i => SEASONS[i].e + ' ' + SEASONS[i].n).join(' · ');
  } else if (it.animal) {
    const A = ANIMALS[it.animal];
    if (A.home === 'pet') d = s4T('Evcil hayvan · çiftliğinde dolaşır, sevilmeyi sever');
    else { d = `${A.home === 'coop' ? s4T('Kümes gerekir') : s4T('Ahır gerekir')} · ${A.every === 1 ? s4T('her gün') : A.every + ' ' + s4T('günde bir')} ${IT[A.prod].n}`; tags.push([A.home === 'coop' ? '🐔' : '🐄', W.built && W.built[A.home] ? '✓' : '✗', A.home === 'coop' ? s4T('Kümes') : s4T('Ahır')]); }
  } else if (id === 'hay') d = s4T('Hayvan yemi (tırpanla ottan da çıkar)');
  return { n: it.n, icon: ICON_URL[id], price: it.price, d, tags, single: !!it.animal, animal: !!it.animal };
}
function s4Max(kind, id, inf) {
  if (inf.done) return 0; if (inf.single) return 1;
  const byMoney = Math.floor(W.money / Math.max(1, inf.price)); let room = 0;
  for (let n = 1; n <= 99; n++) { if (!canFit(id, n)) break; room = n; }
  return Math.max(0, Math.min(99, byMoney, room));
}
function s4Buy(kind, id, n) {
  const inf = s4Info(kind, id);
  if (id === '$bag') { if (W.money < inf.price) return toast('Yeterli paran yok 💸'); act({ k: 'bagUp', lv: inf.bag }); return s4Later(); }
  if (W.money < inf.price * n) return toast('Yeterli paran yok 💸');
  if (inf.animal) { askAnimalName(id, name => { act({ k: 'buy', item: id, n: 1, name }); s4Later(); }); return; }
  if (!canFit(id, n)) return toast('🎒 Envanterde yer yok');
  act({ k: 'buy', item: id, n }); sfx('coin', .5); s4Later();
}
function s4Later() { clearTimeout(s4Later.t); s4Later.t = setTimeout(() => { if (S4.kind && !$(S4.kind === 'inn' ? 'innModal' : 'shop').classList.contains('hidden')) s4Render(); }, 260); }
function s4Render() {
  const kind = S4.kind, modal = $(kind === 'inn' ? 'innModal' : 'shop'), card = modal.querySelector('.card');
  const list = $(kind === 'inn' ? 'innList' : 'shopList'); if (list) list.style.display = 'none';
  card.classList.add('s4Card');
  let box = card.querySelector('.s4'); if (!box) { box = document.createElement('div'); box.className = 's4'; list.after(box); }
  const cats = s4Cats(kind); if (S4.cat >= cats.length) S4.cat = 0;
  const ids = cats[S4.cat] ? cats[S4.cat][1] : [];
  if (!ids.includes(S4.sel)) { S4.sel = ids[0] || null; S4.qty = 1; }
  // para
  const h2 = card.querySelector('h2'); if (h2) { let mo = h2.querySelector('.money'); if (!mo) { h2.insertAdjacentHTML('beforeend', ' <span class="money">₺ <span></span></span>'); mo = h2.querySelector('.money'); } const sp = mo.querySelector('span') || mo; sp.textContent = fmtTL(W.money).replace(' ₺', ''); }
  const tile = id => { const f = s4Info(kind, id), cant = !f.done && W.money < f.price, have = id === '$bag' ? 0 : invCount(id);
    return `<button class="s4Tile${id === S4.sel ? ' on' : ''}${cant ? ' cant' : ''}${f.done ? ' done' : ''}" data-id="${id}">${f.icon ? `<img src="${f.icon}" alt="">` : `<span class="s4Emo">${f.emo}</span>`}<b>${f.n}</b><span class="s4Pr">${f.done ? '✓' : f.price + ' ₺'}</span>${have ? `<i class="s4Have">${have}</i>` : ''}</button>`; };
  let det = '<div class="s4Empty">' + s4T('Bu bölümde şu an satılık bir şey yok.') + '</div>';
  if (S4.sel) {
    const id = S4.sel, f = s4Info(kind, id), mx = s4Max(kind, id, f); S4.qty = Math.max(1, Math.min(S4.qty, Math.max(1, mx)));
    const tot = f.price * S4.qty, ok = mx >= S4.qty && !f.done, have = id === '$bag' ? null : invCount(id);
    det = `<div class="s4Hero">${f.icon ? `<img src="${f.icon}" alt="">` : `<span class="s4Emo big">${f.emo}</span>`}</div>
      <div class="s4Name">${f.n}</div><div class="s4Desc">${f.d}</div>
      ${f.tags.length ? `<div class="s4Tags">${f.tags.map(([e, v, l]) => `<span><em>${e}</em><b>${v}</b>${l}</span>`).join('')}</div>` : ''}
      ${have !== null ? `<div class="s4Own">${s4T('Çantanda:')} <b>${have}</b></div>` : ''}
      ${f.single ? '' : `<div class="s4Qty"><button data-q="-1">−</button><span><b>${S4.qty}</b> ${s4T('adet')}</span><button data-q="1">+</button><button data-q="5" class="sm">+5</button><button data-q="max" class="sm">${s4T('En çok')}</button></div>`}
      <div class="s4Tot"><span>${s4T('Toplam')}</span><b class="${W.money < tot ? 'no' : ''}">${fmtTL(tot)}</b></div>
      <button class="s4Buy" ${ok ? '' : 'disabled'}>${f.done ? '✓ ' + s4T('Tamam') : !ok && W.money < f.price ? s4T('Yeterli paran yok') : !ok ? s4T('Çantada yer yok') : '🛒 ' + s4T('Satın al')}</button>`;
  }
  box.innerHTML = `<div class="s4Tabs">${cats.map(([t, l], i) => `<button data-c="${i}" class="${i === S4.cat ? 'on' : ''}">${t}<i>${l.length}</i></button>`).join('')}</div>
    <div class="s4Body"><div class="s4Grid">${ids.map(tile).join('')}</div><div class="s4Det">${det}</div></div>`;
  box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { S4.cat = +b.dataset.c; S4.sel = null; sfx('click', .4); s4Render(); });
  box.querySelectorAll('.s4Tile').forEach(b => b.onclick = () => { if (S4.sel !== b.dataset.id) { S4.sel = b.dataset.id; S4.qty = 1; sfx('click', .4); s4Render(); } });
  box.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const f = s4Info(kind, S4.sel), mx = Math.max(1, s4Max(kind, S4.sel, f)), q = b.dataset.q; S4.qty = q === 'max' ? mx : Math.max(1, Math.min(mx, S4.qty + +q)); s4Render(); });
  const bb = box.querySelector('.s4Buy'); if (bb) bb.onclick = () => s4Buy(kind, S4.sel, S4.qty);
  const sel = box.querySelector('.s4Tile.on'); if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
}
function s4Open(kind) {
  if (S4.kind !== kind) { S4.cat = 0; S4.sel = null; S4.qty = 1; } S4.kind = kind;
  s4Render(); $(kind === 'inn' ? 'innModal' : 'shop').classList.remove('hidden');
}
addEventListener('load', () => {
  openInn = () => s4Open('inn');
  openShop = () => s4Open('shop');
  // çanta alınınca dükkân açıksa yenile (garden.js gotBag openShop'u çağırır)
});
