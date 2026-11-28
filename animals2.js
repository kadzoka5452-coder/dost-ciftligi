'use strict';
/* =========================================================
   Çiftlik hayvanları ve evcil hayvanlar — yeniden çizim.
   Karakterler gibi 2 kat çözünürlükte çizilir, oyunda yarı
   boyutta gösterilir. Her hayvanın 4 karelik yürüyüşü,
   göz kırpan duruşu ve yere eğilip otlama/gagalama hali var.
   ========================================================= */
const AN2 = {};
const ANIMAL_NAMES = {
  chicken: ['Pamuk', 'Gıdık', 'Tüylü', 'Sarıkız', 'Bıcır', 'Fındık', 'Yumoş', 'Cikcik'],
  duck: ['Vakvak', 'Paytak', 'Badi', 'Limon', 'Dalgıç', 'Köpük'],
  rabbit: ['Havuç', 'Zıpzıp', 'Pofuduk', 'Kulak', 'Bulut', 'Minnoş'],
  cow: ['Sarıkız', 'Benekli', 'Papatya', 'Karakız', 'Menekşe', 'Süt Kızı'],
  goat: ['Çapkın', 'Keçi Ali', 'Boncuk', 'Zeytin', 'Sakallı', 'Fıstık'],
  sheep: ['Kuzucuk', 'Yün Topu', 'Pamuk', 'Bulut', 'Melek', 'Kıvırcık'],
  cat: ['Tekir', 'Minnoş', 'Pamuk', 'Duman', 'Boncuk', 'Mırmır'],
  dog: ['Karabaş', 'Çomar', 'Paşa', 'Zeytin', 'Kömür', 'Fındık'],
};
function buildAnimals2() {
  const R = (g, x, y, w, h, c) => sR(g, x, y, w, h, c), E = (g, x, y, rx, ry, c) => sE(g, x, y, rx, ry, c), L = (g, a, b, c, d, w, col) => sL(g, a, b, c, d, w, col), Pp = (g, p, c) => sP(g, p, c);
  // bacak: üstten aşağı eğik çizgi + ayak; ph: -1..1 adım fazı
  const leg = (g, x, top, len, w, col, foot, ph, lift) => { const dx = ph * 2.2, up = Math.max(0, lift) * 2; L(g, x, top, x + dx, top + len - up, w, col); R(g, x + dx - w / 2 - .3, top + len - up - 1, w + .8, 2, foot); };
  const four = (f, moving) => moving ? [Math.sin(f * Math.PI / 2), Math.sin(f * Math.PI / 2 + Math.PI)] : [0, 0];
  const make = (w, h, draw) => {
    const walk = [0, 1, 2, 3].map(f => mk(w, h, g => draw(g, { f, mv: 1 }))), idle = [0, 1].map(b => mk(w, h, g => draw(g, { f: 0, mv: 0, blink: b }))), eat = [0, 1].map(c => mk(w, h, g => draw(g, { f: 0, mv: 0, eat: 1, chew: c })));
    const set = { w, h, walk, idle, eat }; set.R = { walk: walk.map(mirror), idle: idle.map(mirror), eat: eat.map(mirror) }; return set;
  };
  const eye = (g, x, y, blink, col = '#1a1410') => { if (blink) R(g, x - 1, y, 2.4, .9, col); else { R(g, x - .9, y - .9, 2.2, 2.4, col); R(g, x - .5, y - .7, .9, .9, '#ffffff'); } };

  // ---------------- İNEK ----------------
  AN2.cow = make(56, 44, (g, s) => {
    const [a, b] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -1 : 0;
    // uzak bacaklar (gölgeli)
    leg(g, 22, 28, 13, 4, '#d6d0c4', '#3b2a1e', b, -b); leg(g, 41, 28, 13, 4, '#d6d0c4', '#3b2a1e', a, -a);
    // kuyruk
    const tw = Math.sin((s.f + (s.eat ? 2 : 0)) * 1.4) * 2; L(g, 47, 17 + bob, 50 + tw, 30, 1.6, '#e8e2d6'); E(g, 50 + tw, 31, 1.8, 2.4, '#2b2b2b');
    // gövde
    E(g, 32, 22 + bob, 17, 10, '#f7f5f0'); E(g, 32, 27 + bob, 14, 5, '#e6e1d6'); E(g, 30, 16 + bob, 11, 3, '#ffffff');
    E(g, 26, 18 + bob, 5, 4, '#2b2b2b'); E(g, 39, 24 + bob, 6, 4.2, '#2b2b2b'); E(g, 35, 14.5 + bob, 3, 2.2, '#2b2b2b'); E(g, 44, 18 + bob, 2.4, 2, '#2b2b2b');
    E(g, 37, 31.5 + bob, 4, 2.4, '#f2b0b8'); R(g, 35, 33 + bob, 1, 1.5, '#d88a96'); R(g, 38.5, 33 + bob, 1, 1.5, '#d88a96');
    // yakın bacaklar
    leg(g, 19, 28, 13, 4, '#f2eee6', '#3b2a1e', a, a); leg(g, 38, 28, 13, 4, '#f2eee6', '#3b2a1e', b, b);
    // kafa
    const hx = s.eat ? 10 : 11, hy = (s.eat ? 27 : 14) + bob, ch = s.chew ? .6 : 0;
    Pp(g, [17, 14 + bob, 20, 24 + bob, hx + 4, hy + 6, hx + 2, hy - 3], '#f7f5f0');
    E(g, hx, hy + 1, 7, 6.5, '#f7f5f0'); E(g, hx + 2, hy - 1, 3.2, 3, '#2b2b2b');
    E(g, hx - 4, hy + 6 + ch, 5, 3.6, '#f2b8b8'); E(g, hx - 4, hy + 5 + ch, 4, 1.4, '#f8cfd4'); R(g, hx - 7, hy + 5.5 + ch, 1.2, 1.2, '#8a4a52'); R(g, hx - 3.5, hy + 5.5 + ch, 1.2, 1.2, '#8a4a52');
    eye(g, hx - 1, hy - 1, s.blink || s.eat);
    E(g, hx + 6, hy - 4, 3.4, 1.6, '#f7f5f0'); E(g, hx + 6, hy - 4, 2, .8, '#f2b8b8');
    L(g, hx + 1, hy - 5, hx + 2.5, hy - 8.5, 1.6, '#efe2c4'); L(g, hx + 4, hy - 5, hx + 5.5, hy - 8.5, 1.6, '#efe2c4');
    if (s.eat) { E(g, hx - 6, 41, 3, 1, '#5aa83e'); R(g, hx - 7, 38.5, 1, 2.5, '#6abf4a'); }
  });

  // ---------------- KEÇİ ----------------
  AN2.goat = make(44, 38, (g, s) => {
    const [a, b] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -1 : 0;
    leg(g, 17, 24, 12, 3, '#cfc6b4', '#3b2a1e', b, -b); leg(g, 32, 24, 12, 3, '#cfc6b4', '#3b2a1e', a, -a);
    Pp(g, [37, 13 + bob, 41, 9 + bob, 40, 14 + bob], '#ece6d8');
    E(g, 25, 19 + bob, 13, 7.5, '#ece6d8'); E(g, 25, 23 + bob, 10, 3.5, '#d8d0c0'); E(g, 24, 14.5 + bob, 9, 2.4, '#faf6ee'); E(g, 30, 18 + bob, 4, 3, '#a8784a');
    leg(g, 14, 24, 12, 3, '#e6dfd0', '#3b2a1e', a, a); leg(g, 29, 24, 12, 3, '#e6dfd0', '#3b2a1e', b, b);
    const hx = s.eat ? 8 : 9, hy = (s.eat ? 24 : 10) + bob, ch = s.chew ? .5 : 0;
    Pp(g, [15, 12 + bob, 17, 21 + bob, hx + 3, hy + 5, hx + 2, hy - 2], '#ece6d8');
    E(g, hx, hy + 1, 5, 5, '#ece6d8'); E(g, hx - 3.5, hy + 4 + ch, 3, 2.4, '#e2d8c6'); R(g, hx - 6, hy + 3.5 + ch, 1, 1, '#5a4a3a');
    Pp(g, [hx - 3, hy + 6 + ch, hx - 1, hy + 6 + ch, hx - 2, hy + 10 + ch], '#cfc6b4');
    eye(g, hx - 1, hy, s.blink || s.eat, '#3a2a10');
    E(g, hx + 5, hy - 1, 3, 1.2, '#ece6d8');
    L(g, hx + 1, hy - 3, hx + 5, hy - 7, 1.6, '#9a8a70'); L(g, hx + 5, hy - 7, hx + 7.5, hy - 5, 1.4, '#9a8a70');
    if (s.eat) { R(g, hx - 6, 34, 1, 3, '#6abf4a'); R(g, hx - 4, 35, 1, 2, '#5aa83e'); }
  });

  // ---------------- KOYUN ----------------
  AN2.sheep = make(46, 38, (g, s) => {
    const [a, b] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -1 : 0;
    leg(g, 17, 25, 11, 3, '#2e2626', '#1a1414', b, -b); leg(g, 33, 25, 11, 3, '#2e2626', '#1a1414', a, -a);
    const puff = [[16, 19, 6], [22, 14, 6.5], [29, 13, 6.5], [35, 17, 6], [36, 23, 5.5], [28, 24, 6.5], [19, 24, 6], [25, 19, 7.5]];
    for (const [x, y, r] of puff) E(g, x, y + bob, r, r * .92, '#ddd6c8');
    for (const [x, y, r] of puff) E(g, x - .6, y - .8 + bob, r - 1, (r - 1) * .9, '#f4f1ea');
    for (const [x, y] of [[21, 12], [28, 11], [34, 15], [17, 17]]) E(g, x, y + bob, 2, 1.4, '#ffffff');
    leg(g, 14, 25, 11, 3, '#3a3030', '#1a1414', a, a); leg(g, 30, 25, 11, 3, '#3a3030', '#1a1414', b, b);
    const hx = s.eat ? 8 : 9, hy = (s.eat ? 25 : 15) + bob, ch = s.chew ? .5 : 0;
    E(g, hx, hy, 4.8, 5.6, '#3a3030'); E(g, hx - 1.5, hy + 3 + ch, 3, 2.2, '#4a4040'); E(g, hx + 1, hy - 5, 4, 2.6, '#f4f1ea');
    E(g, hx + 4.5, hy - 1, 3, 1.3, '#3a3030'); E(g, hx + 4.5, hy - 1, 1.6, .6, '#c88a8a');
    if (!(s.blink || s.eat)) { R(g, hx - 2.5, hy - 1, 2, 2, '#ffffff'); R(g, hx - 2, hy - .5, 1, 1, '#1a1410'); } else R(g, hx - 2.8, hy, 2.4, .8, '#ffffff');
    if (s.eat) { R(g, hx - 5, 34, 1, 3, '#6abf4a'); R(g, hx - 3, 35, 1, 2, '#5aa83e'); }
  });

  // ---------------- KÖPEK ----------------
  AN2.dog = make(34, 28, (g, s) => {
    const [a, b] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -1 : 0, wag = Math.sin(s.f * 1.6 + (s.blink ? 1 : 0)) * 3;
    leg(g, 12, 18, 8, 3, '#8a5a2e', '#5a3a1a', b, -b); leg(g, 25, 18, 8, 3, '#8a5a2e', '#5a3a1a', a, -a);
    L(g, 28, 13 + bob, 32, 5 + wag + bob, 2.4, '#a8703c'); E(g, 32, 5 + wag + bob, 1.5, 1.5, '#f2e6d0');
    E(g, 19, 14 + bob, 10, 5.5, '#a8703c'); E(g, 19, 17 + bob, 7, 2.6, '#c48a52'); E(g, 13, 15.5 + bob, 3.6, 3.6, '#f2e6d0'); E(g, 20, 10.5 + bob, 6, 1.6, '#c08850');
    leg(g, 10, 18, 8, 3, '#a8703c', '#5a3a1a', a, a); leg(g, 23, 18, 8, 3, '#a8703c', '#5a3a1a', b, b);
    const hx = s.eat ? 7 : 8, hy = (s.eat ? 18 : 9) + bob;
    E(g, hx, hy, 5.6, 5, '#a8703c'); E(g, hx - 4, hy + 2, 3.8, 2.6, '#f2e6d0'); E(g, hx - 7, hy + 1.3, 1.4, 1.2, '#1a1410');
    if (!s.eat && s.blink) { R(g, hx - 4, hy + 4, 2, 2, '#e85a6a'); }
    eye(g, hx - 1, hy - 1, s.eat);
    Pp(g, [hx + 2, hy - 4, hx + 6, hy - 3, hx + 5, hy + 4, hx + 2, hy + 2], '#6e4220');
    if (s.eat) { E(g, hx - 6, 26, 2.6, 1, '#d8d8d8'); }
  });

  // ---------------- KEDİ ----------------
  AN2.cat = make(30, 24, (g, s) => {
    const [a, b] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -1 : 0, sw = Math.sin(s.f * 1.2 + (s.blink ? 1.5 : 0)) * 2.5;
    leg(g, 11, 15, 6, 2.6, '#c06a22', '#a85a1a', b, -b); leg(g, 22, 15, 6, 2.6, '#c06a22', '#a85a1a', a, -a);
    g.strokeStyle = '#e08a3a'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(24, 12 + bob); g.quadraticCurveTo(29 + sw * .3, 10, 27 + sw, 2 + bob); g.stroke(); g.lineCap = 'butt';
    E(g, 17, 12.5 + bob, 8.5, 4.6, '#e08a3a'); E(g, 17, 15 + bob, 6, 2, '#f2c28a'); for (const x of [14, 17, 20]) R(g, x, 8 + bob, 1.2, 3.5, '#b8621e');
    leg(g, 9, 15, 6, 2.6, '#e08a3a', '#c06a22', a, a); leg(g, 20, 15, 6, 2.6, '#e08a3a', '#c06a22', b, b);
    const hx = s.eat ? 6 : 7, hy = (s.eat ? 15 : 8) + bob;
    Pp(g, [hx - 4, hy - 1, hx - 3.5, hy - 7, hx - .5, hy - 3], '#e08a3a'); Pp(g, [hx + 1, hy - 3, hx + 3, hy - 7, hx + 4.5, hy - 1], '#e08a3a'); R(g, hx - 3, hy - 4.5, 1, 2, '#f2a0a8'); R(g, hx + 2.5, hy - 4.5, 1, 2, '#f2a0a8');
    E(g, hx, hy, 5, 4.4, '#e08a3a'); E(g, hx - 1, hy + 2.2, 2.6, 1.6, '#f2e0c8'); R(g, hx - 2, hy + 1.5, 1.2, 1, '#e88a9a');
    for (const ex of [hx - 3, hx + 1.6]) { if (s.blink || s.eat) R(g, ex - .8, hy - .5, 2, .8, '#2a1a10'); else { R(g, ex - .8, hy - 1.2, 2, 2.2, '#3faa3f'); R(g, ex - .2, hy - 1.2, .7, 2.2, '#1a1410'); } }
    R(g, hx - 1, hy - 3.5, 1, 2, '#b8621e');
    if (s.eat) E(g, hx - 4, 21, 3, 1, '#d8e8f8');
  });

  // ---------------- TAVUK ----------------
  AN2.chicken = make(26, 26, (g, s) => {
    const [a] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -1 : 0, hb = s.mv ? (s.f % 2 ? -1.2 : 0) : 0;
    const lx1 = 12 + a * 1.6, lx2 = 16 - a * 1.6;
    L(g, 12, 19, lx1, 24, 1.4, '#e8941a'); L(g, 16, 19, lx2, 24, 1.4, '#e8941a'); L(g, lx1 - 2, 24.3, lx1 + 1, 24.3, 1.2, '#e8941a'); L(g, lx2 - 2, 24.3, lx2 + 1, 24.3, 1.2, '#e8941a');
    Pp(g, [19, 9 + bob, 24, 6 + bob, 23.5, 11 + bob, 25, 13 + bob, 20, 16 + bob], '#ececec'); Pp(g, [21, 9 + bob, 24, 6 + bob, 22.5, 11 + bob], '#ffffff');
    E(g, 14.5, 15 + bob, 8, 6.2, '#fafafa'); E(g, 14.5, 18 + bob, 6, 2.6, '#e3e3e3'); E(g, 16, 14.5 + bob, 4.6, 3, '#e8e8e8'); L(g, 13, 14 + bob, 19, 15.5 + bob, .8, '#d0d0d0');
    const hx = s.eat ? 6.5 : 7.5, hy = (s.eat ? 18.5 : 8) + bob + hb, pk = s.chew ? 1 : 0;
    if (!s.eat) Pp(g, [9, 11 + bob, 12, 12 + bob, hx + 2, hy + 3, hx, hy + 2], '#fafafa');
    E(g, hx, hy, 3.8, 3.8, '#fafafa');
    E(g, hx - .5, hy - 3.8, 1.3, 1.3, '#e03a2e'); E(g, hx + 1.4, hy - 3.6, 1.3, 1.3, '#e03a2e'); E(g, hx - 2.2, hy - 3.2, 1.1, 1.1, '#e03a2e');
    Pp(g, [hx - 3.5, hy - .5 + pk, hx - 6.5, hy + .6 + pk, hx - 3.5, hy + 1.8 + pk], '#f2a31a');
    E(g, hx - 3, hy + 3 + pk, 1, 1.5, '#e03a2e');
    eye(g, hx - 1, hy - .8, s.blink);
    if (s.eat && s.chew) { R(g, hx - 7, 24, 1, 1, '#d8b060'); R(g, hx - 5, 25, 1, 1, '#d8b060'); }
  });

  // ---------------- ÖRDEK ----------------
  AN2.duck = make(26, 24, (g, s) => {
    const [a] = four(s.f, s.mv), bob = s.mv && s.f % 2 ? -1 : 0, tilt = s.mv ? (s.f < 2 ? .5 : -.5) : 0;
    L(g, 12, 18, 12 + a * 1.4, 22, 1.6, '#f08a1a'); L(g, 16, 18, 16 - a * 1.4, 22, 1.6, '#f08a1a'); E(g, 11 + a * 1.4, 22.5, 2, .9, '#f08a1a'); E(g, 15 - a * 1.4, 22.5, 2, .9, '#f08a1a');
    Pp(g, [20, 12 + bob, 25, 10 + bob, 22, 16 + bob], '#ececec');
    E(g, 15, 15 + bob + tilt, 9, 5.6, '#fafafa'); E(g, 15, 18 + bob, 7, 2.2, '#e2e2e2'); E(g, 17, 14 + bob, 5, 2.6, '#e8e8e8');
    const hx = s.eat ? 6 : 6.5, hy = (s.eat ? 17 : 7.5) + bob, pk = s.chew ? .8 : 0;
    if (!s.eat) Pp(g, [8, 12 + bob, 11, 13 + bob, hx + 2.5, hy + 2, hx, hy + 2], '#fafafa');
    E(g, hx, hy, 3.6, 3.4, '#fafafa');
    E(g, hx - 4.4, hy + 1 + pk, 2.8, 1.3, '#f2a31a'); R(g, hx - 6.5, hy + 1.2 + pk, 4, .5, '#c87a10');
    eye(g, hx - .5, hy - .8, s.blink);
    if (s.eat) { E(g, hx - 5, 22, 3, .8, '#7fc0e8'); }
  });

  // ---------------- TAVŞAN ----------------
  AN2.rabbit = make(24, 24, (g, s) => {
    const hop = s.mv ? [0, -2.5, -3, -1][s.f] : 0, st = s.mv ? [0, 1, 1, 0][s.f] : 0;
    E(g, 19.5, 15 + hop, 2.4, 2.4, '#ffffff');
    E(g, 14, 16 + hop, 7, 5.4, '#b8aca0'); E(g, 14, 19 + hop, 5, 2, '#a89c90'); E(g, 13, 13.5 + hop, 4, 1.8, '#cfc4b8');
    R(g, 14 + st * 2, 20 + hop, 4.5, 2 + (st ? 1 : 0), '#a89c90'); R(g, 8 - st, 20 + hop, 2.4, 2.5, '#a89c90');
    const hx = s.eat ? 6.5 : 7, hy = (s.eat ? 16 : 12) + hop, ch = s.chew ? .5 : 0;
    E(g, hx + 1, hy - 7, 1.6, 4.6, '#b8aca0'); E(g, hx + 1, hy - 7, .7, 3.4, '#f2b8b8'); E(g, hx + 3.5, hy - 6.5, 1.5, 4.4, '#a89c90');
    E(g, hx, hy, 4.4, 3.8, '#b8aca0'); E(g, hx - 3, hy + 1.5 + ch, 1.8, 1.4, '#d8cec4'); R(g, hx - 4.6, hy + .8 + ch, 1, .9, '#e88a9a');
    eye(g, hx - .5, hy - .8, s.blink);
    if (s.eat) { R(g, hx - 5, 21, 1, 2.5, '#6abf4a'); }
  });

  // eski 1x kümeler (başlık ekranı, simgeler) yeni çizimden küçültülerek
  const half = c => { const o = cnv(Math.ceil(c.width / 2), Math.ceil(c.height / 2)), x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return o; };
  for (const [k, set] of Object.entries(AN2)) {
    SPR[k] = [half(set.walk[0]), half(set.walk[2])]; SPR[k + 'R'] = SPR[k].map(mirror);
    ICON[k] = mk(16, 16, g => { const s = set.idle[0], sc = Math.min(15 / s.width, 15 / s.height); g.imageSmoothingEnabled = false; g.drawImage(s, Math.round(8 - s.width * sc / 2), Math.round(16 - s.height * sc), Math.round(s.width * sc), Math.round(s.height * sc)); }, null);
  }
}
// oyunda çizim: hareket ediyorsa yürüyüş, duruyorsa ara ara otlama ve göz kırpma
const STRIDE = { cow: .62, goat: .55, sheep: .52, dog: .6, cat: .5, chicken: .42, duck: .42, rabbit: .55 };
function drawAnimal2(g, a, X, Y, now) {
  const set = AN2[a.k]; if (!set) return false;
  const ax = a.rx ?? a.x, ay = a.ry ?? a.y, step = a._lx !== undefined ? Math.hypot(ax - a._lx, ay - a._ly) : 0; a._lx = ax; a._ly = ay;
  // hareket: sunucunun bildirdiği yürüyüş + gerçek yer değiştirme (titremesin diye kısa tutma süresi)
  if ((a.mv ?? 1) && step > .0008) a._mvT = now;
  const moving = a._mvT && now - a._mvT < 180, S = a.dir === 2 ? set.R : set;
  if (moving) { a._stT = 0; a._wk = ((a._wk || 0) + step) % 100; } else if (!a._stT) a._stT = now;
  let fr;
  // adımlar gidilen yola göre: ayaklar kaymaz
  if (moving) fr = S.walk[Math.floor((a._wk || 0) / (STRIDE[a.k] || .3) * 4) % 4];
  else {
    const still = now - (a._stT || now), cyc = (still - 1500 + a.id * 1300) % 9000;
    if (still > 1500 && cyc >= 0 && cyc < 3200 && a.k !== 'dog' && a.k !== 'cat') fr = S.eat[Math.floor(now / 280) % 2];
    else fr = S.idle[(now + a.id * 700) % 3400 < 150 ? 1 : 0];
  }
  const w = set.w / 2, h = set.h / 2;
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X, Y + 3, w * .36, 1.8, 0, 0, 7); g.fill();
  g.drawImage(fr, Math.round(X - w / 2), Math.round(Y - h + 4), w, h);
  return h;
}

