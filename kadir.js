'use strict';
/* =========================================================
   Kadir girişi — gölge sahnesi (~6 sn)
   Adı "Kadir" olan oyuncu oyuna girdiğinde herkesin ekranında:
   ekran kararır, kenarlardan kara sis sarar, dünyanın rengi solup
   siyah beyaza döner; Kadir'in karakteri siyah-gri bir silüete dönüşür,
   gözleri kıpkırmızı yanar, ayaklarının altında gölgeden bir fırtına döner,
   çevresinde kara ruhlar dalgalanarak dolaşır ve kara duman tüter.
   Gölge Kadir'den bir dalga hâlinde bütün haritaya yayılır: kara sis her
   yeri sarar, kara ruhlar ekranın dört bir yanında dolaşır. Bu sırada zaman
   durur: Mehlika adlı oyuncular ve Kadir'in kendisi dışında bütün köylüler,
   hayvanlar, canavarlar ve oyuncular donar. 6 sn sonra sis çekilir, renkler
   ve herkes eski hâline döner.
   Zamanlama JS'de (rAF). Tıklamalar alttan geçer. Mehlika sahnesiyle
   aynı sıra kurallarını kullanır (mehlika.js'den sonra yüklenir).
   ========================================================= */
const KDR = { seen: new Set(), wasRunning: false, queue: [], raf: 0, who: null, sil: 0, k: 0, eyes: [], eyesAt: 0, fz: false, fzNow: 0, fzUntil: 0, pin: new WeakMap() };
const isKadir = n => !!n && String(n).toLocaleLowerCase('tr').replace(/\s+/g, '').includes('kadir');
const KDR_IN = .7, KDR_HOLD = 5.2, KDR_END = 6, KDR_LV = 6;

// ---- ses: ağır vuruş, sis uğultusu, kasvetli dron, kalp atışı; renkler dönerken hafif nefes ----
function kdrSound() {
  if (typeof SND === 'undefined' || !SND.ctx || SETTINGS.sfx <= 0) return;
  try {
    tn({ f: 72, f2: 36, dur: 1.5, g: .17, at: .01, when: .02 });
    nz({ dur: 1.8, type: 'lowpass', f: 900, f2: 80, g: .08, at: .25, when: 0 });
    nz({ dur: 1.4, type: 'bandpass', f: 220, f2: 1600, q: .7, g: .06, at: .15, when: .12 });   // gölge dalgası haritaya yayılır
    [[55, 0], [77.8, .06], [110, .12]].forEach(([f, w], i) => tn({ f, dur: 5.4, g: .05 - i * .012, at: .9, when: .1 + w }));
    for (const w of [1.15, 2.15, 3.15, 4.15]) { tn({ f: 60, f2: 42, dur: .32, g: .13, at: .005, when: w }); tn({ f: 60, f2: 42, dur: .32, g: .09, at: .005, when: w + .24 }); }
    nz({ dur: 1.2, type: 'highpass', f: 1400, f2: 4200, g: .025, at: .7, when: KDR_HOLD - .1 });
  } catch (e) { }
}

// ---- gözler (32×48 karakter görüntüsünde): öne bakarken iki, yandan bir göz; arkadan görünmez.
//      içe doğru aşağı eğik, öfkeli bakış ----
const KDR_EYES = {
  0: [[10, 15], [11, 15], [12, 15], [11, 16], [12, 16], [13, 16], [19, 15], [20, 15], [21, 15], [18, 16], [19, 16], [20, 16]],
  1: [[10, 15], [11, 15], [9, 16], [10, 16], [11, 16]]
};
KDR_EYES[2] = KDR_EYES[1].map(([x, y]) => [31 - x, y]);

