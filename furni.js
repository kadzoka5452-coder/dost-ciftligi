'use strict';
/* =========================================================
   Ev düzenleme: evdeki hazır eşyalar da taşınabilir mobilya,
   Stardew tarzı düzenleme (dokun-seç, dokun-taşı, hayalet önizleme)
   ========================================================= */
const HFURN = {
  fridge: { n: 'Buzdolabı', price: 1200, fw: 1 }, kcounter: { n: 'Mutfak Tezgahı', price: 400, fw: 1 }, sink: { n: 'Lavabo', price: 500, fw: 1 },
  tub: { n: 'Küvet', price: 1500, fw: 2 }, toilet: { n: 'Klozet', price: 600, fw: 1 }, dresser: { n: 'Aynalı Konsol', price: 800, fw: 2 },
  nightstand: { n: 'Komodin', price: 300, fw: 1 }, flamp: { n: 'Abajur Lamba', price: 400, fw: 1, light: 1 }, piano: { n: 'Piyano', price: 3000, fw: 2 },
  washer: { n: 'Çamaşır Makinesi', price: 1400, fw: 1 }, fireplace: { n: 'Şömine', price: 2000, fw: 2, light: 1 }, bookshelf: { n: 'Büyük Kitaplık', price: 700, fw: 2 },
  sofa: { n: 'Mor Kanepe', price: 900, fw: 2, sit: 1 }, plant: { n: 'Büyük Saksı', price: 150, fw: 1 }, firewood: { n: 'Odun Yığını', price: 60, fw: 1 },
  basket: { n: 'Meyve Sepeti', price: 80, fw: 1 }, coatrack: { n: 'Portmanto', price: 200, fw: 1 }, boots: { n: 'Çizmeler', price: 80, fw: 1, walk: 1 },
  catbed: { n: 'Kedi Yatağı', price: 180, fw: 1 }, books: { n: 'Kitap Yığını', price: 90, fw: 1 }, pot: { n: 'Tencere', price: 120, fw: 1 },
  globe: { n: 'Küre', price: 350, fw: 1 }, toybox: { n: 'Oyuncak Sandığı', price: 300, fw: 1 }, easel: { n: 'Resim Sehpası', price: 400, fw: 1 },
  candles: { n: 'Şamdan', price: 150, fw: 1 }, vase: { n: 'Vazo', price: 180, fw: 1 }, trunk: { n: 'Eski Sandık', price: 350, fw: 1 }, cabinet: { n: 'Dolap', price: 600, fw: 2 },
};
for (const [k, f] of Object.entries(HFURN)) FURN['f_x' + k] = { ...f };
function buildFurni() {
  for (const k of Object.keys(HFURN)) {
    const s = PSPR[k]; if (!s) continue; const id = 'f_x' + k; FSPR[id] = s;
    ICON[id] = mk(16, 16, g => { const sc = Math.min(1, 15 / s.width, 15 / s.height); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, s.width, s.height, Math.round(8 - s.width * sc / 2), Math.round(16 - s.height * sc), Math.round(s.width * sc), Math.round(s.height * sc)); }, null);
  }
}
// ev haritasında taşınabilir eşyaları sabit prop yerine "varsayılan mobilya" olarak kaydet
const hProp = (m, k, x, y, o) => { if (HFURN[k]) (m.defFurn || (m.defFurn = [])).push([k, x, y]); else addProp(m, k, x, y, o); };
function findFreeFurn(m, objs, fw) {
  const ok = (x, y) => tget(m, x, y) === TT.F && !mapSolid(m, x, y) && !m.warps[K(x, y)] && !m.acts[K(x, y)] && !(m.arrive && m.arrive[0] === x && m.arrive[1] === y) && !objs[K(x, y)] && !(objs[K(x - 1, y)] && objs[K(x - 1, y)].fw === 2);
  for (let y = 3; y < m.h - 2; y++) for (let x = 1; x < m.w - 2; x++) if (ok(x, y) && (fw !== 2 || ok(x + 1, y))) return K(x, y);
  return null;
}
function seedHouseFurn(mid) {
  const m = MAPS[mid]; if (!m || !m.defFurn) return;
  W.hseed = W.hseed || {}; if (W.hseed[mid]) return; W.hseed[mid] = 1;
  const objs = W.objs[mid] || (W.objs[mid] = {}), bumped = [];
  const take = k => { if (objs[k]) { bumped.push(objs[k]); delete objs[k]; } };
  for (const [k, x, y] of m.defFurn) {
    const id = 'f_x' + k, fw = FURN[id].fw;
    take(K(x, y)); if (objs[K(x - 1, y)] && objs[K(x - 1, y)].fw === 2) take(K(x - 1, y)); if (fw === 2) take(K(x + 1, y));
    objs[K(x, y)] = { k: id, fw, d: 1 };
  }
  for (const o of bumped) { const k = findFreeFurn(m, objs, o.fw); if (k) objs[k] = o; }
  dirty = true;
}
// host: mobilyayı doğrudan yeni yerine taşı
function fmoveAction(m, objs, a, r) {
  if (!m.house) return;
  if (a.rug) {
    const rg = W.rugs[m.id] || {}, src = K(a.x, a.y), o = rg[src]; if (!o) return;
    const cells = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => [a.nx + dx, a.ny + dy]);
    if (!cells.every(([x, y]) => tget(m, x, y) === TT.F && !m.warps[K(x, y)]) || Object.keys(rg).some(k => k !== src && (() => { const [rx, ry] = k.split(',').map(Number); return Math.abs(rx - a.nx) < 2 && Math.abs(ry - a.ny) < 2; })())) { r.msg = 'Halı için 2×2 boş zemin gerekli'; return; }
    delete rg[src]; rg[K(a.nx, a.ny)] = o; r.ok = true; return;
  }
  const src = K(a.x, a.y), o = objs[src]; if (!o || !o.k.startsWith('f_')) return;
  const f = FURN[o.k] || {}; delete objs[src];
  const objAt = (x, y) => objs[K(x, y)] || (objs[K(x - 1, y)] && objs[K(x - 1, y)].fw === 2);
  let ok;
  if (f.wall) ok = a.ny === 1 && tget(m, a.nx, 1) === TT.WALL && a.nx >= 1 && a.nx <= m.w - 2 && !objs[K(a.nx, 1)];
  else {
    const floor = (x, y) => tget(m, x, y) === TT.F && !mapSolid(m, x, y) && !m.warps[K(x, y)] && !m.acts[K(x, y)];
    const cells = o.fw === 2 ? [[a.nx, a.ny], [a.nx + 1, a.ny]] : [[a.nx, a.ny]];
    const plist = [me, ...Object.values(others)].filter(p => p.map === m.id);
    ok = cells.every(([x, y]) => floor(x, y) && !objAt(x, y) && !plist.some(p => Math.floor(p.x) === x && Math.floor(p.y) === y));
  }
  if (!ok) { objs[src] = o; r.msg = f.wall ? 'Tabloyu duvara as' : 'Buraya sığmıyor'; return; }
  objs[K(a.nx, a.ny)] = o; r.ok = true;
}

