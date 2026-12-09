'use strict';
/* =========================================================
   İfadeler 4: iki kişilik yeni ifadeler
   El ele tutuş, yanaktan öp, kalp yap, çiçek ver, başını okşa,
   burnuna dokun, gıdıkla, şemsiye paylaş.
   Başlatan arkadaşının yanına geçer; arkadaşı karşılık veren
   ifadeye girer. El ele tutuş ve yanaktan öpme onay ister.
   ========================================================= */
Object.assign(EMOTES, {
  handhold: { e: '💞', n: 'El ele tutuş', dur: 7000 },
  cheek: { e: '😚', n: 'Yanaktan öp', dur: 2800 }, cheeked: { e: '😳', n: '', dur: 2800 },
  heartduo: { e: '🫶', n: 'Kalp yap', dur: 4500 },
  flowergive: { e: '🌷', n: 'Çiçek ver', dur: 3200 }, flowerget: { e: '🌷', n: '', dur: 5200 },
  pat: { e: '🥰', n: 'Başını okşa', dur: 3500 }, patted: { e: '🥰', n: '', dur: 3500 },
  boop: { e: '👉', n: 'Burnuna dokun', dur: 2200 }, booped: { e: '😆', n: '', dur: 2200 },
  tickle: { e: '🤭', n: 'Gıdıkla', dur: 3500 }, tickled: { e: '🤣', n: '', dur: 3500 },
  umbrella: { e: '☂️', n: 'Şemsiye paylaş', dur: 9000 }, umbrellaU: { e: '☂️', n: '', dur: 9000 },
});
// başlatanın ifadesi, karşı tarafın ifadesi, yakınlık, onay
const CP = {
  handhold: { you: 'handhold', near: 2, ask: '💞 {n} elini tutmak istiyor.' },
  cheek: { you: 'cheeked', near: 2, ask: '😚 {n} yanağından öpmek istiyor.' },
  heartduo: { you: 'heartduo', near: 2.6 },
  flowergive: { you: 'flowerget', near: 2.2 },
  pat: { you: 'patted', near: 2 },
  boop: { you: 'booped', near: 2 },
  tickle: { you: 'tickled', near: 2 },
  umbrella: { you: 'umbrellaU', near: 2.2 },
};
EMO_CAT.social.push(...Object.keys(CP));
// menüde gösterilmeyenler
for (const k of ['heartduo', 'propose']) { const i = EMO_CAT.social.indexOf(k); if (i >= 0) EMO_CAT.social.splice(i, 1); }
if (typeof PFR_IX !== 'undefined') Object.assign(PFR_IX, { cpGo: 8, cpGo2: 6 });
Object.assign(EMO_FACE, {
  handhold: ['happy', 'smile'], cheek: ['happy', 'o'], cheeked: ['round', 'smile'], heartduo: ['happy', 'grin'],
  flowergive: ['happy', 'smile'], flowerget: ['happy', 'grin'], pat: ['happy', 'smile'], patted: ['happy', 'smile'],
  boop: ['sharp', 'smirk'], booped: ['round', 'o'], tickle: ['sharp', 'teeth'], tickled: ['happy', 'teeth'],
  umbrella: ['normal', 'smile'], umbrellaU: ['happy', 'smile'],
});
const CP_BLUSH = new Set(['handhold', 'cheeked', 'heartduo', 'flowerget', 'patted', 'umbrellaU']);
const CP_HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
function cpHeart(g, x, y, s, col, edge) {
  const w = 7 * s, h = 6 * s, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
  if (edge) { g.fillStyle = edge; for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) if (CP_HEART[r][c] === 'X') g.fillRect(x0 + c * s - 1, y0 + r * s - 1, s + 2, s + 2); }
  g.fillStyle = col; for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) if (CP_HEART[r][c] === 'X') g.fillRect(x0 + c * s, y0 + r * s, s, s);
  g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x0 + s, y0 + s, s, s);
}
// yükselen küçük kalpler
function cpHearts(g, x, y, now, n = 3, sp = 1700) { for (let i = 0; i < n; i++) { const u = ((now / sp) + i / n) % 1; g.globalAlpha = 1 - u; cpHeart(g, x + Math.sin(u * 7 + i * 2) * 4, y - u * 16, 1, i % 2 ? '#ff6b9a' : '#ff3d6e'); } g.globalAlpha = 1; }
function cpBouquet(g, x, y, s) {
  g.fillStyle = OUTC; g.beginPath(); g.moveTo(x - 3 * s, y - 2 * s); g.lineTo(x + 3 * s, y - 2 * s); g.lineTo(x, y + 5 * s); g.fill();
  g.fillStyle = '#f2e6d0'; g.beginPath(); g.moveTo(x - 2.3 * s, y - 1.6 * s); g.lineTo(x + 2.3 * s, y - 1.6 * s); g.lineTo(x, y + 4 * s); g.fill();
  g.fillStyle = '#d04a6a'; g.fillRect(x - .6 * s, y + 1.4 * s, 1.2 * s, 1 * s);
  const fl = [[-2, -3.4, '#ff4a6e'], [0, -4.6, '#ffd84a'], [2, -3.4, '#ff8ac0'], [-1, -2.4, '#ffffff'], [1.2, -2.3, '#c86aff']];
  g.fillStyle = '#3a8a3a'; g.fillRect(x - 2.6 * s, y - 2.4 * s, 1.2 * s, 1 * s); g.fillRect(x + 1.6 * s, y - 2.6 * s, 1.2 * s, 1 * s);
  for (const [dx, dy, c] of fl) { g.fillStyle = OUTC; g.fillRect(x + (dx - .9) * s, y + (dy - .9) * s, 1.8 * s, 1.8 * s); g.fillStyle = c; g.fillRect(x + (dx - .6) * s, y + (dy - .6) * s, 1.2 * s, 1.2 * s); }
}
function cpUmbrella(g, X, Y, s, now, rain) {
  const cx = X + s * 7, cy = Y - 34, px = X + s * 3, sw = Math.sin(now / 900) * .6;
  g.strokeStyle = OUTC; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px, Y - 10); g.lineTo(cx + sw, cy); g.stroke();
  g.strokeStyle = '#6a4a2a'; g.lineWidth = .8; g.beginPath(); g.moveTo(px, Y - 10); g.lineTo(cx + sw, cy); g.stroke();
  g.strokeStyle = OUTC; g.lineWidth = 1.4; g.beginPath(); g.arc(px - 1, Y - 10, 1.2, 0, Math.PI); g.stroke();
  // kubbe: kırmızı-krem dilimler
  g.save(); g.translate(cx + sw, cy); g.fillStyle = OUTC; g.beginPath(); g.ellipse(0, 1, 17, 9, 0, Math.PI, 0); g.fill();
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f6ead0' : '#d8384a'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 1, 16, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); g.closePath(); g.fill(); }
  g.fillStyle = OUTC; g.fillRect(-.6, -9, 1.2, 2); for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6; g.fillRect(Math.cos(a) * 16 - .6, 1 + Math.sin(a) * 9 * .1, 1.2, 1.4); }
  g.restore();
  if (rain) { g.fillStyle = 'rgba(160,200,255,.85)'; for (let i = 0; i < 14; i++) { const x = cx - 30 + ((i * 37) % 60), y = cy - 10 + ((now / 4 + i * 23) % 50); if (Math.abs(x - cx) < 17 && y > cy - 4) continue; g.fillRect(x, y, 1, 3); } }
}
function drawEmote5(g, p, em, look, X, Y, now) {
  const k = em.k; if (!EMOTES[k] || !(k in CP || Object.values(CP).some(c => c.you === k))) return false;
  const t = Date.now() - (em.t || 0), s = em.s || (p.dir === 1 ? -1 : 1);
  if (CP_BLUSH.has(k)) look = { ...look, blush: true };
  const K2 = emoKit(g, p, look, X, Y, now), S = Y - 11, inSh = X + s * 4.3, outSh = X - s * 4.3, sideDir = s > 0 ? 2 : 1;
  const hang = sh => K2.arm([sh, S], [sh + (sh < X ? -.3 : .3), Y - 5.5]);
  switch (k) {
    case 'handhold': {
      K2.body(0); hang(outSh);
      const sw = Math.sin(now / 500) * 1.2; K2.arm([inSh, S], [X + s * 6, Y - 6 + sw]);
      if (em.lead) cpHearts(g, X + s * 7, Y - 24, now, 3, 2000);
      K2.tag(); return true;
    }
    case 'cheek': {
      const lean = t < 350 ? t / 350 : t < 1300 ? 1 : Math.max(0, 1 - (t - 1300) / 400);
      g.save(); g.translate(X, Y); g.rotate(s * lean * .16); g.translate(-X, -Y); K2.body(sideDir, 0, s * lean * 1.5); K2.arm([outSh, S], [outSh - s * 1, Y - 6]); g.restore();
      if (t > 450 && t < 1600) { const u = (t - 450) / 1150; g.globalAlpha = 1 - u; emoteIcon(g, '💋', X + s * (9 + u * 3), Y - 19 - u * 6); g.globalAlpha = 1; }
      if (t > 600) cpHearts(g, X + s * 4, Y - 26, now, 2, 1500);
      K2.tag(); return true;
    }
    case 'cheeked': {
      const hop = t > 500 && t < 800 ? Math.sin((t - 500) / 300 * Math.PI) * 2.5 : 0;
      K2.body(0, 0, 0, -hop); hang(X - 4.3); hang(X + 4.3);
      if (t > 500) { emoteIcon(g, t < 1300 ? '😳' : '💗', X, Y - 36 + Math.sin(now / 300)); cpHearts(g, X, Y - 26, now, 3, 1400); }
      if (t > 700 && t < 2400) bubble(g, 'Ayy! 🙈', X, Y - 44);
      K2.tag(); return true;
    }
    case 'heartduo': {
      const q = Math.min(1, t / 500);
      K2.body(sideDir);
      // üst kol başın üstünden kıvrılır, alt kol öne uzanır: iki kişinin kollarından bir kalp
      K2.arm([outSh, S], [X - s * 1, S - 6 - 6 * q], [X + s * (2 + 4 * q), S - 9 - 3 * q]);
      K2.arm([inSh, S], [X + s * (5 + 2 * q), S + 2 - 2 * q]);
      if (em.lead && t > 450) { const b = 1 + .12 * Math.sin(now / 160); g.save(); g.translate(X + s * 7, Y - 33); g.scale(b, b); cpHeart(g, 0, 0, 2, '#ff3d6e', OUTC); g.restore(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + now / 600; g.fillStyle = '#ffe08a'; g.fillRect(X + s * 7 + Math.cos(a) * 12, Y - 33 + Math.sin(a) * 9, 1, 1); } }
      K2.tag(); return true;
    }
    case 'flowergive': {
      K2.body(sideDir); K2.arm([outSh, S], [outSh - s * .5, Y - 6]);
      const q = t < 400 ? t / 400 : t < 1500 ? 1 : Math.max(0, 1 - (t - 1500) / 300);
      const hx = X + s * (3 + 5 * q), hy = S - 2 * q; K2.arm([inSh, S], [hx, hy]);
      if (t < 1600) cpBouquet(g, hx + s * 1, hy - 3, 1);
      if (t > 300 && t < 1500) bubble(g, 'Senin için 🌷', X, Y - 34);
      if (t > 1500) cpHearts(g, X, Y - 28, now, 2, 1500);
      K2.tag(); return true;
    }
    case 'flowerget': {
      if (t < 1500) { K2.body(sideDir); hang(X - 4.3); hang(X + 4.3); K2.tag(); if (t > 400) emoteIcon(g, '😮', X, Y - 34); return true; }
      K2.body(0); const sniff = Math.sin(now / 500) * .8, bx = X + 1, by = Y - 15 + sniff;
      K2.arm([X - 4.3, S], [bx - 2, by + 3]); K2.arm([X + 4.3, S], [bx + 2, by + 3]); cpBouquet(g, bx, by, 1);
      for (let i = 0; i < 3; i++) { const u = ((now / 1600) + i / 3) % 1; g.globalAlpha = 1 - u; emoteIcon(g, i === 1 ? '✨' : '🌸', X - 7 + i * 7, Y - 28 - u * 12); } g.globalAlpha = 1;
      if (t > 1700 && t < 3800) bubble(g, 'Çok güzel! 💕', X, Y - 44);
      K2.tag(); return true;
    }
    case 'pat': {
      K2.body(sideDir); K2.arm([outSh, S], [outSh - s * .5, Y - 6]);
      const b = Math.abs(Math.sin(now / 140)) * 1.5; K2.arm([inSh, S], [X + s * 6, S - 9], [X + s * 11, Y - 25 + b]);
      K2.tag(); return true;
    }
    case 'patted': {
      const bob = Math.abs(Math.sin(now / 140)) * .8; K2.body(0, 0, 0, bob); hang(X - 4.3); hang(X + 4.3);
      for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + now / 500; g.fillStyle = i % 2 ? '#ffe08a' : '#ffffff'; g.fillRect(X + Math.cos(a) * 9, Y - 24 + Math.sin(a) * 3, 1.5, 1.5); }
      if (t > 600) emoteIcon(g, '🥰', X + 9, Y - 30 + Math.sin(now / 300));
      K2.tag(); return true;
    }
    case 'boop': {
      K2.body(sideDir); K2.arm([outSh, S], [outSh - s * .5, Y - 6]);
      const q = t < 300 ? t / 300 : t < 700 ? 1 : Math.max(0, 1 - (t - 700) / 300);
      const fx = X + s * (4 + 6 * q), fy = S - 5 * q; K2.arm([inSh, S], [fx, fy]); g.fillStyle = look.skin || '#f3c391'; g.fillRect(fx + s * 1, fy - .5, 1.5, 1);
      if (t > 300 && t < 1300) K2.txt('Boop!', X + s * 10, Y - 30, '#ffd23a', 7);
      K2.tag(); return true;
    }
    case 'booped': {
      const jerk = t > 300 && t < 500 ? 1 : 0; K2.body(0, 0, 0, -jerk); hang(X - 4.3); hang(X + 4.3);
      if (t > 300 && t < 700) { g.fillStyle = '#ff8aa0'; g.fillRect(X - 1, Y - 17, 2, 1); K2.txt('!', X + 7, Y - 30, '#fff', 8); }
      if (t > 700) emoteIcon(g, '😆', X, Y - 34 + Math.sin(now / 250));
      K2.tag(); return true;
    }
    case 'tickle': {
      K2.body(sideDir); const w = Math.sin(now / 45) * 1.3;
      K2.arm([inSh, S], [X + s * 9, Y - 9 + w]); K2.arm([outSh, S], [X + s * 7, Y - 7 - w]);
      if (Math.floor(now / 600) % 2) K2.icon('🤭');
      K2.tag(); return true;
    }
    case 'tickled': {
      const sh = Math.sin(now / 35) * 1.2; K2.body(0, 0, sh, -Math.abs(Math.sin(now / 90))); K2.arm([X - 4.3 + sh, S], [X - 6 + sh, S - 5]); K2.arm([X + 4.3 + sh, S], [X + 6 + sh, S - 5]);
      if (t < 3000) bubble(g, ['Hahaha! 😂', 'Dur, dur! 🤣', 'Yapmaa! 😆'][Math.floor(t / 1100) % 3], X, Y - 34);
      K2.tag(); return true;
    }
    case 'umbrella': {
      K2.body(0); hang(outSh);
      const wx = typeof W !== 'undefined' && W && W.weather, rain = wx === 'rain' || wx === 'storm' || wx === 'snow';
      K2.arm([inSh, S], [X + s * 3, Y - 12]); cpUmbrella(g, X, Y, s, now, rain);
      if (t < 2200) bubble(g, rain ? 'Gel, ıslanma ☂️' : 'Güneş çarpmasın ☀️', X - s * 4, Y - 48);
      K2.tag(); return true;
    }
    case 'umbrellaU': {
      K2.body(0, 0, -s * .8); hang(X - 4.3); hang(X + 4.3);
      if (t > 1500) cpHearts(g, X, Y - 26, now, 2, 2200);
      K2.tag(); return true;
    }
  }
  return false;
}
const _drawEmote2G = drawEmote2;
drawEmote2 = function (g, p, em, look, X, Y, now) { return drawEmote5(g, p, em, look, X, Y, now) || _drawEmote2G(g, p, em, look, X, Y, now); };

