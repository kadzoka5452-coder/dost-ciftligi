'use strict';
/* =========================================================
   Büyük han, akşam toplantıları, Kordi Seps ve blackjack,
   satranç, "Bostan Bekçisi" atari oyunu, oyuncular arası eşya
   verme, görev kartını gizleme ve sürprizler (easter egg)
   ========================================================= */
Object.assign(PDEF, { chesstable: { fw: 2, fh: 1, solid: 1 }, arcade: { fw: 1, fh: 1, solid: 1 }, bjtable: { fw: 2, fh: 1, solid: 1 } });
function buildInnSprites() {
  const D = (k, w, h, fn) => { PSPR[k] = mk(w, h, fn, OUTC); };
  D('chesstable', 32, 22, g => { sR(g, 2, 6, 28, 8, '#7a4a24'); sR(g, 4, 14, 3, 7, '#5a3a1a'); sR(g, 25, 14, 3, 7, '#5a3a1a'); for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) sR(g, 6 + x * 2.5, 7 + y * 1.6, 2.5, 1.6, (x + y) % 2 ? '#2a1a10' : '#f2e2b8'); sR(g, 9, 4, 2, 3, '#f6f0e2'); sR(g, 20, 4, 2, 3, '#2a2a30'); sR(g, 14, 3, 2, 4, '#f6f0e2'); });
  D('arcade', 16, 32, g => { sR(g, 1, 2, 14, 29, '#3a2a6a'); sR(g, 1, 2, 14, 3, '#e84393'); sR(g, 3, 7, 10, 9, '#101020'); sR(g, 4, 8, 8, 7, '#2a8a4a'); sR(g, 6, 11, 2, 2, '#f4d03f'); sR(g, 9, 9, 2, 1, '#e74c3c'); sR(g, 1, 17, 14, 4, '#2a1a4a'); sE(g, 5, 19, 1.5, 1.5, '#e74c3c'); sE(g, 10, 19, 1.2, 1.2, '#3d8fd0'); sE(g, 12.5, 19, 1.2, 1.2, '#f4d03f'); sR(g, 3, 23, 10, 6, '#4a3a7a'); sR(g, 4, 3, 8, 1, '#ffffff'); });
  D('bjtable', 32, 22, g => { sE(g, 16, 10, 15, 7, '#5a3a1a'); sE(g, 16, 9.5, 13.5, 6, '#1e7a3a'); sE(g, 16, 9, 9, 3.5, '#24904a'); for (const [x, c] of [[9, '#f6f0e2'], [13, '#f6f0e2'], [19, '#f6f0e2'], [23, '#f6f0e2']]) { sR(g, x, 8, 3, 4, c); sR(g, x + 1, 9, 1, 1, x % 2 ? '#c0392b' : '#1d1d1d'); } for (let i = 0; i < 3; i++) sE(g, 6 + i * 2, 12 - i, 1.5, .8, ['#e74c3c', '#3d8fd0', '#f4d03f'][i]); sR(g, 7, 16, 3, 5, '#3a2a14'); sR(g, 22, 16, 3, 5, '#3a2a14'); });
}
// ---------------- büyük han ----------------
function buildInn() {
  const m = room('in_inn', 30, 16, { name: 'Han', wallCol: '#c8805a', wallSt: 'brick', floorSt: 'plank', exit: 9, to: 'town', out: [12, 10], seed: 23, wins: [12, 24],
    rugs: [[11, 9, 16, 12, '#8a3a2a'], [21, 11, 26, 13, '#3d5a8a'], [1, 9, 8, 11, '#6a3a2a']], fz: [[10, 2, 15, 3, 'tile'], [20, 2, 28, 14, 'herring']], zw: [[20, 2, 28, 14, '#5a7a5a']] });
  fill(m, 19, 2, 19, 14, TT.WALL); tset(m, 19, 8, TT.F); tset(m, 19, 9, TT.F);
  addProp(m, 'counter', 2, 4, { fw: 7 }); addAct(m, 2, 4, 8, 4, 'inn'); addProp(m, 'shelf', 2, 2); addProp(m, 'shelf', 5, 2); addProp(m, 'barrel', 8, 2); addProp(m, 'barrel', 9, 2);
  addProp(m, 'stove', 11, 2); addProp(m, 'fireplace', 16, 2);
  for (const [tx, ty] of [[2, 8], [7, 8], [2, 12], [7, 12]]) { addProp(m, 'table', tx, ty); addProp(m, 'chair', tx - 1, ty); addProp(m, 'chair', tx + 2, ty); addAct(m, tx - 1, ty, tx - 1, ty, 'seat'); addAct(m, tx + 2, ty, tx + 2, ty, 'seat'); }
  addProp(m, 'bed2', 17, 6); addProp(m, 'plant', 1, 14); addProp(m, 'plant', 18, 14);
  const dec = l => { for (const [k, x, y] of l) addProp(m, k, x, y); };
  dec([['pot', 13, 2], ['sacks', 14, 2], ['crates', 1, 6], ['candles', 11, 14], ['guitar', 16, 9], ['firewood', 15, 2], ['vase', 10, 6], ['barrel', 18, 10]]);
  // oyun odası
  addProp(m, 'chesstable', 21, 5); addProp(m, 'chair', 20, 5); addProp(m, 'chair', 23, 5); addAct(m, 21, 5, 22, 5, 'chess');
  addProp(m, 'arcade', 25, 3); addProp(m, 'arcade', 27, 3); addAct(m, 25, 3, 25, 3, 'arcade'); addAct(m, 27, 3, 27, 3, 'arcade');
  addProp(m, 'bjtable', 23, 10); addAct(m, 23, 10, 24, 10, 'blackjack');
  addProp(m, 'sofa', 26, 14); addProp(m, 'bookshelf', 21, 14); dec([['plant', 28, 6], ['candles', 20, 2], ['books', 28, 13]]);
  m.wd = [['w_frame', 4], ['w_wreath', 9], ['w_clock', 14], ['w_map', 22], ['w_land', 26]];
  return m;
}
// ---------------- Kordi Seps ----------------
NPCS.kordi = {
  n: 'Kordi Seps', role: 'Krupiye · Handaki oyun odasının gizemli kart ustası', fam: [],
  look: { hair: '#1a1a20', hs: 'side', shirt: '#7a1a2a', pants: '#1a1a20', skin: '#e8c49a', glasses: 'sun', beard: 'mus' },
  sched: [[0, 'in_inn', 24, 9, 0]],
  loves: ['elmas', 'kahve', 'obsidian'], likes: ['bira', 'gem', 'ruby', 'kofte'], hates: ['jel', 'hay'],
  wishes: [['kahve', 2], ['gem', 1], ['bira', 2]], gifts: ['kahve', 2],
  lines: {
    low: ['Kordi Seps, hizmetinizde. Bir el blackjack? Kartlar asla yalan söylemez... çoğu zaman.', 'Bu masada şans cesurlardan yanadır.', 'Satranç masası da boş, arkadaşını getir.'],
    mid: ['Eskiden büyük şehirlerin kumarhanelerinde çalışırdım. Burası daha huzurlu.', 'Atari makinesinde benim rekorumu geçen olmadı. Henüz.', 'Kemal abi bana bu odayı açtığından beri her akşam şenlik.'],
    high: ['Sana bir sır vereyim: 17\'de dur, gerisi şans.', 'Sen bu kasabanın en iyi oyuncususun, dostum.'],
    work: ['Kartları karıştırıyorum... Hazır olduğunda söyle.', 'Masa açık, bahisler kabul edilir.'], home: ['Gece yarısı... Kartlar da uyusun.'],
    about: ['handaki oyun odasında kart dağıtır', 'gizemli bir krupiyedir, gözlüğünü hiç çıkarmaz'],
  },
  react: { love: 'Ooo... bu bir jackpot! Teşekkürler dostum.', like: 'Şık bir hamle, sağ ol.', neutral: 'Hmm, sağ ol.', hate: 'Bu... kaybeden bir el.' },
};
FAMILIES[FAMILIES.length - 1] && FAMILIES.find(f => f.n === 'Diğer köylüler').ids.push('kordi');
BDAY.kordi = [1, 21];
// ---------------- akşamları handa toplanma ----------------
const INN_SPOTS = [[3, 10], [8, 10], [5, 9], [10, 9], [12, 10], [14, 11], [15, 9], [3, 13], [8, 13], [11, 7], [13, 7], [21, 7], [24, 6], [22, 12], [25, 12], [27, 9], [21, 9], [5, 11], [10, 12], [16, 12]];
function innEvenings() {
  if (innEvenings.done || !MAPS.in_inn) return; innEvenings.done = 1;
  const m = MAPS.in_inn, skip = new Set(['kemal', 'gul', 'kordi']); let i = 0;
  for (const [id, d] of Object.entries(NPCS)) {
    for (const e of d.sched) if (e[1] === 'in_inn') { const [x, y] = nearestWalkable(m, e[2], e[3]); e[2] = x; e[3] = y; }
    if (skip.has(id)) continue;
    const home = d.sched[0], sp = nearestWalkable(m, ...INN_SPOTS[i++ % INN_SPOTS.length]);
    const day = d.sched.filter(e => e[0] < 1110 && e !== home);
    d.sched = [home, ...day, [1110, 'in_inn', sp[0], sp[1], i % 4], [1290, home[1], home[2], home[3], 0]];
  }
}
// ---------------- oyuncular arası eşya verme ----------------
Object.assign(EMOTES, { give: { e: '🎁', n: 'Eşya ver', dur: 1200 } });
EMO_CAT.social.unshift('give'); SOCIAL.add('give');
const _setEmote2 = setEmote;
setEmote = function (k) {
  if (k !== 'give') return _setEmote2(k);
  $('emoteMenu').classList.add('hidden');
  const o = nearFriend(2.2); if (!o) return toast(Object.keys(others).length ? '🎁 Arkadaşına yaklaş' : '🎁 Bunun için arkadaşının oyuna katılması gerek');
  const s = inv[selIdx]; if (!s) return toast('🎁 Önce alt çubuktan vermek istediğin eşyayı seç');
  if (IT[s.id] && IT[s.id].tool && !isWeapon(s.id)) return toast('🎁 Temel aletler verilemez');
  faceTo(o); openGive(o, s);
};
function openGive(o, s) {
  let M = $('giveModal');
  if (!M) { M = document.createElement('div'); M.id = 'giveModal'; M.className = 'modal dyn hidden'; M.innerHTML = '<div class="card center"><h2 id="giveT"></h2><div id="giveB" class="giveB"></div><button class="big" id="giveNo">Vazgeç</button></div>'; document.body.appendChild(M); $('giveNo').onclick = () => M.classList.add('hidden'); }
  const it = IT[s.id], n = s.n || 1; $('giveT').innerHTML = `🎁 <img class="inl" src="${ICON_URL[iconId(s)] || ''}"> ${it.n} → ${o.name.replace(/[<>&]/g, '')}`;
  const B = $('giveB'); B.innerHTML = '';
  for (const [t, c] of [['1 tane', 1], [`Yarısı (${Math.ceil(n / 2)})`, Math.ceil(n / 2)], [`Hepsi (${n})`, n]]) { if (c > n || (c === Math.ceil(n / 2) && n < 3) || (c === n && n === 1 && t !== '1 tane')) continue; const b = document.createElement('button'); b.className = 'jRe'; b.textContent = t; b.onclick = () => { M.classList.add('hidden'); doGive(o, s.id, c, s.lv || 0); }; B.appendChild(b); }
  M.classList.remove('hidden');
}
function doGive(o, id, n, lv) {
  if (invCount(id) < n) return toast('Bu kadar yok');
  invRemove(id, n); buildHotbar(); saveInv(); me.emote = { k: 'give', t: Date.now() };
  ixSend(o.id, { k: 'giveItem', item: id, n, lv }); toast(`🎁 ${o.name} arkadaşına ${n} ${IT[id].n} verdin`); sfx('pickup');
}
const _onIx2 = onIx;
onIx = function (m) {
  if (m.k === 'giveItem' && IT[m.item]) { const n = Math.max(1, Math.min(999, m.n | 0)); const left = invAdd(m.item, n); if (left > 0) ixSend(m.from, { k: 'giveBack', item: m.item, n: left }); if (m.lv) { const s = inv.find(q => q && q.id === m.item); if (s) s.lv = m.lv; } buildHotbar(); saveInv(); sfx('catch'); toast(`🎁 ${String(m.fname).slice(0, 20)} sana ${n - left} ${IT[m.item].n} verdi!${left ? ' (çantan dolu, kalanı geri gitti)' : ''}`); me.emote = { k: 'happy', t: Date.now() }; return; }
  if (m.k === 'giveBack' && IT[m.item]) { invAdd(m.item, m.n | 0); buildHotbar(); saveInv(); toast(`🎒 Arkadaşının çantası doluydu, ${m.n} ${IT[m.item].n} geri geldi`); return; }
  if (m.k === 'chessReq' || m.k === 'chessOk' || m.k === 'chessMove' || m.k === 'chessEnd') return chessIx(m);
  _onIx2(m);
};
PFR_IX.giveItem = 8;
// ---------------- görev kartını gizleme ----------------
if (SETTINGS.questBox === undefined) SETTINGS.questBox = true;
const _updStory = updateStoryBox;
updateStoryBox = function () {
  _updStory(); const b = $('storyBox'); if (!b) return;
  if (!SETTINGS.questBox) { b.classList.add('hidden'); return; }
  if (!b.querySelector('.sbX')) { const x = document.createElement('span'); x.className = 'sbX'; x.textContent = '✕'; x.title = 'Gizle'; x.onclick = e => { e.stopPropagation(); SETTINGS.questBox = false; saveSettings(); b.classList.add('hidden'); toast('📖 Görev kartı gizlendi. ☰ Menüden tekrar açabilirsin.'); }; b.appendChild(x); }
};
function questMenuButtons() {
  const res = $('resumeBtn'); if (!res || $('qbToggle')) return;
  const j = document.createElement('button'); j.className = 'big'; j.id = 'qbJournal'; j.textContent = '📖 Hikaye ve görevler'; j.onclick = () => { $('pause').classList.add('hidden'); openJournal(); };
  const t = document.createElement('button'); t.className = 'big'; t.id = 'qbToggle'; const lbl = () => t.textContent = `👁 Ekranda görev kartı: ${SETTINGS.questBox ? 'Açık' : 'Kapalı'}`; lbl();
  t.onclick = () => { SETTINGS.questBox = !SETTINGS.questBox; saveSettings(); lbl(); const b = $('storyBox'); if (b) b._h = null; };
  const c = document.createElement('button'); c.className = 'big'; c.textContent = '📅 Takvim'; c.onclick = () => { $('pause').classList.add('hidden'); openCalendar(); };
  res.after(j, t, c);
}
// ---------------- blackjack ----------------
const BJ = { deck: [], p: [], d: [], bet: 0, phase: 'bet' };
const cardVal = c => c.r === 'A' ? 11 : ['K', 'Q', 'J'].includes(c.r) ? 10 : +c.r;
function handVal(h) { let v = h.reduce((a, c) => a + cardVal(c), 0), aces = h.filter(c => c.r === 'A').length; while (v > 21 && aces--) v -= 10; return v; }
function newDeck() { const d = []; for (const s of ['♠', '♥', '♦', '♣']) for (const r of ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']) d.push({ s, r }); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
function openBlackjack() {
  if (npcAsleep('kordi')) return toast('💤 Kordi Seps uyuyor. Masa 22:00\'den sonra kapalı.');
  let M = $('bjModal');
  if (!M) { M = document.createElement('div'); M.id = 'bjModal'; M.className = 'modal dyn hidden'; M.innerHTML = '<div class="card wide bjCard"><h2>🃏 Kordi Seps\'in Masası <span class="money">💰 <span id="bjMoney"></span></span></h2><p class="hint" id="bjSay"></p><div class="bjRow"><b>Kordi</b><div id="bjD" class="bjHand"></div><span id="bjDV"></span></div><div class="bjRow"><b>Sen</b><div id="bjP" class="bjHand"></div><span id="bjPV"></span></div><div id="bjMsg"></div><div id="bjBtns" class="giveB"></div><button class="big" id="bjClose">Masadan kalk</button></div>'; document.body.appendChild(M); $('bjClose').onclick = () => M.classList.add('hidden'); }
  $('bjSay').textContent = pick(['"Bahsini koy, kartlar bekliyor."', '"Krupiye 17\'de durur. Kural kuraldır."', '"Blackjack 3\'e 2 öder, dostum."', '"Şans cesurlardan yanadır."']);
  BJ.phase = 'bet'; BJ.p = []; BJ.d = []; renderBJ(); M.classList.remove('hidden');
}
function bjMoney(delta) { act({ k: 'casino', d: delta }); }
function renderBJ() {
  $('bjMoney').textContent = W.money;
  const card = (c, hide) => hide ? '<div class="bjc back">🂠</div>' : `<div class="bjc ${c.s === '♥' || c.s === '♦' ? 'red' : ''}">${c.r}<small>${c.s}</small></div>`;
  $('bjD').innerHTML = BJ.d.map((c, i) => card(c, BJ.phase === 'play' && i === 1)).join(''); $('bjP').innerHTML = BJ.p.map(c => card(c)).join('');
  $('bjPV').textContent = BJ.p.length ? handVal(BJ.p) : ''; $('bjDV').textContent = BJ.d.length && BJ.phase !== 'play' ? handVal(BJ.d) : '';
  const B = $('bjBtns'); B.innerHTML = ''; const btn = (t, fn, dis) => { const b = document.createElement('button'); b.className = 'jRe'; b.textContent = t; b.disabled = !!dis; b.onclick = fn; B.appendChild(b); };
  if (BJ.phase === 'bet' || BJ.phase === 'done') { for (const v of [10, 50, 100, 500]) btn(`${v} 💰 bahis`, () => bjDeal(v), W.money < v); }
  else { btn('🃏 Kart çek', bjHit); btn('✋ Dur', bjStand); btn('💰 İkiye katla', bjDouble, BJ.p.length !== 2 || W.money < BJ.bet); }
}
function bjDeal(bet) { if (W.money < bet) return; BJ.bet = bet; bjMoney(-bet); if (BJ.deck.length < 15) BJ.deck = newDeck(); BJ.p = [BJ.deck.pop(), BJ.deck.pop()]; BJ.d = [BJ.deck.pop(), BJ.deck.pop()]; BJ.phase = 'play'; $('bjMsg').textContent = ''; sfx('click'); if (handVal(BJ.p) === 21) return bjStand(true); setTimeout(renderBJ, 50); }
function bjHit() { BJ.p.push(BJ.deck.pop()); sfx('click'); if (handVal(BJ.p) > 21) return bjEnd('💥 Battın! (' + handVal(BJ.p) + ')', 0); renderBJ(); }
function bjDouble() { bjMoney(-BJ.bet); BJ.bet *= 2; BJ.p.push(BJ.deck.pop()); if (handVal(BJ.p) > 21) return bjEnd('💥 Battın!', 0); bjStand(); }
function bjStand(natural) {
  BJ.phase = 'dealer'; while (handVal(BJ.d) < 17) BJ.d.push(BJ.deck.pop());
  const p = handVal(BJ.p), d = handVal(BJ.d);
  if (natural === true && p === 21 && !(d === 21 && BJ.d.length === 2)) return bjEnd('🎉 BLACKJACK! 3\'e 2 kazandın!', Math.floor(BJ.bet * 2.5));
  if (d > 21) return bjEnd('🎉 Kordi battı, kazandın!', BJ.bet * 2);
  if (p > d) return bjEnd('🎉 Kazandın!', BJ.bet * 2); if (p === d) return bjEnd('🤝 Berabere, bahsin geri.', BJ.bet); bjEnd('😞 Kordi kazandı.', 0);
}
function bjEnd(msg, pay) { BJ.phase = 'done'; if (pay) { bjMoney(pay); sfx('coin'); } $('bjMsg').textContent = msg + (pay ? ` (+${pay} 💰)` : ''); setTimeout(renderBJ, 120); }
function casinoAction(a, r) { const d = Math.round(a.d || 0); if (d < 0) W.money = Math.max(0, W.money + Math.max(d, -W.money)); else W.money += Math.min(d, 2000); r.ok = true; dirty = true; }
// ---------------- satranç ----------------
const CH = { on: false, b: null, turn: 'w', me: 'w', vs: null, sel: null, moves: [], ep: -1, cr: {}, last: null, over: null };
const PIECE = { wk: '♔', wq: '♕', wr: '♖', wb: '♗', wn: '♘', wp: '♙', bk: '♚', bq: '♛', br: '♜', bb: '♝', bn: '♞', bp: '♟' };
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function chessInit() { const b = Array(64).fill(null), back = 'rnbqkbnr'; for (let i = 0; i < 8; i++) { b[i] = { c: 'b', t: back[i] }; b[8 + i] = { c: 'b', t: 'p' }; b[48 + i] = { c: 'w', t: 'p' }; b[56 + i] = { c: 'w', t: back[i] }; } return b; }
function pseudo(S, side) {
  const b = S.b, out = [], dir = side === 'w' ? -8 : 8, f = i => i % 8;
  const add = (a, z) => { if (z < 0 || z > 63) return false; const p = b[z]; if (p && p.c === side) return false; out.push([a, z]); return !p; };
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p || p.c !== side) continue;
    if (p.t === 'p') {
      const one = i + dir; if (one >= 0 && one < 64 && !b[one]) { out.push([i, one]); const start = side === 'w' ? i >= 48 : i < 16; if (start && !b[one + dir]) out.push([i, one + dir]); }
      for (const dx of [-1, 1]) { const z = i + dir + dx; if (z < 0 || z > 63 || Math.abs(f(z) - f(i)) !== 1) continue; if ((b[z] && b[z].c !== side) || z === S.ep) out.push([i, z]); }
    } else if (p.t === 'n') { for (const d of [-17, -15, -10, -6, 6, 10, 15, 17]) { const z = i + d; if (z >= 0 && z < 64 && Math.abs(f(z) - f(i)) <= 2) add(i, z); } }
    else if (p.t === 'k') {
      for (const d of [-9, -8, -7, -1, 1, 7, 8, 9]) { const z = i + d; if (z >= 0 && z < 64 && Math.abs(f(z) - f(i)) <= 1) add(i, z); }
      const row = side === 'w' ? 56 : 0, cr = S.cr;
      if (i === row + 4 && cr[side + 'K'] && !b[row + 5] && !b[row + 6] && b[row + 7] && b[row + 7].t === 'r') out.push([i, row + 6, 'ck']);
      if (i === row + 4 && cr[side + 'Q'] && !b[row + 3] && !b[row + 2] && !b[row + 1] && b[row] && b[row].t === 'r') out.push([i, row + 2, 'cq']);
    } else {
      const dirs = p.t === 'r' ? [-8, 8, -1, 1] : p.t === 'b' ? [-9, -7, 7, 9] : [-9, -8, -7, -1, 1, 7, 8, 9];
      for (const d of dirs) { let z = i; while (true) { const pz = z; z += d; if (z < 0 || z > 63 || Math.abs(f(z) - f(pz)) > 1) break; if (!add(i, z)) break; } }
    }
  }
  return out;
}
function attacked(S, sq, by) { return pseudo({ ...S, cr: {} }, by).some(m => m[1] === sq && !(S.b[m[0]].t === 'p' && (m[1] - m[0]) % 8 === 0)); }
function kingSq(b, c) { return b.findIndex(p => p && p.c === c && p.t === 'k'); }
function applyMove(S, m) {
  const b = S.b.slice(), [a, z, sp] = m, p = b[a], side = p.c, n = { ...S, b, cr: { ...S.cr }, ep: -1 };
  if (p.t === 'p' && z === S.ep && !b[z]) b[z + (side === 'w' ? 8 : -8)] = null;
  b[z] = p; b[a] = null;
  if (p.t === 'p' && (z < 8 || z > 55)) b[z] = { c: side, t: 'q' };
  if (p.t === 'p' && Math.abs(z - a) === 16) n.ep = (a + z) / 2;
  if (sp === 'ck') { b[z - 1] = b[z + 1]; b[z + 1] = null; } if (sp === 'cq') { b[z + 1] = b[z - 2]; b[z - 2] = null; }
  if (p.t === 'k') { n.cr[side + 'K'] = 0; n.cr[side + 'Q'] = 0; }
  for (const [sq, k] of [[56, 'wQ'], [63, 'wK'], [0, 'bQ'], [7, 'bK']]) if (a === sq || z === sq) n.cr[k] = 0;
  n.turn = side === 'w' ? 'b' : 'w'; return n;
}
function legal(S, side) {
  return pseudo(S, side).filter(m => {
    if (m[2] && (attacked(S, m[0], side === 'w' ? 'b' : 'w') || attacked(S, m[0] + (m[2] === 'ck' ? 1 : -1), side === 'w' ? 'b' : 'w'))) return false;
    const n = applyMove(S, m); return !attacked(n, kingSq(n.b, side), side === 'w' ? 'b' : 'w');
  });
}
function chessStatus(S) { const L = legal(S, S.turn); if (L.length) return null; return attacked(S, kingSq(S.b, S.turn), S.turn === 'w' ? 'b' : 'w') ? (S.turn === 'w' ? 'b' : 'w') : 'draw'; }
function aiMove(S) {
  const side = S.turn, opp = side === 'w' ? 'b' : 'w', L = legal(S, side); let best = null, bv = -1e9;
  const mat = b => b.reduce((a, p) => a + (p ? (p.c === side ? 1 : -1) * VAL[p.t] : 0), 0);
  for (const m of L) { const n = applyMove(S, m); let worst = 1e9; const R = legal(n, opp); if (!R.length) worst = attacked(n, kingSq(n.b, opp), side) ? 1000 : 0; for (const r of R) { worst = Math.min(worst, mat(applyMove(n, r).b)); } const v = worst + Math.random() * .3; if (v > bv) { bv = v; best = m; } }
  return best;
}
function chessState() { return { b: CH.b, turn: CH.turn, ep: CH.ep, cr: CH.cr }; }
function chessStart(vs, myColor) { Object.assign(CH, { on: true, b: chessInit(), turn: 'w', me: myColor, vs, sel: null, moves: [], ep: -1, cr: { wK: 1, wQ: 1, bK: 1, bQ: 1 }, last: null, over: null }); openChessUI(); if (!vs && myColor === 'b') setTimeout(chessAI, 500); }
function openChess() {
  const o = nearFriend(4);
  let M = $('chessModal'); chessUI();
  if (CH.on) { M.classList.remove('hidden'); return; }
  const B = $('chessPick'); B.innerHTML = ''; $('chessBoard').innerHTML = ''; $('chessInfo').textContent = 'Kiminle oynamak istersin?';
  const btn = (t, fn) => { const b = document.createElement('button'); b.className = 'jRe'; b.textContent = t; b.onclick = fn; B.appendChild(b); };
  if (o) btn(`👥 ${o.name} ile oyna`, () => { ixSend(o.id, { k: 'chessReq' }); $('chessInfo').textContent = `${o.name} kabul ederse oyun başlayacak...`; });
  btn('🤖 Kordi\'nin bilgisayarına karşı (beyaz)', () => chessStart(null, 'w'));
  btn('🤖 Bilgisayara karşı (siyah)', () => chessStart(null, 'b'));
  M.classList.remove('hidden');
}
function chessUI() {
  if ($('chessModal')) return;
  const M = document.createElement('div'); M.id = 'chessModal'; M.className = 'modal dyn hidden';
  M.innerHTML = '<div class="card wide center"><h2>♟️ Satranç</h2><div id="chessInfo"></div><div id="chessPick" class="giveB"></div><div id="chessBoard"></div><div class="giveB"><button class="jRe" id="chessResign">🏳️ Pes et</button><button class="jRe" id="chessClose">Kapat</button></div></div>';
  document.body.appendChild(M);
  $('chessClose').onclick = () => M.classList.add('hidden');
  $('chessResign').onclick = () => { if (!CH.on || CH.over) return; CH.over = CH.me === 'w' ? 'b' : 'w'; if (CH.vs) ixSend(CH.vs, { k: 'chessEnd', win: CH.over }); chessDraw(); };
}
function openChessUI() { chessUI(); $('chessPick').innerHTML = ''; $('chessModal').classList.remove('hidden'); chessDraw(); }
function chessDraw() {
  const Bd = $('chessBoard'); if (!Bd) return; Bd.innerHTML = '';
  const flip = CH.me === 'b', st = CH.over;
  $('chessInfo').textContent = st ? (st === 'draw' ? '🤝 Pat — berabere!' : st === CH.me ? '🏆 Şah mat! Kazandın!' : '😵 Şah mat. Kaybettin.') : (CH.turn === CH.me ? '♟️ Sıra sende' : (CH.vs ? '⏳ Rakibin düşünüyor...' : '🤖 Bilgisayar düşünüyor...')) + (CH.turn && !st && attacked(chessState(), kingSq(CH.b, CH.turn), CH.turn === 'w' ? 'b' : 'w') ? ' · ŞAH!' : '');
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const i = flip ? 63 - (r * 8 + c) : r * 8 + c, p = CH.b[i], d = document.createElement('button');
    d.className = 'chSq ' + ((Math.floor(i / 8) + i % 8) % 2 ? 'dk' : 'lt') + (CH.sel === i ? ' sel' : '') + (CH.moves.some(m => m[1] === i) ? ' mv' : '') + (CH.last && (CH.last[0] === i || CH.last[1] === i) ? ' last' : '');
    d.textContent = p ? PIECE[p.c + p.t] : ''; if (p) d.classList.add(p.c === 'w' ? 'pw' : 'pb');
    d.onclick = () => chessClick(i); Bd.appendChild(d);
  }
}
function chessClick(i) {
  if (!CH.on || CH.over || CH.turn !== CH.me) return;
  const mv = CH.moves.find(m => m[1] === i);
  if (mv) { chessDo(mv, true); return; }
  const p = CH.b[i]; if (p && p.c === CH.me) { CH.sel = i; CH.moves = legal(chessState(), CH.me).filter(m => m[0] === i); } else { CH.sel = null; CH.moves = []; }
  chessDraw();
}
function chessDo(m, mine) {
  const n = applyMove(chessState(), m); Object.assign(CH, { b: n.b, turn: n.turn, ep: n.ep, cr: n.cr, last: m, sel: null, moves: [] });
  sfx('click'); CH.over = chessStatus(chessState());
  if (mine && CH.vs) ixSend(CH.vs, { k: 'chessMove', m });
  chessDraw(); if (!CH.over && !CH.vs && CH.turn !== CH.me) setTimeout(chessAI, 450);
  if (CH.over && CH.over === CH.me) { sfx('catch'); }
}
function chessAI() { if (!CH.on || CH.over || CH.vs) return; const m = aiMove(chessState()); if (m) chessDo(m, false); }
function chessIx(m) {
  const who = String(m.fname || 'Arkadaşın').slice(0, 20);
  if (m.k === 'chessReq') { ixAsk(`♟️ ${who} seninle satranç oynamak istiyor!`, ok => { if (ok) { ixSend(m.from, { k: 'chessOk' }); chessStart(m.from, 'b'); } else ixSend(m.from, { k: 'no' }); }); }
  else if (m.k === 'chessOk') chessStart(m.from, 'w');
  else if (m.k === 'chessMove' && CH.on && CH.vs === m.from) chessDo(m.m, false);
  else if (m.k === 'chessEnd' && CH.on && CH.vs === m.from) { CH.over = m.win; toast(`🏳️ ${who} pes etti!`); chessDraw(); }
}
// ---------------- Bostan Bekçisi (atari oyunu) ----------------
const ARC = { on: false };
function openArcade() {
  let M = $('arcModal');
  if (!M) {
    M = document.createElement('div'); M.id = 'arcModal'; M.className = 'modal dyn hidden';
    M.innerHTML = '<div class="card center arcCard"><h2>🕹️ Bostan Bekçisi</h2><canvas id="arcCv" width="240" height="240"></canvas><div class="hint" id="arcHint">Bilgisayar: WASD yürü, ok tuşları ateş. Telefon: ekranda sürükleyerek yürü, otomatik ateş eder.</div><div class="giveB"><button class="jRe" id="arcStart">▶ Başla</button><button class="jRe" id="arcClose">Çık</button></div></div>';
    document.body.appendChild(M);
    $('arcClose').onclick = () => { ARC.on = false; M.classList.add('hidden'); };
    $('arcStart').onclick = arcStart;
    const cv2 = $('arcCv'); const pos = e => { const r = cv2.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 240, (e.clientY - r.top) / r.height * 240]; };
    cv2.addEventListener('pointerdown', e => { ARC.touch = pos(e); ARC.tv = [0, 0]; cv2.setPointerCapture(e.pointerId); });
    cv2.addEventListener('pointermove', e => { if (!ARC.touch) return; const [x, y] = pos(e); ARC.tv = [x - ARC.touch[0], y - ARC.touch[1]]; });
    const up = () => { ARC.touch = null; ARC.tv = [0, 0]; }; cv2.addEventListener('pointerup', up); cv2.addEventListener('pointercancel', up);
  }
  M.classList.remove('hidden'); arcDrawTitle();
}
function arcDrawTitle() { const g = $('arcCv').getContext('2d'); g.fillStyle = '#2a4a1a'; g.fillRect(0, 0, 240, 240); g.fillStyle = '#ffe08a'; g.font = '16px ' + PFONT; g.textAlign = 'center'; g.fillText('BOSTAN BEKÇİSİ', 120, 90); g.font = '9px ' + PFONT; g.fillStyle = '#fff'; g.fillText('Tarlanı canavarlardan koru!', 120, 115); const hi = W.arcHi; g.fillText(hi ? `Rekor: ${hi.s} (${hi.n})` : 'Henüz rekor yok', 120, 140); g.fillText('▶ Başla\'ya bas', 120, 170); }
function arcStart() {
  Object.assign(ARC, { on: true, x: 120, y: 120, lives: 3, score: 0, wave: 1, t: 0, bul: [], en: [], pw: [], cd: 0, spawn: 1, inv: 0, fx: [], spd: 0, tri: 0, last: performance.now(), dir: 0 });
  requestAnimationFrame(arcLoop);
}
function arcLoop(now) {
  if (!ARC.on || $('arcModal').classList.contains('hidden')) { ARC.on = false; return; }
  const dt = Math.min(.05, (now - ARC.last) / 1000); ARC.last = now; ARC.t += dt;
  const A = ARC, k = keys;
  let mx = (k.d ? 1 : 0) - (k.a ? 1 : 0), my = (k.s ? 1 : 0) - (k.w ? 1 : 0);
  if (A.touch) { const L = Math.hypot(A.tv[0], A.tv[1]); if (L > 6) { mx = A.tv[0] / L; my = A.tv[1] / L; } }
  const ml = Math.hypot(mx, my) || 1, sp = (A.spd > 0 ? 95 : 65) * dt;
  if (mx || my) { A.x = Math.max(16, Math.min(224, A.x + mx / ml * sp)); A.y = Math.max(16, Math.min(224, A.y + my / ml * sp)); A.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 1 : 2) : (my < 0 ? 3 : 0); A.moving = 1; } else A.moving = 0;
  A.spd -= dt; A.tri -= dt; A.inv -= dt; A.cd -= dt;
  let sx = (k.arrowright ? 1 : 0) - (k.arrowleft ? 1 : 0), sy = (k.arrowdown ? 1 : 0) - (k.arrowup ? 1 : 0);
  if (!sx && !sy && A.en.length) { let best = null, bd = 1e9; for (const e of A.en) { const d = Math.hypot(e.x - A.x, e.y - A.y); if (d < bd) { bd = d; best = e; } } if (best && bd < 140) { sx = best.x - A.x; sy = best.y - A.y; } }
  if ((sx || sy) && A.cd <= 0) { const L = Math.hypot(sx, sy), an = Math.atan2(sy / L, sx / L); for (const o of A.tri > 0 ? [-.25, 0, .25] : [0]) A.bul.push({ x: A.x, y: A.y - 4, vx: Math.cos(an + o) * 190, vy: Math.sin(an + o) * 190, l: .9 }); A.cd = .22; sfx('swish', .3); }
  for (const b of A.bul) { b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt; }
  A.bul = A.bul.filter(b => b.l > 0 && b.x > 0 && b.x < 240 && b.y > 0 && b.y < 240);
  A.spawn -= dt;
  if (A.spawn <= 0) { A.spawn = Math.max(.35, 1.4 - A.wave * .12); const side = Math.floor(Math.random() * 4), t = 30 + Math.random() * 180, kind = Math.random() < .2 + A.wave * .04 ? 'bat' : Math.random() < .15 * A.wave ? 'crab' : 'slime'; const [x, y] = [[t, 4], [236, t], [t, 236], [4, t]][side]; A.en.push({ x, y, k: kind, hp: kind === 'crab' ? 3 : 1, sp: kind === 'bat' ? 48 : kind === 'crab' ? 22 : 30 }); }
  if (A.t > A.wave * 30) { A.wave++; A.fx.push({ txt: `${A.wave}. DALGA!`, x: 120, y: 120, l: 1.5 }); }
  for (const e of A.en) { const dx = A.x - e.x, dy = A.y - e.y, d = Math.hypot(dx, dy) || 1; e.x += dx / d * e.sp * dt + (e.k === 'bat' ? Math.sin(A.t * 6 + e.y) * 20 * dt : 0); e.y += dy / d * e.sp * dt;
    if (d < 9 && A.inv <= 0) { A.lives--; A.inv = 1.5; sfx('hurt'); A.en = A.en.filter(q => Math.hypot(q.x - A.x, q.y - A.y) > 40); if (A.lives <= 0) return arcOver(); break; } }
  for (const b of A.bul) for (const e of A.en) if (!b.hit && Math.hypot(b.x - e.x, b.y - e.y) < 8) { b.hit = 1; b.l = 0; e.hp--; if (e.hp <= 0) { e.dead = 1; A.score += e.k === 'crab' ? 30 : e.k === 'bat' ? 15 : 10; sfx('squish', .4); if (Math.random() < .08) A.pw.push({ x: e.x, y: e.y, k: ['☕', '🔱', '❤️'][Math.floor(Math.random() * 3)], l: 8 }); } }
  A.en = A.en.filter(e => !e.dead);
  for (const p of A.pw) { p.l -= dt; if (Math.hypot(p.x - A.x, p.y - A.y) < 10) { p.l = 0; if (p.k === '☕') A.spd = 8; else if (p.k === '🔱') A.tri = 8; else A.lives = Math.min(5, A.lives + 1); sfx('pickup'); } }
  A.pw = A.pw.filter(p => p.l > 0);
  arcDraw(); requestAnimationFrame(arcLoop);
}
function arcDraw() {
  const g = $('arcCv').getContext('2d'), A = ARC; g.imageSmoothingEnabled = false;
  g.fillStyle = '#5a8a3a'; g.fillRect(0, 0, 240, 240); g.fillStyle = '#6a9a46'; for (let i = 0; i < 60; i++) g.fillRect((i * 37) % 240, (i * 53) % 240, 3, 1);
  g.fillStyle = '#7a5a3a'; for (let i = 0; i < 5; i++) g.fillRect(40 + i * 36, 100, 20, 40); g.fillStyle = '#3f8a32'; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) g.fillRect(44 + i * 36 + (j % 2) * 8, 104 + j * 12, 4, 6);
  for (const p of A.pw) { g.font = '10px sans-serif'; g.textAlign = 'center'; g.fillText(p.k, p.x, p.y + 4); }
  for (const e of A.en) { const set = e.k === 'slime' ? SPR.slime[0] : SPR[e.k]; const sp = set[Math.floor(A.t * 5 + e.x) % 2]; g.drawImage(sp, e.x - sp.width / 2, e.y - sp.height + 4); }
  for (const b of A.bul) { g.fillStyle = '#ffe08a'; g.fillRect(b.x - 1.5, b.y - 1.5, 3, 3); }
  if (!(A.inv > 0 && Math.floor(A.t * 10) % 2)) g.drawImage(charSpr(me.look, A.dir, A.moving ? [0, 1, 0, 2][Math.floor(A.t * 8) % 4] : 0), A.x - 8, A.y - 20, 16, 24);
  g.font = '9px ' + PFONT; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(`Puan: ${A.score}  Dalga: ${A.wave}`, 6, 12); g.textAlign = 'right'; g.fillText('❤'.repeat(A.lives), 234, 12);
  if (A.spd > 0) g.fillText('☕', 234, 24); if (A.tri > 0) g.fillText('🔱', 220, 24);
  for (const f of A.fx) { f.l -= .016; g.textAlign = 'center'; g.font = '14px ' + PFONT; g.fillStyle = '#ffe08a'; g.fillText(f.txt, f.x, f.y); } A.fx = A.fx.filter(f => f.l > 0);
}
function arcOver() {
  ARC.on = false; const g = $('arcCv').getContext('2d'); g.fillStyle = '#000a'; g.fillRect(0, 0, 240, 240); g.fillStyle = '#ffe08a'; g.textAlign = 'center'; g.font = '16px ' + PFONT; g.fillText('OYUN BİTTİ', 120, 100); g.font = '10px ' + PFONT; g.fillStyle = '#fff'; g.fillText(`Puan: ${ARC.score}  ·  Dalga: ${ARC.wave}`, 120, 125);
  const hi = W.arcHi; if (!hi || ARC.score > hi.s) { g.fillStyle = '#ffd23a'; g.fillText('🏆 YENİ REKOR!', 120, 150); act({ k: 'arcHi', s: ARC.score }); sfx('catch'); }
  gainXP('combat', Math.min(40, Math.floor(ARC.score / 20)));
}
function arcHiAction(pid, a, r) { const p = pid === 'host' ? me : others[pid], n = (p && p.name) || 'Çiftçi', s = a.s | 0; if (!W.arcHi || s > W.arcHi.s) { W.arcHi = { s, n }; dirty = true; } r.ok = true; }