// ---- silüet: karakter görüntüsünü siyah-gri tonlara çevirir (lv 1..KDR_LV arası geçiş, önbellekli) ----
const kdrSilCache = new WeakMap(), kdrEyeOf = new WeakMap();
function kdrSil(src, lv, dir) {
  if (!src || !src.width) return src;
  let arr = kdrSilCache.get(src); if (!arr) kdrSilCache.set(src, arr = []);
  if (arr[lv]) return arr[lv];
  const w = src.width, h = src.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, w, h), d = im.data, k = lv / KDR_LV, A = i => i < 0 || i >= d.length ? 0 : d[i + 3];
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const p = i >> 2, x = p % w, y = (p / w) | 0;
    const edge = x === 0 || x === w - 1 || !A(i - 4) || !A(i + 4) || !A(i - w * 4) || !A(i + w * 4);
    const L = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
    // gövde: kömür siyahı, içinde soluk gri ayrıntılar; kenar: gri hat (kararmış dünyada seçilsin)
    const v = edge ? 78 + L * 22 : 10 + Math.pow(L, 1.5) * 52 + (1 - y / h) * 8;
    d[i] = mkLerp(d[i], v, k); d[i + 1] = mkLerp(d[i + 1], v, k); d[i + 2] = mkLerp(d[i + 2], v + 5, k);
  }
  // gözler: silüet koyulaştıkça yanar (asıl kırmızı ışık, gri süzgecin etkilemediği üst katmanda çizilir)
  const eyes = w === 32 && h === 48 && lv >= 2 && KDR_EYES[dir];
  if (eyes) {
    const e = (lv - 1) / (KDR_LV - 1);
    for (const [x, y] of eyes) { const i = (y * w + x) * 4; if (!d[i + 3]) continue; d[i] = mkLerp(d[i], 255, e); d[i + 1] = mkLerp(d[i + 1], 60, e); d[i + 2] = mkLerp(d[i + 2], 52, e); }
  }
  g.putImageData(im, 0, 0);
  if (eyes) kdrEyeOf.set(c, eyes);
  return (arr[lv] = c);
}

// karakterden yükselen kara duman (piksel)
function kdrWisps(g, X, Y, now, k, front) {
  for (let i = front; i < 16; i += 2) {
    const f = (now / 1150 + i * .137) % 1, sw = Math.sin(now / 420 + i * 2.1);
    const x = Math.round(X + sw * (2 + f * 4) + ((i * 7) % 13 - 6)), y = Math.round(Y - 2 - f * 36);
    g.globalAlpha = k * (f < .15 ? f / .15 : 1 - (f - .15) / .85) * .9;
    g.fillStyle = i % 3 ? '#121216' : '#4b4b55';
    const s = f < .45 ? 2 : 1; g.fillRect(x, y, s, s);
  }
  g.globalAlpha = 1;
}

// etrafında dolaşan kara ruhlar: uca doğru incelen, dalgalanan kara kuyruklar; karakterin çevresinde farklı hız ve yükseklikte döner
function kdrSpirits(g, X, Y, now, k, front) {
  const L = 72;
  for (let s = 0; s < 4; s++) {
    const dir = s % 2 ? -1 : 1, ph = s * 1.7, sp = (.0017 + s * .00025) * dir;
    const rx = 16 + (s % 2) * 7, ry = 5 + (s % 3) * 1.5, hy = 9 + s * 3.5, th0 = now * sp + ph;
    if ((Math.sin(th0) > 0) !== !!front) continue;   // önden geçerken karakterin önünde, arkadan geçerken arkasında
    const pts = [];
    for (let i = 0; i < L; i++) {
      const u = i / (L - 1), th = th0 - sp * i * 16;
      pts.push([X + Math.cos(th) * rx, Y - hy + Math.sin(th) * ry + Math.sin(now / 260 + i * .17 + ph) * (.6 + u * 3.4) + Math.sin(now / 700 + ph) * 3, .5 + 2.35 * Math.pow(1 - u, 1.15)]);
    }
    // önce soluk gri bir hale (karanlıkta seçilsin), sonra kapkara gövde; baş biraz daha iri
    for (let pass = 0; pass < 2; pass++) {
      g.globalAlpha = k * (pass ? 1 : .2); g.fillStyle = pass ? '#040406' : '#9a9aae';
      g.beginPath();
      for (let i = L - 1; i >= 0; i--) { const [x, y, r] = pts[i], rr = r + (pass ? 0 : .9) + (i === 0 ? .5 : 0); g.moveTo(x + rr, y); g.arc(x, y, rr, 0, 6.283); }
      g.fill();
    }
  }
  g.globalAlpha = 1;
}

