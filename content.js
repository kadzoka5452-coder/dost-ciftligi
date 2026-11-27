'use strict';
/* =========================================================
   Yeni içerik: cevherler, balıklar, silahlar, zırhlar,
   yüzükler, oklar, yeni canavarlar (tanımlar + çizimler)
   ========================================================= */
const ORES2 = {
  coal: { n: 'Kömür', sell: 15, col: '#2a2a2e', min: 1 },
  silver: { n: 'Gümüş', sell: 45, col: '#e4e8ee', min: 8 },
  ruby: { n: 'Yakut', sell: 260, col: '#e0304a', min: 16, gem: 1 },
  emerald: { n: 'Zümrüt', sell: 330, col: '#2fbf6a', min: 22, gem: 1 },
  obsidian: { n: 'Obsidyen', sell: 210, col: '#3a2a4a', min: 30, gem: 1 },
};
const FISH2 = {
  f_istavrit: { n: 'İstavrit', sell: 35, c: ['#8fb0c0', '#e8f0f4', '#5e8898'] },
  f_cipura: { n: 'Çipura', sell: 85, c: ['#c8c8b0', '#f0f0e0', '#c9a53e'] },
  f_lufer: { n: 'Lüfer', sell: 120, c: ['#5f8fb0', '#d0e0ea', '#3f6a8a'] },
  f_turna: { n: 'Turna', sell: 110, c: ['#7a9a5a', '#d8e4c0', '#4a6a3a'] },
  f_yayin: { n: 'Yayın Balığı', sell: 160, c: ['#5a5048', '#b8a890', '#3a3028'], big: 1 },
  f_somon: { n: 'Somon', sell: 180, c: ['#e08a7a', '#f6d8cc', '#b05a4a'] },
  f_kalkan: { n: 'Kalkan', sell: 260, c: ['#8a7a5a', '#d8ccb0', '#5a4a3a'], flat: 1 },
  f_mersin: { n: 'Mersin Balığı', sell: 650, c: ['#6a7a8a', '#d0d8e0', '#3a4a5a'], big: 1 },
};
// tür: dagger (hızlı), sword (dengeli, kombo), bow (menzilli, ok harcar)
const WEAPONS = {
  w_dg1: { n: 'Paslı Hançer', type: 'dagger', dmg: 6, cd: .24, crit: .15, price: 150, col: '#9a8a7a' },
  w_dg2: { n: 'Çelik Hançer', type: 'dagger', dmg: 14, cd: .22, crit: .2, price: 900, col: '#c8d4e0' },
  w_dg3: { n: 'Gölge Hançeri', type: 'dagger', dmg: 28, cd: .2, crit: .3, col: '#5a3a7a' },
  w_sw2: { n: 'Çelik Kılıç', type: 'sword', dmg: 22, cd: .4, crit: .08, price: 1400, col: '#d0dce8' },
  w_sw3: { n: 'Yakut Kılıcı', type: 'sword', dmg: 38, cd: .4, crit: .1, col: '#e0304a' },
  w_sw4: { n: 'Obsidyen Kılıç', type: 'sword', dmg: 56, cd: .42, crit: .12, col: '#3a2a4a' },
  w_bow1: { n: 'Avcı Yayı', type: 'bow', dmg: 10, cd: .55, crit: .1, price: 600, col: '#9b6534' },
  w_bow2: { n: 'Uzun Yay', type: 'bow', dmg: 20, cd: .5, crit: .12, price: 2000, col: '#6e4220' },
  w_bow3: { n: 'Zümrüt Yay', type: 'bow', dmg: 34, cd: .45, crit: .15, col: '#2fbf6a' },
};
const ARMOR = {
  a_h1: { slot: 'head', n: 'Deri Başlık', def: 2, col: '#8a5a2e', price: 300 },
  a_h2: { slot: 'head', n: 'Demir Miğfer', def: 5, col: '#a8b4c0', price: 1200 },
  a_h3: { slot: 'head', n: 'Yakut Miğfer', def: 8, col: '#c8303e' },
  a_c1: { slot: 'chest', n: 'Deri Yelek', def: 3, col: '#8a5a2e', price: 400 },
  a_c2: { slot: 'chest', n: 'Demir Göğüslük', def: 7, col: '#a8b4c0', price: 1800 },
  a_c3: { slot: 'chest', n: 'Zümrüt Zırh', def: 12, col: '#2fa060' },
  a_b1: { slot: 'feet', n: 'Deri Çizme', def: 1, spd: .05, col: '#6e4220', price: 250 },
  a_b2: { slot: 'feet', n: 'Demir Çizme', def: 3, col: '#8a9aa8', price: 1000 },
  a_b3: { slot: 'feet', n: 'Rüzgâr Çizmesi', def: 2, spd: .22, col: '#5fb4ea' },
  r_cop: { slot: 'ring', n: 'Bakır Yüzük', def: 1, col: '#d9823a', price: 500, d: '+1 savunma' },
  r_luck: { slot: 'ring', n: 'Şans Yüzüğü', luck: .2, col: '#2fbf6a', d: 'Daha çok maden ve ganimet' },
  r_spd: { slot: 'ring', n: 'Hız Yüzüğü', spd: .15, col: '#5fb4ea', d: '%15 daha hızlı yürürsün' },
  r_regen: { slot: 'ring', n: 'Yenilenme Yüzüğü', regen: 1, col: '#e84393', d: 'Canın yavaşça dolar' },
  r_pow: { slot: 'ring', n: 'Güç Yüzüğü', atk: .2, col: '#e0304a', d: '%20 daha fazla hasar' },
  r_glow: { slot: 'ring', n: 'Işık Yüzüğü', glow: 1, col: '#f4d03f', d: 'Mağarada etrafını aydınlatır' },
};
Object.assign(MONS, {
  skel: { n: 'İskelet', hp: 50, dmg: 12, sp: 1.1, loot: 'kemik', range: 1 },
  spirit: { n: 'Ateş Ruhu', hp: 60, dmg: 15, sp: 1.4, loot: 'kor', fly: 1, range: 1 },
});
// ganimet tabloları (derinliğe göre)
const CHEST_LOOT = [
  { min: 1, items: [['ok', 10, 20], ['copper', 3, 6], ['coal', 3, 8], ['omlet', 1, 2], ['w_dg1', 1, 1], ['a_h1', 1, 1], ['a_b1', 1, 1], ['r_cop', 1, 1]] },
  { min: 10, items: [['iron', 3, 6], ['silver', 2, 5], ['ok', 15, 25], ['w_dg2', 1, 1], ['a_c1', 1, 1], ['a_h2', 1, 1], ['r_spd', 1, 1], ['r_regen', 1, 1], ['w_bow1', 1, 1]] },
  { min: 20, items: [['gold', 3, 6], ['ruby', 1, 2], ['w_sw3', 1, 1], ['a_c2', 1, 1], ['a_b2', 1, 1], ['r_luck', 1, 1], ['r_pow', 1, 1], ['w_bow2', 1, 1], ['r_glow', 1, 1]] },
  { min: 30, items: [['emerald', 1, 2], ['obsidian', 1, 3], ['elmas', 1, 1], ['w_sw4', 1, 1], ['w_dg3', 1, 1], ['w_bow3', 1, 1], ['a_h3', 1, 1], ['a_c3', 1, 1], ['a_b3', 1, 1]] },
];
function rollChestLoot(n, rich) {
  const tiers = CHEST_LOOT.filter(t => n >= t.min), out = [], picks = rich ? 4 : 2 + (Math.random() < .4 ? 1 : 0);
  for (let i = 0; i < picks; i++) {
    const t = tiers[Math.max(0, tiers.length - 1 - (Math.random() < .6 ? 0 : 1))] || tiers[0];
    const [id, a, b] = t.items[Math.floor(Math.random() * t.items.length)];
    out.push([id, a + Math.floor(Math.random() * (b - a + 1))]);
  }
  return out;
}

