'use strict';
/* =========================================================
   Mehlika girişi (melek) — sinematik sahne (~7 sn)
   Adı "Mehlika" olan oyuncu oyuna girdiğinde herkesin ekranında:
   sinema şeritleri ve renk karartması, gökten açılan ışık sütunu ve
   huzmeler, ışığın içinde kanat çırparak süzülen melek; iniş anında
   flaş, şok halkaları, yatay ışık çizgisi ve kıvılcımlar; yağan tüyler
   ve altın harflerle isim kartı. Sonra karakter haritada kanatları ve
   halesiyle birkaç saniye daha parlar.
   Zamanlama tamamen JS'de (rAF): "hareketi azalt" kuralı sahneyi
   bozmaz. Tıklamalar alttan geçer. Hikâye sahnesi oynuyorsa ya da
   sırada bekliyorsa önce o biter, sonra melek iner.
   ========================================================= */
const MHK = { seen: new Set(), wasRunning: false, aura: {}, queue: [], raf: 0 };
const isMehlika = n => !!n && String(n).toLocaleLowerCase('tr').replace(/\s+/g, '').includes('mehlika');
const MHK_LAND = 2.45, MHK_END = 7.2;

// ---- zaman eğrileri ----
const mk01 = (t, a, b) => t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a);
const mkOut3 = x => 1 - Math.pow(1 - x, 3);
const mkOutExpo = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
const mkInOut = x => .5 - Math.cos(Math.PI * x) / 2;
const mkBack = x => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const mkLerp = (a, b, k) => a + (b - a) * k;

// ---- ses: açılan koro, yükselen arp, iniş vuruşu ve parıltı, isimde çan ----
function mhkSound() {
  if (typeof SND === 'undefined' || !SND.ctx || SETTINGS.sfx <= 0) return;
  try {
    [[262, 0], [330, .05], [392, .1], [523, .6], [659, 1], [784, 1.4]].forEach(([f, w]) => { tn({ f, dur: 3.4, g: .032, at: 1.2, when: .1 + w }); tn({ f: f * 1.004, dur: 3.4, g: .022, at: 1.2, when: .1 + w }); });
    nz({ dur: 1.3, type: 'bandpass', f: 1400, f2: 380, q: .8, g: .045, at: .7, when: 1 });                          // süzülüş
    [784, 988, 1175, 1319, 1568, 1976].forEach((f, i) => tn({ type: 'triangle', f, dur: .5, g: .036, when: 1.55 + i * .13 }));
    tn({ f: 120, f2: 40, dur: 1.2, g: .15, at: .005, when: MHK_LAND });                                              // iniş vuruşu
    nz({ dur: .7, type: 'lowpass', f: 1100, f2: 120, g: .1, at: .005, when: MHK_LAND });
    nz({ dur: 1.1, type: 'highpass', f: 6500, g: .03, at: .02, when: MHK_LAND });
    for (let i = 0; i < 10; i++) tn({ f: 2500 + Math.random() * 2500, dur: .22, g: .016, when: MHK_LAND + .05 + i * .09 });
    [[1047, 3], [1568, 3], [1319, 3.32], [2093, 3.32]].forEach(([f, w]) => { tn({ f, dur: 1.8, g: .045, at: .006, when: w }); tn({ f: f * 2.01, dur: .9, g: .01, at: .006, when: w }); });
  } catch (e) { }
}

