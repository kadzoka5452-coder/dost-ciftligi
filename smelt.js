'use strict';
/* =========================================================
   Eritme Fırını ve külçe ekonomisi
   - Fırın penceresi: cevher seç (bakır / demir / altın), kaç
     külçe istediğini seç (en çok 10), süre ve maliyet görünür.
     5 cevher + 1 kömür = 1 külçe. Toplu erite daha verimli.
   - Fırın çalışırken ateş parlar, bacadan duman çıkar, altında
     ilerleme çubuğu görünür.
   - Fırın dışındaki üretimler, demirci yükseltmeleri ve bina
     malzemeleri artık ham cevher yerine külçe ister.
   ========================================================= */
const SMELT = { copper: { bar: 'copper_kulce', mins: 60 }, iron: { bar: 'iron_kulce', mins: 120 }, gold: { bar: 'gold_kulce', mins: 180 } };
const SMELT_ORE = 5, SMELT_MAX = 10;
const smeltTime = (ore, n) => Math.round(SMELT[ore].mins * (1 + (n - 1) * .6)); // toplu eritme: her ek külçe %60 süre
const fmtMins = m => m >= 60 ? `${Math.floor(m / 60)} sa${m % 60 ? ' ' + (m % 60) + ' dk' : ''}` : `${m} dk`;

// ---------------- tarifler: ham cevher yerine külçe ----------------
const _lifeRecipesS = lifeRecipes;
lifeRecipes = function () {
  _lifeRecipesS();
  const swap = { c_torch: { wood: 5, coal: 1 }, c_sprinkler: { stone: 5, copper_kulce: 1, iron_kulce: 1 }, c_sprinkler2: { iron_kulce: 2, gold_kulce: 1 },
    c_jar: { wood: 30, copper_kulce: 1 }, c_keg: { wood: 40, copper_kulce: 1, iron_kulce: 1 }, c_mayo: { wood: 15, stone: 15, copper_kulce: 1 },
    c_cheese: { wood: 30, stone: 30, copper_kulce: 2 }, c_loom: { wood: 50, iron_kulce: 1 }, c_hive: { wood: 40, hay: 10, copper_kulce: 1 } };
  for (const rc of RECIPES) if (swap[rc.id]) rc.need = swap[rc.id];
  // demirci: alet yükseltmeleri külçeyle
  if (TIERS[1]) Object.assign(TIERS[1], { mat: 'copper_kulce', q: 3 }); if (TIERS[2]) Object.assign(TIERS[2], { mat: 'iron_kulce', q: 3 });
  // binalar: bakır cevheri yerine bakır külçe
  for (const p of Object.values(PLOTS)) if (p.need && p.need.copper) { p.need.copper_kulce = Math.max(1, Math.round(p.need.copper / 5)); delete p.need.copper; }
};
// eski fırın tarifini koru (ham bakırla yapılır), açıklamayı güncelle
const _lifeItems2S = lifeItems2;
lifeItems2 = function () {
  _lifeItems2S();
  if (IT.c_furnace) IT.c_furnace.d = 'Cevheri külçeye çevirir: 5 cevher + 1 kömür = 1 külçe. Toplu eritmek daha hızlıdır.';
  if (IT.copper_kulce) IT.copper_kulce.d = 'Eritme fırınında bakır cevherinden döküldü. Makineler ve fıskiyeler için.';
  if (IT.iron_kulce) IT.iron_kulce.d = 'Eritme fırınında demir cevherinden döküldü. Gelişmiş makineler ve alet yükseltmeleri için.';
  if (IT.gold_kulce) IT.gold_kulce.d = 'Eritme fırınında altın cevherinden döküldü. En iyi eşyalar için.';
  MACHINES.p_furnace.hint = 'Cevher ve kömür koyarak külçe dök.';
};

