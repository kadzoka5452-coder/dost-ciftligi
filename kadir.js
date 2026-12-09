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
const isKadir = n => !!n && String(n).replace(/[İIı]/g, 'i').toLowerCase().replace(/\s+/g, '').includes('kadir');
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
  else kdrReact();
}
// ---- zaman yeniden akınca yakındaki köylüler olanı konuşur (Mehlika oradaysa biri ışığı da fark eder) ----
const KDR_SAY = ['Bir an her şey karardı, gördün mü?', 'Üşüdüm birden… zaman durmuş gibiydi.', 'Dedem anlatırdı… Gölge Bekçisi!', 'Kıpırdayamadım… sanki biri bizi izledi.', 'Gözleri… kıpkırmızıydı.'];
const KDR_SAY_LIGHT = 'Bir tek ışıklı olan yürüyordu…';
function kdrReact() {
  try {
    if (typeof me === 'undefined' || typeof W === 'undefined' || !W || !W.npcs) return;
    const mh = n => typeof isMehlika === 'function' && isMehlika(n);
    const near = Object.values(W.npcs).filter(s => s && s.map === me.map)
      .map(s => [s, Math.hypot((s.rx ?? s.x) - me.x, (s.ry ?? s.y) - me.y)]).filter(([, d]) => d < 16)
      .sort((a, b) => a[1] - b[1]).slice(0, 3).map(([s]) => s);
    if (!near.length) return;
    const lines = [...KDR_SAY].sort(() => Math.random() - .5);
    const light = mh(me.name) || Object.values(typeof others !== 'undefined' ? others : {}).some(p => p && p.map === me.map && mh(p.name));
    if (light) lines.splice(near.length > 1 ? 1 : 0, 0, KDR_SAY_LIGHT);
    near.forEach((s, i) => setTimeout(() => { s.say = { text: lines[i], until: Date.now() + 2900 }; }, 300 + i * 2700));   // sırayla: balonlar üst üste binmesin
  } catch (e) { }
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
  // (Gölge Anı: yalnızca o maden katındaki canavarlar donar)
  const frozenNow = now => KDR.fz ? KDR.fzNow : (KGB.mfz && KGB.mfz.until > performance.now() && typeof me !== 'undefined' && me.map === KGB.mfz.map) ? KGB.mfz.at : now;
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

// lite: madendeki Gölge Anı (başlık kartı yok, kimse donmaz, karanlık daha hafif; canavarları KGB donduruyor)
function kdrPlay(p, opt) {
  const lite = !!(opt && opt.lite);
  if (document.getElementById('kdr')) return;
  const d = document.createElement('div'); d.id = 'kdr'; d.setAttribute('data-notl', ''); d.setAttribute('aria-hidden', 'true');
  d.style.cssText = 'position:fixed;inset:0;z-index:9490;pointer-events:none;contain:strict';
  const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; d.appendChild(c);
  // gözler ayrı, tam çözünürlüklü katmanda: karanlığın ve gri süzgecin üstünde kıpkırmızı yanar
  const ec = document.createElement('canvas'); ec.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; d.appendChild(ec);
  const g = c.getContext('2d'), eg = ec.getContext('2d'), FOG = kdrFog(), R = Math.random, RES = .5;
  // başlık kartı: "DERİNLERDEN BİR GÖLGE" ve oyuncunun adı (ad kullanıcıdan gelir: yalnızca textContent ile yazılır)
  kdrCss();
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const tEl = el('div', 'kdrT'), cap = el('div', 'kdrCap'), nameEl = el('div', 'kdrName'), rule = el('div', 'kdrRule'), gem = el('b');
  cap.append(el('i'), el('span', '', typeof EN === 'function' && EN() ? 'A SHADOW FROM THE DEPTHS' : 'DERİNLERDEN BİR GÖLGE'), el('i'));
  const letters = [...String(p.name || 'Kadir').trim().toLocaleUpperCase('tr')].slice(0, 16).map(ch => nameEl.appendChild(el('span', '', ch === ' ' ? ' ' : ch)));
  rule.append(el('i'), gem, el('i')); tEl.append(cap, nameEl, rule); if (!lite) d.appendChild(tEl);
  const capL = [...cap.querySelectorAll('i')], ruleL = [...rule.querySelectorAll('i')];
  let Wv = 0, Hv = 0, px = 0, py = 0, pk = 3, dpr = 1, S = 1, tW = 0;
  const layout = () => {
    Wv = innerWidth; Hv = innerHeight; c.width = Math.max(1, Math.round(Wv * RES)); c.height = Math.max(1, Math.round(Hv * RES)); g.setTransform(RES, 0, 0, RES, 0, 0);
    dpr = Math.min(2, devicePixelRatio || 1); ec.width = Math.max(1, Math.round(Wv * dpr)); ec.height = Math.max(1, Math.round(Hv * dpr)); eg.setTransform(dpr, 0, 0, dpr, 0, 0);
    S = Math.max(.58, Math.min(1.15, Wv / 900, Hv / 640)); d.style.setProperty('--S', S.toFixed(3));
    // uzun adlar ekrana sığsın; kartın genişliği (harf aralığı en açıkken) bir kez ölçülür
    if (d.isConnected) {
      const ls = nameEl.style.letterSpacing; nameEl.style.fontSize = ''; nameEl.style.letterSpacing = '.18em';
      const nw = nameEl.getBoundingClientRect().width; if (nw > Wv * .9) nameEl.style.fontSize = (78 * S * Wv * .9 / nw).toFixed(1) + 'px';
      nameEl.style.letterSpacing = '.62em'; tW = tEl.getBoundingClientRect().width; nameEl.style.letterSpacing = ls;
    }
  };
  // karakterin ekrandaki yeri (yürürse sis açıklığı onunla kayar)
  const where = () => {
    let x = Wv / 2, y = Hv / 2;
    if (typeof me !== 'undefined' && p.map === me.map && typeof camX === 'number' && typeof camY === 'number') try {
      const k = Z / (cv.width / innerWidth), qx = p === me ? p.x : (p.rx ?? p.x), qy = p === me ? p.y : (p.ry ?? p.y);
      const sx = (qx * T - camX) * k, sy = (qy * T - 8 - camY) * k;
      if (isFinite(sx) && isFinite(sy)) { x = sx; y = sy; pk = k; }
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
    if (!lite) kdrFreeze(t >= .3 && t < KDR_HOLD + .3);   // zaman: gölge yayılınca durur, renkler dönerken akmaya başlar
    // dünya: renk solar, siyah beyaza döner
    if (on > .002) setF(`${base} grayscale(${on.toFixed(3)}) brightness(${(1 - (lite ? .1 : .3) * on - .14 * dip).toFixed(3)}) contrast(${(1 + .2 * on).toFixed(3)})`.trim());
    else if (mine !== null) setF(base);
    where();
    g.clearRect(0, 0, Wv, Hv);
    const D = Math.hypot(Wv, Hv) / 2, M = Math.min(Wv, Hv), cx = Wv / 2, cy = Hv / 2, dk = dip * .3 * Math.min(1, t * 6), S = M / 700;
    const far = Math.hypot(Math.max(px, Wv - px), Math.max(py, Hv - py));   // Kadir'den en uzak köşe
    // karartma: Kadir'in çevresi biraz açık kalır, gerisi koyulaşır
    const vg = g.createRadialGradient(px, py, M * .07, px, py, D * 1.15);
    const dv = lite ? .38 : 1;
    vg.addColorStop(0, `rgba(0,0,0,${((.1 * on + dk) * dv).toFixed(3)})`);
    vg.addColorStop(.35, `rgba(2,2,4,${((.3 * on + dk) * dv).toFixed(3)})`);
    vg.addColorStop(1, `rgba(0,0,2,${Math.min(1, (.66 * on + dk) * dv).toFixed(3)})`);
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
      g.globalAlpha = f.al * Math.min(1, ci * 1.4) * (lite ? .45 : 1);
      g.save(); g.translate(cx + Math.cos(f.a) * Wv * .5 * r, cy + Math.sin(f.a) * Hv * .5 * r); g.rotate(f.rot); g.drawImage(f.im, -sz / 2, -sz / 2, sz, sz); g.restore();
    }
    // havada süzülen kül
    g.fillStyle = '#8d8d96';
    for (const a of ash) {
      a.y -= a.vy * dt; if (a.y < -.02) { a.y = 1.02; a.x = R(); }
      g.globalAlpha = a.a * on; g.fillRect((a.x + Math.sin(t * 1.3 + a.sw) * .012) * Wv, a.y * Hv, a.s, a.s);
    }
    g.globalAlpha = 1;
    // başlık kartı: harfler dumanın içinden belirir, gölge dağılmadan önce yukarı süzülüp kaybolur
    const tOut = mkInOut(mk01(t, KDR_HOLD - .75, KDR_HOLD + .05));
    if (!lite && t > .9 && tOut < 1) {
      const half = tW / 2 + 8, lx = half * 2 < Wv ? Math.max(half, Math.min(Wv - half, px)) : Wv / 2;
      tEl.style.left = lx.toFixed(1) + 'px'; tEl.style.top = Math.max(8, Math.min(Hv - 136 * S, py + 20 * pk + 24 * S)).toFixed(1) + 'px';
      tEl.style.opacity = (1 - tOut).toFixed(3); tEl.style.transform = `translate(-50%, ${(-tOut * 12 * S).toFixed(1)}px)`;
      const ck = mkOut3(mk01(t, .95, 1.5)); cap.style.opacity = ck.toFixed(3); cap.style.transform = `translateY(${((1 - ck) * 8 * S).toFixed(1)}px)`;
      const lk = mkOut3(mk01(t, 1.05, 1.8)); capL.forEach(e => e.style.transform = `scaleX(${lk.toFixed(3)})`);
      nameEl.style.letterSpacing = mkLerp(.62, .18, mkOutExpo(mk01(t, 1.1, 2.8))).toFixed(3) + 'em';
      letters.forEach((s, i) => {
        const k = mkOut3(mk01(t, 1.15 + i * .06, 1.8 + i * .06));
        s.style.opacity = k.toFixed(3); s.style.transform = `translateY(${((1 - k) * 12 * S).toFixed(1)}px)`; s.style.filter = k < 1 ? `blur(${((1 - k) * 7 * S).toFixed(1)}px)` : '';
      });
      const rk = mkOut3(mk01(t, 1.6, 2.4)), gk = mk01(t, 1.95, 2.35);
      ruleL.forEach(e => e.style.transform = `scaleX(${rk.toFixed(3)})`); rule.style.opacity = Math.min(1, rk * 2).toFixed(3);
      gem.style.transform = `rotate(45deg) scale(${(gk > 0 ? mkBack(gk) : 0).toFixed(3)})`; gem.style.opacity = (.78 + .22 * Math.sin(now / 55) * Math.sin(now / 137)).toFixed(3);
    } else if (tEl.style.opacity !== '0') tEl.style.opacity = '0';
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

// başlık kartının görünümü (Mehlika'nınkiyle aynı düzen; altın yerine çelik gri ve kızıl parıltı)
function kdrCss() {
  if (document.getElementById('kdrCss')) return;
  const s = document.createElement('style'); s.id = 'kdrCss';
  s.textContent = `
#kdr .kdrT { position: absolute; left: 50%; top: 0; width: max-content; transform: translateX(-50%); text-align: center; white-space: nowrap; font-family: "Pixelify Sans", system-ui, sans-serif; opacity: 0; }
#kdr .kdrCap { display: flex; align-items: center; justify-content: center; gap: calc(var(--S) * 14px); font-size: calc(var(--S) * 14px); font-weight: 600; letter-spacing: .42em; color: #cfcfd8; opacity: 0;
  text-shadow: 0 1px 0 #000, 0 0 12px rgba(220, 24, 24, .6); }
#kdr .kdrCap span { margin-right: -.42em; }
#kdr .kdrCap i { display: block; height: 1px; width: calc(var(--S) * 64px); background: linear-gradient(90deg, rgba(170, 24, 24, 0), #c4282b); transform-origin: 100% 50%; transform: scaleX(0); }
#kdr .kdrCap i:last-child { background: linear-gradient(270deg, rgba(170, 24, 24, 0), #c4282b); transform-origin: 0 50%; }
#kdr .kdrName { font-size: calc(var(--S) * 78px); font-weight: 700; line-height: 1.08; margin-top: calc(var(--S) * 4px); letter-spacing: .62em; padding-left: .18em;
  filter: drop-shadow(0 calc(var(--S) * 3px) 0 #000) drop-shadow(0 0 calc(var(--S) * 16px) rgba(214, 18, 18, .55)); }
#kdr .kdrName span { display: inline-block; opacity: 0; color: transparent; -webkit-background-clip: text; background-clip: text;
  background-image: linear-gradient(180deg, #f4f4f8 0%, #c2c5cf 36%, #5f6372 54%, #a3a7b4 72%, #3b3e4a 100%); }
#kdr .kdrRule { display: flex; align-items: center; justify-content: center; gap: calc(var(--S) * 10px); margin-top: calc(var(--S) * 8px); opacity: 0; }
#kdr .kdrRule i { display: block; height: 1px; width: calc(var(--S) * 130px); background: linear-gradient(90deg, rgba(140, 140, 156, 0), #9a9aaa); transform-origin: 100% 50%; transform: scaleX(0); }
#kdr .kdrRule i:last-child { background: linear-gradient(270deg, rgba(140, 140, 156, 0), #9a9aaa); transform-origin: 0 50%; }
#kdr .kdrRule b { display: block; width: calc(var(--S) * 7px); height: calc(var(--S) * 7px); background: #ff2a22; transform: rotate(45deg) scale(0); box-shadow: 0 0 calc(var(--S) * 10px) rgba(255, 34, 24, .95); }`;
  document.head.appendChild(s);
}

// ---- hikâye: madenin 25. katında dedenin kayıp günlük sayfası (mührün iki bekçisi: Gölge ve Işık) ----
const KDR_PAGE = 'Babam anlatırdı: mührün iki bekçisi varmış. Biri derinlerin gölgesi; o uyanınca zaman durur, cinler bile kıpırdayamaz. Öbürü gökten inen ışık; gölge ona dokunamaz, zaman dursa da o yürür. Torunum, gözleri kızıl yanan kara bir gölge görürsen korkma. Her gölge Halka\'dan değildir.';
const KDR_DEPTH = 25;
// madende sayfanın bulunduğu an: yalnız sen, meşale ve karanlıkta bir an yanıp sönen iki kızıl göz
function kdrMineScene(g, t, now) {
  const W2 = 320, H = 180, me2 = (typeof me !== 'undefined' && me && me.look) || DEFAULT_LOOK;
  const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#0c0a11'); sk.addColorStop(1, '#1e1722'); g.fillStyle = sk; g.fillRect(0, 0, W2, H);
  for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? '#211a25' : '#2a212e'; g.fillRect((i * 47) % W2, (i * 29) % 110, 16 + (i * 7) % 12, 9 + (i * 5) % 6); }
  for (const [x, y, s] of [[22, 66, 1], [92, 40, .8], [238, 58, 1.1], [300, 92, .9]]) {   // duvardaki mor kristaller (mührün ışığı burada da sızıyor)
    g.fillStyle = `rgba(150,70,220,${.5 + .2 * Math.sin(now / 500 + x)})`; g.beginPath(); g.moveTo(x, y - 9 * s); g.lineTo(x + 4 * s, y); g.lineTo(x - 4 * s, y); g.fill();
    g.fillStyle = 'rgba(210,170,255,.6)'; g.fillRect(x - 1, y - 6 * s, 1, 4 * s);
  }
  g.fillStyle = '#2b222e'; g.fillRect(0, 130, W2, 50); g.fillStyle = '#3a2f3d'; g.fillRect(0, 130, W2, 2);
  for (let i = 0; i < 12; i++) { g.fillStyle = '#231b26'; g.fillRect((i * 61) % W2, 138 + (i * 13) % 36, 6, 3); }
  const fl = .7 + .3 * Math.sin(now / 90) * Math.sin(now / 37), gr = g.createRadialGradient(60, 92, 0, 60, 92, 140);
  gr.addColorStop(0, `rgba(255,160,70,${(.32 * fl).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,160,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, W2, H);
  g.fillStyle = '#5a3e26'; g.fillRect(58, 84, 4, 20); g.fillStyle = fl > .82 ? '#ffd23a' : '#ff8a2a'; g.fillRect(56, 77, 8, 8);
  g.drawImage(charSpr(me2, 2, 0), 148, 114, 32, 48);
  // kayanın dibine sıkışmış sararmış sayfa: parıldar
  g.fillStyle = '#4a3c46'; g.fillRect(196, 150, 22, 10); g.fillStyle = '#e8d6a4'; g.fillRect(190, 154, 10, 7); g.fillStyle = '#c9b27a'; g.fillRect(190, 160, 10, 1);
  const tw = Math.max(0, Math.sin(now / 260)); g.fillStyle = `rgba(255,248,210,${(.9 * tw).toFixed(3)})`; g.fillRect(194, 151, 1, 3); g.fillRect(193, 152, 3, 1);
  // karanlığın derinliğinde iki kızıl göz bir an belirip kaybolur
  const ph = (now / 1000) % 5.5, ea = mk01(ph, 1.6, 2.1) * (1 - mk01(ph, 2.9, 3.3));
  if (ea > 0 && !(ph > 2.45 && ph < 2.55)) {
    g.fillStyle = `rgba(255,40,30,${(.85 * ea).toFixed(3)})`; g.fillRect(282, 104, 2, 1); g.fillRect(288, 104, 2, 1);
    const eg = g.createRadialGradient(286, 104, 0, 286, 104, 10); eg.addColorStop(0, `rgba(255,40,30,${(.25 * ea).toFixed(3)})`); eg.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = eg; g.fillRect(274, 94, 24, 20);
  }
  const vg = g.createRadialGradient(150, 110, 60, 160, 100, 230); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W2, H);
}
// günlük sayfası: deden kenarına iki bekçiyi çizmiş (kızıl gözlü gölge ve kanatlı ışık), altlarında mührün halkası
function kdrPageArt() {
  if (kdrPageArt.c) return kdrPageArt.c;
  const base = { g: 'm', skin: '#f3c391', hs: 'short', hair: '#2a2a2a', shirt: '#3a3a3a', pants: '#262626', dress: false, hat: null };
  const sil = kdrSil(charSpr(base, 0, 0), KDR_LV, 0);
  const lite = charSpr({ g: 'f', skin: '#f6d2a8', hs: 'long', hair: '#f2e2a6', shirt: '#ffffff', pants: '#f4f0e6', dress: true, hat: null }, 0, 0);
  const ang = document.createElement('canvas'); ang.width = 32; ang.height = 48; const a = ang.getContext('2d');
  a.drawImage(lite, 0, 0); a.globalCompositeOperation = 'source-atop'; a.fillStyle = 'rgba(255,250,232,.5)'; a.fillRect(0, 0, 32, 48);
  return (kdrPageArt.c = { sil, eyes: kdrEyeOf.get(sil) || [], ang });
}
function kdrPageScene(g, t, now) {
  const W2 = 320, H = 180, A = kdrPageArt(), fa = mk01(t, 0, .8);
  const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#2c1d12'); sk.addColorStop(1, '#130b05'); g.fillStyle = sk; g.fillRect(0, 0, W2, H);
  // yırtık kenarlı sararmış kâğıt
  g.fillStyle = '#ecdcae'; g.beginPath(); g.moveTo(36, 10); g.lineTo(284, 10);
  for (let y = 10; y <= 170; y += 8) g.lineTo(284 - ((y * 13) % 7), y);
  g.lineTo(36, 170); g.closePath(); g.fill();
  g.fillStyle = '#dcc690'; g.fillRect(36, 10, 248, 3); g.fillRect(36, 167, 244, 3);
  for (const [x, y, r] of [[70, 150, 14], [250, 40, 18], [150, 30, 9]]) { const st = g.createRadialGradient(x, y, 0, x, y, r); st.addColorStop(0, 'rgba(150,110,50,.22)'); st.addColorStop(1, 'rgba(150,110,50,0)'); g.fillStyle = st; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.fillStyle = 'rgba(110,80,50,.55)'; for (let y = 20; y < 36; y += 6) g.fillRect(50, y, 200 - ((y * 11) % 50), 1);
  g.save(); g.globalAlpha = fa; g.imageSmoothingEnabled = false;
  // mührün halkası: iki bekçinin ayağının altında
  g.strokeStyle = 'rgba(80,52,28,.75)'; g.lineWidth = 1;
  for (const [rx, ry] of [[78, 15], [56, 10]]) { g.beginPath(); g.ellipse(152, 140, rx, ry, 0, 0, 7); g.stroke(); }
  for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283; g.fillStyle = 'rgba(80,52,28,.7)'; g.fillRect(152 + Math.cos(an) * 67 - 1, 140 + Math.sin(an) * 12.5 - 1, 2, 2); }
  // gölge: kara silüet, çevresinde mürekkep dumanı, kızıl gözler
  g.strokeStyle = 'rgba(30,18,10,.45)'; g.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) { const ox = 96 + Math.sin(i * 1.7) * 26, b = 136 - i * 4; g.beginPath(); g.moveTo(ox, b); for (let k = 1; k <= 8; k++) g.lineTo(ox + Math.sin(k * .9 + now / 700 + i) * 5, b - k * 9); g.stroke(); }
  g.drawImage(A.sil, 64, 42, 64, 96);
  const fl = .8 + .2 * Math.sin(now / 70) * Math.sin(now / 160);
  for (const [ex, ey] of A.eyes) {
    const x = 64 + (ex + .5) * 2, y = 42 + (ey + .5) * 2, rg = g.createRadialGradient(x, y, 0, x, y, 7);
    rg.addColorStop(0, `rgba(255,40,30,${(.4 * fl).toFixed(3)})`); rg.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = rg; g.fillRect(x - 7, y - 7, 14, 14);
  }
  // ışık: kanatlı, haleli, soluk altın parıltılı figür
  const cx = 208, lg = g.createRadialGradient(cx, 86, 0, cx, 86, 62); lg.addColorStop(0, 'rgba(255,232,160,.42)'); lg.addColorStop(1, 'rgba(255,232,160,0)'); g.fillStyle = lg; g.fillRect(cx - 62, 24, 124, 124);
  if (typeof mhkPixWing === 'function') {
    const w = mhkPixWing(), fold = 1 - .08 * (1 + Math.sin(now / 260)) / 2;
    for (const s of [-1, 1]) { g.save(); g.translate(cx + s * 6, 88); g.scale(-s * fold, 1); g.drawImage(w, -64, -16, 64, 56); g.restore(); }
  }
  g.drawImage(A.ang, cx - 32, 42, 64, 96);
  g.strokeStyle = '#d9a72e'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(cx, 50 + Math.sin(now / 320), 12, 3.5, 0, 0, 7); g.stroke();
  g.restore();
  // dedenin titrek el yazısı (alt satır) ve mum ışığı
  g.fillStyle = 'rgba(90,60,35,.6)'; g.fillRect(96, 158, 128, 1); g.fillRect(112, 162, 96, 1);
  g.fillStyle = '#ffd27a'; g.globalAlpha = .12 + .08 * Math.sin(now / 300); g.fillRect(0, 0, W2, H); g.globalAlpha = 1;
}
// Muhtar Hasan'ın anlattığı efsane, masal resmi gibi: tepenin altında mühür, derinlerden yükselen Gölge, gökten inen Işık
function kdrLegendScene(g, t, now) {
  const W2 = 320, H = 180, A = kdrPageArt(), GY = 100;
  g.save(); g.imageSmoothingEnabled = false;
  const sk = g.createLinearGradient(0, 0, 0, GY); sk.addColorStop(0, '#0a0918'); sk.addColorStop(1, '#241b3c'); g.fillStyle = sk; g.fillRect(0, 0, W2, GY);
  for (let i = 0; i < 34; i++) { g.fillStyle = `rgba(255,255,255,${(.2 + .5 * Math.abs(Math.sin(now / 800 + i * 1.3))).toFixed(3)})`; g.fillRect((i * 89) % W2, (i * 41) % 80, 1, 1); }
  // Yeşiltepe ve üstündeki köy
  g.fillStyle = '#152c1d'; g.beginPath(); g.moveTo(0, GY + 1); g.quadraticCurveTo(80, 58, 160, 60); g.quadraticCurveTo(240, 62, 320, GY + 1); g.fill();
  for (const [x, y] of [[118, 66], [138, 62], [162, 61], [184, 63]]) {
    g.fillStyle = '#0c1a11'; g.fillRect(x, y - 7, 11, 7); g.beginPath(); g.moveTo(x - 2, y - 7); g.lineTo(x + 5.5, y - 12); g.lineTo(x + 13, y - 7); g.fill();
    g.fillStyle = Math.sin(now / 500 + x) > -.6 ? '#ffcf6a' : '#c89a40'; g.fillRect(x + 4, y - 5, 2, 2);
  }
  // yerin altı: toprak katmanları, köyden mühre inen maden yolu
  const ug = g.createLinearGradient(0, GY, 0, H); ug.addColorStop(0, '#2b1e17'); ug.addColorStop(1, '#0f0a08'); g.fillStyle = ug; g.fillRect(0, GY, W2, H - GY);
  g.fillStyle = 'rgba(70,50,38,.7)';
  for (let k = 0; k < 4; k++) for (let x = 0; x < W2; x += 3) g.fillRect(x, GY + 14 + k * 16 + Math.round(Math.sin(x / 23 + k * 1.7) * 2), 3, 1);
  g.fillStyle = '#2f5a2a'; g.fillRect(0, GY, W2, 2);
  g.fillStyle = '#4a3626'; for (let y = GY + 3; y < 150; y += 5) g.fillRect(159, y, 2, 3);
  // mühür: mor ışıkla nabız gibi atan halka
  const pulse = .6 + .4 * Math.sin(now / 420), sx = 160, sy = 160, sg = g.createRadialGradient(sx, sy, 0, sx, sy, 60);
  sg.addColorStop(0, `rgba(170,80,255,${(.38 * pulse).toFixed(3)})`); sg.addColorStop(1, 'rgba(170,80,255,0)'); g.fillStyle = sg; g.fillRect(sx - 60, sy - 60, 120, 120);
  g.strokeStyle = `rgba(206,130,255,${(.6 + .3 * pulse).toFixed(3)})`; g.lineWidth = 1;
  for (const [rx, ry] of [[34, 7], [24, 5]]) { g.beginPath(); g.ellipse(sx, sy, rx, ry, 0, 0, 7); g.stroke(); }
  g.fillStyle = '#e6c4ff'; for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283 + now / 2000; g.fillRect(Math.round(sx + Math.cos(an) * 29), Math.round(sy + Math.sin(an) * 6), 2, 1); }
  // Gölge Bekçisi: derinlerdeki oyuktan yükselir
  const rise = mkOut3(mk01(t, .2, 1.8)), off = Math.round((1 - rise) * 22), fl = .8 + .2 * Math.sin(now / 70) * Math.sin(now / 160);
  g.fillStyle = '#080505'; g.beginPath(); g.ellipse(72, 138, 30, 27, 0, 0, 7); g.fill();
  g.save(); g.beginPath(); g.ellipse(72, 138, 30, 27, 0, 0, 7); g.clip();
  g.strokeStyle = 'rgba(120,120,135,.35)'; g.lineWidth = 1;
  for (let i = 0; i < 4; i++) { const ox = 60 + i * 8; g.beginPath(); g.moveTo(ox, 164); for (let k = 1; k <= 6; k++) g.lineTo(ox + Math.sin(k * .9 + now / 600 + i) * 4, 164 - k * 9); g.stroke(); }
  g.globalAlpha = rise; g.drawImage(A.sil, 56, 112 + off, 32, 48);
  for (const [ex, ey] of A.eyes) {
    const x = 56 + ex + .5, y = 112 + off + ey + .5, rg = g.createRadialGradient(x, y, 0, x, y, 5);
    rg.addColorStop(0, `rgba(255,40,30,${(.55 * fl).toFixed(3)})`); rg.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = rg; g.fillRect(x - 5, y - 5, 10, 10);
  }
  g.restore();
  // Işık: gökten bir ışık sütunuyla iner
  const desc = mkOut3(mk01(t, .6, 2.2)), cx = 250, top = Math.round(20 - (1 - desc) * 34);
  const bm = g.createLinearGradient(0, 0, 0, GY); bm.addColorStop(0, `rgba(255,240,190,${(.05 * desc).toFixed(3)})`); bm.addColorStop(1, `rgba(255,240,190,${(.22 * desc).toFixed(3)})`);
  g.fillStyle = bm; g.beginPath(); g.moveTo(cx - 8, 0); g.lineTo(cx + 8, 0); g.lineTo(cx + 26, GY - 18); g.lineTo(cx - 26, GY - 18); g.fill();
  const lg = g.createRadialGradient(cx, top + 24, 0, cx, top + 24, 44); lg.addColorStop(0, `rgba(255,236,170,${(.42 * desc).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = lg; g.fillRect(cx - 44, top - 20, 88, 88);
  g.globalAlpha = desc;
  if (typeof mhkPixWing === 'function') {
    const w = mhkPixWing(), fold = [1, .9, .8, .9][Math.floor(now / 160) % 4];
    for (const s of [-1, 1]) { g.save(); g.translate(cx + s * 3, top + 21); g.scale(-s * fold, 1); g.drawImage(w, -32, -8, 32, 28); g.restore(); }
  }
  g.drawImage(A.ang, cx - 16, top, 32, 48);
  g.strokeStyle = '#ffe9a0'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, top + 3 + Math.sin(now / 300) * .6, 6, 1.8, 0, 0, 7); g.stroke();
  g.globalAlpha = 1;
  // iki bekçi de gelince mühürle aralarında ince bağlar belirir
  const bk = mk01(t, 2.2, 3.2);
  if (bk > 0) {
    g.fillStyle = `rgba(180,40,40,${(.55 * bk).toFixed(3)})`; for (let i = 0; i <= 10; i++) g.fillRect(Math.round(mkLerp(92, 126, i / 10)), Math.round(mkLerp(150, 160, i / 10)), 1, 1);
    g.fillStyle = `rgba(255,226,150,${(.6 * bk).toFixed(3)})`; for (let i = 0; i <= 22; i++) g.fillRect(Math.round(mkLerp(246, 194, i / 22)), Math.round(mkLerp(70, 158, i / 22)), 1, 1);
  }
  // masal resmi çerçevesi ve sıcak eski renk
  g.fillStyle = 'rgba(255,200,120,.06)'; g.fillRect(0, 0, W2, H);
  g.strokeStyle = 'rgba(216,184,120,.55)'; g.lineWidth = 1; g.strokeRect(4.5, 4.5, W2 - 9, H - 9);
  g.fillStyle = 'rgba(216,184,120,.8)'; for (const [x, y] of [[4, 4], [W2 - 6, 4], [4, H - 6], [W2 - 6, H - 6]]) g.fillRect(x, y, 2, 2);
  g.restore();
}
const KDR_HASAN_HINT = 'Kayıp sayfayı Muhtar Hasan\'a göster';
addEventListener('load', () => {
  if (typeof PAGES !== 'undefined' && !PAGES.some(p => p.at === 'gb25')) PAGES.push({ at: 'gb25', n: 'Kayıp Sayfa', t: KDR_PAGE });
  if (typeof SCENES !== 'undefined') SCENES.gb25 = [
    { bg: 'gbmine', lines: [['', 'Madenin 25. katı. Meşalelerin ışığı burada bile zor yetiyor.'], ['', 'Bir kayanın dibine sıkışmış, sararmış bir kâğıt parçası gözüne çarptı.'], ['', 'Dedenin el yazısı… Bu, günlükten koparılmış kayıp bir sayfa!']] },
    { bg: 'gbpage', lines: [['📜 Günlük · Kayıp Sayfa', KDR_PAGE], ['', 'Sayfanın kenarına deden iki şey çizmişti: kızıl gözlü bir gölge ve kanatlı, ışıklı bir figür.'], ['', 'Altına titrek harflerle tek bir satır eklemişti: "Gölgeden korkma. Işığı bekle."'], ['', 'Bu çizimleri köyde tanıyan biri varsa, o da Muhtar Hasan\'dır.']] },
  ];
  // Muhtar Hasan efsaneyi anlatır (sayfa bulunduktan sonra onunla konuşunca)
  const H = 'Muhtar Hasan';
  if (typeof SCENES !== 'undefined') SCENES.gbh = [
    { bg: 'roomnight', who: 'hasan', lines: [[H, 'Osman\'ın sayfası… Şu çizimleri yıllardır görmemiştim. Ninem anlatırdı bunları.'], [H, 'Otur evlat. Bu köyde artık kimsenin hatırlamadığı bir hikâye var.']] },
    { bg: 'gblegend', lines: [
      [H, 'Çok eskiden, Yeşiltepe daha köy bile değilken, cinler yerin altından taşarmış.'],
      [H, 'İlk ihtiyarlar madenin dibine bir mühür vurmuş. Ama mühür tek başına durmaz; bekçi ister.'],
      [H, 'Birinci bekçi derinlerden gelir: gölgeden bir beden, kor gibi kızıl gözler. Ona Gölge Bekçisi derler.'],
      [H, 'O uyanınca zaman durur. Kuş havada, su akarken donar. Cinler kıpırdayamaz, ayinler yarım kalır.'],
      [H, 'İkinci bekçi gökten iner: kanatlı, ışıktan bir misafir. Gölge ona dokunamaz; zaman dursa da o yürür.'],
      [H, 'Biri cinleri durdurur, öbürü yolu gösterir. İkisi bir aradayken mühür çatlamaz, derlerdi.'],
    ] },
    { bg: 'roomnight', who: 'hasan', lines: [[H, 'Kara Halka bu hikâyeyi bilir. Gölge\'den korkarlar; gelişini kötüye yorarlar.'], [H, 'Bir gün her şey kararır da zaman durursa korkma evlat. Gölge Bekçisi uyanmış demektir.'], [H, 'Osman haklıymış: her gölge Halka\'dan değildir.']] },
  ];
  if (typeof drawScene === 'function') {
    const ods = drawScene;
    drawScene = function (g, sc, t, now) {
      if (sc && sc.bg === 'gbmine') return kdrMineScene(g, t, now);
      if (sc && sc.bg === 'gbpage') return kdrPageScene(g, t, now);
      if (sc && sc.bg === 'gblegend') return kdrLegendScene(g, t, now);
      return ods(g, sc, t, now);
    };
  }
  // sunucu: sayfa bulunduktan sonra Muhtar Hasan'la konuşan efsaneyi dinler (sahne herkese oynar)
  if (typeof npcAction === 'function') {
    const oa = npcAction;
    npcAction = function (pid, a, r) {
      oa(pid, a, r);
      try {
        const S = W && W.story;
        if (a && a.k === 'talk' && a.npc === 'hasan' && r && r.dlg && S && S.ev.includes('gb25') && !S.ev.includes('gbh') && !(typeof npcAsleep === 'function' && npcAsleep('hasan'))) {
          S.ev.push('gbh'); dirty = true;
          r.dlg.text = 'Bu… Osman\'ın el yazısı! Şu çizimler… Gel evlat, otur şöyle. Sana bir hikâye anlatacağım.';
        }
      } catch (e) { }
    };
  }
  // hikâye kutusu: sayfa bulunup henüz Hasan'a gösterilmediyse küçük bir hatırlatma
  if (typeof updateStoryBox === 'function') {
    const ob = updateStoryBox;
    updateStoryBox = function () {
      ob();
      try {
        const b = document.getElementById('storyBox'); if (!b) return;
        const S = W && W.story, want = !!(S && S.ev.includes('gb25') && !S.ev.includes('gbh')), h = b.querySelector('.kdrHint');
        if (want && !h) { const d = document.createElement('div'); d.className = 'kdrHint'; d.textContent = '▫️ ' + KDR_HASAN_HINT; b.appendChild(d); }
        else if (!want && h) h.remove();
      } catch (e) { }
    };
  }
  // sunucu: biri 25. kata indiğinde sayfa bulunur (daha önce inmiş olanlar da bir sonraki girişte bulur)
  if (typeof storyTick === 'function') {
    const ot = storyTick;
    storyTick = function () {
      ot();
      try { if (role === 'host' && W && W.story && (W.deepest || 0) >= KDR_DEPTH && !W.story.ev.includes('gb25')) { W.story.ev.push('gb25'); dirty = true; } } catch (e) { }
    };
  }
  if (typeof L10N_UI !== 'undefined') Object.assign(L10N_UI, {
    'Bir an her şey karardı, gördün mü?': 'Everything went dark for a moment, did you see?',
    'Üşüdüm birden… zaman durmuş gibiydi.': 'I suddenly felt cold… as if time had stopped.',
    'Dedem anlatırdı… Gölge Bekçisi!': 'My grandpa used to tell of it… the Shadow Warden!',
    'Kıpırdayamadım… sanki biri bizi izledi.': "I couldn't move… as if something was watching us.",
    'Gözleri… kıpkırmızıydı.': 'Its eyes… they were blood red.',
    [KDR_SAY_LIGHT]: 'Only the glowing one kept walking…',
    'Madenin 25. katı. Meşalelerin ışığı burada bile zor yetiyor.': 'Floor 25 of the mine. Even the torchlight barely reaches this deep.',
    'Bir kayanın dibine sıkışmış, sararmış bir kâğıt parçası gözüne çarptı.': 'A yellowed scrap of paper wedged under a rock catches your eye.',
    'Dedenin el yazısı… Bu, günlükten koparılmış kayıp bir sayfa!': "Grandpa's handwriting… It's a lost page torn from his journal!",
    'Günlük · Kayıp Sayfa': 'Journal · Lost Page', 'Kayıp Sayfa': 'Lost Page',
    [KDR_PAGE]: 'My father used to say the seal had two wardens. One is the shadow of the depths; when it wakes, time stops and even the jinn cannot move. The other is the light that descends from the sky; the shadow cannot touch it, and it keeps walking even when time stands still. Grandchild, if you ever see a black shadow with burning red eyes, do not be afraid. Not every shadow belongs to the Ring.',
    'Sayfanın kenarına deden iki şey çizmişti: kızıl gözlü bir gölge ve kanatlı, ışıklı bir figür.': 'In the margin, Grandpa had sketched two things: a shadow with red eyes and a winged figure of light.',
    'Altına titrek harflerle tek bir satır eklemişti: "Gölgeden korkma. Işığı bekle."': 'Beneath them, in shaky letters, a single line: "Do not fear the shadow. Wait for the light."',
    'Bu çizimleri köyde tanıyan biri varsa, o da Muhtar Hasan\'dır.': 'If anyone in the village knows these drawings, it is Mayor Hasan.',
    [KDR_HASAN_HINT]: 'Show the lost page to Mayor Hasan',
    'Bu… Osman\'ın el yazısı! Şu çizimler… Gel evlat, otur şöyle. Sana bir hikâye anlatacağım.': "This… is Osman's handwriting! These drawings… Come, sit down. I have a story to tell you.",
    'Osman\'ın sayfası… Şu çizimleri yıllardır görmemiştim. Ninem anlatırdı bunları.': "Osman's page… I haven't seen these drawings in years. My grandmother used to tell of them.",
    'Otur evlat. Bu köyde artık kimsenin hatırlamadığı bir hikâye var.': 'Sit down. There is a story in this village that no one remembers anymore.',
    'Çok eskiden, Yeşiltepe daha köy bile değilken, cinler yerin altından taşarmış.': 'Long ago, before Yeşiltepe was even a village, jinn would pour out from under the earth.',
    'İlk ihtiyarlar madenin dibine bir mühür vurmuş. Ama mühür tek başına durmaz; bekçi ister.': 'The first elders set a seal at the bottom of the mine. But a seal cannot hold on its own; it needs wardens.',
    'Birinci bekçi derinlerden gelir: gölgeden bir beden, kor gibi kızıl gözler. Ona Gölge Bekçisi derler.': 'The first warden comes from the depths: a body of shadow, eyes red as embers. They call it the Shadow Warden.',
    'O uyanınca zaman durur. Kuş havada, su akarken donar. Cinler kıpırdayamaz, ayinler yarım kalır.': 'When it wakes, time stops. Birds freeze in the air, water freezes mid-flow. The jinn cannot move, and the rituals are left unfinished.',
    'İkinci bekçi gökten iner: kanatlı, ışıktan bir misafir. Gölge ona dokunamaz; zaman dursa da o yürür.': 'The second warden descends from the sky: a winged guest made of light. The shadow cannot touch it; even when time stops, it keeps walking.',
    'Biri cinleri durdurur, öbürü yolu gösterir. İkisi bir aradayken mühür çatlamaz, derlerdi.': 'One stops the jinn, the other shows the way. They used to say the seal never cracks while the two stand together.',
    'Kara Halka bu hikâyeyi bilir. Gölge\'den korkarlar; gelişini kötüye yorarlar.': 'The Black Ring knows this story. They fear the Shadow; they take its coming as a bad omen.',
    'Bir gün her şey kararır da zaman durursa korkma evlat. Gölge Bekçisi uyanmış demektir.': 'If one day everything goes dark and time stops, do not be afraid. It means the Shadow Warden has woken.',
    'Osman haklıymış: her gölge Halka\'dan değildir.': 'Osman was right: not every shadow belongs to the Ring.',
  });
});

// =====================================================================
//  İki Bekçi: madende Kadir'in "Gölge Anı" ve Mehlika'nın "Işık Yolu"
//  - Gölge Anı: o kattaki canavarlar 5,5 sn donar (günde bir kez)
//  - Işık Yolu: merdiveni ışık sütunuyla gösterir, katı aydınlatır,
//    kattaki herkesi iyileştirir (günde bir kez)
//  - İkisi oyundayken hikâyenin finalinden sonra "İki Bekçi" sahnesi
// =====================================================================
const KGB = { hfz: {}, mfz: null, beam: null, used: null, hinted: false, btn: null };
const KGB_FZ_MS = 5500, KGB_BEAM_MS = 16000, KGB_HEAL = 40;
const gbIsMeh = n => typeof isMehlika === 'function' && isMehlika(n);
const gbAll = () => (typeof me !== 'undefined' && me ? [me] : []).concat(Object.values(typeof others !== 'undefined' ? others : {}));
const gbFind = name => gbAll().find(p => p && p.name === name);
const gbBoth = () => { const a = gbAll(); return a.some(p => p && isKadir(p.name)) && a.some(p => p && gbIsMeh(p.name)); };
const gbMine = id => { const f = /^mine_(\d+)$/.exec(id || ''); return f ? +f[1] : 0; };
function gbPower() {
  if (typeof me === 'undefined' || !me) return null;
  if (isKadir(me.name)) return 'gbShadow';
  if (gbIsMeh(me.name)) return 'gbLight';
  return null;
}
// bugün kullanıldı mı (bu çiftlik ve bu ad için, tarayıcıda saklanır)
const gbKey = () => 'dc_gb_' + ((typeof W !== 'undefined' && W && W.code) || 'x') + '_' + ((typeof me !== 'undefined' && me && me.name) || '');
function gbUsedMap() { if (!KGB.used || KGB.used.key !== gbKey()) { let v = {}; try { v = JSON.parse(localStorage.getItem(gbKey()) || '{}'); } catch (e) { } KGB.used = { key: gbKey(), v }; } return KGB.used.v; }
const gbUsedToday = k => gbUsedMap()[k] === (W && W.day);
function gbMarkUsed(k) { const v = gbUsedMap(); v[k] = W && W.day; try { localStorage.setItem(gbKey(), JSON.stringify(v)); } catch (e) { } }

// ---- sunucu: gücü doğrula, uygula, herkese duyur ----
function gbAction(pid, a) {
  const r = { give: {} };
  const p = pid === 'host' ? me : others[pid]; if (!p) return r;
  const n = gbMine(a.map), m = n ? (MAPS[a.map] || buildMineFloor(n)) : null;
  if (!m) { r.msg = 'Bu güç yalnızca madende işe yarar.'; return r; }
  const shadow = a.k === 'gbShadow';
  if (shadow ? !isKadir(p.name) : !gbIsMeh(p.name)) return r;
  W.gbUsed = W.gbUsed || {}; const key = p.name + '|' + a.k;
  if (W.gbUsed[key] === W.day) { r.msg = 'Bu gücü bugün zaten kullandın. Yarın yeniden dolar.'; return r; }
  W.gbUsed[key] = W.day; dirty = true;
  const ev = { t: 'gb', k: shadow ? 's' : 'l', map: a.map, name: p.name };
  if (shadow) KGB.hfz[a.map] = Date.now() + KGB_FZ_MS;
  else { const L = gbRevealLadder(m, p); if (L) { ev.lx = L[0]; ev.ly = L[1]; } }
  gbFx(ev); if (typeof broadcast === 'function') broadcast(ev);
  r.ok = true; return r;
}
// ışık merdiveni gösterir: kattaki merdiven yoksa bir taşın altından çıkar (cevherlere dokunmaz)
function gbRevealLadder(m, p) {
  const objs = O(m.id), ent = Object.entries(objs);
  let key = (ent.find(([, o]) => o.k === 'ladder') || [])[0];
  if (!key && m.mine < MINE_MAX) {
    const rocks = ent.filter(([, o]) => o.k === 'rock').map(([k]) => { const [x, y] = KXY(k); return [k, Math.hypot(x + .5 - p.x, y + .5 - p.y)]; });
    if (rocks.length) { const far = rocks.filter(q => q[1] >= 4), pool = far.length ? far : rocks; key = pool[Math.floor(Math.random() * pool.length)][0]; }
    else {
      const cand = [];
      for (let y = Math.floor(p.y) - 7; y <= p.y + 7; y++) for (let x = Math.floor(p.x) - 7; x <= p.x + 7; x++) {
        if (x < 1 || y < 1 || x >= m.w - 1 || y >= m.h - 1 || objs[K(x, y)] || Math.hypot(x + .5 - p.x, y + .5 - p.y) < 2.5) continue;
        if (typeof walkableFor === 'function' ? walkableFor(m, x, y) : !mapSolid(m, x, y)) cand.push(K(x, y));
      }
      if (cand.length) key = cand[Math.floor(Math.random() * cand.length)];
    }
    if (key) { objs[key] = { k: 'ladder' }; dirty = true; }
  }
  return key ? KXY(key) : null;
}

// ---- herkeste: gücün görüntüsü ----
function gbFx(ev) {
  try {
    if (typeof me === 'undefined' || !me) return;
    const p = gbFind(ev.name), nowp = performance.now();
    if (ev.name === me.name) gbMarkUsed(ev.k === 's' ? 'gbShadow' : 'gbLight');
    if (me.map !== ev.map) return;
    if (ev.k === 's') {
      KGB.mfz = { map: ev.map, at: nowp, until: nowp + KGB_FZ_MS };
      if (p && !document.getElementById('kdr')) kdrPlay(p, { lite: true });
      toast(`🌑 ${ev.name} zamanı durdurdu! Canavarlar donup kaldı.`);
    } else {
      if (p && typeof MHK !== 'undefined' && MHK.aura && !MHK.aura[p.name]) MHK.aura[p.name] = { hide: false, show: nowp, until: nowp + 3500 };
      if (!me.faint) me.hp = Math.min(HPMAX, me.hp + KGB_HEAL);
      KGB.beam = { map: ev.map, x: ev.lx, y: ev.ly, who: ev.name, at: nowp, until: nowp + KGB_BEAM_MS };
      gbChime();
      toast(ev.lx != null ? `✨ ${ev.name} yolu aydınlattı! Merdiven ışığın altında.` : `✨ ${ev.name} ışığıyla herkesi iyileştirdi!`);
    }
  } catch (e) { }
}
function gbChime() {
  if (typeof SND === 'undefined' || !SND.ctx || SETTINGS.sfx <= 0) return;
  try {
    [784, 988, 1175, 1568, 1976].forEach((f, i) => tn({ f, dur: 1.4, g: .045 - i * .005, at: .01, when: i * .08 }));
    nz({ dur: 1.6, type: 'highpass', f: 3000, f2: 6000, g: .02, at: .2, when: .05 });
  } catch (e) { }
}
// ışık sütunu (merdivenin üstünde) ve ekran dışındaysa ona dönük altın ok
function gbDrawBeam(B, nowp) {
  if (B.x == null || typeof ctx === 'undefined') return;
  const k = Math.max(0, Math.min(1, (nowp - B.at) / 500) * Math.min(1, (B.until - nowp) / 2500)), g = ctx;
  const X = (B.x + .5) * T, Yb = (B.y + .85) * T, H = 100;
  if (!Number.isFinite(X) || !Number.isFinite(Yb)) return;
  g.save();
  try {   // çizim yarıda kalsa da canvas durumu mutlaka geri alınır
  g.setTransform(Z, 0, 0, Z, -camX * Z, -camY * Z); g.globalCompositeOperation = 'lighter';
  const pu = .85 + .15 * Math.sin(nowp / 260);
  const bg = g.createLinearGradient(0, Yb - H, 0, Yb); bg.addColorStop(0, 'rgba(255,236,170,0)'); bg.addColorStop(.45, `rgba(255,232,160,${(.2 * k * pu).toFixed(3)})`); bg.addColorStop(1, `rgba(255,246,210,${(.5 * k).toFixed(3)})`);
  g.fillStyle = bg; g.beginPath(); g.moveTo(X - 6, Yb - H); g.lineTo(X + 6, Yb - H); g.lineTo(X + 12, Yb); g.lineTo(X - 12, Yb); g.fill();
  const core = g.createLinearGradient(0, Yb - H, 0, Yb); core.addColorStop(0, 'rgba(255,255,240,0)'); core.addColorStop(1, `rgba(255,255,245,${(.5 * k).toFixed(3)})`);
  g.fillStyle = core; g.fillRect(X - 1.5, Yb - H, 3, H);
  const pool = g.createRadialGradient(X, Yb - 1, 0, X, Yb - 1, 20); pool.addColorStop(0, `rgba(255,240,200,${(.6 * k).toFixed(3)})`); pool.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = pool; g.save(); g.translate(X, Yb - 1); g.scale(1, .35); g.translate(-X, -(Yb - 1)); g.fillRect(X - 20, Yb - 21, 40, 40); g.restore();
  for (let i = 0; i < 9; i++) { const u = ((nowp / 1500 + i / 9) % 1); g.fillStyle = `rgba(255,255,240,${((1 - u) * k).toFixed(3)})`; g.fillRect(Math.round(X - 6 + ((i * 37) % 12)), Math.round(Yb - 4 - u * (H - 10)), 1, 2); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  const sx = (X - camX) * Z, sy = (Yb - 8 - camY) * Z, s = cv.width / Math.max(1, innerWidth), mg = 34 * s;
  if (sx < mg || sy < mg || sx > cv.width - mg || sy > cv.height - mg) {
    const cx = cv.width / 2, cy = cv.height / 2, a = Math.atan2(sy - cy, sx - cx);
    const ax = Math.max(mg, Math.min(cv.width - mg, sx)), ay = Math.max(mg, Math.min(cv.height - mg, sy)), pu = .75 + .25 * Math.sin(nowp / 180);
    g.translate(ax, ay); g.rotate(a); g.globalAlpha = k * pu;
    g.shadowColor = 'rgba(255,220,120,.9)'; g.shadowBlur = 10 * s;
    g.fillStyle = '#ffe9a0'; g.beginPath(); g.moveTo(19 * s, 0); g.lineTo(-10 * s, -12 * s); g.lineTo(-5 * s, 0); g.lineTo(-10 * s, 12 * s); g.closePath(); g.fill();
  }
  } finally { g.restore(); }
}

// ---- düğme ve F tuşu (yalnızca madende, gücü olan oyuncuya) ----
function gbUse() {
  const k = gbPower(); if (!k || typeof running === 'undefined' || !running || !gbMine(me.map)) return;
  if (anyModalOpen() || (typeof storyPlaying !== 'undefined' && storyPlaying) || me.faint || document.getElementById('kdr')) return;
  if (gbUsedToday(k)) { toast('Bu gücü bugün zaten kullandın. Yarın yeniden dolar.'); return; }
  gbMarkUsed(k); act({ k });
}
function gbButton() {
  const hud = document.getElementById('hud'); if (!hud) return null;
  if (KGB.btn && KGB.btn.isConnected) return KGB.btn;
  const b = document.createElement('button'); b.className = 'wood'; b.id = 'gbBtn';
  b.style.cssText = 'position:absolute;right:calc(env(safe-area-inset-right) + 18px);bottom:calc(env(safe-area-inset-bottom) + 262px);width:66px;height:50px;padding:2px 0 0;display:none;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;pointer-events:auto;font-family:inherit';
  b.innerHTML = '<span style="font-size:20px"></span><small style="font-size:10px;letter-spacing:.04em"></small>';
  b.onclick = e => { e.preventDefault(); e.stopPropagation(); gbUse(); };
  hud.appendChild(b); return (KGB.btn = b);
}
setInterval(() => {
  try {
    const k = typeof running !== 'undefined' && running ? gbPower() : null, inMine = k && gbMine(me.map);
    const b = (k || KGB.btn) ? gbButton() : null; if (!b) return;
    if (!inMine) { b.style.display = 'none'; return; }
    const used = gbUsedToday(k), sh = k === 'gbShadow';
    b.style.display = 'flex'; b.style.opacity = used ? '.45' : '1'; b.style.filter = used ? 'grayscale(1)' : '';
    const ic = sh ? '🌑' : '✨', lb = used ? 'Yarın' : sh ? 'Gölge' : 'Işık';
    if (b.children[0].textContent !== ic) b.children[0].textContent = ic;
    if (b.children[1].textContent !== lb) b.children[1].textContent = lb;
    b.title = sh ? 'Gölge Anı (F): bu kattaki canavarlar birkaç saniye donar' : 'Işık Yolu (F): merdiveni gösterir, herkesi iyileştirir';
    if (!KGB.hinted && !used) { KGB.hinted = true; toast(sh ? '🌑 Gölge Bekçisi gücün madende hazır: F tuşu ya da sağdaki 🌑 düğmesi' : '✨ Işık gücün madende hazır: F tuşu ya da sağdaki ✨ düğmesi'); }
  } catch (e) { }
}, 400);
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.key || '').toLowerCase() !== 'f') return;
  const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) return;
  if (!gbPower() || typeof me === 'undefined' || !gbMine(me.map)) return;
  e.preventDefault(); gbUse();
});

