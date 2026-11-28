'use strict';
/* =========================================================
   İfadeler 3: yenilenmiş mekik (yan görünüm, dizler bükük,
   eller başın arkasında, sayaç, ter, rekor) ve arkadaşla
   yeni etkileşimler: çay tokuştur, yumruk tokuştur, yastık
   savaşı, mekik tut, havaya at, kartopu / su balonu, serenat.
   ========================================================= */
Object.assign(EMOTES, {
  situp: { e: '🔥', n: 'Mekik', dur: 20000 },
  cheers: { e: '🫖', n: 'Çay tokuştur', dur: 2600 }, fistbump: { e: '👊', n: 'Yumruk tokuştur', dur: 2000 },
  pillow: { e: '🪶', n: 'Yastık savaşı', dur: 5200 }, situp2: { e: '🦶', n: 'Mekik tut', dur: 20000 }, holdfeet: { e: '🦶', n: '', dur: 20000 },
  toss: { e: '🎈', n: 'Havaya at', dur: 1600 }, tossed: { e: '😵', n: '', dur: 2200 },
  snowball: { e: '❄️', n: 'Kartopu at', dur: 1200 }, splat: { e: '🥶', n: '', dur: 2200 },
  serenade: { e: '🎻', n: 'Serenat yap', dur: 7000 }, swoon: { e: '😍', n: '', dur: 7000 },
});
const SOC3 = ['cheers', 'fistbump', 'pillow', 'situp2', 'toss', 'snowball', 'serenade'];
EMO_CAT.social.push(...SOC3);
const NEW_SOC3 = new Set(SOC3);
if (typeof PFR_IX !== 'undefined') Object.assign(PFR_IX, { cheers: 6, fb: 4, pillow: 5, holdOk: 8, toss: 3, snow: 3, ser: 10 });
Object.assign(EMO_FACE, {
  cheers: ['happy', 'grin'], fistbump: ['sharp', 'grin'], pillow: ['happy', 'teeth'], situp2: ['sharp', 'flat'], holdfeet: ['normal', 'grin'],
  toss: ['sharp', 'teeth'], tossed: ['round', 'o'], snowball: ['sharp', 'smirk'], splat: ['dot', 'o'], serenade: ['happy', 'o'], swoon: ['happy', 'smile'],
});
const winterNow = () => W && typeof seasonOf === 'function' && seasonOf(W.day) === 3;
// emote menüsünde kartopu adı mevsime göre
const _buildEmoteMenu3 = buildEmoteMenu;
buildEmoteMenu = function () { EMOTES.snowball.n = winterNow() ? 'Kartopu at' : 'Su balonu at'; EMOTES.snowball.e = winterNow() ? '❄️' : '💦'; return _buildEmoteMenu3(); };

