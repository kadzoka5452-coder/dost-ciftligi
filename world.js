'use strict';
/* =========================================================
   Tek parça dünya hissi: komşu haritalar kenarda görünür,
   açık havadaki geçişler kararmadan olur. Kıyı köpüğü,
   zemin süsleri, merak uyandıran keşif noktaları, doğal
   ayak sesleri.
   ========================================================= */
// ---------------- komşu haritalar ----------------
function neighborsOf(m) {
  if (m._nb) return m._nb; const out = [], seen = new Set();
  if (!m.indoor) for (const [k, w] of Object.entries(m.warps)) {
    const B = MAPS[w.to]; if (!B || B.indoor || seen.has(w.to)) continue;
    const [ax, ay] = k.split(',').map(Number); let ox, oy;
    if (ax === 0) { ox = -w.tx; oy = ay - w.ty; } else if (ax === m.w - 1) { ox = m.w - 1 - w.tx; oy = ay - w.ty; }
    else if (ay === 0) { oy = -w.ty; ox = ax - w.tx; } else if (ay === m.h - 1) { oy = m.h - 1 - w.ty; ox = ax - w.tx; } else continue;
    seen.add(w.to); out.push({ id: w.to, ox, oy, side: ax === 0 ? 'w' : ax === m.w - 1 ? 'e' : ay === 0 ? 'n' : 's' });
  }
  return m._nb = out;
}
const SEAMLESS = false;
// dokunmatikte eşya çubuğu ekranın altını kapatır: kamera, haritanın alt kenarını (kapıları) çubuğun üstüne taşıyabilsin
function hotbarPad() {
  if (typeof IS_TOUCH === 'undefined' || !IS_TOUCH) return 0;
  const now = performance.now(), c = hotbarPad;
  if (!c.t || now - c.t > 1000) { c.t = now; const hb = document.getElementById('hotbar'); c.v = hb && !hb.classList.contains('hidden') ? Math.max(0, innerHeight - hb.getBoundingClientRect().top) + 6 : 0; }
  return c.v;
}
function camClamp(m, tx, ty, vw, vh) {
  vh -= hotbarPad() * (cv.width / innerWidth) / Z;
  const mapW = m.w * T, mapH = m.h * T, nb = SEAMLESS ? neighborsOf(m) : [], has = s => nb.some(n => n.side === s);
  const minX = has('w') ? -vw * .5 : 0, maxX = has('e') ? mapW - vw * .5 : mapW - vw, minY = has('n') ? -vh * .5 : 0, maxY = has('s') ? mapH - vh * .5 : mapH - vh;
  tx = vw >= mapW && !nb.length ? (mapW - vw) / 2 : Math.max(minX, Math.min(maxX, tx));
  ty = vh >= mapH && !nb.length ? (mapH - vh) / 2 : Math.max(minY, Math.min(maxY, ty));
  return [tx, ty];
}
function drawNeighbors(g, m, cx, cy, vw, vh) {
  if (!SEAMLESS) return;
  for (const n of neighborsOf(m)) {
    const N = MAPS[n.id]; if (!N || !N.base) continue;
    const X0 = n.ox * T, Y0 = n.oy * T;
    if (X0 > cx + vw || Y0 > cy + vh || X0 + N.w * T < cx || Y0 + N.h * T < cy) continue;
    g.save(); g.translate(X0, Y0); blitVisible(g, N.base, 0, 0, cx - X0, cy - Y0, vw, vh);
    const lx0 = (cx - X0) / T - 3, ly0 = (cy - Y0) / T - 3, lx1 = lx0 + vw / T + 6, ly1 = ly0 + vh / T + 6;
    const items = [];
    for (const p of N.props) { if (p.x < lx0 || p.x > lx1 || p.y < ly0 || p.y > ly1 + 2) continue; const s = propSprite(p); if (!s) continue; const [dx, dy] = propPos(p, s); items.push([p.y, () => g.drawImage(s, dx, dy)]); }
    const TL2 = SEASPR ? SEASPR.trees : SPR.trees;
    for (const [key, o] of Object.entries(O(n.id))) { if (o.k !== 'tree') continue; const [x, y] = key.split(',').map(Number); if (x < lx0 || x > lx1 || y < ly0 || y > ly1) continue; items.push([y, () => g.drawImage(TL2[(x * 7 + y * 13) % TL2.length], x * T - 8, y * T - 28)]); }
    items.sort((a, b) => a[0] - b[0]); for (const [, f] of items) f();
    g.restore();
  }
}
// ---------------- kayarak geçiş ----------------
// harita kenarından komşu açık hava bölgesine geçerken ekran kararmaz:
// eski görüntü gidilen yönün tersine kayar, yeni bölge o yönden kayarak gelir
const SLIDE = { img: null, t0: 0, dx: 0, dy: 0, dur: 520 };
function slideStart(side) {
  try {
    if (!SLIDE.img) SLIDE.img = document.createElement('canvas');
    const c = SLIDE.img; if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
    // eski görüntüyü oyuncusuz çiz: oyuncu yeni bölgeyle birlikte gelir, iki kez görünmez
    SLIDE.on = false; SLIDE.noMe = true; try { render(0); } catch (e) { } SLIDE.noMe = false;
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(cv, 0, 0);
    SLIDE.dx = side === 'e' ? -1 : side === 'w' ? 1 : 0; SLIDE.dy = side === 's' ? -1 : side === 'n' ? 1 : 0;
    SLIDE.t0 = performance.now(); SLIDE.on = true;
  } catch (e) { SLIDE.on = false; }
}
let slideTmp = null;
function slideDraw(g) {
  if (!SLIDE.on) return;
  const p = (performance.now() - SLIDE.t0) / SLIDE.dur; if (p >= 1) { SLIDE.on = false; return; }
  const k = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, Wc = cv.width, Hc = cv.height;
  if (!slideTmp) slideTmp = document.createElement('canvas');
  if (slideTmp.width !== Wc || slideTmp.height !== Hc) { slideTmp.width = Wc; slideTmp.height = Hc; }
  const tg = slideTmp.getContext('2d'); tg.clearRect(0, 0, Wc, Hc); tg.drawImage(cv, 0, 0);
  const ox = Math.round(SLIDE.dx * k * Wc), oy = Math.round(SLIDE.dy * k * Hc);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#000'; g.fillRect(0, 0, Wc, Hc);
  g.drawImage(SLIDE.img, ox, oy);
  g.drawImage(slideTmp, ox - SLIDE.dx * Wc, oy - SLIDE.dy * Hc);
  g.restore();
}
function edgeSide(m, w) {
  for (const [k, v] of Object.entries(m.warps)) if (v === w) { const [x, y] = k.split(',').map(Number); return x === 0 ? 'w' : x === m.w - 1 ? 'e' : y === 0 ? 'n' : y === m.h - 1 ? 's' : null; }
  return null;
}
function seamlessWarp(m, to, tx, ty, w) {
  if (m.indoor || !MAPS[to] || MAPS[to].indoor) return false;
  if (!SEAMLESS) {
    const side = edgeSide(m, w); if (!side) return false;
    slideStart(side);
    Object.assign(me, { map: to, x: tx + .5, y: ty + .6, dir: w.dir }); camX = null;
    fish = null; particles.length = 0; editMode = false; showMapName(); refreshEditBtn(); me.walk = null;
    return true;
  }
  const n = neighborsOf(m).find(q => q.id === to); if (!n) return false;
  Object.assign(me, { map: to, x: tx + .5, y: ty + .6, dir: w.dir });
  if (camX !== null) { camX -= n.ox * T; camY -= n.oy * T; }
  fish = null; editMode = false; showMapName(); refreshEditBtn(); me.walk = null;
  return true;
}
// ---------------- kıyı köpüğü ----------------
function drawShore(g, m, now) {
  if (m.indoor) return;
  if (!m._shore) { m._shore = []; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (tget(m, x, y) === TT.W) { const s = [[0, -1], [0, 1], [-1, 0], [1, 0]].filter(([dx, dy]) => { const v = tget(m, x + dx, y + dy); return v !== TT.W && v !== TT.BR && v !== TT.VOID; }); if (s.length) m._shore.push([x, y, s]); } }
  const vx0 = camX / T - 1, vy0 = camY / T - 1, vx1 = vx0 + cv.width / Z / T + 2, vy1 = vy0 + cv.height / Z / T + 2;
  for (const [x, y, s] of m._shore) {
    if (x < vx0 || x > vx1 || y < vy0 || y > vy1) continue;
    for (const [dx, dy] of s) {
      const ph = Math.sin(now / 700 + x * 1.7 + y * 2.3), a = .25 + .35 * Math.max(0, ph);
      g.fillStyle = `rgba(255,255,255,${a})`;
      if (dy === -1) g.fillRect(x * T + 2 + ph * 2, y * T + 3, 10, 1); else if (dy === 1) g.fillRect(x * T + 3 - ph * 2, y * T + 12, 9, 1);
      else if (dx === -1) g.fillRect(x * T + 2, y * T + 3 + ph * 2, 1, 9); else g.fillRect(x * T + 13, y * T + 4 - ph * 2, 1, 8);
    }
  }
}
// ---------------- zemin süsleri ----------------
function decorateBase(m) {
  if (m.indoor || m.cave || !m.base) return;
  const g = m.base.getContext('2d'), R = mulberry(m.seed * 31 + 7), sz = W ? seasonOf(W.day) : 0;
  const cols = [['#ff9ec4', '#ffd84a', '#ffffff', '#b48cff'], ['#ffffff', '#7fb8ff', '#ff6b6b', '#ffd84a'], ['#f08a24', '#c0392b', '#e8c060'], ['#ffffff', '#e8f0ff']][sz];
  const isPath = v => v === TT.D || v === TT.C || v === TT.BR;
  for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
    if (tget(m, x, y) !== TT.G) continue; const r = R(), X = x * T, Y = y * T;
    const nearPath = isPath(tget(m, x + 1, y)) || isPath(tget(m, x - 1, y)) || isPath(tget(m, x, y + 1)) || isPath(tget(m, x, y - 1));
    if (r < .055) { const c = cols[Math.floor(R() * cols.length)], fx = X + 2 + Math.floor(R() * 10), fy = Y + 3 + Math.floor(R() * 9); for (let i = 0; i < 3; i++) { const ax = fx + Math.floor(R() * 5) - 2, ay = fy + Math.floor(R() * 4) - 2; g.fillStyle = '#3f7a32'; g.fillRect(ax, ay + 1, 1, 2); g.fillStyle = c; g.fillRect(ax - (sz === 3 ? 0 : 1), ay, sz === 3 ? 1 : 2, 1); } }
    else if (r < .085 && nearPath) { const px = X + Math.floor(R() * 12), py = Y + Math.floor(R() * 12); g.fillStyle = '#7d8486'; g.fillRect(px, py, 3, 2); g.fillStyle = '#a3a9ab'; g.fillRect(px, py, 2, 1); }
    else if (r < .11) { const px = X + Math.floor(R() * 12), py = Y + 4 + Math.floor(R() * 8); g.fillStyle = sz === 2 ? '#a8822a' : '#4f9a3c'; g.fillRect(px, py, 1, 3); g.fillRect(px + 2, py + 1, 1, 2); g.fillRect(px - 2, py + 1, 1, 2); }
  }
}
const _prepMap0 = prepMap;
prepMap = function (m) { _prepMap0(m); try { decorateBase(m); } catch (e) { } };