// ---- final: iki bekçi mührün başında (oyuncuların kendi görünümleriyle) ----
function gbSealArt() {
  const kp = gbAll().find(p => p && isKadir(p.name)), mp = gbAll().find(p => p && gbIsMeh(p.name));
  const kl = (kp && kp.look) || { g: 'm', skin: '#f3c391', hs: 'short', hair: '#2a2a2a', shirt: '#3a3a3a', pants: '#262626', dress: false, hat: null };
  const ml = (mp && mp.look) || { g: 'f', skin: '#f6d2a8', hs: 'long', hair: '#f2e2a6', shirt: '#ffffff', pants: '#f4f0e6', dress: true, hat: null };
  const id = JSON.stringify([kl, ml]); if (gbSealArt.c && gbSealArt.c.id === id) return gbSealArt.c;
  const sil = kdrSil(charSpr(kl, 0, 0), KDR_LV, 0), src = charSpr(ml, 0, 0);
  const ang = document.createElement('canvas'); ang.width = 32; ang.height = 48; const a = ang.getContext('2d');
  a.drawImage(src, 0, 0); a.globalCompositeOperation = 'source-atop'; a.fillStyle = 'rgba(255,250,232,.32)'; a.fillRect(0, 0, 32, 48);
  return (gbSealArt.c = { id, sil, eyes: kdrEyeOf.get(sil) || [], ang });
}
function gbSealScene(g, t, now) {
  const W2 = 320, H = 180, A = gbSealArt(), FY = 142;
  g.save(); g.imageSmoothingEnabled = false;
  const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#0c0911'); sk.addColorStop(1, '#1d1524'); g.fillStyle = sk; g.fillRect(0, 0, W2, H);
  for (let i = 0; i < 24; i++) { g.fillStyle = i % 3 ? '#1f1824' : '#271e2c'; g.fillRect((i * 53) % W2, (i * 31) % 120, 18 + (i * 7) % 10, 9 + (i * 3) % 6); }
  g.fillStyle = '#251c29'; g.fillRect(0, FY, W2, H - FY); g.fillStyle = '#33283a'; g.fillRect(0, FY, W2, 2);
  // kapanan mühür: mordan beyaz-altına döner, ışınlar saçar
  const cl = mk01(t, 1.4, 2.6), fl = Math.exp(-Math.pow((t - 2.6) / .25, 2)), sx = 160, sy = 158;
  const glow = g.createRadialGradient(sx, sy, 0, sx, sy, 90); glow.addColorStop(0, `rgba(${Math.round(mkLerp(170, 255, cl))},${Math.round(mkLerp(80, 236, cl))},${Math.round(mkLerp(255, 180, cl))},${(.4 + .3 * fl).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,236,180,0)');
  g.fillStyle = glow; g.fillRect(sx - 90, sy - 90, 180, 180);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283 + now / 3000, ln = 50 + 20 * Math.sin(now / 500 + i); g.strokeStyle = `rgba(255,236,170,${(.12 * cl).toFixed(3)})`; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(an) * ln * 1.6, sy + Math.sin(an) * ln * .45); g.stroke(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = cl > .5 ? '#fff1c4' : '#c986ff'; g.lineWidth = 1;
  for (const [rx, ry] of [[40, 9], [28, 6]]) { g.beginPath(); g.ellipse(sx, sy, rx, ry, 0, 0, 7); g.stroke(); }
  g.fillStyle = cl > .5 ? '#fff6dc' : '#e6c4ff'; for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283 + now / 2200; g.fillRect(Math.round(sx + Math.cos(an) * 34), Math.round(sy + Math.sin(an) * 7.5), 2, 1); }
  // Gölge Bekçisi (solda): dumanın içinden belirir
  const ka = mk01(t, .2, 1.2), efl = .8 + .2 * Math.sin(now / 70) * Math.sin(now / 160);
  g.strokeStyle = `rgba(110,110,125,${(.3 * ka).toFixed(3)})`; g.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) { const ox = 66 + i * 9; g.beginPath(); g.moveTo(ox, FY + 4); for (let k = 1; k <= 8; k++) g.lineTo(ox + Math.sin(k * .9 + now / 600 + i) * 5, FY + 4 - k * 11); g.stroke(); }
  g.globalAlpha = ka; g.drawImage(A.sil, 52, FY - 92, 64, 96);
  for (const [ex, ey] of A.eyes) { const x = 52 + (ex + .5) * 2, y = FY - 92 + (ey + .5) * 2, rg = g.createRadialGradient(x, y, 0, x, y, 8); rg.addColorStop(0, `rgba(255,40,30,${(.5 * efl).toFixed(3)})`); rg.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = rg; g.fillRect(x - 8, y - 8, 16, 16); }
  // Işık (sağda): yukarıdan süzülür, kanatlı ve haleli
  const ma = mkOut3(mk01(t, .5, 1.8)), cx = 236, top = Math.round(FY - 96 - (1 - ma) * 40);
  g.globalAlpha = 1;
  const bm = g.createLinearGradient(0, 0, 0, FY); bm.addColorStop(0, 'rgba(255,240,190,0)'); bm.addColorStop(1, `rgba(255,240,190,${(.18 * ma).toFixed(3)})`); g.fillStyle = bm; g.beginPath(); g.moveTo(cx - 10, 0); g.lineTo(cx + 10, 0); g.lineTo(cx + 34, FY); g.lineTo(cx - 34, FY); g.fill();
  const lg = g.createRadialGradient(cx, top + 48, 0, cx, top + 48, 60); lg.addColorStop(0, `rgba(255,236,170,${(.4 * ma).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = lg; g.fillRect(cx - 60, top - 12, 120, 120);
  g.globalAlpha = ma;
  if (typeof mhkPixWing === 'function') { const w = mhkPixWing(), fold = [1, .92, .84, .92][Math.floor(now / 170) % 4]; for (const s of [-1, 1]) { g.save(); g.translate(cx + s * 6, top + 46); g.scale(-s * fold, 1); g.drawImage(w, -64, -16, 64, 56); g.restore(); } }
  g.drawImage(A.ang, cx - 32, top, 64, 96);
  g.strokeStyle = '#ffe9a0'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(cx, top + 8 + Math.sin(now / 320), 12, 3.5, 0, 0, 7); g.stroke();
  g.globalAlpha = 1;
  // yükselen ışık zerreleri ve mühür kapanınca beyaz parlama
  for (let i = 0; i < 18; i++) { const u = (now / 2600 + i / 18) % 1; g.fillStyle = `rgba(255,246,220,${((1 - u) * .7 * cl).toFixed(3)})`; g.fillRect(Math.round(110 + (i * 53) % 100), Math.round(sy - u * 120), 1, 2); }
  if (fl > .01) { g.fillStyle = `rgba(255,250,235,${(.55 * fl).toFixed(3)})`; g.fillRect(0, 0, W2, H); }
  g.restore();
}
addEventListener('load', () => {
  if (typeof performAction === 'function') {
    const op = performAction;
    performAction = function (pid, a) { if (a && (a.k === 'gbShadow' || a.k === 'gbLight')) return gbAction(pid, a); return op(pid, a); };
  }
  if (typeof onGuestData === 'function') {
    const og = onGuestData;
    onGuestData = function (d) { if (d && d.t === 'gb') return gbFx(d); return og(d); };
  }
  // sunucu: Gölge Anı süren kattaki canavarlar ve mermileri hiç ilerlemez
  if (typeof monsterUpdate === 'function') {
    const om = monsterUpdate;
    monsterUpdate = function (dt) {
      const now = Date.now(), fz = Object.keys(KGB.hfz).filter(k => KGB.hfz[k] > now || (delete KGB.hfz[k], false));
      if (!fz.length || typeof W === 'undefined' || !W || !W.mons) return om(dt);
      const sm = {}, sp = {};
      for (const k of fz) { if (W.mons[k]) { sm[k] = W.mons[k]; delete W.mons[k]; } if (W.proj && W.proj[k]) { sp[k] = W.proj[k]; delete W.proj[k]; } }
      try { return om(dt); } finally { Object.assign(W.mons, sm); if (W.proj) Object.assign(W.proj, sp); }
    };
  }
  // ışık: süre boyunca merdiven ve Mehlika karanlığı yarar; sütun ve ok dünyanın üstüne çizilir
  if (typeof render === 'function') {
    const orr = render;
    render = function (dt) {
      const B = KGB.beam, nowp = performance.now(), on = !!(B && B.until > nowp && typeof me !== 'undefined' && me.map === B.map);
      const m = on && MAPS[me.map], add = [];
      if (m && Array.isArray(m.lights)) {
        const k = Math.min(1, (nowp - B.at) / 500) * Math.min(1, (B.until - nowp) / 2500);
        if (B.x != null) add.push([(B.x + .5) * T, (B.y + .4) * T, 80 * k]);
        const p = gbFind(B.who); if (p) add.push([(p === me ? p.x : (p.rx ?? p.x)) * T, (p === me ? p.y : (p.ry ?? p.y)) * T - 8, 120 * k]);
        m.lights.push(...add);
      }
      try { orr(dt); } finally { if (add.length) m.lights.splice(m.lights.length - add.length, add.length); }
      if (on) try { gbDrawBeam(B, nowp); } catch (e) { }
    };
  }
  if (typeof SCENES !== 'undefined') {
    const V = '🕯️ Dede Osman\'ın sesi';
    SCENES.gbfin = [{ bg: 'gbseal', lines: [
      ['', 'Mühür kapanırken mağaranın iki ucunda iki ışık yandı: biri kor gibi kızıl, biri altın sarısı.'],
      ['', 'Gölgelerin arasından Gölge Bekçisi çıktı. Yukarıdan süzülen ışığın içinde kanatlı misafir belirdi.'],
      [V, 'Demek ikiniz de geldiniz… Gölge ve Işık, yüz yıl sonra yine yan yana.'],
      [V, 'Gölge zamanı durdurdu, Işık yolu gösterdi. Mühür artık uzun, çok uzun bir süre kapalı kalacak.'],
      ['', 'İki bekçi mührün iki yanında durdu. Taş son bir kez parladı ve sustu.'],
      ['🌑 İki Bekçi ✨', 'Yeşiltepe\'nin bekçileri artık sizsiniz.'],
    ] }];
  }
  if (typeof drawScene === 'function') { const ods = drawScene; drawScene = function (g, sc, t, now) { if (sc && sc.bg === 'gbseal') return gbSealScene(g, t, now); return ods(g, sc, t, now); }; }
  // sunucu: hikâye bitmişse ve ikisi de oyundaysa final sahnesi gelir
  if (typeof storyTick === 'function') {
    const ot = storyTick;
    storyTick = function () {
      ot();
      try { const S = W && W.story; if (role === 'host' && S && S.ev.includes('fin') && !S.ev.includes('gbfin') && gbBoth()) { S.ev.push('gbfin'); dirty = true; } } catch (e) { }
    };
  }
  if (typeof L10N_UI !== 'undefined') Object.assign(L10N_UI, {
    'Gölge': 'Shadow', 'Işık': 'Light', 'Yarın': 'Tomorrow',
    'Bu güç yalnızca madende işe yarar.': 'This power only works in the mine.',
    'Bu gücü bugün zaten kullandın. Yarın yeniden dolar.': 'You already used this power today. It recharges tomorrow.',
    'Gölge Anı (F): bu kattaki canavarlar birkaç saniye donar': 'Shadow Moment (F): monsters on this floor freeze for a few seconds',
    'Işık Yolu (F): merdiveni gösterir, herkesi iyileştirir': 'Path of Light (F): reveals the ladder and heals everyone',
    'Gölge Bekçisi gücün madende hazır: F tuşu ya da sağdaki 🌑 düğmesi': 'Your Shadow Warden power is ready in the mine: press F or the 🌑 button on the right',
    'Işık gücün madende hazır: F tuşu ya da sağdaki ✨ düğmesi': 'Your Light power is ready in the mine: press F or the ✨ button on the right',
    'Mühür kapanırken mağaranın iki ucunda iki ışık yandı: biri kor gibi kızıl, biri altın sarısı.': 'As the seal closed, two lights flared at either end of the cave: one red as embers, one golden.',
    'Gölgelerin arasından Gölge Bekçisi çıktı. Yukarıdan süzülen ışığın içinde kanatlı misafir belirdi.': 'The Shadow Warden stepped out of the darkness. In the light pouring from above, the winged guest appeared.',
    '🕯️ Dede Osman\'ın sesi': "🕯️ Grandpa Osman's voice",
    'Demek ikiniz de geldiniz… Gölge ve Işık, yüz yıl sonra yine yan yana.': 'So you both came… Shadow and Light, side by side again after a hundred years.',
    'Gölge zamanı durdurdu, Işık yolu gösterdi. Mühür artık uzun, çok uzun bir süre kapalı kalacak.': 'The Shadow stopped time, the Light showed the way. The seal will stay closed for a long, long time.',
    'İki bekçi mührün iki yanında durdu. Taş son bir kez parladı ve sustu.': 'The two wardens stood on either side of the seal. The stone glowed one last time and fell silent.',
    '🌑 İki Bekçi ✨': '🌑 Two Wardens ✨',
    'Yeşiltepe\'nin bekçileri artık sizsiniz.': "You are Yeşiltepe's wardens now.",
  });
  if (typeof L10N_RX !== 'undefined') L10N_RX.push(
    [/^(.+) zamanı durdurdu! Canavarlar donup kaldı\.$/, '$1 stopped time! The monsters are frozen.'],
    [/^(.+) yolu aydınlattı! Merdiven ışığın altında\.$/, '$1 lit the way! The ladder is under the light.'],
    [/^(.+) ışığıyla herkesi iyileştirdi!$/, '$1 healed everyone with their light!'],
  );
});

// ---- can aktarma: Kadir canından bir kısmını Mehlika'ya verir; Mehlika 1 sn hasar almaz ----
const KGB_GIVE = 20, KGB_GIVE_CD = 3000, KGB_GIVE_FAR = 10, KGB_SHIELD = 1000, KGB_TRAVEL = 550;
KGB.links = []; KGB.gp = []; KGB.gpT = 0; KGB.pulse = null; KGB.giveAt = 0; KGB.giveHint = false; KGB.gbtn = null;
const gbPos = p => p === me ? [p.x, p.y] : [p.rx ?? p.x, p.ry ?? p.y];
// aynı haritadaki en yakın Mehlika
function gbGiveTarget() {
  if (typeof me === 'undefined' || !me || !isKadir(me.name)) return null;
  let best = null, bd = 1e9;
  for (const p of Object.values(typeof others !== 'undefined' ? others : {})) {
    if (!p || p.map !== me.map || !gbIsMeh(p.name)) continue;
    const [x, y] = gbPos(p), d = Math.hypot(x - me.x, y - me.y); if (d < bd) { bd = d; best = p; }
  }
  return best ? { p: best, d: bd } : null;
}
function gbGive() {
  if (typeof running === 'undefined' || !running) return;
  const T0 = gbGiveTarget(); if (!T0) return;
  if (anyModalOpen() || (typeof storyPlaying !== 'undefined' && storyPlaying) || me.faint) return;
  const now = Date.now();
  if (now - KGB.giveAt < KGB_GIVE_CD) return;
  if (T0.p.faint) { toast(`${T0.p.name} baygın, önce onu ayağa kaldır.`); return; }
  if (T0.d > KGB_GIVE_FAR) { toast('Biraz daha yaklaş.'); return; }
  if (me.hp <= KGB_GIVE) { toast('Aktaracak kadar canın yok.'); return; }
  KGB.giveAt = now; act({ k: 'gbGive', to: T0.p.name });
}
// sunucu: doğrula ve herkese duyur (canlar her oyuncunun kendi cihazında değişir)
function gbGiveAction(pid, a) {
  const r = { give: {} }, p = pid === 'host' ? me : others[pid];
  if (!p || !isKadir(p.name)) return r;
  // sunucu tarafı bekleme: istemci kendi sayacını atlasa bile art arda aktarım yapılamaz
  const now = Date.now(), lastAt = (KGB.giveHost || (KGB.giveHost = {}))[p.name] || 0;
  if (now - lastAt < KGB_GIVE_CD - 400) return r;
  const t = gbAll().find(q => q && q !== p && q.name === a.to && gbIsMeh(q.name));
  if (!t || t.map !== p.map) { r.msg = `${String(a.to || '').slice(0, 16)} bu haritada değil.`; return r; }
  KGB.giveHost[p.name] = now;
  const ev = { t: 'gbt', from: p.name, to: t.name, n: KGB_GIVE, map: p.map };
  gbGiveFx(ev); if (typeof broadcast === 'function') broadcast(ev);
  r.ok = true; return r;
}
function gbGiveFx(ev) {
  try {
    if (typeof me === 'undefined' || !me) return;
    const nowp = performance.now();
    if (me.name === ev.from) { me.hp = Math.max(1, me.hp - ev.n); toast(`💞 ${ev.to} için ${ev.n} canını verdin.`); }
    if (me.name === ev.to) {
      if (!me.faint) me.hp = Math.min(HPMAX, me.hp + ev.n);
      me.inv = Math.max(me.inv || 0, Date.now() + KGB_TRAVEL + KGB_SHIELD);   // ışık ona ulaştığı andan itibaren 1 sn; hurtMe bu sürede hasarı yok sayar
      toast(`💞 ${ev.from} sana ${ev.n} can verdi! 1 saniye hasar almazsın.`);
      if (typeof vibrate === 'function') try { vibrate([20, 40, 20]); } catch (e) { }
    }
    if (me.map === ev.map) {
      KGB.links.push({ from: ev.from, to: ev.to, at: nowp, side: Math.random() < .5 ? -1 : 1 });
      const who = gbFind(ev.from); if (who) KGB.pulse = { who, at: nowp };
      gbGiveChime();
    }
  } catch (e) { }
}
// ses: gölgenin uğultusu, ardından ışığın çınlaması
function gbGiveChime() {
  if (typeof SND === 'undefined' || !SND.ctx || SETTINGS.sfx <= 0) return;
  try {
    nz({ dur: .6, type: 'bandpass', f: 260, f2: 1600, q: .8, g: .05, at: .12, when: 0 });
    tn({ f: 92, f2: 46, dur: .5, g: .06, at: .03 });
    [784, 1046, 1318, 1568].forEach((f, i) => tn({ f, dur: 1, g: .042 - i * .006, at: .01, when: KGB_TRAVEL / 1000 - .03 + i * .06 }));
  } catch (e) { }
}
// gölgeden ışığa: Kadir bir an gölgeye bürünür, içinden kızıl közler saçan kara bir ruh çıkar,
// yolda ışığa dönüşür; Mehlika'ya varınca altın bir patlama olur ve kanatları ile halesi belirir
function gbSpark(x, y, vx, vy, life, c, s, add) { if (KGB.gp.length < 220) KGB.gp.push({ x, y, vx, vy, l: life, L: life, c, s, add }); }
function gbDrawGive(nowp) {
  if (typeof ctx === 'undefined' || typeof me === 'undefined') return;
  const dt = Math.min(.05, KGB.gpT ? (nowp - KGB.gpT) / 1000 : .016); KGB.gpT = nowp;
  const busy = !!document.getElementById('kdr'), P = KGB.pulse;
  if (P) {   // Kadir'in kısa gölge nabzı: silüet, kızıl gözler, ayağının altında küçük fırtına
    const u = (nowp - P.at) / 1000;
    if (u >= 1 || busy) { if (!busy && KDR.who === P.who) { KDR.who = null; KDR.k = 0; } KGB.pulse = null; }
    else { KDR.who = P.who; KDR.k = .72 * Math.sin(Math.PI * Math.min(1, u)); }
  }
  KGB.links = KGB.links.filter(l => nowp - l.at < KGB_TRAVEL + 900);
  if (!KGB.links.length && !KGB.gp.length) return;
  const g = ctx; g.save();
  try {   // çizim yarıda kalsa da canvas durumu mutlaka geri alınır
  g.setTransform(Z, 0, 0, Z, -camX * Z, -camY * Z);
  const TR = KGB_TRAVEL / 1000;
  for (const l of KGB.links) {
    const a = gbFind(l.from), b = gbFind(l.to); if (!a || !b || a.map !== me.map || b.map !== me.map) continue;
    const [ax, ay] = gbPos(a), [bx, by] = gbPos(b), x0 = ax * T, y0 = ay * T - 11, x1 = bx * T, y1 = by * T - 11;
    if (!Number.isFinite(x0 + y0 + x1 + y1)) continue;
    const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, bend = Math.min(24, d * .4) * l.side;
    const cx = (x0 + x1) / 2 + nx * bend, cy = (y0 + y1) / 2 + ny * bend - 10 - d * .15;
    const bez = u => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1];
    const tt = (nowp - l.at) / 1000;
    // çıkış: Kadir'in göğsünden kara bir duman püskürür
    if (!l.puff) { l.puff = 1; for (let i = 0; i < 14; i++) { const an = Math.random() * 6.283, sp = 6 + Math.random() * 14; gbSpark(x0, y0 + 4, Math.cos(an) * sp, Math.sin(an) * sp * .6 - 6, .5 + Math.random() * .4, Math.random() < .3 ? '#ff3a24' : '#0c0b10', Math.random() < .3 ? 1 : 2, false); } }
    if (tt < .4) { const k = tt / .4, pr = 6 + 14 * k, pg = g.createRadialGradient(x0, y0 + 6, 0, x0, y0 + 6, pr); pg.addColorStop(0, `rgba(4,4,8,${(.55 * (1 - k)).toFixed(3)})`); pg.addColorStop(1, 'rgba(4,4,8,0)'); g.fillStyle = pg; g.fillRect(x0 - pr, y0 + 6 - pr, pr * 2, pr * 2); }
    // yol: incelen kara ruh şeridi; başı yol boyunca ışığa döner
    if (tt < TR + .3) {
      const hu = mkInOut(Math.min(1, tt / TR)), shrink = mk01(tt, TR, TR + .3), N = 22, pts = [];
      for (let i = 0; i < N; i++) {
        const u = Math.max(0, hu - (i * .03) * (1 - shrink)), q = i / (N - 1);
        let [x, y] = bez(u); const w = Math.sin(i * .85 - nowp / 50) * q * 2.4; x += nx * w; y += ny * w;
        pts.push([x, y, (.35 + 2.5 * Math.pow(1 - q, 1.3)) * (1 - shrink * .8)]);
      }
      const light = mk01(hu, .3, .92), [hx, hy] = pts[0], [tx, ty] = pts[N - 1], al = 1 - shrink;
      g.globalAlpha = .28 * al * (1 - light * .6); g.fillStyle = '#9a9aae'; kdrRibbon(g, pts, .9);   // soluk hale: karanlık zeminde seçilsin
      const gr = g.createLinearGradient(tx, ty, hx, hy);
      gr.addColorStop(0, 'rgba(5,5,8,.92)'); gr.addColorStop(Math.max(.02, Math.min(.98, 1 - light * .85)), 'rgba(12,9,14,.96)');
      gr.addColorStop(1, light > .02 ? `rgb(255,${Math.round(mkLerp(110, 240, light))},${Math.round(mkLerp(70, 185, light))})` : 'rgb(12,9,14)');
      g.globalAlpha = al; g.fillStyle = gr; kdrRibbon(g, pts, 0);
      g.globalCompositeOperation = 'lighter';
      const hr = 6 + light * 7, hc = light < .45 ? '255,50,30' : '255,226,150', hg = g.createRadialGradient(hx, hy, 0, hx, hy, hr);
      hg.addColorStop(0, `rgba(${hc},${(.6 * al).toFixed(3)})`); hg.addColorStop(1, `rgba(${hc},0)`); g.fillStyle = hg; g.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      if (tt < TR) {
        for (let k = 0; k < 2; k++) { const p = pts[6 + Math.floor(Math.random() * (N - 6))]; if (Math.random() < .55) gbSpark(p[0], p[1], (Math.random() - .5) * 8, -4 - Math.random() * 8, .45 + Math.random() * .35, Math.random() < .55 ? '#ff3a24' : '#16141c', 1, false); }
        if (light > .35) gbSpark(hx, hy, (Math.random() - .5) * 14, (Math.random() - .5) * 14, .4 + Math.random() * .3, Math.random() < .5 ? '#fff4d0' : '#ffd36a', 1, true);
      }
    }
    // varış: altın patlama ve Mehlika'nın kanatları ile halesi
    if (tt >= TR && !l.hit) {
      l.hit = 1;
      for (let i = 0; i < 22; i++) { const an = i / 22 * 6.283 + Math.random() * .2, sp = 16 + Math.random() * 22; gbSpark(x1, y1, Math.cos(an) * sp, Math.sin(an) * sp * .7, .5 + Math.random() * .4, i % 3 ? '#ffe6a0' : '#ffffff', i % 4 ? 1 : 2, true); }
      if (typeof MHK !== 'undefined' && MHK.aura && !(MHK.aura[b.name] && MHK.aura[b.name].hide)) MHK.aura[b.name] = { hide: false, show: nowp, until: nowp + 2300 };
    }
    if (tt >= TR && tt < TR + .7) {
      const k = (tt - TR) / .7, r = 4 + 22 * mkOut3(k);
      g.globalCompositeOperation = 'lighter';
      const fg = g.createRadialGradient(x1, y1, 0, x1, y1, 16); fg.addColorStop(0, `rgba(255,244,210,${(.7 * (1 - k)).toFixed(3)})`); fg.addColorStop(1, 'rgba(255,244,210,0)'); g.fillStyle = fg; g.fillRect(x1 - 16, y1 - 16, 32, 32);
      g.strokeStyle = `rgba(255,232,160,${(.8 * (1 - k)).toFixed(3)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x1, y1 + 8, r, r * .35, 0, 0, 7); g.stroke();
      g.globalCompositeOperation = 'source-over';
    }
  }
  // közler ve kıvılcımlar
  for (let i = KGB.gp.length - 1; i >= 0; i--) {
    const p = KGB.gp[i]; p.l -= dt; if (p.l <= 0) { KGB.gp.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(.15, dt); p.vy = p.vy * Math.pow(.15, dt) - (p.add ? 4 : 10) * dt;
    g.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; g.globalAlpha = Math.min(1, p.l / p.L * 1.6);
    g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
  }
  } finally { g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.restore(); }
}
function gbGiveButton() {
  const hud = document.getElementById('hud'); if (!hud) return null;
  if (KGB.gbtn && KGB.gbtn.isConnected) return KGB.gbtn;
  const b = document.createElement('button'); b.className = 'wood'; b.id = 'gbGiveBtn';
  b.style.cssText = 'position:absolute;right:calc(env(safe-area-inset-right) + 18px);bottom:calc(env(safe-area-inset-bottom) + 262px);width:66px;height:50px;padding:2px 0 0;display:none;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;pointer-events:auto;font-family:inherit';
  b.innerHTML = '<span style="font-size:20px">💞</span><small style="font-size:10px;letter-spacing:.04em">Can ver</small>';
  b.onclick = e => { e.preventDefault(); e.stopPropagation(); gbGive(); };
  hud.appendChild(b); return (KGB.gbtn = b);
}
setInterval(() => {
  try {
    const T0 = typeof running !== 'undefined' && running ? gbGiveTarget() : null;
    const b = (T0 || KGB.gbtn) ? gbGiveButton() : null; if (!b) return;
    if (!T0) { b.style.display = 'none'; return; }
    const pw = document.getElementById('gbBtn'), up = pw && pw.style.display !== 'none';
    b.style.bottom = `calc(env(safe-area-inset-bottom) + ${up ? 318 : 262}px)`;
    const ok = T0.d <= KGB_GIVE_FAR && me.hp > KGB_GIVE && !T0.p.faint && Date.now() - KGB.giveAt >= KGB_GIVE_CD;
    b.style.display = 'flex'; b.style.opacity = ok ? '1' : '.5';
    b.title = `Can ver (H): ${T0.p.name} için ${KGB_GIVE} canını aktarır, o 1 saniye hasar almaz`;
    if (!KGB.giveHint) { KGB.giveHint = true; toast(`💞 ${T0.p.name} yakınında: H tuşu ya da sağdaki 💞 düğmesiyle ona canından verebilirsin`); }
  } catch (e) { }
}, 400);
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.key || '').toLowerCase() !== 'h') return;
  const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) return;
  if (!gbGiveTarget()) return;
  e.preventDefault(); gbGive();
});
addEventListener('load', () => {
  if (typeof performAction === 'function') { const op = performAction; performAction = function (pid, a) { if (a && a.k === 'gbGive') return gbGiveAction(pid, a); return op(pid, a); }; }
  if (typeof onGuestData === 'function') { const og = onGuestData; onGuestData = function (d) { if (d && d.t === 'gbt') return gbGiveFx(d); return og(d); }; }
  if (typeof render === 'function') { const orr = render; render = function (dt) { orr(dt); try { gbDrawGive(performance.now()); } catch (e) { } }; }
  if (typeof L10N_UI !== 'undefined') Object.assign(L10N_UI, { 'Can ver': 'Give HP', 'Biraz daha yaklaş.': 'Get a little closer.', 'Aktaracak kadar canın yok.': "You don't have enough HP to give." });
  if (typeof L10N_RX !== 'undefined') L10N_RX.push(
    [/^(.+) için (\d+) canını verdin\.$/, 'You gave $2 HP to $1.'],
    [/^(.+) sana (\d+) can verdi! 1 saniye hasar almazsın\.$/, "$1 gave you $2 HP! You can't be hurt for 1 second."],
    [/^(.+) baygın, önce onu ayağa kaldır\.$/, '$1 has fainted, revive them first.'],
    [/^(.+) bu haritada değil\.$/, '$1 is not on this map.'],
    [/^Can ver \(H\): (.+) için (\d+) canını aktarır, o 1 saniye hasar almaz$/, "Give HP (H): gives $2 of your HP to $1, who can't be hurt for 1 second"],
    [/^(.+) yakınında: H tuşu ya da sağdaki 💞 düğmesiyle ona canından verebilirsin$/, '$1 is nearby: press H or the 💞 button on the right to give them some of your HP'],
  );
});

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