// ---------------- sürprizler (easter egg) ----------------
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']; let konamiI = 0, rainbowUntil = 0;
addEventListener('keydown', e => { const k = e.key.toLowerCase(); konamiI = k === KONAMI[konamiI] ? konamiI + 1 : (k === KONAMI[0] ? 1 : 0); if (konamiI === KONAMI.length) { konamiI = 0; rainbowUntil = Date.now() + 60000; toast('🌈 Gizli kod! 60 saniye boyunca gökkuşağı izi!'); sfx('catch'); } });
function eggTick() {
  if (!running || !W) return;
  if (Date.now() < rainbowUntil && me.moving && Math.random() < .7) particles.push({ x: me.x * T + (Math.random() - .5) * 6, y: me.y * T - 4, vx: (Math.random() - .5) * 20, vy: -15, l: .6, c: `hsl(${(Date.now() / 5) % 360},90%,60%)`, s: 2 });
  if (me.map && me.map.startsWith('mine_13') && eggTick.m13 !== W.day) { eggTick.m13 = W.day; setTimeout(() => toast('👻 ...bu katta bir şeyler tuhaf. Bir fısıltı duydun: "Osman..."'), 1200); }
}
function chatEgg(text) {
  const t = text.toLowerCase();
  if (t.includes('kadirgamestudio') || t === 'kadir') { toast('🎮 Yapımcıya selam! KadirGameStudio sevgilerle 💚'); for (let i = 0; i < 40; i++) particles.push({ x: me.x * T, y: me.y * T - 20, vx: (Math.random() - .5) * 160, vy: -60 - Math.random() * 100, l: 1, c: ['#ff6b8b', '#ffd84a', '#7fd0ff', '#5ad04a'][i % 4], s: 2 }); sfx('catch'); }
  if (t === 'osman dede') toast('🌻 "Toprak, emek verene küsmez." — Osman Dede');
  if (t === 'hesoyam') toast('😏 Burası o oyun değil... ama al sana bir moral! ❤️');
}
function fountainWish() {
  if (W.money < 10) return toast('🪙 Dilek tutmak için 10 altın lazım');
  act({ k: 'casino', d: -10 }); sfx('plop'); splash(30.5, 19.5, 6);
  const r = Math.random();
  if (r < .02) { act({ k: 'casino', d: 500 }); toast('✨ Çeşme parıldadı! Dileğin gerçek oldu: +500 altın!'); sfx('catch'); }
  else if (r < .15) { buffs.spd = .2; buffs.spdUntil = Date.now() + 90000; toast('✨ İçin bir hafifledi... Bir süre daha hızlısın!'); }
  else toast(pick(['🪙 Bozuk para suya düştü. Dileğini tuttun.', '🪙 Çeşme sessizce dileğini dinledi.', '🪙 Belki bir gün gerçek olur...']));
}
