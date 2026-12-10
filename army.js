'use strict';
/* =========================================================
   Gölge Ordusu ve Saldırı Dalgaları
   - Seçkin ruhlar: bazen daha büyük, auralı, 3 kat canlı ruh çıkar.
   - Dalgalar: madende bir katta kaldıkça ruh dalgaları gelir.
     İlki 60 sn sonra, sonra 45 sn'de bir. Önce uyarı gelir, ruhlar
     karanlıktan sızar. Her dalga daha kalabalık; her 3. dalgada seçkin
     ruh. Dalga temizlenince sandık belirir. Kattan çıkınca sıfırlanır.
   - Gölge Ordusu (yalnızca Kadir): öldürdüğü canavar %10 ihtimalle
     ordusuna katılır (en çok 8). Madende F ya da 🌑 düğmesiyle çağırır:
     yerden kara bir halkadan yükselip 20 sn canavarlara saldırırlar,
     sonra gölgeye dönerler. 2 dakikada bir. Askerler ölmez.
     Eski "Gölge Anı" (canavar dondurma) bunun yerine kalktı.
   ========================================================= */
const ARMY = { max: 8, chance: .1, dur: 20000, cd: 120000, cdU: 0, hits: [], mons: null, monMap: '', view: [], prev: {}, fx: [], btn: null, hinted: false, sil: new Map(), lastSend: 0, was: 0 };
const WAVE = { first: 60, every: 45, warn: null, seep: [], cur: {}, ban: null, banU: 0, hud: null };
const armyMine = id => { const f = /^mine_(\d+)$/.exec(id || ''); return f ? +f[1] : 0; };
const armyKey = () => 'dc_army_' + ((W && W.code) || 'x') + '_' + ((me && me.name) || '');
function armyList() { try { const v = JSON.parse(localStorage.getItem(armyKey()) || '[]'); return Array.isArray(v) ? v.filter(u => Array.isArray(u) && MONS[u[0]] && !MONS[u[0]].boss).slice(0, ARMY.max) : []; } catch (e) { return []; } }
function armySave(l) { try { localStorage.setItem(armyKey(), JSON.stringify(l.slice(0, ARMY.max))); } catch (e) { } }
const armyName = k => (MONS[k] && MONS[k].n) || k;

// ---------------- ev sahibi: dalgalar ----------------
function waveSend(ev) { waveFx(ev); if (typeof broadcast === 'function') broadcast(ev); }
function waveHost(dt) {
  W.wave = W.wave || {}; const players = bondAll(), floors = new Set(players.filter(p => armyMine(p.map)).map(p => p.map));
  for (const k of Object.keys(W.wave)) if (!floors.has(k)) delete W.wave[k];
  for (const map of floors) {
    const n = armyMine(map), w = W.wave[map] || (W.wave[map] = { t: 0, n: 0, next: WAVE.first, warned: 0, alive: [] });
    w.t += dt;
    if (!w.warned && w.t >= w.next - 5) { w.warned = 1; waveSend({ t: 'wave', map, n: w.n + 1, warn: 1 }); }
    if (w.t >= w.next) { w.n++; w.next = w.t + WAVE.every; w.warned = 0; waveSpawn(map, n, w); }
    if (w.alive.length) {
      const ids = new Set(((W.mons && W.mons[map]) || []).map(o => o.id)); w.alive = w.alive.filter(id => ids.has(id));
      if (!w.alive.length) waveReward(map, n, w);
    }
  }
}
function waveSpawn(map, n, w) {
  const m = MAPS[map] || buildMineFloor(n), list = (W.mons[map] || (W.mons[map] = [])), objs = O(map);
  const here = bondAll().filter(p => p.map === map);
  const cnt = Math.min(14, 3 + w.n * 2 + Math.floor(n / 6), Math.max(0, 34 - list.length));
  const sc = (1 + n * .12) * (1 + w.n * .1), dsc = (1 + n * .06) * (1 + w.n * .05), tier = n >= 20 ? 2 : n >= 10 ? 1 : 0, sp = [], now = Date.now();
  for (let i = 0, tries = 0; i < cnt && tries < 400; tries++) {
    const x = 1 + Math.floor(Math.random() * (m.w - 2)), y = 1 + Math.floor(Math.random() * (m.h - 2));
    if (!walkableFor(m, x, y) || objs[K(x, y)]) continue;
    const dmin = Math.min(...here.map(p => Math.hypot(p.x - x, p.y - y)));
    if (dmin < 6 || (dmin > 20 && tries < 300)) continue;
    const r = Math.random(), k = n >= 28 && r < .18 ? 'spirit' : n >= 20 && r < .38 ? 'skel' : n >= 15 && r < .55 ? 'crab' : n >= 5 && r < .75 ? 'bat' : 'slime', M = MONS[k];
    const el = w.n % 3 === 0 && i === 0 ? 1 : 0, hm = el ? 3 : 1;
    const mo = { id: W.nid++, k, tier, el, x: x + .5, y: y + .5, hp: Math.round(M.hp * sc * hm), max: Math.round(M.hp * sc * hm), dmg: Math.round(M.dmg * dsc * (el ? 1.5 : 1)), cd: 1.2, wait: 0, al: now + 90000 };
    list.push(mo); w.alive.push(mo.id); sp.push([mo.x, mo.y]); i++;
  }
  waveSend({ t: 'wave', map, n: w.n, sp }); dirty = true;
}
function waveReward(map, n, w) {
  const m = MAPS[map] || buildMineFloor(n), objs = O(map), p = bondAll().find(q => q.map === map);
  if (p) {
    for (let r = 1; r < 5; r++) {
      let done = false;
      for (let a = 0; a < 8 && !done; a++) { const x = Math.floor(p.x + Math.cos(a / 8 * 6.28) * r), y = Math.floor(p.y + Math.sin(a / 8 * 6.28) * r); if (walkableFor(m, x, y) && !objs[K(x, y)]) { objs[K(x, y)] = { k: 'mchest', loot: rollChestLoot(n, w.n % 3 === 0), gold: TL(n * 10 * (1 + w.n * .3)) }; done = true; } }
      if (done) break;
    }
  }
  waveSend({ t: 'wave', map, n: w.n, clr: 1 }); dirty = true;
}

