'use strict';
/* =========================================================
   Bina görünümleri: "Fantasy Medieval Village Buildings" paketi (craftpix.net)
   Her bina resmi açılışta yüklenir, kenar boşlukları kırpılır, binanın
   ayak izine göre küçültülür ve kapı, oyundaki kapı karesiyle hizalanır.
   Resim yüklenemezse oyunun kendi çizdiği bina kalır.
   ========================================================= */
// resim, kapının kırpılmış genişlikteki yeri (0–1), çatı rengi (isteğe bağlı), tabela
const VILLAGE_ART = {
  farmhouse: ['wood_house_2', .33], farmhouse1: ['wood_house_3', .44], farmhouse2: ['wood_house_4', .48],
  townhall: ['brick_house_4', .48], inn: ['brick_house_3', .45, null, 'HAN'], shop: ['brick_ware_3', .47, null, 'DÜKKAN'],
  workshop: ['wood_ware_4', .43, null, 'ATÖLYE'], barn: ['wood_ware_3', .47], coop: ['wood_ware_2', .47],
  cabin: ['wood_ware_1', .40], fcabin: ['brick_ware_1', .38],
  house_blue: ['brick_house_2', .36, [62, 104, 190]], house_purple: ['brick_house_1', .37, [124, 72, 176]], house_green: ['wood_house_1', .36, [64, 140, 84]],
};
const VILLAGE_IMG = {};
function villageLoad(name) {
  if (VILLAGE_IMG[name]) return VILLAGE_IMG[name];
  return VILLAGE_IMG[name] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'assets/village/' + name + '.png'; });
}
// saydam kenarları kırp
function villageTrim(img) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { c, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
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
  const out = document.createElement('canvas'); out.width = tw; out.height = th; const g = out.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, tw, th); return out;
}
function villageSprite(key, img) {
  const o = BLD[key], [, fd, tint, sign] = VILLAGE_ART[key]; if (!o) return null;
  const t = villageTrim(img), PAD = 34;
  const tw = o.w * 16 + 8, th = Math.round(t.h * tw / t.w);
  const art = villageScale(t.c, t.x0, t.y0, t.w, t.h, tw, th);
  if (tint) villageRoofTint(art, tint);
  const cw = o.w * 16 + 10 + PAD * 2, ch = th + 2, c = cnv(cw, ch), g = c.getContext('2d');
  const doorPx = PAD + 5 + o.door * 16 + 8, ix = Math.round(doorPx - fd * tw);
  g.drawImage(art, ix, ch - th);
  if (sign && typeof signSpr === 'function') { const s = signSpr(sign); g.imageSmoothingEnabled = false; g.drawImage(s, Math.round(doorPx - s.width / 2), Math.round(ch - th * .34 - s.height)); }
  return c;
}
async function villageApply() {
  const jobs = Object.keys(VILLAGE_ART).map(async key => {
    try { const img = await villageLoad(VILLAGE_ART[key][0]); const s = villageSprite(key, img); if (s) PSPR['bld_' + key] = s; } catch (e) { /* resim yoksa eski bina kalır */ }
  });
  await Promise.all(jobs);
}
// oyun binaları sonradan yeniden üretirse (yazı tipi yüklenince vb.) yeni görünümü tekrar uygula
if (typeof buildProps === 'function') { const _bp = buildProps; buildProps = function () { _bp.apply(this, arguments); if (typeof PSPR !== 'undefined') villageApply(); }; }
addEventListener('load', () => { if (typeof PSPR !== 'undefined' && typeof BLD !== 'undefined') villageApply(); });