// ---------------- istemci: düzenleme modu ----------------
const ed = { sel: null };
function editTap(t) {
  const m = MAPS[me.map], id = selId(), it = id && IT[id];
  const fa = furnAt(m, t.x, t.y), rk = !fa && rugAt(m, t.x, t.y);
  if (ed.sel) {
    const s = ed.sel;
    if (fa && fa[0] !== K(s.x, s.y)) { const [x, y] = fa[0].split(',').map(Number); ed.sel = { x, y, k: fa[1].k, fw: fa[1].fw || 1 }; sfx('click'); updateEditBar(); return; }
    if (fa && fa[0] === K(s.x, s.y)) { ed.sel = null; updateEditBar(); return; }
    let nx = t.x, ny = t.y; if (FURN[s.k] && FURN[s.k].wall) ny = 1;
    act({ k: 'fmove', x: s.x, y: s.y, nx, ny, rug: s.rug }); sfx('pickup'); ed.sel = null; updateEditBar(); return;
  }
  if (fa) { const [x, y] = fa[0].split(',').map(Number); ed.sel = { x, y, k: fa[1].k, fw: fa[1].fw || 1 }; sfx('click'); updateEditBar(); return; }
  if (rk) { const [x, y] = rk.split(',').map(Number); ed.sel = { x, y, k: W.rugs[m.id][rk].k, rug: 1, fw: 2 }; sfx('click'); updateEditBar(); return; }
  if (it && it.furn) { act({ k: 'place', item: id, x: t.x, y: FURN[id].wall ? 1 : t.y }); return; }
  toast('🛋️ Taşımak için bir eşyaya dokun, sonra yeni yerine dokun. Çantadan mobilya seçip zemine dokunarak da koyabilirsin.');
}
function updateEditBar() {
  let b = $('editBar'); const show = editMode && running && MAPS[me.map] && MAPS[me.map].house;
  if (!b) {
    b = document.createElement('div'); b.id = 'editBar'; b.className = 'wood hidden';
    b.innerHTML = '<span id="edTxt"></span><button id="edFlip">↻ Çevir</button><button id="edBag">🎒 Çantaya kaldır</button><button id="edCancel">✖ Vazgeç</button>';
    document.body.appendChild(b);
    $('edBag').onclick = () => { const s = ed.sel; if (!s) return; if (!canFit(s.k, 1)) return toast('🎒 Envanterde yer yok'); act({ k: 'unplace', x: s.x, y: s.y }); ed.sel = null; updateEditBar(); };
    $('edCancel').onclick = () => { ed.sel = null; updateEditBar(); };
    $('edFlip').onclick = () => { const s = ed.sel; if (!s || s.rug) return; act({ k: 'fflip', x: s.x, y: s.y }); sfx('click'); };
  }
  if (!show) ed.sel = null;
  b.classList.toggle('hidden', !show);
  $('edTxt').textContent = ed.sel ? `✋ ${IT[ed.sel.k] ? IT[ed.sel.k].n : 'Eşya'} seçildi — yeni yerine dokun` : '🛋️ Taşımak istediğin eşyaya dokun · Çantadan mobilya seçip zemine dokunarak koy';
  $('edBag').classList.toggle('hidden', !ed.sel); $('edFlip').classList.toggle('hidden', !ed.sel || !!ed.sel.rug || !!(FURN[ed.sel.k] && FURN[ed.sel.k].wall)); $('edCancel').classList.toggle('hidden', !ed.sel);
}
function drawEditOverlay(g, m, now) {
  if (!editMode || !m.house) return;
  // ızgara
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = .5;
  for (let y = 2; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) if (tget(m, x, y) === TT.F) g.strokeRect(x * T + .25, y * T + .25, T - .5, T - .5);
  const s = ed.sel, a = .5 + Math.sin(now / 150) * .3;
  if (s) { g.strokeStyle = `rgba(255,220,80,${a})`; g.lineWidth = 1.5; g.strokeRect(s.x * T + 1, s.y * T + 1, (s.fw || 1) * T - 2, (s.rug ? 2 : 1) * T - 2); }
  // hayalet önizleme (fare)
  const h = ctl.hover; const k = s ? s.k : (selId() && IT[selId()] && IT[selId()].furn ? selId() : null);
  if (h && k && Date.now() - ctl.lastMouse < 3000) {
    const F2 = FURN[k] || {}, sp = FSPR[k]; if (!sp) return; const hy = F2.wall ? 1 : h.y;
    const fw = F2.rug ? 2 : (F2.fw || 1);
    const free = F2.wall ? tget(m, h.x, 1) === TT.WALL : [...Array(fw)].every((_, i) => tget(m, h.x + i, hy) === TT.F && !mapSolid(m, h.x + i, hy));
    g.globalAlpha = .55;
    if (F2.rug) g.drawImage(sp, h.x * T, hy * T); else if (F2.wall) g.drawImage(sp, h.x * T + ((T - sp.width) >> 1), hy * T + 2); else g.drawImage(sp, h.x * T + ((fw * T - sp.width) >> 1), hy * T + T - sp.height);
    g.globalAlpha = 1; g.fillStyle = free ? 'rgba(90,220,90,.25)' : 'rgba(230,60,60,.3)'; g.fillRect(h.x * T, hy * T, fw * T, (F2.rug ? 2 : 1) * T);
  }
}