// ayakların altında dönen gölge fırtınası: koyu girdap, uca doğru incelen kıvrık kollar, dönen rüzgâr halkası
// ve rüzgârla savrulan kara kırıntılar
function kdrStorm(g, X, Y, now, k) {
  const rot = now / 230, RX = 26 * (.55 + .45 * k), SQ = .36, ARMS = 5, ST = 22;
  g.save();
  g.save(); g.translate(X, Y); g.scale(1, SQ);
  const rg = g.createRadialGradient(0, 0, 0, 0, 0, RX);
  rg.addColorStop(0, `rgba(0,0,0,${(.8 * k).toFixed(3)})`); rg.addColorStop(.5, `rgba(4,4,7,${(.42 * k).toFixed(3)})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(0, 0, RX, 0, 7); g.fill();
  // rüzgâr halkası: kesik kesik, girdapla birlikte döner
  g.setLineDash([5, 7]); g.lineDashOffset = -now / 28; g.lineWidth = 1.1; g.strokeStyle = `rgba(110,110,124,${(.4 * k).toFixed(3)})`;
  g.beginPath(); g.arc(0, 0, RX * .92, 0, 7); g.stroke(); g.setLineDash([]);
  g.restore();
  g.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) for (let a = 0; a < ARMS; a++) {
    let px = 0, py = 0;
    for (let i = 0; i <= ST; i++) {
      const t = i / ST, ang = rot + a * 6.283 / ARMS - t * 3.3 + (pass ? .2 : 0), r = 2 + t * (RX - 2);
      const x = X + Math.cos(ang) * r, y = Y + Math.sin(ang) * r * SQ;
      if (i) {
        const w = Math.sin(Math.PI * Math.min(1, t * 1.08));
        g.globalAlpha = k * w * (pass ? .55 : .95); g.lineWidth = pass ? .55 : .5 + 2.1 * w; g.strokeStyle = pass ? '#6a6a78' : '#040406';
        g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
      }
      px = x; py = y;
    }
  }
  for (let i = 0; i < 12; i++) {
    const lift = (now / 650 + i * .37) % 1, ang = rot * 1.5 + i * .53, r = 7 + (i * 5) % 17;
    g.globalAlpha = k * (1 - lift) * .85; g.fillStyle = i % 3 ? '#121217' : '#62626e';
    g.fillRect(Math.round(X + Math.cos(ang) * r), Math.round(Y + Math.sin(ang) * r * SQ - lift * 12), 1, 1);
  }
  g.restore();
}

// ---- zaman durması: Mehlika adlı oyuncular ve Kadir'in kendisi dışında herkes donar ----
const kdrImmune = p => !!p && (p === KDR.who || (typeof isMehlika === 'function' && isMehlika(p.name)));
function kdrFreeze(on) {
  if (on === KDR.fz) return;
  KDR.fz = on;
  if (on) { KDR.fzNow = performance.now(); KDR.fzUntil = KDR.fzNow + (KDR_HOLD + 1.5) * 1000; KDR.pin = new WeakMap(); if (typeof me !== 'undefined' && !kdrImmune(me)) me.walk = null; }
}
// donan her şey ilk görüldüğü yerde, adımının ortasında kalır (sunucudan gelen yeni konum da ekrana yansımaz; çözülünce yumuşakça yetişir)
function kdrPinAll() {
  const P = KDR.pin;
  const pin = o => {
    if (!o) return;
    let q = P.get(o); if (!q) P.set(o, q = { rx: o.rx ?? o.x, ry: o.ry ?? o.y, anim: o.anim, dir: o.dir, moving: o.moving, mv: o.mv });
    o.rx = q.rx; o.ry = q.ry; o.anim = q.anim; o.dir = q.dir; o.moving = q.moving; if ('mv' in o) o.mv = q.mv;
  };
  try {
    if (typeof others !== 'undefined') for (const p of Object.values(others)) if (!kdrImmune(p)) pin(p);
    if (typeof W !== 'undefined' && W) {
      for (const s of Object.values(W.npcs || {})) pin(s);
      for (const a of W.animals || []) pin(a);
      for (const l of Object.values(W.mons || {})) for (const m of l) pin(m);
    }
  } catch (e) { }
}

addEventListener('load', () => {
  // donma: oyuncu yürüyemez ve bir şey yapamaz (açık bir pencere varmış gibi davranılır)
  if (typeof anyModalOpen === 'function') { const oa = anyModalOpen; anyModalOpen = function () { return (KDR.fz && typeof me !== 'undefined' && !kdrImmune(me)) || oa(); }; }
  // donma: köylüler ve canavarlar yerinde kalır (yalnızca sunucuda çalışan yürütme durur)
  if (typeof npcUpdate === 'function') { const on = npcUpdate; npcUpdate = function (dt) { if (!KDR.fz) return on(dt); }; }
  if (typeof monsterUpdate === 'function') { const om = monsterUpdate; monsterUpdate = function (dt) { if (!KDR.fz) return om(dt); }; }
  if (typeof update === 'function') {
    const ou = update;
    update = function (dt) {
      if (KDR.fz && performance.now() > KDR.fzUntil) kdrFreeze(false);   // güvenlik: donma asla takılı kalmasın
      if (!KDR.fz) return ou(dt);
      const host = typeof role !== 'undefined' && role === 'host', keep = [];
      if (host && W && W.animals) for (const a of W.animals) keep.push([a, a.x, a.y, a.tx, a.ty, a.wait]);
      ou(dt);
      for (const [a, x, y, tx, ty, w] of keep) { a.x = x; a.y = y; a.tx = tx; a.ty = ty; a.wait = w; }
      kdrPinAll();
    };
  }
  // donma: hayvanların, canavarların ve ormandaki yaban hayvanlarının kıpırtıları da durur
  const frozenNow = now => KDR.fz ? KDR.fzNow : now;
  if (typeof drawAnimal2 === 'function') { const o = drawAnimal2; drawAnimal2 = function (g, a, X, Y, now) { return o(g, a, X, Y, frozenNow(now)); }; }
  if (typeof drawMon === 'function') { const o = drawMon; drawMon = function (g, mo, sp, X, Y, now) { return o(g, mo, sp, X, Y, frozenNow(now)); }; }
  if (typeof critters === 'function') { const o = critters; critters = function (m, g, dt, ents, now) { return o(m, g, KDR.fz ? 0 : dt, ents, frozenNow(now)); }; }
  // silüet açıkken (yalnızca Kadir çizilirken) karakter görüntüsü siyah-gri sürüme çevrilir.
  // iç çağrılar (ayna görüntüsü gibi) normal kalır ki önbellek bozulmasın
  if (typeof charSpr === 'function') {
    const oc = charSpr;
    charSpr = function (look, dir, frame) {
      const lv = KDR.sil; if (!lv) return oc(look, dir, frame);
      KDR.sil = 0; let s; try { s = oc(look, dir, frame); } finally { KDR.sil = lv; }
      return kdrSil(s, lv, dir);
    };
  }
  if (typeof drawPlayer === 'function') {
    const od = drawPlayer;
    drawPlayer = function (g, p, x, y) {
      if (!p || p !== KDR.who || KDR.k <= 0) return od(g, p, x, y);
      const k = KDR.k, now = performance.now(), X = Math.round(x * T), Y = Math.round(y * T) + 3;
      kdrStorm(g, X, Y, now, k);
      kdrSpirits(g, X, Y, now, k, 0);
      kdrWisps(g, X, Y, now, k, 0);
      // silüeti çizerken gözlerin ekrandaki yerini yakala (oturma, yatma gibi duruşlarda da doğru yer)
      const rec = [], own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), dI = g.drawImage;
      g.drawImage = function (img, ...a) { const e = kdrEyeOf.get(img); if (e) rec.push({ e, a, m: this.getTransform() }); return dI.call(this, img, ...a); };
      KDR.sil = Math.max(1, Math.round(k * KDR_LV));
      try { od(g, p, x, y); } finally { KDR.sil = 0; if (own) g.drawImage = dI; else delete g.drawImage; }
      kdrWisps(g, X, Y, now, k, 1);
      kdrSpirits(g, X, Y, now, k, 1);
      const eyes = [];
      if (rec.length && typeof cv !== 'undefined') {
        const R = cv.getBoundingClientRect(), fx = R.width / cv.width, fy = R.height / cv.height;
        for (const { e, a, m } of rec) {
          let sx = 0, sy = 0, sw = 32, sh = 48, dx, dy, dw = 32, dh = 48;
          if (a.length >= 8) [sx, sy, sw, sh, dx, dy, dw, dh] = a; else if (a.length >= 4) [dx, dy, dw, dh] = a; else [dx, dy] = a;
          const px = Math.hypot(m.a, m.b) * dw / sw * fx;   // bir görüntü pikselinin ekrandaki boyu
          for (const [ex, ey] of e) {
            if (ex < sx || ex >= sx + sw || ey < sy || ey >= sy + sh) continue;
            const q = m.transformPoint(new DOMPoint(dx + (ex + .5 - sx) * dw / sw, dy + (ey + .5 - sy) * dh / sh));
            eyes.push([R.left + q.x * fx, R.top + q.y * fy, px]);
          }
        }
      }
      KDR.eyes = eyes; KDR.eyesAt = now;
    };
  }
});

// uca doğru incelen tek parça şerit (noktalar [x, y, yarıçap]); hızlı harekette boncuk boncuk ayrılmaz
function kdrRibbon(g, pts, ex) {
  const n = pts.length; if (n < 2) return;
  const L = [], Rr = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const r = pts[i][2] + ex; L.push([pts[i][0] - ty * r, pts[i][1] + tx * r]); Rr.push([pts[i][0] + ty * r, pts[i][1] - tx * r]);
  }
  g.beginPath(); g.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]);
  g.closePath(); g.moveTo(pts[0][0] + pts[0][2] + ex, pts[0][1]); g.arc(pts[0][0], pts[0][1], pts[0][2] + ex, 0, 6.283);
  g.fill('nonzero');
}

// ---- kara sis bulutları (bir kez çizilir) ----
function kdrFog() {
  if (kdrFog.c) return kdrFog.c;
  const out = [], R = Math.random;
  for (let v = 0; v < 3; v++) {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    for (let i = 0; i < 28; i++) {   // pürüzlü bulut: üst üste binen yumuşak lekeler
      const a = R() * 6.283, r = R() * S * .26, x = S / 2 + Math.cos(a) * r, y = S / 2 + Math.sin(a) * r * .8, rr = S * (.12 + R() * .16), tone = 3 + R() * 12 | 0;
      const rg = g.createRadialGradient(x, y, 0, x, y, rr);
      rg.addColorStop(0, `rgba(${tone},${tone},${tone + 3},${(.24 + R() * .2).toFixed(2)})`); rg.addColorStop(1, `rgba(${tone},${tone},${tone + 3},0)`);
      g.fillStyle = rg; g.fillRect(0, 0, S, S);
    }
    g.globalCompositeOperation = 'source-atop';   // içte soluk gri kıvrımlar: sise derinlik
    for (let i = 0; i < 6; i++) {
      const x = S * (.28 + R() * .44), y = S * (.28 + R() * .44), rr = S * (.05 + R() * .09), rg = g.createRadialGradient(x, y, 0, x, y, rr);
      rg.addColorStop(0, 'rgba(78,78,88,.22)'); rg.addColorStop(1, 'rgba(78,78,88,0)'); g.fillStyle = rg; g.fillRect(0, 0, S, S);
    }
    g.globalCompositeOperation = 'destination-in';   // kenarlar yumuşakça kaybolsun
    const env = g.createRadialGradient(S / 2, S / 2, S * .18, S / 2, S / 2, S * .5); env.addColorStop(0, '#000'); env.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = env; g.fillRect(0, 0, S, S);
    out.push(c);
  }
  return (kdrFog.c = out);
}

function kdrPlay(p) {
  if (document.getElementById('kdr')) return;
  const d = document.createElement('div'); d.id = 'kdr'; d.setAttribute('data-notl', ''); d.setAttribute('aria-hidden', 'true');
  d.style.cssText = 'position:fixed;inset:0;z-index:9490;pointer-events:none;contain:strict';
  const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; d.appendChild(c);
  // gözler ayrı, tam çözünürlüklü katmanda: karanlığın ve gri süzgecin üstünde kıpkırmızı yanar
  const ec = document.createElement('canvas'); ec.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; d.appendChild(ec);
  const g = c.getContext('2d'), eg = ec.getContext('2d'), FOG = kdrFog(), R = Math.random, RES = .5;
  let Wv = 0, Hv = 0, px = 0, py = 0, dpr = 1;
  const layout = () => {
    Wv = innerWidth; Hv = innerHeight; c.width = Math.max(1, Math.round(Wv * RES)); c.height = Math.max(1, Math.round(Hv * RES)); g.setTransform(RES, 0, 0, RES, 0, 0);
    dpr = Math.min(2, devicePixelRatio || 1); ec.width = Math.max(1, Math.round(Wv * dpr)); ec.height = Math.max(1, Math.round(Hv * dpr)); eg.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  // karakterin ekrandaki yeri (yürürse sis açıklığı onunla kayar)
  const where = () => {
    let x = Wv / 2, y = Hv / 2;
    if (typeof me !== 'undefined' && p.map === me.map && typeof camX === 'number' && typeof camY === 'number') try {
      const k = Z / (cv.width / innerWidth), qx = p === me ? p.x : (p.rx ?? p.x), qy = p === me ? p.y : (p.ry ?? p.y);
      const sx = (qx * T - camX) * k, sy = (qy * T - 8 - camY) * k;
      if (isFinite(sx) && isFinite(sy)) { x = sx; y = sy; }
    } catch (e) { }
    if (!px && !py) { px = x; py = y; } else { px = mkLerp(px, x, .2); py = mkLerp(py, y, .2); }
  };
  document.body.appendChild(d); layout(); addEventListener('resize', layout);

  const puffs = [], wisps = [], ash = [], sprs = [];
  // kenar sisi: eskisinden daha içeri sokulur
  for (let i = 0; i < 52; i++) puffs.push({ a: i / 52 * 6.283 + R() * .2, va: (R() - .5) * .14, rin: .64 + R() * .4, s: .32 + R() * .28, rot: R() * 6.3, vr: (R() - .5) * .5, im: FOG[i % 3], al: .5 + R() * .24, ph: R() * 6.3, del: .25 + R() * .55 });
  // haritanın her yerine çöken kara sis tülleri: gölge dalgası geçtikçe belirir, yavaşça sürüklenir
  for (let i = 0; i < 26; i++) wisps.push({ x: R(), y: R(), vx: (R() - .5) * .025, vy: (R() - .5) * .02, s: .2 + R() * .2, im: FOG[i % 3], al: .16 + R() * .18, rot: R() * 6.3, vr: (R() - .5) * .4 });
  // ekranın dört bir yanında dolaşan kara ruhlar: Kadir'den fırlar, dolanır, sonunda ona geri döner
  for (let i = 0; i < 9; i++) sprs.push({ a1: R() * 6.3, a2: R() * 6.3, a3: R() * 6.3, w1: .35 + R() * .3, w2: .45 + R() * .35, w3: .3 + R() * .3, b: .15 + i * .07, sc: .75 + R() * .5 });
  for (let i = 0; i < 70; i++) ash.push({ x: R(), y: R(), vy: .02 + R() * .05, sw: R() * 6.3, s: 1 + R() * 2.2, a: .22 + R() * .4 });

  // asıl süzgeç (renk körlüğü ayarı gibi); yarım kalmış bir gölge süzgeci varsa ayıklanır
  const base = ((typeof cv !== 'undefined' && cv.style.filter) || '').replace(/\s*grayscale\([^)]*\)\s*brightness\([^)]*\)\s*contrast\([^)]*\)/g, '').trim();
  let mine = null;
  const setF = s => { if (typeof cv === 'undefined') return; mine = s; cv.style.filter = s; };
  const finish = () => {
    d.remove(); removeEventListener('resize', layout);
    if (typeof cv !== 'undefined' && mine !== null && cv.style.filter === mine) cv.style.filter = base;
    KDR.who = null; KDR.k = 0; kdrFreeze(false);
  };
  let tt = 0, last = 0;
  const frame = now => {
    if (!d.isConnected) { finish(); return; }
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016) * (KDR.speed ?? 1); last = now; tt += dt; if (KDR.seek != null) { tt = KDR.seek; KDR.seek = null; } const t = tt;
    if (t >= KDR_END) { finish(); return; }
    const on = mkOut3(mk01(t, 0, KDR_IN)) * (1 - mkInOut(mk01(t, KDR_HOLD, KDR_END)));
    const dip = Math.exp(-Math.pow((t - .3) / .2, 2));   // ilk an: ekran bir an iyice kararır
    KDR.k = mkInOut(mk01(t, .12, .8)) * (1 - mkInOut(mk01(t, KDR_HOLD + .1, KDR_END - .1)));
    kdrFreeze(t >= .3 && t < KDR_HOLD + .3);   // zaman: gölge yayılınca durur, renkler dönerken akmaya başlar
    // dünya: renk solar, siyah beyaza döner
    if (on > .002) setF(`${base} grayscale(${on.toFixed(3)}) brightness(${(1 - .3 * on - .14 * dip).toFixed(3)}) contrast(${(1 + .2 * on).toFixed(3)})`.trim());
    else if (mine !== null) setF(base);
    where();
    g.clearRect(0, 0, Wv, Hv);
    const D = Math.hypot(Wv, Hv) / 2, M = Math.min(Wv, Hv), cx = Wv / 2, cy = Hv / 2, dk = dip * .3 * Math.min(1, t * 6), S = M / 700;
    const far = Math.hypot(Math.max(px, Wv - px), Math.max(py, Hv - py));   // Kadir'den en uzak köşe
    // karartma: Kadir'in çevresi biraz açık kalır, gerisi koyulaşır
    const vg = g.createRadialGradient(px, py, M * .07, px, py, D * 1.15);
    vg.addColorStop(0, `rgba(0,0,0,${(.1 * on + dk).toFixed(3)})`);
    vg.addColorStop(.35, `rgba(2,2,4,${(.3 * on + dk).toFixed(3)})`);
    vg.addColorStop(1, `rgba(0,0,2,${Math.min(1, .66 * on + dk).toFixed(3)})`);
    g.fillStyle = vg; g.fillRect(0, 0, Wv, Hv);
    // gölge dalgası: Kadir'den halka hâlinde bütün haritaya yayılır
    const tw = mk01(t, .1, 1.6);
    if (tw > 0 && tw < 1) {
      const wr = mkOutExpo(tw) * far * 1.15 + 1, th = (50 + 220 * tw) * S, wa = (1 - tw) * .85, wg = g.createRadialGradient(px, py, Math.max(0, wr - th), px, py, wr + th * .25);
      wg.addColorStop(0, 'rgba(0,0,0,0)'); wg.addColorStop(.72, `rgba(0,0,0,${(wa * .6).toFixed(3)})`); wg.addColorStop(.86, `rgba(6,6,10,${wa.toFixed(3)})`); wg.addColorStop(.93, `rgba(120,120,140,${(wa * .18).toFixed(3)})`); wg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = wg; g.fillRect(0, 0, Wv, Hv);
    }
    const waveAt = (x, y) => { const dd = Math.hypot(x - px, y - py) / (far * 1.15); return mk01(t, .1 + Math.max(0, dd) * 1.1, .7 + dd * 1.1); };   // dalga bu noktaya ne zaman vardı
    const outK = 1 - mkInOut(mk01(t, KDR_HOLD - .1, KDR_END));
    // haritanın her yerine çöken kara sis tülleri (Kadir'in hemen yanı açık kalır)
    for (const w of wisps) {
      w.x += w.vx * dt; w.y += w.vy * dt; w.rot += w.vr * dt;
      const x = w.x * Wv, y = w.y * Hv, near = mk01(Math.hypot(x - px, y - py), M * .1, M * .3), a = waveAt(x, y) * outK * near;
      if (a <= .002) continue;
      const sz = w.s * Math.max(Wv, Hv) * (1 + .08 * Math.sin(t * .8 + w.rot));
      g.globalAlpha = w.al * a; g.save(); g.translate(x, y); g.rotate(w.rot); g.drawImage(w.im, -sz / 2, -sz / 2, sz, sz); g.restore();
    }
    g.globalAlpha = 1;
    // ekranda dolaşan kara ruhlar: incelen dalgalı kuyruklar, soluk gri haleyle
    const sPos = (q, tau) => {
      const x = Wv * (.5 + .42 * Math.sin(q.w1 * tau + q.a1) + .06 * Math.sin(q.w2 * 2.3 * tau + q.a2));
      const y = Hv * (.5 + .38 * Math.sin(q.w2 * tau + q.a2) + .07 * Math.sin(q.w3 * 2.7 * tau + q.a3));
      const e = mkOut3(mk01(tau, q.b, q.b + 1.1)) * (1 - mkInOut(mk01(tau, KDR_HOLD - .4, KDR_END - .25)));
      return [mkLerp(px, x, e), mkLerp(py, y, e)];
    };
    for (const q of sprs) {
      if (t < q.b) continue;
      const N = 34, raw = [];
      for (let i = 0; i < N; i++) raw.push(sPos(q, Math.max(q.b, t - i * .024)));
      // kuyruk dalgalanır: uca doğru artan, kuyruk boyunca akan kıvrım
      const pts = raw.map(([x, y], i) => {
        const a = raw[Math.max(0, i - 1)], b = raw[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (N - 1);
        const off = Math.sin(u * 9 - t * 7 + q.a3) * u * 8 * S;
        return [x - (b[1] - a[1]) / l * off, y + (b[0] - a[0]) / l * off, S * q.sc * (.9 + 9.5 * Math.pow(1 - u, 1.4))];
      });
      const sa = Math.min(1, (t - q.b) * 4) * on;
      g.globalAlpha = sa * .22; g.fillStyle = '#9c9cb2'; kdrRibbon(g, pts, 2.6 * S);   // soluk hale: karanlıkta seçilsin
      g.globalAlpha = sa * .95; g.fillStyle = '#030305'; kdrRibbon(g, pts, 0);
    }
    g.globalAlpha = 1;
    // kara sis: kenarlardan içeri süzülür, yavaşça döner; dönüşte geri çekilir
    for (const f of puffs) {
      f.a += f.va * dt; f.rot += f.vr * dt;
      const ci = mkOut3(mk01(t, f.del, KDR_IN + .6 + f.del)) * (1 - mkInOut(mk01(t, KDR_HOLD - .15 + f.del * .3, KDR_END)));
      if (ci <= .002) continue;
      const r = mkLerp(1.6, f.rin + Math.sin(t * .9 + f.ph) * .04, ci), sz = f.s * Math.max(Wv, Hv) * (1 + .1 * Math.sin(t * .7 + f.ph));
      g.globalAlpha = f.al * Math.min(1, ci * 1.4);
      g.save(); g.translate(cx + Math.cos(f.a) * Wv * .5 * r, cy + Math.sin(f.a) * Hv * .5 * r); g.rotate(f.rot); g.drawImage(f.im, -sz / 2, -sz / 2, sz, sz); g.restore();
    }
    // havada süzülen kül
    g.fillStyle = '#8d8d96';
    for (const a of ash) {
      a.y -= a.vy * dt; if (a.y < -.02) { a.y = 1.02; a.x = R(); }
      g.globalAlpha = a.a * on; g.fillRect((a.x + Math.sin(t * 1.3 + a.sw) * .012) * Wv, a.y * Hv, a.s, a.s);
    }
    g.globalAlpha = 1;
    // kırmızı gözler: silüet oturunca bir parlamayla yanar, hafifçe titreşir
    eg.clearRect(0, 0, Wv, Hv);
    const ek = mk01(KDR.k, .45, 1), eyes = performance.now() - (KDR.eyesAt || 0) < 150 ? KDR.eyes || [] : [];
    if (ek > 0 && eyes.length) {
      const fl = .86 + .14 * Math.sin(now / 55) * Math.sin(now / 137), ign = Math.exp(-Math.max(0, t - .85) * 5) * mk01(t, .7, .85);
      eg.globalCompositeOperation = 'lighter';
      for (const [x, y, s] of eyes) {
        const rr = s * (3.2 + ign * 3), rg = eg.createRadialGradient(x, y, 0, x, y, rr);
        rg.addColorStop(0, `rgba(255,70,50,${(.32 * ek * fl + ign * .3).toFixed(3)})`); rg.addColorStop(.45, `rgba(220,10,10,${(.14 * ek * fl + ign * .12).toFixed(3)})`); rg.addColorStop(1, 'rgba(160,0,0,0)');
        eg.fillStyle = rg; eg.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      eg.globalCompositeOperation = 'source-over'; eg.globalAlpha = ek;
      for (const [x, y, s] of eyes) { eg.fillStyle = ign > .3 ? '#ffd2c4' : '#ff2a22'; const q = Math.max(1, s); eg.fillRect(Math.round((x - q / 2) * dpr) / dpr, Math.round((y - q / 2) * dpr) / dpr, Math.ceil(q * dpr) / dpr, Math.ceil(q * dpr) / dpr); }
      eg.globalAlpha = 1;
    }
    KDR.raf = requestAnimationFrame(frame);
  };
  KDR.who = p; KDR.k = 0;
  cancelAnimationFrame(KDR.raf); KDR.raf = requestAnimationFrame(frame);
  kdrSound();
  try { camShake = Math.max(camShake || 0, .7); } catch (e) { }
  try { if (typeof vibrate === 'function' && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) vibrate([45]); } catch (e) { }
}

function kdrCanPlay(waited) { return !document.getElementById('kdr') && (typeof mhkCanPlay !== 'function' || mhkCanPlay(waited)); }

// giriş algılama: yeni gelen oyuncular ve oyunu açan Kadir'in kendisi
setInterval(() => {
  try {
    const run = typeof running !== 'undefined' && running && typeof me !== 'undefined';
    if (!run) { KDR.wasRunning = false; KDR.seen.clear(); KDR.queue.length = 0; return; }
    const ids = Object.keys(others || {}), now = performance.now();
    if (!KDR.wasRunning) {
      KDR.wasRunning = true; ids.forEach(id => KDR.seen.add(id));
      if (isKadir(me.name)) KDR.queue.push({ self: true, at: now + 1100, t: now });
    } else {
      for (const id of ids) {
        if (KDR.seen.has(id)) continue;
        const p = others[id]; if (!p || !p.name) continue;
        KDR.seen.add(id);
        if (isKadir(p.name)) KDR.queue.push({ id, at: now + 300, t: now });
      }
      for (const id of [...KDR.seen]) if (!others[id]) KDR.seen.delete(id);
    }
    const q = KDR.queue[0];
    if (q && now >= q.at && kdrCanPlay(now - q.t)) {
      KDR.queue.shift();
      const p = q.self ? me : others[q.id];
      if (p) kdrPlay(p);
    }
  } catch (e) { }
}, 300);
