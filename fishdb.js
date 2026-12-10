'use strict';
/* =========================================================
   Mevsime, saate, havaya ve yere göre değişen balıklar,
   efsanevi balıklar ve madenin 40. katındaki boss
   [id, ad, satış, yerler, mevsimler, saat başı, saat sonu, hava, davranış, nadirlik, renk]
   yerler: river (nehir), lake (göl) · hava: '' her hava, 'rain' yağmur, 'sun' güneş
   ========================================================= */
const FISHDB = [
  ['f_hamsi', 'Hamsi', 25, ['river', 'lake'], [2, 3], 360, 1500, '', 'mixed', 30], ['f_sazan', 'Sazan', 45, ['river', 'lake'], [0, 1, 2, 3], 360, 1500, '', 'smooth', 30],
  ['f_levrek', 'Levrek', 75, ['lake'], [0, 2], 360, 1200, '', 'mixed', 15], ['f_alabalik', 'Alabalık', 100, ['river'], [0, 1], 360, 1140, '', 'dart', 14],
  ['f_balon', 'Balon Balığı', 220, ['lake'], [1], 720, 1080, 'sun', 'floater', 5], ['f_ahtapot', 'Ahtapot', 400, ['lake'], [1, 2], 360, 780, '', 'sinker', 3],
  ['f_istavrit', 'İstavrit', 35, ['lake'], [1, 2], 360, 1500, '', 'smooth', 22], ['f_cipura', 'Çipura', 85, ['lake'], [0, 1], 600, 1260, '', 'smooth', 14],
  ['f_lufer', 'Lüfer', 120, ['lake'], [2], 1020, 1500, '', 'dart', 10], ['f_turna', 'Turna', 110, ['river'], [2, 3], 360, 1500, '', 'dart', 12],
  ['f_yayin', 'Yayın', 160, ['river'], [0, 1, 2], 1140, 1500, 'rain', 'sinker', 7], ['f_somon', 'Somon', 180, ['river'], [2], 360, 1080, '', 'mixed', 8],
  ['f_kalkan', 'Kalkan', 260, ['lake'], [3], 360, 1200, '', 'sinker', 6], ['f_mersin', 'Mersin', 650, ['lake'], [0, 1], 360, 1500, 'rain', 'dart', 1.5],
  ['f_kefal', 'Kefal', 40, ['river', 'lake'], [0, 1, 2], 360, 1500, '', 'smooth', 24, '#9aa8b8'], ['f_palamut', 'Palamut', 130, ['lake'], [2], 360, 1200, '', 'dart', 10, '#4a6a9a'],
  ['f_uskumru', 'Uskumru', 70, ['lake'], [0, 2], 360, 1260, '', 'mixed', 16, '#3d7a8a'], ['f_sardalya', 'Sardalya', 30, ['lake'], [1], 360, 1500, '', 'mixed', 22, '#8ab0c8'],
  ['f_mezgit', 'Mezgit', 55, ['lake'], [3], 360, 1500, '', 'smooth', 20, '#c8c0b0'], ['f_karagoz', 'Karagöz', 90, ['lake'], [3, 0], 1080, 1500, '', 'mixed', 12, '#6a6a7a'],
  ['f_sudak', 'Sudak', 95, ['river', 'lake'], [3], 360, 1500, '', 'dart', 11, '#8a9a6a'], ['f_kizilkanat', 'Kızılkanat', 50, ['river'], [0, 1], 360, 1200, 'sun', 'smooth', 18, '#c86a4a'],
  ['f_inci', 'İnci Kefali', 110, ['lake'], [0], 360, 960, '', 'dart', 8, '#c8d8e8'], ['f_yilan', 'Yılan Balığı', 210, ['river', 'lake'], [0, 2], 1140, 1500, 'rain', 'dart', 5, '#4a5a3a'],
  ['f_kerevit', 'Kerevit', 75, ['river'], [0, 1, 2, 3], 360, 1500, '', 'sinker', 12, '#c0402a'], ['f_gumus', 'Gümüş Balığı', 20, ['lake'], [0, 1, 2, 3], 360, 1500, '', 'smooth', 26, '#d8e0e8'],
  ['f_siraz', 'Siraz', 85, ['river'], [1, 2], 360, 1080, '', 'mixed', 11, '#a8a070'], ['f_gece', 'Gece Balığı', 240, ['lake'], [1, 3], 1260, 1500, '', 'floater', 4, '#2a2a5a'],
  // efsaneviler (yılda bir yakalanır)
  ['f_kralsazan', 'Kral Sazan', 3000, ['lake'], [0], 360, 1500, 'rain', 'dart', .6, '#f4d03f', 1], ['f_altinalabalik', 'Altın Alabalık', 3500, ['river'], [1], 360, 600, '', 'dart', .6, '#f0b030', 1],
  ['f_golruhu', 'Gölün Ruhu', 6000, ['lake'], [2], 1200, 1500, 'rain', 'dart', .5, '#bfe4ff', 1], ['f_buzlevregi', 'Buz Levreği', 4500, ['river', 'lake'], [3], 360, 1500, 'snow', 'dart', .6, '#a8e0ff', 1],
];
const LEGEND = new Set(FISHDB.filter(f => f[11]).map(f => f[0]));
function fishDbItems() {
  for (const [id, n, sell, , , , , , beh, , col, leg] of FISHDB) {
    if (!IT[id]) IT[id] = { n, e: leg ? '🌟' : '🐟', sell };
    if (leg) IT[id].d = 'Efsanevi balık! Ömürde bir kez görülür.';
    FISH_BEH[id] = beh;
  }
}
function fishDbIcons() {
  for (const [id, , , , , , , , , , col, leg] of FISHDB) {
    if (ICON[id] || !col) continue;
    ICON[id] = mk(16, 16, g => { sE(g, 7.5, 8.5, 5.5, 3.2, col); sP(g, [12, 8.5, 15.5, 5.5, 15.5, 11.5], shade(col, -25)); sE(g, 6, 7.5, 3.5, 1.2, shade(col, 35)); sE(g, 4, 7.8, .9, .9, '#1d1d1d'); sR(g, 7, 5, 3, 1.5, shade(col, -30)); if (leg) { sR(g, 2, 2, 1, 1, '#fff6a0'); sR(g, 13, 3, 1, 1, '#fff6a0'); sR(g, 10, 13, 1, 1, '#fff6a0'); } });
  }
}
function weatherOk(w) { const cur = W.weather || 'sun'; return !w || (w === 'rain' ? cur === 'rain' || cur === 'storm' : w === cur); }
function fishPool(loc) {
  const s = seasonOf(W.day), t = W.time, yr = yearOf(W.day);
  return FISHDB.filter(f => f[3].includes(loc) && f[4].includes(s) && t >= f[5] && t <= f[6] && weatherOk(f[7]) && !(f[11] && W.legend && W.legend[f[0]] === yr));
}
function pickFish(lv) {
  const loc = (MAPS[me.map] && MAPS[me.map].fish) || 'river', pool = fishPool(loc);
  if (!pool.length) return 'f_sazan';
  const tab = pool.map(f => [f[0], f[9] < 8 ? f[9] * (1 + lv * .5) : f[9]]);
  let tot = tab.reduce((a, f) => a + f[1], 0), r = Math.random() * tot;
  for (const [id, w] of tab) if ((r -= w) < 0) return id;
  return tab[0][0];
}
function fishCaughtHook(id) {
  if (LEGEND.has(id)) { act({ k: 'legend', id }); toast(`🌟 EFSANEVİ BALIK! ${IT[id].n} yakaladın!`); shake(4); for (let i = 0; i < 30; i++) particles.push({ x: me.x * T, y: me.y * T - 16, vx: (Math.random() - .5) * 140, vy: -60 - Math.random() * 90, l: 1, c: ['#ffd23a', '#fff6a0', '#bfe4ff'][i % 3], s: 2 }); }
}
function legendAction(pid, a, r) { if (!LEGEND.has(a.id)) return; W.legend = W.legend || {}; W.legend[a.id] = yearOf(W.day); const p = pid === 'host' ? me : others[pid], txt = `🌟 ${(p && p.name) || 'Bir çiftçi'} efsanevi ${IT[a.id].n} balığını yakaladı!`; showChat('npc', '🎣 Göl', txt); broadcast({ t: 'chat', id: 'npc', name: '🎣 Göl', text: txt }); r.ok = true; dirty = true; }
// Balık rehberi (bugün nerede ne çıkar)
function fishGuideHTML() {
  const rows = ['river', 'lake'].map(loc => `<b>${loc === 'river' ? '🏞️ Nehir (çiftlik, orman)' : '🌊 Göl (göl, yaşlı orman)'}</b>: ` + fishPool(loc).map(f => `${f[11] ? '🌟' : ''}${IT[f[0]] ? IT[f[0]].n : f[1]}`).join(', '));
  return rows.join('<br>');
}

