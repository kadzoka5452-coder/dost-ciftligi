'use strict';
/* =========================================================
   Mehlika girişi (melek): adı "Mehlika" olan oyuncu oyuna girdiği anda
   herkesin ekranında, kendi karakteri beyaz kanatları ve halesiyle
   gökten süzülerek sahneye iner, ışık saçar; tüyler yağar.
   Oyun haritasında da karakteri gökten iner, birkaç saniye kanatları
   ve halesi kalır. Oyuna müdahale etmez (tıklamalar geçer), ~5,7 sn.
   ========================================================= */
const MHK = { seen: new Set(), wasRunning: false, aura: {} };
const isMehlika = n => !!n && String(n).toLocaleLowerCase('tr').replace(/\s+/g, '').includes('mehlika');

// ilahi ses: yavaş açılan koro akoru + arp + parıltı
function mhkChoir() {
  if (typeof SND === 'undefined' || !SND.ctx || SETTINGS.sfx <= 0) return;
  try {
    [[523, 0], [659, 0], [784, 0], [1047, .9], [1319, .9], [1568, .9]].forEach(([f, w]) => { tn({ f, dur: 2.6, g: .045, at: .9, when: .2 + w }); tn({ f: f * 1.003, dur: 2.6, g: .03, at: .9, when: .2 + w }); });
    [784, 988, 1175, 1568, 1976, 2349, 3136].forEach((f, i) => tn({ type: 'triangle', f, dur: .5, g: .05, when: .35 + i * .09 }));   // arp
    tn({ f: 1568, f2: 2093, dur: .9, g: .05, when: 1.9, at: .01 });                                                                   // iniş
    for (let i = 0; i < 14; i++) tn({ f: 2600 + Math.random() * 2600, dur: .16, g: .022, when: 1.9 + i * .08 });                    // ışık
    nz({ dur: 1.6, type: 'highpass', f: 6000, g: .04, when: 1.9, at: .05 });
  } catch (e) { }
}

