'use strict';
/* =========================================================
   Ekonomi: Türk Lirası (₺), haftalık enflasyon ve 3 günlük
   banka taksiti (kota). Dede Osman çiftliği ipotek ettirmiş;
   banka her 3 günde bir taksit ister. Kazanç taksiti
   karşılamazsa icra memurları gelir ve hacze el koyar.
   ========================================================= */
const ECON = { k: 1.3, rate: .01 }; // 1 eski birim = 1,3 ₺ (tost ≈ 90 ₺, çay 25 ₺); haftada %1 enflasyon
const econE = () => W ? Math.pow(1 + ECON.rate, Math.floor((W.day - 1) / 7)) : 1;
const TL = v => Math.round((v || 0) * ECON.k * econE());
const fmtTL = n => Math.round(n || 0).toLocaleString('tr-TR') + ' ₺';
// fiyat tablolarını TL ve enflasyona göre güncelle (her gün)
function econApply() {
  if (!W) return; const K = ECON.k, E = econE(), r5 = v => v >= 100 ? Math.round(v / 5) * 5 : Math.round(v);
  for (const it of Object.values(IT)) { if (it._bp === undefined) { it._bp = it.price || 0; it._bs = it.sell || 0; } if (it._bp) it.price = r5(it._bp * K * E); if (it._bs) it.sell = Math.max(1, Math.round(it._bs * K * E)); }
  const tab = o => { if (!o) return; if (o._bp === undefined) o._bp = o.price || 0; if (o._bp) o.price = r5(o._bp * K * E); };
  TIERS.forEach(tab); Object.values(HOUSE_UPG).forEach(tab); Object.values(PLOTS).forEach(tab); Object.values(FURN).forEach(tab);
  if (!BAG_PRICE._b) BAG_PRICE._b = BAG_PRICE.slice(); BAG_PRICE._b.forEach((v, i) => BAG_PRICE[i] = r5(v * K * E));
  // eski kayıt: parayı bir kerelik TL'ye çevir
  if (role === 'host' && W.econ !== 2) {
    // econ 1 = eski 10× ölçek; 2 = gerçekçi ölçek (1,3×)
    const f = W.econ === 1 ? K / 10 : K, sc = v => Math.max(0, Math.round((v || 0) * f)); W.econ = 2;
    W.money = sc(W.money); W.bin = sc(W.bin);
    if (W.quota) { W.quota.target = quotaTarget(W.quota.n); W.quota.earned = sc(W.quota.earned); }
    if (W.market && W.market.shelves) for (const s of W.market.shelves) if (s && s.price) s.price = Math.max(1, sc(s.price));
    dirty = true;
  }
  if (role === 'host' && W.quota && W.quota.cv !== 2) { W.quota.cv = 2; W.quota.target = quotaTarget(W.quota.n); dirty = true; }
  econApply.day = W.day;
}
setInterval(() => { try { if (W && running && role === 'host' && !W.quota && W.day) quotaInit(); if (W && running && econApply.day !== W.day) { const first = !econApply.day; econApply(); if (!first && W.day % 7 === 1) toast(`📈 Enflasyon: fiyatlar bu hafta %${Math.round(ECON.rate * 100)} arttı.`); } quotaHud(); } catch (e) { } }, 400);