// ---- kanat (SVG): kök sırtta, gövdenin arkasında; ön kenar dışarı doğru hafifçe yükselip bilekte tepe yapar,
//      uca doğru aşağı kıvrılır (açık kanat). Altta uzun uçuş tüyleri, üstte yuvarlak örtü tüyleri kat kat ----
function mhkWing() {
  if (mhkWing.c) return mhkWing.c;
  const K = [[0, 0], [-58, -14], [-110, -76], [-170, -86], [-228, -50]], n = K.length - 1;
  const bz = t => {   // Catmull-Rom eğrisi
    const f = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(f), u = f - i;
    const p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(n, i + 2)];
    return [0, 1].map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u * u * u));
  };
  // tüy açısı (derece, 90 = aşağı) ve uzunluğu: kökte aşağı sarkar, uca doğru dışa açılır; en uzunlar uçta
  const angOf = t => t < .45 ? 92 + 14 * (t / .45) : 108 + 32 * Math.pow((t - .45) / .55, 1.1);
  const lenOf = t => t < .45 ? 100 + 20 * (t / .45) : 134 + 46 * Math.sin(Math.min(1, (t - .45) / .45) * Math.PI / 2) - 18 * mk01(t, .9, 1);
  let x0 = 0, y0 = 0, x1 = 0, y1 = 0;
  const box = (x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
  const f1 = v => v.toFixed(1), P = (x, y) => f1(x) + ' ' + f1(y);
  // tüy: dar dip, geniş ve yuvarlak uç; isterse gölge ve tüy sapı
  const feather = (b, deg, len, w, fill, stroke, o = {}) => {
    const a = deg * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, r = w / 2, w0 = w * (o.base || .6);
    const bl = [b[0] + nx * w0 / 2, b[1] + ny * w0 / 2], br = [b[0] - nx * w0 / 2, b[1] - ny * w0 / 2];
    const ml = [b[0] + dx * (len - r) + nx * r, b[1] + dy * (len - r) + ny * r], mr = [b[0] + dx * (len - r) - nx * r, b[1] + dy * (len - r) - ny * r];
    const ry = o.point ? r * 1.7 : r;
    box(bl[0], bl[1]); box(br[0], br[1]); box(b[0] + dx * (len + ry - r), b[1] + dy * (len + ry - r)); box(ml[0], ml[1]); box(mr[0], mr[1]);
    const d = `M${P(...bl)}L${P(...ml)}A${f1(r)} ${f1(ry)} ${f1(deg - 90)} 0 0 ${P(...mr)}L${P(...br)}Z`;
    let s = o.shadow ? `<path d="${d}" transform="translate(1.6 2.6)" fill="rgba(98,114,158,.24)" stroke="none"/>` : '';
    s += `<path d="${d}" fill="${fill}" stroke="${stroke}"/>`;
    if (o.vein) s += `<path d="M${P(...b)}L${P(b[0] + dx * len * .86, b[1] + dy * len * .86)}" stroke="#c6d0e6" stroke-width="1" fill="none"/>`;
    return s;
  };
  const out = [];
  // uçuş tüyleri: önce uçtakiler, sonra içe doğru (içtekiler üstte)
  for (let i = 18; i >= 0; i--) { const t = .02 + .98 * i / 18; out.push(feather(bz(t), angOf(t), lenOf(t), t < .45 ? 26 : 24, 'url(#mkwA)', '#a8b5d2', { vein: 1, point: t >= .45, base: .55 })); }
  // büyük örtü tüyleri
  for (let i = 14; i >= 0; i--) { const t = .01 + .95 * i / 14; out.push(feather(bz(t), angOf(t) - 5, lenOf(t) * .44 + 8, 28, 'url(#mkwB)', '#b5c1db', { shadow: 1, base: .7 })); }
  // küçük örtü tüyleri (pul gibi)
  for (let i = 15; i >= 0; i--) { const t = .0 + .94 * i / 15; out.push(feather(bz(t), angOf(t) - 9, 34, 24, 'url(#mkwC)', '#bfcae2', { shadow: 1, base: .8 })); }
  // ön kenarı saran en küçük tüyler
  for (let i = 18; i >= 0; i--) { const t = .97 * i / 18; out.push(feather(bz(t), angOf(t) - 14, 18, 18, '#fffef9', '#c3cde4', { base: .9 })); }
  // ön kenar
  const pts = []; for (let t = 0; t <= 1.0001; t += .025) pts.push(bz(Math.min(1, t)));
  const bone = 'M' + pts.map(q => P(...q)).join('L');
  pts.forEach(([x, y]) => { box(x - 10, y - 10); box(x + 10, y + 10); });
  out.push(`<path d="${bone}" fill="none" stroke="#aebbd6" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="${bone}" fill="none" stroke="#fffef9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`);
  x0 -= 6; y0 -= 6; x1 += 6; y1 += 6;
  const w = x1 - x0, h = y1 - y0;
  const svg = `<svg viewBox="${f1(x0)} ${f1(y0)} ${f1(w)} ${f1(h)}" aria-hidden="true"><defs>
    <linearGradient id="mkwA" gradientUnits="userSpaceOnUse" x1="-60" y1="-40" x2="-200" y2="160"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef2fa"/><stop offset="1" stop-color="#d9e0f0"/></linearGradient>
    <linearGradient id="mkwB" gradientUnits="userSpaceOnUse" x1="-60" y1="-60" x2="-160" y2="90"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#edf1f9"/></linearGradient>
    <linearGradient id="mkwC" gradientUnits="userSpaceOnUse" x1="-60" y1="-60" x2="-140" y2="40"><stop offset="0" stop-color="#fffefa"/><stop offset="1" stop-color="#f6f8fd"/></linearGradient>
    </defs><g stroke-width="1.2" stroke-linejoin="round">${out.join('')}</g></svg>`;
  return (mhkWing.c = { svg, w, h, ax: -x0 / w, ay: -y0 / h });
}