// ---------------- ev sahibi: ordu ----------------
function armyCall(pid, a) {
  const r = { give: {}, msg: null, ok: false }, p = pid === 'host' ? me : others[pid]; if (!p || !isKadir(p.name)) return r;
  const n = armyMine(a.map); if (!n || p.map !== a.map) { r.msg = 'Ordun yalnızca madende çağrılabilir.'; return r; }
  W.armyCd = W.armyCd || {}; const now = Date.now();
  if ((W.armyCd[p.name] || 0) > now) { r.msg = 'Ordun henüz toparlanmadı.'; return r; }
  const units = (Array.isArray(a.u) ? a.u : []).filter(u => Array.isArray(u) && MONS[u[0]] && !MONS[u[0]].boss).slice(0, ARMY.max);
  if (!units.length) return r;
  W.armyCd[p.name] = now + ARMY.cd - 1500;
  const m = MAPS[a.map] || buildMineFloor(n), L = (W.ally = W.ally || {})[a.map] || (W.ally[a.map] = []);
  units.forEach(([k, tier, el], i) => {
    const ang = i / units.length * Math.PI * 2, [x, y] = nearestWalkable(m, Math.floor(p.x + Math.cos(ang) * 1.4), Math.floor(p.y + Math.sin(ang) * 1.4));
    const t = Math.max(0, Math.min(2, tier | 0));
    L.push({ id: W.nid++, own: p.name, k, tier: t, el: el ? 1 : 0, x: x + .5, y: y + .5, dir: 0, cd: .8 + i * .1, b: now, until: now + ARMY.dur, slot: ang, dmg: Math.round((8 + n * 1.2) * (1 + t * .3) * (el ? 1.5 : 1)), at: 0 });
  });
  const ev = { t: 'armyfx', map: a.map, x: p.x, y: p.y, n: units.length, name: p.name }; armyFxEv(ev); if (typeof broadcast === 'function') broadcast(ev);
  r.ok = true; return r;
}
function armyHost(dt) {
  const A = W.ally; if (!A) return; const now = Date.now(), players = bondAll();
  for (const [map, L] of Object.entries(A)) {
    const list = (W.mons && W.mons[map]) || [], n = armyMine(map), m = MAPS[map] || (n ? buildMineFloor(n) : null);
    for (let i = L.length - 1; i >= 0; i--) {
      const a = L[i], own = players.find(p => p.name === a.own);
      if (!m || !own || own.map !== map || now > a.until) { L.splice(i, 1); continue; }
      a.cd = Math.max(0, a.cd - dt);
      if (now - a.b < 700) continue;   // yerden yükseliyor
      let tj = -1, bd = 1e9;
      for (let j = 0; j < list.length; j++) { const o = list[j], d = Math.hypot(o.x - a.x, o.y - a.y); if (d < 10 && Math.hypot(o.x - own.x, o.y - own.y) < 14 && d < bd) { bd = d; tj = j; } }
      let gx, gy, sp = 4.6;
      if (tj >= 0) { gx = list[tj].x; gy = list[tj].y; }
      else { gx = own.x + Math.cos(a.slot + now / 4000) * 1.5; gy = own.y + Math.sin(a.slot + now / 4000) * 1.1; sp = 3.8; }
      const dx = gx - a.x, dy = gy - a.y, d = Math.hypot(dx, dy);
      if (tj >= 0 && d < .9) {
        if (a.cd <= 0) { a.cd = .75; a.at = now; hitMonster(m, list, tj, a.dmg, Math.random() < .15, dx || .1, dy); }
      } else if (d > .35) {
        const fly = MONS[a.k] && MONS[a.k].fly, st = Math.min(d, sp * dt), nx = a.x + dx / d * st, ny = a.y + dy / d * st;
        if (fly || walkableFor(m, Math.floor(nx), Math.floor(a.y))) a.x = nx;
        if (fly || walkableFor(m, Math.floor(a.x), Math.floor(ny))) a.y = ny;
        if (!fly && Math.hypot(a.x - own.x, a.y - own.y) > 9) { const [wx, wy] = nearestWalkable(m, Math.floor(own.x), Math.floor(own.y)); a.x = wx + .5; a.y = wy + .5; }
      }
      if (Math.abs(dx) > .05) a.dir = dx < 0 ? 1 : 2;
    }
    if (!L.length) delete A[map];
  }
  // ordu durumunu herkese yolla (saniyede 10 kez)
  const any = Object.keys(A).length;
  if ((any || ARMY.was) && now - ARMY.lastSend > 100 && typeof broadcast === 'function') {
    ARMY.lastSend = now; ARMY.was = any;
    broadcast({ t: 'ally', a: armyPack() });
  }
}
function armyPack() {
  const now = Date.now(), out = [];
  for (const [map, L] of Object.entries(W.ally || {})) for (const a of L) out.push([map, a.id, a.k, a.tier, a.el, Math.round(a.x * 100) / 100, Math.round(a.y * 100) / 100, a.dir, now - a.b, a.until - now, a.at ? now - a.at : 9999]);
  return out;
}
// herkes: görünür ordu listesi
function armyViewSet(arr) {
  const old = {}; for (const v of ARMY.view) old[v.id] = v; const pn = performance.now(), nv = [];
  for (const [map, id, k, tier, el, x, y, dir, age, left, atk] of arr || []) {
    if (!MONS[k]) continue; const o = old[id];
    nv.push({ id, map, k, tier, el, x, y, dir, rx: o ? o.rx : x, ry: o ? o.ry : y, b: pn - age, e: pn + left, atk: pn - atk });
  }
  for (const id of Object.keys(old)) if (!nv.find(v => v.id == id)) { const o = old[id]; if (o.map === me.map) ARMY.fx.push({ t: 'sink', x: o.rx, y: o.ry, at: pn }); }
  ARMY.view = nv;
}