// beyaz kanat (SVG): omuz sağ üstte; üç kat tüy (uzun, orta, kısa) yelpaze gibi açılır
function mhkWingSVG() {
  const sx = 188, sy = 72, L = [];
  const layer = (n, len, w, a0, a1, fill) => { for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180, l = len * (1 - .18 * Math.abs(i / (n - 1) - .35)), cx = sx + Math.cos(a) * l / 2, cy = sy + Math.sin(a) * l / 2; L.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(l / 2).toFixed(1)}" ry="${w}" transform="rotate(${(a * 180 / Math.PI).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="${fill}"/>`); } };
  layer(10, 170, 12, 138, 204, 'url(#mwA)');
  layer(8, 118, 13, 150, 206, 'url(#mwB)');
  layer(7, 70, 14, 162, 212, 'url(#mwC)');
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs>
    <linearGradient id="mwA" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe7f7"/></linearGradient>
    <linearGradient id="mwB" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eef2fb"/></linearGradient>
    <linearGradient id="mwC" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf4"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>
    <g stroke="#c7d2ea" stroke-width="1.6">${L.join('')}</g><ellipse cx="178" cy="68" rx="22" ry="14" fill="#fff" stroke="#c7d2ea" stroke-width="1.6"/></svg>`;
}
const MHK_FEATHER = '<svg viewBox="0 0 20 60"><path d="M10 2 C17 14 17 40 10 58 C3 40 3 14 10 2Z" fill="#fff" stroke="#cdd7ec" stroke-width="1.2"/><path d="M10 6 L10 58" stroke="#cdd7ec" stroke-width="1"/></svg>';

// oyuncunun karakteri büyük, piksel keskin
function mhkCharCanvas(p) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 48; c.className = 'mhkChar';
  try { const look = typeof lookWithGear === 'function' ? lookWithGear(p.look || playerLook(p.color), p === me ? gearLook() : p.gl) : (p.look || {}); c.getContext('2d').drawImage(charSpr(look, 0, 0), 0, 0); } catch (e) { }
  return c;
}

function mhkPlay(p) {
  if (document.getElementById('mhk')) return;
  const name = p.name, up = String(name).toLocaleUpperCase('tr');
  const d = document.createElement('div'); d.id = 'mhk';
  const letters = [...up].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  let feathers = '', sparks = '';
  for (let i = 0; i < 18; i++) feathers += `<i style="--x:${(Math.random() * 100).toFixed(1)}vw;--d:${(Math.random() * 3.2).toFixed(2)}s;--t:${(3.2 + Math.random() * 2).toFixed(2)}s;--r:${(Math.random() * 360) | 0}deg;--s:${(.5 + Math.random() * .7).toFixed(2)};--w:${(12 + Math.random() * 16) | 0}px">${MHK_FEATHER}</i>`;
  for (let i = 0; i < 30; i++) { const a = Math.random() * Math.PI * 2, r = 110 + Math.random() * 240; sparks += `<i style="--x:${(Math.cos(a) * r) | 0}px;--y:${(Math.sin(a) * r * .75) | 0}px;--d:${(1.85 + Math.random() * .3).toFixed(2)}s;--s:${(.5 + Math.random() * .9).toFixed(2)}">${i % 3 ? '✧' : '✦'}</i>`; }
  const wing = mhkWingSVG();
  d.innerHTML = `<div class="mhkVig"></div><div class="mhkHeaven"></div><div class="mhkRays"></div><div class="mhkFeath">${feathers}</div>
    <div class="mhkStage"><div class="mhkRing"></div><div class="mhkSp">${sparks}</div>
      <div class="mhkAngel"><div class="mhkAura"></div><div class="mhkWing l">${wing}</div><div class="mhkWing r">${wing}</div><div class="mhkBody"><div class="mhkHalo"></div></div></div>
      <div class="mhkName" data-notl>${letters}</div></div>`;
  d.querySelector('.mhkBody').appendChild(mhkCharCanvas(p));
  // başka oyuncu ise sahne kendi karakterimizin üstüne değil, Mehlika'nın ekrandaki yerine iner
  if (p !== me && p.map === me.map && typeof camX === 'number') { try {
    const dpr = cv.width / innerWidth, scr = wx => (wx * T - camX) * Z / dpr, sx = scr(p.rx ?? p.x), mx = scr(me.x), lo = innerWidth * .2, hi = innerWidth * .8;
    let x = sx; if (Math.abs(x - mx) < 240) { x = mx + (x >= mx ? 240 : -240); if (x < lo || x > hi) x = mx + (x < lo ? 240 : -240); }
    d.querySelector('.mhkStage').style.left = Math.max(lo, Math.min(hi, x)) + 'px';
  } catch (e) { } }
  document.body.appendChild(d);
  mhkChoir();
  setTimeout(() => { try { camShake = Math.max(camShake || 0, 1.6); } catch (e) { } try { if (typeof vibrate === 'function' && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) vibrate([30, 40, 30]); } catch (e) { } }, 1900);
  setTimeout(() => d.classList.add('out'), 4900);
  setTimeout(() => d.remove(), 5700);
  const now = performance.now(); MHK.aura[name] = { t0: now, until: now + 7500 };
}

// oyun haritasında: gökten iniş, piksel kanatlar, hale, ışık sütunu, parıltı
function mhkPixWing() {
  if (mhkPixWing.c) return mhkPixWing.c;
  const c = document.createElement('canvas'); c.width = 14; c.height = 14; const g = c.getContext('2d');
  const rows = ['.......####...', '....###WWWW#..', '..##WWWWWWWW#.', '.#WWWWWWWWWWW#', '#WWWWWWWWWWW#.', '#WWWWLWWWWW#..', '#WWWLWWLWW#...', '.#WLWWLWW#....', '.#WWLWW#......', '..#WLW#.......', '..#WW#........', '...##.........'];
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; g.fillStyle = ch === '#' ? '#9aa8c8' : ch === 'L' ? '#dfe6f5' : '#ffffff'; g.fillRect(x, y + 1, 1, 1); }));
  return (mhkPixWing.c = c);
}
addEventListener('load', () => {
  if (typeof drawPlayer !== 'function') return;
  const orig = drawPlayer;
  drawPlayer = function (g, p, x, y) {
    const A = p && p.name && MHK.aura[p.name];
    if (!A) return orig(g, p, x, y);
    const now = performance.now(), left = A.until - now;
    if (left <= 0) { delete MHK.aura[p.name]; return orig(g, p, x, y); }
    const k = Math.min(1, left / 1200), el = (now - A.t0) / 1700, desc = el < 1 ? Math.pow(1 - el, 2.2) : 0, lift = desc * 46 + (el >= 1 ? Math.sin(now / 380) * 1.2 : 0);
    const X = x * T, Y = y * T, top = Y - lift;
    // ışık sütunu ve yerdeki parıltı
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createLinearGradient(0, Y - 90, 0, Y + 4); gr.addColorStop(0, 'rgba(255,250,230,0)'); gr.addColorStop(.55, `rgba(255,244,210,${.3 * k})`); gr.addColorStop(1, `rgba(255,250,235,${.5 * k})`);
    g.fillStyle = gr; g.fillRect(X - 11, Y - 90, 22, 94);
    g.fillStyle = `rgba(255,245,215,${.32 * k})`; g.beginPath(); g.ellipse(X, Y + 3, 14, 5, 0, 0, 7); g.fill();
    g.restore();
    // kanatlar (karakterin arkasında, çırpar)
    const w = mhkPixWing(), flap = Math.sin(now / (desc > 0 ? 70 : 160)) * .28, wy = top - 18;
    g.save(); g.globalAlpha = k;
    for (const s of [-1, 1]) { g.save(); g.translate(X + s * 2, wy); g.scale(s * -1, 1); g.rotate(-flap); g.drawImage(w, -14, -6, 14, 14); g.restore(); }
    g.restore();
    orig(g, p, x, y - lift / T);
    // hale
    g.save(); g.globalAlpha = k; g.strokeStyle = '#ffe9a0'; g.lineWidth = 1.2; g.shadowColor = '#fff2b0'; g.shadowBlur = 6;
    g.beginPath(); g.ellipse(X, top - 27 + Math.sin(now / 300) * .8, 5, 1.6, 0, 0, 7); g.stroke(); g.restore();
    if (typeof particles !== 'undefined' && Math.random() < .55 * k) particles.push({ x: X + (Math.random() - .5) * 22, y: top - Math.random() * 28, vx: (Math.random() - .5) * 8, vy: -12 - Math.random() * 14, l: .9, c: Math.random() < .6 ? '#ffffff' : '#ffe9a0', s: Math.random() < .3 ? 2 : 1 });
  };
});

// giriş algılama: yeni gelen oyuncular ve oyunu açan Mehlika'nın kendisi
setInterval(() => {
  try {
    const run = typeof running !== 'undefined' && running && typeof me !== 'undefined';
    if (!run) { MHK.wasRunning = false; MHK.seen.clear(); return; }
    const ids = Object.keys(others || {});
    if (!MHK.wasRunning) {
      MHK.wasRunning = true; ids.forEach(id => MHK.seen.add(id));
      if (isMehlika(me.name)) setTimeout(() => mhkPlay(me), 900);
      return;
    }
    for (const id of ids) {
      if (MHK.seen.has(id)) continue;
      const p = others[id]; if (!p || !p.name) continue;
      MHK.seen.add(id);
      if (isMehlika(p.name)) mhkPlay(p);
    }
    for (const id of [...MHK.seen]) if (!others[id]) MHK.seen.delete(id);
  } catch (e) { }
}, 300);