// ---- parçacık görüntüleri (bir kez çizilir) ----
function mhkSprites() {
  if (mhkSprites.c) return mhkSprites.c;
  const mkc = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const dot = mkc(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,253,240,1)'); r.addColorStop(.25, 'rgba(255,242,205,.75)'); r.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const star = mkc(96, 96, (g) => {
    const r = g.createRadialGradient(48, 48, 0, 48, 48, 22); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,240,200,.55)'); r.addColorStop(1, 'rgba(255,225,160,0)'); g.fillStyle = r; g.fillRect(0, 0, 96, 96);
    for (const [w, h] of [[46, 2.2], [2.2, 46], [20, 1.4], [1.4, 20]]) { g.save(); g.translate(48, 48); if (w === 20 || w === 1.4) g.rotate(Math.PI / 4); const lg = w > h ? g.createLinearGradient(-w, 0, w, 0) : g.createLinearGradient(0, -h, 0, h); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.fill(); g.restore(); }
  });
  const feather = mkc(28, 72, (g) => {
    g.translate(14, 36); g.beginPath(); g.moveTo(0, -34); g.bezierCurveTo(11, -20, 11, 14, 1, 34); g.lineTo(-1, 34); g.bezierCurveTo(-11, 14, -11, -20, 0, -34); g.closePath();
    const lg = g.createLinearGradient(-10, 0, 10, 0); lg.addColorStop(0, '#e3e9f6'); lg.addColorStop(.5, '#ffffff'); lg.addColorStop(1, '#eef2fa'); g.fillStyle = lg; g.fill(); g.strokeStyle = '#b9c4dd'; g.lineWidth = 1.2; g.stroke();
    g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 35); g.strokeStyle = '#c4cee4'; g.lineWidth = 1; g.stroke();
  });
  return (mhkSprites.c = { dot, star, feather });
}

// oyuncunun karakteri, piksel keskin
function mhkCharCanvas(p) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 48; c.className = 'mhkChar';
  try { const look = typeof lookWithGear === 'function' ? lookWithGear(p.look || playerLook(p.color), p === me ? gearLook() : p.gl) : (p.look || {}); c.getContext('2d').drawImage(charSpr(look, 0, 0), 0, 0); } catch (e) { }
  return c;
}