// ---------------- Kadir'in cihazı: katılma ve çağırma ----------------
function armyTrack() {
  if (!bondIsK(me)) return;
  const now = performance.now(); ARMY.hits = ARMY.hits.filter(h => now - h.t < 900);
  const list = (W.mons && W.mons[me.map]) || [];
  if (ARMY.monMap !== me.map) { ARMY.monMap = me.map; ARMY.mons = null; }
  const cur = {}; for (const mo of list) cur[mo.id] = { x: mo.rx ?? mo.x, y: mo.ry ?? mo.y, k: mo.k, t: mo.tier || 0, el: mo.el || 0 };
  if (ARMY.mons) for (const [id, mo] of Object.entries(ARMY.mons)) {
    if (cur[id] || MONS[mo.k].boss) continue;
    if (!ARMY.hits.some(h => Math.hypot(h.x - mo.x, h.y - mo.y) < h.r)) continue;
    if (Math.random() >= (mo.el ? ARMY.chance * 2 : ARMY.chance)) continue;
    const l = armyList(); if (l.length >= ARMY.max) continue;
    l.push([mo.k, mo.t, mo.el]); armySave(l);
    toast(`🌑 ${mo.el ? 'Seçkin ' : ''}${armyName(mo.k)} ordunuza katıldı (${l.length}/${ARMY.max})`);
    ARMY.fx.push({ t: 'join', map: me.map, x: mo.x, y: mo.y, at: now });
    armySnd('join');
  }
  ARMY.mons = cur;
}
function armyUse() {
  if (!running || !bondIsK(me) || !armyMine(me.map) || me.faint || anyModalOpen()) return;
  if (typeof BOND !== 'undefined' && BOND.rmp) return;
  const l = armyList();
  if (!l.length) { toast('🌑 Ordunda henüz asker yok. Öldürdüğün canavarlar bazen ordunuza katılır.'); return; }
  const now = Date.now(); if (now < ARMY.cdU) { toast(`🌑 Ordun toparlanıyor: ${Math.ceil((ARMY.cdU - now) / 1000)} sn`); return; }
  ARMY.cdU = now + ARMY.cd; act({ k: 'armyCall', u: l });
}

