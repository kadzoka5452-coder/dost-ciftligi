'use strict';
/* =========================================================
   Beceriler: Çiftçilik, Madencilik, Balıkçılık, Savaş, Toplayıcılık
   Tecrübe → seviye (1-10), seviye başına küçük bonuslar,
   5. ve 10. seviyede iki meslek arasından seçim
   ========================================================= */
const SKILLS = {
  farm: { n: 'Çiftçilik', e: '🌾', tip: 'Ekin, hayvan ve zanaat', per: 'Seviye başına: çapa/kova/tırpan %4 daha az enerji, hasatta %3 ekstra ürün şansı' },
  mine: { n: 'Madencilik', e: '⛏️', tip: 'Taş ve cevher kırmak', per: 'Seviye başına: kazma %4 daha az enerji, %2 ekstra cevher şansı' },
  fish: { n: 'Balıkçılık', e: '🎣', tip: 'Balık yakalamak', per: 'Seviye başına: olta %4 daha az enerji, balık çubuğu %3 daha geniş' },
  combat: { n: 'Savaş', e: '⚔️', tip: 'Canavar avlamak', per: 'Seviye başına: %3 daha fazla hasar' },
  forage: { n: 'Toplayıcılık', e: '🌲', tip: 'Ağaç kesmek ve toplamak', per: 'Seviye başına: balta %4 daha az enerji, %3 ekstra odun şansı' },
};
const PROFS = {
  farm: [[['farm5a', '🌾 Çiftçi', 'Ekin satış fiyatı +%10'], ['farm5b', '🐄 Çoban', 'Hayvan ürünleri satış fiyatı +%20']], [['farm10a', '🧑‍🌾 Usta Çiftçi', 'Ekin satış fiyatı +%25 daha'], ['farm10b', '🫙 Zanaatkâr', 'Zanaat ürünleri satış fiyatı +%40']]],
  mine: [[['mine5a', '⛏️ Madenci', 'Cevher kırınca %25 ekstra cevher şansı'], ['mine5b', '💎 Kuyumcu', 'Mücevher satış fiyatı +%30']], [['mine10a', '🔥 Demirci', 'Külçe satış fiyatı +%50'], ['mine10b', '🍀 Şanslı', 'Her kayada ekstra cevher şansı +%15']]],
  fish: [[['fish5a', '🎣 Balıkçı', 'Balık satış fiyatı +%25'], ['fish5b', '🪝 Usta Olta', 'Balık çubuğu %20 daha geniş']], [['fish10a', '🐋 Balık Avcısı', 'Balık satış fiyatı +%50 daha'], ['fish10b', '🌊 Sakin Su', 'Balıklar %25 daha yavaş kaçar']]],
  combat: [[['cmb5a', '⚔️ Savaşçı', 'Hasar +%15'], ['cmb5b', '🛡️ Muhafız', 'Savunma +3']], [['cmb10a', '💀 Avcı', 'Kritik vuruş şansı +%15'], ['cmb10b', '❤️ Dayanıklı', 'Can kendiliğinden yenilenir']]],
  forage: [[['for5a', '🌲 Oduncu', 'Ağaçtan %25 ekstra odun şansı'], ['for5b', '🍄 Toplayıcı', 'Toplanan eşyalarda %20 çift şansı']], [['for10a', '🪵 Kereste Ustası', 'Balta yarı enerji harcar'], ['for10b', '🌿 Botanikçi', 'Toplama ürünleri satış fiyatı +%40']]],
};
const XP_LV = [100, 380, 770, 1300, 2150, 3300, 4800, 6900, 10000, 15000];
const SKILL_KEY = 'dc_skill_v1';
const ACTK = {};
let SK = (() => { try { return JSON.parse(localStorage.getItem(SKILL_KEY)) || null; } catch (e) { return null; } })() || { xp: {}, prof: {} };
const saveSkills = () => localStorage.setItem(SKILL_KEY, JSON.stringify(SK));
const skillLv = s => { const x = SK.xp[s] || 0; let l = 0; while (l < 10 && x >= XP_LV[l]) l++; return l; };
const hasProf = p => Object.values(SK.prof).includes(p);
const TOOL_SKILL = { hoe: 'farm', can: 'farm', scythe: 'farm', pick: 'mine', axe: 'forage', rod: 'fish' };
function energyMul() { const s = TOOL_SKILL[selId()]; if (!s) return 1; let m = 1 - .04 * skillLv(s); if (s === 'forage' && hasProf('for10a')) m *= .5; return m; }
const mineLuck = () => (buffs.luckUntil > Date.now() ? .2 : 0) + .02 * skillLv('mine') + (hasProf('mine5a') ? .25 : 0) + (hasProf('mine10b') ? .15 : 0);
const fishBarMul = () => 1 + .03 * skillLv('fish') + (hasProf('fish5b') ? .2 : 0);
const fishDiffMul = () => hasProf('fish10b') ? .75 : 1;
const combatAtk = () => .03 * skillLv('combat') + (hasProf('cmb5a') ? .15 : 0);
const combatCrit = () => hasProf('cmb10a') ? .15 : 0;
const skillDef = () => hasProf('cmb5b') ? 3 : 0;
const skillRegen = () => hasProf('cmb10b') ? 1 : 0;
const FORAGE_IT = new Set(['berry', 'hazel', 'mushroom', 'herb', 'morel', 'kardelen', 'kok']);
const ANIMAL_IT = new Set(['egg', 'milk', 'duckegg', 'gmilk', 'wool', 'rfur']);
const GEM_IT = new Set(['gem', 'elmas', 'ruby', 'emerald', 'obsidian']);
function shipMul(id) {
  let m = 0;
  if (CROPS[id]) m += (hasProf('farm5a') ? .1 : 0) + (hasProf('farm10a') ? .25 : 0);
  if (ANIMAL_IT.has(id) && hasProf('farm5b')) m += .2;
  if (typeof ARTISAN !== 'undefined' && ARTISAN.has(id)) { if (hasProf('farm10b')) m += .4; if (id.endsWith('_kulce') && hasProf('mine10a')) m += .5; }
  if (GEM_IT.has(id) && hasProf('mine5b')) m += .3;
  if (id.startsWith('f_') && IT[id] && IT[id].e && /🐟|🐠|🐡|🐙/.test(IT[id].e)) m += (hasProf('fish5a') ? .25 : 0) + (hasProf('fish10a') ? .5 : 0);
  if (FORAGE_IT.has(id) && hasProf('for10b')) m += .4;
  return m;
}
// ---------------- tecrübe kazanma ----------------
function gainXP(s, n) {
  if (!n || !SKILLS[s]) return; const before = skillLv(s);
  SK.xp[s] = (SK.xp[s] || 0) + Math.round(n); saveSkills();
  const after = skillLv(s);
  if (after > before) { sfx('catch'); shake(1); for (let l = before + 1; l <= after; l++) levelUp(s, l); }
  if (!$('invModal').classList.contains('hidden') && invTab === 'skill') renderSkillTab();
}
function skillGain(give, k) {
  if (!give) return;
  const pos = Object.entries(give).filter(([id, n]) => n > 0 && IT[id]);
  if (k === 'till') gainXP('farm', 1); if (k === 'water') gainXP('farm', 1); if (k === 'plant') gainXP('farm', 2); if (k === 'attack') gainXP('combat', 1);
  for (const [id, n] of pos) {
    const it = IT[id], v = it.sell || 0;
    if (k === 'harvest' && CROPS[id]) { gainXP('farm', n * (4 + v / 20)); if (Math.random() < .03 * skillLv('farm')) { invAdd(id, 1); toast(`🌾 Bereket! +1 ${it.n}`); } }
    else if (k === 'mcollect') gainXP('farm', 5);
    else if (k === 'mine') { gainXP('mine', n * (id === 'stone' ? 1 : 2 + Math.min(20, v / 8))); }
    else if (k === 'chop' && id === 'wood') { gainXP('forage', n * 1.5); if (Math.random() < .03 * skillLv('forage') + (hasProf('for5a') ? .25 : 0)) { invAdd('wood', 1); toast('🪵 +1 odun (Toplayıcılık)'); } }
    else if (k === 'forage') { gainXP('forage', n * 6); if (hasProf('for5b') && Math.random() < .2) { invAdd(id, 1); toast(`🍄 Çifte bulgu! +1 ${it.n}`); } }
    else if (k === 'pickup') { if (ANIMAL_IT.has(id)) gainXP('farm', 5 * n); else if (['jel', 'kanat', 'kabuk', 'kemik', 'kor'].includes(id)) gainXP('combat', 10 * n); }
    else if (k === 'hunt') gainXP('combat', 25);
  }
}
function fishXP(id, perfect) { const v = (IT[id] && IT[id].sell) || 30; gainXP('fish', (5 + v / 8) * (perfect ? 1.5 : 1)); }
// ---------------- seviye atlama ekranı ----------------
const lvQueue = [];
function levelUp(s, l) { lvQueue.push([s, l]); if (lvQueue.length === 1) showLevelUp(); }
function showLevelUp() {
  const q = lvQueue[0]; if (!q) return; const [s, l] = q, S = SKILLS[s];
  let M = $('lvModal'); if (!M) { M = document.createElement('div'); M.id = 'lvModal'; M.className = 'modal dyn hidden'; M.innerHTML = '<div class="card center lvCard" id="lvCard"></div>'; document.body.appendChild(M); }
  const C = $('lvCard'), choice = (l === 5 || l === 10) ? PROFS[s][l === 5 ? 0 : 1] : null;
  C.innerHTML = `<div class="lvStar">⭐</div><h2>${S.e} ${S.n} ${l}. seviye!</h2><p class="lvPer">${S.per}</p>${choice ? '<p><b>Bir meslek seç:</b></p><div class="lvChoice"></div>' : '<button class="big" id="lvOk">Harika!</button>'}`;
  const fin = () => { lvQueue.shift(); M.classList.add('hidden'); if (lvQueue.length) setTimeout(showLevelUp, 200); };
  if (choice) { const box = C.querySelector('.lvChoice'); for (const [id, n, d] of choice) { const b = document.createElement('button'); b.className = 'lvOpt'; b.innerHTML = `<b>${n}</b><span>${d}</span>`; b.onclick = () => { SK.prof[s + l] = id; saveSkills(); toast(`${n} oldun!`); fin(); }; box.appendChild(b); } }
  else $('lvOk').onclick = fin;
  M.classList.remove('hidden');
}
// ---------------- beceriler sekmesi ----------------
function renderSkillTab() {
  const P = $('skillPane'); if (!P) return;
  let h = '<div class="frTop">⭐ Yaptığın her iş tecrübe kazandırır. Seviye atladıkça daha az yorulur, daha çok kazanırsın. 5. ve 10. seviyede meslek seçersin.</div>';
  for (const [s, S] of Object.entries(SKILLS)) {
    const l = skillLv(s), x = SK.xp[s] || 0, lo = l ? XP_LV[l - 1] : 0, hi = XP_LV[l] || XP_LV[9], pct = l >= 10 ? 100 : Math.round((x - lo) / (hi - lo) * 100);
    let boxes = ''; for (let i = 1; i <= 10; i++) boxes += `<span class="${i <= l ? 'on' : ''}${i === 5 || i === 10 ? ' big' : ''}"></span>`;
    const pr = [5, 10].map(n => { const id = SK.prof[s + n]; if (!id) return l >= n ? '<i>Seçilmedi</i>' : `<i class="dim">${n}. seviyede açılır</i>`; const p = PROFS[s][n === 5 ? 0 : 1].find(q => q[0] === id); return `<b>${p[1]}</b> <small>${p[2]}</small>`; });
    h += `<div class="skRow"><div class="skIc">${S.e}</div><div class="skInfo"><div class="skTop"><b>${S.n}</b><span>Seviye ${l}/10</span></div><div class="skBoxes">${boxes}</div><div class="hBar"><div style="width:${pct}%"></div></div><small>${l >= 10 ? 'En yüksek seviye! 🏆' : `${x - lo}/${hi - lo} tecrübe`} · ${S.tip}</small><div class="skProf">${pr.join('<br>')}</div></div></div>`;
  }
  P.innerHTML = h;
  if (!lvQueue.length) for (const [s] of Object.entries(SKILLS)) for (const n of [5, 10]) if (skillLv(s) >= n && !SK.prof[s + n]) { levelUp(s, n); return; }
}