// ---------------- banka taksiti (kota) ----------------
const QUOTA_DAYS = 3, qDays = Q => Q.n === 0 && !Q.fails ? 6 : QUOTA_DAYS; // ilk taksit 6 gün, sonrakiler 3 gün
const quotaTarget = n => TL(250 + 120 * n + 8 * n * n); // 10. taksit ≈ 2.900 ₺, 20. ≈ 7.600 ₺ (3 günde)
function quotaInit() { if (!W.quota) { W.quota = { n: 0, start: W.day, target: quotaTarget(0), earned: 0, fails: 0, cv: 2, streak: 0 }; dirty = true; const txt = '🏦 Banka: Dede Osman çiftliği ipotek ettirmiş. İlk taksit için 6 günün var, sonra her 3 günde bir taksit. Vade sabahı taksit kasandan kesilir; para yetmezse icra gelir!'; showChat('npc', '🏦 Yeşiltepe Bankası', txt); broadcast({ t: 'chat', id: 'npc', name: '🏦 Yeşiltepe Bankası', text: txt }); } }
function quotaEarn(v) { if (W && W.quota && v > 0) { W.quota.earned += Math.round(v); dirty = true; } }
// host: yeni günde (gün sayacı arttıktan sonra) kontrol
function quotaCheck() {
  if (role !== 'host' || !W) return; quotaInit(); const Q = W.quota;
  if (W.day < Q.start + qDays(Q)) { const left = Q.start + qDays(Q) - W.day; if (left === 1 && (W.money || 0) < Q.target) { const txt = `⚠️ Banka: Taksit için son gün! Kasanda ${fmtTL(W.money)} var, taksit ${fmtTL(Q.target)}. Yarın sabah ödeme kasandan alınacak; yetmezse icra gelir.`; showChat('npc', '🏦 Yeşiltepe Bankası', txt); broadcast({ t: 'chat', id: 'npc', name: '🏦 Yeşiltepe Bankası', text: txt }); } return; }
  let txt; const cash = W.money || 0;
  W.qres = { day: W.day, res: cash >= Q.target ? 'ok' : 'fail', target: Q.target, earned: cash };
  // taksit kasadaki paradan ödenir
  if (cash >= Q.target) { W.money = cash - Q.target; W.qres.after = W.money; txt = `✅ Banka: ${fmtTL(Q.target)} taksit kasandan tahsil edildi. Kalan: ${fmtTL(W.money)}. Sonraki taksit: ${fmtTL(quotaTarget(Q.n + 1))}.`; W.quota = { n: Q.n + 1, start: W.day, target: quotaTarget(Q.n + 1), earned: 0, fails: Q.fails, cv: 2, streak: 0 }; }
  else { const streak = (Q.streak || 0) + 1, seized = icraSeize(streak); W.qres.seized = seized; txt = `⚖️ İCRA! Kasadaki para taksiti karşılamadı (${fmtTL(cash)} / ${fmtTL(Q.target)}). Memurlar ${seized} haczetti.`; W.quota = { n: Q.n, start: W.day, target: quotaTarget(Q.n), earned: 0, fails: Q.fails + 1, cv: 2, streak }; W.story = W.story || { ch: 0, ev: [] }; W.story.ev.push('icra:' + W.day); }
  showChat('npc', '🏦 Yeşiltepe Bankası', txt); broadcast({ t: 'chat', id: 'npc', name: '🏦 Yeşiltepe Bankası', text: txt }); dirty = true;
}
// haciz: kasadaki paranın yarısı, sandıklardan birkaç eşya; hayvan yalnızca üst üste ikinci icrada
function icraSeize(streak = 1) {
  const out = []; if (W.money > 0) { const take = Math.ceil(W.money / 2); W.money -= take; out.push(fmtTL(take)); }
  let items = 0; for (const objs of Object.values(W.objs || {})) for (const o of Object.values(objs)) if ((o.k === 'p_chest' || o.k === 'f_xfridge') && o.items) o.items.forEach((s, i) => { if (s && items < 6 && Math.random() < .25) { o.items[i] = null; items++; } });
  if (items) out.push(items + ' sandık eşyasını');
  if (streak >= 2) { const farmA = W.animals.filter(a => ANIMALS[a.k] && ANIMALS[a.k].home !== 'pet'); if (farmA.length) { const a = pick(farmA); W.animals.splice(W.animals.indexOf(a), 1); out.push((a.name || IT[a.k].n) + ' adlı hayvanı'); } }
  return out.length ? out.join(', ') : 'hiçbir şey bulamadı ama tutanak tuttu';
}
function quotaHud() { const b = $('quotaBox'); if (b) b.remove(); }
// icra ara sahnesi
const _dynSceneE = dynScene;
dynScene = function (id) {
  if (typeof id === 'string' && id.startsWith('icra:')) { SCENES[id] = [
    { bg: 'icra', lines: [N('', 'Sabah kapı sertçe çalındı. Bahçede siyah bir araba duruyordu.'), N('İcra Memuru', 'Yeşiltepe Bankası adına geldik. Taksit ödenmedi. Kanun gereği haciz işlemi başlatıyoruz.', 'beat'), N('İcra Memuru', 'Kasadaki paranın yarısı, sandıktan birkaç eşya... Bir daha olursa hayvanlarınıza da el koyarız. İmzalayın lütfen.'), N('', 'Memurlar giderken komşular pencerelerden izliyordu. Bir sonraki taksiti kaçırmamalısın.')] }]; return true; }
  return _dynSceneE(id);
};
const _drawSceneE = drawScene;
drawScene = function (g, sc, t, now) {
  if (sc.bg !== 'icra') return _drawSceneE(g, sc, t, now);
  _drawSceneE(g, { bg: 'farm' }, t, now);
  const ch = (look, x, y, dir = 0) => g.drawImage(charSpr(look, dir, 0), Math.round(x), Math.round(y), 32, 48), suit = { hair: '#2a2a30', hs: 'short', shirt: '#22242c', pants: '#22242c', skin: '#e0b090' };
  const cx = Math.min(64, -80 + t * 160); g.fillStyle = '#141418'; g.fillRect(cx, 130, 76, 22); g.fillRect(cx + 14, 118, 44, 14); g.fillStyle = '#4a5a6a'; g.fillRect(cx + 18, 121, 16, 9); g.fillRect(cx + 38, 121, 16, 9); g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(cx + 16, 152, 6, 0, 7); g.arc(cx + 60, 152, 6, 0, 7); g.fill();
  if (t > 1.2) { ch(suit, 236, 104, 1); ch(suit, 266, 106, 1); g.fillStyle = '#f2f2f2'; g.fillRect(238, 132, 8, 10); g.fillStyle = '#c0392b'; g.fillRect(239, 140, 6, 1); }
};

