'use strict';
/* =========================================================
   Yeniden çizilmiş eşya ikonları, alet seviyeleri,
   mobilyalar ve yiyecekler
   ========================================================= */
const TIER_COL = ['#c3ccd3', '#d9823a', '#8fa8c8', '#b07cff'];
const FURN = {
  f_chair: { n: 'Ahşap Sandalye', price: 120, fw: 1, sit: 1 },
  f_stool: { n: 'Tabure', price: 60, fw: 1, sit: 1 },
  f_armchair: { n: 'Koltuk', price: 450, fw: 1, sit: 1 },
  f_sofa: { n: 'Kanepe', price: 900, fw: 2, sit: 1 },
  f_table: { n: 'Masa', price: 300, fw: 2 },
  f_rtable: { n: 'Yuvarlak Masa', price: 250, fw: 1 },
  f_lamp: { n: 'Ayaklı Lamba', price: 350, fw: 1, light: 1 },
  f_plant: { n: 'Saksı Çiçeği', price: 80, fw: 1 },
  f_bigplant: { n: 'Büyük Bitki', price: 200, fw: 1 },
  f_bookshelf: { n: 'Kitaplık', price: 600, fw: 2 },
  f_dresser: { n: 'Şifonyer', price: 500, fw: 1 },
  f_wardrobe: { n: 'Gardırop', price: 700, fw: 1, act: 'wardrobe' },
  f_radio: { n: 'Radyo', price: 400, fw: 1 },
  f_painting: { n: 'Manzara Tablosu', price: 300, wall: 1 },
  f_painting2: { n: 'Çiçek Tablosu', price: 300, wall: 1 },
  f_clock: { n: 'Duvar Saati', price: 250, wall: 1 },
  f_rug: { n: 'Kırmızı Halı', price: 350, rug: '#b8452f' },
  f_rug2: { n: 'Mavi Halı', price: 350, rug: '#3d6fc4' },
  f_rug3: { n: 'Yeşil Halı', price: 350, rug: '#3f8a52' },
};
const FSPR = {};
function buildIcons3() {
  const wood = '#9b6534', woodL = '#c48a52', woodD = '#6e4220';
  // ---- aletler (4 seviye) ----
  const tool = {
    hoe: h => g => { sL(g, 3, 14, 10, 6, 2.2, wood); sL(g, 3.5, 13, 9.5, 6.5, .8, woodL); sR(g, 9, 5, 3, 2, woodD); sP(g, [9, 2, 14, 2, 15, 3, 15, 9, 12.5, 9, 12.5, 4.5, 9, 4.5], h); sR(g, 10, 2, 4, 1, shade(h, 45)); sR(g, 12.5, 8, 2.5, 1, shade(h, -55)); },
    axe: h => g => { sL(g, 3, 14, 10, 4, 2.2, wood); sL(g, 3.5, 13, 9.5, 4.5, .8, woodL); sP(g, [8, 2.5, 12, 1, 15, 3, 15, 9, 12, 9.5, 9.5, 6.5], h); sL(g, 14.5, 3, 14.5, 9, 1, shade(h, 55)); sR(g, 9, 4, 2, 2, shade(h, -50)); },
    pick: h => g => { sL(g, 3, 14.5, 10, 4.5, 2.2, wood); sL(g, 3.5, 13.5, 9.5, 5, .8, woodL); sP(g, [1, 7, 4, 3.5, 8.5, 2, 13, 3.5, 15.5, 7, 13, 5.5, 8.5, 4.2, 4, 5.5], h); sR(g, 5, 3, 7, 1, shade(h, 45)); sR(g, 8, 4, 2, 2, woodD); },
    scythe: h => g => { sL(g, 4, 15, 7.5, 3, 2, wood); sR(g, 3, 11, 3, 1.5, woodD); g.fillStyle = h; g.beginPath(); g.moveTo(7, 3); g.quadraticCurveTo(13, 1, 15.5, 6.5); g.quadraticCurveTo(12, 3.8, 7, 5); g.closePath(); g.fill(); sL(g, 8, 3.2, 13, 2.2, 1, shade(h, 50)); },
    can: h => g => { sL(g, 10, 9, 14.5, 4, 2, shade(h, -30)); sR(g, 14, 3, 2, 2, shade(h, -30)); sR(g, 1.5, 6, 10, 8.5, h); sR(g, 1.5, 6, 10, 1.5, shade(h, 40)); sR(g, 2.5, 7.5, 2, 6, shade(h, 30)); sR(g, 1.5, 13, 10, 1.5, shade(h, -45)); g.strokeStyle = shade(h, -35); g.lineWidth = 1.6; g.beginPath(); g.arc(6.5, 6.5, 3.4, Math.PI, 0); g.stroke(); },
    rod: h => g => { sL(g, 2, 14.5, 13.5, 1.5, 1.6, wood); sL(g, 2, 14.5, 7, 9, 2, woodD); sE(g, 5, 11.5, 2.2, 2.2, h); sE(g, 5, 11.5, 1, 1, shade(h, -50)); sR(g, 13.5, 2, 1, 8, '#eeeeee'); sE(g, 13.8, 11, 1.8, 1.8, '#e74c3c'); sR(g, 12.8, 11.5, 2, 1, '#fff'); },
  };
  for (const [k, f] of Object.entries(tool)) for (let lv = 0; lv < 4; lv++) {
    const head = k === 'can' ? ['#6e94b4', '#c9773a', '#8a9cb4', '#9b6ce0'][lv] : TIER_COL[lv];
    const c = mk(16, 16, f(head)); if (lv === 0) ICON[k] = c; else ICON[k + '_' + lv] = c;
  }
  // ---- madenler ----
  ICON.stone = mk(16, 16, g => { sP(g, [2, 11, 4, 6, 8, 4, 12, 5, 14, 9, 13, 13, 7, 14, 3, 13], '#8f9396'); sP(g, [4, 7, 8, 5, 11, 6, 8, 8], '#b9bdc0'); sR(g, 9, 10, 3, 1, '#6b6f72'); sR(g, 5, 11, 2, 1, '#6b6f72'); });
  const ore = (col) => mk(16, 16, g => { sP(g, [2, 12, 3, 7, 7, 4, 12, 5, 14, 10, 12, 14, 5, 14], '#7d7f82'); sP(g, [3, 8, 7, 5, 10, 6, 7, 8], '#a3a6a9'); for (const [x, y, s] of [[5, 9, 3], [9, 7, 3], [10, 11, 2.5], [6, 12, 2]]) { sP(g, [x, y - s, x + s * .8, y, x, y + s * .8, x - s * .8, y], col); sR(g, x - .5, y - s + 1, 1, 1, shade(col, 70)); } });
  ICON.copper = ore('#e07a2e'); ICON.iron = ore('#c8d6e6');
  ICON.gem = mk(16, 16, g => { sP(g, [8, 1, 13, 5, 13, 10, 8, 15, 3, 10, 3, 5], '#8e44ff'); sP(g, [8, 1, 13, 5, 8, 7, 3, 5], '#c08cff'); sP(g, [3, 10, 8, 7, 8, 15], '#6a2ad6'); sR(g, 6, 3, 1, 3, '#fff'); sR(g, 5, 4, 3, 1, '#e8d8ff'); });
  ICON.wood = mk(16, 16, g => { for (const [y, l] of [[9, 0], [4, 2]]) { sR(g, 1 + l, y, 11, 5, wood); sR(g, 1 + l, y, 11, 1, woodL); sR(g, 1 + l, y + 4, 11, 1, woodD); sE(g, 12 + l, y + 2.5, 2.4, 2.6, '#e8bb82'); sE(g, 12 + l, y + 2.5, 1.1, 1.3, '#b98446'); } });
  ICON.hay = mk(16, 16, g => { for (let x = 3; x < 14; x += 1.5) sL(g, 8, 13, x, 2, 1, x % 3 < 1.5 ? '#e8c860' : '#d4ae40'); sE(g, 8, 13, 4, 2, '#d4ae40'); sR(g, 4, 8, 8, 2, '#8a5a2e'); });
  // tohum paketleri
  for (const t of Object.keys(CROPS).filter(t => !CROP_META[t])) ICON['s_' + t] = mk(16, 16, g => {
    sR(g, 2, 2, 12, 13, '#f2e2bc'); sR(g, 2, 2, 12, 3, '#c9a873'); sR(g, 2, 5, 12, 1, '#a8885a'); sR(g, 3, 13, 10, 1, '#d8c49a');
    g.imageSmoothingEnabled = false; g.drawImage(ICON[t], 0, 0, 16, 16, 4, 5, 9, 9);
  });
  // ---- yiyecekler ----
  ICON.cay = mk(16, 16, g => { sR(g, 5, 4, 6, 9, '#f6f0e2'); sR(g, 5.5, 5, 5, 6, '#b8401e'); sR(g, 5.5, 5, 5, 1.5, '#d9603a'); sE(g, 8, 14, 5, 1.5, '#f6f0e2'); sR(g, 7, 1, 1, 2, '#ffffffaa'); });
  ICON.corba = mk(16, 16, g => { sE(g, 8, 10, 7, 4, '#f6f0e2'); sE(g, 8, 9, 6, 2.5, '#e8a030'); sR(g, 6, 8, 1, 1, '#c0392b'); sR(g, 10, 9, 1, 1, '#6ab04c'); sR(g, 7, 3, 1, 3, '#ffffff99'); sR(g, 10, 2, 1, 3, '#ffffff99'); });
  ICON.borek = mk(16, 16, g => { sE(g, 8, 11, 7, 3.5, '#f6f0e2'); sP(g, [3, 10, 8, 5, 13, 10, 8, 12], '#e8b860'); for (let i = 0; i < 3; i++) sL(g, 5 + i * 2.5, 9, 7 + i * 2.5, 7, 1, '#c98a3a'); });
  ICON.kofte = mk(16, 16, g => { sE(g, 8, 11, 7, 3.5, '#f6f0e2'); for (const [x, y] of [[5, 9], [9, 8], [11, 10], [7, 11]]) { sE(g, x, y, 2.4, 1.8, '#8a4a2a'); sR(g, x - 1, y - 1, 1, 1, '#b8704a'); } sR(g, 3, 11, 3, 1, '#6ab04c'); });

  // ---- mobilyalar (dünya sprite'ı + ikon) ----
  const F = FSPR;
  F.f_chair = mk(16, 24, g => { sR(g, 4, 3, 8, 11, woodD); sR(g, 5, 4, 6, 9, wood); sR(g, 3, 13, 10, 3, woodL); sR(g, 3, 16, 10, 1, woodD); sR(g, 4, 17, 1.5, 6, woodD); sR(g, 10.5, 17, 1.5, 6, woodD); });
  F.f_stool = mk(16, 18, g => { sE(g, 8, 6, 6, 2.5, woodL); sR(g, 2, 6, 12, 2, wood); sR(g, 4, 8, 1.5, 9, woodD); sR(g, 10.5, 8, 1.5, 9, woodD); });
  F.f_armchair = mk(16, 22, g => { sR(g, 2, 2, 12, 12, '#a0453a'); sR(g, 3, 3, 10, 9, '#c0584c'); sR(g, 1, 9, 3, 9, '#8a3a30'); sR(g, 12, 9, 3, 9, '#8a3a30'); sR(g, 3, 12, 10, 5, '#d06a5e'); sR(g, 3, 18, 2, 3, woodD); sR(g, 11, 18, 2, 3, woodD); });
  F.f_sofa = mk(32, 22, g => { sR(g, 1, 3, 30, 11, '#3d6fc4'); sR(g, 2, 4, 28, 7, '#5a8ae0'); sR(g, 1, 9, 4, 9, '#2f5aa0'); sR(g, 27, 9, 4, 9, '#2f5aa0'); sR(g, 5, 12, 11, 5, '#6a9af0'); sR(g, 16, 12, 11, 5, '#6a9af0'); sR(g, 15.5, 12, 1, 5, '#2f5aa0'); sR(g, 3, 18, 2, 3, woodD); sR(g, 27, 18, 2, 3, woodD); });
  F.f_table = PSPR.table;
  F.f_rtable = mk(16, 20, g => { sE(g, 8, 6, 7, 4, woodL); sE(g, 8, 5.5, 6, 3, '#d9a466'); sR(g, 7, 9, 2, 9, woodD); sE(g, 8, 18, 4, 1.5, woodD); sE(g, 6, 5, 1.5, 1, '#f6f0e2'); });
  F.f_lamp = mk(16, 32, g => { sR(g, 7, 10, 2, 20, '#5a4a3a'); sE(g, 8, 30, 4, 1.5, '#4a3a2a'); sP(g, [3, 10, 5, 2, 11, 2, 13, 10], '#f6e0a0'); sR(g, 4, 9, 8, 1, '#d8b870'); sR(g, 6, 3, 1, 6, '#fff6d0'); });
  F.f_plant = PSPR.plant;
  F.f_bigplant = mk(16, 30, g => { sR(g, 4, 22, 8, 7, '#a8572a'); sR(g, 3, 21, 10, 2, '#c06a34'); for (const [x, y, a] of [[8, 4, 0], [4, 10, -.5], [12, 9, .5], [6, 15, -.3], [11, 15, .3]]) { g.save(); g.translate(x, y); g.rotate(a); sE(g, 0, 0, 2.5, 6, '#3f8f40'); sR(g, -.5, -5, 1, 10, '#2f7334'); g.restore(); } sL(g, 8, 21, 8, 6, 1, '#2f7334'); });
  F.f_bookshelf = PSPR.bookshelf;
  F.f_dresser = mk(16, 22, g => { sR(g, 1, 4, 14, 17, '#8a5a2e'); for (const y of [6, 11, 16]) { sR(g, 2, y, 12, 4, '#a8703c'); sR(g, 7, y + 1.5, 2, 1, '#f1c40f'); } sE(g, 5, 3, 2, 1.5, '#e8d8b8'); sR(g, 10, 1, 2, 3, '#7fb3f0'); });
  F.f_wardrobe = PSPR.wardrobe;
  F.f_radio = mk(16, 18, g => { sR(g, 7, 9, 2, 8, woodD); sR(g, 1, 3, 14, 7, '#8a5a2e'); sR(g, 2, 4, 6, 5, '#c9a873'); for (let y = 5; y < 9; y++) sR(g, 2, y, 6, .5, '#8a6a4a'); sE(g, 11, 6.5, 2, 2, '#3a3a44'); sR(g, 13, 1, .8, 3, '#888'); });
  F.f_painting = mk(16, 14, g => { sR(g, 1, 1, 14, 12, '#8a5a2e'); sR(g, 2, 2, 12, 10, '#9fd8f5'); sP(g, [2, 12, 6, 6, 9, 9, 11, 7, 14, 12], '#5aae3b'); sE(g, 11, 4, 1.5, 1.5, '#ffe066'); });
  F.f_painting2 = mk(16, 14, g => { sR(g, 1, 1, 14, 12, '#c9a53e'); sR(g, 2, 2, 12, 10, '#f6f0e2'); sR(g, 7, 7, 2, 4, '#3d9440'); for (const [x, y, c] of [[6, 5, '#ff6b8b'], [10, 5, '#ffd84a'], [8, 4, '#b48cff']]) sE(g, x, y, 1.6, 1.6, c); sR(g, 5, 10, 6, 2, '#a8572a'); });
  F.f_clock = mk(14, 14, g => { sE(g, 7, 7, 6, 6, '#6e4220'); sE(g, 7, 7, 4.8, 4.8, '#fffbe8'); sR(g, 6.5, 3.5, 1, 4, '#222'); sR(g, 7, 6.5, 3, 1, '#222'); });
  for (const k of ['f_rug', 'f_rug2', 'f_rug3']) {
    const col = FURN[k].rug; F[k] = mk(32, 32, g => { sR(g, 1, 1, 30, 30, shade(col, -40)); sR(g, 3, 3, 26, 26, col); sR(g, 6, 6, 20, 20, shade(col, 30)); sR(g, 8, 8, 16, 16, col); sP(g, [16, 10, 22, 16, 16, 22, 10, 16], shade(col, 50)); }, null);
  }
  for (const k of Object.keys(FURN)) { const s = F[k]; if (!s) continue; ICON[k] = mk(16, 16, g => { const sc = Math.min(1, 15 / s.width, 15 / s.height); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, s.width, s.height, Math.round(8 - s.width * sc / 2), Math.round(8 - s.height * sc / 2), Math.round(s.width * sc), Math.round(s.height * sc)); }, null); }
  PSPR.chair = F.f_chair;
}