// ---------------- host: fırına yükleme ----------------
const _machineActionS = machineAction;
machineAction = function (m, objs, key, o, a, r, add) {
  if (!o || o.k !== 'p_furnace' || a.k !== 'mload') return _machineActionS(m, objs, key, o, a, r, add);
  if (o.out) { r.msg = 'Fırın zaten çalışıyor'; return; }
  const S = SMELT[a.item]; if (!S || !IT[S.bar]) { r.msg = 'Bu fırına sadece bakır, demir ya da altın cevheri girer'; return; }
  const n = Math.max(1, Math.min(SMELT_MAX, a.n | 0 || 1));
  if ((a.have || 0) < n * SMELT_ORE) { r.msg = `${n * SMELT_ORE} ${IT[a.item].n} gerekli`; return; }
  if ((a.coal || 0) < n) { r.msg = `${n} kömür gerekli`; return; }
  add(a.item, -n * SMELT_ORE); add('coal', -n);
  o.out = S.bar; o.n = n; o.start = absMin(); o.done = absMin() + smeltTime(a.item, n);
  r.msg = `🔥 Fırın yandı: ${n} × ${IT[S.bar].n} · ${fmtMins(smeltTime(a.item, n))}`; r.ok = true;
};
// ---------------- istemci: fırın etkileşimi ----------------
const _machineCtxS = machineCtx;
machineCtx = function (o, f, id) {
  if (o.k !== 'p_furnace') return _machineCtxS(o, f, id);
  const ready = o.out && o.done <= absMin();
  if (ready || o.out) return _machineCtxS(o, f, id);
  return { e: '🔥', fn: () => openSmelt(f, SMELT[id] ? id : null) };
};
const SM = { ore: 'copper', n: 1, f: null };
function openSmelt(f, ore) {
  SM.f = f; if (ore) SM.ore = ore;
  let M = $('smeltModal');
  if (!M) { M = document.createElement('div'); M.id = 'smeltModal'; M.className = 'modal dyn hidden'; M.innerHTML = '<div class="card smelt"><div class="smTop"><h2>🔥 Eritme Fırını</h2><button class="jRe" id="smClose">✕</button></div><div id="smBody"></div></div>'; document.body.appendChild(M); $('smClose').onclick = () => M.classList.add('hidden'); }
  smeltRender(); M.classList.remove('hidden');
}
function smeltRender() {
  const coal = invCount('coal'), maxOf = ore => Math.min(SMELT_MAX, Math.floor(invCount(ore) / SMELT_ORE), coal);
  const mx = maxOf(SM.ore); SM.n = Math.max(1, Math.min(SM.n, Math.max(1, mx)));
  const cards = Object.entries(SMELT).filter(([ore, s]) => IT[ore] && IT[s.bar]).map(([ore, s]) => { const m = maxOf(ore); return `<button class="smOre ${SM.ore === ore ? 'sel' : ''} ${m ? '' : 'no'}" data-ore="${ore}">
      <div class="smFlow"><img src="${ICON_URL[ore]}" alt=""><span>×5</span><b>➜</b><img src="${ICON_URL[s.bar]}" alt=""></div>
      <div class="smName">${IT[s.bar].n}</div><div class="smHave">Cevher: <b>${invCount(ore)}</b> · ${fmtMins(s.mins)}/külçe</div>${m ? `<i>${m}</i>` : ''}</button>`; }).join('');
  const S = SMELT[SM.ore], need = SM.n * SMELT_ORE, ok = mx >= SM.n && mx > 0;
  $('smBody').innerHTML = `<p class="smHint">5 cevher + 1 kömür = 1 külçe. Aynı anda birden fazla külçe dökersen her ek külçe daha kısa sürer.</p>
    <div class="smOres">${cards}</div>
    <div class="smPanel">
      <div class="smCost"><div class="${invCount(SM.ore) >= need ? 'ok' : 'no'}"><img src="${ICON_URL[SM.ore]}" alt=""> ${invCount(SM.ore)} / ${need}</div><div class="${coal >= SM.n ? 'ok' : 'no'}"><img src="${ICON_URL.coal}" alt=""> ${coal} / ${SM.n}</div><div class="smTime">⏱ ${fmtMins(smeltTime(SM.ore, SM.n))}</div></div>
      <div class="crQty"><button data-q="-1">−</button><span><b>${SM.n}</b> külçe</span><button data-q="1">+</button><button data-q="max" class="mx">En çok</button></div>
      <button id="smGo" ${ok ? '' : 'disabled'}>🔥 Ateşle</button>
      ${coal ? '' : '<div class="smWarn">Kömürün yok. Madenin ilk katlarındaki kayalardan çıkar.</div>'}
    </div>`;
  $('smBody').querySelectorAll('[data-ore]').forEach(b => b.onclick = () => { SM.ore = b.dataset.ore; SM.n = 1; sfx('click', .4); smeltRender(); });
  $('smBody').querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const v = b.dataset.q; SM.n = v === 'max' ? Math.max(1, mx) : Math.max(1, Math.min(Math.max(1, mx), SM.n + (+v))); smeltRender(); });
  $('smGo').onclick = () => {
    if (!ok) return; act({ k: 'mload', x: SM.f.x, y: SM.f.y, item: SM.ore, n: SM.n, have: invCount(SM.ore), coal: invCount('coal') });
    sfx('whoosh', .5); $('smeltModal').classList.add('hidden');
  };
}

