'use strict';
/* =========================================================
   İfadeler 5: yeni duygular (Duygular sekmesi)
   Utangaç, gururlu, düşünceli, uykulu, sıkılmış, heyecanlı,
   gergin, kafası karışık, havalı, minnettar, acıkmış, kararlı,
   kıskanç, rahatlamış. Her biri kendi duruşu, yüzü ve küçük
   piksel efektiyle oynar.
   ========================================================= */
Object.assign(EMOTES, {
  shy: { e: '☺️', n: 'Utangaç', dur: 3200 }, proud: { e: '😤', n: 'Gururlu', dur: 3000 },
  think: { e: '🤔', n: 'Düşünceli', dur: 4000 }, sleepy: { e: '😴', n: 'Uykulu', dur: 5000 },
  bored: { e: '😑', n: 'Sıkılmış', dur: 4000 }, excited: { e: '🤩', n: 'Heyecanlı', dur: 3000 },
  nervous: { e: '😰', n: 'Gergin', dur: 3200 }, confused: { e: '😵‍💫', n: 'Kafası karışık', dur: 3200 },
  cool: { e: '😎', n: 'Havalı', dur: 3200 }, grateful: { e: '🙏', n: 'Minnettar', dur: 3000 },
  hungry: { e: '🤤', n: 'Acıkmış', dur: 3200 }, determined: { e: '🔥', n: 'Kararlı', dur: 3000 },
  jealous: { e: '😒', n: 'Kıskanç', dur: 3200 }, relieved: { e: '😮‍💨', n: 'Rahatlamış', dur: 3000 },
});
const MOOD5 = ['shy', 'proud', 'think', 'sleepy', 'bored', 'excited', 'nervous', 'confused', 'cool', 'grateful', 'hungry', 'determined', 'jealous', 'relieved'];
EMO_CAT.mood.push(...MOOD5);
Object.assign(EMO_FACE, {
  shy: ['happy', 'smile'], proud: ['happy', 'smirk'], think: ['normal', 'pout'], sleepy: ['sleepy', 'o'], bored: ['tired', 'flat'],
  excited: ['round', 'teeth'], nervous: ['round', 'flat'], confused: ['dot', 'o'], cool: ['normal', 'smirk'], grateful: ['happy', 'smile'],
  hungry: ['tired', 'tongue'], determined: ['sharp', 'flat'], jealous: ['sharp', 'pout'], relieved: ['happy', 'o'],
});
const M5_BLUSH = new Set(['shy', 'grateful']);
const M5_SET = new Set(MOOD5);
const m5px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
// kenarlı küçük piksel desen çizer (X = dolu)
function m5pat(g, rows, x, y, col, edge) {
  const w = rows[0].length, h = rows.length, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
  if (edge) { g.fillStyle = edge; for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) if (rows[r][c] === 'X') g.fillRect(x0 + c - 1, y0 + r - 1, 3, 3); }
  g.fillStyle = col; for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) if (rows[r][c] === 'X') g.fillRect(x0 + c, y0 + r, 1, 1);
}
const M5_STAR = ['..X..', '.XXX.', 'XXXXX', '.XXX.', '..X..'];
const M5_DROP = ['.X.', 'XXX', 'XXX', '.X.'];
const M5_Q = ['XXX', '..X', '.XX', '...', '.X.'];
const M5_FLAME = ['..X..', '.XX..', '.XXX.', 'XXXXX', 'XXXXX', '.XXX.'];
function m5spark(g, x, y, ph) { const s = Math.abs(Math.sin(ph)); if (s < .25) return; m5px(g, x - .5, y - 2, 1, 5, '#fff6c0'); m5px(g, x - 2, y - .5, 5, 1, '#fff6c0'); m5px(g, x - .5, y - .5, 1, 1, '#ffffff'); }
function m5puff(g, x, y, u, col = 'rgba(235,240,245,') { const a = 1 - u; g.fillStyle = col + (a * .85).toFixed(2) + ')'; g.beginPath(); g.arc(x, y, 1.5 + u * 2.5, 0, 7); g.fill(); g.beginPath(); g.arc(x + 2 + u * 3, y - 1, 1 + u * 2, 0, 7); g.fill(); }
function m5glasses(g, X, Y, dy) {
  const y = Math.round(Y - 17 + dy);
  m5px(g, X - 6, y, 12, 1, '#111'); m5px(g, X - 5, y, 4, 3, '#111'); m5px(g, X + 1, y, 4, 3, '#111');
  m5px(g, X - 4, y + 1, 1, 1, '#6a8ab8'); m5px(g, X + 2, y + 1, 1, 1, '#6a8ab8');
}
function drawEmote6(g, p, em, look, X, Y, now) {
  const k = em.k; if (!M5_SET.has(k)) return false;
  const t = Date.now() - (em.t || 0);
  if (M5_BLUSH.has(k)) look = { ...look, blush: true };
  const K2 = emoKit(g, p, look, X, Y, now), S = Y - 11, L = X - 4.3, R = X + 4.3;
  const hang = (sh, dy = 0) => K2.arm([sh, S + dy], [sh + (sh < X ? -.3 : .3), Y - 5.5 + dy]);
  switch (k) {
    case 'shy': {   // elleri arkada, ayak ucuyla yeri eşeler, hafif sallanır
      const sw = Math.sin(now / 420) * .8;
      K2.arm([L, S], [L + 1.5, Y - 6]); K2.arm([R, S], [R - 1.5, Y - 6]);
      K2.body(0, 0, sw, 0);
      const f = Math.sin(now / 260); m5px(g, X + 3 + sw, Y - 1 + (f > 0 ? -1 : 0), 3, 1, 'rgba(90,60,30,.5)');
      if (t > 500) { g.globalAlpha = .55 + .35 * Math.sin(now / 300); K2.txt('...', X + 9, Y - 16, '#ffd0e0', 7); g.globalAlpha = 1; }
      break;
    }
    case 'proud': { // eller belde, göğüs dışarı, parıltılar
      const up = Math.min(1, t / 400); K2.body(0, 0, 0, -up);
      K2.arm([L, S - up], [L - 2.5, Y - 8 - up], [L + .5, Y - 6 - up]); K2.arm([R, S - up], [R + 2.5, Y - 8 - up], [R - .5, Y - 6 - up]);
      m5spark(g, X - 10, Y - 26, now / 220); m5spark(g, X + 10, Y - 20, now / 220 + 1.6); m5spark(g, X + 7, Y - 31, now / 220 + 3);
      if (t > 300 && t < 1600) { const u = (t - 300) / 1300; m5puff(g, X + 3, Y - 15 - u * 3, u); m5puff(g, X - 3, Y - 15 - u * 3, u); }
      break;
    }
    case 'think': { // el çenede, diğer kol göğüste, düşünce baloncukları
      hang(R); K2.body(0);
      K2.arm([L, S], [X - 1, Y - 8]); K2.arm([R - 1, S + 1], [X + 1.5, Y - 9], [X + 1.5, Y - 12.5]);
      const n = Math.floor(t / 450) % 4;
      for (let i = 0; i < 3; i++) { if (i >= n) break; g.fillStyle = OUTC; g.beginPath(); g.arc(X + 6 + i * 3, Y - 24 - i * 4, 1.6 + i * .7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X + 6 + i * 3, Y - 24 - i * 4, 1 + i * .7, 0, 7); g.fill(); }
      if (n >= 3) { const lit = Math.floor(now / 600) % 5 === 0; K2.txt(lit ? '💡' : '?', X + 15, Y - 38, lit ? '#fff' : '#5a3a22', 7); }
      break;
    }
    case 'sleepy': { // kafa düşer, kalkar; Zzz
      const cyc = (now % 2400) / 2400, nod = cyc < .7 ? cyc / .7 * 2 : 2 - (cyc - .7) / .3 * 2;
      hang(L, nod * .3); hang(R, nod * .3); K2.body(0, 0, 0, nod * .6);
      for (let i = 0; i < 3; i++) { const u = ((now / 1800) + i / 3) % 1; g.globalAlpha = 1 - u; K2.txt('z', X + 7 + u * 8 + Math.sin(u * 6) * 1.5, Y - 16 - u * 14, '#cfe0ff', 5 + Math.round(u * 4)); } g.globalAlpha = 1;
      if (cyc > .55 && cyc < .7) { m5px(g, X - 1, Y - 12 + nod, 1, 2, '#bfe0ff'); }
      break;
    }
    case 'bored': { // kollar sarkık, ayak tıkırdatır, iç çeker
      const tap = Math.floor(now / 220) % 2; hang(L); hang(R, .4); K2.body(0, 0, 0, 0);
      m5px(g, X + 2, Y - (tap ? 1 : 0), 3, 1, tap ? 'rgba(0,0,0,.35)' : 'rgba(0,0,0,0)');
      if (!tap) { m5px(g, X + 6, Y - 2, 1, 1, '#fff8'); m5px(g, X + 7, Y - 3, 1, 1, '#fff6'); }
      const u = ((t % 2200) / 2200); if (u < .5) m5puff(g, X + 5, Y - 14 - u * 4, u * 2);
      if (Math.floor(t / 2200) % 2) K2.txt('of...', X, Y - 40, '#e8e0d0', 6);
      break;
    }
    case 'excited': { // zıplar, yumruklar yukarıda, yıldızlar
      const j = Math.abs(Math.sin(now / 150)) * 3; K2.body(0, 0, 0, -j);
      const sh = Math.sin(now / 75) * .8;
      K2.arm([L, S - j], [L - 2, Y - 16 - j + sh], [L - 1, Y - 20 - j + sh]); K2.arm([R, S - j], [R + 2, Y - 16 - j - sh], [R + 1, Y - 20 - j - sh]);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(X, Y, 5 - j * .5, 1.5, 0, 0, 7); g.fill();
      for (let i = 0; i < 4; i++) { const a = now / 500 + i * Math.PI / 2, r = 13; m5pat(g, M5_STAR, X + Math.cos(a) * r, Y - 16 + Math.sin(a) * r * .55, i % 2 ? '#ffd84a' : '#ffffff', OUTC); }
      break;
    }
    case 'nervous': { // titrer, eller önde birbirine kenetli, ter damlası
      const sh = Math.round(Math.sin(now / 30)) * .5;
      K2.body(0, 0, sh, 0); K2.arm([L + sh, S], [X - 1 + sh, Y - 7]); K2.arm([R + sh, S], [X + 1 + sh, Y - 7]);
      const u = (t % 1400) / 1400; m5pat(g, M5_DROP, X + 7, Y - 20 + u * 6, '#9fd4ff', '#2a5a8a');
      if (u < .4) m5px(g, X + 6.5, Y - 21, 1, 1, '#ffffff');
      g.strokeStyle = 'rgba(80,90,140,.7)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(X - 5 + i * 3, Y - 25); g.lineTo(X - 5 + i * 3, Y - 22); g.stroke(); }
      break;
    }
    case 'confused': { // kafa yana yatar, baş kaşınır, dönen sarmal + soru işaretleri
      const tilt = Math.sin(now / 500) * .12;
      hang(L); g.save(); g.translate(X, Y); g.rotate(tilt); g.translate(-X, -Y); K2.body(0);
      const sc = Math.sin(now / 90) * .8; K2.arm([R, S], [R + 3, Y - 16], [X + 3, Y - 21 + sc]); g.restore();
      g.strokeStyle = '#c8a0ff'; g.lineWidth = 1; g.beginPath(); for (let a = 0; a < 12; a += .3) { const r = a * .55, x = X + Math.cos(a + now / 200) * r, y = Y - 41 + Math.sin(a + now / 200) * r * .5; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      m5pat(g, M5_Q, X - 11, Y - 18 + Math.sin(now / 250) * 1.5, '#fff', OUTC); m5pat(g, M5_Q, X + 12, Y - 15 + Math.sin(now / 250 + 2) * 1.5, '#ffd84a', OUTC);
      break;
    }
    case 'cool': {  // güneş gözlüğü iner, parmak tabancası, ışıltı
      hang(L, 0); K2.body(0);
      const g0 = Math.min(1, t / 450), gd = (1 - g0) * -8; m5glasses(g, X, Y, gd);
      if (t > 450) {
        K2.arm([R, S], [R + 4, Y - 11], [R + 8, Y - 12]); m5px(g, R + 8, Y - 14, 1, 2, look.skin || '#f3c391');
        if (t < 900) m5spark(g, X + 3, Y - 17, 1.4); else m5spark(g, X + 3, Y - 17, now / 300);
        if (t > 700 && t < 2200) K2.txt('😎', X - 11, Y - 16, '#fff', 8);
      } else hang(R);
      break;
    }
    case 'grateful': { // avuçlar birleşik, hafif eğilir, sıcak ışık
      const b = Math.max(0, Math.sin(Math.min(1, t / 900) * Math.PI)) * 1.5;
      g.save(); const gl = .2 + .1 * Math.sin(now / 300); g.fillStyle = `rgba(255,220,140,${gl})`; g.beginPath(); g.ellipse(X, Y - 12, 11, 14, 0, 0, 7); g.fill(); g.restore();
      K2.body(0, 0, 0, b); K2.arm([L, S + b], [X - 1, Y - 9 + b], [X, Y - 12 + b]); K2.arm([R, S + b], [X + 1, Y - 9 + b], [X, Y - 12 + b]);
      for (let i = 0; i < 3; i++) { const u = ((now / 2000) + i / 3) % 1; g.globalAlpha = 1 - u; m5px(g, X - 8 + i * 8, Y - 20 - u * 12, 1, 1, '#fff2b0'); } g.globalAlpha = 1;
      break;
    }
    case 'hungry': { // karnını ovar, karın gurulduyor, salya
      const rub = Math.sin(now / 200) * 1.5; hang(L); K2.body(0);
      K2.arm([R, S], [X + 3, Y - 8 + rub * .3], [X - 1 + rub, Y - 7.5]); K2.arm([L, S], [X - 2, Y - 7]);
      if (Math.floor(t / 900) % 2) { const sh = Math.sin(now / 40) * .5; K2.txt('guruldu~', X + 1 + sh, Y - 40, '#ffcf8a', 5); }
      const u = (t % 1600) / 1600; if (u > .3) m5px(g, X + 1, Y - 13 + (u - .3) * 3, 1, 2, '#bfe6ff');
      g.globalAlpha = .7; K2.txt('🍗', X - 11, Y - 16 + Math.sin(now / 300) * 1.5, '#fff', 7); g.globalAlpha = 1;
      break;
    }
    case 'determined': { // yumruk sıkılır, çekilir; ateşli hava
      const pump = Math.abs(Math.sin(Math.min(t, 1600) / 260)), up = t > 1600 ? 1 : pump;
      hang(L); K2.body(0, 0, 0, 0);
      K2.arm([R, S], [R + 3, Y - 9 - up * 3], [R + 1.5, Y - 13 - up * 5]);
      const fl = Math.floor(now / 120) % 2;
      m5pat(g, M5_FLAME, X - 10, Y - 14 - fl, '#ff7a2a', '#7a1a0a'); m5pat(g, ['.X.', 'XXX', '.X.'], X - 10, Y - 12 - fl, '#ffd84a');
      m5pat(g, M5_FLAME, X + 11, Y - 16 + fl, '#ff7a2a', '#7a1a0a'); m5pat(g, ['.X.', 'XXX', '.X.'], X + 11, Y - 14 + fl, '#ffd84a');
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * .5; g.beginPath(); g.moveTo(R + 1.5 + Math.cos(a) * 5, Y - 18 - up * 5 + Math.sin(a) * 5); g.lineTo(R + 1.5 + Math.cos(a) * 7, Y - 18 - up * 5 + Math.sin(a) * 7); g.stroke(); }
      break;
    }
    case 'jealous': { // kollar kavuşturulmuş, yan bakış, yeşil buğu
      K2.body(0);
      K2.arm([L, S], [X + 2, Y - 8.5]); K2.arm([R, S], [X - 2, Y - 9.5]);
      for (let i = 0; i < 2; i++) { const u = ((now / 1600) + i / 2) % 1; m5puff(g, X - 11 + i * 20, Y - 12 - u * 10, u, 'rgba(150,210,120,'); }
      if (Math.floor(t / 1000) % 2) K2.txt('hıh!', X, Y - 40, '#c8f0a0', 6);
      break;
    }
    case 'relieved': { // alnını siler, omuzlar düşer, rahat nefes
      const done = t > 1200, wipe = Math.sin(now / 140) * 2;
      hang(L, done ? .8 : 0); K2.body(0, 0, 0, done ? .6 : 0);
      if (!done) { K2.arm([R, S], [R + 2, Y - 15], [X + wipe, Y - 19]); m5pat(g, M5_DROP, X - 6, Y - 19 + (t / 1200) * 4, '#9fd4ff', '#2a5a8a'); }
      else { hang(R, .8); const u = Math.min(1, (t - 1200) / 1200); if (u < 1) { m5puff(g, X + 3 + u * 6, Y - 13 - u * 2, u); m5puff(g, X + 5 + u * 8, Y - 12 - u * 3, Math.min(1, u * 1.2)); } K2.txt('ohh...', X, Y - 40, '#e8f4ff', 6); }
      break;
    }
  }
  K2.tag(); K2.say(); return true;
}
const _drawEmote2H = drawEmote2;
drawEmote2 = function (g, p, em, look, X, Y, now) { return drawEmote6(g, p, em, look, X, Y, now) || _drawEmote2H(g, p, em, look, X, Y, now); };
