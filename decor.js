'use strict';
/* =========================================================
   İç mekan süsleri, yemekler, maden canavarları, kılıç
   ========================================================= */
const DISHES = {
  omlet:    { n: 'Omlet', food: 40, sell: 90, need: { egg: 1 }, c: ['#f4d03f', '#e8b830'] },
  patates_k:{ n: 'Patates Kızartması', food: 45, sell: 140, need: { potato: 1 }, c: ['#f0c050', '#d8a030'] },
  mantar_c: { n: 'Mantar Çorbası', food: 55, sell: 150, need: { mushroom: 2 }, c: ['#c8a070', '#a07850'], bowl: 1 },
  kekik_cay:{ n: 'Kekik Çayı', food: 30, sell: 80, need: { herb: 2 }, cup: 1, c: ['#9a7a30', '#7a5a20'] },
  hamsi_t:  { n: 'Hamsi Tava', food: 60, sell: 120, need: { f_hamsi: 2 }, c: ['#8fa8b8', '#c08040'] },
  sebze:    { n: 'Fırın Sebze', food: 50, sell: 170, need: { carrot: 1, potato: 1 }, c: ['#f08a24', '#c9a36b'] },
  recel:    { n: 'Çilek Reçeli', food: 35, sell: 260, need: { straw: 3 }, jar: 1, c: ['#d0303a', '#a02028'] },
  kurabiye: { n: 'Fındıklı Kurabiye', food: 40, sell: 160, need: { hazel: 2, egg: 1 }, c: ['#c8904a', '#8a5a2e'] },
  sutlac:   { n: 'Sütlaç', food: 55, sell: 250, need: { milk: 1, egg: 1 }, bowl: 1, c: ['#f6eedc', '#c88a4a'] },
  turta:    { n: 'Böğürtlen Turtası', food: 65, sell: 220, need: { berry: 3, egg: 1 }, c: ['#5a2060', '#e8b860'] },
  levrek_i: { n: 'Izgara Levrek', food: 80, sell: 260, need: { f_levrek: 1, herb: 1 }, c: ['#8a9a7a', '#c8783a'] },
  misir_e:  { n: 'Mısır Ekmeği', food: 60, sell: 280, need: { corn: 2, egg: 1 }, c: ['#f0c850', '#c89830'] },
  sote:     { n: 'Kuzugöbeği Sote', food: 100, sell: 400, need: { morel: 1, herb: 1 }, c: ['#8a6a40', '#5aae3b'] },
  tatli:    { n: 'Balkabağı Tatlısı', food: 90, sell: 620, need: { pumpkin: 1, milk: 1 }, c: ['#e67e22', '#f6eedc'] },
};
const MONS = {
  slime: { n: 'Gölge Kırıntısı', hp: 20, dmg: 6, sp: 1.2, loot: 'jel' },
  bat: { n: 'Çığlıkçı', hp: 16, dmg: 7, sp: 2.2, loot: 'kanat', fly: 1 },
  crab: { n: 'Ağlayan Ruh', hp: 45, dmg: 11, sp: .8, loot: 'kabuk' },
};
const SWORD_DMG = [8, 15, 26, 42];
function buildDecor() {
  const wood = '#9b6534', woodL = '#c48a52', woodD = '#6e4220';
  const D = (k, w, h, fn, ol) => { PSPR[k] = mk(w, h, fn, ol === undefined ? OUTC : ol); };
  // --- zemin süsleri ---
  D('books', 16, 14, g => { const c = ['#c0392b', '#2980b9', '#27ae60', '#8e44ad', '#d35400']; for (let i = 0; i < 4; i++) { sR(g, 2 + (i % 2), 10 - i * 3, 11, 3, c[i]); sR(g, 3 + (i % 2), 10 - i * 3, 9, 1, '#f6f0e2'); } sR(g, 12, 2, 2, 4, c[4]); });
  D('crates', 16, 26, g => { for (const [y, o] of [[13, 0], [2, 1]]) { sR(g, 1 + o, y, 14, 11, '#b07a42'); sR(g, 1 + o, y, 14, 2, '#c99158'); g.strokeStyle = '#7a4a24'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(2 + o, y + 2); g.lineTo(14 + o, y + 10); g.stroke(); } });
  D('sacks', 16, 18, g => { sE(g, 5, 11, 4.5, 6, '#d9c49a'); sE(g, 11, 12, 4.5, 5.5, '#cdb588'); sR(g, 3, 4, 4, 2, '#a8885a'); sR(g, 9, 6, 4, 2, '#a8885a'); sR(g, 4, 10, 2, 2, '#8a6a3a'); });
  D('basket', 16, 14, g => { sP(g, [1, 6, 15, 6, 13, 13, 3, 13], '#b08850'); for (let x = 2; x < 15; x += 3) sR(g, x, 6, 1, 7, '#8a6a3a'); for (const [x, c] of [[4, '#f08a24'], [8, '#e0303a'], [11, '#6ab04c'], [6, '#f4d03f']]) sE(g, x, 5, 2.3, 2, c); });
  D('firewood', 16, 14, g => { for (const [x, y] of [[1, 8], [6, 8], [11, 8], [3.5, 3], [8.5, 3]]) { sR(g, x, y, 5, 5, wood); sE(g, x + 2.5, y + 2.5, 1.8, 1.8, '#e8bb82'); } });
  D('boots', 16, 10, g => { for (const x of [2, 9]) { sR(g, x, 1, 4, 7, '#5a3a22'); sR(g, x, 6, 6, 3, '#5a3a22'); sR(g, x, 1, 4, 1, '#7a5232'); } }, OUTC);
  D('coatrack', 16, 32, g => { sR(g, 7, 4, 2, 26, woodD); sE(g, 8, 30, 5, 1.5, woodD); sR(g, 3, 5, 10, 1.5, woodD); sP(g, [3, 7, 8, 7, 7, 18, 2, 18], '#7a3a2a'); sE(g, 11, 9, 3, 3, '#3d5a8a'); sR(g, 9, 4, 5, 2, '#e8bf62'); });
  D('broom', 12, 28, g => { sR(g, 5, 1, 2, 18, woodL); sP(g, [2, 19, 10, 19, 11, 27, 1, 27], '#d4ae40'); sR(g, 2, 20, 8, 1, '#8a5a2e'); });
  D('bucket', 14, 14, g => { sP(g, [2, 4, 12, 4, 11, 13, 3, 13], '#8a9aa8'); sR(g, 2, 4, 10, 2, '#a8b8c4'); sE(g, 7, 5, 4, 1.2, '#4b94dd'); g.strokeStyle = '#555'; g.beginPath(); g.arc(7, 4, 4, Math.PI, 0); g.stroke(); });
  D('pot', 16, 16, g => { sE(g, 8, 10, 7, 5, '#3a3a44'); sE(g, 8, 6, 7, 2, '#55555f'); sE(g, 8, 6, 5.5, 1.3, '#c88a4a'); sR(g, 0, 7, 2, 2, '#3a3a44'); sR(g, 14, 7, 2, 2, '#3a3a44'); sR(g, 7, 1, 1, 3, '#ffffff88'); });
  D('catbed', 18, 12, g => { sE(g, 9, 7, 8, 4.5, '#c0584c'); sE(g, 9, 6, 6, 3, '#f2d8c0'); sE(g, 9, 5, 5, 2.4, '#e08a3a'); sE(g, 5.5, 4, 2, 1.8, '#e08a3a'); sP(g, [4.5, 3, 5, 1, 6, 3], '#e08a3a'); sR(g, 9, 4, 1, 2, '#b8621e'); sR(g, 11, 4, 1, 2, '#b8621e'); });
  D('vase', 12, 26, g => { sE(g, 6, 20, 4.5, 5.5, '#3d6fc4'); sR(g, 4, 12, 4, 4, '#3d6fc4'); sR(g, 3, 19, 6, 1, '#f6f0e2'); for (const [x, y, c] of [[3, 5, '#ff6b8b'], [6, 3, '#ffd84a'], [9, 6, '#ffffff'], [5, 8, '#b48cff']]) { sL(g, 6, 12, x, y, 1, '#3f8f2c'); sE(g, x, y, 1.8, 1.8, c); } });
  D('guitar', 12, 28, g => { sR(g, 5, 1, 2, 13, woodD); sR(g, 4, 0, 4, 3, '#3a2416'); sE(g, 6, 18, 5, 5, '#d08a3a'); sE(g, 6, 22.5, 5.5, 4.5, '#d08a3a'); sE(g, 6, 19, 1.5, 1.5, '#3a2416'); sR(g, 5.5, 3, 1, 21, '#e8e0d0'); });
  D('easel', 18, 30, g => { sL(g, 3, 29, 8, 2, 1.5, woodD); sL(g, 15, 29, 10, 2, 1.5, woodD); sL(g, 9, 29, 9, 4, 1.2, woodD); sR(g, 2, 6, 14, 12, '#f6f0e2'); sR(g, 3, 7, 12, 10, '#9fd8f5'); sP(g, [3, 17, 7, 11, 10, 14, 12, 12, 15, 17], '#5aae3b'); sE(g, 12, 9, 1.5, 1.5, '#ffb347'); sR(g, 1, 18, 16, 2, woodL); });
  D('toybox', 18, 16, g => { sR(g, 1, 5, 16, 10, '#e84393'); sR(g, 1, 5, 16, 2, '#ff7ab8'); sR(g, 1, 10, 16, 1, '#c0306f'); sE(g, 5, 4, 3, 3, '#f4d03f'); sR(g, 9, 1, 4, 4, '#3498db'); sE(g, 14, 3, 2, 2, '#e74c3c'); });
  D('trunk', 20, 16, g => { sR(g, 1, 4, 18, 11, '#7a4a24'); sE(g, 10, 5, 9, 3, '#9b6534'); sR(g, 1, 8, 18, 1.5, '#c9a53e'); sR(g, 4, 4, 1.5, 11, '#c9a53e'); sR(g, 14.5, 4, 1.5, 11, '#c9a53e'); sR(g, 9, 8, 2, 3, '#f1c40f'); });
  D('globe', 14, 22, g => { sR(g, 6, 14, 2, 6, woodD); sE(g, 7, 21, 4, 1.2, woodD); sE(g, 7, 8, 6, 6, '#4b94dd'); sP(g, [3, 6, 6, 4, 8, 7, 6, 10, 4, 9], '#5aae3b'); sP(g, [9, 9, 11, 7, 12, 11, 10, 12], '#5aae3b'); });
  D('cabinet', 32, 30, g => { sR(g, 1, 10, 30, 19, '#a8703c'); sR(g, 1, 10, 30, 3, '#cf9a5c'); sR(g, 3, 15, 12, 12, '#8a5a2e'); sR(g, 17, 15, 12, 12, '#8a5a2e'); sR(g, 13, 20, 1, 2, '#f1c40f'); sR(g, 18, 20, 1, 2, '#f1c40f'); for (let i = 0; i < 4; i++) { sE(g, 5 + i * 7, 8, 2.6, 2.6, '#f6f0e2'); sE(g, 5 + i * 7, 8, 1.3, 1.3, '#d8d0c0'); } sR(g, 1, 1, 30, 2, woodD); });
  D('candles', 12, 22, g => { sR(g, 5, 10, 2, 10, '#c9a53e'); sE(g, 6, 21, 4, 1.3, '#c9a53e'); sR(g, 2, 9, 8, 1.5, '#c9a53e'); for (const x of [2, 6, 9]) { sR(g, x - .5, 4, 2, 5, '#f6f0e2'); sE(g, x + .5, 2.5, 1, 1.6, '#ffb347'); } });
  D('anvil2', 16, 14, g => g.drawImage(PSPR.anvil, 0, 0));
  D('lift', 32, 36, g => { sR(g, 1, 4, 30, 31, '#5a4632'); sR(g, 4, 8, 24, 26, '#2a1d14'); sR(g, 1, 1, 30, 5, '#8a6a48'); sR(g, 6, 12, 20, 18, '#8a5a2e'); for (let y = 14; y < 30; y += 4) sR(g, 6, y, 20, 1, '#6e4220'); sR(g, 14, 2, 4, 3, '#c9a53e'); sR(g, 27, 16, 3, 6, '#888'); sE(g, 28.5, 15, 2, 2, '#e74c3c'); });
  // --- duvar süsleri (taban görüntüsüne çizilir) ---
  D('w_shelf', 16, 12, g => { sR(g, 0, 8, 16, 2, woodD); sR(g, 2, 10, 1, 2, woodD); sR(g, 13, 10, 1, 2, woodD); for (const [x, c] of [[2, '#e8a030'], [6, '#c0392b'], [10, '#6ab04c']]) { sR(g, x, 2, 3, 6, c); sR(g, x, 1, 3, 1.5, '#d8c49a'); } sR(g, 13, 5, 2, 3, '#f6f0e2'); });
  D('w_frame', 12, 12, g => { sR(g, 0, 0, 12, 12, '#c9a53e'); sR(g, 1.5, 1.5, 9, 9, '#f6e8d0'); sE(g, 4, 6, 1.5, 1.8, '#5a3418'); sE(g, 8, 6, 1.5, 1.8, '#7a3e1e'); sR(g, 2.5, 7.5, 3, 3, '#3498db'); sR(g, 6.5, 7.5, 3, 3, '#e74c3c'); });
  D('w_land', 14, 10, g => { sR(g, 0, 0, 14, 10, '#8a5a2e'); sR(g, 1, 1, 12, 8, '#f4c88a'); sP(g, [1, 9, 5, 4, 8, 7, 10, 5, 13, 9], '#6a8a5a'); sE(g, 10, 3, 1.5, 1.5, '#e8573a'); });
  D('w_cal', 10, 12, g => { sR(g, 0, 0, 10, 12, '#f6f0e2'); sR(g, 0, 0, 10, 3, '#c0392b'); for (let y = 4; y < 11; y += 2) for (let x = 1; x < 9; x += 2) sR(g, x, y, 1, 1, '#888'); sR(g, 5, 8, 1, 1, '#c0392b'); });
  D('w_clock', 10, 10, g => { sE(g, 5, 5, 4.8, 4.8, '#6e4220'); sE(g, 5, 5, 3.6, 3.6, '#fffbe8'); sR(g, 4.5, 2.5, 1, 3, '#222'); sR(g, 5, 4.5, 2, 1, '#222'); });
  D('w_pans', 16, 12, g => { sR(g, 0, 0, 16, 1.5, '#5a5a66'); for (const [x, r] of [[3, 2.6], [8, 3.2], [13, 2.4]]) { sR(g, x, 1, .8, 4, '#5a5a66'); sE(g, x, 6 + r - 2, r, r, '#3a3a44'); sE(g, x, 6 + r - 2.5, r * .7, r * .7, '#55555f'); } });
  D('w_herbs', 16, 12, g => { sR(g, 0, 0, 16, 1.5, woodD); for (const [x, c] of [[3, '#6ab04c'], [8, '#8a9a3a'], [13, '#b48cff']]) { sR(g, x, 1, .8, 3, '#8a6a3a'); sP(g, [x - 2.5, 4, x + 3, 4, x + 1.5, 11, x - 1, 11], c); } });
  D('w_fish', 16, 10, g => { sR(g, 0, 1, 16, 8, woodD); sR(g, 1, 2, 14, 6, woodL); sE(g, 8, 5, 5, 2.4, '#8fa8b8'); sP(g, [12, 5, 15, 2.5, 15, 7.5], '#6e8898'); sR(g, 4.5, 4, 1, 1, '#111'); });
  D('w_diploma', 12, 10, g => { sR(g, 0, 0, 12, 10, '#2c3e50'); sR(g, 1, 1, 10, 8, '#f6f0e2'); for (let y = 3; y < 7; y += 1.5) sR(g, 2, y, 8, .6, '#888'); sE(g, 9, 7, 1.5, 1.5, '#c0392b'); });
  D('w_tools', 18, 14, g => { sR(g, 0, 0, 18, 14, '#a8885a'); for (let y = 2; y < 13; y += 3) for (let x = 2; x < 17; x += 3) sR(g, x, y, .6, .6, '#6e5236'); sL(g, 3, 12, 6, 2, 1.4, woodD); sR(g, 4, 1, 4, 2.5, '#8f8f98'); sL(g, 10, 12, 10, 3, 1.4, woodD); sR(g, 8, 2, 5, 2, '#8f8f98'); sL(g, 15, 12, 15, 3, 1, '#8f8f98'); });
  D('w_map', 16, 12, g => { sR(g, 0, 0, 16, 12, '#e8d8b0'); sP(g, [2, 3, 6, 2, 9, 4, 8, 8, 4, 9], '#9ac87a'); sE(g, 12, 7, 2.5, 2, '#7fb8e8'); sL(g, 5, 6, 12, 7, .6, '#c0392b'); sR(g, 0, 0, 16, 1, '#a8885a'); });
  D('w_wreath', 12, 12, g => { g.strokeStyle = '#3f8f40'; g.lineWidth = 3; g.beginPath(); g.arc(6, 6, 4, 0, 7); g.stroke(); for (const [x, y] of [[3, 3], [9, 4], [5, 10]]) sR(g, x, y, 1.5, 1.5, '#e74c3c'); sR(g, 5, 9, 2, 3, '#c0392b'); });
  // --- yemek ikonları ---
  for (const [k, d] of Object.entries(DISHES)) ICON[k] = mk(16, 16, g => {
    const [a, b] = d.c;
    if (d.cup) { sR(g, 4, 5, 8, 9, '#f6f0e2'); sR(g, 5, 6, 6, 5, a); sR(g, 11, 7, 3, 4, '#f6f0e2'); sR(g, 6, 1, 1, 3, '#ffffff99'); sR(g, 9, 2, 1, 3, '#ffffff99'); return; }
    if (d.jar) { sR(g, 4, 4, 8, 11, a); sR(g, 4, 3, 8, 2, '#d8c49a'); sR(g, 3.5, 2, 9, 2, '#c0392b'); sR(g, 5, 6, 2, 6, shade(a, 50)); sR(g, 5, 9, 6, 3, '#f6f0e2'); return; }
    sE(g, 8, 11, 7.2, 3.6, '#f6f0e2'); sE(g, 8, 10.6, 5.6, 2.4, '#e2dccc');
    if (d.bowl) { sP(g, [2, 7, 14, 7, 12, 13, 4, 13], '#c0584c'); sE(g, 8, 7, 6, 2, a); sE(g, 7, 6.6, 2, .8, b); return; }
    for (const [x, y, r] of [[6, 9, 2.6], [9.5, 8.5, 2.8], [8, 10.5, 2.4]]) { sE(g, x, y, r, r * .75, a); sR(g, x - 1, y - 1, 1, 1, shade(a, 60)); }
    sR(g, 10, 10, 2, 1.5, b); sR(g, 5, 10, 1.5, 1, b);
  });
  // --- maden ganimetleri ---
  ICON.jel = mk(16, 16, g => { sE(g, 8, 10, 5.5, 4.5, '#6fd06a'); sE(g, 6.5, 8.5, 2, 1.5, '#c8f8b0'); });
  ICON.kanat = mk(16, 16, g => { sP(g, [1, 8, 6, 3, 8, 7, 10, 3, 15, 8, 12, 11, 10, 9, 8, 12, 6, 9, 4, 11], '#4a3a5a'); sR(g, 7, 6, 2, 3, '#2a1d3a'); });
  ICON.kabuk = mk(16, 16, g => { sE(g, 8, 9, 6.5, 5, '#a86a4a'); for (let i = 0; i < 4; i++) sR(g, 4 + i * 2.5, 5, 1, 8, '#8a4a2a'); sE(g, 7, 7, 2, 1.2, '#d8a080'); });
  ICON.gold = mk(16, 16, g => { sP(g, [2, 12, 3, 7, 7, 4, 12, 5, 14, 10, 12, 14, 5, 14], '#7d7f82'); for (const [x, y, s] of [[6, 9, 3], [10, 8, 2.6], [9, 12, 2]]) { sP(g, [x, y - s, x + s, y, x, y + s, x - s, y], '#f4c430'); sR(g, x - .5, y - s + 1, 1, 1, '#fff4b0'); } });
  ICON.elmas = mk(16, 16, g => { sP(g, [4, 5, 12, 5, 15, 8, 8, 15, 1, 8], '#9fe8ff'); sP(g, [4, 5, 12, 5, 10, 8, 6, 8], '#e8fcff'); sP(g, [1, 8, 6, 8, 8, 15], '#6ac8e8'); sR(g, 6, 6, 1, 1, '#fff'); });
  // --- kılıç (4 seviye) ---
  for (let lv = 0; lv < 4; lv++) { const bl = ['#9a8a7a', '#d9823a', '#b8c8dc', '#b07cff'][lv]; const c = mk(16, 16, g => { sP(g, [13, 1, 15, 1, 15, 3, 6, 12, 4, 10], bl); sL(g, 13.5, 2, 6, 9.5, .8, shade(bl, 60)); sL(g, 3, 9, 7, 13, 2, '#5a3a22'); sL(g, 4.5, 11.5, 1.5, 14.5, 2, woodD); sE(g, 1.5, 14.5, 1.3, 1.3, '#c9a53e'); }); if (lv === 0) ICON.sword = c; else ICON['sword_' + lv] = c; }
  // --- canavarlar ---
  const slime = (col) => [0, 1].map(f => mk(16, 14, g => { const h = f ? 4.5 : 5.5, w = f ? 7 : 6; sE(g, 8, 13 - h, w, h, col); sE(g, 8, 13 - h * .3, w, h * .5, shade(col, -30)); sE(g, 5.5, 13 - h * 1.4, 1.8, 1.2, shade(col, 70)); sR(g, 5.5, 13 - h - .5, 1.5, 2, '#111'); sR(g, 9.5, 13 - h - .5, 1.5, 2, '#111'); }));
  SPR.slime = [slime('#6fd06a'), slime('#5aa8f0'), slime('#b05cff')];
  SPR.bat = [0, 1].map(f => mk(18, 12, g => { if (f) sP(g, [1, 2, 6, 6, 9, 5, 12, 6, 17, 2, 13, 9, 9, 7, 5, 9], '#4a3a5a'); else sP(g, [1, 9, 6, 5, 9, 6, 12, 5, 17, 9, 13, 10, 9, 8, 5, 10], '#4a3a5a'); sE(g, 9, 6.5, 2.6, 2.6, '#5a4a6a'); sR(g, 8, 6, 1, 1, '#ff4d4d'); sR(g, 10, 6, 1, 1, '#ff4d4d'); sP(g, [7.5, 4.5, 8, 2.5, 8.8, 4.5], '#5a4a6a'); sP(g, [9.2, 4.5, 10, 2.5, 10.5, 4.5], '#5a4a6a'); }));
  SPR.crab = [0, 1].map(f => mk(20, 14, g => { for (let i = 0; i < 3; i++) { sL(g, 6, 9, 1, 8 + i * 2 + f, 1, '#6e4a3a'); sL(g, 14, 9, 19, 8 + i * 2 - f, 1, '#6e4a3a'); } sE(g, 10, 8, 7, 4.5, '#8a8f94'); sE(g, 9, 6.5, 4, 2, '#b0b5ba'); sE(g, 3, 4 - f, 2.5, 2, '#8a8f94'); sE(g, 17, 4 + f, 2.5, 2, '#8a8f94'); sR(g, 8, 4, 1, 2, '#111'); sR(g, 11, 4, 1, 2, '#111'); }));
  SPR.ore.gold = mk(16, 16, g => { g.drawImage(SPR.rock, 0, 0); for (const [a, b] of [[4, 10], [10, 7], [9, 12], [12, 10]]) { sR(g, a, b, 2, 2, '#f4c430'); sR(g, a, b, 1, 1, '#fff6c0'); } }, null);
  SPR.ore.elmas = mk(16, 16, g => { g.drawImage(SPR.rock, 0, 0); for (const [a, b] of [[5, 9], [10, 8]]) { sP(g, [a, b - 2, a + 2, b, a, b + 2, a - 2, b], '#9fe8ff'); sR(g, a, b - 1, 1, 1, '#fff'); } }, null);
  SPR.mladder = mk(16, 16, g => { sR(g, 1, 1, 14, 14, '#1a120c'); sR(g, 4, 0, 2, 16, '#a8703c'); sR(g, 10, 0, 2, 16, '#a8703c'); for (let y = 2; y < 16; y += 4) sR(g, 4, y, 8, 1.5, '#c48a52'); }, null);
  SPR.mladderUp = mk(16, 22, g => { sR(g, 4, 0, 2, 22, '#a8703c'); sR(g, 10, 0, 2, 22, '#a8703c'); for (let y = 2; y < 22; y += 4) sR(g, 4, y, 8, 1.5, '#c48a52'); });
  SPR.mchest = mk(16, 14, g => { sR(g, 1, 4, 14, 9, '#8a5a2e'); sE(g, 8, 4.5, 7, 3, '#a8703c'); sR(g, 1, 7, 14, 1.5, '#f1c40f'); sR(g, 7, 6, 2, 4, '#f1c40f'); });
}