// ---------------- Maden boss'u ----------------
MONS.kingcrab = { n: 'Mühür Bekçisi', hp: 1400, dmg: 26, sp: .9, loot: 'obsidian', boss: 1 };
function bossItems() { IT.kral_kiskac = { n: 'Mühür Parçası', e: '🔱', sell: 5000, d: 'Bahattin\'in gözünü alan Mühür Bekçisi\'nin kırık mührü. Efsanevi bir ganimet!' }; }
function bossIcon() {
  SPR.kingcrab = SPR.crab.map(f => { const sc = 2.6, c = cnv(Math.ceil(f.width * sc), Math.ceil(f.height * sc) + 8), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 8, f.width * sc, f.height * sc); const cx = c.width / 2; g.fillStyle = '#f4d03f'; g.fillRect(cx - 7, 4, 14, 4); for (const dx of [-7, -1, 5]) g.fillRect(cx + dx, 0, 2, 4); g.fillStyle = '#c0392b'; g.fillRect(cx - 1, 5, 2, 2); return c; });
  ICON.kral_kiskac = mk(16, 16, g => { sP(g, [3, 13, 6, 4, 10, 2, 13, 5, 9, 8, 12, 12], '#c0502a'); sP(g, [6, 4, 10, 2, 9, 6], '#e0703a'); sR(g, 5, 1, 6, 2, '#f4d03f'); sR(g, 5, 0, 1, 1, '#f4d03f'); sR(g, 8, 0, 1, 1, '#f4d03f'); sR(g, 10, 0, 1, 1, '#f4d03f'); }); }
