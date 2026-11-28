'use strict';
/* =========================================================
   Elle yeniden çizilmiş 32 piksellik simgeler: aletler (4
   seviye), silahlar, temel malzemeler ve hayvan ürünleri.
   hiIcons() bütün simgeleri 2x çizdikten sonra çağrılır.
   ========================================================= */
function iconOverrides() {
  const W0 = '#9b6534', WL = '#c8905a', WD = '#6a4020';
  const I = (fn, ol) => { const c = mk(32, 32, fn, ol === undefined ? OUTC : ol); c._hi = 1; return c; };
  const handle = (g, x0, y0, x1, y1) => { sL(g, x0, y0, x1, y1, 3.4, W0); sL(g, x0 - .7, y0 - .5, x1 - .7, y1 - .5, 1.1, WL); sL(g, x0 + .9, y0 + .6, x1 + .9, y1 + .6, .8, WD); };
  const metal = (h) => ({ b: h, l: shade(h, 50), d: shade(h, -55), m: shade(h, -20) });
  const tiers = TIER_COL;
  for (let lv = 0; lv < 4; lv++) {
    const M = metal(tiers[lv]), suf = lv ? '_' + lv : '';
    const gem = lv === 3 ? (g, x, y) => { sE(g, x, y, 1.6, 1.6, '#e8d0ff'); sE(g, x - .4, y - .4, .6, .6, '#ffffff'); } : () => { };
    // Çapa
    ICON['hoe' + suf] = I(g => {
      handle(g, 6, 28, 21, 10); sR(g, 18.5, 8, 4, 3, M.d);
      sP(g, [18, 4, 27, 4, 29, 6, 29, 16, 25, 16, 25, 8, 18, 8], M.b); sP(g, [18, 4, 27, 4, 29, 6, 26.5, 6, 18, 6], M.l); sR(g, 25, 14.5, 4, 1.5, M.d); sR(g, 27.6, 7, 1.2, 8, M.m); gem(g, 22, 6);
    });
    // Balta
    ICON['axe' + suf] = I(g => {
      handle(g, 6, 29, 19, 8);
      sP(g, [15, 6, 21, 3, 29, 7, 30, 17, 23, 19, 19, 13], M.b); sP(g, [21, 3, 29, 7, 30, 17, 28, 16, 27, 8], M.l); sP(g, [15, 6, 19, 13, 23, 19, 20, 18, 16, 12], M.d);
      sR(g, 16, 7, 4, 4, M.d); gem(g, 23, 10);
    });
    // Kazma
    ICON['pick' + suf] = I(g => {
      handle(g, 8, 29, 18, 11);
      g.fillStyle = M.b; g.beginPath(); g.moveTo(2, 14); g.quadraticCurveTo(16, 1, 30, 14); g.quadraticCurveTo(16, 6.5, 2, 14); g.fill();
      g.fillStyle = M.l; g.beginPath(); g.moveTo(4, 12); g.quadraticCurveTo(16, 2.5, 28, 12); g.quadraticCurveTo(16, 4.5, 4, 12); g.fill();
      sR(g, 15, 6.5, 4, 5, M.d); sE(g, 2.5, 14, 1, 1, M.d); sE(g, 29.5, 14, 1, 1, M.d); gem(g, 17, 9);
    });
    // Tırpan
    ICON['scythe' + suf] = I(g => {
      sL(g, 9, 30, 14, 5, 3, W0); sL(g, 8.3, 29.6, 13.3, 4.6, 1, WL); sL(g, 6, 19, 13, 20, 2.6, WD);
      g.fillStyle = M.b; g.beginPath(); g.moveTo(13, 5); g.quadraticCurveTo(25, 1, 31, 13); g.quadraticCurveTo(24, 7.5, 13, 9); g.closePath(); g.fill();
      g.strokeStyle = M.l; g.lineWidth = 1.2; g.beginPath(); g.moveTo(15, 5); g.quadraticCurveTo(25, 2.5, 30, 11); g.stroke(); sR(g, 12, 4.5, 3, 4.5, M.d); gem(g, 18, 6);
    });
    // Sulama kabı
    ICON['can' + suf] = I(g => {
      const c = lv ? tiers[lv] : '#5aa0d8', C = metal(c);
      sL(g, 20, 17, 28.5, 8, 3, C.d); sE(g, 28.5, 7, 3, 2.2, C.m); for (let i = 0; i < 3; i++) sR(g, 27 + i, 6, .6, .6, '#203040');
      g.strokeStyle = C.d; g.lineWidth = 2.6; g.beginPath(); g.moveTo(5, 13); g.quadraticCurveTo(-1, 13, 0.5, 19); g.quadraticCurveTo(1.5, 24, 5, 24); g.stroke(); sR(g, 6, 10, 10, 2.4, C.m);
      sR(g, 3, 12, 18, 15, c); sR(g, 3, 12, 18, 2.5, C.l); sR(g, 4.5, 14.5, 3, 11, shade(c, 30)); sR(g, 3, 25, 18, 2, C.d); sR(g, 18, 14, 3, 11, C.m);
      sE(g, 28, 13, .9, 1.3, '#8fd0ff'); sE(g, 30, 16, .7, 1, '#8fd0ff'); gem(g, 12, 19);
    });
    // Olta
    ICON['rod' + suf] = I(g => {
      const c = tiers[lv];
      sL(g, 4, 29, 26, 4, 2.2, lv ? shade(c, -30) : W0); sL(g, 3.4, 28.4, 25.4, 3.4, .7, lv ? shade(c, 30) : WL); sL(g, 3, 30, 9, 23, 3.2, '#3a2a1a');
      sE(g, 10, 22, 3.6, 3.6, c); sE(g, 10, 22, 1.6, 1.6, shade(c, -50)); sR(g, 9.4, 18, 1.2, 2, shade(c, -40));
      sL(g, 26, 4, 27, 18, .6, '#f0f0f0'); sE(g, 27, 20, 2.2, 2.6, '#e8302e'); sR(g, 25, 20, 4.2, 1.6, '#ffffff'); sR(g, 26.6, 16.6, .8, 1.8, '#3a3a3a');
    });
    // Kılıç
    const sk = 'sword' + suf; if (ICON[sk]) ICON[sk] = I(g => {
      sP(g, [9, 21, 25, 5, 29, 3, 27, 7, 11, 23], M.b); sP(g, [9, 21, 25, 5, 29, 3, 26, 5.5, 10, 21.5], M.l); sL(g, 12, 19.5, 25, 6.5, .7, M.d);
      sL(g, 5, 18, 14, 27, 2.6, lv === 3 ? '#b07cff' : '#c89a3a'); sL(g, 5.3, 17.6, 13.6, 26.2, .8, '#f0d070');
      sL(g, 9, 23, 5, 27, 2.6, '#4a2a1a'); sE(g, 4, 28, 2, 2, lv === 3 ? '#e8d0ff' : '#c89a3a');
    });
  }
  // Odun
  ICON.wood = I(g => {
    const log = (x, y) => { sR(g, x, y - 4, 18, 8, '#8a5a2e'); sR(g, x, y - 4, 18, 2, '#a8703c'); sR(g, x, y + 2, 18, 2, '#6a4020'); for (let i = 0; i < 4; i++) sR(g, x + 2 + i * 4, y - 3 + (i % 2) * 3, 2.5, .8, '#6a4020'); sE(g, x + 18, y, 4, 4, '#e8c08a'); sE(g, x + 18, y, 2.6, 2.6, '#c8985a'); sE(g, x + 18, y, 1.2, 1.2, '#a8703c'); };
    log(3, 23); log(8, 15); log(3, 7.5);
  });
  // Taş
  ICON.stone = I(g => {
    sP(g, [4, 22, 7, 12, 14, 7, 23, 8, 28, 15, 29, 24, 22, 28, 9, 28], '#8a8f98'); sP(g, [7, 12, 14, 7, 23, 8, 20, 13, 11, 14], '#b4b9c2'); sP(g, [22, 28, 29, 24, 28, 15, 24, 19, 18, 26], '#6a6f78');
    sL(g, 13, 17, 17, 22, .8, '#5a5f68'); sL(g, 17, 22, 21, 21, .8, '#5a5f68'); sE(g, 12, 10, 2, 1, '#d0d4da');
  });
  // Kömür
  if (ICON.coal) ICON.coal = I(g => { sP(g, [5, 21, 9, 11, 17, 7, 25, 10, 28, 19, 23, 27, 11, 27], '#26262c'); sP(g, [9, 11, 17, 7, 25, 10, 19, 14, 12, 15], '#4a4a56'); sL(g, 12, 13, 15, 11, 1, '#8a9ab8'); sL(g, 20, 20, 24, 18, .8, '#6a7a98'); sE(g, 16, 22, 2, 1.2, '#3a3a44'); });
  // Cevherler: taş + renkli damarlar
  const ore = (k, c) => { if (!ICON[k]) return; ICON[k] = I(g => {
    sP(g, [4, 22, 7, 12, 14, 7, 23, 8, 28, 15, 29, 24, 22, 28, 9, 28], '#7a7f88'); sP(g, [7, 12, 14, 7, 23, 8, 20, 13, 11, 14], '#9aa0a8'); sP(g, [22, 28, 29, 24, 28, 15, 24, 19, 18, 26], '#5a5f68');
    for (const [x, y, r] of [[11, 18, 3.2], [20, 13, 2.6], [21, 22, 3], [14, 25, 1.8]]) { sE(g, x, y, r, r * .85, shade(c, -30)); sE(g, x - .3, y - .3, r * .75, r * .62, c); sE(g, x - r * .35, y - r * .35, r * .3, r * .25, shade(c, 70)); }
  }); };
  ore('copper', '#e0823a'); ore('iron', '#c8d4e0'); ore('gold', '#f4c430'); ore('silver', '#e8eef4');
  // Külçeler
  const bar = (k, c) => { if (!ICON[k]) return; ICON[k] = I(g => { sP(g, [4, 22, 10, 13, 28, 13, 28, 18, 22, 27, 4, 27], shade(c, -40)); sP(g, [4, 22, 10, 13, 28, 13, 22, 22], c); sP(g, [10, 13, 28, 13, 22, 22, 4, 22], c); sP(g, [11, 14.5, 25, 14.5, 21, 19, 7, 19], shade(c, 45)); sL(g, 9, 21, 20, 21, .8, shade(c, 70)); }); };
  bar('copper_kulce', '#d9823a'); bar('iron_kulce', '#b8c4d0'); bar('gold_kulce', '#f0c030');
  // Yumurta
  ICON.egg = I(g => { sE(g, 16, 18, 9, 11, '#e8dcc4'); sE(g, 15, 17, 8, 10, '#f8f0e0'); sE(g, 12, 12, 2.6, 3.6, '#ffffff'); for (const [x, y] of [[19, 21], [14, 24], [20, 15], [17, 26]]) sR(g, x, y, 1, 1, '#d8c8a8'); });
  // Süt
  ICON.milk = I(g => {
    sR(g, 12, 3, 8, 3, '#3d7fd6'); sR(g, 12, 3, 8, 1, '#7fb3f0'); sR(g, 13, 6, 6, 4, '#e8eef4'); sP(g, [13, 10, 19, 10, 23, 15, 23, 29, 9, 29, 9, 15], '#f6f8fa');
    sR(g, 9, 17, 14, 7, '#7fb3f0'); sR(g, 9, 17, 14, 1.2, '#3d7fd6'); sE(g, 16, 20.5, 3, 2, '#ffffff'); sR(g, 10.5, 12, 1.6, 15, '#ffffff'); sR(g, 21, 15, 1.6, 13, '#d0d8e0');
  });
  // Saman
  ICON.hay = I(g => {
    for (let i = 0; i < 11; i++) { const x = 6 + i * 2, top = 4 + (i % 3) * 2; sL(g, 16 + (x - 16) * .35, 28, x, top, 1.4, ['#e8c44a', '#d8a83a', '#f4d870'][i % 3]); }
    sR(g, 9, 17, 14, 3.5, '#c0392b'); sR(g, 9, 17, 14, 1, '#e05a4a'); sE(g, 16, 28.5, 7, 1.5, '#c89a3a');
  });
  // Yün
  ICON.wool = I(g => { for (const [x, y, r] of [[11, 18, 7], [20, 16, 7.5], [16, 22, 7], [22, 23, 5.5], [14, 12, 5]]) sE(g, x, y, r, r * .9, '#ddd6c8'); for (const [x, y, r] of [[10.5, 17, 6], [19.5, 15, 6.5], [15.5, 21, 6], [13.5, 11.5, 4]]) sE(g, x, y, r, r * .9, '#f6f2ea'); g.strokeStyle = '#d0c8b8'; g.lineWidth = .8; for (const [x, y] of [[11, 18], [20, 16], [16, 22]]) { g.beginPath(); g.arc(x, y, 3, .5, 3.6); g.stroke(); } });
  // Sandık
  ICON.c_chest = I(g => {
    sR(g, 4, 13, 24, 15, '#a8703c'); sR(g, 4, 13, 24, 2, '#c8905a'); for (let y = 17; y < 27; y += 4) sR(g, 4, y, 24, .8, '#7a4a24');
    g.fillStyle = '#b8804a'; g.beginPath(); g.moveTo(4, 13); g.quadraticCurveTo(16, 3, 28, 13); g.fill(); g.fillStyle = '#d8a06a'; g.beginPath(); g.moveTo(6, 11); g.quadraticCurveTo(16, 4.5, 26, 11); g.lineTo(26, 12); g.quadraticCurveTo(16, 6, 6, 12); g.fill();
    for (const x of [7, 23]) sR(g, x, 6.5, 2.4, 21.5, '#5a5f68'); sR(g, 4, 12.5, 24, 1.6, '#5a5f68'); sR(g, 13.5, 12, 5, 6, '#f0c030'); sR(g, 15.3, 14.5, 1.4, 2.4, '#5a3a10');
  });
  // Fener
  ICON.c_torch = I(g => { sR(g, 14.5, 18, 3, 12, '#3a3a44'); sR(g, 11, 28, 10, 2, '#3a3a44'); sR(g, 9, 5, 14, 13, '#2e2e38'); sR(g, 11, 7, 10, 9, '#ffd84a'); sR(g, 11, 7, 4, 9, '#fff3b0'); sR(g, 15.5, 7, 1, 9, '#2e2e38'); sP(g, [8, 5, 24, 5, 21, 2, 11, 2], '#2e2e38'); sR(g, 15, 0, 2, 2, '#2e2e38'); });
  // Çekiç
  if (ICON.hammer) ICON.hammer = I(g => { handle(g, 7, 29, 18, 12); sP(g, [11, 6, 25, 6, 27, 8, 27, 14, 25, 15, 11, 15, 10, 13, 10, 8], '#8a8f98'); sR(g, 11, 6, 15, 2, '#c3ccd3'); sR(g, 11, 13, 15, 2, '#5a5f68'); sR(g, 16, 8, 4, 7, '#6a6f78'); });
}