function mhkPlay(p) {
  if (document.getElementById('mhk')) return;
  const name = String(p.name || ''), up = name.toLocaleUpperCase('tr'), en = typeof EN === 'function' && EN();
  let Wv = 0, Hv = 0, S = 1, ax = 0, ay = 0, cy = 0, dpr = 1;
  const d = document.createElement('div'); d.id = 'mhk'; d.setAttribute('data-notl', '');
  const letters = [...up].map(ch => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  const wing = mhkWing();
  d.innerHTML = `<div class="mhkGrade"></div><div class="mhkRays"></div>
    <div class="mhkBeam"><div class="mhkBeamIn"></div><div class="mhkBeamCore"></div></div><div class="mhkPool"></div>
    <canvas class="mhkFx back"></canvas>
    <div class="mhkStage"><div class="mhkAngel"><div class="mhkGlow"></div><div class="mhkWing l">${wing.svg}</div><div class="mhkWing r">${wing.svg}</div><div class="mhkHalo"></div></div></div>
    <canvas class="mhkFx front"></canvas>
    <div class="mhkTitle"><div class="mhkCap"><i></i><span>${en ? 'A GUEST FROM THE HEAVENS' : 'GÖKLERDEN BİR MİSAFİR'}</span><i></i></div>
      <div class="mhkName">${letters}</div><div class="mhkRule"><i></i><b></b><i></i></div>
      <div class="mhkSub">${en ? 'An angel has descended upon Yeşiltepe' : 'Yeşiltepe\'ye bir melek indi'}</div></div>
    <div class="mhkBar t"></div><div class="mhkBar b"></div>`;
  const $q = s => d.querySelector(s), $a = s => [...d.querySelectorAll(s)];
  const angel = $q('.mhkAngel'), ch = mhkCharCanvas(p); angel.insertBefore(ch, $q('.mhkHalo'));
  const stage = $q('.mhkStage'), beam = $q('.mhkBeam'), pool = $q('.mhkPool'), rays = $q('.mhkRays'), grade = $q('.mhkGrade'), glow = $q('.mhkGlow'), halo = $q('.mhkHalo');
  const wl = $q('.mhkWing.l'), wr = $q('.mhkWing.r'), title = $q('.mhkTitle'), cap = $q('.mhkCap'), capL = $a('.mhkCap i'), nameEl = $q('.mhkName'), spans = $a('.mhkName span');
  const rule = $q('.mhkRule'), ruleL = $a('.mhkRule i'), gem = $q('.mhkRule b'), sub = $q('.mhkSub'), barT = $q('.mhkBar.t'), barB = $q('.mhkBar.b');

  const SP = mhkSprites(), cvs = $a('.mhkFx'), ctxs = cvs.map(c => c.getContext('2d')), [gb, gf] = ctxs, R = Math.random, wing2 = wing;
  // yerleşim: melek, oyuncunun ekranda durduğu yere iner (ekran kenarına çok yakınsa içeri çekilir); pencere boyu değişirse yeniden kurulur
  const layout = () => {
    Wv = innerWidth; Hv = innerHeight; S = Math.max(.58, Math.min(1.15, Wv / 900, Hv / 640)); d.style.setProperty('--S', S.toFixed(3));
    let x = Wv / 2, y = Hv * .5 + 6 * S;
    if (p.map === me.map && typeof camX === 'number' && typeof camY === 'number') { try {
      const k = Z / (cv.width / innerWidth), px = p === me ? p.x : (p.rx ?? p.x), py = p === me ? p.y : (p.ry ?? p.y);
      const sx = (px * T - camX) * k, sy = (py * T + 2 - camY) * k;
      if (isFinite(sx) && isFinite(sy)) { x = sx; y = sy; }
    } catch (e) { } }
    const barH = Math.min(Hv * .105, 92), lo = barH + 250 * S, hi = Hv - barH - 175 * S;
    ax = Math.round(Math.max(Wv * .22, Math.min(Wv * .78, x))); ay = Math.round(lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, y))); cy = ay - 70 * S;
    stage.style.left = ax + 'px'; stage.style.top = ay + 'px';
    beam.style.left = ax + 'px'; beam.style.height = (ay + 34 * S) + 'px';
    pool.style.left = ax + 'px'; pool.style.top = ay + 'px';
    rays.style.left = ax + 'px';
    title.style.top = (ay + 30 * S) + 'px';
    grade.style.background = `radial-gradient(ellipse ${Math.round(Wv * .62)}px ${Math.round(Hv * .62)}px at ${ax}px ${Math.round(ay - 60 * S)}px, rgba(16,12,34,.12), rgba(8,6,22,.6) 62%, rgba(3,2,10,.9))`;
    const wk = .56 * S, ww = wing2.w * wk, wh = wing2.h * wk, shY = -56 * S, shX = 16 * S;
    Object.assign(wl.style, { width: ww + 'px', height: wh + 'px', left: (-shX - wing2.ax * ww) + 'px', top: (shY - wing2.ay * wh) + 'px', transformOrigin: `${(wing2.ax * 100).toFixed(1)}% ${(wing2.ay * 100).toFixed(1)}%` });
    Object.assign(wr.style, { width: ww + 'px', height: wh + 'px', left: (shX - (1 - wing2.ax) * ww) + 'px', top: (shY - wing2.ay * wh) + 'px', transformOrigin: `${((1 - wing2.ax) * 100).toFixed(1)}% ${(wing2.ay * 100).toFixed(1)}%` });
    dpr = Math.min(2, devicePixelRatio || 1);
    cvs.forEach((c, i) => { c.width = Math.round(Wv * dpr); c.height = Math.round(Hv * dpr); ctxs[i].setTransform(dpr, 0, 0, dpr, 0, 0); });
    // uzun isim ekrana sığsın (son harf aralığıyla ölçülür)
    const ls = nameEl.style.letterSpacing; nameEl.style.fontSize = ''; nameEl.style.letterSpacing = '.14em';
    const nw = nameEl.getBoundingClientRect().width; nameEl.style.letterSpacing = ls;
    if (nw > Wv * .9) nameEl.style.fontSize = (78 * S * Wv * .9 / nw).toFixed(1) + 'px';
  };
  document.body.appendChild(d); layout(); addEventListener('resize', layout);

  // ---- parçacıklar ----
  const motes = [], sparks = [], feathers = [], glints = [];
  const beamHalf = y => (64 + 86 * Math.max(0, Math.min(1, y / (ay + 34 * S)))) * S;
  for (let i = 0; i < 70; i++) { const y = R() * (ay + 30 * S); motes.push({ y, u: (R() - .5) * 1.7, vy: -(10 + R() * 26) * S, s: (1.2 + R() * 2.6) * S, ph: R() * 6.3, sp: 1.5 + R() * 3 }); }
  let impact = false, featherT = 0, glintT = 0;
  const spawnFeather = (x, y, vx, vy) => feathers.push({ x, y, vx, vy, sw: (24 + R() * 40) * S, fq: .5 + R() * .7, ph: R() * 6.3, rot: R() * 6.3, vr: (R() - .5) * 1.6, fl: R() * 6.3, vf: 1.5 + R() * 2.5, s: (.34 + R() * .34) * S, age: 0 });
  const doImpact = () => {
    impact = true;
    for (let i = 0; i < 48; i++) { const a = R() * Math.PI * 2, v = (170 + R() * 430) * S; sparks.push({ x: ax + Math.cos(a) * 18 * S, y: cy + Math.sin(a) * 30 * S, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .72, life: 0, max: .8 + R() * .9, s: (8 + R() * 16) * S, rot: R() * 3 }); }
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.6; spawnFeather(ax + (R() - .5) * 60 * S, cy, Math.cos(a) * (120 + R() * 160) * S, Math.sin(a) * (110 + R() * 120) * S); }
    try { camShake = Math.max(camShake || 0, 1.4); } catch (e) { }
    try { if (typeof vibrate === 'function' && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) vibrate([28, 40, 28]); } catch (e) { }
  };

  let tt = 0, lastNow = 0;
  const frame = now => {
    if (!d.isConnected) { removeEventListener('resize', layout); return; }
    const dt = Math.min(.05, lastNow ? (now - lastNow) / 1000 : .016) * (MHK.speed ?? 1); lastNow = now; tt += dt; if (MHK.seek != null) { tt = MHK.seek; MHK.seek = null; } const t = tt;
    const A = MHK.aura[name];
    if (A && A.hide && t >= 6.3) { A.hide = false; A.show = performance.now(); A.until = A.show + 3500; }
    if (t >= MHK_END) { d.remove(); removeEventListener('resize', layout); return; }
    const outK = mk01(t, 6.1, 7.1), root = mkOut3(mk01(t, 0, .45)) * (1 - mkInOut(outK));
    d.style.opacity = root.toFixed(3);
    // sinema şeritleri ve renk
    const bar = mkOut3(mk01(t, 0, .7)) * (1 - mkInOut(mk01(t, 6, 6.9)));
    barT.style.transform = `translateY(${(-100 + bar * 100).toFixed(2)}%)`; barB.style.transform = `translateY(${(100 - bar * 100).toFixed(2)}%)`;
    grade.style.opacity = mkOut3(mk01(t, 0, .8)).toFixed(3);
    // ışık sütunu ve huzmeler
    const open = mkOut3(mk01(t, .25, 1.3)), burst = impact ? Math.exp(-(t - MHK_LAND) * 2.4) : 0;
    beam.style.transform = `translateX(-50%) scaleX(${(open * (1 + burst * .35) * (1 - outK * .7)).toFixed(3)})`;
    beam.style.opacity = (open * (.85 + .15 * Math.sin(t * 5.3)) + burst * .4).toFixed(3);
    pool.style.opacity = (mk01(t, 1, 2.4) * .8 + burst * .6).toFixed(3);
    pool.style.transform = `translate(-50%,-50%) scale(${(1 + burst * .5).toFixed(3)})`;
    rays.style.opacity = (mk01(t, .5, 1.6) * .3 + burst * .25).toFixed(3);
    rays.style.transform = `translateX(-50%) rotate(${(-8 + t * 2.6).toFixed(2)}deg)`;
    // melek: ışığın içinde süzülür, iner, havada hafifçe salınır
    const des = mkOut3(mk01(t, .9, 2.6)), hover = Math.sin((t - 2.6) * 2.3) * 4 * S * mk01(t, 2.6, 3.3);
    const y = -(ay + 230 * S) * (1 - des) + hover, rise = mkInOut(outK);
    angel.style.transform = `translateY(${(y - rise * 26 * S).toFixed(1)}px) scale(${(1 + rise * .05).toFixed(3)})`;
    angel.style.opacity = (mk01(t, .9, 1.25) * (1 - mk01(t, 6.3, 7))).toFixed(3);
    ch.style.filter = `brightness(${mkLerp(2.3, 1.06, mk01(t, 1, 2.7)) + burst * .5 + rise * 1.2}) drop-shadow(0 0 ${(8 * S).toFixed(1)}px rgba(255,250,232,.95))`;
    glow.style.opacity = (mk01(t, 1, 1.8) * (.75 + .25 * Math.sin(t * 2.4)) + burst * .5).toFixed(3);
    glow.style.transform = `scale(${(1 + burst * .35 + .04 * Math.sin(t * 2.4)).toFixed(3)})`;
    halo.style.opacity = mkOut3(mk01(t, 1.7, 2.5)).toFixed(3);
    halo.style.transform = `translateY(${(Math.sin(t * 3) * 2 * S - (1 - mk01(t, 1.7, 2.5)) * 10 * S).toFixed(1)}px)`;
    // kanatlar: inerken güçlü çırpış, inişte açılır, sonra yavaş nefes alır gibi
    const unf = mkBack(mk01(t, .95, 1.7)), blend = mkInOut(mk01(t, 2.15, 2.9));
    const fast = Math.sin(t * Math.PI * 2 * 1.9) * 24 - 4, slow = Math.sin((t - 2.6) * Math.PI * 2 * .42) * 5 + 12 * Math.exp(-Math.max(0, t - MHK_LAND) * 2.2) * (t > MHK_LAND ? 1 : 0);
    const ang = mkLerp(fast, slow, blend), sq = 1 - .06 * Math.max(0, -Math.sin(t * Math.PI * 2 * 1.9)) * (1 - blend), sc = (.25 + .75 * unf);
    wl.style.transform = `rotate(${ang.toFixed(2)}deg) scale(${sc.toFixed(3)}, ${(sc * sq).toFixed(3)})`;
    wr.style.transform = `rotate(${(-ang).toFixed(2)}deg) scale(${sc.toFixed(3)}, ${(sc * sq).toFixed(3)})`;
    // isim kartı
    const tOut = mk01(t, 5.85, 6.45);
    title.style.opacity = (1 - tOut).toFixed(3); title.style.transform = `translate(-50%, ${(-tOut * 10 * S).toFixed(1)}px)`;
    const ck = mkOut3(mk01(t, 2.75, 3.35));
    cap.style.opacity = ck.toFixed(3); cap.style.transform = `translateY(${((1 - ck) * 8 * S).toFixed(1)}px)`;
    const lk = mkOut3(mk01(t, 2.9, 3.7)); capL.forEach(e => e.style.transform = `scaleX(${lk.toFixed(3)})`);
    nameEl.style.letterSpacing = mkLerp(.55, .14, mkOutExpo(mk01(t, 2.95, 4.4))).toFixed(3) + 'em';
    spans.forEach((s, i) => {
      const a = 2.95 + i * .065, k = mkOut3(mk01(t, a, a + .55));
      s.style.opacity = k.toFixed(3); s.style.transform = `translateY(${((1 - k) * .35).toFixed(3)}em) scale(${(.85 + .15 * k).toFixed(3)})`;
      s.style.filter = k < 1 ? `blur(${((1 - k) * 8 * S).toFixed(1)}px)` : '';
      const sh = mk01(t, 3.95 + i * .045, 4.85 + i * .045) || mk01(t, 5.05 + i * .045, 5.8 + i * .045);
      s.style.backgroundPosition = `${(170 - sh * 240).toFixed(1)}% 0, 0 0`;
    });
    const rk = mkOut3(mk01(t, 3.45, 4.2)); ruleL.forEach(e => e.style.transform = `scaleX(${rk.toFixed(3)})`); rule.style.opacity = Math.min(1, rk * 2).toFixed(3);
    const gk = mkBack(mk01(t, 3.65, 4.1)); gem.style.transform = `rotate(${(45 + (1 - gk) * 180).toFixed(1)}deg) scale(${gk.toFixed(3)})`;
    const sk = mkOut3(mk01(t, 3.9, 4.55)); sub.style.opacity = sk.toFixed(3); sub.style.transform = `translateY(${((1 - sk) * 8 * S).toFixed(1)}px)`;

    // ---- tuval: arka (toz zerreleri, şok halkaları) ----
    if (!impact && t >= MHK_LAND) doImpact();
    gb.clearRect(0, 0, Wv, Hv); gf.clearRect(0, 0, Wv, Hv);
    gb.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      m.y += m.vy * dt; if (m.y < -10) { m.y = ay + 30 * S; m.u = (R() - .5) * 1.7; }
      const x = ax + m.u * beamHalf(m.y), a = open * (1 - outK) * (.35 + .65 * (.5 + .5 * Math.sin(t * m.sp + m.ph)));
      gb.globalAlpha = a * .9; gb.drawImage(SP.dot, x - m.s * 2, m.y - m.s * 2, m.s * 4, m.s * 4);
    }
    if (impact) {
      const e = t - MHK_LAND;
      for (const [del, dur, mx, wdt] of [[0, 1.1, .62, 3.2], [.14, 1.5, .9, 2]]) {
        const k = mk01(e, del, del + dur); if (k <= 0 || k >= 1) continue;
        const r = mkOutExpo(k) * Wv * mx + 10, bw = (6 + 22 * k) * S * wdt / 2.6, a = (1 - k) * (1 - k) * .9;
        const rg = gb.createRadialGradient(0, 0, Math.max(0, r - bw), 0, 0, r + bw);
        rg.addColorStop(0, 'rgba(255,240,200,0)'); rg.addColorStop(.5, `rgba(255,250,232,${a})`); rg.addColorStop(1, 'rgba(255,240,200,0)');
        gb.save(); gb.translate(ax, ay); gb.scale(1, .26); gb.fillStyle = rg; gb.fillRect(-r - bw, -r - bw, (r + bw) * 2, (r + bw) * 2); gb.restore();
      }
    }
    gb.globalAlpha = 1;

    // ---- tuval: ön (flaş, yatay ışık, kıvılcım, tüy) ----
    gf.globalCompositeOperation = 'lighter';
    if (impact) {
      const e = t - MHK_LAND, fl = Math.exp(-e * 5.5) * .9;
      if (fl > .01) { const rg = gf.createRadialGradient(ax, cy, 0, ax, cy, Math.max(Wv, Hv) * .75); rg.addColorStop(0, `rgba(255,255,250,${fl})`); rg.addColorStop(.25, `rgba(255,246,220,${fl * .55})`); rg.addColorStop(1, 'rgba(255,240,210,0)'); gf.fillStyle = rg; gf.fillRect(0, 0, Wv, Hv); }
      const st = Math.exp(-e * 2) * (1 - outK);
      if (st > .01) {
        const len = Wv * .65 * mkOutExpo(Math.min(1, e * 2.2)) + 60 * S, lg = gf.createLinearGradient(ax - len, 0, ax + len, 0);
        lg.addColorStop(0, 'rgba(170,205,255,0)'); lg.addColorStop(.5, `rgba(255,255,255,${st})`); lg.addColorStop(1, 'rgba(170,205,255,0)');
        gf.fillStyle = lg; gf.fillRect(ax - len, cy - 1.4 * S, len * 2, 2.8 * S);
        gf.globalAlpha = .3; gf.fillRect(ax - len, cy - 9 * S, len * 2, 18 * S); gf.globalAlpha = 1;
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.life += dt; if (s.life >= s.max) { sparks.splice(i, 1); continue; }
      const dr = Math.pow(.04, dt); s.vx *= dr; s.vy = s.vy * dr - 26 * S * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const k = s.life / s.max, a = Math.pow(1 - k, 1.3) * (.7 + .3 * Math.sin(s.life * 30 + s.rot)), sz = s.s * (1 - k * .5);
      gf.save(); gf.globalAlpha = a; gf.translate(s.x, s.y); gf.rotate(s.rot + s.life * .8); gf.drawImage(SP.star, -sz, -sz, sz * 2, sz * 2); gf.restore();
    }
    // havada asılı küçük parıltılar (inişten sonra hale ve kanat çevresinde)
    if (t > MHK_LAND && t < 6.2) { glintT += dt; while (glintT > .11) { glintT -= .11; const a = R() * Math.PI * 2, r = (40 + R() * 150) * S; glints.push({ x: ax + Math.cos(a) * r, y: cy - 20 * S + Math.sin(a) * r * .55, life: 0, max: .6 + R() * .5, s: (5 + R() * 8) * S }); } }
    for (let i = glints.length - 1; i >= 0; i--) { const s = glints[i]; s.life += dt; if (s.life >= s.max) { glints.splice(i, 1); continue; } const k = s.life / s.max, a = Math.sin(k * Math.PI), sz = s.s * a; gf.globalAlpha = a; gf.drawImage(SP.star, s.x - sz, s.y - sz, sz * 2, sz * 2); }
    gf.globalAlpha = 1; gf.globalCompositeOperation = 'source-over';
    if (t > MHK_LAND && t < 5.4) { featherT += dt; while (featherT > .16) { featherT -= .16; spawnFeather(R() * Wv, -40 * S, 0, (40 + R() * 40) * S); } }
    for (let i = feathers.length - 1; i >= 0; i--) {
      const f = feathers[i]; f.age += dt;
      const dr = Math.pow(.2, dt); f.vx *= dr; f.vy = mkLerp(f.vy, (46 + f.s * 30) * S, Math.min(1, dt * 1.5));
      f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; f.fl += f.vf * dt;
      if (f.y > Hv + 60) { feathers.splice(i, 1); continue; }
      const sx = f.x + Math.sin(f.age * f.fq * 6.28 + f.ph) * f.sw, fa = Math.min(1, f.age * 3);
      gf.save(); gf.globalAlpha = fa * .85; gf.translate(sx, f.y); gf.rotate(f.rot + Math.sin(f.age * f.fq * 6.28 + f.ph) * .5); gf.scale(Math.cos(f.fl) * .85 + .15 * Math.sign(Math.cos(f.fl) || 1), 1);
      gf.drawImage(SP.feather, -14 * f.s, -36 * f.s, 28 * f.s, 72 * f.s); gf.restore();
    }
    MHK.raf = requestAnimationFrame(frame);
  };
  cancelAnimationFrame(MHK.raf); MHK.raf = requestAnimationFrame(frame);
  mhkSound();
  // haritadaki karakter: sahne sürerken gizli, sahne kapanırken kanatları ve halesiyle belirir
  MHK.aura[name] = { hide: true, show: 0, until: 0 };
}