// ---------------- başlatma ----------------
const cpSide = o => (o.x < me.x ? -1 : 1);
// başlatan, arkadaşının hemen yanına geçer (iki karakter yan yana dursun)
function cpSnap(o) {
  const side = me.x < o.x ? -1 : 1, nx = o.x + side * .9, ny = o.y;
  if (Math.hypot(nx - me.x, ny - me.y) < 2.5 && !collides(nx, ny)) { me.x = nx; me.y = ny; }
  me.dir = o.x < me.x ? 1 : 2;
}
function cpBegin(k, o, lead) { cpSnap(o); me.emote = { k, t: Date.now(), s: cpSide(o), lead: lead ? 1 : 0 }; cpSfx(k); }
function cpSfx(k) {
  if (k === 'cheek' || k === 'cheeked') setTimeout(() => sfx('pickup', .4), 450);
  else if (k === 'boop' || k === 'booped') setTimeout(() => sfx('click', .7), 300);
  else if (k === 'heartduo' || k === 'handhold') sfx('pickup', .3);
  else if (k === 'flowergive') sfx('harvest', .4);
}
const _setEmoteG = setEmote;
setEmote = function (k) {
  const c = CP[k]; if (!c) return _setEmoteG(k);
  $('emoteMenu').classList.add('hidden'); if (me.faint) return;
  if (me.emote && (me.emote.k === 'carried' || me.emote.k === 'carry')) return toast('Önce kucaktan inin');
  const o = nearFriend(c.near);
  if (!o) return toast(Object.keys(others).length ? `${EMOTES[k].e} Bunun için arkadaşına yaklaş` : `${EMOTES[k].e} Bu ifade için arkadaşının oyuna katılması gerek`);
  if (c.ask) { ixSend(o.id, { k: 'cpReq', e: k }); toast(`${EMOTES[k].e} ${o.name} kabul ederse başlayacak…`); return; }
  cpBegin(k, o, true); ixSend(o.id, { k: 'cpGo2', e: k });
};
const _onIxG = onIx;
onIx = function (m) {
  const c = CP[m.e], o = others[m.from], who = String(m.fname || 'Arkadaşın').slice(0, 20), busy = me.faint || me.sleep || (me.emote && (me.emote.k === 'carried' || me.emote.k === 'carry' || me.emote.k === 'arm'));
  const answer = () => { if (o) { faceTo(o); me.dir = o.x < me.x ? 1 : 2; } me.emote = { k: c.you, t: Date.now(), s: o ? cpSide(o) : 1, lead: 0 }; cpSfx(c.you); };
  switch (m.k) {
    case 'cpReq': if (!c) return; if (busy) { ixSend(m.from, { k: 'no' }); return; } ixAsk(c.ask.replace('{n}', who), ok => { if (ok) { answer(); ixSend(m.from, { k: 'cpGo', e: m.e }); } else ixSend(m.from, { k: 'no' }); }); return;
    case 'cpGo': if (!c || !o) return; cpBegin(m.e, o, true); return;
    case 'cpGo2': if (!c || busy) return; answer(); return;
  }
  return _onIxG(m);
};
