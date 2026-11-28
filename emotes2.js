'use strict';
/* =========================================================
   Yeni ifadeler + ifadelerde yüz değişimi
   Tek başına: alkış, yaşasın, esneme, omuz silkme, of ya,
   öpücük, zıplama, kas gösterme, şarkı, meditasyon, reverans.
   Arkadaşla: beşlik çak, tokalaş, selfie, taş-kâğıt-makas,
   birlikte dans. Her ifadede göz ve ağız şekli değişir.
   ========================================================= */
Object.assign(EMOTES, {
  clap: { e: '👏', n: 'Alkışla', dur: 3000 }, cheer: { e: '🙌', n: 'Yaşasın', dur: 2600 }, yawn: { e: '🥱', n: 'Esne', dur: 2600 }, shrug: { e: '🤷', n: 'Omuz silk', dur: 2200 },
  facepalm: { e: '🤦', n: 'Of ya', dur: 2600 }, kiss: { e: '😘', n: 'Öpücük at', dur: 2600 },
  jump: { e: '🦘', n: 'Zıpla', dur: 3000 }, flex: { e: '💪', n: 'Kas göster', dur: 3200 }, sing: { e: '🎤', n: 'Şarkı söyle', dur: 6000 }, meditate: { e: '🧘', n: 'Meditasyon', dur: 9000 }, bow: { e: '🙇', n: 'Reverans', dur: 2200 },
  highfive: { e: '✋', n: 'Beşlik çak', dur: 1800 }, handshake: { e: '🤝', n: 'Tokalaş', dur: 2200 }, selfie: { e: '🤳', n: 'Selfie', dur: 2600 }, selfie2: { e: '✌️', n: '', dur: 2600 },
  rps: { e: '✊', n: 'Taş-Kâğıt-Makas', dur: 3600 }, duet: { e: '💃', n: 'Birlikte dans', dur: 8000 },
});
EMO_CAT.mood.push('clap', 'cheer', 'yawn', 'shrug', 'facepalm', 'kiss');
EMO_CAT.move.push('jump', 'flex', 'sing', 'meditate', 'bow');
EMO_CAT.social.push('highfive', 'handshake', 'selfie', 'rps', 'duet');
const NEW_SOCIAL = new Set(['highfive', 'handshake', 'selfie', 'rps', 'duet']);
if (typeof PFR_IX !== 'undefined') Object.assign(PFR_IX, { hf: 6, hs: 5, selfie: 6, rps: 5, duet: 8 });