// ---------------- sesler ----------------
function armySnd(kind, v = 1) {
  if (typeof SND === 'undefined' || !SND.ctx || SETTINGS.sfx <= 0) return;
  try {
    if (kind === 'call') { tn({ f: 55, f2: 40, dur: 1.4, g: .22 * v }); nz({ dur: 1.2, type: 'lowpass', f: 400, f2: 1400, g: .2 * v }); [196, 233, 277, 330].forEach((f, i) => tn({ type: 'sawtooth', f, dur: .9, g: .025 * v, when: .25 + i * .08 })); }
    else if (kind === 'join') { nz({ dur: .5, type: 'bandpass', f: 200, f2: 2600, q: 2, g: .12 * v }); [262, 311, 392].forEach((f, i) => tn({ type: 'triangle', f, dur: .45, g: .05 * v, when: i * .08 })); }
    else if (kind === 'warn') { if (typeof spiWhisper === 'function') spiWhisper(1.4); tn({ f: 70, f2: 62, dur: 3, g: .12 * v }); nz({ dur: 3, type: 'bandpass', f: 300, f2: 900, q: .8, g: .06 * v }); }
    else if (kind === 'clear') { [523, 659, 784, 1046].forEach((f, i) => tn({ type: 'triangle', f, dur: .4, g: .06 * v, when: i * .09 })); }
    else if (kind === 'sink') { nz({ dur: .5, type: 'lowpass', f: 900, f2: 200, g: .08 * v }); }
  } catch (e) { }
}

