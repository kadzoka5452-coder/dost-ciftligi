'use strict';
/* =========================================================
   Hayvanlar 3.0 — baştan, daha ayrıntılı çizimler
   Aynı boyut ve kare yapısı (4 yürüyüş, 2 göz kırpma, 2 otlama)
   korunur; crafting2.js bunların üstüne gölge cilası uygular.
   ========================================================= */
const _buildAnimals2A = buildAnimals2;
buildAnimals2 = function () {
  _buildAnimals2A();
  const R = sR, E = sE, L = sL, Pp = sP;
  const four = (f, mv) => mv ? [Math.sin(f * Math.PI / 2), Math.sin(f * Math.PI / 2 + Math.PI)] : [0, 0];
  const make = (w, h, draw) => {
    const walk = [0, 1, 2, 3].map(f => mk(w, h, g => draw(g, { f, mv: 1 }))), idle = [0, 1].map(b => mk(w, h, g => draw(g, { f: 0, mv: 0, blink: b }))), eat = [0, 1].map(c => mk(w, h, g => draw(g, { f: 0, mv: 0, eat: 1, chew: c })));
    const set = { w, h, walk, idle, eat }; set.R = { walk: walk.map(mirror), idle: idle.map(mirror), eat: eat.map(mirror) }; return set;
  };
  // bacak: üst kalın, alta incelen; ph adım fazı, lift ayak kaldırma
  const leg = (g, x, top, len, w, col, hoof, ph, lift, hoofH = 2.4) => {
    const dx = ph * 2.4, up = Math.max(0, lift) * 2.2, bx = x + dx, by = top + len - up;
    L(g, x, top, bx, by - hoofH + .5, w, col); L(g, x, top, x + dx * .5, top + len * .45, w + .8, col);
    R(g, bx - w / 2 - .2, by - hoofH, w + .4, hoofH, hoof);
  };
  const eye = (g, x, y, blink, r = 1.3, iris = '#2a1a10') => {
    if (blink) { R(g, x - r - .3, y, r * 2 + .6, .9, iris); return; }
    E(g, x, y, r + .5, r + .7, '#ffffff'); E(g, x - .2, y + .2, r, r + .2, iris); R(g, x - r * .6, y - r * .5, r * .7, r * .7, '#ffffff');
  };

  // ---------------- İNEK 56×44 ----------------
  AN2.cow = make(56, 44, (g, s) => {
    const [a, b] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -1 : 0, W = '#fbf8f2', WS = '#e2dccf', BK = '#2a2624';
    leg(g, 22, 27, 14, 4, WS, '#3a2a1e', b, -b); leg(g, 42, 27, 14, 4, WS, '#3a2a1e', a, -a);
    const tw = Math.sin((s.f + (s.eat ? 2 : 0) + (s.blink ? 1 : 0)) * 1.3) * 2.2;
    L(g, 47, 16 + bob, 49 + tw * .5, 24, 1.6, W); L(g, 49 + tw * .5, 24, 50 + tw, 31, 1.4, W); E(g, 50 + tw, 32, 2, 2.8, BK);
    E(g, 32, 21 + bob, 17.5, 10.5, W); E(g, 33, 26.5 + bob, 15, 5.5, WS);
    Pp(g, [22, 13 + bob, 30, 12 + bob, 31, 17 + bob, 27, 21 + bob, 21, 19 + bob], BK); Pp(g, [36, 18 + bob, 44, 17 + bob, 46, 23 + bob, 41, 28 + bob, 35, 25 + bob], BK); E(g, 41, 13.5 + bob, 3, 2, BK);
    E(g, 38, 31.5 + bob, 4.2, 2.6, '#f4b4bc'); R(g, 36, 33 + bob, 1, 1.6, '#d88a96'); R(g, 39.5, 33 + bob, 1, 1.6, '#d88a96');
    leg(g, 19, 27, 14, 4.2, W, '#3a2a1e', a, a); leg(g, 39, 27, 14, 4.2, W, '#3a2a1e', b, b);
    const hx = s.eat ? 10 : 11, hy = (s.eat ? 27 : 14) + bob, ch = s.chew ? .7 : 0;
    Pp(g, [17, 12 + bob, 21, 24 + bob, hx + 5, hy + 7, hx + 2, hy - 4], W);
    // yaka ve çan
    L(g, 18, 15 + bob, hx + 6, hy + 6, 1.8, '#c0392b'); E(g, (18 + hx + 6) / 2, (15 + bob + hy + 6) / 2 + 2, 1.8, 1.9, '#f2c230'); R(g, (18 + hx + 6) / 2 - .5, (15 + bob + hy + 6) / 2 + 3, 1, .8, '#8a6a10');
    E(g, hx, hy + 1, 7.4, 6.8, W); E(g, hx + 2.5, hy - 1.5, 3.4, 3, BK);
    E(g, hx - 4.2, hy + 6 + ch, 5.2, 3.8, '#f4b8b8'); E(g, hx - 4.2, hy + 5 + ch, 4.2, 1.4, '#fad2d6'); E(g, hx - 7, hy + 5.8 + ch, .9, .7, '#7a3a42'); E(g, hx - 3.4, hy + 5.8 + ch, .9, .7, '#7a3a42');
    eye(g, hx - 1, hy - 1, s.blink || s.eat, 1.2);
    E(g, hx + 6.5, hy - 3.5, 3.6, 1.7, W); E(g, hx + 6.8, hy - 3.5, 2.2, .9, '#f2b8b8');
    L(g, hx + 1, hy - 5, hx + 2, hy - 8.5, 1.8, '#f0e2c0'); L(g, hx + 4.5, hy - 5, hx + 5.5, hy - 8.5, 1.8, '#f0e2c0'); R(g, hx + 1.4, hy - 9, 1, 1, '#c8b890'); R(g, hx + 5, hy - 9, 1, 1, '#c8b890');
    if (s.eat) { E(g, hx - 6, 41.5, 3.4, 1.1, '#5aa83e'); R(g, hx - 7.5, 38.5, 1, 3, '#6abf4a'); R(g, hx - 4.5, 39, 1, 2.5, '#6abf4a'); }
  });

  // ---------------- KEÇİ 44×38 ----------------
  AN2.goat = make(44, 38, (g, s) => {
    const [a, b] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -1 : 0, C = '#f2ecdf', CS = '#d8ceba', BR = '#a87848';
    leg(g, 17, 23, 12, 3, CS, '#2e2218', b, -b); leg(g, 32, 23, 12, 3, CS, '#2e2218', a, -a);
    Pp(g, [36, 12 + bob, 40, 7 + bob + (s.blink ? 1 : 0), 39.5, 13 + bob], C);
    E(g, 25, 18 + bob, 13.5, 7.8, C); E(g, 26, 22.5 + bob, 11, 3.6, CS); E(g, 31, 16 + bob, 4.4, 3.4, BR); E(g, 20, 21 + bob, 2.6, 1.8, BR);
    for (let i = 0; i < 4; i++) R(g, 18 + i * 4, 12.5 + bob + (i % 2), 2, .8, '#ffffff');
    leg(g, 14, 23, 12, 3.2, C, '#2e2218', a, a); leg(g, 29, 23, 12, 3.2, C, '#2e2218', b, b);
    const hx = s.eat ? 8 : 9, hy = (s.eat ? 24 : 11) + bob, ch = s.chew ? .6 : 0;
    Pp(g, [14, 12 + bob, 17, 21 + bob, hx + 3, hy + 5, hx + 1, hy - 3], C);
    E(g, hx, hy + 1, 5.6, 5, C); Pp(g, [hx - 7, hy + 2, hx - 2, hy + 1, hx - 2, hy + 6 + ch, hx - 6, hy + 5 + ch], '#efe6d4');
    E(g, hx - 6, hy + 3.4 + ch, .8, .6, '#5a4030');
    Pp(g, [hx - 3, hy + 6, hx - 1, hy + 6, hx - 2, hy + 10 + (s.chew ? 1 : 0)], '#d8ceba'); // sakal
    if (!(s.blink || s.eat)) { E(g, hx - 1, hy - .5, 1.7, 1.5, '#e8c060'); R(g, hx - 2.2, hy - .8, 2.4, .8, '#1a1208'); R(g, hx - 1.8, hy - 1.7, .8, .6, '#ffffff'); } else R(g, hx - 2.5, hy - .3, 3, .8, '#1a1208');
    Pp(g, [hx + 3, hy - 1, hx + 8, hy + 3, hx + 7, hy + 4.5, hx + 2, hy + 1], '#e6dcc8');
    g.lineCap = 'round'; g.strokeStyle = '#8a7a64'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(hx + 1, hy - 4); g.quadraticCurveTo(hx + 4, hy - 10, hx + 8, hy - 6); g.stroke(); g.lineCap = 'butt';
    if (s.eat) { E(g, hx - 4, 35.5, 3, 1, '#5aa83e'); R(g, hx - 5, 33, 1, 2.5, '#6abf4a'); }
  });

  // ---------------- KOYUN 46×38 ----------------
  AN2.sheep = make(46, 38, (g, s) => {
    const [a, b] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -1 : 0, Wl = '#faf7f0', WlS = '#e4ddcf', F = '#2c2724';
    leg(g, 18, 23, 12, 3, '#3a3430', '#1a1614', b, -b); leg(g, 33, 23, 12, 3, '#3a3430', '#1a1614', a, -a);
    E(g, 26, 22 + bob, 14, 6.5, WlS);
    const bumps = [[14, 18], [19, 13], [25, 11], [31, 12], [36, 15], [39, 20], [35, 24], [28, 25], [20, 24], [15, 22], [26, 18]];
    for (const [x, y] of bumps) E(g, x, y + bob, 5.2, 4.8, Wl);
    for (const [x, y] of bumps.slice(0, 6)) E(g, x - 1, y - 1.6 + bob, 2.4, 1.6, '#ffffff');
    E(g, 40.5, 16 + bob, 2.4, 2.2, Wl);
    leg(g, 15, 23, 12, 3.2, F, '#151210', a, a); leg(g, 30, 23, 12, 3.2, F, '#151210', b, b);
    const hx = s.eat ? 9 : 10, hy = (s.eat ? 25 : 13) + bob, ch = s.chew ? .6 : 0;
    E(g, hx + 4, hy - 3, 4.6, 3.6, Wl); E(g, hx + 3, hy - 4.5, 2, 1.2, '#ffffff');
    E(g, hx, hy + 1.5, 4.8, 5.2, F); E(g, hx - 3, hy + 4 + ch, 3, 2.4, '#3a3430');
    E(g, hx - 4.6, hy + 3.6 + ch, .7, .5, '#8a7a70');
    eye(g, hx - .5, hy, s.blink || s.eat, 1, '#1a1410');
    E(g, hx + 5, hy + 1, 3, 1.4, F); E(g, hx + 5.4, hy + 1, 1.6, .7, '#d8a0a0');
    if (s.eat) { E(g, hx - 3, 35.5, 3, 1, '#5aa83e'); R(g, hx - 4, 33, 1, 2.5, '#6abf4a'); }
  });

  // ---------------- TAVUK 26×26 ----------------
  AN2.chicken = make(26, 26, (g, s) => {
    const st = s.mv ? Math.sin(s.f * Math.PI / 2) : 0, bob = s.mv && s.f % 2 ? -1 : 0, peck = s.eat ? 5 : 0, Wt = '#fbf8f0', WS = '#e2dccf';
    L(g, 12, 18, 11 + st * 1.6, 23.5, 1.2, '#e8902a'); L(g, 15, 18, 15 - st * 1.6, 23.5, 1.2, '#e8902a'); R(g, 9.5 + st * 1.6, 23, 3, 1, '#e8902a'); R(g, 13.5 - st * 1.6, 23, 3, 1, '#e8902a');
    // kuyruk tüyleri
    Pp(g, [17, 13 + bob, 22, 5 + bob, 24, 7 + bob, 21, 14 + bob], WS); Pp(g, [17, 14 + bob, 23, 9 + bob, 24.5, 11 + bob, 19, 16 + bob], Wt);
    E(g, 14, 14.5 + bob, 7.5, 5.6, Wt); E(g, 14.5, 17 + bob, 6, 2.6, WS);
    // kanat: üst üste tüyler
    E(g, 15.5, 13.8 + bob, 4.4, 2.8, WS); for (let i = 0; i < 3; i++) R(g, 13 + i * 2, 15 + bob, 1.4, .8, '#c8c0b0');
    const hx = 8, hy = (s.eat ? 12 + peck : 8) + bob;
    E(g, hx + 1, hy + 1, 3.8, 4, Wt);
    Pp(g, [hx - 3, hy + .6, hx - 6.5, hy + 1.6, hx - 3, hy + 2.6], '#f2b030'); R(g, hx - 5.5, hy + 1.4, 2.4, .5, '#c8801a');
    E(g, hx - 1.4, hy + 3.8, 1.1, 1.7, '#e0352a');
    E(g, hx - .5, hy - 3.2, 1.2, 1.4, '#e0352a'); E(g, hx + 1.3, hy - 3.6, 1.3, 1.6, '#e0352a'); E(g, hx + 3, hy - 3, 1.1, 1.3, '#e0352a');
    eye(g, hx, hy, s.blink, .8);
    if (s.eat && s.chew) { R(g, hx - 7, 23, 1, 1, '#d8b060'); R(g, hx - 5, 24, 1, 1, '#d8b060'); }
  });

  // ---------------- ÖRDEK 26×24 ----------------
  AN2.duck = make(26, 24, (g, s) => {
    const st = s.mv ? Math.sin(s.f * Math.PI / 2) : 0, bob = s.mv && s.f % 2 ? -1 : 0, Wt = '#fdfbf6', WS = '#e4e0d6';
    L(g, 12, 17, 11 + st * 1.6, 21.5, 1.3, '#f08a20'); L(g, 15, 17, 15 - st * 1.6, 21.5, 1.3, '#f08a20'); Pp(g, [8.5 + st * 1.6, 22.5, 13 + st * 1.6, 22.5, 12 + st * 1.6, 21], '#f08a20'); Pp(g, [12.5 - st * 1.6, 22.5, 17 - st * 1.6, 22.5, 16 - st * 1.6, 21], '#f08a20');
    E(g, 15, 14 + bob, 8.2, 4.8, Wt); E(g, 15.5, 16.4 + bob, 6.8, 2.2, WS);
    Pp(g, [21, 12 + bob, 24.5, 9 + bob, 24, 13 + bob], Wt); R(g, 22.5, 9.5 + bob, 1.6, 1, '#ffffff');
    E(g, 16.5, 13 + bob, 4.8, 2.6, WS); R(g, 13.5, 14 + bob, 6, .8, '#9ab0c0');
    const hx = 8, hy = (s.eat ? 14 : 6) + bob;
    L(g, 11, 12 + bob, hx + 1, hy + 2, 3.4, Wt);
    E(g, hx, hy, 3.6, 3.4, Wt);
    Pp(g, [hx - 2.5, hy + .2, hx - 7.5, hy + .8, hx - 7.5, hy + 2.2, hx - 2.5, hy + 2.4], '#f4a028'); R(g, hx - 7.2, hy + 1.3, 4.6, .5, '#c87a18'); R(g, hx - 6, hy + .7, .7, .5, '#a06010');
    eye(g, hx - .2, hy - .6, s.blink || s.eat, .8);
  });

  // ---------------- TAVŞAN 24×24 ----------------
  AN2.rabbit = make(24, 24, (g, s) => {
    const hop = s.mv ? [0, -2.4, -1.2, 0][s.f] : 0, G = '#b8aaa0', GS = '#988a80', GL = '#d4c8c0';
    R(g, 13, 20 + hop * .3, 4, 2, GS); E(g, 16, 20.5 + hop * .2, 3.4, 1.6, G);
    E(g, 13.5, 16 + hop, 6.4, 5.2, G); E(g, 14, 18.6 + hop, 5, 2.2, GS); E(g, 13, 14.5 + hop, 3.6, 2, GL);
    E(g, 19.8, 15 + hop, 2.2, 2.2, '#ffffff');
    R(g, 8.5, 19.5 + hop * .3, 2.4, 2, G); R(g, 8, 21 + hop * .3, 3.2, 1, GS);
    const hx = 7, hy = (s.eat ? 15 : 11) + hop;
    // kulaklar
    const tilt = s.blink ? .8 : 0;
    Pp(g, [hx + 1, hy - 2, hx + 2.5 + tilt, hy - 10, hx + 4.4 + tilt, hy - 9.5, hx + 3.6, hy - 1.5], G); Pp(g, [hx + 2, hy - 3, hx + 3 + tilt, hy - 8.6, hx + 3.8 + tilt, hy - 8.3, hx + 3.2, hy - 2.6], '#f0b0b8');
    Pp(g, [hx + 3, hy - 2, hx + 6 + tilt, hy - 9, hx + 7.6 + tilt, hy - 8, hx + 4.6, hy - 1], GS);
    E(g, hx + 1, hy + 1, 4, 3.6, G); E(g, hx - 1.6, hy + 2.4, 2, 1.6, GL);
    R(g, hx - 3.2, hy + 1.6, 1, .8, '#e88a9a');
    eye(g, hx + .4, hy, s.blink, 1, '#2a1410');
    if (s.eat) { E(g, hx - 3, 22.5, 2.4, .9, '#5aa83e'); if (s.chew) R(g, hx - 3.4, hy + 3, 1, .6, '#6abf4a'); }
  });

  // ---------------- KEDİ 30×24 ----------------
  AN2.cat = make(30, 24, (g, s) => {
    const [a, b] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -.6 : 0, O = '#f0a050', OS = '#d07a30', OD = '#b05a1a';
    leg(g, 11, 16, 7, 2.2, OS, '#f6e6d0', b, -b, 1.3); leg(g, 21, 16, 7, 2.2, OS, '#f6e6d0', a, -a, 1.3);
    const tw = Math.sin((s.f + (s.blink ? 2 : 0)) * 1.2) * 2;
    g.lineCap = 'round'; g.strokeStyle = O; g.lineWidth = 2.4; g.beginPath(); g.moveTo(24, 13 + bob); g.quadraticCurveTo(29, 10, 27 + tw, 3); g.stroke(); g.strokeStyle = OD; g.lineWidth = .8; g.beginPath(); g.moveTo(27.6 + tw * .5, 7); g.lineTo(28.6 + tw * .6, 6.4); g.stroke(); g.lineCap = 'butt'; E(g, 27 + tw, 3, 1.3, 1.3, '#f6e6d0');
    E(g, 16.5, 13.5 + bob, 8.6, 4.4, O); E(g, 16.5, 15.6 + bob, 7, 2, '#f6e6d0');
    for (const x of [13, 16.5, 20]) Pp(g, [x, 9.4 + bob, x + 1.6, 9.4 + bob, x + .6, 13 + bob], OD);
    leg(g, 9, 16, 7, 2.4, O, '#f6e6d0', a, a, 1.3); leg(g, 19, 16, 7, 2.4, O, '#f6e6d0', b, b, 1.3);
    const hx = 7, hy = 9.5 + bob;
    Pp(g, [hx - 3.5, hy - 2, hx - 3, hy - 7, hx - .5, hy - 3.4], O); Pp(g, [hx - 2.9, hy - 2.6, hx - 2.6, hy - 5.6, hx - 1.3, hy - 3.6], '#f2a8a8');
    Pp(g, [hx + 1, hy - 3.4, hx + 3.6, hy - 7, hx + 4, hy - 2], O); Pp(g, [hx + 1.8, hy - 3.4, hx + 3.4, hy - 5.6, hx + 3.6, hy - 2.6], '#f2a8a8');
    E(g, hx, hy, 4.8, 4.2, O); E(g, hx - 1.4, hy + 2.2, 2.8, 1.8, '#f6e6d0');
    R(g, hx - .6, hy - 3.6, 1, 2, OD); R(g, hx + 1.4, hy - 3.2, .8, 1.6, OD);
    if (s.blink) { R(g, hx - 3, hy, 1.8, .7, '#3a2010'); R(g, hx + .2, hy, 1.8, .7, '#3a2010'); }
    else { E(g, hx - 2, hy, 1.1, 1.3, '#7ac040'); R(g, hx - 2.2, hy - 1, .5, 2, '#1a1208'); E(g, hx + 1.2, hy, 1.1, 1.3, '#7ac040'); R(g, hx + 1, hy - 1, .5, 2, '#1a1208'); }
    Pp(g, [hx - 2.2, hy + 1.5, hx - 1, hy + 1.5, hx - 1.6, hy + 2.3], '#e88a9a');
    g.strokeStyle = '#ffffffcc'; g.lineWidth = .4; for (const dy of [-.3, .8]) { g.beginPath(); g.moveTo(hx - 3, hy + 2 + dy); g.lineTo(hx - 7, hy + 1.4 + dy * 1.6); g.stroke(); }
  });

  // ---------------- KÖPEK 34×28 ----------------
  AN2.dog = make(34, 28, (g, s) => {
    const [a, b] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -1 : 0, Bn = '#b07a44', BS = '#8a5a2a', Wh = '#f6ecdc';
    leg(g, 13, 17, 9, 2.8, BS, '#5a3a1a', b, -b, 1.6); leg(g, 25, 17, 9, 2.8, BS, '#5a3a1a', a, -a, 1.6);
    const wag = Math.sin((s.f * 2 + (s.blink ? 1 : 0)) * 1.4) * 3;
    g.lineCap = 'round'; g.strokeStyle = Bn; g.lineWidth = 2.6; g.beginPath(); g.moveTo(28, 12 + bob); g.quadraticCurveTo(31, 9, 31 + wag * .4, 4 + Math.abs(wag) * .3); g.stroke(); g.lineCap = 'butt'; E(g, 31 + wag * .4, 4 + Math.abs(wag) * .3, 1.3, 1.3, Wh);
    E(g, 19.5, 13.5 + bob, 10, 5.4, Bn); E(g, 19, 16.4 + bob, 7.6, 2.4, '#c8925a'); E(g, 22, 11 + bob, 4.6, 2.6, BS);
    leg(g, 11, 17, 9, 3, Bn, '#5a3a1a', a, a, 1.6); leg(g, 23, 17, 9, 3, Bn, '#5a3a1a', b, b, 1.6);
    const hx = 8, hy = (s.eat ? 13 : 8) + bob;
    E(g, hx + 2, hy + 4, 4, 3.4, Wh);
    L(g, hx + 4, hy + 3.5, hx + 6, hy + 5.5, 1.8, '#c0392b'); E(g, hx + 4.6, hy + 6.6, 1.1, 1.2, '#f2c230');
    E(g, hx, hy, 5.2, 4.6, Bn); E(g, hx - 3.6, hy + 2, 3.4, 2.4, Wh); E(g, hx - 6.2, hy + 1, 1.3, 1.1, '#1e1410'); R(g, hx - 6.6, hy + .4, .6, .4, '#ffffff');
    R(g, hx - 4.6, hy + 3.6, 2.6, .6, '#5a2a1a'); if (s.chew || (s.mv && s.f % 2)) R(g, hx - 4, hy + 4.2, 1.6, 1.4, '#e86a7a');
    Pp(g, [hx + 1.5, hy - 3.6, hx + 5, hy - 3, hx + 5.4, hy + 3.4, hx + 3.2, hy + 4.4, hx + 2, hy - 1], BS);
    eye(g, hx - 1, hy - 1, s.blink, 1.1);
    E(g, hx - 1, hy - 3.4, 1.6, .8, BS);
  });
};