// ---------------- yüz ifadeleri ----------------
const EMO_FACE = {
  laugh: ['happy', 'grin'], happy: ['happy', 'smile'], love: ['happy', 'smile'], surprised: ['round', 'o'], scared: ['round', 'o'], sad: ['sleepy', 'sad'], cry: ['sleepy', 'sad'],
  angry: ['sharp', 'flat'], question: ['normal', 'smirk'], wave: ['normal', 'grin'], dance: ['happy', 'grin'], twerk: ['sharp', 'smirk'], pushup: ['sharp', 'flat'], situp: ['sharp', 'flat'],
  handstand: ['round', 'grin'], hug: ['happy', 'smile'], carry: ['happy', 'grin'], carried: ['happy', 'smile'], punch: ['sharp', 'grin'], dizzy: ['dot', 'o'], prank: ['sharp', 'smirk'],
  tickled: ['happy', 'grin'], blush: ['happy', 'smile'], boo: ['sharp', 'o'], halay: ['happy', 'grin'], arm: ['sharp', 'flat'], passout: ['happy', 'o'], lie: ['happy', 'flat'], sit: [null, 'smile'],
  clap: ['happy', 'grin'], cheer: ['happy', 'grin'], yawn: ['sleepy', 'o'], shrug: ['normal', 'flat'], facepalm: ['sleepy', 'flat'], kiss: ['happy', 'o'], jump: ['happy', 'grin'], flex: ['sharp', 'grin'],
  sing: ['happy', 'o'], meditate: ['happy', 'flat'], bow: ['happy', 'smile'], highfive: ['happy', 'grin'], handshake: ['normal', 'smile'], selfie: ['happy', 'grin'], selfie2: ['happy', 'tongue'], duet: ['happy', 'grin'],
};
function emoteFace(look, em) {
  if (!em) return look; let f = EMO_FACE[em.k];
  if (em.k === 'rps') f = em.res === 'win' ? ['happy', 'grin'] : em.res === 'lose' ? ['sleepy', 'sad'] : em.res === 'draw' ? ['normal', 'flat'] : ['sharp', 'smirk'];
  if (em.faint) f = ['happy', 'o'];
  if (!f) return look; return { ...look, ...(f[0] ? { es: f[0] } : {}), ...(f[1] ? { ms: f[1] } : {}) };
}
// ---------------- çizimler ----------------
const RPS_E = { r: '✊', p: '✋', s: '✌️' }, RPS_N = { r: 'Taş', p: 'Kâğıt', s: 'Makas' };
function drawEmote3(g, p, em, look, X, Y, now) {
  const k = em.k, t = Date.now() - (em.t || 0);
  const noArm = (dir, fr = 0) => charSpr({ ...look, noArm: 1 }, dir, fr), sleeve = look.armC || look.shirt || '#3498db', skin = look.skin || '#f3c391';
  const limb = (x0, y0, x1, y1, col = sleeve) => { g.lineCap = 'round'; g.strokeStyle = OUTC; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.fillStyle = OUTC; g.fillRect(x1 - 1.5, y1 - 1.5, 3, 3); g.fillStyle = skin; g.fillRect(x1 - 1, y1 - 1, 2, 2); g.lineCap = 'butt'; };
  const limb2 = (x0, y0, x1, y1, x2, y2) => { g.lineCap = 'round'; for (const [w, c] of [[3, OUTC], [1.6, sleeve]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke(); } g.fillStyle = OUTC; g.fillRect(x2 - 1.5, y2 - 1.5, 3, 3); g.fillStyle = skin; g.fillRect(x2 - 1, y2 - 1, 2, 2); g.lineCap = 'butt'; };
  const body = (dir = 0, fr = 0, dx = 0, dy = 0) => g.drawImage(noArm(dir, fr), Math.round(X - 8 + dx), Math.round(Y - 23 + dy), 16, 24);
  const tag = (dy = 0) => nameTag(g, p.name, X, Y + dy, '#fff'), icon = (e, dy = 0, dx = 0) => emoteIcon(g, e, X + dx, Y - 42 + Math.sin(now / 300) * 2 + dy);
  const say = () => { if (p.say && p.say.until > Date.now()) bubble(g, p.say.text, X, Y - 50); };
  const txt = (s, x, y, col = '#fff', size = 7) => { g.font = `${size}px ${PFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 2; g.strokeStyle = '#000'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
  const L = X - 4.3, R = X + 4.3, S = Y - 11, side = p.dir === 1 ? -1 : 1;
  switch (k) {
    case 'clap': { const c = Math.floor(now / 170) % 2; body(); limb(L, S, X - (c ? .8 : 3), Y - 9); limb(R, S, X + (c ? .8 : 3), Y - 9); if (c) { g.fillStyle = '#ffe08a'; g.fillRect(X - 5, Y - 14, 1, 1); g.fillRect(X + 4, Y - 13, 1, 1); } tag(); icon('👏'); say(); return true; }
    case 'cheer': { const j = -Math.abs(Math.sin(now / 160)) * 3; body(0, 0, 0, j); limb(L, S + j, L - 3, S - 7 + j); limb(R, S + j, R + 3, S - 7 + j); tag(); icon('🙌'); say(); return true; }
    case 'yawn': { body(); limb(L, S, L - .3, Y - 5.5); limb(R, S, X + 1.5, Y - 13); tag(); if (Math.floor(now / 600) % 2) txt('z', X + 9, Y - 24, '#cfe0ff', 6); say(); return true; }
    case 'shrug': { const b = Math.max(0, Math.sin(now / 250)) * 1.2; body(0, 0, 0, -b); limb(L, S - b, L - 4.5, S - 2 - b); limb(R, S - b, R + 4.5, S - 2 - b); tag(); icon('🤷'); say(); return true; }
    case 'facepalm': { body(); limb(L, S, L - .3, Y - 5.5); limb(R, S, X + 2, Y - 15.5); tag(); icon('🤦'); say(); return true; }
    case 'kiss': { const q = (t % 1300) / 1300; body(); limb(L, S, L - .3, Y - 5.5); limb(R, S, q < .4 ? X + 1 : X + 2 + (q - .4) * 12, q < .4 ? Y - 13 : Y - 13 - (q - .4) * 6); if (q > .4) emoteIcon(g, '💋', X + 6 + (q - .4) * 22, Y - 18 - (q - .4) * 18); tag(); say(); return true; }
    case 'jump': { const ph = (t % 700) / 700, j = -Math.sin(ph * Math.PI) * 7; g.fillStyle = '#0003'; body(0, 0, 0, j); limb(L, S + j, L - 3, S - 6 + j); limb(R, S + j, R + 3, S - 6 + j); tag(); if (ph < .1) { g.fillStyle = '#e8e0c8'; g.fillRect(X - 6, Y, 2, 1); g.fillRect(X + 4, Y, 2, 1); } say(); return true; }
    case 'flex': { const p2 = Math.sin(now / 200) * .8; body(); limb2(L, S, L - 4.5, S - .5, L - 3.5 + p2, S - 5.5); limb2(R, S, R + 4.5, S - .5, R + 3.5 - p2, S - 5.5); tag(); icon('💪'); say(); return true; }
    case 'sing': { body(); limb(L, S, L - 2.5, Y - 7 + Math.sin(now / 300) * 1.5); limb(R, S, X + 2.5, Y - 12.5); g.fillStyle = '#222'; g.fillRect(X + 1.5, Y - 14.5, 2.5, 2.5); g.fillStyle = '#888'; g.fillRect(X + 2.3, Y - 12, 1, 3); for (let i = 0; i < 2; i++) { const q = ((now / 1200 + i * .5) % 1); emoteIcon(g, i ? '🎶' : '🎵', X + 8 + q * 6, Y - 18 - q * 14); } tag(); say(); return true; }
    case 'meditate': { const f = Math.sin(now / 600) * 1.5 - 3; g.drawImage(noArm(0), 0, 0, 32, 36, X - 8, Y - 18 + f, 16, 18); g.fillStyle = shade(look.pants || '#3d5a8a', 0); g.fillRect(X - 6, Y - 1 + f, 12, 2.5); limb(L, S + 7 + f, X - 5, Y - 1 + f); limb(R, S + 7 + f, X + 5, Y - 1 + f); g.strokeStyle = `rgba(180,220,255,${.3 + .2 * Math.sin(now / 400)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(X, Y - 9 + f, 12, 14, 0, 0, 7); g.stroke(); tag(4); icon('🧘', -2); return true; }
    case 'bow': { const q = Math.min(1, t / 400) * (t > 1500 ? Math.max(0, 1 - (t - 1500) / 400) : 1), d = p.dir === 1 || p.dir === 2 ? p.dir : 2, sp = charSpr(look, d, 0); g.drawImage(sp, 0, 26, 32, 22, X - 8, Y - 10, 16, 11); g.save(); g.translate(X + (d === 2 ? -1 : 1), Y - 9); g.rotate((d === 2 ? 1 : -1) * q * .95); g.drawImage(sp, 0, 0, 32, 26, -8 + (d === 2 ? 1 : -1), -13, 16, 13); g.restore(); tag(); icon('🙇'); return true; }
    case 'highfive': { body(p.dir === 3 ? 3 : 0); const hx = side > 0 ? R + 3 : L - 3, sx = side > 0 ? R : L; limb(side > 0 ? L : R, S, side > 0 ? L - .3 : R + .3, Y - 5.5); limb(sx, S, hx, S - 7); if (t > 380 && t < 700) { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.fillStyle = '#ffe08a'; g.fillRect(hx + side * 3 + Math.cos(a) * 4, S - 8 + Math.sin(a) * 4, 1.5, 1.5); } } tag(); icon('✋'); return true; }
    case 'handshake': { body(p.dir === 3 ? 3 : 0); const sx = side > 0 ? R : L, hy = S + 3 + Math.sin(now / 90) * 1.5; limb(side > 0 ? L : R, S, side > 0 ? L - .3 : R + .3, Y - 5.5); limb(sx, S, sx + side * 4.5, hy); tag(); icon('🤝'); return true; }
    case 'selfie': { body(); limb(L, S, L - .3, Y - 5.5); limb(R, S, R + 3, S - 8); g.fillStyle = '#222'; g.fillRect(R + 1.5, S - 13, 4, 6); g.fillStyle = '#5ac8f0'; g.fillRect(R + 2, S - 12.5, 3, 4.5); if (t > 1200 && t < 1400) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(R + 3.5, S - 10, 10, 0, 7); g.fill(); } tag(); icon('🤳'); return true; }
    case 'selfie2': { body(); limb(L, S, L - .3, Y - 5.5); limb(R, S, R + 2.5, S - 6.5); g.fillStyle = skin; g.fillRect(R + 1.5, S - 10, 1, 3); g.fillRect(R + 3.5, S - 10, 1, 3); tag(); icon('✌️'); return true; }
    case 'rps': {
      body(); limb(L, S, L - .3, Y - 5.5);
      if (t < 1300) { const b = Math.abs(Math.sin(t / 1300 * Math.PI * 3)) * 3; limb(R, S, R + 3, S - 4 + b); txt(['Taş', 'Kâğıt', 'Makas!'][Math.min(2, Math.floor(t / 440))], X, Y - 30, '#ffe08a'); }
      else { limb(R, S, R + 3.5, S - 4); if (em.v) emoteIcon(g, RPS_E[em.v], X, Y - 34); if (em.res) txt(em.res === 'win' ? 'Kazandın!' : em.res === 'lose' ? 'Kaybettin' : 'Berabere', X, Y - 46, em.res === 'win' ? '#7fe07f' : em.res === 'lose' ? '#ff8080' : '#fff'); }
      tag(); return true;
    }
    case 'duet': { const beat = Math.floor(Date.now() / 300), sw = Math.sin(Date.now() / 300 * Math.PI) * 2, up = beat % 2; body(0, beat % 2 ? 1 : 2, sw, -Math.abs(sw) * .5); limb(L + sw, S, L - 3 + sw, up ? S - 7 : S + 2); limb(R + sw, S, R + 3 + sw, up ? S + 2 : S - 7); if (beat % 4 === 0) emoteIcon(g, '💕', X + 9, Y - 30); tag(); icon('💃'); return true; }
  }
  return false;
}
const _drawEmote2E = drawEmote2;
drawEmote2 = function (g, p, em, look, X, Y, now) { return drawEmote3(g, p, em, look, X, Y, now) || _drawEmote2E(g, p, em, look, X, Y, now); };

