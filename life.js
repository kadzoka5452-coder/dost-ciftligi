'use strict';
/* =========================================================
   Yaşam: ifadeler ve arkadaş etkileşimleri, Stardew tarzı
   balık tutma, uykusuzluk ve gün sonu ekranı, oda oda evler,
   han içecekleri, Savaşçı Bahattin ve avcılık görevleri
   ========================================================= */

// ---------------- Ev eşyaları ----------------
Object.assign(PDEF, {
  fridge: { fw: 1, fh: 1, solid: 1 }, kcounter: { fw: 1, fh: 1, solid: 1 }, sink: { fw: 1, fh: 1, solid: 1 },
  tub: { fw: 2, fh: 1, solid: 1 }, toilet: { fw: 1, fh: 1, solid: 1 }, dresser: { fw: 2, fh: 1, solid: 1 },
  nightstand: { fw: 1, fh: 1, solid: 1 }, flamp: { fw: 1, fh: 1, solid: 1, light: [8, -26, 44] },
  piano: { fw: 2, fh: 1, solid: 1 }, washer: { fw: 1, fh: 1, solid: 1 },
});

function buildLife() {
  const D = (k, w, h, fn) => { PSPR[k] = mk(w, h, fn, OUTC); };
  D('fridge', 16, 30, g => { sR(g, 1, 1, 14, 28, '#e8eef2'); sR(g, 1, 1, 14, 2, '#ffffff'); sR(g, 1, 11, 14, 1, '#a8b4bc'); sR(g, 13, 1, 2, 28, '#c8d2d8'); sR(g, 11, 4, 1, 5, '#8a96a0'); sR(g, 11, 14, 1, 8, '#8a96a0'); sR(g, 3, 4, 3, 3, '#f4d03f'); sR(g, 6, 6, 3, 3, '#e74c3c'); sR(g, 3, 15, 4, 5, '#f6f0e2'); sR(g, 4, 16, 2, 1, '#888'); sR(g, 4, 18, 2, 1, '#888'); });
  D('kcounter', 16, 22, g => { sR(g, 0, 6, 16, 15, '#b07a42'); sR(g, 0, 6, 16, 3, '#e8e0d0'); sR(g, 0, 9, 16, 1, '#8a5a2e'); sR(g, 2, 11, 12, 4, '#9b6534'); sR(g, 7, 12, 2, 1, '#f1c40f'); sR(g, 2, 16, 12, 4, '#9b6534'); sR(g, 7, 17, 2, 1, '#f1c40f'); sE(g, 4, 4, 2.5, 2, '#e74c3c'); sE(g, 8, 4, 2, 2, '#f08a24'); sR(g, 11, 0, 3, 6, '#7fb8d8'); sR(g, 11, 0, 3, 1, '#c0392b'); });
  D('sink', 16, 22, g => { sR(g, 0, 6, 16, 15, '#c8d2d8'); sR(g, 0, 6, 16, 3, '#f2f6f8'); sR(g, 3, 7, 10, 2, '#7fa8c0'); sR(g, 7, 1, 2, 6, '#9aa6ae'); sR(g, 7, 1, 4, 2, '#9aa6ae'); sR(g, 2, 11, 12, 8, '#aeb8c0'); sR(g, 7, 14, 2, 1, '#6a747c'); });
  D('tub', 32, 22, g => { sR(g, 1, 6, 30, 13, '#f2f6f8'); sR(g, 1, 6, 30, 2, '#ffffff'); sR(g, 3, 8, 26, 5, '#9fd8f5'); sR(g, 3, 8, 26, 1, '#d8f0ff'); sR(g, 3, 19, 3, 3, '#c9a53e'); sR(g, 26, 19, 3, 3, '#c9a53e'); sR(g, 26, 0, 2, 7, '#9aa6ae'); sR(g, 23, 0, 5, 2, '#9aa6ae'); for (const [x, y] of [[8, 6], [12, 5], [16, 6], [20, 5]]) sE(g, x, y, 1.8, 1.8, '#ffffff'); sE(g, 11, 10, 2, 1.6, '#f4d03f'); sR(g, 12, 9, 1, 1, '#f08a24'); });
  D('toilet', 14, 22, g => { sR(g, 2, 1, 10, 9, '#f2f6f8'); sR(g, 2, 1, 10, 2, '#ffffff'); sR(g, 9, 4, 2, 1, '#9aa6ae'); sE(g, 7, 14, 6, 4, '#f2f6f8'); sE(g, 7, 13, 4.5, 2.5, '#bcd2dc'); sR(g, 4, 16, 6, 5, '#e8eef2'); });
  D('dresser', 32, 26, g => { sR(g, 1, 8, 30, 17, '#8a5a2e'); sR(g, 1, 8, 30, 2, '#a8703c'); for (const y of [11, 16, 21]) { sR(g, 3, y, 26, 4, '#9b6534'); sR(g, 14, y + 1, 4, 1, '#f1c40f'); } sE(g, 6, 5, 3, 3, '#3d6fc4'); sR(g, 5, 0, 2, 3, '#5aae3b'); sR(g, 12, 2, 8, 6, '#c9a53e'); sR(g, 13, 3, 6, 4, '#bfe4f5'); sR(g, 23, 4, 5, 4, '#c0392b'); sR(g, 23, 4, 5, 1, '#e74c3c'); });
  D('nightstand', 14, 22, g => { sR(g, 1, 9, 12, 12, '#9b6534'); sR(g, 1, 9, 12, 2, '#c48a52'); sR(g, 3, 13, 8, 3, '#7a4a24'); sR(g, 6, 14, 2, 1, '#f1c40f'); sR(g, 5, 4, 2, 5, '#c9a53e'); sP(g, [2, 5, 10, 5, 8, 0, 4, 0], '#f6e7b0'); sR(g, 9, 7, 3, 2, '#3a3a44'); });
  D('flamp', 12, 30, g => { sR(g, 5, 8, 2, 20, '#3a3a44'); sE(g, 6, 28, 4, 1.5, '#3a3a44'); sP(g, [1, 9, 11, 9, 9, 1, 3, 1], '#f6e7b0'); sR(g, 1, 8, 10, 1, '#d8c890'); });
  D('piano', 32, 30, g => { sR(g, 1, 4, 30, 22, '#2a1d14'); sR(g, 1, 4, 30, 2, '#4a3424'); sR(g, 2, 15, 28, 5, '#f6f0e2'); for (let x = 4; x < 30; x += 3) sR(g, x, 15, 1, 5, '#999'); for (let x = 5; x < 28; x += 6) { sR(g, x, 15, 2, 3, '#1d1d1d'); sR(g, x + 3, 15, 2, 3, '#1d1d1d'); } sR(g, 3, 26, 3, 4, '#2a1d14'); sR(g, 26, 26, 3, 4, '#2a1d14'); sR(g, 10, 6, 12, 7, '#f6f0e2'); for (let i = 0; i < 4; i++) sR(g, 11, 7 + i * 1.5, 10, .7, '#666'); sE(g, 27, 3, 2, 2, '#e8bf62'); });
  D('washer', 16, 24, g => { sR(g, 1, 3, 14, 20, '#e8eef2'); sR(g, 1, 3, 14, 4, '#c8d2d8'); sR(g, 10, 4, 3, 2, '#5aae3b'); sE(g, 8, 15, 5, 5, '#6a747c'); sE(g, 8, 15, 4, 4, '#9fd8f5'); sE(g, 7, 14, 1.5, 1.5, '#ffffff'); });
  D('w_mirror', 12, 14, g => { sE(g, 6, 7, 5.5, 6.5, '#c9a53e'); sE(g, 6, 7, 4.3, 5.3, '#bfe4f5'); sL(g, 4, 4, 6, 2, 1, '#ffffff'); });
  D('w_towel', 12, 14, g => { sR(g, 0, 1, 12, 2, '#9aa6ae'); sR(g, 2, 3, 8, 10, '#e86a8a'); sR(g, 2, 9, 8, 1, '#ffffff'); sR(g, 2, 11, 8, 1, '#ffffff'); });
  // han içecekleri ve yiyecekleri
  const cup = (fill, foam, steam) => mk(16, 16, g => { sR(g, 4, 5, 8, 9, '#f6f0e2'); sR(g, 12, 7, 2, 4, '#f6f0e2'); sR(g, 5, 6, 6, 3, fill); if (foam) sR(g, 5, 6, 6, 1, foam); sE(g, 8, 14.5, 5.5, 1.2, '#d8ccb4'); if (steam) { sR(g, 6, 0, 1, 3, '#ffffffaa'); sR(g, 9, 1, 1, 3, '#ffffffaa'); } });
  ICON.bcay = mk(16, 16, g => { sE(g, 8, 14.5, 5, 1.3, '#c9a53e'); sP(g, [5, 3, 11, 3, 9.5, 8, 11, 14, 5, 14, 6.5, 8], '#eef6fa'); sP(g, [5.6, 5, 10.4, 5, 9, 8, 10.4, 13, 5.6, 13, 7, 8], '#b8381c'); sR(g, 6, 5, 4, 1, '#d8603a'); sR(g, 6, 9, 1, 3, '#ffffff99'); sR(g, 7, 0, 1, 2, '#ffffff88'); sR(g, 9, 1, 1, 2, '#ffffff66'); });
  ICON.kahve = cup('#4a2a16', '#b8875a', 1);
  ICON.salep = cup('#f2e6d0', '#b07a42', 1);
  ICON.bira = mk(16, 16, g => { sR(g, 4, 5, 8, 10, '#f0b030'); sR(g, 4, 2, 8, 4, '#ffffff'); sE(g, 5, 3, 2, 1.6, '#ffffff'); sE(g, 10, 2.5, 2, 1.6, '#ffffff'); sR(g, 12, 7, 2, 6, '#d8e8f0'); sR(g, 5, 7, 1, 7, '#ffd870'); for (const [x, y] of [[7, 9], [9, 12], [8, 7]]) sR(g, x, y, 1, 1, '#fff6c0'); });
  ICON.ayran = mk(16, 16, g => { sP(g, [4, 3, 12, 3, 11, 15, 5, 15], '#f6f6f2'); sR(g, 4, 3, 8, 2, '#ffffff'); sR(g, 5, 8, 6, 2, '#3d6fc4'); sE(g, 7, 3, 1.5, 1, '#e8e8e0'); });
  ICON.limonata = mk(16, 16, g => { sP(g, [4, 4, 12, 4, 11, 15, 5, 15], '#f8ec80'); sR(g, 4, 4, 8, 1, '#fffbd0'); sE(g, 11, 4, 2.5, 2.5, '#f4d03f'); sR(g, 9, 0, 1, 9, '#e74c3c'); sR(g, 6, 8, 2, 2, '#ffffffcc'); });
  ICON.tost = mk(16, 16, g => { sP(g, [1, 10, 8, 3, 15, 10, 8, 15], '#c8904a'); sP(g, [2, 10, 8, 4, 14, 10, 8, 14], '#f0c070'); for (const [x, y] of [[6, 9], [9, 8], [8, 11]]) sR(g, x, y, 2, 1, '#a06a2a'); sR(g, 3, 10, 10, 1, '#f4d03f'); });
  ICON.lahmacun = mk(16, 16, g => { sE(g, 8, 8, 7.5, 6.5, '#e0b070'); sE(g, 8, 8, 6, 5, '#c0392b'); for (const [x, y] of [[5, 7], [9, 6], [11, 9], [7, 10], [8, 8]]) sR(g, x, y, 1, 1, '#7a2a1a'); sR(g, 5, 5, 2, 1, '#5aae3b'); sR(g, 10, 10, 2, 1, '#5aae3b'); sR(g, 9, 4, 2, 1, '#5aae3b'); });
  ICON.iksir = mk(16, 16, g => { sR(g, 6, 0, 4, 3, '#a0683a'); sR(g, 7, 3, 2, 3, '#d8e8f0'); sE(g, 8, 11, 5.5, 4.5, '#d8e8f0'); sE(g, 8, 11.5, 4.3, 3.4, '#e8304a'); sE(g, 6.3, 10, 1, 1, '#ffffff'); });
}