// festival tezgâhı fiyatları da TL
const _festShopE = festShop;
festShop = function (f) { const r = _festShopE(f); return Array.isArray(r) ? r.map(([id, n, p]) => [id, n, TL(p)]) : r; };

// gece ekranı: taksit kartı (satış defterinden önce)
function quotaNightCard(box, d, next) {
  const Q = d.quota; if (!Q) return next();
  const R = d.qres && d.qres.day === d.day ? d.qres : null, left = Math.max(0, Q.start + qDays(Q) - d.day);
  const shown = R ? R.earned : (W.money || 0), target = R ? R.target : Q.target, pct = Math.min(100, Math.round(shown / target * 100));
  box.className = 'card center dayCard quotaCard';
  box.innerHTML = `<h2>🏦 Banka Taksiti</h2><div class="qrow"><span>Kasandaki para</span><b id="qSum">0 ₺</b></div><div class="qrow"><span>Taksit tutarı</span><b>${fmtTL(target)}</b></div>
    <div class="qbar big"><i id="qFill" style="width:0%;background:${R ? (R.res === 'ok' ? '#6ab04c' : '#d0402a') : pct >= 100 ? '#6ab04c' : left <= 1 ? '#e05a3a' : '#e0a83a'}"></i></div>
    ${R ? (R.res === 'ok' ? `<p class="qok">✅ Taksit kasandan ödendi: <b>−${fmtTL(R.target)}</b> · Kalan: <b>${fmtTL(R.after)}</b><br>Sıradaki taksit: <b>${fmtTL(Q.target)}</b> · ${qDays(Q)} gün</p>` : `<p class="warn">⚖️ Taksit ödenmedi! İcra memurları ${R.seized || 'malına'} haczetti.<br>Yeni süre: ${qDays(Q)} gün · ${fmtTL(Q.target)}${(Q.streak || 0) >= 1 ? '<br><b>Bir daha ödenmezse bir hayvanına da el konacak!</b>' : ''}</p>`)
        : `<p class="qleft">${left <= 1 ? '⚠️ <b>Son gün!</b> Yarın sabah taksit kasandan alınacak; para yetmezse icra gelir.' : `⏳ Kalan gün: <b>${left}</b>`}${pct < 100 ? ` · Eksik: <b>${fmtTL(target - shown)}</b>` : ' · ✅ Kasandaki para taksite yetiyor (vade günü kesilecek)'}</p>`}
    <button class="big" id="qNext">Devam ▶</button>`;
  const t0 = performance.now(), run = () => { const q = Math.min(1, (performance.now() - t0) / 1000), el = $('qSum'), f = $('qFill'); if (!el) return; el.textContent = fmtTL(shown * q); f.style.width = (pct * q) + '%'; if (q < 1) requestAnimationFrame(run); };
  requestAnimationFrame(run);
  let done = false; const go = () => { if (done) return; done = true; clearTimeout(quotaNightCard.t); next(); };
  $('qNext').onclick = go; quotaNightCard.t = setTimeout(go, 9000);
}