function buildContent() {
  // ---- cevher ikonları ve kaya sprite'ları ----
  const chunk = (col, gem) => mk(16, 16, g => {
    if (gem) { sP(g, [8, 1, 13, 5, 13, 10, 8, 15, 3, 10, 3, 5], col); sP(g, [8, 1, 13, 5, 8, 7, 3, 5], shade(col, 50)); sP(g, [3, 10, 8, 7, 8, 15], shade(col, -40)); sR(g, 6, 3, 1, 3, '#fff'); }
    else { sP(g, [2, 11, 4, 5, 9, 3, 13, 6, 14, 11, 10, 14, 4, 14], col); sP(g, [4, 6, 9, 4, 11, 7, 7, 8], shade(col, 45)); sR(g, 9, 10, 2, 1, shade(col, -30)); }
  });
  for (const [k, o] of Object.entries(ORES2)) {
    ICON[k] = chunk(o.col, o.gem);
    SPR.ore[k] = mk(16, 16, g => { g.drawImage(SPR.rock, 0, 0); for (const [a, b] of [[4, 10], [10, 7], [9, 12], [12, 10]]) { if (o.gem) sP(g, [a, b - 2, a + 2, b, a, b + 2, a - 2, b], o.col); else sR(g, a, b, 2, 2, o.col); sR(g, a, b - 1, 1, 1, shade(o.col, 80)); } }, null);
  }
  // ---- balıklar ----
  for (const [k, f] of Object.entries(FISH2)) {
    const [c, belly, fin] = f.c;
    ICON[k] = mk(16, 16, g => {
      if (f.flat) { sE(g, 8, 8, 6, 5.5, c); sE(g, 8, 9, 4, 3, belly); for (const [a, b] of [[5, 6], [10, 7], [7, 10], [11, 10]]) sR(g, a, b, 1, 1, fin); sP(g, [2, 8, 0, 5, 0, 11], fin); sR(g, 11, 6, 1, 1, '#111'); return; }
      const big = f.big ? 1 : 0;
      sP(g, [5 - big, 8, 1 - big, 4, 1 - big, 12], fin); sE(g, 9, 8, 5.5 + big, 3.6 + big * .6, c); sE(g, 9.5, 9.6 + big * .4, 4 + big, 1.4, belly);
      sP(g, [7, 5 - big, 10, 2 - big, 11, 5 - big], fin); sR(g, 12 + big, 7, 1, 1, '#111'); sR(g, 8, 6, 2, 1, shade(c, 40));
      if (k === 'f_yayin') { sL(g, 14, 8, 16, 7, .6, '#3a3028'); sL(g, 14, 9, 16, 10, .6, '#3a3028'); }
      if (k === 'f_turna') for (let x = 6; x < 13; x += 2) sR(g, x, 7, 1, 2, fin);
    });
  }
  // ---- silahlar ----
  const wood = '#9b6534', woodD = '#6e4220';
  for (const [k, w] of Object.entries(WEAPONS)) {
    ICON[k] = mk(16, 16, g => {
      if (w.type === 'dagger') { sP(g, [12, 2, 14, 2, 14, 4, 8, 10, 6, 8], w.col); sL(g, 13, 3, 8, 8, .7, shade(w.col, 60)); sL(g, 5, 7, 9, 11, 2, '#5a3a22'); sL(g, 6, 10, 3, 13, 2, woodD); sE(g, 2.5, 13.5, 1.2, 1.2, '#c9a53e'); }
      else if (w.type === 'sword') { sP(g, [13, 1, 15, 1, 15, 3, 6, 12, 4, 10], w.col); sL(g, 13.5, 2, 6, 9.5, .8, shade(w.col, 60)); sL(g, 3, 9, 7, 13, 2, '#5a3a22'); sL(g, 4.5, 11.5, 1.5, 14.5, 2, woodD); sE(g, 1.5, 14.5, 1.3, 1.3, '#c9a53e'); if (k === 'w_sw3' || k === 'w_sw4') sR(g, 5, 11, 2, 2, k === 'w_sw3' ? '#ff8a9a' : '#b05cff'); }
      else { g.strokeStyle = w.col; g.lineWidth = 2; g.beginPath(); g.arc(4, 8, 9, -1.15, 1.15); g.stroke(); sL(g, 7.8, .5, 7.8, 15.5, .6, '#f0f0f0'); sR(g, 10.5, 7, 2, 2, '#5a3a22'); }
    });
  }
  ICON.ok = mk(16, 16, g => { sL(g, 2, 14, 13, 3, 1.2, wood); sP(g, [13, 1, 15, 3, 12, 5, 11, 4], '#c3ccd3'); sP(g, [2, 14, 1, 11, 4, 12], '#e8e8e8'); sP(g, [2, 14, 5, 15, 4, 12], '#d0d0d0'); });
  ICON.kemik = mk(16, 16, g => { sL(g, 4, 12, 12, 4, 2.5, '#efe8d8'); for (const [a, b] of [[3, 11], [5, 13], [11, 3], [13, 5]]) sE(g, a, b, 1.8, 1.8, '#efe8d8'); });
  ICON.kor = mk(16, 16, g => { sE(g, 8, 9, 5, 5, '#ff7a1e'); sE(g, 8, 9, 3, 3, '#ffd23a'); sE(g, 7, 8, 1.2, 1.2, '#fff6c0'); sP(g, [6, 5, 8, 1, 10, 5], '#ff9a3a'); });
  // ---- zırhlar ----
  for (const [k, a] of Object.entries(ARMOR)) {
    const c = a.col;
    ICON[k] = mk(16, 16, g => {
      if (a.slot === 'head') { sE(g, 8, 9, 6, 5.5, c); sR(g, 2, 9, 12, 5, c); sR(g, 3, 10, 10, 2, shade(c, -40)); sE(g, 6, 6, 2, 1.5, shade(c, 50)); if (k !== 'a_h1') sR(g, 7.5, 3, 1, 9, shade(c, -30)); }
      else if (a.slot === 'chest') { sP(g, [3, 3, 6, 2, 10, 2, 13, 3, 14, 7, 12, 8, 12, 14, 4, 14, 4, 8, 2, 7], c); sR(g, 7, 3, 2, 11, shade(c, -30)); sE(g, 5.5, 5, 1.5, 1.5, shade(c, 50)); sR(g, 4, 11, 8, 1, shade(c, -45)); }
      else if (a.slot === 'feet') { for (const x of [2, 9]) { sR(g, x, 3, 4, 8, c); sR(g, x, 9, 6, 4, c); sR(g, x, 3, 4, 1, shade(c, 50)); sR(g, x, 12, 6, 1, shade(c, -50)); } }
      else { g.strokeStyle = '#c9a53e'; g.lineWidth = 2.2; g.beginPath(); g.arc(8, 10, 4.5, 0, 7); g.stroke(); sP(g, [8, 2, 11, 5, 8, 8, 5, 5], c); sR(g, 7, 3, 1, 2, '#fff'); }
    });
  }
  // ---- yeni canavarlar ----
  SPR.skel = [0, 1].map(f => mk(16, 22, g => {
    const W2 = '#efe8d8', D = '#b8ae98';
    sR(g, 5 + f, 16, 2, 5, W2); sR(g, 9 - f, 16, 2, 5, W2);
    sR(g, 5, 9, 6, 7, D); for (let y = 10; y < 15; y += 2) sR(g, 5, y, 6, 1, W2); sR(g, 7.5, 9, 1, 7, W2);
    sR(g, 3, 9 + f, 1.5, 6, W2); sR(g, 11.5, 9 - f, 1.5, 6, W2);
    sE(g, 8, 5, 4, 4, W2); sR(g, 6, 4, 1.5, 2, '#1a1010'); sR(g, 9, 4, 1.5, 2, '#1a1010'); sR(g, 6, 7.5, 4, 1, '#3a3028');
    g.strokeStyle = '#8a5a2e'; g.lineWidth = 1.2; g.beginPath(); g.arc(13, 11, 4, -1.2, 1.2); g.stroke();
  }));
  SPR.spirit = [0, 1].map(f => mk(16, 18, g => {
    sP(g, [8, 1 + f, 12, 7, 13, 12, 11, 16, 8, 14, 5, 16, 3, 12, 4, 7], '#ff7a1e'); sP(g, [8, 4 + f, 11, 8, 11, 12, 8, 14, 5, 12, 5, 8], '#ffd23a');
    sR(g, 6, 9, 1.5, 2, '#5a1a0a'); sR(g, 9, 9, 1.5, 2, '#5a1a0a'); sE(g, 8, 6 + f, 1.2, 1.2, '#fff6c0');
  }, '#7a2a0a'));
  SPR.arrow = mk(12, 5, g => { sR(g, 1, 2, 8, 1, '#9b6534'); sP(g, [8, 0, 12, 2.5, 8, 5], '#c3ccd3'); sP(g, [0, 0, 3, 2.5, 0, 5], '#e8e8e8'); }, null);
  SPR.fireball = mk(10, 10, g => { sE(g, 5, 5, 4.5, 4.5, '#ff7a1e'); sE(g, 5, 5, 2.6, 2.6, '#ffd23a'); sE(g, 4, 4, 1, 1, '#fff'); }, null);
}