// ---------------- görüntü ve olaylar ----------------
function waveFx(ev) {
  if (!ev || typeof me === 'undefined' || ev.map !== me.map) return;
  const pn = performance.now();
  if (ev.warn) { WAVE.warn = { at: pn, n: ev.n }; waveBanner(`👻 Ruhlar yaklaşıyor… <b>Dalga ${ev.n}</b>`, 4500); armySnd('warn'); }
  else if (ev.clr) { waveBanner(`✅ Dalga ${ev.n} temizlendi! Yakında bir sandık belirdi.`, 3500); armySnd('clear'); }
  else if (ev.sp) { WAVE.cur[ev.map] = ev.n; for (const [x, y] of ev.sp) WAVE.seep.push({ x, y, at: pn + Math.random() * 400 }); }
}
function armyFxEv(ev) {
  if (!ev || typeof me === 'undefined' || ev.map !== me.map) return;
  ARMY.fx.push({ t: 'ring', x: ev.x, y: ev.y, at: performance.now() }); armySnd('call', ev.name === me.name ? 1 : .7);
  if (typeof shake === 'function') shake(2.5);
  if (ev.name === me.name) toast(`🌑 Ordun yükseldi: ${ev.n} asker, 20 saniye`);
}
function waveBanner(html, ms) {
  let b = WAVE.ban;
  if (!b || !b.isConnected) {
    b = WAVE.ban = document.createElement('div'); b.id = 'waveBan';
    b.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 118px);transform:translateX(-50%);z-index:40;pointer-events:none;padding:8px 16px;border-radius:10px;background:rgba(20,4,12,.85);border:2px solid #a0283c;color:#ffd8de;font:14px var(--font,system-ui);text-align:center;box-shadow:0 0 18px rgba(200,30,60,.5);transition:opacity .4s;opacity:0';
    document.body.appendChild(b);
  }
  b.innerHTML = html; b.style.opacity = '1'; clearTimeout(b._t); b._t = setTimeout(() => { b.style.opacity = '0'; }, ms);
}
function waveHud() {
  let h = WAVE.hud; const n = running && armyMine(me.map) ? WAVE.cur[me.map] || 0 : 0;
  if (!n) { if (h) h.style.display = 'none'; return; }
  if (!h || !h.isConnected) {
    h = WAVE.hud = document.createElement('div'); h.id = 'waveHud';
    h.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 86px);transform:translateX(-50%);z-index:30;pointer-events:none;padding:3px 10px;border-radius:8px;background:rgba(12,4,18,.75);border:1px solid #6b2a8a;color:#e6c8ff;font:12px var(--font,system-ui)';
    document.body.appendChild(h);
  }
  h.style.display = 'block'; const t = '👻 Dalga ' + n; if (h.textContent !== t) h.textContent = t;
}
function armySil(sp, el) {
  const key = sp; let c = ARMY.sil.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = sp.width + 2; c.height = sp.height + 2; const g = c.getContext('2d');
  // mor çerçeve
  for (const [ox, oy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(sp, ox, oy);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#9b3cff'; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'source-over';
  const t = document.createElement('canvas'); t.width = sp.width; t.height = sp.height; const tg = t.getContext('2d');
  tg.drawImage(sp, 0, 0); tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(14,3,24,.88)'; tg.fillRect(0, 0, t.width, t.height);
  g.drawImage(t, 1, 1); ARMY.sil.set(key, c); return c;
}
function armyDraw(g, now) {
  // dalga sızıntısı: karanlıktan yükselen kara duman
  for (let i = WAVE.seep.length - 1; i >= 0; i--) {
    const s = WAVE.seep[i], u = (now - s.at) / 1100; if (u > 1) { WAVE.seep.splice(i, 1); continue; } if (u < 0) continue;
    const X = s.x * T, Y = s.y * T + 3;
    g.fillStyle = `rgba(8,0,14,${.6 * (1 - u)})`; g.beginPath(); g.ellipse(X, Y, 6 + u * 6, 2 + u * 2, 0, 0, 7); g.fill();
    for (let j = 0; j < 6; j++) { const a = j * 1.05 + s.at, h = u * (12 + (j % 3) * 5); g.fillStyle = `rgba(${j % 2 ? 30 : 60},0,${j % 2 ? 50 : 80},${.7 * (1 - u)})`; g.fillRect(Math.round(X + Math.cos(a) * 5), Math.round(Y - h), 2, 3); }
  }
  // seçkin ruhların aurası (karanlığın üstünde)
  for (const mo of (W.mons && W.mons[me.map]) || []) {
    if (!mo.el) continue; const fly = MONS[mo.k] && MONS[mo.k].fly, X = (mo.rx ?? mo.x) * T, cy = (mo.ry ?? mo.y) * T - (fly ? 16 : 8), r = 20 + Math.sin(now / 180 + mo.id) * 4;
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(X, cy, 0, X, cy, r); gr.addColorStop(0, 'rgba(255,40,90,.32)'); gr.addColorStop(.55, 'rgba(150,30,230,.18)'); gr.addColorStop(1, 'rgba(150,30,230,0)'); g.fillStyle = gr; g.fillRect(X - r, cy - r, r * 2, r * 2);
    g.strokeStyle = `rgba(255,70,120,${.35 + .2 * Math.sin(now / 150)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(X, cy + 11, 10, 3.5, 0, 0, 7); g.stroke(); g.restore();
  }
  // ordu askerleri
  for (const v of ARMY.view) {
    if (v.map !== me.map) continue;
    v.rx += (v.x - v.rx) * .3; v.ry += (v.y - v.ry) * .3;
    const set = v.k === 'slime' ? SPR.slime[Math.min(2, v.tier || 0)] : SPR[v.k]; if (!set) continue;
    const sp = set[Math.floor(now / (v.k === 'bat' ? 90 : 220) + v.id) % set.length], sil = armySil(sp), fly = MONS[v.k].fly;
    const rise = Math.min(1, (now - v.b) / 700), sink = Math.min(1, Math.max(0, (v.e - now) / 600)), q = Math.min(rise, sink);
    const X = Math.round(v.rx * T), G = Math.round(v.ry * T) + 3, lift = fly ? 8 + Math.sin(now / 200 + v.id) * 2 : 0, sc = v.el ? 1.3 : 1;
    // ayak altında kara duman
    g.fillStyle = 'rgba(10,0,18,.55)'; g.beginPath(); g.ellipse(X, G, sp.width * .45 * sc, 2.6, 0, 0, 7); g.fill();
    for (let j = 0; j < 3; j++) { const a = now / 400 + j * 2.1 + v.id; g.fillStyle = 'rgba(70,20,110,.5)'; g.fillRect(Math.round(X + Math.cos(a) * 6), Math.round(G - 2 - ((now / 25 + j * 7) % 8)), 2, 2); }
    const lunge = now - v.atk < 160 ? (v.dir === 1 ? -3 : 3) : 0;
    g.save(); g.translate(X + lunge, G - lift);
    g.beginPath(); g.rect(-40, -60, 80, 60 + lift + 1); g.clip();
    g.scale(v.dir === 1 ? -sc : sc, sc);
    g.translate(0, (1 - q) * sp.height);
    g.globalAlpha = .4 + .6 * q;
    g.drawImage(sil, -(sil.width >> 1), -sil.height + 2);
    // mor yanan gözler
    const E = typeof SPI_EYES !== 'undefined' && SPI_EYES[v.k];
    if (E) { g.globalCompositeOperation = 'lighter'; for (const [ex, ey] of E.p) { const px = -(sp.width >> 1) + ex, py = -sp.height + 3 + ey; const gr = g.createRadialGradient(px, py, 0, px, py, 3.5); gr.addColorStop(0, 'rgba(200,110,255,.95)'); gr.addColorStop(1, 'rgba(160,60,255,0)'); g.fillStyle = gr; g.fillRect(px - 4, py - 4, 8, 8); g.fillStyle = '#f3ddff'; g.fillRect(Math.round(px - .5), Math.round(py - .5), 1, 1); } }
    g.restore();
    if (now - v.atk < 200) { const u = (now - v.atk) / 200; g.strokeStyle = `rgba(170,70,255,${1 - u})`; g.lineWidth = 1.5; g.beginPath(); g.arc(X + (v.dir === 1 ? -9 : 9), G - 7 - lift, 4 + u * 5, -1.2, 1.2); g.stroke(); }
  }
  // halkalar, katılma, gölgeye dönüş
  for (let i = ARMY.fx.length - 1; i >= 0; i--) {
    const f = ARMY.fx[i], u = (now - f.at) / (f.t === 'ring' ? 1300 : 800); if (u > 1) { ARMY.fx.splice(i, 1); continue; }
    const X = f.x * T, Y = f.y * T + 3;
    if (f.t === 'ring') {
      g.fillStyle = `rgba(6,0,12,${.65 * (1 - u)})`; g.beginPath(); g.ellipse(X, Y, 8 + u * 30, 3 + u * 11, 0, 0, 7); g.fill();
      g.strokeStyle = `rgba(160,60,255,${1 - u})`; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y, 6 + u * 34, 2.5 + u * 12, 0, 0, 7); g.stroke();
      for (let j = 0; j < 12; j++) { const a = j / 12 * 6.28 + u * 2; g.fillStyle = j % 2 ? `rgba(200,120,255,${1 - u})` : `rgba(20,0,30,${1 - u})`; g.fillRect(Math.round(X + Math.cos(a) * (10 + u * 26)), Math.round(Y + Math.sin(a) * (4 + u * 9) - u * 14), 2, 2); }
    } else if (f.t === 'join') {
      g.strokeStyle = `rgba(150,60,240,${1 - u})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(X, Y, 3 + u * 10, 1 + u * 4, 0, 0, 7); g.stroke();
      g.font = '7px ' + PFONT; g.textAlign = 'center'; g.fillStyle = `rgba(220,170,255,${1 - u})`; g.fillText('🌑', X, Y - 14 - u * 10);
    } else if (f.t === 'sink') {
      for (let j = 0; j < 8; j++) { const a = j / 8 * 6.28; g.fillStyle = `rgba(20,0,30,${.8 * (1 - u)})`; g.fillRect(Math.round(X + Math.cos(a) * u * 8), Math.round(Y - 6 - u * 10 + Math.sin(a) * 3), 2, 2); }
    }
  }
}
// ekran kenarlarında kızıllık (dalga uyarısı)
function waveVignette(g, now) {
  const W0 = WAVE.warn; if (!W0) return; const u = (now - W0.at) / 5500; if (u > 1) { WAVE.warn = null; return; }
  const c = g.canvas, a = (.25 + .2 * Math.sin(now / 160)) * (u < .1 ? u * 10 : u > .85 ? (1 - u) / .15 : 1);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * .3, c.width / 2, c.height / 2, Math.max(c.width, c.height) * .7);
  gr.addColorStop(0, 'rgba(120,0,20,0)'); gr.addColorStop(1, `rgba(150,0,30,${a})`); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); g.restore();
}
// seçkin ruh: daha büyük, nabız gibi atan kızıl-mor aura
if (typeof drawMon === 'function') {
  const _dm2 = drawMon;
  drawMon = function (g, mo, sp, X, Y, now) {
    if (!mo.el) return _dm2(g, mo, sp, X, Y, now);
    const cy = Y - sp.height / 2;
    for (let j = 0; j < 4; j++) { const a = now / 500 + j * 1.57; g.fillStyle = j % 2 ? '#ff5a8a' : '#b46aff'; g.fillRect(Math.round(X + Math.cos(a) * 11), Math.round(cy + Math.sin(a) * 5), 1, 1); }
    g.save(); g.translate(X, Y + 4); g.scale(1.35, 1.35); _dm2(g, mo, sp, 0, -4, now); g.restore();
  };
}
// envanterde 🌑 Ordu sekmesi (yalnızca Kadir)
function armyTabSetup() {
  const tabs = document.querySelector('#invModal .tabs'), card = document.querySelector('#invModal .card'); if (!tabs || !card || $('tabArmy')) return;
  const b = document.createElement('button'); b.id = 'tabArmy'; b.textContent = '🌑 Ordu'; b.style.display = 'none'; b.onclick = () => showInvTab('army'); tabs.appendChild(b);
  const p = document.createElement('div'); p.id = 'armyPane'; p.className = 'hidden'; card.insertBefore(p, card.querySelector('#craftPane').nextSibling);
}
function armyTabRender() {
  const P = $('armyPane'); if (!P) return; const l = armyList(), left = Math.max(0, Math.ceil((ARMY.cdU - Date.now()) / 1000));
  let h = `<div class="frTop">🌑 Öldürdüğün canavarlar bazen gölgene bağlanıp ordunuza katılır. Madende <b>F</b> tuşuyla ya da 🌑 düğmesiyle çağır: 20 saniye senin için savaşırlar. ${left ? `Toparlanma: ${left} sn` : 'Ordun hazır.'}</div>`;
  h += `<p style="margin:6px 0"><b>${l.length}/${ARMY.max}</b> asker</p><div style="display:flex;flex-wrap:wrap;gap:8px">`;
  for (const [k, t, el] of l) h += `<div class="slot" style="width:auto;min-width:70px;padding:6px 8px;background:#1a0d24;color:#e6c8ff;border-color:${el ? '#ff5a8a' : '#7a3cb0'};font-size:12px;line-height:1.3">${el ? '⭐ ' : ''}${armyName(k)}<br><small>${['I', 'II', 'III'][t | 0]}. derece</small></div>`;
  if (!l.length) h += '<i>Ordun henüz boş.</i>';
  P.innerHTML = h + '</div>';
}
function armyButton() {
  const hud = $('hud'); if (!hud) return null; if (ARMY.btn && ARMY.btn.isConnected) return ARMY.btn;
  const b = document.createElement('button'); b.className = 'wood'; b.id = 'armyBtn';
  b.style.cssText = 'position:absolute;right:calc(env(safe-area-inset-right) + 18px);bottom:calc(env(safe-area-inset-bottom) + 262px);width:66px;height:50px;padding:2px 0 0;display:none;flex-direction:column;align-items:center;justify-content:center;line-height:1.1';
  b.innerHTML = '<span style="font-size:20px">🌑</span><small style="font-size:10px;letter-spacing:.04em"></small>';
  b.onclick = e => { e.preventDefault(); e.stopPropagation(); armyUse(); };
  hud.appendChild(b); return (ARMY.btn = b);
}
setInterval(() => {
  try {
    if (typeof running === 'undefined') return;
    const k = running && bondIsK(me), b = k || ARMY.btn ? armyButton() : null;
    const tab = $('tabArmy'); if (tab) tab.style.display = k ? '' : 'none';
    if (!b) return;
    if (!k || !armyMine(me.map)) { b.style.display = 'none'; return; }
    const l = armyList(), left = Math.max(0, Math.ceil((ARMY.cdU - Date.now()) / 1000)), off = !l.length || left > 0;
    b.style.display = 'flex'; b.style.opacity = off ? '.5' : '1';
    const lb = left ? left + ' sn' : 'Ordu ' + l.length; if (b.children[1].textContent !== lb) b.children[1].textContent = lb;
    b.title = 'Gölge Ordusu (F): askerlerin 20 saniye senin için savaşır';
    if (!ARMY.hinted) { ARMY.hinted = true; toast(l.length ? '🌑 Gölge ordun madende hazır: F tuşu ya da sağdaki 🌑 düğmesi' : '🌑 Madende öldürdüğün canavarlar bazen ordunuza katılır. F ile çağırırsın.'); }
    if (invTab === 'army' && !$('invModal').classList.contains('hidden')) armyTabRender();
  } catch (e) { }
}, 400);
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.key || '').toLowerCase() !== 'f') return;
  const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) return;
  if (typeof me === 'undefined' || !running || !bondIsK(me) || !armyMine(me.map)) return;
  e.preventDefault(); armyUse();
});

