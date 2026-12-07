'use strict';
/* =========================================================
   Bina görünümleri: "Fantasy Medieval Village Buildings" paketi (craftpix.net)
   Her bina resmi açılışta yüklenir, kenar boşlukları kırpılır, binanın
   ayak izine göre küçültülür ve kapı, oyundaki kapı karesiyle hizalanır.
   Resim yüklenemezse oyunun kendi çizdiği bina kalır.
   ========================================================= */
// resim, kapının kırpılmış genişlikteki yeri (0–1), çatı rengi (isteğe bağlı), tabela
const VILLAGE_ART = {
  // [resim, [kapının sol ve sağ kenarı (gölgesiz genişliğe oranla)], çatı rengi, tabela]
  farmhouse: ['wood_house_2', [.22, .48]], farmhouse1: ['wood_house_3', [.36, .52]], farmhouse2: ['wood_house_4', [.42, .53]],
  townhall: ['brick_house_4', [.42, .53]], inn: ['brick_house_3', [.34, .55], null, 'HAN'], shop: ['brick_ware_3', [.32, .58], null, 'DÜKKAN'],
  workshop: ['wood_ware_4', [.32, .55], null, 'ATÖLYE'], barn: ['wood_ware_3', [.33, .62]], coop: ['wood_ware_2', [.37, .57]],
  cabin: ['wood_ware_1', [.22, .58]], fcabin: ['brick_ware_1', [.20, .58]],
  house_blue: ['brick_house_2', [.24, .49], [62, 104, 190]], house_purple: ['brick_house_1', [.22, .50], [124, 72, 176]], house_green: ['wood_house_1', [.20, .50], [64, 140, 84]],
  hut_bahattin: ['brick_ware_2', [.29, .58]], house_kordi: ['brick_house_1', [.22, .50], [46, 46, 62]], house_kaan: ['brick_house_2', [.24, .49], [214, 128, 40]], house_burak: ['wood_house_1', [.20, .50], [222, 98, 150]],
};
const VILLAGE_IMG = {};
// kapısı iki kare genişliğinde olan binalar: giriş iki kare, resim kapısı iki karenin ortasına
const WIDE_DOOR = new Set(['shop', 'workshop', 'cabin', 'fcabin']);
function villageLoad(name) {
  if (VILLAGE_IMG[name]) return VILLAGE_IMG[name];
  return VILLAGE_IMG[name] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'assets/village/' + name + '.png'; });
}
// saydam kenarları kırp
function villageTrim(img) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0, sx0 = c.width, sx1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const a = d[(y * c.width + x) * 4 + 3]; if (a > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (a > 200) { if (x < sx0) sx0 = x; if (x > sx1) sx1 = x; } }
  // sx0..sx1: gölge hariç binanın kendisi (kapı oranları buna göre ölçüldü)
  return { c, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, sx0, sw: sx1 - sx0 + 1 };
}
// kırmızı / kahverengi çatıyı istenen renge boya (mavi, mor, yeşil evler adlarını korusun)
function villageRoofTint(c, rgb) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), a = im.data, roofEnd = c.height * .78;
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] < 10 || (i / 4 / c.width) > roofEnd) continue;
    const r = a[i], gg = a[i + 1], b = a[i + 2];
    if (r > gg + 40 && r > b + 40 && Math.abs(gg - b) < 45) {
      const l = (r * .5 + gg * .3 + b * .2) / 150;
      a[i] = Math.min(255, rgb[0] * l); a[i + 1] = Math.min(255, rgb[1] * l); a[i + 2] = Math.min(255, rgb[2] * l);
    }
  }
  g.putImageData(im, 0, 0);
}
// küçültme: yarıya yarıya inerek (yumuşak ve net), sonunda hedef boyuta
function villageScale(src, sx, sy, sw, sh, tw, th) {
  let cur = document.createElement('canvas'); cur.width = sw; cur.height = sh; cur.getContext('2d').drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh);
  while (cur.width / 2 > tw * 1.4) { const n = document.createElement('canvas'); n.width = Math.round(cur.width / 2); n.height = Math.round(cur.height / 2); const g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, n.width, n.height); cur = n; }
  const out = document.createElement('canvas'); out.width = tw; out.height = th; const g = out.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, tw, th); return out;
}
function villageSprite(key, img) {
  const o = BLD[key], [, dr, tint, sign] = VILLAGE_ART[key]; if (!o) return null; const fd = (dr[0] + dr[1]) / 2;
  const t = villageTrim(img), PAD = 34;
  const tw = o.w * 16 + 8, th = Math.round(t.h * tw / t.w);
  const art = villageScale(t.c, t.x0, t.y0, t.w, t.h, tw, th);
  if (tint) villageRoofTint(art, tint);
  const cw = o.w * 16 + 10 + PAD * 2, ch = th + 2, c = cnv(cw, ch), g = c.getContext('2d');
  // kapının resimdeki yeri: gölgesiz genişliğe göre oran → küçültülmüş resimdeki piksel
  const doorArt = (t.sx0 + fd * t.sw - t.x0) * tw / t.w;
  // kapı ~1,4 kareden genişse çift kapı say: iki karenin ortasına hizala, giriş tam iki kare olsun
  const doorW = (dr[1] - dr[0]) * t.sw * tw / t.w, wide = WIDE_DOOR.has(key) || doorW > 22;
  const doorPx = PAD + 5 + o.door * 16 + (wide ? 16 : 8), ix = Math.round(doorPx - doorArt);
  g.drawImage(art, ix, ch - th);
  // çizilen kapının kapladığı kareler: hepsi giriş olur
  const ax = f => ix + (t.sx0 + f * t.sw - t.x0) * tw / t.w, dl = ax(dr[0]), drr = ax(dr[1]), cols = [];
  for (let col = -1; col <= o.w; col++) { const a = PAD + 5 + col * 16, b = a + 16; if (Math.min(b, drr) - Math.max(a, dl) >= 6) cols.push(col); }
  if (!cols.includes(o.door)) cols.push(o.door);
  BLD_DOORS[key] = cols;
  if (sign && typeof signSpr === 'function') { const s = signSpr(sign); g.imageSmoothingEnabled = false; g.drawImage(s, Math.round(doorPx - s.width / 2), Math.round(ch - th * .34 - s.height)); }
  villageSpots(key, c, t, ix, ch - th, tw / t.w);
  return c;
}
async function villageApply() {
  const jobs = Object.keys(VILLAGE_ART).map(async key => {
    try { const img = await villageLoad(VILLAGE_ART[key][0]); const s = villageSprite(key, img); if (s) { PSPR['bld_' + key] = s; BLD_MASK[key] = villageMask(key, s); } } catch (e) { /* resim yoksa eski bina kalır */ }
  });
  await Promise.all(jobs);
  try { villageSolids(); } catch (e) { }
  // ışık ve duman yerleri yeni resimlere göre yeniden hesaplansın
  if (typeof prepMap === 'function' && typeof MAPS !== 'undefined') for (const m of Object.values(MAPS)) if (m.props && m.props.some(p => p.k === 'bld')) { try { prepMap(m); } catch (e) { } }
}
// oyun binaları sonradan yeniden üretirse (yazı tipi yüklenince vb.) yeni görünümü tekrar uygula
if (typeof buildProps === 'function') { const _bp = buildProps; buildProps = function () { _bp.apply(this, arguments); if (typeof PSPR !== 'undefined') villageApply(); }; }
addEventListener('load', () => { if (typeof PSPR !== 'undefined' && typeof BLD !== 'undefined') villageApply(); });