// ---------------- keşif noktaları ----------------
Object.assign(PDEF, { statue: { fw: 1, fh: 1, solid: 1 }, lockbox: { fw: 1, fh: 1, solid: 1 } });
function buildPoiSprites() {
  PSPR.statue = mk(18, 34, g => { sR(g, 2, 26, 14, 7, '#7d8486'); sR(g, 2, 26, 14, 2, '#a3a9ab'); sE(g, 9, 8, 4, 4.5, '#9aa2a4'); sR(g, 5, 12, 8, 14, '#8f979a'); sR(g, 3, 14, 3, 9, '#8f979a'); sR(g, 12, 14, 3, 9, '#8f979a'); sR(g, 7, 7, 1, 1, '#5e6466'); sR(g, 10, 7, 1, 1, '#5e6466'); for (const [x, y] of [[4, 20], [12, 17], [8, 28], [14, 29]]) sR(g, x, y, 2, 1, '#5aa84a'); sE(g, 9, 3, 3.5, 1.2, '#7aa860'); }, OUTC);
  PSPR.lockbox = mk(18, 16, g => { sR(g, 1, 5, 16, 10, '#5a3a22'); sE(g, 9, 6, 8, 3, '#7a4a24'); sR(g, 1, 9, 16, 1.5, '#3a3a44'); sR(g, 4, 5, 1.5, 10, '#3a3a44'); sR(g, 12.5, 5, 1.5, 10, '#3a3a44'); sR(g, 7.5, 8, 3, 4, '#c9a53e'); sR(g, 8.5, 10, 1, 1.5, '#2a2a2a'); for (const [x, y] of [[2, 12], [14, 7], [6, 14]]) sR(g, x, y, 2, 1, '#4a8a3a'); }, OUTC);
}
const POIS = [
  { id: 'oldwell', map: 'forest', at: [22, 36], prop: 'well' }, { id: 'statue', map: 'deepforest', at: [33, 18], prop: 'statue' },
  { id: 'lockbox', map: 'deepforest', at: [10, 9], prop: 'lockbox' }, { id: 'wreck', map: 'lake', at: [37, 24], prop: null },
];
function poiSpot(m, x, y) { for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const tx = x + dx, ty = y + dy; if (tget(m, tx, ty) === TT.G && !occupied(m, tx, ty, 0) && !occupied(m, tx, ty + 1, 0)) return [tx, ty]; } return [x, y]; }
function placePois() {
  for (const p of POIS) { const m = MAPS[p.map]; if (!m) continue; const [x, y] = p.prop ? poiSpot(m, p.at[0], p.at[1]) : p.at; if (p.prop) addProp(m, p.prop, x, y); addAct(m, x, y, x + (p.id === 'wreck' ? 1 : 0), y, p.id); p.xy = [x, y]; }
}
function poiCtx(ak) {
  if (ak === 'oldwell') return { e: '🪣', fn: () => act({ k: 'poi', id: 'oldwell' }) };
  if (ak === 'statue') return { e: '🙏', fn: () => act({ k: 'poi', id: 'statue' }) };
  if (ak === 'lockbox') return { e: '🔒', fn: () => act({ k: 'poi', id: 'lockbox', key: invCount('pasli_anahtar') }) };
  if (ak === 'wreck') return { e: '⛵', fn: () => act({ k: 'poi', id: 'wreck' }) };
  return null;
}
function poiItems() {
  IT.pasli_anahtar = { n: 'Paslı Anahtar', e: '🗝️', d: 'Eski kuyunun dibinden çıktı. Bir yerlerde bir kilit onu bekliyor olmalı...' };
  IT.dede_mektup = { n: 'Osman\'ın Gençlik Mektubu', e: '📜', sell: 1, d: '"Bu sandığı bulan kişi, ormanı benim kadar seviyor demektir. Hazinem artık senin. — Osman, 1974"' };
}
function poiIcons() { ICON.pasli_anahtar = mk(16, 16, g => { sE(g, 5, 5, 3.5, 3.5, '#a8703c'); sE(g, 5, 5, 1.5, 1.5, '#5a3a1a'); sR(g, 7, 7, 7, 2, '#a8703c'); sR(g, 11, 9, 2, 3, '#a8703c'); sR(g, 13, 9, 1, 2, '#8a5a2e'); }); ICON.dede_mektup = mk(16, 16, g => { sR(g, 3, 2, 10, 12, '#f2e2b8'); for (let y = 4; y < 12; y += 2) sR(g, 5, y, 6, 1, '#8a6a4a'); sE(g, 11, 12, 2, 2, '#c0392b'); }); }
function poiAction(pid, a, r) {
  const p = pid === 'host' ? me : others[pid], name = (p && p.name) || 'Çiftçi'; W.poi = W.poi || {}; const P = W.poi, day = W.day;
  if (a.id === 'oldwell') {
    const k = 'well|' + name; if (P[k] === day) { r.msg = '🪣 Kuyu bugün sessiz. Yarın tekrar bak.'; return; } P[k] = day;
    if (!P.key && (Math.random() < .25 || (W.story && W.story.ch >= 3))) { P.key = name; r.give.pasli_anahtar = 1; r.msg = '🗝️ Kovanın içinde paslı bir anahtar var! Bu neyi açar acaba?'; }
    else { const [id, n] = pick([['stone', 3], ['copper', 2], ['hazel', 2], ['mushroom', 1], ['iron', 1]]); r.give[id] = n; r.msg = pick(['🪣 Kovayı çektin... içinden ' + IT[id].n + ' çıktı.', '🪣 Derinlerden bir yankı... Kovada ' + IT[id].n + ' var.']); }
  } else if (a.id === 'statue') {
    const k = 'statue|' + name; if (P[k] === day) { r.msg = '🗿 Heykel bugün dualarını duydu. Yarın gel.'; return; } P[k] = day;
    const b = pick(['energy', 'speed', 'luck', 'xp']); r.statue = b; r.msg = { energy: '🗿 İçini bir sıcaklık kapladı... Enerjin doldu!', speed: '🗿 Rüzgâr sanki seni itiyor... Bugün daha hızlısın!', luck: '🗿 Heykelin gözleri parladı... Bugün şanslısın!', xp: '🗿 Ormanın bilgisi zihnine aktı... Toplayıcılık tecrübesi!' }[b];
  } else if (a.id === 'lockbox') {
    if (P.box) { r.msg = '📦 Sandık boş. İçindekiler artık senin hikâyende.'; return; }
    if (!(a.key > 0)) { r.msg = '🔒 Paslı, eski bir sandık. Kilidi var ama anahtarı yok...'; return; }
    P.box = name; r.give.pasli_anahtar = -1; r.give.dede_mektup = 1; r.give.r_luck = 1; r.give.pinar = 1; W.money += TL(2000);
    r.msg = `🔓 Anahtar döndü! İçinde bir mektup, şans yüzüğü, Pınar Suyu ve ${fmtTL(TL(2000))}!`;
    const txt = `🗝️ ${name} ormandaki gizli sandığı açtı!`; showChat('npc', '🌲 Orman', txt); broadcast({ t: 'chat', id: 'npc', name: '🌲 Orman', text: txt });
  } else if (a.id === 'wreck') {
    const wk = Math.floor(day / 7), k = 'wreck|' + name; if (P[k] === wk) { r.msg = '⛵ Batık kayıkta bu hafta başka bir şey yok.'; return; } P[k] = wk;
    const [[id, n]] = rollChestLoot(Math.max(1, W.deepest || 1), false); r.give[id] = (r.give[id] || 0) + n; r.msg = `⛵ Batık kayığın altında bir şey parladı: ${IT[id].n}${n > 1 ? ' ×' + n : ''}!`;
  }
  r.ok = true; dirty = true;
}
function poiRes(r) {
  if (!r.statue) return;
  if (r.statue === 'energy') energy = ENERGYMAX; else if (r.statue === 'speed') { buffs.spd = .3; buffs.spdUntil = Date.now() + 300000; } else if (r.statue === 'luck') { buffs.luckUntil = Date.now() + 600000; } else gainXP('forage', 80);
}