addEventListener('load', () => {
  // Kadir'in eski Gölge Anı'nı (canavar dondurma) kapat: F artık orduyu çağırır
  const _gp = gbPower; gbPower = function () { const k = _gp(); return k === 'gbShadow' ? null : k; };
  armyTabSetup();
  const _st = showInvTab;
  showInvTab = function (t) { _st(t); const p = $('armyPane'), b = $('tabArmy'); if (p) p.classList.toggle('hidden', t !== 'army'); if (b) b.classList.toggle('on', t === 'army'); if (t === 'army') { for (const id of ['invPane', 'craftPane', 'gearPane', 'skillPane', 'frPane']) { const e = $(id); if (e) e.classList.add('hidden'); } armyTabRender(); } };
  const _ri = refreshInvUI; refreshInvUI = function () { if (invTab === 'army') return armyTabRender(); return _ri(); };
  // ev sahibi
  const _pa = performAction;
  performAction = function (pid, a) { if (a && a.k === 'armyCall') { try { return armyCall(pid, a); } catch (e) { console.error(e); return { give: {}, ok: false }; } } return _pa(pid, a); };
  const _mu = monsterUpdate;
  monsterUpdate = function (dt) { _mu(dt); try { waveHost(dt); armyHost(dt); if (W.ally) armyViewSet(armyPack()); else if (ARMY.view.length) armyViewSet([]); } catch (e) { console.error('[ordu]', e); } };
  // misafir: dalga ve ordu mesajları
  const _og = onGuestData;
  onGuestData = function (d) { if (d && d.t === 'wave') return waveFx(d); if (d && d.t === 'armyfx') return armyFxEv(d); if (d && d.t === 'ally') return armyViewSet(d.a); return _og(d); };
  // Kadir: kendi vuruşlarını hatırla (katılma için)
  const _act = act;
  act = function (a) { if (a && a.k === 'attack' && bondIsK(me)) ARMY.hits.push({ x: a.x, y: a.y, r: (a.range || 1.5) + 1.3, t: performance.now() }); return _act(a); };
  const ou = update;
  update = function (dt) { ou(dt); if (!running) return; try { armyTrack(); waveHud(); } catch (e) { console.error('[ordu]', e); } };
  const orr = render;
  render = function (dt) {
    orr(dt);
    try {
      const now = performance.now();
      if (ARMY.view.length || ARMY.fx.length || WAVE.seep.length || ((W.mons && W.mons[me.map]) || []).some(m => m.el)) { const g = ctx; g.save(); g.setTransform(Z, 0, 0, Z, -camX * Z, -camY * Z); armyDraw(g, now); g.restore(); }
      if (WAVE.warn) waveVignette(ctx, now);
    } catch (e) { }
  };
});