// ---------------- Han menüsü ve yeni eşyalar ----------------
const HUNT_SHOP = ['ok', 'iksir', 'w_dg2', 'w_sw2', 'w_sw3', 'w_bow2', 'w_bow3', 'a_h2', 'a_c2', 'a_b2', 'a_h3', 'a_c3', 'r_pow', 'r_regen', 'r_luck'];
const HUNT_PRICE = { w_sw3: 4500, w_bow3: 6000, a_h3: 3800, a_c3: 5400, r_pow: 2500, r_regen: 3000, r_luck: 2000 };
const HUNT_LOOT = ['jel', 'kanat', 'kabuk', 'kemik', 'kor', 'copper', 'iron', 'gold', 'gem', 'elmas', 'coal'];
function lifeItems() {
  Object.assign(IT, {
    bcay: { n: 'Bardak Çay', e: '🫖', food: 8, price: 19, d: 'İnce belli bardakta tavşan kanı çay. +8 enerji.' },
    kahve: { n: 'Türk Kahvesi', e: '☕', food: 15, price: 40, d: '+15 enerji · 2 dakika %25 daha hızlı yürürsün.' },
    bira: { n: 'Bira', e: '🍺', food: 12, price: 60, d: '+12 enerji · Bir süre başın döner, yalpalarsın. Hık!' },
    ayran: { n: 'Ayran', e: '🥛', food: 25, price: 30, d: 'Köpüklü yayık ayranı. +25 enerji.' },
    salep: { n: 'Salep', e: '☕', food: 35, price: 50, d: 'Tarçınlı sıcak salep. +35 enerji.' },
    limonata: { n: 'Limonata', e: '🍋', food: 22, price: 35, d: 'Buz gibi ev limonatası. +22 enerji, 1 dakika hızlanırsın.' },
    tost: { n: 'Kaşarlı Tost', e: '🥪', food: 45, price: 70, d: 'Çıtır kaşarlı tost. +45 enerji.' },
    lahmacun: { n: 'Lahmacun', e: '🍕', food: 65, price: 95, d: 'İncecik, bol yeşillikli. +65 enerji.' },
    iksir: { n: 'Can İksiri', e: '🧪', food: 5, heal: 60, price: 150, d: 'Savaşçı Bahattin\'in iksiri. +60 can.' },
  });
  extendCrops(); lifeItems2(); storyItems(); fishDbItems(); bossItems(); poiItems(); romanceItems();
  INN_LIST.push('bcay', 'kahve', 'bira', 'ayran', 'salep', 'limonata', 'tost', 'lahmacun');
  for (const [k, w] of Object.entries(WEAPONS)) { if (!IT[k]) continue; if (!IT[k].price && HUNT_PRICE[k]) IT[k].price = HUNT_PRICE[k]; if (!IT[k].sell) IT[k].sell = Math.round((IT[k].price || w.dmg * 120) / 4); }
  for (const k of Object.keys(ARMOR)) if (IT[k] && !IT[k].price && HUNT_PRICE[k]) { IT[k].price = HUNT_PRICE[k]; IT[k].sell = Math.round(HUNT_PRICE[k] / 4); }
}
const buffs = { spd: 0, spdUntil: 0, drunkUntil: 0, hic: 0 };
function buffSpd() { return Date.now() < buffs.spdUntil ? buffs.spd : 0; }
function drunk() { return Date.now() < buffs.drunkUntil; }
function drinkFx(id) {
  if (id === 'kahve') { buffs.spd = .25; buffs.spdUntil = Date.now() + 120000; toast('☕ Kahve çarptı! 2 dakika daha hızlısın'); }
  else if (id === 'limonata') { buffs.spd = Math.max(buffSpd(), .15); buffs.spdUntil = Math.max(buffs.spdUntil, Date.now() + 60000); }
  else if (id === 'bira') { buffs.drunkUntil = Date.now() + 45000; setTimeout(() => toast('🍺 Hık! Başın biraz döndü…'), 600); }
}
const USE_ANIM = new Set(['✋', '🍽️', '📍', '🌱', '🟤', '🛡️']);

// ---------------- Enerji: boşa alet sallamak enerji harcamaz ----------------
function canTill(m, x, y) { return canTillAny(m, x, y); }