const animalName = a => a.name || (ANIMAL_NAMES[a.k] || ['Dostum'])[a.id % (ANIMAL_NAMES[a.k] || ['Dostum']).length];
// hayvan alırken isim koyma penceresi
function askAnimalName(kind, done) {
  let M = $('nameModal');
  if (!M) { M = document.createElement('div'); M.id = 'nameModal'; M.className = 'modal dyn hidden'; M.innerHTML = '<div class="card"><h2 id="nmTitle"></h2><div id="nmPic" style="text-align:center"></div><p class="hint">Yeni dostuna bir isim ver:</p><div style="display:flex;gap:8px"><input id="nmIn" maxlength="14" style="flex:1;min-width:0;font-size:18px;padding:8px;border:3px solid #5b2f12;border-radius:4px;background:#fff8e6;font-family:inherit;color:#3b1d08"><button id="nmDice" title="Rastgele isim" style="width:52px;font-size:22px;border:3px solid #5b2f12;border-radius:4px;background:#f3cf95">🎲</button></div><button id="nmOk" class="big">✅ Tamam</button><button id="nmNo" style="display:block;margin:8px auto 0;background:none;border:0;color:#7a4a24;font-size:14px;text-decoration:underline">Vazgeç</button></div>'; document.body.appendChild(M); }
  const list = ANIMAL_NAMES[kind] || ['Dostum'], rnd = () => list[Math.floor(Math.random() * list.length)];
  $('nmTitle').textContent = `${IT[kind].e} Yeni ${IT[kind].n}!`; $('nmPic').innerHTML = `<img src="${ICON_URL[kind]}" style="width:64px;height:64px;image-rendering:pixelated">`;
  const inp = $('nmIn'); inp.value = rnd(); $('nmDice').onclick = () => { inp.value = rnd(); };
  const ok = () => { const v = inp.value.trim().slice(0, 14) || rnd(); M.classList.add('hidden'); done(v); };
  $('nmOk').onclick = ok; inp.onkeydown = e => { if (e.key === 'Enter') ok(); }; $('nmNo').onclick = () => M.classList.add('hidden');
  M.classList.remove('hidden'); setTimeout(() => { inp.focus(); inp.select(); }, 50);
}