// ---- oyun haritasında: piksel kanatlar, hale, ışık sütunu ve parıltı ----
function mhkPixWing() {
  if (mhkPixWing.c) return mhkPixWing.c;
  // sol kanat, 16x14: kök sağ kenarda (sırt), ön kenar dışarı doğru yükselip uca doğru iner, tüyler aşağı-dışa sarkar
  const rows = ['........#####...', '......##WWWWW#..', '....##WWWWWWWW#.', '..##WWWWWWWWWWW#', '.#WWWWWWLLLLWWW#', '#WWWWWLLWWWWLWW#', '#WWWWLWWWWLWWW#.',
    '#WWWLWWWWLWWW#..', '.#WLWWWLWWWL#...', '.#WWWWLWWWL#....', '..#WWLWWWL#.....', '..#WLWWL##......', '...#WW##........', '....##..........'];
  const c = document.createElement('canvas'); c.width = 16; c.height = 14; const g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; g.fillStyle = ch === '#' ? '#8e9bbf' : ch === 'L' ? '#d3dbee' : '#ffffff'; g.fillRect(x, y, 1, 1); }));
  return (mhkPixWing.c = c);
}
addEventListener('load', () => {
  if (typeof drawPlayer !== 'function') return;
  const orig = drawPlayer;
  drawPlayer = function (g, p, x, y) {
    const A = p && p.name && MHK.aura[p.name];
    if (!A) return orig(g, p, x, y);
    const now = performance.now();
    if (A.hide) { if (document.getElementById('mhk')) return; A.hide = false; A.show = now; A.until = now + 3500; }      // sahne sürerken haritada gizli
    if (now >= A.until) { delete MHK.aura[p.name]; return orig(g, p, x, y); }
    const k = Math.min(1, (now - A.show) / 450, (A.until - now) / 1400), lift = 3 + Math.sin(now / 380) * 1.2;
    const X = x * T, Y = y * T, top = Y - lift;
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createLinearGradient(0, Y - 90, 0, Y + 4); gr.addColorStop(0, 'rgba(255,250,230,0)'); gr.addColorStop(.55, `rgba(255,244,210,${.26 * k})`); gr.addColorStop(1, `rgba(255,250,235,${.45 * k})`);
    g.fillStyle = gr; g.fillRect(X - 10, Y - 90, 20, 94);
    g.fillStyle = `rgba(255,245,215,${.3 * k})`; g.beginPath(); g.ellipse(X, Y + 3, 13, 4.5, 0, 0, 7); g.fill();
    g.restore();
    const w = mhkPixWing(), fold = [1, .9, .8, .9][Math.floor(now / 150) % 4], wy = top - 6.5;      // kök: sırtta, omuz altında; çırpma: piksel bozulmasın diye döndürmek yerine katlanır
    g.save(); g.globalAlpha = k;
    for (const s of [-1, 1]) { g.save(); g.translate(Math.round(X) + s * 3, Math.round(wy)); g.scale(-s * fold, 1); g.drawImage(w, -16, -4, 16, 14); g.restore(); }
    g.restore();
    orig(g, p, x, y - lift / T);
    g.save(); g.globalAlpha = k; g.strokeStyle = '#ffe9a0'; g.lineWidth = 1.2; g.shadowColor = '#fff2b0'; g.shadowBlur = 6;
    g.beginPath(); g.ellipse(X, top - 27 + Math.sin(now / 300) * .8, 5, 1.6, 0, 0, 7); g.stroke(); g.restore();
    if (typeof particles !== 'undefined' && Math.random() < .4 * k) particles.push({ x: X + (Math.random() - .5) * 22, y: top - Math.random() * 28, vx: (Math.random() - .5) * 8, vy: -12 - Math.random() * 14, l: .9, c: Math.random() < .6 ? '#ffffff' : '#ffe9a0', s: Math.random() < .3 ? 2 : 1 });
  };
});

