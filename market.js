'use strict';
/* =========================================================
   Köy meydanında senin tezgâhın
   - Ürünlerini raflara koy, fiyatını sen belirle (piyasa
     değeri yanında görünür), etiket rafın üstünde yazar.
   - Tezgâhın adını değiştir, genişletip yeni raflar aç.
   - Gündüz köylüler gelip alışveriş yapar; ucuzsa çabuk,
     pahalıysa zor satılır. Yakındaysan pazarlık ederler.
   ========================================================= */
const MKT_STALL = [38, 19];
const MKT_SLOTS = [[37, 21], [38, 21], [39, 21], [40, 21], [37, 23], [38, 23], [39, 23], [40, 23]];
const MKT_LV = [0, 2, 4, 6, 8]; // seviyeye göre raf sayısı
const mktUpCost = lv => TL(1500 * lv * lv);
function mkt() { return W && W.market; }
// host: tezgâhı ve rafları dünyaya yerleştir
function mktEnsure() {
  if (role !== 'host' || !W) return;
  if (!W.market) W.market = { name: 'Çiftçinin Tezgâhı', lv: 1, shelves: [], log: [] };
  const M = W.market, objs = W.objs.town || (W.objs.town = {}), n = MKT_LV[M.lv];
  while (M.shelves.length < n) M.shelves.push(null);
  objs[K(...MKT_STALL)] = { k: 'mstall' };
  MKT_SLOTS.forEach(([x, y], i) => { const key = K(x, y); if (i < n) { if (!objs[key] || objs[key].k !== 'mshelf') objs[key] = { k: 'mshelf', i }; } else if (objs[key] && objs[key].k === 'mshelf') delete objs[key]; });
}
const mktDemand = r => r <= .8 ? 1.7 : r <= 1 ? 1.2 : r <= 1.15 ? .8 : r <= 1.35 ? .45 : r <= 1.7 ? .18 : r <= 2.2 ? .05 : .01;
const mktMood = r => r <= .8 ? ['Çok ucuz! (hemen satılır)', '#2a8a2a'] : r <= 1.05 ? ['Piyasa fiyatı', '#5a7a10'] : r <= 1.35 ? ['Biraz pahalı', '#b07010'] : r <= 1.8 ? ['Pahalı (zor satılır)', '#c04010'] : ['Çok pahalı! (satılmaz)', '#b01818'];
// host eylemleri
function mktAction(pid, a, r) {
  mktEnsure(); const M = W.market, s = M.shelves[a.slot];
  if (a.op === 'rename') { M.name = String(a.name || '').trim().slice(0, 22) || M.name; r.msg = `🪧 Tezgâhın yeni adı: ${M.name}`; }
  else if (a.op === 'upgrade') { if (M.lv >= MKT_LV.length - 1) { r.msg = 'Tezgâh zaten en büyük hâlinde'; } else { const c = mktUpCost(M.lv); if (W.money < c) r.msg = 'Yeterli paran yok! 💸'; else { W.money -= c; M.lv++; mktEnsure(); r.msg = `🔨 Tezgâh genişledi! Artık ${MKT_LV[M.lv]} rafın var.`; } } }
  else if (a.op === 'put') { if (a.slot >= M.shelves.length || !IT[a.item] || !(a.n > 0)) return; if (s && s.item !== a.item) { r.msg = 'Bu rafta başka ürün var'; return; } r.give[a.item] = (r.give[a.item] || 0) - a.n; M.shelves[a.slot] = { item: a.item, n: (s ? s.n : 0) + a.n, price: Math.max(1, a.price | 0 || (IT[a.item].sell || 1)) }; }
  else if (a.op === 'price') { if (s) s.price = Math.max(1, a.price | 0); }
  else if (a.op === 'take') { if (s) { r.give[s.item] = (r.give[s.item] || 0) + s.n; M.shelves[a.slot] = null; } }
  r.ok = true; dirty = true;
}
// host: müşteriler (09:00-18:00 arası her 20 dakikada)
function mktTick() {
  if (role !== 'host' || !W || !W.market) return; const slot = Math.floor(W.time / 20); if (slot === mktTick.s) return; mktTick.s = slot;
  if (W.time < 540 || W.time >= 1080 || badWeather()) return;
  const M = W.market, wd = WEEKDAY(), mul = wd === 5 ? 1.8 : wd === 6 ? 1.3 : 1;
  const town = Object.keys(NPCS).filter(id => W.npcs[id] && W.npcs[id].map === 'town' && !npcAsleep(id)), anyN = Object.keys(NPCS);
  M.shelves.forEach((s, i) => {
    if (!s || !s.n) return; const mv = IT[s.item].sell || 1, ratio = s.price / mv;
    if (Math.random() > .16 * mktDemand(ratio) * mul) return;
    const buyer = town.length ? pick(town) : pick(anyN), qty = Math.min(s.n, Math.random() < .25 ? ri(2, 3) : 1);
    // pazarlık: yakında oyuncu varsa ona sor
    const near = [me, ...Object.values(others)].find(p => p.map === 'town' && Math.hypot(p.x - (MKT_STALL[0] + .5), p.y - (MKT_STALL[1] + 2)) < 7 && !p.faint);
    if (near && Math.random() < .4 && !W._hag) {
      const offer = Math.max(1, Math.round(s.price * (.72 + Math.random() * .2))), maxP = Math.round(mv * (1 + Math.random() * .35));
      W._hag = { id: W.nid++, slot: i, item: s.item, qty, offer, price: s.price, maxP, buyer, to: near === me ? 'host' : near.id, t: Date.now() };
      const msg = { k: 'haggle', h: W._hag }; if (near === me) onIx({ ...msg, from: 'host', fname: NPCS[buyer].n }); else ixSend(near.id, msg);
      return;
    }
    mktSell(i, buyer, qty, s.price);
  });
  if (W._hag && Date.now() - W._hag.t > 20000) W._hag = null;
}
function mktSell(i, buyer, qty, unit) {
  const M = W.market, s = M.shelves[i]; if (!s || s.n < qty) return;
  s.n -= qty; const rev = unit * qty, it = IT[s.item]; if (!s.n) M.shelves[i] = null;
  W.money += rev; if (typeof quotaEarn === 'function') quotaEarn(rev);
  M.log.unshift({ who: buyer, item: it.n, id: s.item, qty, rev, day: W.day }); M.log.length = Math.min(M.log.length, 12);
  const sn = W.npcs[buyer]; if (sn) sn.say = { text: pick(['Şunu alayım!', 'Taze görünüyor!', 'Bunu çok severim.', 'Al bakalım parasını.', 'Tam aradığım!']), until: Date.now() + 2500 };
  const txt = `🛍️ ${NPCS[buyer].n}, ${M.name}'ndan ${qty} ${it.n} aldı (+${fmtTL(rev)})`; showChat('npc', '🏪 Tezgâh', txt); broadcast({ t: 'chat', id: 'npc', name: '🏪 Tezgâh', text: txt }); dirty = true;
}
// pazarlık mesajları
const _onIxM = onIx;
onIx = function (m) {
  if (m.k === 'haggle') { mktHagglePrompt(m.h); return; }
  if (m.k === 'haggleR' && role === 'host') { const h = W._hag; if (!h || h.id !== m.id) return; W._hag = null;
    if (m.ans === 'yes') mktSell(h.slot, h.buyer, h.qty, h.offer);
    else if (m.ans === 'mid') { const mid = Math.round((h.offer + h.price) / 2), ok = mid <= h.maxP || Math.random() < .35; if (ok) mktSell(h.slot, h.buyer, h.qty, mid); else { const t = `🙅 ${NPCS[h.buyer].n}: "O fiyata olmaz, kusura bakma."`; showChat('npc', '🏪 Tezgâh', t); broadcast({ t: 'chat', id: 'npc', name: '🏪 Tezgâh', text: t }); } }
    return; }
  return _onIxM(m);
};
function mktHagglePrompt(h) {
  let M = $('haggleBox'); if (!M) { M = document.createElement('div'); M.id = 'haggleBox'; M.className = 'wood'; document.body.appendChild(M); }
  const it = IT[h.item], mv = it.sell || 1, mid = Math.round((h.offer + h.price) / 2);
  M.innerHTML = `<div class="hg"><img src="${portraitURL(h.buyer)}"><div><b>${NPCS[h.buyer].n}</b> pazarlık ediyor:<br><img class="inl" src="${ICON_URL[h.item]}"> ${h.qty} ${it.n} için <b>${fmtTL(h.price)}</b> yerine <b>${fmtTL(h.offer)}</b> veriyor.<br><small>Piyasa değeri: ${fmtTL(mv)}</small></div></div>
    <div class="hgb"><button data-a="yes">✅ ${fmtTL(h.offer)} kabul</button><button data-a="mid">🤝 ${fmtTL(mid)} olsun</button><button data-a="no">❌ Olmaz</button></div>`;
  M.classList.remove('hidden'); sfx('click');
  const done = ans => { M.classList.add('hidden'); clearTimeout(mktHagglePrompt.t); const msg = { k: 'haggleR', id: h.id, ans }; if (role === 'host') onIx({ ...msg, from: 'host' }); else ixSend('host', msg); };
  M.querySelectorAll('button').forEach(b => b.onclick = () => done(b.dataset.a));
  clearTimeout(mktHagglePrompt.t); mktHagglePrompt.t = setTimeout(() => done('no'), 15000);
}
// ---------------- tezgâh yönetim penceresi ----------------
function openMarket() {
  if (!mkt()) { if (role === 'host') mktEnsure(); else return toast('Tezgâh henüz kurulmadı'); }
  let D = $('marketModal'); if (!D) { D = document.createElement('div'); D.id = 'marketModal'; D.className = 'modal dyn hidden'; D.innerHTML = '<div class="card wide"><h2>🏪 <span id="mkName"></span></h2><div id="mkBody"></div><button class="big" id="mkClose">Kapat</button></div>'; document.body.appendChild(D); $('mkClose').onclick = () => D.classList.add('hidden'); }
  D.classList.remove('hidden'); mktRender();
}
function mktRender(pickSlot) {
  const M = mkt(), B = $('mkBody'); if (!M || !B) return; $('mkName').textContent = M.name;
  let h = `<div class="mkTop"><input id="mkNameIn" maxlength="22" value="${M.name.replace(/"/g, '')}"><button id="mkRen">✏️ Adı kaydet</button>`;
  h += M.lv < MKT_LV.length - 1 ? `<button id="mkUp">🔨 Genişlet (+2 raf) · ${fmtTL(mktUpCost(M.lv))}</button>` : '<span class="dim">En büyük tezgâh ✓</span>';
  h += `</div><p class="hint">Fiyatı sen belirlersin. Ucuz ürün çabuk, pahalı ürün zor satılır. Köylüler 09:00–18:00 arası gelir; Cumartesi pazar yeri kalabalıktır. Tezgâhın yakınındaysan pazarlık ederler.</p><div class="mkShelves">`;
  M.shelves.forEach((s, i) => {
    if (!s) { h += `<div class="mkS empty"><div class="mkI">📦</div><div class="mkInfo"><b>${i + 1}. raf boş</b></div><button data-put="${i}">+ Ürün koy</button></div>`; return; }
    const it = IT[s.item], mv = it.sell || 1, [mood, col] = mktMood(s.price / mv);
    h += `<div class="mkS"><img class="mkI" src="${ICON_URL[s.item]}"><div class="mkInfo"><b>${it.n} ×${s.n}</b><div class="mkP">Fiyat: <input type="number" min="1" data-pr="${i}" value="${s.price}"> ₺ <span style="color:${col}">● ${mood}</span></div><small>Piyasa değeri: <b>${fmtTL(mv)}</b> · Etikette: ${fmtTL(s.price)}</small></div><div class="mkBtns"><button data-save="${i}">💾</button><button data-add="${i}">+</button><button data-take="${i}">↩️</button></div></div>`;
  });
  h += '</div>';
  if (pickSlot !== undefined) {
    const seen = new Set(), items = inv.filter(s => s && IT[s.id].sell && !IT[s.id].tool && !seen.has(s.id) && seen.add(s.id) && (!M.shelves[pickSlot] || M.shelves[pickSlot].item === s.id));
    h += `<div class="mkPick"><b>${pickSlot + 1}. rafa ne koyalım?</b><div class="mkPickL">${items.map(s => `<button data-pick="${s.id}"><img src="${ICON_URL[s.id]}"><span>${IT[s.id].n}<br>×${invCount(s.id)} · ${fmtTL(IT[s.id].sell)}</span></button>`).join('') || '<span class="dim">Çantanda satılabilir ürün yok.</span>'}</div></div>`;
  }
  if (M.log.length) h += `<div class="mkLog"><b>🧾 Son satışlar</b>${M.log.slice(0, 6).map(l => `<div>${NPCS[l.who] ? NPCS[l.who].n : '?'} · ${l.qty} ${l.item} · <b>+${fmtTL(l.rev)}</b> <span class="dim">(${l.day}. gün)</span></div>`).join('')}</div>`;
  B.innerHTML = h; B._pick = pickSlot;
  const send = a => { act({ k: 'mkt', ...a }); setTimeout(() => mktRender(), 350); };
  $('mkRen').onclick = () => send({ op: 'rename', name: $('mkNameIn').value });
  if ($('mkUp')) $('mkUp').onclick = () => send({ op: 'upgrade' });
  B.querySelectorAll('[data-put]').forEach(b => b.onclick = () => mktRender(+b.dataset.put));
  B.querySelectorAll('[data-add]').forEach(b => b.onclick = () => mktRender(+b.dataset.add));
  B.querySelectorAll('[data-take]').forEach(b => b.onclick = () => { const s = M.shelves[+b.dataset.take]; if (s && !canFit(s.item, s.n)) return toast('🎒 Envanterde yer yok'); send({ op: 'take', slot: +b.dataset.take }); });
  B.querySelectorAll('[data-save]').forEach(b => b.onclick = () => { const i = +b.dataset.save, v = +B.querySelector(`[data-pr="${i}"]`).value; send({ op: 'price', slot: i, price: v }); toast(`🏷️ Etiket güncellendi: ${fmtTL(v)}`); });
  B.querySelectorAll('[data-pr]').forEach(inp => inp.oninput = () => { const i = +inp.dataset.pr, s = M.shelves[i]; if (!s) return; const [mood, col] = mktMood((+inp.value || 0) / (IT[s.item].sell || 1)), sp = inp.nextElementSibling; sp.textContent = '● ' + mood; sp.style.color = col; });
  B.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
    const id = b.dataset.pick, have = invCount(id), cur = M.shelves[pickSlot], n = Math.max(1, Math.min(have, +prompt(`Kaç tane ${IT[id].n} koyalım? (sende ${have})`, have) || 0));
    if (!n || n > have) return; const price = cur ? cur.price : Math.max(1, +prompt(`Fiyat (piyasa değeri ${fmtTL(IT[id].sell)}):`, IT[id].sell) || IT[id].sell);
    send({ op: 'put', slot: pickSlot, item: id, n, price });
  });
}
// ---------------- çizim ----------------
function drawMarketObj(g, o, X, Y, now) {
  const M = mkt();
  if (o.k === 'mstall') {
    g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X + 8, Y + 15, 9, 2.5, 0, 0, 7); g.fill();
    g.fillStyle = '#6e4220'; g.fillRect(X + 1, Y - 10, 2, 24); g.fillRect(X + 13, Y - 10, 2, 24);
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f6f0e2' : '#d0303a'; g.fillRect(X - 2 + i * 3.4, Y - 13, 3.4, 5); } g.fillStyle = '#a8202a'; g.fillRect(X - 2, Y - 8, 20, 1);
    g.fillStyle = '#9b6534'; g.fillRect(X, Y + 5, 16, 9); g.fillStyle = '#c8905a'; g.fillRect(X, Y + 5, 16, 2); g.fillStyle = '#7a4a24'; g.fillRect(X, Y + 13, 16, 1);
    g.fillStyle = '#e8c86a'; g.fillRect(X + 4, Y + 1, 3, 4); g.fillStyle = '#d0503a'; g.fillRect(X + 9, Y + 2, 3, 3);
    if (M) { g.font = '6px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = Math.min(70, g.measureText(M.name).width + 6); g.fillStyle = '#5a3a1a'; g.fillRect(X + 8 - w / 2, Y - 22, w, 8); g.fillStyle = '#f2dcb0'; g.fillRect(X + 8 - w / 2 + 1, Y - 21, w - 2, 6); g.fillStyle = '#3b1d08'; g.fillText(M.name.slice(0, 16), X + 8, Y - 18); }
    return;
  }
  const s = M && M.shelves[o.i];
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X + 8, Y + 14, 7, 2, 0, 0, 7); g.fill();
  g.fillStyle = '#6e4220'; g.fillRect(X + 2, Y + 7, 2, 7); g.fillRect(X + 12, Y + 7, 2, 7); g.fillStyle = '#a8703c'; g.fillRect(X, Y + 4, 16, 4); g.fillStyle = '#c8905a'; g.fillRect(X, Y + 4, 16, 1);
  if (s) {
    g.drawImage(ICON[s.item], X + 2, Y - 8, 12, 12);
    if (s.n > 1) { g.font = '5px ' + PFONT; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000'; g.fillText('×' + s.n, X + 16, Y + 3); g.fillStyle = '#fff'; g.fillText('×' + s.n, X + 15.5, Y + 2.5); }
    const tag = s.price >= 10000 ? Math.round(s.price / 1000) + 'B₺' : s.price + '₺'; g.font = '5px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(tag).width + 4;
    g.fillStyle = '#5a3a1a'; g.fillRect(X + 8 - w / 2, Y + 8.5, w, 6); g.fillStyle = '#fff8e0'; g.fillRect(X + 8 - w / 2 + .5, Y + 9, w - 1, 5); g.fillStyle = '#b02020'; g.fillText(tag, X + 8, Y + 11.6);
  }
}
setInterval(() => { try { if (W && running) { if (role === 'host') { if (!W.market || !(W.objs.town && W.objs.town[K(...MKT_STALL)])) mktEnsure(); mktTick(); } if ($('marketModal') && !$('marketModal').classList.contains('hidden') && $('mkBody')._pick === undefined && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('#mkBody')) && Math.random() < .1) mktRender(); } } catch (e) { } }, 400);