// ---------------- pencereler ve bacalar ----------------
// Resimlerdeki pencere camları [x, y, gen, yük] ve baca ağızlarının ortası [x, y]
// (orijinal resim pikseli). Gece ışığı pencerelerden yayılır, duman gerçek bacadan çıkar.
const ART_SPOTS = {
  brick_house_1: { win: [[206, 311, 19, 16]] },
  brick_house_2: { win: [[216, 351, 19, 16]], chim: [[96, 63]] },
  brick_house_3: { win: [[136, 470, 18, 19], [286, 470, 18, 19], [207, 334, 26, 34]], chim: [[131, 86]] },
  brick_house_4: { win: [[122, 290, 19, 13], [499, 290, 19, 13], [128, 407, 18, 19], [494, 409, 18, 20], [236, 530, 18, 19], [386, 530, 18, 19], [307, 394, 26, 34]], chim: [[524, 60], [230, 200]] },
  brick_ware_1: {},
  brick_ware_2: { chim: [[112, 99]] },
  brick_ware_3: { chim: [[91, 156]] },
  wood_house_1: { win: [[196, 298, 26, 30]] },
  wood_house_2: { win: [[197, 322, 21, 25]], chim: [[86, 67]] },
  wood_house_3: { win: [[136, 465, 23, 22], [280, 464, 22, 25], [201, 314, 38, 32]], chim: [[131, 86]] },
  wood_house_4: { win: [[122, 290, 22, 13], [496, 292, 22, 13], [125, 407, 21, 17], [492, 406, 21, 24], [236, 525, 23, 22], [380, 524, 22, 25], [301, 374, 38, 32]], chim: [[524, 60], [230, 200]] },
  wood_ware_1: {},
  wood_ware_2: { chim: [[112, 99]] },
  wood_ware_3: { chim: [[90, 165]] },
  wood_ware_4: { win: [[304, 323, 32, 31]], chim: [[153, 193]] },
};
// ahır ve kümes tüttürmez
const NO_SMOKE = new Set(['barn', 'coop']);
// resim koordinatından bina çizimine: pencere ışıkları, gece yanan cam katmanı, baca noktaları
function villageSpots(key, c, t, ix, top, sc) {
  const S = ART_SPOTS[VILLAGE_ART[key][0]] || {}, P = (x, y) => [ix + (x - t.x0) * sc, top + (y - t.y0) * sc];
  c.lights = []; c.chimneys = NO_SMOKE.has(key) ? [] : (S.chim || []).map(([x, y]) => P(x, y));
  if (!S.win || !S.win.length) { c.night = null; return; }
  const n = cnv(c.width, c.height), ng = n.getContext('2d'), src = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, out = ng.createImageData(c.width, c.height), o = out.data;
  for (const [x, y, w, h] of S.win) {
    const [ax, ay] = P(x, y), [bx, by] = P(x + w, y + h);
    c.lights.push([(ax + bx) / 2, (ay + by) / 2 + 1, Math.max(20, Math.min(30, (bx - ax) * 3.2))]);
    for (let yy = Math.floor(ay) - 1; yy <= Math.ceil(by); yy++) for (let xx = Math.floor(ax) - 1; xx <= Math.ceil(bx); xx++) {
      if (xx < 0 || yy < 0 || xx >= c.width || yy >= c.height) continue;
      const i = (yy * c.width + xx) * 4, r = src[i], gg = src[i + 1], b = src[i + 2], l = r * .3 + gg * .55 + b * .15;
      if (src[i + 3] < 160 || l < 42 || r - gg > 33) continue; // kenar çizgisi ve ahşap çerçeve kalsın
      const k = Math.min(1, Math.max(0, (l - 42) / 150)), edge = (yy - ay) / Math.max(1, by - ay);
      o[i] = 255; o[i + 1] = Math.round(176 + 66 * k - 20 * edge); o[i + 2] = Math.round(70 + 110 * k - 30 * edge); o[i + 3] = 255;
    }
  }
  ng.putImageData(out, 0, 0); c.night = n;
}
// gece pencereler ne kadar yanık: 18:10'da başlar, 20:40'ta tam
const winGlow = m => (!m || m.indoor || typeof W === 'undefined' || !W) ? 0 : Math.max(0, Math.min(1, (W.time - 1090) / 150));