// ---------------- fırın çizimi: parıltı, duman, ilerleme ----------------
const _drawMachineS = drawMachine;
drawMachine = function (g, o, X, Y, now) {
  _drawMachineS(g, o, X, Y, now);
  if (o.k !== 'p_furnace' || !o.out) return;
  const sp = PSPR.m_furnace, ready = o.done <= absMin(), top = Y + T - (sp ? sp.height : 24);
  if (!ready) {
    // ağız parıltısı
    g.save(); g.globalCompositeOperation = 'lighter'; const fl = .35 + Math.sin(now / 90) * .08 + Math.random() * .05;
    const gr = g.createRadialGradient(X + 8, Y + T - 7, 0, X + 8, Y + T - 7, 12); gr.addColorStop(0, `rgba(255,150,50,${fl})`); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(X - 4, Y + T - 19, 24, 24); g.restore();
    // duman
    for (let i = 0; i < 4; i++) { const t = ((now / 1400) + i / 4) % 1; g.fillStyle = `rgba(120,120,128,${.55 * (1 - t)})`; g.beginPath(); g.arc(X + 8 + Math.sin(t * 5 + i) * 2 + t * 3, top + 2 - t * 14, 1.2 + t * 2.4, 0, 7); g.fill(); }
    // kıvılcım
    if (Math.random() < .25) particles.push({ x: X + 6 + Math.random() * 4, y: Y + T - 8, vx: (Math.random() - .5) * 14, vy: -18 - Math.random() * 12, l: .45, c: Math.random() < .5 ? '#ffd23a' : '#ff8a2a', s: 1 });
    // ilerleme çubuğu
    const tot = Math.max(1, o.done - (o.start ?? o.done - 120)), q = Math.min(1, Math.max(0, 1 - (o.done - absMin()) / tot));
    g.fillStyle = '#000a'; g.fillRect(X + 1, Y + T + 1, 14, 3); g.fillStyle = '#ff9a3a'; g.fillRect(X + 2, Y + T + 2, 12 * q, 1);
  }
};

// ---------------- külçe simgeleri ----------------
function barIcons() {
  const ingot = (b, l, d, s) => { const c = mk(32, 32, g => {
    sP(g, [5, 22, 9, 13, 27, 13, 29, 22], d); sP(g, [9, 13, 27, 13, 24, 9, 12, 9], l); sP(g, [5, 22, 29, 22, 27, 25, 7, 25], shade(d, -25));
    sP(g, [9, 13, 27, 13, 29, 22, 5, 22], b); sP(g, [9, 13, 12, 9, 24, 9, 27, 13], l); sR(g, 11, 15, 12, 1.2, s); sR(g, 10, 18, 3, 1, s);
    sR(g, 14, 10, 8, .8, '#ffffffaa'); sE(g, 17, 18, 2.4, 1.6, shade(b, -30));
  }); if (typeof polishSprite === 'function') polishSprite(c); c._hi = 1; return c; };
  if (IT.copper_kulce) ICON.copper_kulce = ingot('#d9823a', '#f6b070', '#9a4a1a', '#ffd0a0');
  if (IT.iron_kulce) ICON.iron_kulce = ingot('#a8b4bf', '#dfe6ec', '#5f6a74', '#ffffff');
  if (IT.gold_kulce) ICON.gold_kulce = ingot('#f0c030', '#fff08a', '#a07810', '#fffbe0');
}
const _hiIconsS = hiIcons;
hiIcons = function () { _hiIconsS(); try { barIcons(); } catch (e) { console.error(e); } };
