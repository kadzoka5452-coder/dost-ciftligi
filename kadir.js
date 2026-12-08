'use strict';
/* =========================================================
   Kadir girişi — gölge sahnesi (~4 sn)
   Adı "Kadir" olan oyuncu oyuna girdiğinde herkesin ekranında:
   ekran kararır, kenarlardan kara sis sarar, dünyanın rengi solup
   siyah beyaza döner; Kadir'in karakteri siyah-gri bir silüete dönüşür
   ve etrafından kara duman tüter. 3 sn sonra sis çekilir, renkler ve
   karakter eski hâline döner.
   Zamanlama JS'de (rAF). Tıklamalar alttan geçer. Mehlika sahnesiyle
   aynı sıra kurallarını kullanır (mehlika.js'den sonra yüklenir).
   ========================================================= */
const KDR = { seen: new Set(), wasRunning: false, queue: [], raf: 0, who: null, sil: 0, k: 0 };
const isKadir = n => !!n && String(n).toLocaleLowerCase('tr').replace(/\s+/g, '').includes('kadir');
const KDR_IN = .7, KDR_HOLD = 3, KDR_END = 3.95, KDR_LV = 6;

// ---- ses: ağır vuruş, sis uğultusu, kasvetli dron, kalp atışı; renkler dönerken hafif nefes ----
function kdrSound() {
  if (typeof SND === 'undefined' || !SND.ctx || SETTINGS.sfx <= 0) return;
  try {
    tn({ f: 72, f2: 36, dur: 1.5, g: .17, at: .01, when: .02 });
    nz({ dur: 1.8, type: 'lowpass', f: 900, f2: 80, g: .08, at: .25, when: 0 });
    [[55, 0], [77.8, .06], [110, .12]].forEach(([f, w], i) => tn({ f, dur: 3.1, g: .05 - i * .012, at: .9, when: .1 + w }));
    for (const w of [1.15, 2.15]) { tn({ f: 60, f2: 42, dur: .32, g: .13, at: .005, when: w }); tn({ f: 60, f2: 42, dur: .32, g: .09, at: .005, when: w + .24 }); }
    nz({ dur: 1.1, type: 'highpass', f: 1400, f2: 4200, g: .025, at: .7, when: 2.9 });
  } catch (e) { }
}