function spawnBoss(n, mons, m) {
  if (n !== MINE_MAX || (W.bossDead && W.bossDead >= 1)) return;
  const [cx, cy] = nearestWalkable(m, Math.floor(m.w / 2), Math.floor(m.h / 2) - 1), M = MONS.kingcrab;
  mons.push({ id: W.nid++, k: 'kingcrab', tier: 2, x: cx + .5, y: cy + .5, hp: M.hp, max: M.hp, dmg: M.dmg, cd: 2, wait: 0 });
}
function bossThink(mo, m, list, pl, here, dt) {
  const tgt = here.reduce((b, p) => !b || Math.hypot(p.x - mo.x, p.y - mo.y) < Math.hypot(b.x - mo.x, b.y - mo.y) ? p : b, null); if (!tgt) return;
  mo.cd = (mo.cd || 0) - dt; mo.st = mo.st || 'idle';
  if (mo.st === 'charge') { mo.t -= dt; const nx = mo.x + mo.vx * dt, ny = mo.y + mo.vy * dt; if (walkableFor(m, Math.floor(nx), Math.floor(ny))) { mo.x = nx; mo.y = ny; } else mo.t = 0; if (Math.hypot(tgt.x - mo.x, tgt.y - mo.y) < 1.2 && (mo.tc || 0) <= 0) { mo.tc = 1; hurtPlayer(tgt, Math.round(mo.dmg * 1.4), mo.x, mo.y); } if (mo.t <= 0) { mo.st = 'rec'; mo.t = 1.2; } }
  else if (mo.st === 'wind') { mo.t -= dt; if (mo.t <= 0) { if (mo.next === 'rocks') { const n = mo.hp < mo.max / 2 ? 12 : 8; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.random() * .2; pl.push({ id: W.nid++, k: 'rock', own: 'm', x: mo.x, y: mo.y - .5, vx: Math.cos(a) * 4.5, vy: Math.sin(a) * 4.5, dmg: Math.round(mo.dmg * .7), life: 2.4 }); } mo.st = 'rec'; mo.t = 1; sfx('rockbreak'); } else { const d = Math.hypot(tgt.x - mo.x, tgt.y - mo.y) || 1, sp = mo.hp < mo.max / 2 ? 8 : 6.5; mo.vx = (tgt.x - mo.x) / d * sp; mo.vy = (tgt.y - mo.y) / d * sp; mo.st = 'charge'; mo.t = .8; } } }
  else if (mo.st === 'rec') { mo.t -= dt; if (mo.t <= 0) { mo.st = 'idle'; mo.cd = mo.hp < mo.max / 2 ? 1.2 : 2; } }
  else { const d = Math.hypot(tgt.x - mo.x, tgt.y - mo.y) || 1; if (d > 2) { const nx = mo.x + (tgt.x - mo.x) / d * MONS.kingcrab.sp * dt, ny = mo.y + (tgt.y - mo.y) / d * MONS.kingcrab.sp * dt; if (walkableFor(m, Math.floor(nx), Math.floor(ny))) { mo.x = nx; mo.y = ny; } } if (mo.cd <= 0) { mo.st = 'wind'; mo.t = .8; mo.next = Math.random() < .45 ? 'rocks' : 'charge'; } }
  mo.tc = Math.max(0, (mo.tc || 0) - dt);
  if (d0(tgt, mo) < .9 && mo.tc <= 0) { mo.tc = 1; hurtPlayer(tgt, mo.dmg, mo.x, mo.y); }
}
const d0 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function bossKilled(m, mo) {
  W.bossDead = (W.bossDead || 0) + 1;
  for (const [id, n] of [['kral_kiskac', 1], ['elmas', 3], ['obsidian', 3], ['iksir', 5]]) W.drops.push({ id: W.nid++, map: m.id, x: mo.x + (Math.random() - .5), y: mo.y + (Math.random() - .5), item: id, n });
  W.money += TL(5000);
  const txt = '🔱 Mühür Bekçisi dağıldı! Bahattin\'in intikamı alındı. +5000 ₺'; showChat('npc', '⚔️ Bahattin', txt); broadcast({ t: 'chat', id: 'npc', name: '⚔️ Bahattin', text: txt });
  if (W.story) W.story.ev.push('boss:' + W.day);
}
const _dynScene3 = dynScene;
dynScene = function (sid) {
  if (!sid.startsWith('boss:')) return _dynScene3(sid);
  SCENES[sid] = [{ bg: 'mine', who: 'bahattin', lines: [N('', 'Mühür Bekçisi son bir çığlık attı; kefeni kül gibi savruldu, zincirleri yere döküldü.'), N('Savaşçı Bahattin', 'Onu... yendin mi? Gerçekten mi?'), N('Savaşçı Bahattin', 'Otuz yıldır bu anı bekliyordum. Osman görseydi seninle gurur duyardı.'), N('Savaşçı Bahattin', 'Kırık mührünü sakla evlat. O artık senin zafer nişanın.')] }];
  return true;
};
function drawBossBar() {
  let b = $('bossBar'); const l = W && W.mons && W.mons[me.map], mo = l && l.find(q => q.k === 'kingcrab');
  if (!mo) { if (b) b.classList.add('hidden'); return; }
  if (!b) { b = document.createElement('div'); b.id = 'bossBar'; b.innerHTML = '<b>🔱 Mühür Bekçisi</b><div><i></i></div>'; document.body.appendChild(b); }
  b.classList.remove('hidden'); b.querySelector('i').style.width = Math.max(0, mo.hp / mo.max * 100) + '%';
}