// ---------------- İfadeler ----------------
Object.assign(EMOTES, {
  happy: { e: '😊', n: 'Mutlu', dur: 3000 }, surprised: { e: '😮', n: 'Şaşkın', dur: 2500 }, scared: { e: '😱', n: 'Korkmuş', dur: 3000 },
  sad: { e: '😔', n: 'Üzgün', dur: 4000 }, question: { e: '🤔', n: 'Sorgula', dur: 3000 },
  pushup: { e: '💪', n: 'Şınav', dur: 10000 }, situp: { e: '🔥', n: 'Mekik', dur: 10000 }, handstand: { e: '🤸', n: 'Amuda kalk', dur: 6000 },
  carry: { e: '👰', n: 'Kucağına al', keep: 1 }, carried: { e: '💕', n: '', keep: 1 }, punch: { e: '👊', n: 'Şakadan vur', dur: 700 }, dizzy: { e: '💫', n: '', dur: 1800 },
  prank: { e: '🤡', n: 'Şaka yap', dur: 2500 }, tickled: { e: '😂', n: '', dur: 2600 }, blush: { e: '😳', n: '', dur: 2600 },
  boo: { e: '👻', n: 'Korkut', dur: 1300 }, halay: { e: '🪘', n: 'Halay', dur: 15000 }, arm: { e: '💪', n: 'Bilek güreşi', keep: 1 },
});
Object.assign(EMOTES, { passout: { e: '😵', n: '', keep: 1 } });
const EMO_CAT = { mood: ['laugh', 'happy', 'love', 'surprised', 'scared', 'sad', 'cry', 'angry', 'question', 'wave'], move: ['sit', 'lie', 'dance', 'pushup', 'situp', 'handstand'], social: ['hug', 'carry', 'punch', 'prank', 'boo', 'halay', 'arm'] };
const SOCIAL = new Set(EMO_CAT.social);
function buildEmoteMenu() {
  const em = $('emoteMenu'); em.innerHTML = '';
  for (const [cat, title] of [['mood', '😊 Duygular'], ['move', '🤸 Hareketler'], ['social', '🤝 Arkadaşınla']]) {
    const h = document.createElement('div'); h.className = 'emoH'; h.textContent = title; em.appendChild(h);
    for (const k of EMO_CAT[cat]) { const v = EMOTES[k], b = document.createElement('button'); b.innerHTML = `<span>${v.e}</span>${v.n}`; b.onclick = () => setEmote(k); em.appendChild(b); }
  }
}
function nearFriend(r) { let best = null, bd = r; for (const o of Object.values(others)) if (o.map === me.map && !o.faint) { const d = Math.hypot(o.x - me.x, o.y - me.y); if (d < bd) { bd = d; best = o; } } return best; }
function faceTo(o) { const dx = o.x - me.x, dy = o.y - me.y; me.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
function setEmote(k) {
  $('emoteMenu').classList.add('hidden');
  if (me.faint) return;
  if (me.emote && me.emote.k === 'carried') return toast('Önce kucaktan in (yürümeye çalış)');
  if (me.emote && me.emote.k === 'carry') { ixSend(me.emote.with, { k: 'carryEnd' }); me.emote = null; if (k === 'carry') return toast('Arkadaşını yere indirdin'); }
  if (SOCIAL.has(k)) {
    const o = nearFriend(k === 'halay' ? 5 : 1.9);
    if (!o) return toast(Object.keys(others).length ? `${EMOTES[k].e} Bunun için arkadaşına yaklaş` : `${EMOTES[k].e} Bu etkileşim için arkadaşının oyuna katılması gerek`);
    faceTo(o);
    if (k === 'hug') { me.emote = { k, t: Date.now(), with: o.id }; ixSend(o.id, { k: 'hug' }); return; }
    if (k === 'carry') { ixSend(o.id, { k: 'carryReq' }); return toast(`💕 ${o.name} kabul ederse kucağına alacaksın…`); }
    if (k === 'punch') { me.emote = { k, t: Date.now() }; sfx('whoosh'); setTimeout(() => ixSend(o.id, { k: 'punch' }), 180); return; }
    if (k === 'prank') { me.emote = { k: 'prank', t: Date.now() }; ixSend(o.id, { k: 'prank', v: Math.random() < .5 ? 'tickle' : 'fart' }); return; }
    if (k === 'boo') { me.emote = { k, t: Date.now() }; ixSend(o.id, { k: 'boo' }); return; }
    if (k === 'halay') { me.dir = 0; me.emote = { k, t: Date.now(), lead: 1 }; for (const f of Object.values(others)) if (f.map === me.map && Math.hypot(f.x - me.x, f.y - me.y) < 6) ixSend(f.id, { k: 'halayReq' }); toast('🪘 Halay başladı! Arkadaşın katılabilir'); return; }
    if (k === 'arm') { if (aw) return; ixSend(o.id, { k: 'armReq' }); return toast(`💪 ${o.name} arkadaşına bilek güreşi teklif edildi…`); }
  }
  if (k === 'lie' || k === 'sit' || k === 'pushup' || k === 'situp' || k === 'handstand') me.dir = 0;
  me.emote = { k, t: Date.now() };
}

// halay sırası: mendilli baş en sağda, katılanlar soluna yan yana dizilir
function halayLine(lead) {
  const lx = lead.rx ?? lead.x, ly = lead.ry ?? lead.y, used = [me, ...Object.values(others)].filter(p => p !== lead && p !== me && p.map === me.map && p.emote && p.emote.k === 'halay').map(p => Math.round((lx - (p.rx ?? p.x)) / .95));
  for (let n = 1; n < 8; n++) { if (used.includes(n)) continue; const nx = lx - n * .95; if (!collides(nx, ly)) { me.x = nx; me.y = ly; return; } }
  faceTo(lead);
}
// bayılma: sendeler, yıldızlar döner, yere yığılır
function drawFall(g, look, X, Y, t, now) {
  const spr = charSpr(look, 0, 0);
  if (t < 900) { const w = Math.sin(t / 85) * .16 * Math.min(1, t / 300); g.save(); g.translate(X, Y); g.rotate(w); g.drawImage(spr, -8, -24, 16, 24); g.restore(); for (let i = 0; i < 3; i++) { const a = now / 160 + i * 2.1; emoteIcon(g, '⭐', X + Math.cos(a) * 9, Y - 26 + Math.sin(a) * 3); } return; }
  const q = Math.min(1, (t - 900) / 380), e = q * q, bounce = q >= 1 ? Math.max(0, Math.sin((t - 1280) / 90) * 2 * Math.exp(-(t - 1280) / 160)) : 0;
  g.save(); g.translate(X + 12 * e, Y - bounce); g.rotate(-Math.PI / 2 * e); g.drawImage(spr, -8, -24, 16, 24); g.restore();
  if (q >= 1) emoteIcon(g, '💫', X - 10, Y - 12 + Math.sin(now / 400) * 2);
}

// ---------------- Arkadaş etkileşimleri (ağ) ----------------
function ixSend(to, m) {
  m.from = me.id; m.fname = me.name;
  if (role === 'host') pfrIx(m, to);
  if (role === 'host') { if (to === me.id) onIx(m); else { const c = conns.find(c => c.peer === to); c && c.open && c.send({ t: 'ix', m }); } }
  else if (hostConn && hostConn.open) hostConn.send({ t: 'ixr', to, m });
}
function ixRoute(d) { pfrIx(d.m, d.to); if (d.to === 'host') onIx(d.m); else { const c = conns.find(c => c.peer === d.to); c && c.open && c.send({ t: 'ix', m: d.m }); } }
function onIx(m) {
  const from = m.from, who = String(m.fname || 'Arkadaşın').slice(0, 20), o = others[from];
  if ((me.faint || me.sleep) && /Req$/.test(m.k)) { ixSend(from, { k: 'no' }); return; }
  switch (m.k) {
    case 'hug': if (o) faceTo(o); me.emote = { k: 'hug', t: Date.now(), with: from }; break;
    case 'carryReq': ixAsk(`💕 ${who} seni kucağına almak istiyor!`, ok => { if (ok) { if (fish) { fish = null; endFishGame(false, true); } me.emote = { k: 'carried', t: Date.now(), by: from }; ixSend(from, { k: 'carryOk' }); } else ixSend(from, { k: 'no' }); }); break;
    case 'carryOk': me.emote = { k: 'carry', t: Date.now(), with: from }; toast(`👰 ${who} kucağında! İndirmek için ifadelerden tekrar "Kucağına al"`); break;
    case 'carryEnd': if (me.emote && (me.emote.k === 'carried' || me.emote.k === 'carry')) { me.emote = null; toast(m.self ? `${who} kucağından indi` : 'Yere indirildin'); } break;
    case 'punch': {
      if (o) { const dx = me.x - o.x, dy = me.y - o.y, d = Math.hypot(dx, dy) || 1; for (let s = 0; s < 8; s++) { const nx = me.x + dx / d * .09, ny = me.y + dy / d * .09; if (!collides(nx, me.y)) me.x = nx; if (!collides(me.x, ny)) me.y = ny; } }
      if (me.emote && me.emote.k === 'carried') break;
      me.emote = { k: 'dizzy', t: Date.now() }; sfx('hit'); shake(3); vibrate(90); toast(`👊 ${who} sana şakadan vurdu!`); break;
    }
    case 'prank': if (m.v === 'tickle') { me.emote = { k: 'tickled', t: Date.now() }; toast(`🤣 ${who} seni gıdıkladı!`); } else { me.emote = { k: 'blush', t: Date.now() }; toast(`🤡 ${who} altına osuruk minderi koydu!`); } break;
    case 'boo': me.emote = { k: 'scared', t: Date.now(), jump: 1 }; vibrate(120); sfx('hurt', .5); shake(1.5); toast(`👻 ${who} seni korkuttu!`); break;
    case 'halayReq': ixAsk(`🪘 ${who} halaya başladı! Katılıyor musun?`, ok => { if (ok) { if (o) halayLine(o); me.dir = 0; me.emote = { k: 'halay', t: Date.now() }; } }); break;
    case 'armReq': if (aw) { ixSend(from, { k: 'no' }); break; } ixAsk(`💪 ${who} sana bilek güreşi teklif ediyor!`, ok => { if (ok && !aw) { ixSend(from, { k: 'armOk' }); startAW(from, who, false); } else ixSend(from, { k: 'no' }); }); break;
    case 'armOk': if (!aw) startAW(from, who, true); break;
    case 'awTap': if (aw && aw.with === from) aw.theirs = m.n; break;
    case 'awEnd': if (aw && aw.with === from) endAW(m.win === me.id); break;
    case 'no': toast(`🙅 ${who} kabul etmedi`); break;
  }
}
function ixAsk(text, cb) {
  let d = $('ixAsk'); if (!d) { d = document.createElement('div'); d.id = 'ixAsk'; d.className = 'wood'; document.body.appendChild(d); }
  d.innerHTML = ''; const t = document.createElement('div'); t.className = 't'; t.textContent = text;
  const y = document.createElement('button'), n = document.createElement('button'); y.textContent = '✅ Kabul'; n.textContent = '❌ Hayır';
  let done = false; const fin = ok => { if (done) return; done = true; d.classList.add('hidden'); cb(ok); };
  y.onclick = () => fin(true); n.onclick = () => fin(false);
  const row = document.createElement('div'); row.className = 'b'; row.append(y, n); d.append(t, row);
  d.classList.remove('hidden'); sfx('pickup'); vibrate(60); setTimeout(() => fin(false), 15000);
}

// ---------------- Bilek güreşi ----------------
let aw = null;
function startAW(withId, name, lead) {
  const o = others[withId]; if (o) faceTo(o);
  me.emote = { k: 'arm', t: Date.now(), with: withId };
  aw = { with: withId, name, lead, mine: 0, theirs: 0, t0: performance.now(), over: 0 };
  let d = $('awBox');
  if (!d) {
    d = document.createElement('div'); d.id = 'awBox'; d.className = 'modal dyn hidden';
    d.innerHTML = '<div class="card center"><h2>💪 Bilek Güreşi</h2><div class="awNames"><span id="awMe"></span><span id="awThem"></span></div><div class="awBar"><div id="awFill"></div><div id="awMark">✊</div></div><button id="awTap" class="big">💪 BAS BAS BAS!</button><p class="hint" id="awHint"></p></div>';
    document.body.appendChild(d); $('awTap').addEventListener('pointerdown', e => { e.preventDefault(); awTap(); });
  }
  $('awMe').textContent = '🙂 ' + me.name; $('awThem').textContent = name + ' 😤'; $('awHint').textContent = 'Butona (ya da E\'ye) olabildiğince hızlı bas!'; $('awTap').disabled = false;
  d.classList.remove('hidden'); awDraw();
}
function awTap() { if (!aw || aw.over) return; aw.mine++; ixSend(aw.with, { k: 'awTap', n: aw.mine }); sfx('tek', .4); vibrate(8); awDraw(); }
const awPos = () => Math.max(-1, Math.min(1, (aw.mine - aw.theirs) / 30));
function awDraw() { if (!aw) return; const p = awPos(); $('awMark').style.left = (50 + p * 45) + '%'; $('awFill').style.width = (50 + p * 50) + '%'; }
function awTick() {
  if (!aw || aw.over) return; awDraw();
  if (!others[aw.with]) { endAW(null); return; }
  if (aw.lead) { const p = awPos(), el = (performance.now() - aw.t0) / 1000; if (Math.abs(p) >= 1 || el > 20) { const win = p >= 0 ? me.id : aw.with; ixSend(aw.with, { k: 'awEnd', win }); endAW(win === me.id); } }
}
function endAW(won) {
  if (!aw || aw.over) return; aw.over = 1; $('awTap').disabled = true;
  $('awHint').textContent = won === null ? 'Rakibin ayrıldı.' : won ? '🏆 KAZANDIN! Kolun demir gibi!' : '😵 Kaybettin… Bir dahakine!';
  if (won) { sfx('catch'); me.emote = { k: 'happy', t: Date.now() }; } else if (won === false) { sfx('hurt', .4); me.emote = { k: 'sad', t: Date.now() }; } else me.emote = null;
  setTimeout(() => { $('awBox').classList.add('hidden'); aw = null; }, 2300);
}

// ---------------- İfade çizimleri ----------------
function drawEmote2(g, p, em, look, X, Y, now) {
  const k = em.k, t = Date.now() - (em.t || 0);
  const body = (dir, fr, dx = 0, dy = 0) => g.drawImage(charSpr(look, dir, fr || 0), Math.round(X - 8 + dx), Math.round(Y - 23 + dy), 16, 24);
  const icon = (e, dy = 0, dx = 0) => emoteIcon(g, e, X + dx, Y - 42 + Math.sin(now / 300) * 2 + dy);
  const tag = (dy = 0) => nameTag(g, p.name, X, Y + dy, '#fff');
  const say = () => { if (p.say && p.say.until > Date.now()) bubble(g, p.say.text, X, Y - 50); };
  const skin = look.skin || '#f3c391';
  const txt = (s, x, y, col = '#fff', size = 8) => { g.font = `${size}px ${PFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 2; g.strokeStyle = '#000'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
  const noArm = (dir, fr = 0) => charSpr(Object.assign({}, look, { noArm: 1 }), dir, fr);
  const sleeve = look.armC || look.shirt || '#3498db';
  const limb = (x0, y0, x1, y1, col = sleeve) => { g.lineCap = 'round'; g.strokeStyle = OUTC; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.fillStyle = OUTC; g.fillRect(x1 - 1.5, y1 - 1.5, 3, 3); g.fillStyle = skin; g.fillRect(x1 - 1, y1 - 1, 2, 2); g.lineCap = 'butt'; };
  switch (k) {
    case 'wave': {
      g.drawImage(noArm(0), X - 8, Y - 23, 16, 24); limb(X - 4.3, Y - 11, X - 4.6, Y - 5.5);
      const b = .55 + Math.sin(now / 120) * .45; limb(X + 4.3, Y - 11, X + 4.3 + Math.sin(b) * 6, Y - 11 - Math.cos(b) * 6);
      tag(); icon('👋'); say(); return true;
    }
    case 'passout': { drawFall(g, look, X, Y, t, now); tag(8); return true; }
    case 'happy': { body(0, 0, 0, -Math.abs(Math.sin(now / 150)) * 2); if (Math.floor(now / 300) % 2) { g.fillStyle = '#ffd84a'; g.fillRect(X - 10, Y - 26, 2, 2); g.fillRect(X + 9, Y - 21, 2, 2); } tag(); icon('😊'); say(); return true; }
    case 'surprised': { const j = t < 380 ? -Math.sin(t / 380 * Math.PI) * 7 : 0; body(0, 0, 0, j); txt('!', X + 9, Y - 30 + j, '#ffd23a', 10); tag(); icon('😮'); say(); return true; }
    case 'scared': {
      const j = em.jump && t < 420 ? -Math.sin(t / 420 * Math.PI) * 9 : 0; body(0, 0, Math.sin(now / 22), j);
      g.fillStyle = '#7fc4ff'; g.fillRect(X - 7, Y - 21 + (now / 50) % 5, 1, 2); g.fillRect(X + 7, Y - 19 + (now / 60) % 5, 1, 2);
      tag(); icon('😱'); say(); return true;
    }
    case 'sad': {
      body(0, 0, 0, 1); const cx = X, cy = Y - 34;
      g.fillStyle = '#8a8f9c'; g.beginPath(); g.ellipse(cx, cy, 8, 3.5, 0, 0, 7); g.ellipse(cx - 4, cy - 2, 4, 3, 0, 0, 7); g.ellipse(cx + 3, cy - 3, 4.5, 3.5, 0, 0, 7); g.fill();
      g.fillStyle = '#7fc4ff'; for (let i = 0; i < 3; i++) g.fillRect(cx - 5 + i * 5, cy + 4 + ((now / 45 + i * 7) % 9), 1, 2);
      tag(); say(); return true;
    }
    case 'question': {
      g.save(); g.translate(X, Y - 12); g.rotate(Math.sin(now / 500) * .14); g.drawImage(charSpr(look, 0, 0), -8, -11, 16, 24); g.restore();
      txt('?', X + 8 + Math.sin(now / 200), Y - 30, '#ffd23a', 10); tag(); icon('🤔', -4); say(); return true;
    }
    case 'pushup': {
      const ph = (Math.sin(now / 330) + 1) / 2, a = .03 + ph * .3, px = X + 11, py = Y - 3, th = -Math.PI / 2 + a;
      g.save(); g.translate(px, py); g.rotate(th); g.drawImage(noArm(1), -8, -24, 16, 24); g.restore();
      const sx = px - 10.5 * Math.cos(a), sy = py - 10.5 * Math.sin(a) + 1; limb(sx, sy, sx - .5, Y - .5, shade(sleeve, -32));
      txt('💪 ' + Math.floor(t / 2070), X, Y - 22, '#ffd23a'); tag(4); say(); return true;
    }
    case 'situp': {
      const q = (1 - Math.cos(t / 1250 * Math.PI * 2)) / 2, spr = charSpr(look, 0, 0);
      g.save(); g.translate(X - 1, Y - 3);
      g.save(); g.rotate(-Math.PI / 2); g.drawImage(spr, 0, 26, 32, 22, -8, 0, 16, 11); g.restore();
      g.rotate(-Math.PI / 2 + (Math.PI / 2 - .35) * q); g.drawImage(spr, 0, 0, 32, 26, -8, -13, 16, 13); g.restore();
      txt('🔥 ' + Math.floor(t / 1250), X, Y - 26, '#ffd23a'); tag(4); say(); return true;
    }
    case 'handstand': {
      const s = Math.sin(now / 240) * .07, ph = Math.PI + s, cy = Y - 9.5;
      g.save(); g.translate(X, cy); g.rotate(ph); g.drawImage(noArm(0), -8, -12, 16, 24); g.restore();
      for (const sx of [-4.3, 4.3]) limb(X + sx * Math.cos(ph), cy + sx * Math.sin(ph), X - Math.sign(sx) * 5.5, Y - .5);
      tag(4); icon('🤸', 4); say(); return true;
    }
    case 'carry': {
      const fr = p.moving ? [0, 1, 0, 2][Math.floor(p.anim || 0) % 4] : 0;
      body(p.dir, fr, 0, p.moving && fr ? -1 : 0);
      if (Math.floor(now / 700) % 3 === 0) emoteIcon(g, '💕', X + 9, Y - 36 + Math.sin(now / 200) * 2);
      tag(); say(); return true;
    }
    case 'carried': {
      g.save(); g.translate(X, Y - 15 + (p.moving ? Math.sin(now / 90) : 0)); g.rotate(-Math.PI / 2); g.drawImage(charSpr(look, 0, 0), -12, -8, 16, 24); g.restore();
      tag(-14); icon('💕', 6); return true;
    }
    case 'punch': {
      body(p.dir, 1); const q = t < 220 ? t / 220 : Math.max(0, 1 - (t - 220) / 300), [dx, dy] = DIRS[p.dir];
      const fx2 = X + dx * (4 + q * 8) + (dy ? 4 : 0), fy2 = Y - 12 + dy * (2 + q * 6);
      g.fillStyle = OUTC; g.fillRect(fx2 - 2.5, fy2 - 2.5, 5, 5); g.fillStyle = skin; g.fillRect(fx2 - 1.5, fy2 - 1.5, 3, 3);
      if (t > 150 && t < 420) emoteIcon(g, '💥', fx2 + dx * 5, fy2 - 3);
      tag(); say(); return true;
    }
    case 'dizzy': {
      body(0, 0, Math.sin(now / 130) * 1.5);
      for (let i = 0; i < 3; i++) { const a = now / 180 + i * 2.1; txt('★', X + Math.cos(a) * 8, Y - 26 + Math.sin(a) * 2.5, '#ffd23a', 6); }
      tag(); say(); return true;
    }
    case 'tickled': { body(0, 0, Math.sin(now / 35) * 1.2, -Math.abs(Math.sin(now / 70)) * 2); tag(); icon('😂'); if (Math.floor(now / 250) % 2) txt('ha ha!', X + 12, Y - 30, '#fff', 6); return true; }
    case 'blush': {
      body(0); if (p.dir !== 3) { g.fillStyle = '#ff7a9a'; g.fillRect(X - 3, Y - 14, 2, 1); g.fillRect(X + 2, Y - 14, 2, 1); }
      const q = Math.min(1, t / 1500); g.globalAlpha = 1 - q; g.fillStyle = '#c8d8a0'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(X + 8 + i * 3 + q * 10, Y - 4 - i * 2 - q * 6, 2.5 + q * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
      if (t < 1600) bubble(g, 'Pırrrt! 💨', X, Y - 34); tag(); icon('😳', -6); return true;
    }
    case 'prank': { body(p.dir, 0, 0, -Math.abs(Math.sin(now / 90)) * 1.5); tag(); icon('🤡'); return true; }
    case 'boo': {
      body(p.dir, 0, 0, -1);
      g.fillStyle = OUTC; g.fillRect(X - 9, Y - 27, 3, 9); g.fillRect(X + 6, Y - 27, 3, 9); g.fillStyle = skin; g.fillRect(X - 8, Y - 26, 1, 7); g.fillRect(X + 7, Y - 26, 1, 7);
      if (t < 1200) bubble(g, 'BÖÖÖ! 👻', X, Y - 36); tag(); return true;
    }
    case 'halay': {
      const beat = Math.floor(now / 380), dx = Math.round(Math.sin(now / 380 * Math.PI / 2) * 2), dip = Math.floor(now / 190) % 2;
      g.drawImage(noArm(0, beat % 2 ? 1 : 2), Math.round(X - 8 + dx), Math.round(Y - 23 + dip), 16, 24);
      const shY = Y - 11 + dip; limb(X - 4.3 + dx, shY, X - 7.6 + dx, shY - 3);
      if (em.lead) { const hx = X + 7 + dx + Math.sin(now / 110) * 1.5, hy = shY - 7; limb(X + 4.3 + dx, shY, hx, hy); g.save(); g.translate(hx, hy - 1); g.rotate(-.4 + Math.sin(now / 110) * .9); g.fillStyle = '#d0202a'; g.fillRect(-1, -9, 5, 8); g.fillStyle = '#fff'; g.fillRect(0, -7, 1, 1); g.fillRect(2, -4, 1, 1); g.restore(); }
      else limb(X + 4.3 + dx, shY, X + 7.6 + dx, shY - 3);
      tag(); if (Math.floor(now / 600) % 2) icon('🪘'); say(); return true;
    }
    case 'arm': {
      body(p.dir, 0, Math.sin(now / 40) * .8); const [dx, dy] = DIRS[p.dir];
      g.fillStyle = OUTC; g.fillRect(X + dx * 7 - 2, Y - 14 + dy * 3, 5, 5); g.fillStyle = skin; g.fillRect(X + dx * 7 - 1, Y - 13 + dy * 3, 3, 3);
      tag(); icon('💪'); return true;
    }
  }
  return false;
}

// ---------------- Stardew tarzı balık tutma ----------------
let fishGame = null, fishPtr = false;
const FISH_BEH = { f_hamsi: 'mixed', f_sazan: 'smooth', f_alabalik: 'dart', f_levrek: 'mixed', f_balon: 'floater', f_ahtapot: 'sinker', f_turna: 'dart', f_yayin: 'sinker', f_somon: 'mixed', f_istavrit: 'smooth', f_cipura: 'smooth', f_lufer: 'dart', f_kalkan: 'sinker', f_mersin: 'dart' };
addEventListener('pointerdown', () => { if (fishGame) fishPtr = true; }, true);
addEventListener('pointerup', () => { fishPtr = false; }, true);
addEventListener('pointercancel', () => { fishPtr = false; }, true);
function startFishGame(id) {
  const sell = (IT[id] && IT[id].sell) || 50, lv = (fish && fish.lv) || 0;
  fishGame = { id, diff: Math.min(1, .2 + sell / 450) * fishDiffMul(), beh: FISH_BEH[id] || 'mixed', fy: .25, fv: 0, tgt: .5, tt: 0, by: 0, bv: 0, bh: (.25 + lv * .04) * (unlocked('balik') ? 1.3 : 1) * fishBarMul(), prog: .4, perfect: true, t: 0 };
  fish.st = 'game'; fishPtr = false; vibrate(50);
  let c = $('fishCv'); if (!c) { c = document.createElement('canvas'); c.id = 'fishCv'; c.width = 60; c.height = 170; document.body.appendChild(c); }
  c.classList.remove('hidden');
  if (!localStorage.getItem('dc_fishtip')) { localStorage.setItem('dc_fishtip', '1'); toast('🎣 Basılı tut: yeşil çubuk yükselir. Balığı çubuğun içinde tut!'); }
}
function fishGameTick(dt) {
  const G = fishGame; if (!G) return; if (!fish) { endFishGame(false, true); return; }
  dt = Math.min(dt, .05); G.t += dt;
  const hold = fishPtr || keys[' '] || keys.e || keys.enter;
  G.bv = Math.max(-1.05, Math.min(1.05, G.bv * (1 - dt * 2) + (hold ? 2.2 : -1.8) * dt)); G.by += G.bv * dt;
  if (G.by < 0) { G.by = 0; G.bv = -G.bv * .35; } if (G.by > 1 - G.bh) { G.by = 1 - G.bh; G.bv = -G.bv * .3; }
  const d = G.diff; G.tt -= dt;
  if (G.tt <= 0) {
    G.tt = (G.beh === 'dart' ? .5 : G.beh === 'smooth' ? 1.3 : .85) * (1.45 - d * .7) + Math.random() * .55;
    let r = Math.random(); if (G.beh === 'sinker') r *= r; if (G.beh === 'floater') r = 1 - r * r;
    G.tgt = G.beh === 'dart' && Math.random() < .5 ? (G.fy > .5 ? Math.random() * .3 : .7 + Math.random() * .3) : r;
  }
  G.fv += ((G.tgt - G.fy) * (1.5 + d * 6) - G.fv * 2.3) * dt; G.fy += G.fv * dt;
  if (G.beh !== 'smooth') G.fy += (Math.random() - .5) * d * .015;
  if (G.fy < 0) { G.fy = 0; G.fv = 0; } if (G.fy > 1) { G.fy = 1; G.fv = 0; }
  const inZ = G.fy >= G.by - .05 && G.fy <= G.by + G.bh + .05;
  if (inZ) G.prog += (.27 - d * .06) * dt; else { G.prog -= (.12 + d * .1) * dt; G.perfect = false; }
  if (inZ && Math.floor(G.t * 9) !== G._rk) { G._rk = Math.floor(G.t * 9); sfx('reel', .6); }
  if (G.prog >= 1) endFishGame(true); else if (G.prog <= 0) endFishGame(false); else drawFishGame(inZ);
}
function drawFishGame(inZ) {
  const G = fishGame, c = $('fishCv'), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const W2 = c.width, H = c.height, tx = 8, ty = 8, tw = 24, th = H - 16;
  g.clearRect(0, 0, W2, H);
  g.fillStyle = '#5a3a22'; g.fillRect(0, 0, W2, H); g.fillStyle = '#8a5a32'; g.fillRect(2, 2, W2 - 4, H - 4); g.fillStyle = '#6e4220'; g.fillRect(4, 4, W2 - 8, H - 8);
  const gr = g.createLinearGradient(0, ty, 0, ty + th); gr.addColorStop(0, '#3d8fd0'); gr.addColorStop(1, '#1d4a7a'); g.fillStyle = gr; g.fillRect(tx, ty, tw, th);
  g.fillStyle = '#ffffff22'; for (let i = 0; i < 5; i++) g.fillRect(tx + 3 + (i * 7) % 18, ty + ((G.t * 12 + i * 31) % th), 1, 3);
  const bY = ty + th - (G.by + G.bh) * th, bH = G.bh * th;
  g.fillStyle = inZ ? '#7ef06a' : '#4cba3c'; g.globalAlpha = .85; g.fillRect(tx + 1, bY, tw - 2, bH); g.globalAlpha = 1;
  g.fillStyle = '#d8ffcc'; g.fillRect(tx + 1, bY, tw - 2, 1); g.fillStyle = '#2a7a20'; g.fillRect(tx + 1, bY + bH - 1, tw - 2, 1);
  const fy = ty + th - G.fy * th, sh = inZ ? (Math.random() - .5) * 2 : 0;
  if (ICON[G.id]) g.drawImage(ICON[G.id], tx + 4 + sh, fy - 8 + sh, 16, 16);
  const px = tx + tw + 5, pw = 10; g.fillStyle = '#2a1a10'; g.fillRect(px, ty, pw, th);
  const ph = G.prog * (th - 2), col = G.prog < .33 ? '#e74c3c' : G.prog < .66 ? '#f4d03f' : '#5ad04a';
  g.fillStyle = col; g.fillRect(px + 1, ty + th - 1 - ph, pw - 2, ph);
  g.fillStyle = '#ffffff55'; g.fillRect(px + 1, ty + th - 1 - ph, 2, ph);
}
function endFishGame(ok, silent) {
  const G = fishGame; fishGame = null; fishPtr = false; const c = $('fishCv'); if (c) c.classList.add('hidden'); if (!G) return;
  if (ok && fish) {
    const id = G.id, n = G.perfect && Math.random() < .5 ? 2 : 1;
    fishJump(fish.x + .5, fish.y + .5, id); splash(fish.x + .5, fish.y + .5, 12); sfx('catch'); addInv({ [id]: n }); vibrate(30); fishXP(id, G.perfect); fishContestCatch(); fishCaughtHook(id);
    toast(G.perfect ? `✨ MÜKEMMEL! ${IT[id].n}${n > 1 ? ' ×2' : ''}` : `🎣 ${IT[id].n} yakaladın!`);
  } else if (!silent) { toast('🐟💨 Balık kaçtı!'); sfx('plop'); }
  fish = null;
}

// ---------------- Uykusuzluk, gün sonu ekranı ----------------
function wakeEnergy(d) {
  if (d.passOut && d.passOut.includes(me.id)) return Math.round(ENERGYMAX * .5);
  const late = me.sleep && me.bedT > 1440 ? me.bedT - 1440 : 0;
  return Math.round(ENERGYMAX - Math.min(40, late / 1.5));
}
function shipCat(id) {
  if (ARTISAN.has(id)) return 6;
  const fishes = new Set([...FISH.river, ...FISH.lake].map(f => f[0]).concat(FISHDB.map(f => f[0])));
  if (fishes.has(id)) return 2;
  if (CROPS[id]) return 0;
  if (Object.values(ANIMALS).some(a => a.prod === id) || ['egg', 'milk', 'gmilk', 'duckegg', 'wool', 'cheese'].includes(id)) return 1;
  if (ORES2[id] || HUNT_LOOT.includes(id) || id === 'stone') return 3;
  if (IT[id] && IT[id].food) return 4;
  return 5;
}
const SHIP_CATS = [['🌾', 'Ekinler'], ['🥚', 'Hayvan ürünleri'], ['🐟', 'Balıklar'], ['⛏️', 'Maden ve ganimet'], ['🍲', 'Yemekler'], ['🍄', 'Toplama ve diğer']];
function showDayScreen(d) {
  const ds = $('dayScreen'), box = $('dayText'), passed = d.passOut && d.passOut.includes(me.id);
  const ship = d.ship || {}, ids = Object.keys(ship).filter(id => IT[id] && ICON_URL[id]);
  clearTimeout(showDayScreen.t); ds.classList.remove('hidden'); ds.classList.add('night');
  const close = () => { ds.classList.add('hidden'); ds.classList.remove('night'); clearTimeout(showDayScreen.t); };
  const morning = () => {
    const sz = seasonOf(d.day), wt = WEATHER[d.weather || 'sun'], tw = WEATHER[d.tomorrow || 'sun'];
    const dn = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'][(d.day - 1) % 7];
    ds.classList.remove('night'); ds.classList.add('dawn');
    box.className = 'card center dayCard';
    box.innerHTML = `<div class="sunrise">🌅</div><h2>${SEASONS[sz].e} ${SEASONS[sz].n} ${seasonDay(d.day)}</h2><div class="dsub">${dn} · ${yearOf(d.day)}. yıl</div>
      <div class="dweather"><span>Bugün<br><b>${wt.e} ${wt.n}</b></span><span>Yarın<br><b>${tw.e} ${tw.n}</b></span></div>
      ${d.seasonMsg ? `<p><b>${d.seasonMsg}</b></p>` : ''}${d.built ? `<p>🏗️ <b>${d.built}</b> tamamlandı!</p>` : ''}
      ${passed ? `<p class="warn">😵 Gece 01:00'de uyuyakaldın. Doktor Selin seni eve taşıdı${d.fee ? ` (−${d.fee} ₺)` : ''}. Bugün enerjin yarım.</p>` : ''}
      ${!ids.length ? '<p class="dim">Dün hiçbir şey satılmadı.</p>' : ''}${typeof dayTip === 'function' ? dayTip(d.day) : ''}<button class="big" id="dayGo">Güne başla ☀️</button>`;
    $('dayGo').onclick = () => { ds.classList.remove('dawn'); close(); };
    showDayScreen.t = setTimeout(() => { ds.classList.remove('dawn'); close(); }, 9000);
  };
  const ledger = () => {
    const sums = SHIP_CATS.map(() => 0); for (const id of ids) sums[shipCat(id)] += IT[id].sell * ship[id];
    box.className = 'card center dayCard ledger';
    box.innerHTML = `<h2>📦 Satış Defteri</h2><div class="ledCats">${SHIP_CATS.map(([e, n], i) => sums[i] ? `<div class="lc"><span>${e} ${n}</span><b>${fmtTL(sums[i])}</b></div>` : '').join('')}</div>
      <div class="ledItems">${ids.map(id => `<div class="li" title="${IT[id].n}"><img src="${ICON_URL[id]}"><span>×${ship[id]}</span></div>`).join('')}</div>
      <div class="ledTot">Toplam: <b id="ledSum">0</b> ₺</div><button class="big" id="dayNext">Devam ▶</button>`;
    const total = d.earned || 0, t0 = performance.now();
    const run = () => { const q = Math.min(1, (performance.now() - t0) / 1100); const el = $('ledSum'); if (!el) return; el.textContent = '+' + Math.round(total * q).toLocaleString('tr-TR'); if (q < 1) { if (Math.random() < .3) sfx('coin', .3); requestAnimationFrame(run); } else sfx('coin'); };
    requestAnimationFrame(run);
    $('dayNext').onclick = () => { clearTimeout(showDayScreen.t); morning(); };
    showDayScreen.t = setTimeout(morning, 9000);
  };
  box.className = 'card center dayCard sleepCard';
  box.innerHTML = `<div class="moon">🌙</div><div class="zzz">${passed ? '😵 Yorgunluktan olduğun yere yığıldın…' : 'İyi uykular… <span>z</span><span>z</span><span>z</span>'}</div>`;
  const after = () => ids.length ? ledger() : morning();
  showDayScreen.t = setTimeout(() => typeof quotaNightCard === 'function' && d.quota ? quotaNightCard(box, d, after) : after(), 1800);
}

// ---------------- Oda oda evler ----------------
function buildHouses(dec) {
  const dec2 = (m, l) => l.forEach(([k, x, y]) => hProp(m, k, x, y));
  const iw = (m, x0, y0, x1, y1) => fill(m, x0, y0, x1, y1, TT.WALL), gap = (m, x, y) => tset(m, x, y, TT.F);
  const bed = (m, x, y, k = 'bed') => { hProp(m, k, x, y); addAct(m, x, y - 1, x + (k === 'bed2' ? 1 : 0), y, 'bed'); };
  // mutfak: ocak, tezgah, pencerenin altında lavabo (x=4), tezgahlar, en sonda buzdolabı
  const kitchen = (m, n) => { hProp(m, 'stove', 1, 2); addAct(m, 1, 2, 2, 2, 'cook'); hProp(m, 'kcounter', 3, 2); hProp(m, 'sink', 4, 2); for (let i = 0; i < n; i++) hProp(m, 'kcounter', 5 + i, 2); hProp(m, 'fridge', 5 + n, 2); };
  // --- Başlangıç evi (13×10): tek oda. Solda yemek köşesi, ortada şömine, sağda yatak köşesi.
  //     Mutfak yok; ev büyütülünce mutfak köşesi gelir (tezgah alınırsa yine pişirilebilir) ---
  let m = room('in_house', 13, 10, { name: 'Evin', wallCol: '#e8c99a', wallSt: 'stripe', floorSt: 'plank', exit: 6, to: 'farm', out: [27, 10], seed: 11, wins: [2, 8], house: 1,
    fz: [[4, 3, 5, 3, 'stone']], rugs: [[9, 4, 11, 5, '#7a5ab0']] });
  hProp(m, 'plant', 1, 2); hProp(m, 'basket', 3, 2); hProp(m, 'fireplace', 4, 2); hProp(m, 'firewood', 6, 2);
  hProp(m, 'nightstand', 9, 2); bed(m, 10, 3); hProp(m, 'flamp', 11, 2);
  dec2(m, [['coatrack', 5, 8], ['boots', 7, 8], ['catbed', 1, 8]]);
  m.wd = [['w_cal', 3], ['w_clock', 7], ['w_frame', 10]]; m.iwd = []; m.wake = [9.5, 3.6]; m.zz = [10, 2];
  // --- Büyütülmüş ev (22×14): arkada mutfak köşesi | oturma odası, sağda yatak odası ve banyo, önde geniş hol ---
  m = room('in_house1', 22, 14, { name: 'Evin', wallCol: '#f0d4a8', wallSt: 'flower', floorSt: 'herring', exit: 10, to: 'farm', out: [27, 10], seed: 21, wins: [4, 12, 18], house: 1,
    fz: [[1, 2, 6, 6, 'tile'], [15, 9, 20, 12, 'tile']], rugs: [[9, 3, 12, 5, '#a0522d'], [16, 4, 19, 6, '#5a7ab0'], [3, 10, 7, 11, '#8a6a3a']],
    zw: [[1, 2, 6, 6, '#f2e6cc'], [15, 2, 20, 7, '#dcd0ec'], [15, 9, 20, 12, '#cfe6ee']] });
  iw(m, 1, 7, 13, 7); gap(m, 9, 7); gap(m, 10, 7); iw(m, 7, 2, 7, 6); gap(m, 7, 5);
  iw(m, 14, 2, 14, 12); gap(m, 14, 5); gap(m, 14, 10); iw(m, 15, 8, 20, 8);
  kitchen(m, 1); hProp(m, 'basket', 6, 6);
  hProp(m, 'bookshelf', 8, 2); hProp(m, 'fireplace', 10, 2); hProp(m, 'plant', 12, 2); hProp(m, 'flamp', 13, 2); hProp(m, 'sofa', 10, 4); hProp(m, 'globe', 8, 6);
  hProp(m, 'dresser', 15, 2); hProp(m, 'nightstand', 17, 2); bed(m, 18, 3); hProp(m, 'nightstand', 19, 2); hProp(m, 'flamp', 20, 2); hProp(m, 'plant', 20, 7);
  hProp(m, 'tub', 15, 9); hProp(m, 'sink', 17, 9); hProp(m, 'toilet', 18, 9); hProp(m, 'washer', 20, 9);
  hProp(m, 'flamp', 1, 8); hProp(m, 'piano', 2, 8); hProp(m, 'bookshelf', 5, 8); hProp(m, 'plant', 8, 8);
  dec2(m, [['coatrack', 11, 12], ['boots', 12, 12], ['catbed', 1, 12], ['plant', 13, 12]]);
  m.wd = [['w_pans', 3], ['w_herbs', 5], ['w_frame', 17], ['w_frame', 19]];
  m.iwd = [['w_frame', 4, 7], ['w_cal', 12, 7], ['w_towel', 16, 8], ['w_mirror', 17, 8]]; m.wake = [17.5, 3.6]; m.zz = [18, 2];
  // --- Aile evi (28×16): arkada mutfak | büyük oturma odası | ayrı yatak odası;
  //     önde geniş hol, sağ altta banyo ve yatak odasından girilen çocuk odası ---
  m = room('in_house2', 28, 16, { name: 'Evin', wallCol: '#e6d8f0', wallSt: 'diamond', floorSt: 'herring', exit: 13, to: 'farm', out: [27, 10], seed: 22, wins: [4, 11, 14, 20, 25], house: 1,
    fz: [[1, 2, 7, 7, 'tile'], [18, 9, 21, 14, 'tile'], [23, 9, 26, 14, 'plank']],
    rugs: [[11, 4, 14, 6, '#3d5a8a'], [21, 4, 24, 6, '#b05a7a'], [2, 10, 5, 12, '#8a3a2a'], [23, 10, 25, 11, '#4a8a5a']],
    zw: [[1, 2, 7, 7, '#f2e6cc'], [18, 9, 21, 14, '#cfe6ee'], [23, 9, 26, 14, '#d8ecc8']] });
  iw(m, 1, 8, 26, 8); gap(m, 12, 8); gap(m, 13, 8); gap(m, 24, 8); iw(m, 8, 2, 8, 7); gap(m, 8, 5);
  iw(m, 17, 2, 17, 14); gap(m, 17, 5); gap(m, 17, 11); iw(m, 22, 9, 22, 14);
  kitchen(m, 2); hProp(m, 'pot', 1, 7); hProp(m, 'basket', 7, 7);
  hProp(m, 'bookshelf', 9, 2); hProp(m, 'plant', 11, 2); hProp(m, 'fireplace', 12, 2); hProp(m, 'plant', 14, 2); hProp(m, 'piano', 15, 2);
  hProp(m, 'flamp', 11, 4); hProp(m, 'sofa', 12, 4); hProp(m, 'flamp', 14, 4);
  hProp(m, 'dresser', 18, 2); hProp(m, 'nightstand', 21, 2); bed(m, 22, 3, 'bed2'); hProp(m, 'nightstand', 24, 2); hProp(m, 'flamp', 26, 2); hProp(m, 'plant', 26, 7);
  hProp(m, 'tub', 18, 9); hProp(m, 'sink', 20, 9); hProp(m, 'toilet', 21, 9); hProp(m, 'washer', 21, 14);
  hProp(m, 'toybox', 23, 9); hProp(m, 'nightstand', 25, 9); hProp(m, 'bed', 26, 10); hProp(m, 'desk', 23, 12); hProp(m, 'easel', 26, 14);
  hProp(m, 'plant', 1, 9); hProp(m, 'cabinet', 2, 9); hProp(m, 'flamp', 4, 9); hProp(m, 'bookshelf', 14, 9); hProp(m, 'globe', 16, 9);
  dec2(m, [['coatrack', 11, 14], ['boots', 14, 14], ['catbed', 1, 14], ['plant', 16, 14], ['books', 16, 10]]);
  m.wd = [['w_pans', 3], ['w_herbs', 6], ['w_frame', 21], ['w_frame', 24]];
  m.iwd = [['w_frame', 6, 8], ['w_land', 9, 8], ['w_cal', 11, 8], ['w_towel', 18, 8], ['w_mirror', 20, 8], ['w_diploma', 25, 8]]; m.wake = [21.5, 3.6]; m.zz = [22.5, 2];
  return m;
}
function fixHouseObjs() {
  for (const mid of ['in_house', 'in_house1', 'in_house2']) {
    const m = MAPS[mid]; if (!m) continue;
    const ok = (x, y) => tget(m, x, y) === TT.F && !mapSolid(m, x, y) && !m.warps[K(x, y)] && !m.acts[K(x, y)] && !(m.arrive && m.arrive[0] === x && m.arrive[1] === y);
    const src = W.objs[mid];
    if (src) {
      const keep = {}, bad = [];
      for (const [k, o] of Object.entries(src)) { const [x, y] = k.split(',').map(Number); if (ok(x, y) && (o.fw !== 2 || ok(x + 1, y))) keep[k] = o; else bad.push(o); }
      if (bad.length) {
        const taken = (x, y) => keep[K(x, y)] || (keep[K(x - 1, y)] && keep[K(x - 1, y)].fw === 2);
        for (const o of bad) { let done = false; for (let y = 3; y < m.h - 2 && !done; y++) for (let x = 1; x < m.w - 2 && !done; x++) if (ok(x, y) && !taken(x, y) && (o.fw !== 2 || (ok(x + 1, y) && !taken(x + 1, y)))) { keep[K(x, y)] = o; done = true; } }
        W.objs[mid] = keep; dirty = true;
      }
    }
    const rg = W.rugs && W.rugs[mid];
    if (rg) for (const k of Object.keys(rg)) {
      const [x, y] = k.split(',').map(Number), fl = (a, b) => tget(m, a, b) === TT.F, fit = (a, b) => fl(a, b) && fl(a + 1, b) && fl(a, b + 1) && fl(a + 1, b + 1);
      if (fit(x, y)) continue; const o = rg[k]; delete rg[k];
      outer: for (let yy = 3; yy < m.h - 3; yy++) for (let xx = 1; xx < m.w - 3; xx++) if (fit(xx, yy) && !rg[K(xx, yy)]) { rg[K(xx, yy)] = o; break outer; }
      dirty = true;
    }
  }
}

// ---------------- Savaşçı Bahattin ----------------
NPCS.bahattin = {
  n: 'Savaşçı Bahattin', role: 'Maden bekçisi · Gözünü dev bir yengece kaptırmış eski savaşçı',
  look: { shirt: '#4a4038', hair: '#2a2a2a', hs: 'short', beard: 1, pants: '#2c2c34', skin: '#c98a5a', scar: 1, armC: '#6a7a86', armB: '#3a2a1a', hat: 'bandana', hatCol: '#5a2a1a' },
  sched: [[0, 'in_bah', 2, 4, 0], [390, 'mine', 11, 18, 0]],
  loves: ['kor', 'obsidian', 'kofte'], likes: ['kemik', 'kabuk', 'bira', 'kahve', 'ruby'], hates: ['f_balon', 'jel'],
  wishes: [['kanat', 4], ['kabuk', 3], ['kemik', 3], ['coal', 6]], gifts: ['iksir', 2],
  lines: {
    low: ['Hey evlat! Madene girmeden önce kılıcını bileyle. Aşağıda şakası yok.', 'Bu göz mü? 30. katta dev bir taş yengeci aldı. Ama ben de onun kıskacını aldım, hah!', 'Canavar avlamak istiyorsan bana gel. İyi ödüllerim var.', 'Ganimetini bana sat, adil fiyat veririm.'],
    mid: ['İskeletler uzaktan ok atar. Yaklaş, hızlı vur, kaç. Kural bu.', 'Ateş ruhları üç ateş topu birden fırlatır. Yana kaç, düz koşma!', 'Gençken bütün madeni tek başıma inerdim. Şimdi dizlerim izin vermiyor.', 'Hancı Kemal\'in birası iyidir ama savaştan önce içme, sağını solunu karıştırırsın.'],
    high: ['Sen artık gerçek bir savaşçısın, evlat. Gururluyum.', 'Bir gün sana kendi kılıcımı vereceğim. Belki.', 'Seninle omuz omuza madene inmek isterdim. Eski günlerdeki gibi.'],
    work: ['Nöbetteyim. Hiçbir canavar buradan yukarı çıkamaz.', 'Gözüm tek ama keskin, hiçbir şey kaçmaz.'],
    home: ['Nöbet uzun sürer... Biraz kestireyim.', 'Zzz... kılıcımı kimse almasın...'],
    about: ['madenin girişini bekler', 'eski bir savaşçıdır, gözünü bir yengece kaptırmış'],
  },
  react: { love: 'Vay be! Bu tam bir savaşçı hediyesi. Sağ ol evlat!', like: 'Hm, işe yarar. Teşekkürler.', neutral: 'Eh, sağ ol.', hate: 'Bu yapış yapış şeyi mi getirdin bana? Hıh!' },
};
FAMILIES.push({ n: 'Yalnız Kurt', ids: ['bahattin'] });
const BAHATTIN_SAY = ['"Bugün kaç canavar avlayacaksın bakalım?"', '"Gözümün hesabını o yengeçlerden soracağım!"', '"Ganimet getirdiysen göster, evlat."', '"Zırhsız madene inen geri çıkmaz, unutma."', '"İksirsiz yola çıkma, sonra bana ağlama."'];
function genHunt() {
  const d = W.deepest || 0, pool = [['slime', 0], ['bat', 5], ['crab', 15], ['skel', 20], ['spirit', 28]].filter(x => d >= x[1]).map(x => x[0]);
  const offers = [];
  for (let i = 0; i < 3; i++) {
    const k = pool[Math.floor(Math.random() * pool.length)], M = MONS[k], n = Math.max(3, Math.round(({ slime: 10, bat: 8, crab: 6, skel: 5, spirit: 4 })[k] * (.7 + Math.random() * .7)));
    offers.push({ k, n, pay: TL(Math.round(n * M.hp * 1.6 / 10) * 10 + 50), item: Math.random() < .45 ? rollChestLoot(Math.max(1, d), false)[0] : null });
  }
  W.hunt = { day: W.day, offers, active: (W.hunt && W.hunt.active) || null, done: (W.hunt && W.hunt.done) || 0 };
  dirty = true;
}
function huntKill(k) {
  const q = W.hunt && W.hunt.active; if (!q || q.k !== k || q.got >= q.n) return;
  q.got++; dirty = true;
  if (q.got >= q.n) { const txt = `Görev tamam! ${q.n} ${MONS[k].n} avlandı. Ödülünü almaya gel, evlat.`; showChat('npc', '⚔️ Bahattin', txt); broadcast({ t: 'chat', id: 'npc', name: '⚔️ Bahattin', text: txt }); sfx('catch'); }
}
const huntBuys = id => id === 'sword' || HUNT_LOOT.includes(id) || !!ORES2[id] || !!WEAPONS[id] || !!ARMOR[id];
function huntAction(pid, a, r) {
  if (a.k === 'sell') {
    const it = IT[a.item], n = Math.max(1, a.n | 0);
    if (!it || !it.sell || !huntBuys(a.item) || (a.have || 0) < n) { r.msg = 'Bunu almam, evlat.'; return; }
    W.money += it.sell * n; quotaEarn(it.sell * n); r.give[a.item] = (r.give[a.item] || 0) - n; r.msg = `₺ ${n} ${it.n} sattın (+${it.sell * n})`; r.ok = true; dirty = true; return;
  }
  const H = W.hunt; if (!H) return;
  if (a.op === 'accept') {
    if (H.active) { r.msg = 'Önce elindeki görevi bitir, evlat.'; return; }
    const o = H.offers[a.i]; if (!o || o.taken) return; o.taken = 1; H.active = { ...o, got: 0 }; r.msg = `📜 Görev alındı: ${o.n} ${MONS[o.k].n} avla!`;
  } else if (a.op === 'claim') {
    const q = H.active; if (!q || q.got < q.n) return;
    W.money += q.pay; quotaEarn(q.pay); if (q.item) r.give[q.item[0]] = (r.give[q.item[0]] || 0) + q.item[1];
    H.active = null; H.done = (H.done || 0) + 1; r.msg = `🏆 Görev tamam! +${q.pay} ₺${q.item ? ' + ' + IT[q.item[0]].n : ''}`; r.ok = true;
  } else if (a.op === 'quit') { H.active = null; r.msg = 'Görev bırakıldı. Bir dahaki sefere, evlat.'; }
  dirty = true;
}
let huntTab = 'q';
function openHunter() {
  if (npcAsleep('bahattin')) return toast('💤 Bahattin evinde uyuyor. Sabah gel.');
  let M = $('hunterModal');
  if (!M) {
    M = document.createElement('div'); M.id = 'hunterModal'; M.className = 'modal dyn hidden';
    M.innerHTML = `<div class="card"><h2>⚔️ Savaşçı Bahattin <span class="money">₺ <span id="hunterMoney"></span></span></h2><p class="hint" id="hunterSay"></p>
      <div class="tabs" id="hunterTabs"><button data-t="q">📜 Görevler</button><button data-t="b">🛒 Satın al</button><button data-t="s">₺ Sat</button></div>
      <div id="hunterBody"></div><div class="hRow"><button class="big" id="hunterTalk">💬 Sohbet</button><button class="big" id="hunterClose">Kapat</button></div></div>`;
    document.body.appendChild(M);
    for (const b of M.querySelectorAll('#hunterTabs button')) b.onclick = () => { huntTab = b.dataset.t; renderHunter(); };
    $('hunterClose').onclick = () => M.classList.add('hidden');
    $('hunterTalk').onclick = () => { M.classList.add('hidden'); act({ k: 'talk', npc: 'bahattin' }); };
  }
  $('hunterSay').textContent = BAHATTIN_SAY[Math.floor(Math.random() * BAHATTIN_SAY.length)];
  M.classList.remove('hidden'); renderHunter();
}
function renderHunter() {
  const M = $('hunterModal'); if (!M || M.classList.contains('hidden')) return;
  $('hunterMoney').textContent = W.money;
  for (const b of M.querySelectorAll('#hunterTabs button')) b.classList.toggle('on', b.dataset.t === huntTab);
  const B = $('hunterBody'); B.innerHTML = '';
  const row = (icon, title, info, btns) => { const r = document.createElement('div'); r.className = 'shopRow'; r.innerHTML = `<div class="e">${icon}</div><div class="info"><b></b><span></span></div>`; r.querySelector('.info b').textContent = title; r.querySelector('.info span').innerHTML = info; for (const b of btns) r.appendChild(b); B.appendChild(r); };
  const btn = (t, fn, dis) => { const b = document.createElement('button'); b.textContent = t; b.disabled = !!dis; b.onclick = () => { fn(); setTimeout(renderHunter, 400); }; return b; };
  const mIcon = k => `<span class="mIc">${({ slime: '🟢', bat: '🦇', crab: '🦀', skel: '💀', spirit: '🔥' })[k] || '👾'}</span>`;
  if (huntTab === 'q') {
    const H = W.hunt;
    if (!H) { B.innerHTML = '<p class="hint">Bugünün görevleri hazırlanıyor…</p>'; return; }
    if (H.active) {
      const q = H.active, pct = Math.round(q.got / q.n * 100);
      row(mIcon(q.k), `🎯 ${q.n} ${MONS[q.k].n} avla`, `<div class="hBar"><div style="width:${pct}%"></div></div>${q.got}/${q.n} · Ödül: ${q.pay} ₺${q.item ? ` + <img class="inl" src="${ICON_URL[q.item[0]]}"> ${IT[q.item[0]].n}` : ''}`,
        q.got >= q.n ? [btn('🏆 Ödülü al', () => act({ k: 'hunt', op: 'claim' }))] : [btn('Bırak', () => act({ k: 'hunt', op: 'quit' }))]);
    }
    const h = document.createElement('p'); h.className = 'hint'; h.textContent = H.active ? 'Bugünün diğer görevleri (önce aktif görevi bitir):' : 'Bugünün av görevleri. Birini seç:'; B.appendChild(h);
    H.offers.forEach((o, i) => row(mIcon(o.k), `${o.n} ${MONS[o.k].n} avla`, `Ödül: <strong>${o.pay} ₺</strong>${o.item ? ` + <img class="inl" src="${ICON_URL[o.item[0]]}"> ${IT[o.item[0]].n}${o.item[1] > 1 ? ' ×' + o.item[1] : ''}` : ''}${o.taken ? ' · ✓ alındı' : ''}`,
      [btn('Kabul et', () => act({ k: 'hunt', op: 'accept', i }), o.taken || H.active)]));
    const f = document.createElement('p'); f.className = 'hint'; f.textContent = `Tamamlanan görev: ${H.done || 0} · Her sabah yeni görevler gelir. Derine indikçe zor görevler açılır.`; B.appendChild(f);
  } else if (huntTab === 'b') {
    for (const id of HUNT_SHOP) {
      const it = IT[id]; if (!it || !it.price) continue; const n = id === 'ok' ? 10 : 1, cost = it.price * n;
      row(`<img src="${ICON_URL[id]}">`, `${it.n}${n > 1 ? ' ×' + n : ''} — ${cost} ₺`, it.d || '', [btn('Satın al', () => { if (!canFit(id, n)) return toast('🎒 Envanterde yer yok'); act({ k: 'buy', item: id, n }); }, W.money < cost)]);
    }
  } else {
    const seen = new Set();
    for (const s of inv) {
      if (!s || seen.has(s.id) || !huntBuys(s.id) || !IT[s.id].sell) continue; seen.add(s.id);
      const it = IT[s.id], have = invCount(s.id);
      row(`<img src="${ICON_URL[iconId(s)]}">`, `${it.n} ×${have}`, `Tanesi ${it.sell} ₺`, [btn('Sat', () => act({ k: 'sell', item: s.id, n: 1, have: invCount(s.id) })), btn('Hepsi', () => act({ k: 'sell', item: s.id, n: invCount(s.id), have: invCount(s.id) }), have < 2)]);
    }
    if (!seen.size) B.innerHTML = '<p class="hint">Bahattin canavar ganimeti, cevher, mücevher, silah ve zırh alır. Çantanda satacak bir şey yok.</p>';
  }
}

// ---------------- Ses ----------------
Object.assign(SFX, {
  reel: v => tn({ type: 'square', f: vary(1900), f2: 1500, dur: .02, g: .02 * v }),
  davul: v => { tn({ f: 92, f2: 44, dur: .24, g: .55 * v }); nz({ dur: .08, f: 320, g: .16 * v }); },
  tek: v => { tn({ f: 230, f2: 160, dur: .06, g: .2 * v }); nz({ dur: .04, type: 'highpass', f: 2200, g: .09 * v }); },
});
const ZURNA = [587, 659, 698, 659, 587, 523, 587, 659, 784, 698, 659, 587, 659, 587, 523, 494];
function zurna(f) { if (!SND.ctx || SETTINGS.sfx <= 0) return; try { tn({ type: 'sawtooth', f, f2: f * 1.01, dur: .19, g: .028 }); tn({ type: 'square', f: f * 2, dur: .12, g: .008 }); } catch (e) { } }
const hb = { t: 0, i: 0, bar: 0 };

// ---------------- Her kare ----------------
function lifeTick(dt) {
  if (!W) return;
  // kucakta taşınma
  if (me.emote && me.emote.k === 'carried') {
    const c = others[me.emote.by];
    const want = keys.w || keys.a || keys.s || keys.d || keys.arrowup || keys.arrowdown || keys.arrowleft || keys.arrowright || (joy.id !== null && Math.hypot(joy.dx, joy.dy) > .5);
    const lost = !c || c.faint || (Date.now() - me.emote.t > 3000 && !(c.emote && c.emote.k === 'carry'));
    if (lost || want) { if (c && want) ixSend(c.id, { k: 'carryEnd', self: 1 }); me.emote = null; toast('Yere indin'); }
    else { if (c.map !== me.map) { me.map = c.map; camX = null; } me.x = c.rx ?? c.x; me.y = (c.ry ?? c.y) + .04; me.dir = c.dir; }
  }
  if (me.emote && me.emote.k === 'carry') { const c = others[me.emote.with]; if (!c || (Date.now() - me.emote.t > 3000 && !(c.emote && c.emote.k === 'carried'))) me.emote = null; }
  if (me.emote && me.emote.k === 'arm' && !aw) me.emote = null;
  // halay müziği
  const halay = [me, ...Object.values(others)].some(p => p.map === me.map && p.emote && p.emote.k === 'halay' && Math.hypot((p.rx ?? p.x) - me.x, (p.ry ?? p.y) - me.y) < 10);
  if (halay) { hb.t += dt; if (hb.t >= .21) { hb.t -= .21; hb.i = (hb.i + 1) % 16; const c = 'D.tDD.t.D.tDD.tt'[hb.i]; if (c === 'D') sfx('davul', .8); else if (c === 't') sfx('tek', .7); if (hb.i % 2 === 0) zurna(ZURNA[(hb.i / 2 + hb.bar * 8) % 16]); if (hb.i === 15) hb.bar ^= 1; } }
  // uykusuzluk
  if (W.time >= DAY_END && !me.sleep && !me.faint && !(me.emote && me.emote.k === 'passout')) { me.emote = { k: 'passout', t: Date.now() }; me.walk = null; if (fish) { endFishGame(false, true); fish = null; } toast('😵 Gözlerin karardı… yorgunluktan bayıldın'); sfx('hurt', .4); vibrate(120); }
  if (!me.sleep && !me.faint && W.time >= 1440) {
    energy = Math.max(1, energy - dt * .5);
    if (!me._mid) { me._mid = 1; toast('🥱 Gece yarısı! Uykusuzluk enerjini emiyor. 01:00\'de uyuyakalırsın!'); }
    if (W.time >= 1470 && me._mid === 1) { me._mid = 2; toast('😪 Gözlerin kapanıyor… Hemen yatağına git!'); }
  } else if (W.time < 1440) me._mid = 0;
  // sarhoşluk
  if (drunk() && (buffs.hic -= dt) <= 0) { buffs.hic = 4 + Math.random() * 4; me.say = { text: 'Hık! 🥴', until: Date.now() + 1100 }; }
  if (me.map === 'in_hall' && !localStorage.getItem('dc_cc_tip')) { localStorage.setItem('dc_cc_tip', '1'); toast('📜 Duvardaki Köy Defteri panosuna bak: kasabayı birlikte canlandırın!'); }
  applyPlotPos(); if (typeof paraTick === 'function') paraTick(dt); eggTick();
  // durum yoklamaları (DOM, görev, festival, aşk...) saniyede 10 kez yeter; her karede çalışmaları telefonda FPS düşürüyordu
  if ((lifeTick.s = (lifeTick.s || 0) + dt) >= .1) { lifeTick.s = 0; updatePlaceBar(); ranchTick(); drawBossBar(); innEvenings(); questMenuButtons(); storyTick(); romanceTick(); pfrTick(); festTick(); festMorningToast(); fishContestTick(); storyClientTick(); }
  // av görevleri
  if (role === 'host' && (!W.hunt || W.hunt.day !== W.day)) genHunt();
  if (huntTab && $('hunterModal') && !$('hunterModal').classList.contains('hidden') && (lifeTick.r = (lifeTick.r || 0) + dt) > 1) { lifeTick.r = 0; if (huntTab === 'q') renderHunter(); else $('hunterMoney').textContent = W.money; }
}

// ---------------- Ormandaki süs ağaçlarını kesmek ----------------
const PROP_TREES = new Set(['pine', 'oak', 'sakura']), propHp = {};
function propTreeAt(m, x, y) {
  if (!m || !m.forest || tget(m, x, y) !== TT.G) return null;
  if (W.felled && W.felled[m.id] && W.felled[m.id][K(x, y)]) return null;
  return m.props.find(p => PROP_TREES.has(p.k) && p.x === x && p.y === y) || null;
}
// orman düzeni yürünebilir hale gelince (v2) eski kayıttaki nesneleri yeni ağaçlara uydur (yalnızca bir kez, sunucuda):
// eski kesik-ağaç listesi yeni gövdelere denk gelmesin; aralıkları kapatan eski ağaç/kütükler kalkar;
// ağaç altında kalan toplanabilir otlar silinir (yeniden çıkar), ipucu gibi nesneler kalsın diye o ağaç kaldırılır
function forestFix() {
  if (!W || W.forestV === 2) return;
  W.felled = W.felled || {};
  for (const id of ['forest', 'deepforest', 'lake']) {
    const m = MAPS[id]; if (!m || !W.objs) continue;
    const o = W.objs[id] || {}; delete W.felled[id];
    const prop = new Set(); for (const p of m.props) if (p.solid && (PROP_TREES.has(p.k) || p.k === 'bush')) prop.add(K(p.x, p.y));
    const isTree = q => q && (q.k === 'tree' || q.k === 'stump' || q.k === 'twig');
    for (const [k, q] of Object.entries(o)) {
      const [x, y] = KXY(k), under = prop.has(k);
      if (isTree(q)) {
        let crowd = under; for (let dy = -1; dy <= 1 && !crowd; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const kk = K(x + dx, y + dy); if (prop.has(kk) || (isTree(o[kk]) && kk < k)) { crowd = true; break; } }
        if (crowd) delete o[k];
      } else if (q.k === 'forage') { if (under) delete o[k]; }
      else if (under) (W.felled[id] || (W.felled[id] = {}))[k] = W.day;
    }
  }
  W.forestV = 2;
}
function chopPropTree(m, x, y, pow, add) {
  const key = K(x, y), id = m.id + '|' + key; propHp[id] = (propHp[id] ?? 3) - pow;
  if (propHp[id] > 0) return; delete propHp[id];
  W.felled = W.felled || {}; (W.felled[m.id] || (W.felled[m.id] = {}))[key] = W.day;
  O(m.id)[key] = { k: 'stump', hp: 2, d: 3 }; add('wood', ri(4, 6)); dirty = true;
}