// ---- silüet: karakter görüntüsünü siyah-gri tonlara çevirir (lv 1..KDR_LV arası geçiş, önbellekli) ----
const kdrSilCache = new WeakMap();
function kdrSil(src, lv) {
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
  g.putImageData(im, 0, 0);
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

addEventListener('load', () => {
  // silüet açıkken (yalnızca Kadir çizilirken) karakter görüntüsü siyah-gri sürüme çevrilir.
  // iç çağrılar (ayna görüntüsü gibi) normal kalır ki önbellek bozulmasın
  if (typeof charSpr === 'function') {
    const oc = charSpr;
    charSpr = function (look, dir, frame) {
      const lv = KDR.sil; if (!lv) return oc(look, dir, frame);
      KDR.sil = 0; let s; try { s = oc(look, dir, frame); } finally { KDR.sil = lv; }
      return kdrSil(s, lv);
    };
  }
  if (typeof drawPlayer === 'function') {
    const od = drawPlayer;
    drawPlayer = function (g, p, x, y) {
      if (!p || p !== KDR.who || KDR.k <= 0) return od(g, p, x, y);
      const k = KDR.k, now = performance.now(), X = Math.round(x * T), Y = Math.round(y * T) + 3;
      g.save(); g.fillStyle = `rgba(0,0,0,${(.5 * k).toFixed(3)})`; g.beginPath(); g.ellipse(X, Y, 10, 3.3, 0, 0, 7); g.fill(); g.restore();
      kdrWisps(g, X, Y, now, k, 0);
      KDR.sil = Math.max(1, Math.round(k * KDR_LV)); try { od(g, p, x, y); } finally { KDR.sil = 0; }
      kdrWisps(g, X, Y, now, k, 1);
    };
  }
});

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
  const g = c.getContext('2d'), FOG = kdrFog(), R = Math.random, RES = .5;
  let Wv = 0, Hv = 0, px = 0, py = 0;
  const layout = () => { Wv = innerWidth; Hv = innerHeight; c.width = Math.max(1, Math.round(Wv * RES)); c.height = Math.max(1, Math.round(Hv * RES)); g.setTransform(RES, 0, 0, RES, 0, 0); };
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

  const puffs = [], ash = [];
  for (let i = 0; i < 44; i++) puffs.push({ a: i / 44 * 6.283 + R() * .2, va: (R() - .5) * .14, rin: .8 + R() * .3, s: .34 + R() * .3, rot: R() * 6.3, vr: (R() - .5) * .5, im: FOG[i % 3], al: .72 + R() * .28, ph: R() * 6.3, del: R() * .25 });
  for (let i = 0; i < 46; i++) ash.push({ x: R(), y: R(), vy: .02 + R() * .05, sw: R() * 6.3, s: 1 + R() * 2.2, a: .22 + R() * .4 });

  // asıl süzgeç (renk körlüğü ayarı gibi); yarım kalmış bir gölge süzgeci varsa ayıklanır
  const base = ((typeof cv !== 'undefined' && cv.style.filter) || '').replace(/\s*grayscale\([^)]*\)\s*brightness\([^)]*\)\s*contrast\([^)]*\)/g, '').trim();
  let mine = null;
  const setF = s => { if (typeof cv === 'undefined') return; mine = s; cv.style.filter = s; };
  const finish = () => {
    d.remove(); removeEventListener('resize', layout);
    if (typeof cv !== 'undefined' && mine !== null && cv.style.filter === mine) cv.style.filter = base;
    KDR.who = null; KDR.k = 0;
  };
  let tt = 0, last = 0;
  const frame = now => {
    if (!d.isConnected) { finish(); return; }
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016) * (KDR.speed ?? 1); last = now; tt += dt; if (KDR.seek != null) { tt = KDR.seek; KDR.seek = null; } const t = tt;
    if (t >= KDR_END) { finish(); return; }
    const on = mkOut3(mk01(t, 0, KDR_IN)) * (1 - mkInOut(mk01(t, KDR_HOLD, KDR_END)));
    const dip = Math.exp(-Math.pow((t - .3) / .2, 2));   // ilk an: ekran bir an iyice kararır
    KDR.k = mkInOut(mk01(t, .12, .8)) * (1 - mkInOut(mk01(t, KDR_HOLD + .1, KDR_END - .1)));
    // dünya: renk solar, siyah beyaza döner
    if (on > .002) setF(`${base} grayscale(${on.toFixed(3)}) brightness(${(1 - .3 * on - .14 * dip).toFixed(3)}) contrast(${(1 + .2 * on).toFixed(3)})`.trim());
    else if (mine !== null) setF(base);
    where();
    g.clearRect(0, 0, Wv, Hv);
    const D = Math.hypot(Wv, Hv) / 2, M = Math.min(Wv, Hv), cx = Wv / 2, cy = Hv / 2, dk = dip * .3 * Math.min(1, t * 6);
    // karartma: karakterin çevresi açık kalır, kenarlara doğru koyulaşır
    const vg = g.createRadialGradient(px, py, M * .12, px, py, D * 1.15);
    vg.addColorStop(0, `rgba(0,0,0,${(.08 * on + dk).toFixed(3)})`);
    vg.addColorStop(.45, `rgba(2,2,4,${(.5 * on + dk).toFixed(3)})`);
    vg.addColorStop(1, `rgba(0,0,2,${Math.min(1, .92 * on + dk).toFixed(3)})`);
    g.fillStyle = vg; g.fillRect(0, 0, Wv, Hv);
    // kara sis: kenarlardan içeri süzülür, yavaşça döner; dönüşte geri çekilir
    for (const f of puffs) {
      f.a += f.va * dt; f.rot += f.vr * dt;
      const ci = mkOut3(mk01(t, f.del, KDR_IN + .5 + f.del)) * (1 - mkInOut(mk01(t, KDR_HOLD - .05 + f.del * .4, KDR_END)));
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