// ---------------- doğal ayak sesleri ----------------
let footAlt = 0;
Object.assign(SFX, {
  step_grass: v => { footAlt ^= 1; nz({ dur: .075, type: 'bandpass', f: vary(2400, .25) * (footAlt ? 1 : .88), q: .8, g: .03 * v, at: .01 }); nz({ dur: .05, type: 'lowpass', f: vary(420), g: .025 * v, at: .006 }); },
  step_dirt: v => { footAlt ^= 1; nz({ dur: .06, type: 'lowpass', f: vary(650, .2) * (footAlt ? 1 : .9), g: .06 * v, at: .004 }); nz({ dur: .03, type: 'bandpass', f: vary(2100), q: 1.5, g: .012 * v, when: .012 }); },
  step_stone: v => { footAlt ^= 1; nz({ dur: .035, type: 'bandpass', f: vary(2000, .2) * (footAlt ? 1 : .9), q: 2.5, g: .035 * v, at: .002 }); tn({ f: vary(170), f2: 110, dur: .04, g: .02 * v }); },
  step_wood: v => { footAlt ^= 1; tn({ type: 'triangle', f: vary(115) * (footAlt ? 1 : .92), f2: 72, dur: .07, g: .06 * v, at: .003 }); nz({ dur: .045, type: 'bandpass', f: vary(650), q: 2, g: .025 * v }); },
  step_sand: v => { footAlt ^= 1; nz({ dur: .1, type: 'bandpass', f: vary(3400, .3), q: .6, g: .022 * v, at: .015 }); },
  step_snow: v => { footAlt ^= 1; nz({ dur: .09, type: 'bandpass', f: vary(1050, .2), q: 2.2, g: .045 * v, at: .012 }); nz({ dur: .05, type: 'bandpass', f: vary(2300), q: 2, g: .018 * v, when: .03 }); },
  step_cave: v => { footAlt ^= 1; nz({ dur: .035, type: 'bandpass', f: vary(1700, .2), q: 2.5, g: .03 * v, at: .002 }); tn({ f: vary(140), f2: 95, dur: .05, g: .02 * v }); if (SND.echo) nz({ dur: .03, type: 'bandpass', f: 1500, q: 2, g: .02 * v, out: SND.echo }); },
});