// ---------------- çarpışma (hitbox) ve kapılar ----------------
// Yeni resimler eski dikdörtgenden farklı: çarpışma resmin gerçek şekline göre
// hesaplanır. Binanın derinliği (h satır) içinde, resmin dolu olduğu kareler katı;
// yandaki sundurma / sandıklar da katı, resmin olmadığı köşeler yürünebilir.
// Kapı karesi her zaman açık, kapının önü boş bırakılır.
const BLD_MASK = {}, BLD_DOORS = {};
function villageMask(key, spr) {
  const o = BLD[key], g = spr.getContext('2d'), W2 = spr.width, H2 = spr.height, d = g.getImageData(0, 0, W2, H2).data;
  const left = (o.w * 16 - W2) / 2, cells = new Set();
  for (let row = 0; row < o.h; row++) for (let col = -2; col < o.w + 2; col++) {
    const tx0 = col * 16 - left, ty0 = H2 - (row + 1) * 16; let cov = 0, n = 0;
    for (let yy = ty0 + 1; yy < ty0 + 16; yy += 2) for (let xx = tx0 + 1; xx < tx0 + 16; xx += 2) { n++; if (xx < 0 || yy < 0 || xx >= W2 || yy >= H2) continue; if (d[(Math.floor(yy) * W2 + Math.floor(xx)) * 4 + 3] > 170) cov++; }
    if (cov / n >= .42) cells.add(col + ',' + row);
  }
  // Karakter testi: bina ön cephesinin hizasında sıralanır, yani tabandan geride kalan
  // kanatların önünde ya da çatının arkasında duran karakterin üstüne bina çizilir ve
  // karakter duvarın içine girmiş gibi görünür. Karakterin o karede kaplayacağı alan
  // (ayaklar ve ~20 px yukarısı) resimle örtüşüyorsa o kare de katı olur.
  // Taban satırlarında az örtüşme yeter; arka satırlarda karakter çoğunlukla kayboluyorsa.
  const behind = new Set(), op = (x, y) => x >= 0 && y >= 0 && x < W2 && y < H2 && d[(Math.floor(y) * W2 + Math.floor(x)) * 4 + 3] > 170;
  for (let row = 0; row < Math.ceil(H2 / 16); row++) for (let col = -2; col < o.w + 2; col++) {
    const cx = col * 16 + 8 - left, feet = H2 - (row + 1) * 16 + 5; let hit = 0, n = 0;
    for (let yy = feet - 20; yy < feet; yy += 2) for (let xx = cx - 5; xx <= cx + 5; xx += 2) { n++; if (op(xx, yy)) hit++; }
    if (hit / n >= (row < o.h ? .15 : .5)) { cells.add(col + ',' + row); if (row >= o.h) behind.add(col + ',' + row); }
  }
  cells.delete(o.door + ',0'); // kapı
  for (const c of BLD_DOORS[key] || []) cells.delete(c + ',0'); // kapının tamamı
  cells.behind = behind; // çiftlikte oyuncunun eşyaları olabilir: orada arka satırlar kapatılmaz
  return cells;
}
const bldKeyOf = p => p.b === 'farmhouse' && typeof W !== 'undefined' && W && W.houseLvl ? 'farmhouse' + W.houseLvl : p.b;
function villageSolids() {
  // geniş kapılı binalara ikinci giriş karesi
  for (const m of Object.values(MAPS)) for (const p of (m.props || [])) {
    if (p.k !== 'bld') continue; const key = bldKeyOf(p), cols = BLD_DOORS[key]; if (!cols) continue;
    const d = BLD[p.b], w = m.warps[K(p.x + d.door, p.y)]; if (!w) continue;
    // eski ek girişleri temizle (ev büyüyünce kapı yeri değişebilir), sonra kapının her karesini giriş yap
    for (const k of p._dw || []) delete m.warps[k]; p._dw = [];
    for (const c of cols) { const k2 = K(p.x + c, p.y); if (!m.warps[k2]) { m.warps[k2] = { ...w }; p._dw.push(k2); } }
  }
  for (const m of Object.values(MAPS)) {
    if (!m.props || !m.solid || !m.props.some(p => p.k === 'bld' && BLD_MASK[bldKeyOf(p)])) continue;
    const s = new Uint8Array(m.w * m.h);
    for (let i = 0; i < m.t.length; i++) if (SOLID_T.has(m.t[i])) s[i] = 1;
    const set = (x, y) => { if (x >= 0 && y >= 0 && x < m.w && y < m.h) s[y * m.w + x] = 1; };
    for (const p of m.props) {
      if (!p.solid) continue;
      const mk = p.k === 'bld' ? BLD_MASK[bldKeyOf(p)] : null;
      if (mk) { for (const c of mk) { if (m.id === 'farm' && mk.behind && mk.behind.has(c)) continue; const [col, row] = c.split(',').map(Number); set(p.x + col, p.y - row); } }
      else for (let y = p.y - p.fh + 1; y <= p.y; y++) for (let x = p.x; x < p.x + p.fw; x++) set(x, y);
    }
    // ağaç kesilmişse o kare açık kalsın
    if (typeof W !== 'undefined' && W && W.felled && W.felled[m.id]) for (const k in W.felled[m.id]) { const [x, y] = k.split(',').map(Number); if (x >= 0 && y >= 0 && x < m.w && y < m.h) s[y * m.w + x] = 0; }
    for (const k in m.warps) { const [x, y] = k.split(',').map(Number); s[y * m.w + x] = 0; if (y + 1 < m.h && !SOLID_T.has(m.t[(y + 1) * m.w + x])) s[(y + 1) * m.w + x] = 0; }
    s._vb = 1; m.solid = s;
  }
}
// çiftlikteki kümes / ahır: arsa dikdörtgeni yerine resmin şekli
addEventListener('load', () => {
  if (typeof plotSolid !== 'function') return;
  const _ps = plotSolid;
  plotSolid = function (x, y) {
    if (!W) return false;
    for (const [k, p] of Object.entries(PLOTS)) {
      const mk = BLD_MASK[k]; if (!mk) continue;
      if (!(W.built && W.built[k])) continue;
      const rel = x - p.x, col = p.flip ? p.w - 1 - rel : rel, row = p.y - y;
      if (row >= 0 && row < p.h && mk.has(col + ',' + row) && !isDoor(k, x, y)) return true;
    }
    // resmi olmayanlar (silo) ve yapım aşamasındaki inşaat için eski kural
    for (const [k, p] of Object.entries(PLOTS)) if (!(BLD_MASK[k] && W.built && W.built[k]) && (W.built && W.built[k] || (W.build && W.build.b === k && W.build.placed !== false)) && inPlot(p, x, y) && !isDoor(k, x, y)) return true;
    return false;
  };
  // kümes / ahır kapısının bütün kareleri giriş
  const extraDoor = k => { const p = PLOTS[k], cols = BLD_DOORS[k]; if (!p || !cols) return []; return cols.map(c => [p.x + (p.flip ? p.w - 1 - c : c), p.y]); };
  if (typeof syncRanch === 'function') { const _sr = syncRanch; syncRanch = function () { _sr.apply(this, arguments); try { const fm = MAPS.farm; if (!fm || !W) return; for (const k of ['coop', 'barn']) { if (!(W.built && W.built[k])) continue; const [dx, dy] = doorOf(k), w = fm.warps[K(dx, dy)]; if (!w) continue; for (const [x, y] of extraDoor(k)) { const kk = K(x, y); if (!fm.warps[kk]) { fm.warps[kk] = { ...w }; (fm._rw || (fm._rw = [])).push(kk); } } } } catch (e) { } }; }
  if (typeof isDoor === 'function') { const _id = isDoor; isDoor = function (k, x, y) { if (_id(k, x, y)) return true; if (!(W && W.built && W.built[k])) return false; return extraDoor(k).some(([a, b]) => a === x && b === y); }; }
  // ev büyüyünce çarpışmayı yenile
  let lastLvl = -1; setInterval(() => { try { const stale = Object.values(MAPS).some(m => m.solid && !m.solid._vb && m.props && m.props.some(p => p.k === 'bld' && BLD_MASK[bldKeyOf(p)])); const lvl = W ? W.houseLvl || 0 : 0, grown = lvl !== lastLvl; if (stale || grown) { lastLvl = lvl; villageSolids(); if (grown && MAPS.farm && typeof prepMap === 'function') prepMap(MAPS.farm); } } catch (e) { } }, 1000);
});