// ---------------- çizim yardımcıları ----------------
function emoKit(g, p, look, X, Y, now) {
  const sleeve = look.armC || look.shirt || '#3498db', skin = look.skin || '#f3c391';
  const line = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); };
  const arm = (...pts) => { g.lineCap = 'round'; g.lineJoin = 'round'; line(pts, 3, OUTC); line(pts, 1.6, sleeve); const [hx, hy] = pts[pts.length - 1]; g.fillStyle = OUTC; g.fillRect(hx - 1.5, hy - 1.5, 3, 3); g.fillStyle = skin; g.fillRect(hx - 1, hy - 1, 2, 2); g.lineCap = 'butt'; };
  return {
    sleeve, skin, arm,
    noArm: (dir, fr = 0, extra) => charSpr({ ...look, noArm: 1, ...(extra || {}) }, dir, fr),
    body: (dir = 0, fr = 0, dx = 0, dy = 0) => g.drawImage(charSpr({ ...look, noArm: 1 }, dir, fr), Math.round(X - 8 + dx), Math.round(Y - 23 + dy), 16, 24),
    tag: (dy = 0) => nameTag(g, p.name, X, Y + dy, '#fff'),
    icon: (e, dy = 0, dx = 0) => emoteIcon(g, e, X + dx, Y - 42 + Math.sin(now / 300) * 2 + dy),
    say: () => { if (p.say && p.say.until > Date.now()) bubble(g, p.say.text, X, Y - 50); },
    txt: (s, x, y, col = '#fff', size = 7) => { g.font = `${size}px ${PFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 2; g.strokeStyle = '#000'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); },
    leg: (...pts) => { g.lineCap = 'round'; g.lineJoin = 'round'; line(pts, 4, OUTC); line(pts, 2.6, look.pants || '#3d5a8a'); g.lineCap = 'butt'; const [fx, fy] = pts[pts.length - 1]; g.fillStyle = OUTC; g.fillRect(fx - 2, fy - 1.5, 5, 3); g.fillStyle = '#5a3a22'; g.fillRect(fx - 1.5, fy - 1, 4, 2); },
  };
}
// mekik: yan görünüm. Kalça sabit, gövde kalça etrafında döner.
function drawSitup(g, p, em, look, X, Y, now, held) {
  const K2 = emoKit(g, p, look, X, Y, now), t = Date.now() - (em.t || 0), P = held ? 1000 : 1300;
  const raw = (t % P) / P, q = raw < .45 ? raw / .45 : raw < .6 ? 1 : 1 - (raw - .6) / .4, e = q * q * (3 - 2 * q);
  const shown = Math.max(0, Math.floor((t - P * .45) / P) + 1);
  const face = p.dir === 1 ? 1 : 2, fs = face === 2 ? 1 : -1, hx = X - 3 * fs, hy = Y - 2;
  // mat
  g.fillStyle = '#2f7a5a'; g.fillRect(fs > 0 ? X - 22 : X - 4, Y - 1, 26, 2); g.fillStyle = '#46a07a'; g.fillRect(fs > 0 ? X - 22 : X - 4, Y - 1, 26, 1);
  // bacaklar: diz yukarıda
  const kx = hx + 2.6 * fs, ky = Y - 5, fx = hx + 5.2 * fs, fy = Y - 1;
  K2.leg([hx, hy], [kx, ky], [fx, fy]);
  // gövde (baş + üst gövde) kalçada döner
  const a = (-Math.PI / 2 + e * (Math.PI / 2 + .28)) * fs, strain = e > .75;
  const spr = charSpr({ ...look, noArm: 1, es: strain ? 'sharp' : e < .2 ? 'tired' : 'normal', ms: strain ? 'teeth' : 'flat' }, face, 0);
  g.save(); g.translate(hx, hy); g.rotate(a);
  g.drawImage(spr, 0, 0, 32, 35, -8, -17.5, 16, 17.5);
  // eller başın arkasında, dirsek öne
  g.restore();
  const rot = (lx, ly) => [hx + lx * Math.cos(a) - ly * Math.sin(a), hy + lx * Math.sin(a) + ly * Math.cos(a)];
  K2.arm(rot(.5 * fs, -6), rot(4 * fs, -10), rot(-1.5 * fs, -12.5));
  // efektler
  const top = rot(0, -15);
  if (shown >= 5 && Math.floor(now / 260) % 2) { g.fillStyle = '#9fd8ff'; g.fillRect(top[0] - 4 * fs, top[1] + 1 + (now / 70) % 4, 1, 2); }
  if (shown >= 10) { g.fillStyle = '#9fd8ff'; g.fillRect(top[0] + 3, top[1] - 1 + (now / 55) % 5, 1, 2); }
  if (raw > .45 && raw < .62) { g.globalAlpha = 1 - (raw - .45) / .17; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(top[0] + 6 * fs, top[1] + 2, 1.6 + (raw - .45) * 12, 0, 7); g.fill(); g.globalAlpha = 1; }
  emoteIcon(g, '🔥', X - 6, Y - 40); K2.txt(String(shown), X + 4, Y - 40, shown >= 10 ? '#ff9a3a' : '#ffd23a', 8);
  if (raw > .45 && raw < .9 && shown > 0) { const u = (raw - .45) / .45; g.globalAlpha = 1 - u; K2.txt('+1', top[0] + 9 * fs, top[1] - 4 - u * 8, '#7fe07f', 6); g.globalAlpha = 1; }
  if (p === me) { const best = +(localStorage.getItem('dc_situpBest') || 0); if (shown > best) localStorage.setItem('dc_situpBest', shown); if (best && shown <= best) K2.txt('Rekor ' + best, X, Y - 48, '#cfe0ff', 5); else if (shown > best && best) K2.txt('YENİ REKOR!', X, Y - 48, '#7fe07f', 5); }
  if (held && em.cheer && Math.floor(t / 2600) % 2 === 0 && t % 2600 < 1300) bubble(g, em.cheer, X, Y - 52);
  K2.tag(4); K2.say(); return true;
}
function drawEmote4(g, p, em, look, X, Y, now) {
  const k = em.k, t = Date.now() - (em.t || 0), K2 = emoKit(g, p, look, X, Y, now);
  const L = X - 4.3, R = X + 4.3, S = Y - 11, side = p.dir === 1 ? -1 : 1, d0 = p.dir === 3 ? 3 : p.dir === 1 || p.dir === 2 ? p.dir : 0;
  switch (k) {
    case 'situp': return drawSitup(g, p, em, look, X, Y, now, false);
    case 'situp2': return drawSitup(g, p, em, look, X, Y, now, true);
    case 'holdfeet': {
      // diz çökmüş, iki eliyle aşağı bastırıyor
      const sp = K2.noArm(d0, 0); g.drawImage(sp, 0, 0, 32, 36, X - 8, Y - 18, 16, 18); g.fillStyle = look.pants || '#3d5a8a'; g.fillRect(X - 5, Y - 2, 10, 2);
      const push = Math.sin(now / 160) * .6; K2.arm([L, Y - 6], [L + 2 * side + 1, Y - 2 + push]); K2.arm([R, Y - 6], [R + 2 * side - 1, Y - 2 + push]);
      const cnt = Math.max(0, Math.floor((t - 450) / 1000) + 1);
      if (Math.floor(t / 1800) % 2 === 0) bubble(g, ['Hadi!', 'Bir daha!', `${cnt}!`, 'Pes etmek yok!', 'Yakıyor mu? 😏'][Math.floor(t / 3600) % 5], X, Y - 30);
      K2.tag(4); return true;
    }
    case 'cheers': {
      K2.body(d0); const clink = t > 650 && t < 1000, lift = Math.min(1, t / 500);
      const gx = X + side * (3 + lift * (clink ? 5 : 3.5)), gy = S - 4 - lift * 3;
      K2.arm([side > 0 ? L : R, S], [side > 0 ? L - .3 : R + .3, Y - 5.5]); K2.arm([side > 0 ? R : L, S], [gx - side * 1.5, gy + 2]);
      // ince belli çay bardağı
      g.fillStyle = '#eef6fa'; g.fillRect(gx - 1.5, gy - 3, 3, 1); g.fillRect(gx - 1, gy - 2, 2, 2); g.fillRect(gx - 1.5, gy, 3, 2); g.fillStyle = '#b8381c'; g.fillRect(gx - 1, gy - 2, 2, 1); g.fillRect(gx - 1, gy, 2, 2); g.fillStyle = '#c9a53e'; g.fillRect(gx - 2, gy + 2, 4, 1);
      if (clink) { g.fillStyle = '#ffe08a'; for (let i = 0; i < 5; i++) { const an = i / 5 * 6.28 + t / 90; g.fillRect(gx + side * 2 + Math.cos(an) * 3.5, gy - 2 + Math.sin(an) * 3.5, 1, 1); } }
      if (t > 900 && t < 2300) bubble(g, em.lead ? 'Şerefe! 🫖' : 'Afiyet olsun!', X, Y - 34);
      K2.tag(); return true;
    }
    case 'fistbump': {
      K2.body(d0); const q = Math.min(1, t / 380), boom = t > 380;
      const fx = (side > 0 ? R : L) + side * (1 + q * 5); K2.arm([side > 0 ? L : R, S], [side > 0 ? L - .3 : R + .3, Y - 5.5]); K2.arm([side > 0 ? R : L, S], [fx, S - 1]);
      if (boom && t < 1100) { const u = (t - 380) / 720; g.globalAlpha = 1 - u; g.fillStyle = '#ffb347'; for (let i = 0; i < 8; i++) { const an = i / 8 * 6.28; g.fillRect(fx + side * 2 + Math.cos(an) * (2 + u * 8), S - 1 + Math.sin(an) * (2 + u * 8), 1.5, 1.5); } g.globalAlpha = 1; }
      if (boom) K2.txt(t < 1100 ? 'BUM!' : '💥', X, Y - 30, '#ffd23a', 7);
      K2.tag(); return true;
    }
    case 'pillow': {
      const ph = ((t + (em.lead ? 0 : 450)) % 900) / 900, sw = ph < .5 ? ph * 2 : 2 - ph * 2, hit = ph > .45 && ph < .55;
      K2.body(d0, 0, hit ? -side : 0); const sx = side > 0 ? R : L, ang = -2.2 + sw * 2.6;
      const hx = sx + side * Math.cos(ang) * 6, hy = S + Math.sin(ang) * 6; K2.arm([side > 0 ? L : R, S], [side > 0 ? L - .3 : R + .3, Y - 5.5]); K2.arm([sx, S], [hx, hy]);
      g.save(); g.translate(hx + side * 3, hy - 1); g.rotate(ang * side * .5); g.fillStyle = OUTC; g.fillRect(-4.5, -3.5, 9, 7); g.fillStyle = em.lead ? '#f2d0e0' : '#d0e4f2'; g.fillRect(-3.5, -2.5, 7, 5); g.fillStyle = '#ffffff'; g.fillRect(-3, -2, 3, 1); g.restore();
      if (!em._f) em._f = [];
      if (hit && (!em._lh || now - em._lh > 300)) { em._lh = now; for (let i = 0; i < 4; i++) em._f.push({ x: hx + side * 5, y: hy, vx: (Math.random() - .5) * 14, vy: -Math.random() * 10, b: now }); }
      em._f = em._f.filter(f => now - f.b < 1400); for (const f of em._f) { const u = (now - f.b) / 1000; g.fillStyle = '#ffffff'; g.fillRect(f.x + f.vx * u + Math.sin(u * 8) * 1.5, f.y + f.vy * u + u * u * 12, 1.5, 1); }
      K2.tag(); if (Math.floor(now / 500) % 2) K2.icon('🪶'); return true;
    }
    case 'toss': {
      const q = Math.min(1, t / 300); K2.body(d0, 0, 0, -q); K2.arm([L, S - q], [L - 1 + q * 1, S - 4 - q * 6]); K2.arm([R, S - q], [R + 1 - q * 1, S - 4 - q * 6]);
      if (t > 250 && t < 1200) bubble(g, 'Hoppaa! 🎈', X, Y - 34); K2.tag(); return true;
    }
    case 'tossed': {
      const fl = Math.min(1, t / 1100), h = Math.sin(fl * Math.PI) * 30, spin = fl < 1 ? fl * Math.PI * 4 : 0, land = t > 1100 && t < 1500;
      g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X, Y, 5 - h / 10, 1.6, 0, 0, 7); g.fill();
      g.save(); g.translate(X, Y - 12 - h); g.rotate(spin); g.drawImage(charSpr(look, 0, 0), -8, -12, 16, 24); g.restore();
      if (land) { const u = (t - 1100) / 400; g.globalAlpha = 1 - u; g.fillStyle = '#e8e0c8'; g.fillRect(X - 6 - u * 5, Y - 1, 2, 1); g.fillRect(X + 5 + u * 5, Y - 1, 2, 1); g.globalAlpha = 1; }
      if (t > 1100) for (let i = 0; i < 3; i++) { const an = now / 180 + i * 2.1; K2.txt('★', X + Math.cos(an) * 8, Y - 26 + Math.sin(an) * 2.5, '#ffd23a', 6); }
      else if (t < 900) K2.txt('Aaaa!', X + 10, Y - 30 - h, '#fff', 6);
      K2.tag(t > 1100 ? 0 : 4); return true;
    }
    case 'snowball': {
      const win = em.w, q = Math.min(1, t / 520); K2.body(d0); K2.arm([side > 0 ? L : R, S], [side > 0 ? L - .3 : R + .3, Y - 5.5]);
      K2.arm([side > 0 ? R : L, S], t < 200 ? [(side > 0 ? R : L) - side * 3, S - 6] : [(side > 0 ? R : L) + side * 4, S - 3]);
      if (t > 200 && t < 720 && em.dx !== undefined) { const u = (t - 200) / 520, bx = X + em.dx * T * u, by = Y - 14 + em.dy * T * u - Math.sin(u * Math.PI) * 12; g.fillStyle = OUTC; g.beginPath(); g.arc(bx, by, 2.4, 0, 7); g.fill(); g.fillStyle = win ? '#ffffff' : '#5ab0f0'; g.beginPath(); g.arc(bx, by, 1.6, 0, 7); g.fill(); }
      K2.tag(); return true;
    }
    case 'splat': {
      const win = em.w, sh = t < 300 ? Math.sin(t / 25) * 1.2 : t > 600 ? Math.sin(now / 30) * .5 : 0; g.drawImage(charSpr(look, 0, 0), Math.round(X - 8 + sh), Y - 23, 16, 24);
      g.fillStyle = win ? '#ffffff' : '#7fc4ff'; if (win) { g.fillRect(X - 4 + sh, Y - 19, 8, 3); g.fillRect(X - 2 + sh, Y - 16, 3, 2); g.fillRect(X + 3 + sh, Y - 21, 2, 2); }
      else for (let i = 0; i < 4; i++) g.fillRect(X - 6 + i * 4 + sh, Y - 20 + ((now / 40 + i * 5) % 18), 1, 2);
      if (t < 1600) bubble(g, win ? 'Brrr! 🥶' : 'Sırılsıklam! 💦', X, Y - 34); K2.tag(); return true;
    }
    case 'serenade': {
      // keman çenenin altında (sap yukarı-ileri), yay öbür elde ileri geri
      K2.body(d0); const sw = Math.sin(now / 260), vx = X + side * 1.5, vy = Y - 13.5;
      const bx = X - side * (2.5 - sw * 3), by = Y - 9;
      K2.arm([side > 0 ? L : R, S], [bx, by]);
      g.save(); g.translate(vx, vy); g.scale(side, 1); g.rotate(-.38);
      g.fillStyle = OUTC; g.beginPath(); g.ellipse(-2, 0, 3.4, 2.8, 0, 0, 7); g.ellipse(2, 0, 2.9, 2.4, 0, 0, 7); g.fill(); g.fillRect(4, -1.1, 7.5, 2.2); g.fillRect(11, -1.8, 2.4, 3.6);
      g.fillStyle = '#b8541c'; g.beginPath(); g.ellipse(-2, 0, 2.6, 2.1, 0, 0, 7); g.ellipse(2, 0, 2.1, 1.7, 0, 0, 7); g.fill();
      g.fillStyle = '#e08a44'; g.fillRect(-3.6, -1.4, 2, .8); g.fillStyle = '#5a2a10'; g.fillRect(-.3, -1.6, .7, .9); g.fillRect(-.3, .7, .7, .9);
      g.fillStyle = '#1e140c'; g.fillRect(1, -.45, 10.4, .9); g.fillStyle = '#e8dcc0'; g.fillRect(-1.2, -1, .6, 2);
      g.fillStyle = '#4a2a12'; g.fillRect(11.4, -1.2, 1.6, 2.4);
      g.restore();
      // yay
      g.lineCap = 'round'; g.strokeStyle = OUTC; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx - side * 1.5, by + 1.2); g.lineTo(bx + side * 10, by - 4.5); g.stroke();
      g.strokeStyle = '#e8dcc0'; g.lineWidth = .7; g.beginPath(); g.moveTo(bx - side * 1, by + .9); g.lineTo(bx + side * 9.6, by - 4.3); g.stroke(); g.lineCap = 'butt';
      // öbür el sapta
      const nx = vx + side * 10 * Math.cos(.38), ny = vy - 10 * Math.sin(.38);
      K2.arm([side > 0 ? R : L, S], [nx, ny + .5]);
      for (let i = 0; i < 3; i++) { const u = ((now / 1500) + i / 3) % 1; g.globalAlpha = 1 - u; emoteIcon(g, i % 2 ? '🎶' : '🎵', X + side * (8 + u * 14), Y - 22 - u * 12 + Math.sin(u * 9) * 2); } g.globalAlpha = 1;
      K2.tag(); return true;
    }
    case 'swoon': {
      const sway = Math.sin(now / 400) * .12; g.save(); g.translate(X, Y - 1); g.rotate(sway); g.drawImage(charSpr({ ...look, blush: true }, 0, 0), -8, -22, 16, 24); g.restore();
      for (let i = 0; i < 3; i++) { const u = ((now / 1700) + i / 3) % 1; g.globalAlpha = 1 - u; emoteIcon(g, '💕', X - 6 + i * 6, Y - 26 - u * 14); } g.globalAlpha = 1;
      K2.tag(); return true;
    }
  }
  return false;
}
const _drawEmote2F = drawEmote2;
drawEmote2 = function (g, p, em, look, X, Y, now) { return drawEmote4(g, p, em, look, X, Y, now) || _drawEmote2F(g, p, em, look, X, Y, now); };

// ---------------- başlatma ----------------
const _setEmoteF = setEmote;
setEmote = function (k) {
  if (k === 'situp') { $('emoteMenu').classList.add('hidden'); if (me.faint) return; if (me.emote && (me.emote.k === 'carried' || me.emote.k === 'carry')) return _setEmoteF(k); me.dir = me.dir === 1 ? 1 : 2; me.emote = { k: 'situp', t: Date.now() }; return; }
  if (!NEW_SOC3.has(k)) return _setEmoteF(k);
  $('emoteMenu').classList.add('hidden'); if (me.faint) return;
  if (me.emote && (me.emote.k === 'carried' || me.emote.k === 'carry')) return toast('Önce kucaktan inin');
  const o = nearFriend(k === 'snowball' ? 6 : k === 'serenade' ? 3.5 : 2.2);
  if (!o) return toast(Object.keys(others).length ? `${EMOTES[k].e} Bunun için arkadaşına yaklaş` : `${EMOTES[k].e} Bu ifade için arkadaşının oyuna katılması gerek`);
  faceTo(o); const t = Date.now(); if (me.dir === 0 || me.dir === 3) me.dir = o.x < me.x ? 1 : 2;
  if (k === 'cheers') { me.emote = { k, t, lead: 1 }; ixSend(o.id, { k: 'cheers' }); setTimeout(() => sfx('tek', .5), 700); }
  else if (k === 'fistbump') { me.emote = { k, t }; ixSend(o.id, { k: 'fb' }); setTimeout(() => { sfx('hit', .4); vibrate(30); }, 380); }
  else if (k === 'pillow') { me.emote = { k, t, lead: 1 }; ixSend(o.id, { k: 'pillow' }); toast('🪶 Yastık savaşı!'); }
  else if (k === 'situp2') { ixSend(o.id, { k: 'holdReq' }); toast(`🦶 ${o.name} ayaklarını tutarsa mekiğe başlayacaksın…`); }
  else if (k === 'toss') { me.emote = { k, t }; ixSend(o.id, { k: 'toss' }); sfx('whoosh'); }
  else if (k === 'snowball') { const w = winterNow(); me.emote = { k, t, w, dx: o.x - me.x, dy: o.y - me.y }; sfx('whoosh', .5); setTimeout(() => ixSend(o.id, { k: 'snow', w }), 700); }
  else if (k === 'serenade') { me.emote = { k, t }; ixSend(o.id, { k: 'ser' }); toast(`🎻 ${o.name} için serenat yapıyorsun!`); }
};
const _onIxF = onIx;
onIx = function (m) {
  const o = others[m.from], busy = me.faint || me.sleep || (me.emote && (me.emote.k === 'carried' || me.emote.k === 'carry' || me.emote.k === 'arm'));
  const face = () => { if (o) { faceTo(o); if (me.dir === 0 || me.dir === 3) me.dir = o.x < me.x ? 1 : 2; } }, t = Date.now(), who = String(m.fname || 'Arkadaşın').slice(0, 20);
  switch (m.k) {
    case 'cheers': if (busy) return; face(); me.emote = { k: 'cheers', t }; setTimeout(() => sfx('tek', .5), 700); return;
    case 'fb': if (busy) return; face(); me.emote = { k: 'fistbump', t }; setTimeout(() => { sfx('hit', .4); vibrate(30); }, 380); return;
    case 'pillow': if (busy) return; face(); me.emote = { k: 'pillow', t }; toast(`🪶 ${who} yastıkla saldırdı!`); return;
    case 'holdReq': if (busy) { ixSend(m.from, { k: 'no' }); return; } ixAsk(`🦶 ${who} mekik çekecek. Ayaklarını tutar mısın?`, ok => { if (ok) { face(); me.emote = { k: 'holdfeet', t: Date.now() }; ixSend(m.from, { k: 'holdOk' }); } else ixSend(m.from, { k: 'no' }); }); return;
    case 'holdOk': { me.dir = o && o.x < me.x ? 1 : 2; me.emote = { k: 'situp2', t, cheer: `${who} tutuyor 💪` }; toast(`🦶 ${who} ayaklarını tutuyor, başla!`); return; }
    case 'toss': if (busy) return; face(); me.emote = { k: 'tossed', t }; vibrate(60); setTimeout(() => { sfx('hit', .5); shake(2); }, 1100); toast(`🎈 ${who} seni havaya attı!`); return;
    case 'snow': if (busy) return; me.dir = 0; me.emote = { k: 'splat', t, w: m.w }; sfx('hurt', .4); vibrate(50); toast(m.w ? `❄️ ${who} sana kartopu attı!` : `💦 ${who} sana su balonu attı!`); return;
    case 'ser': if (busy) return; face(); me.emote = { k: 'swoon', t }; toast(`🎻 ${who} sana keman çalıyor! 💕`); return;
  }
  return _onIxF(m);
};
// menü açılınca mevsime göre yeniden kur (kartopu / su balonu)
const _toggleEmotes3 = toggleEmotes;
toggleEmotes = function () { const m = $('emoteMenu'); if (m.classList.contains('hidden')) buildEmoteMenu(); return _toggleEmotes3(); };
$('emoteBtn') && ($('emoteBtn').onclick = () => toggleEmotes());