// ---------------- başlatma ve arkadaş etkileşimleri ----------------
const _setEmoteE = setEmote;
setEmote = function (k) {
  if (!NEW_SOCIAL.has(k)) { if (k === 'meditate') me.dir = 0; return _setEmoteE(k); }
  $('emoteMenu').classList.add('hidden'); if (me.faint) return;
  const o = nearFriend(k === 'duet' ? 3 : 2.2);
  if (!o) return toast(Object.keys(others).length ? `${EMOTES[k].e} Bunun için arkadaşına yaklaş` : `${EMOTES[k].e} Bu ifade için arkadaşının oyuna katılması gerek`);
  faceTo(o); const t = Date.now();
  if (k === 'highfive') { me.emote = { k, t }; ixSend(o.id, { k: 'hf' }); setTimeout(() => { sfx('catch', .6); vibrate(40); }, 420); }
  else if (k === 'handshake') { me.emote = { k, t }; ixSend(o.id, { k: 'hs' }); }
  else if (k === 'selfie') { me.emote = { k, t }; ixSend(o.id, { k: 'selfie' }); setTimeout(() => { sfx('click'); toast('📸 Selfie çekildi! Güzel çıktınız.'); }, 1250); }
  else if (k === 'duet') { me.emote = { k, t }; ixSend(o.id, { k: 'duet' }); toast('💃 Birlikte dans başladı!'); }
  else if (k === 'rps') { const v = pick(['r', 'p', 's']); me.emote = { k, t, v }; ixSend(o.id, { k: 'rps', v }); }
};
const rpsRes = (a, b) => a === b ? 'draw' : (a === 'r' && b === 's') || (a === 'p' && b === 'r') || (a === 's' && b === 'p') ? 'win' : 'lose';
const _onIxE = onIx;
onIx = function (m) {
  const o = others[m.from], busy = me.faint || me.sleep || (me.emote && (me.emote.k === 'carried' || me.emote.k === 'arm'));
  const face = () => { if (o) faceTo(o); }, t = Date.now(), who = String(m.fname || 'Arkadaşın').slice(0, 20);
  switch (m.k) {
    case 'hf': if (busy) return; face(); me.emote = { k: 'highfive', t }; setTimeout(() => { sfx('catch', .6); vibrate(40); }, 420); return;
    case 'hs': if (busy) return; face(); me.emote = { k: 'handshake', t }; return;
    case 'selfie': if (busy) return; face(); me.dir = 0; me.emote = { k: 'selfie2', t }; setTimeout(() => toast(`📸 ${who} seninle selfie çekti!`), 1250); return;
    case 'duet': if (busy) return; face(); me.emote = { k: 'duet', t }; toast(`💃 ${who} seninle dans ediyor!`); return;
    case 'rps': { if (busy) return; face(); const v = pick(['r', 'p', 's']), res = rpsRes(v, m.v); me.emote = { k: 'rps', t, v, res }; ixSend(m.from, { k: 'rpsr', v, theirs: m.v }); setTimeout(() => toast(`✊ Sen ${RPS_N[v]}, ${who} ${RPS_N[m.v]}: ${res === 'win' ? 'Kazandın! 🎉' : res === 'lose' ? 'Kaybettin 😅' : 'Berabere!'}`), 1300); return; }
    case 'rpsr': { if (me.emote && me.emote.k === 'rps') { const mine = me.emote.v, res = rpsRes(mine, m.v); me.emote.res = res; setTimeout(() => toast(`✊ Sen ${RPS_N[mine]}, ${who} ${RPS_N[m.v]}: ${res === 'win' ? 'Kazandın! 🎉' : res === 'lose' ? 'Kaybettin 😅' : 'Berabere!'}`), 900); } return; }
  }
  return _onIxE(m);
};