// ---- sahne ne zaman oynayabilir: hikâye sahnesi / karartma / başka bir giriş yokken ----
function mhkCanPlay(waited) {
  if (document.getElementById('mhk')) return false;
  if (typeof storyPlaying !== 'undefined' && storyPlaying) return false;
  if (typeof fade !== 'undefined' && fade && fade.dir) return false;
  // sırada bekleyen hikâye sahnesi varsa (yeni oyunun açılışı gibi) önce o oynasın; 20 sn'den fazla beklemeyiz
  if (waited < 20000) try {
    if (typeof W !== 'undefined' && W && W.story && typeof storySeen === 'function') {
      const seen = storySeen();
      if (W.story.ev.some(e => !seen.includes(e) && ((typeof SCENES !== 'undefined' && SCENES[e]) || (typeof dynScene === 'function' && dynScene(e))))) return false;
    }
  } catch (e) { }
  return true;
}

// giriş algılama: yeni gelen oyuncular ve oyunu açan Mehlika'nın kendisi
setInterval(() => {
  try {
    const run = typeof running !== 'undefined' && running && typeof me !== 'undefined';
    if (!run) { MHK.wasRunning = false; MHK.seen.clear(); MHK.queue.length = 0; return; }
    const ids = Object.keys(others || {}), now = performance.now();
    if (!MHK.wasRunning) {
      MHK.wasRunning = true; ids.forEach(id => MHK.seen.add(id));
      if (isMehlika(me.name)) MHK.queue.push({ self: true, at: now + 1100, t: now });
    } else {
      for (const id of ids) {
        if (MHK.seen.has(id)) continue;
        const p = others[id]; if (!p || !p.name) continue;
        MHK.seen.add(id);
        if (isMehlika(p.name)) MHK.queue.push({ id, at: now + 300, t: now });
      }
      for (const id of [...MHK.seen]) if (!others[id]) MHK.seen.delete(id);
    }
    const q = MHK.queue[0];
    if (q && now >= q.at && mhkCanPlay(now - q.t)) {
      MHK.queue.shift();
      const p = q.self ? me : others[q.id];
      if (p) mhkPlay(p);
    }
  } catch (e) { }
}, 300);
