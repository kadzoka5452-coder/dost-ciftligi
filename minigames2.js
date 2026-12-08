'use strict';
/* =========================================================
   Han mini oyunları — yeniden tasarım
   1) Blackjack: keçe masa, gerçek kart görünümü, fişle bahis,
      dağıtma/çevirme animasyonları, krupiye adım adım oynar,
      istatistik ve seri.
   2) Satranç: koordinatlı ahşap tahta, yan panel, hamle geçmişi,
      alınan taşlar, şah uyarısı, 3 zorluk, geri al.
   3) Bostan Bekçisi: ekinleri koru, kombo, boss dalgaları,
      parçacıklar, duraklatma, ilk 5 rekor tablosu.
   ========================================================= */

// =============================== BLACKJACK ===============================
const BJ2 = { shoe: [], p: [], d: [], bet: 0, stake: 0, last: 0, phase: 'bet', busy: false, hole: true, st: { w: 0, l: 0, p: 0, bj: 0, streak: 0 } };
const BJ_CHIPS = [[10, '#e8e8e8', '#7a7a7a'], [50, '#e74c3c', '#8a1a1a'], [100, '#3d8fd0', '#1a4a7a'], [500, '#2c2c34', '#b8962e']];
const KORDI = {
  bet: ['"Bahsini koy, kartlar bekliyor."', '"Masa açık. Şansını dene."', '"Fişler hazırsa ben de hazırım."'],
  win: ['"Bu el senin. Tebrikler."', '"Hm. İyi oynadın."', '"Kartlar bu sefer senden yana."'],
  lose: ['"Masa kazandı. Bir dahakine."', '"Krupiye her zaman kazanmaz... ama bu sefer kazandı."', '"Sakin ol, yeni el yeni şans."'],
  bj: ['"Blackjack! Önünde eğiliyorum."', '"As ve onluk. Mükemmel."'],
  bust: ['"21\'i geçtin, dostum."', '"Biraz açgözlüydü o kart."'],
  dbust: ['"Ah, ben battım."', '"Bu kadar kart fazlaydı."'],
  push: ['"Berabere. Bahsin senin."'],
};
function bjShoe() { const d = []; for (let k = 0; k < 4; k++) for (const s of ['♠', '♥', '♦', '♣']) for (const r of ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']) d.push({ s, r }); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
const bjDraw = () => { if (BJ2.shoe.length < 20) BJ2.shoe = bjShoe(); return BJ2.shoe.pop(); };
function bjTotal(h) { let v = 0, a = 0; for (const c of h) { v += cardVal(c); if (c.r === 'A') a++; } while (v > 21 && a) { v -= 10; a--; } return { v, soft: a > 0 && v <= 21 }; }
const bjLabel = h => { const t = bjTotal(h); return t.soft && t.v < 21 ? `${t.v - 10} / ${t.v}` : String(t.v); };
function bjCardEl(c, hidden) {
  const el = document.createElement('div');
  if (hidden) { el.className = 'pc back'; return el; }
  const red = c.s === '♥' || c.s === '♦'; el.className = 'pc' + (red ? ' red' : '');
  el.innerHTML = `<span class="cr">${c.r}<i>${c.s}</i></span><span class="cs">${['J', 'Q', 'K'].includes(c.r) ? ({ J: '🤴', Q: '👸', K: '👑' })[c.r] : c.s}</span><span class="cr b">${c.r}<i>${c.s}</i></span>`;
  return el;
}
function bjHand(el, cards, hideIdx) {
  if (el.children.length > cards.length) el.innerHTML = '';
  cards.forEach((c, i) => {
    const want = i === hideIdx, cur = el.children[i];
    if (!cur) { const n = bjCardEl(c, want); n.classList.add('deal'); n.style.animationDelay = '0s'; el.appendChild(n); }
    else if (cur.classList.contains('back') && !want) { const n = bjCardEl(c, false); n.classList.add('flip'); el.replaceChild(n, cur); }
  });
}
function bjSay(kind) { const e = $('bj2Say'); if (e) e.textContent = pick(KORDI[kind]); }
openBlackjack = function () {
  if (npcAsleep('kordi') || (W.npcs.kordi && W.npcs.kordi.map !== 'in_inn')) return toast('🃏 Kordi Seps masada değil. Masa 09:00–22:00 arası açık.');
  let M = $('bj2Modal');
  if (!M) {
    M = document.createElement('div'); M.id = 'bj2Modal'; M.className = 'modal dyn hidden';
    M.innerHTML = `<div class="card bj2">
      <div class="bj2Top"><h2>🃏 Kordi'nin Masası</h2><span class="bj2Money">₺ <b id="bj2Money"></b></span></div>
      <div class="bjFelt">
        <div class="bjSide"><div class="bjWho"><img id="bj2Kordi" alt=""><span>Kordi</span><b class="bjTot" id="bj2DT"></b></div><div class="bjHand2" id="bj2D"></div></div>
        <div class="bjRule">BLACKJACK 3:2 ÖDER · KRUPİYE 17'DE DURUR</div>
        <div class="bjMsg" id="bj2Msg"></div>
        <div class="bjSide"><div class="bjHand2" id="bj2P"></div><div class="bjWho"><span>Sen</span><b class="bjTot" id="bj2PT"></b></div></div>
        <div class="bjSpot" id="bj2Spot"><span id="bj2Stake">Bahis yok</span></div>
      </div>
      <div class="bjSay" id="bj2Say"></div>
      <div class="bjCtl" id="bj2Ctl"></div>
      <div class="bjFoot"><span id="bj2Stats"></span><button class="jRe" id="bj2Close">Masadan kalk</button></div>
    </div>`;
    document.body.appendChild(M);
    $('bj2Close').onclick = () => { if (BJ2.phase === 'play' || BJ2.busy) return toast('Önce eli bitir.'); M.classList.add('hidden'); };
    try { $('bj2Kordi').src = portraitURL('kordi'); } catch (e) { }
  }
  if (BJ2.phase !== 'play' && !BJ2.busy) { BJ2.phase = 'bet'; BJ2.p = []; BJ2.d = []; BJ2.stake = 0; $('bj2P').innerHTML = ''; $('bj2D').innerHTML = ''; $('bj2Msg').textContent = ''; bjSay('bet'); }
  bjRender(); M.classList.remove('hidden');
};
function bjRender() {
  $('bj2Money').textContent = Math.round(W.money).toLocaleString('tr-TR');
  bjHand($('bj2D'), BJ2.d, BJ2.hole && BJ2.phase === 'play' ? 1 : -1); bjHand($('bj2P'), BJ2.p, -1);
  $('bj2PT').textContent = BJ2.p.length ? bjLabel(BJ2.p) : ''; $('bj2DT').textContent = BJ2.d.length ? (BJ2.hole && BJ2.phase === 'play' ? bjLabel([BJ2.d[0]]) + ' + ?' : bjLabel(BJ2.d)) : '';
  $('bj2PT').classList.toggle('hot', BJ2.p.length > 0 && bjTotal(BJ2.p).v === 21); $('bj2PT').classList.toggle('bust', bjTotal(BJ2.p).v > 21);
  // bahis alanı: fiş yığını
  const sp = $('bj2Spot'), amt = BJ2.phase === 'bet' ? BJ2.stake : BJ2.bet;
  sp.innerHTML = amt ? bjChipStack(amt) + `<span>${fmtTL(amt)}</span>` : '<span>Bahis yok</span>';
  const C = $('bj2Ctl'); C.innerHTML = '';
  const btn = (t, fn, dis, cls = '') => { const b = document.createElement('button'); b.className = 'bjB ' + cls; b.innerHTML = t; b.disabled = !!dis || BJ2.busy; b.onclick = fn; C.appendChild(b); return b; };
  if (BJ2.phase === 'bet' || BJ2.phase === 'done') {
    const row = document.createElement('div'); row.className = 'bjChips'; C.appendChild(row);
    for (const [v, c1, c2] of BJ_CHIPS) { const val = TL(v), b = document.createElement('button'); b.className = 'chip'; b.style.setProperty('--c1', c1); b.style.setProperty('--c2', c2); b.textContent = val >= 1000 ? Math.round(val / 100) / 10 + 'B' : val; b.disabled = W.money < BJ2.stake + val || BJ2.busy; b.onclick = () => { if (BJ2.phase === 'done') { BJ2.phase = 'bet'; BJ2.stake = 0; } BJ2.stake += val; sfx('tek', .4); bjRender(); }; row.appendChild(b); }
    btn('✖ Temizle', () => { BJ2.stake = 0; if (BJ2.phase === 'done') BJ2.phase = 'bet'; bjRender(); }, !BJ2.stake || BJ2.phase === 'done');
    btn('↻ Aynı bahis', () => { BJ2.phase = 'bet'; BJ2.stake = BJ2.last; bjDeal2(); }, !BJ2.last || W.money < BJ2.last);
    btn('🃏 Dağıt', bjDeal2, !BJ2.stake || W.money < BJ2.stake || BJ2.phase === 'done', 'go');
  } else if (BJ2.phase === 'play') {
    btn('➕ Kart çek', bjHit2, false, 'go'); btn('✋ Dur', () => bjDealer()); btn('×2 İkiye katla', bjDouble2, BJ2.p.length !== 2 || W.money < BJ2.bet);
  }
  const s = BJ2.st; $('bj2Stats').textContent = `Kazanç ${s.w} · Kayıp ${s.l} · Berabere ${s.p} · Blackjack ${s.bj}${s.streak > 1 ? ` · 🔥 ${s.streak} seri` : ''}`;
}
function bjChipStack(amt) {
  let left = amt, out = '', n = 0; const den = BJ_CHIPS.map(([v, c1, c2]) => [TL(v), c1, c2]).reverse();
  for (const [v, c1, c2] of den) while (left >= v && n < 8) { left -= v; out += `<i class="mc" style="--c1:${c1};--c2:${c2};bottom:${n * 4}px"></i>`; n++; }
  if (!n) out = `<i class="mc" style="--c1:#e8e8e8;--c2:#7a7a7a;bottom:0"></i>`;
  return `<div class="mstack">${out}</div>`;
}
const bjWait = ms => new Promise(r => setTimeout(r, ms));
async function bjDeal2() {
  if (BJ2.busy || !BJ2.stake || W.money < BJ2.stake) return;
  BJ2.busy = true; BJ2.bet = BJ2.stake; BJ2.last = BJ2.stake; bjMoney(-BJ2.bet); BJ2.phase = 'play'; BJ2.hole = true; BJ2.p = []; BJ2.d = [];
  $('bj2P').innerHTML = ''; $('bj2D').innerHTML = ''; $('bj2Msg').textContent = ''; $('bj2Msg').className = 'bjMsg';
  for (const who of ['p', 'd', 'p', 'd']) { BJ2[who].push(bjDraw()); sfx('click', .5); bjRender(); await bjWait(260); }
  BJ2.busy = false;
  const pv = bjTotal(BJ2.p).v, dv = bjTotal(BJ2.d).v;
  if (pv === 21 || dv === 21) return bjDealer(true);
  bjRender();
}
function bjHit2() { if (BJ2.busy || BJ2.phase !== 'play') return; BJ2.p.push(bjDraw()); sfx('click', .5); const v = bjTotal(BJ2.p).v; bjRender(); if (v > 21) { BJ2.hole = false; bjFinish('bust'); } else if (v === 21) bjDealer(); }
function bjDouble2() { if (BJ2.busy || BJ2.phase !== 'play' || W.money < BJ2.bet) return; bjMoney(-BJ2.bet); BJ2.bet *= 2; BJ2.p.push(bjDraw()); sfx('click', .5); bjRender(); if (bjTotal(BJ2.p).v > 21) { BJ2.hole = false; bjFinish('bust'); } else setTimeout(() => bjDealer(), 350); }
async function bjDealer(natural) {
  if (BJ2.busy) return; BJ2.busy = true; BJ2.phase = 'dealer'; BJ2.hole = false; bjRender(); sfx('click', .5); await bjWait(500);
  const pNat = BJ2.p.length === 2 && bjTotal(BJ2.p).v === 21, dNat = BJ2.d.length === 2 && bjTotal(BJ2.d).v === 21;
  if (!natural && !pNat) while (bjTotal(BJ2.d).v < 17) { BJ2.d.push(bjDraw()); sfx('click', .5); bjRender(); await bjWait(560); }
  BJ2.busy = false;
  const p = bjTotal(BJ2.p).v, d = bjTotal(BJ2.d).v;
  if (pNat && !dNat) return bjFinish('bj');
  if (dNat && !pNat) return bjFinish('lose');
  if (pNat && dNat) return bjFinish('push');
  if (d > 21) return bjFinish('dbust');
  bjFinish(p > d ? 'win' : p === d ? 'push' : 'lose');
}
function bjFinish(res) {
  BJ2.phase = 'done'; BJ2.busy = false; const s = BJ2.st, bet = BJ2.bet; let pay = 0, msg = '', cls = '';
  if (res === 'bj') { pay = Math.floor(bet * 2.5); msg = 'BLACKJACK!'; cls = 'win'; s.w++; s.bj++; s.streak++; }
  else if (res === 'win' || res === 'dbust') { pay = bet * 2; msg = res === 'dbust' ? 'Kordi battı — kazandın!' : 'Kazandın!'; cls = 'win'; s.w++; s.streak++; }
  else if (res === 'push') { pay = bet; msg = 'Berabere'; cls = 'push'; s.p++; }
  else { msg = res === 'bust' ? 'Battın!' : 'Kordi kazandı'; cls = 'lose'; s.l++; s.streak = 0; }
  if (pay) { bjMoney(pay); sfx(cls === 'win' ? 'coin' : 'tek'); } else sfx('hurt', .3);
  const m = $('bj2Msg'); m.className = 'bjMsg show ' + cls; m.innerHTML = `${msg}${pay > bet ? `<small>+${fmtTL(pay - bet)}</small>` : pay === bet ? '<small>bahis iade</small>' : `<small>−${fmtTL(bet)}</small>`}`;
  bjSay(res === 'dbust' ? 'dbust' : res); setTimeout(bjRender, 150);
}

// =============================== SATRANÇ ===============================
const CH_NAMES = { k: 'Ş', q: 'V', r: 'K', b: 'F', n: 'A', p: '' }; // Şah, Vezir, Kale, Fil, At
const CH_GLYPH = { k: '♚︎', q: '♛︎', r: '♜︎', b: '♝︎', n: '♞︎', p: '♟︎' };
const PST_C = [0, 1, 2, 3, 3, 2, 1, 0]; // merkez bonusu
Object.assign(CH, { hist: [], san: [], lvl: 2, stack: [] });
const sqName = i => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
function chessSAN(S, m) {
  const p = S.b[m[0]], cap = !!S.b[m[1]] || (p.t === 'p' && m[1] === S.ep);
  if (m[2] === 'ck') return 'O-O'; if (m[2] === 'cq') return 'O-O-O';
  let s = CH_NAMES[p.t] + (p.t === 'p' && cap ? 'abcdefgh'[m[0] % 8] : '') + (cap ? 'x' : '') + sqName(m[1]);
  if (p.t === 'p' && (m[1] < 8 || m[1] > 55)) s += '=V';
  const n = applyMove(S, m), st = chessStatus(n); if (st && st !== 'draw') s += '#'; else if (attacked(n, kingSq(n.b, n.turn), S.turn)) s += '+';
  return s;
}
function chEval(b, side) {
  let v = 0; for (let i = 0; i < 64; i++) { const p = b[i]; if (!p) continue; const r = Math.floor(i / 8), c = i % 8; let s = VAL[p.t] * 10 + (p.t !== 'k' ? (PST_C[r] + PST_C[c]) * .25 : 0); if (p.t === 'p') s += (p.c === 'w' ? 6 - r : r - 1) * .3; v += p.c === side ? s : -s; }
  return v;
}
function chSearch(S, depth, a, b, side) {
  const L = legal(S, S.turn);
  if (!L.length) return attacked(S, kingSq(S.b, S.turn), S.turn === 'w' ? 'b' : 'w') ? (S.turn === side ? -9999 - depth : 9999 + depth) : 0;
  if (depth === 0) return chEval(S.b, side);
  // önce alımlar
  L.sort((x, y) => (S.b[y[1]] ? VAL[S.b[y[1]].t] : 0) - (S.b[x[1]] ? VAL[S.b[x[1]].t] : 0));
  if (S.turn === side) { let v = -1e9; for (const m of L) { v = Math.max(v, chSearch(applyMove(S, m), depth - 1, a, b, side)); a = Math.max(a, v); if (a >= b) break; } return v; }
  let v = 1e9; for (const m of L) { v = Math.min(v, chSearch(applyMove(S, m), depth - 1, a, b, side)); b = Math.min(b, v); if (a >= b) break; } return v;
}
function chAI2(S) {
  const L = legal(S, S.turn); if (!L.length) return null;
  if (CH.lvl === 1) { const caps = L.filter(m => S.b[m[1]]); return caps.length && Math.random() < .5 ? pick(caps) : pick(L); }
  if (CH.lvl === 2) return aiMove(S);
  let best = null, bv = -1e9; for (const m of L) { const v = chSearch(applyMove(S, m), 2, -1e9, 1e9, S.turn) + Math.random() * .2; if (v > bv) { bv = v; best = m; } } return best;
}
chessUI = function () {
  if ($('ch2Modal')) return;
  const M = document.createElement('div'); M.id = 'ch2Modal'; M.className = 'modal dyn hidden';
  M.innerHTML = `<div class="card ch2"><div class="ch2Top"><h2>♟️ Satranç</h2><button class="jRe" id="ch2Close">✕</button></div>
    <div class="ch2Body"><div class="ch2BoardWrap"><div class="ch2Cap" id="ch2CapT"></div><div id="ch2Board"></div><div class="ch2Cap" id="ch2CapB"></div></div>
    <div class="ch2Side"><div class="ch2Info" id="ch2Info"></div><div id="ch2Pick"></div><div class="ch2Hist" id="ch2Hist"></div>
    <div class="ch2Btns"><button class="jRe" id="ch2Undo">↶ Geri al</button><button class="jRe" id="ch2Resign">🏳️ Pes et</button><button class="jRe" id="ch2New">♻ Yeni oyun</button></div></div></div></div>`;
  document.body.appendChild(M);
  $('ch2Close').onclick = () => M.classList.add('hidden');
  $('ch2Resign').onclick = () => { if (!CH.on || CH.over) return; CH.over = CH.me === 'w' ? 'b' : 'w'; CH.resign = 1; if (CH.vs) ixSend(CH.vs, { k: 'chessEnd', win: CH.over }); chessDraw(); };
  $('ch2Undo').onclick = () => { if (CH.vs || !CH.stack.length || CH.thinking) return; let n = CH.turn === CH.me ? 2 : 1; while (n-- && CH.stack.length) { const s = CH.stack.pop(); Object.assign(CH, s); } CH.over = null; CH.sel = null; CH.moves = []; chessDraw(); };
  $('ch2New').onclick = () => { if (CH.vs && CH.on && !CH.over) return toast('Önce bu oyunu bitir ya da pes et.'); CH.on = false; openChess(); };
};
openChess = function () {
  chessUI(); const M = $('ch2Modal'), o = nearFriend(4);
  if (CH.on) { M.classList.remove('hidden'); chessDraw(); return; }
  const P = $('ch2Pick'); P.innerHTML = ''; $('ch2Hist').innerHTML = ''; $('ch2Info').innerHTML = '<b>Yeni oyun</b><br>Rakibini ve zorluğu seç.';
  const add = (html, fn, cls = '') => { const b = document.createElement('button'); b.className = 'jRe ' + cls; b.innerHTML = html; b.onclick = fn; P.appendChild(b); return b; };
  const lv = document.createElement('div'); lv.className = 'ch2Lv'; P.appendChild(lv);
  for (const [v, t] of [[1, 'Kolay'], [2, 'Orta'], [3, 'Zor']]) { const b = document.createElement('button'); b.textContent = t; b.className = CH.lvl === v ? 'on' : ''; b.onclick = () => { CH.lvl = v; openChess(); }; lv.appendChild(b); }
  add('♔ Bilgisayara karşı (beyaz)', () => chessStart(null, 'w'), 'go'); add('♚ Bilgisayara karşı (siyah)', () => chessStart(null, 'b'));
  if (o) add(`👥 ${o.name} ile oyna`, () => { ixSend(o.id, { k: 'chessReq' }); $('ch2Info').innerHTML = `⏳ ${o.name} kabul ederse oyun başlayacak…`; });
  Object.assign(CH, { b: chessInit(), me: 'w', last: null, sel: null, moves: [], over: null }); chessBoardDraw(true);
  M.classList.remove('hidden');
};
chessStart = function (vs, myColor) {
  Object.assign(CH, { on: true, b: chessInit(), turn: 'w', me: myColor, vs, sel: null, moves: [], ep: -1, cr: { wK: 1, wQ: 1, bK: 1, bQ: 1 }, last: null, over: null, resign: 0, san: [], stack: [], thinking: false });
  chessUI(); $('ch2Pick').innerHTML = ''; $('ch2Modal').classList.remove('hidden'); chessDraw();
  if (!vs && myColor === 'b') setTimeout(chessAI, 500);
};
openChessUI = function () { chessUI(); $('ch2Pick').innerHTML = ''; $('ch2Modal').classList.remove('hidden'); chessDraw(); };
function chessBoardDraw(preview) {
  const Bd = $('ch2Board'); if (!Bd) return; Bd.innerHTML = '';
  const flip = CH.me === 'b', inCheck = !preview && CH.turn && !CH.over && attacked(chessState(), kingSq(CH.b, CH.turn), CH.turn === 'w' ? 'b' : 'w'), ks = inCheck ? kingSq(CH.b, CH.turn) : -1;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const i = flip ? 63 - (r * 8 + c) : r * 8 + c, p = CH.b[i], d = document.createElement('button'), mv = CH.moves.find(m => m[1] === i);
    d.className = 'sq ' + ((Math.floor(i / 8) + i % 8) % 2 ? 'dk' : 'lt') + (CH.sel === i ? ' sel' : '') + (CH.last && (CH.last[0] === i || CH.last[1] === i) ? ' last' : '') + (i === ks ? ' chk' : '') + (mv ? (p ? ' cap' : ' dot') : '');
    if (p) { const s = document.createElement('span'); s.className = 'pz ' + (p.c === 'w' ? 'w' : 'b'); s.textContent = CH_GLYPH[p.t]; d.appendChild(s); }
    if (c === 0) { const k = document.createElement('i'); k.className = 'rk'; k.textContent = 8 - Math.floor(i / 8); d.appendChild(k); }
    if (r === 7) { const k = document.createElement('i'); k.className = 'fl'; k.textContent = 'abcdefgh'[i % 8]; d.appendChild(k); }
    d.onclick = () => chessClick(i); Bd.appendChild(d);
  }
  // alınan taşlar
  const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, have = { w: {}, b: {} }; for (const p of CH.b) if (p) have[p.c][p.t] = (have[p.c][p.t] || 0) + 1;
  const lost = c => Object.entries(start).flatMap(([t, n]) => Array(Math.max(0, n - (have[c][t] || 0))).fill(t)), score = c => lost(c).reduce((a, t) => a + VAL[t], 0);
  const tray = (c) => { const opp = c === 'w' ? 'b' : 'w', ls = lost(opp), diff = score(opp) - score(c); return `<span class="pz ${opp}">${ls.map(t => CH_GLYPH[t]).join('')}</span>${diff > 0 ? `<b>+${diff}</b>` : ''}`; };
  const me2 = CH.me || 'w', them = me2 === 'w' ? 'b' : 'w';
  $('ch2CapT').innerHTML = tray(them); $('ch2CapB').innerHTML = tray(me2);
}
chessDraw = function () {
  if (!$('ch2Board')) return; chessBoardDraw(false);
  const st = CH.over, chk = CH.turn && !st && attacked(chessState(), kingSq(CH.b, CH.turn), CH.turn === 'w' ? 'b' : 'w');
  const opp = CH.vs ? (others[CH.vs] ? others[CH.vs].name : 'Rakip') : `Bilgisayar (${['', 'Kolay', 'Orta', 'Zor'][CH.lvl]})`;
  $('ch2Info').innerHTML = `<div class="ch2Vs"><span>${CH.me === 'w' ? '♔' : '♚'} Sen</span><i>vs</i><span>${CH.me === 'w' ? '♚' : '♔'} ${opp}</span></div>` +
    (st ? `<div class="ch2St ${st === 'draw' ? '' : st === CH.me ? 'win' : 'lose'}">${st === 'draw' ? '🤝 Pat — berabere' : st === CH.me ? (CH.resign ? '🏆 Rakip pes etti!' : '🏆 Şah mat! Kazandın') : (CH.resign ? '🏳️ Pes ettin' : '😵 Şah mat. Kaybettin')}</div>`
      : `<div class="ch2St">${CH.turn === CH.me ? '♟️ Sıra sende' : (CH.vs ? '⏳ Rakip düşünüyor…' : '🤖 Bilgisayar düşünüyor…')}${chk ? ' <b class="chkTag">ŞAH!</b>' : ''}</div>`);
  const H = $('ch2Hist'); let h = ''; for (let i = 0; i < CH.san.length; i += 2) h += `<div><i>${i / 2 + 1}.</i><span>${CH.san[i]}</span><span>${CH.san[i + 1] || ''}</span></div>`;
  H.innerHTML = h || '<div class="dim">Henüz hamle yok</div>'; H.scrollTop = H.scrollHeight;
  $('ch2Undo').disabled = !!CH.vs || !CH.stack.length; $('ch2Resign').disabled = !CH.on || !!CH.over;
};
chessDo = function (m, mine) {
  const S = chessState(); CH.stack.push({ b: CH.b, turn: CH.turn, ep: CH.ep, cr: CH.cr, last: CH.last, san: CH.san.slice() });
  const cap = !!S.b[m[1]]; CH.san.push(chessSAN(S, m));
  const n = applyMove(S, m); Object.assign(CH, { b: n.b, turn: n.turn, ep: n.ep, cr: n.cr, last: m, sel: null, moves: [] });
  sfx(cap ? 'hit' : 'click', cap ? .4 : .6); CH.over = chessStatus(chessState());
  if (mine && CH.vs) ixSend(CH.vs, { k: 'chessMove', m });
  chessDraw(); if (!CH.over && !CH.vs && CH.turn !== CH.me) setTimeout(chessAI, 380);
  if (CH.over && CH.over === CH.me) sfx('catch'); else if (CH.over && CH.over !== 'draw') sfx('hurt', .4);
};
chessAI = function () {
  if (!CH.on || CH.over || CH.vs || CH.turn === CH.me) return; CH.thinking = true;
  setTimeout(() => { const m = chAI2(chessState()); CH.thinking = false; if (m && CH.on && !CH.over && CH.turn !== CH.me) chessDo(m, false); }, 30);
};

// =============================== BOSTAN BEKÇİSİ ===============================
const ARC2 = { on: false, paused: false };
openArcade = function () {
  let M = $('arc2Modal');
  if (!M) {
    M = document.createElement('div'); M.id = 'arc2Modal'; M.className = 'modal dyn hidden';
    M.innerHTML = `<div class="card arc2"><div class="arc2Top"><h2>🕹️ Bostan Bekçisi</h2><button class="jRe" id="arc2Pause">⏸</button><button class="jRe" id="arc2Close">✕</button></div>
      <canvas id="arc2Cv" width="240" height="240"></canvas>
      <div class="arc2Help">Bilgisayar: <b>WASD</b> yürü · <b>Oklar</b> ateş · <b>P</b> duraklat — Telefon: sürükleyerek yürü, en yakına kendiliğinden ateş eder.</div>
      <div class="arc2Btns"><button class="jRe go" id="arc2Start">▶ Başla</button></div></div>`;
    document.body.appendChild(M);
    $('arc2Close').onclick = () => { ARC2.on = false; M.classList.add('hidden'); };
    $('arc2Start').onclick = arc2Start;
    $('arc2Pause').onclick = () => arc2Pause();
    const cv2 = $('arc2Cv'); const pos = e => { const r = cv2.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 240, (e.clientY - r.top) / r.height * 240]; };
    cv2.addEventListener('pointerdown', e => { if (!ARC2.on && !ARC2.over) return; if (ARC2.over) return; ARC2.touch = pos(e); ARC2.tv = [0, 0]; cv2.setPointerCapture(e.pointerId); });
    cv2.addEventListener('pointermove', e => { if (!ARC2.touch) return; const [x, y] = pos(e); ARC2.tv = [x - ARC2.touch[0], y - ARC2.touch[1]]; });
    const up = () => { ARC2.touch = null; ARC2.tv = [0, 0]; }; cv2.addEventListener('pointerup', up); cv2.addEventListener('pointercancel', up);
    addEventListener('keydown', e => { if (!ARC2.on || M.classList.contains('hidden')) return; if (e.key === 'p' || e.key === 'P') arc2Pause(); if ((e.key || '').startsWith('Arrow')) e.preventDefault(); });
  }
  M.classList.remove('hidden'); ARC2.over = false; ARC2.title = true; $('arc2Start').textContent = '▶ Başla'; arc2TitleLoop(performance.now());
};
function arc2Pause() { if (!ARC2.on) return; ARC2.paused = !ARC2.paused; $('arc2Pause').textContent = ARC2.paused ? '▶' : '⏸'; if (!ARC2.paused) { ARC2.last = performance.now(); requestAnimationFrame(arc2Loop); } else arc2Draw(); }
function arc2TitleLoop(now) {
  if (!ARC2.title || $('arc2Modal').classList.contains('hidden')) return;
  const g = $('arc2Cv').getContext('2d'), t = now / 1000; g.imageSmoothingEnabled = false;
  arc2Field(g, t, null);
  g.fillStyle = '#0008'; g.fillRect(0, 0, 240, 240);
  for (let i = 0; i < 5; i++) { const sp = SPR.slime[0][Math.floor(t * 4 + i) % 2], x = 30 + i * 45, y = 200 - Math.abs(Math.sin(t * 3 + i)) * 10; g.drawImage(sp, x - sp.width / 2, y - sp.height); }
  arc2Txt(g, 'BOSTAN', 120, 46 + Math.sin(t * 2) * 2, 20, '#ffe08a'); arc2Txt(g, 'BEKÇİSİ', 120, 68 + Math.sin(t * 2) * 2, 20, '#ffe08a');
  arc2Txt(g, 'Ekinlerini canavarlardan koru!', 120, 90, 8, '#fff');
  const top = W.arcTop || (W.arcHi ? [W.arcHi] : []);
  arc2Txt(g, '🏆 EN İYİLER', 120, 112, 9, '#7fe07f');
  if (!top.length) arc2Txt(g, 'Henüz rekor yok', 120, 128, 8, '#ccc');
  top.slice(0, 5).forEach((r, i) => { g.font = `8px ${PFONT}`; g.textAlign = 'left'; g.fillStyle = i ? '#fff' : '#ffd23a'; g.fillText(`${i + 1}. ${String(r.n).slice(0, 12)}`, 52, 128 + i * 12); g.textAlign = 'right'; g.fillText(String(r.s), 188, 128 + i * 12); });
  if (Math.floor(t * 2) % 2) arc2Txt(g, '▶ BAŞLA\'ya bas', 120, 222, 9, '#fff');
  requestAnimationFrame(arc2TitleLoop);
}
function arc2Txt(g, s, x, y, size, col, align = 'center') { g.font = `${size}px ${PFONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = '#1a0e04'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); }
const ARC_CROPS = [[60, 108], [96, 108], [132, 108], [168, 108], [78, 140], [114, 140], [150, 140]];
function arc2Start() {
  ARC2.title = false;
  Object.assign(ARC2, { on: true, paused: false, over: false, x: 120, y: 190, lives: 3, score: 0, wave: 1, kills: 0, need: 10, t: 0, bul: [], en: [], pw: [], fx: [], parts: [], cd: 0, spawn: 1, inv: 0, spd: 0, tri: 0, last: performance.now(), dir: 3, combo: 0, comboT: 0, best: 0, shake: 0, banner: 2, boss: null,
    crops: ARC_CROPS.map(([x, y]) => ({ x, y, hp: 3 })) });
  $('arc2Start').textContent = '↻ Yeniden'; $('arc2Pause').textContent = '⏸'; sfx('pickup'); requestAnimationFrame(arc2Loop);
}
function arc2Spawn(A) {
  const side = Math.floor(Math.random() * 4), t = 20 + Math.random() * 200, [x, y] = [[t, -6], [246, t], [t, 246], [-6, t]][side];
  const r = Math.random(), k = A.wave >= 3 && r < .18 ? 'crab' : r < .25 + A.wave * .03 ? 'bat' : 'slime';
  A.en.push({ x, y, k, hp: k === 'crab' ? 3 : 1, mx: k === 'crab' ? 3 : 1, sp: (k === 'bat' ? 46 : k === 'crab' ? 20 : 28) * (1 + A.wave * .04), fl: 0, eat: 0 });
}
function arc2Loop(now) {
  const A = ARC2; if (!A.on || A.paused || $('arc2Modal').classList.contains('hidden')) { if ($('arc2Modal').classList.contains('hidden')) A.on = false; return; }
  const dt = Math.min(.05, (now - A.last) / 1000); A.last = now; A.t += dt; const k = keys;
  // hareket
  let mx = (k.d ? 1 : 0) - (k.a ? 1 : 0), my = (k.s ? 1 : 0) - (k.w ? 1 : 0);
  if (A.touch) { const L = Math.hypot(A.tv[0], A.tv[1]); if (L > 6) { mx = A.tv[0] / L; my = A.tv[1] / L; } }
  const ml = Math.hypot(mx, my) || 1, sp = (A.spd > 0 ? 100 : 70) * dt;
  if (mx || my) { A.x = Math.max(10, Math.min(230, A.x + mx / ml * sp)); A.y = Math.max(16, Math.min(232, A.y + my / ml * sp)); A.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 1 : 2) : (my < 0 ? 3 : 0); A.moving = 1; } else A.moving = 0;
  A.spd -= dt; A.tri -= dt; A.inv -= dt; A.cd -= dt; A.comboT -= dt; if (A.comboT <= 0) A.combo = 0; A.shake = Math.max(0, A.shake - dt * 20); A.banner -= dt;
  // ateş
  let sx = (k.arrowright ? 1 : 0) - (k.arrowleft ? 1 : 0), sy = (k.arrowdown ? 1 : 0) - (k.arrowup ? 1 : 0);
  const targets = A.boss ? [...A.en, A.boss] : A.en;
  if (!sx && !sy && targets.length) { let best = null, bd = 1e9; for (const e of targets) { const d = Math.hypot(e.x - A.x, e.y - A.y); if (d < bd) { bd = d; best = e; } } if (best && bd < 150) { sx = best.x - A.x; sy = best.y - A.y; } }
  if ((sx || sy) && A.cd <= 0) { const L = Math.hypot(sx, sy), an = Math.atan2(sy / L, sx / L); for (const o of A.tri > 0 ? [-.22, 0, .22] : [0]) A.bul.push({ x: A.x, y: A.y - 6, vx: Math.cos(an + o) * 200, vy: Math.sin(an + o) * 200, l: .9 }); A.cd = .2; sfx('swish', .25); }
  for (const b of A.bul) { b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt; }
  A.bul = A.bul.filter(b => b.l > 0 && b.x > -4 && b.x < 244 && b.y > -4 && b.y < 244);
  // doğma ve dalgalar
  if (A.banner <= 0 && !A.boss) { A.spawn -= dt; if (A.spawn <= 0 && A.kills < A.need) { A.spawn = Math.max(.3, 1.3 - A.wave * .09); arc2Spawn(A); } }
  if (!A.boss && A.kills >= A.need && !A.en.length) {
    A.wave++; A.kills = 0; A.need = 10 + A.wave * 4; A.banner = 2;
    if (A.wave % 5 === 0) { A.boss = { x: 120, y: -20, hp: 30 + A.wave * 4, mx: 30 + A.wave * 4, sp: 16, fl: 0, sp2: 0 }; A.fx.push({ txt: 'BOSS: DEV SÜMÜKLÜ!', y: 100, l: 2.2, c: '#ff7a5a' }); sfx('hurt', .6); }
    else A.fx.push({ txt: `${A.wave}. DALGA`, y: 100, l: 1.8, c: '#ffe08a' });
    for (const c of A.crops) if (c.hp > 0) c.hp = Math.min(3, c.hp + 1);
  }
  // düşmanlar: sümüklü ve yengeç ekinlere, yarasa oyuncuya gider
  const alive = A.crops.filter(c => c.hp > 0);
  for (const e of A.en) {
    let tx = A.x, ty = A.y; if (e.k !== 'bat' && alive.length) { let bc = null, bd = 1e9; for (const c of alive) { const d = Math.hypot(c.x - e.x, c.y - e.y); if (d < bd) { bd = d; bc = c; } } tx = bc.x; ty = bc.y; e.tgt = bc; }
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1; e.fl -= dt;
    if (e.tgt && d < 7) { e.eat += dt; if (e.eat > 1.2) { e.eat = 0; e.tgt.hp--; sfx('squish', .3); A.shake = 2; for (let i = 0; i < 5; i++) A.parts.push({ x: e.tgt.x, y: e.tgt.y, vx: (Math.random() - .5) * 60, vy: -Math.random() * 60, l: .5, c: '#5aae3b' }); } }
    else { e.x += dx / d * e.sp * dt + (e.k === 'bat' ? Math.sin(A.t * 6 + e.y) * 22 * dt : 0); e.y += dy / d * e.sp * dt; }
    if (Math.hypot(A.x - e.x, A.y - 4 - e.y) < 9 && A.inv <= 0) { arc2Hurt(A); if (!A.on) return; break; }
  }
  // boss
  if (A.boss) {
    const B = A.boss; B.fl -= dt; B.sp2 -= dt; if (B.y < 50) B.y += 30 * dt; else { B.x += Math.sin(A.t * .8) * 40 * dt; }
    if (B.sp2 <= 0 && B.y >= 50) { B.sp2 = 2.2; for (let i = 0; i < 3; i++) A.en.push({ x: B.x + (i - 1) * 14, y: B.y + 10, k: 'slime', hp: 1, mx: 1, sp: 34, fl: 0, eat: 0 }); }
    if (Math.hypot(A.x - B.x, A.y - B.y) < 20 && A.inv <= 0) { arc2Hurt(A); if (!A.on) return; }
  }
  // çarpışmalar
  for (const b of A.bul) {
    if (b.hit) continue;
    for (const e of A.en) if (!e.dead && Math.hypot(b.x - e.x, b.y - (e.y - 5)) < 8) { b.hit = 1; b.l = 0; e.hp--; e.fl = .1; if (e.hp <= 0) arc2Kill(A, e); break; }
    if (!b.hit && A.boss && Math.hypot(b.x - A.boss.x, b.y - A.boss.y + 10) < 18) { b.hit = 1; b.l = 0; A.boss.hp--; A.boss.fl = .08; if (A.boss.hp <= 0) { const B = A.boss; A.boss = null; A.score += 500 * Math.max(1, A.combo); A.fx.push({ txt: 'BOSS YENİLDİ! +500', y: 110, l: 2, c: '#7fe07f' }); A.shake = 6; sfx('catch'); for (let i = 0; i < 40; i++) A.parts.push({ x: B.x, y: B.y, vx: (Math.random() - .5) * 160, vy: (Math.random() - .5) * 160, l: 1, c: ['#7fd0ff', '#5ad04a', '#ffe08a'][i % 3] }); A.pw.push({ x: B.x, y: B.y + 10, k: '❤️', l: 10 }); A.kills = A.need; } }
  }
  A.en = A.en.filter(e => !e.dead);
  for (const p of A.pw) { p.l -= dt; if (Math.hypot(p.x - A.x, p.y - A.y) < 11) { p.l = 0; if (p.k === '☕') A.spd = 8; else if (p.k === '🔱') A.tri = 8; else if (p.k === '🌱') { for (const c of A.crops) c.hp = 3; } else A.lives = Math.min(5, A.lives + 1); A.fx.push({ txt: { '☕': 'HIZ!', '🔱': 'ÜÇLÜ ATIŞ!', '🌱': 'EKİNLER İYİLEŞTİ!', '❤️': '+1 CAN' }[p.k], y: 150, l: 1.2, c: '#fff' }); sfx('pickup'); } }
  A.pw = A.pw.filter(p => p.l > 0);
  for (const p of A.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.l -= dt; } A.parts = A.parts.filter(p => p.l > 0);
  for (const f of A.fx) f.l -= dt; A.fx = A.fx.filter(f => f.l > 0);
  if (!A.crops.some(c => c.hp > 0)) return arc2Over('Bütün ekinler yendi!');
  arc2Draw(); requestAnimationFrame(arc2Loop);
}
function arc2Kill(A, e) {
  e.dead = 1; A.kills++; A.combo = Math.min(5, A.combo + 1); A.comboT = 1.6; A.best = Math.max(A.best, A.combo);
  const pts = (e.k === 'crab' ? 30 : e.k === 'bat' ? 15 : 10) * A.combo; A.score += pts;
  A.fx.push({ txt: '+' + pts + (A.combo > 1 ? ' x' + A.combo : ''), x: e.x, y: e.y - 10, l: .7, c: A.combo > 2 ? '#ffb347' : '#fff', small: 1 });
  for (let i = 0; i < 8; i++) A.parts.push({ x: e.x, y: e.y - 4, vx: (Math.random() - .5) * 90, vy: -Math.random() * 70, l: .45, c: e.k === 'bat' ? '#8a6ab8' : e.k === 'crab' ? '#e07a4a' : '#7fd0ff' });
  sfx('squish', .35); if (Math.random() < .09) A.pw.push({ x: e.x, y: e.y, k: pick(['☕', '🔱', '❤️', '🌱']), l: 8 });
}
function arc2Hurt(A) { A.lives--; A.inv = 1.6; A.shake = 5; sfx('hurt'); vibrate(80); A.en = A.en.filter(q => Math.hypot(q.x - A.x, q.y - A.y) > 40); if (A.lives <= 0) arc2Over('Canın bitti!'); }
function arc2Field(g, t, A) {
  g.fillStyle = '#5a8a3a'; g.fillRect(0, 0, 240, 240); g.fillStyle = '#6a9a46'; for (let i = 0; i < 80; i++) g.fillRect((i * 37) % 240, (i * 53 + Math.floor(i / 7) * 11) % 240, 3, 1);
  g.fillStyle = '#4a7a30'; for (let i = 0; i < 40; i++) g.fillRect((i * 71) % 240, (i * 29) % 240, 1, 2);
  // çit
  g.fillStyle = '#8a5a2e'; for (let x = 36; x <= 204; x += 12) { g.fillRect(x, 88, 2, 8); g.fillRect(x, 156, 2, 8); } g.fillRect(36, 90, 170, 1); g.fillRect(36, 158, 170, 1);
  const crops = A ? A.crops : ARC_CROPS.map(([x, y]) => ({ x, y, hp: 3 }));
  for (const c of crops) {
    g.fillStyle = '#7a5a3a'; g.fillRect(c.x - 9, c.y - 4, 18, 9); g.fillStyle = '#6a4a2e'; g.fillRect(c.x - 9, c.y + 3, 18, 2);
    if (c.hp > 0) { const h = c.hp, sw = Math.sin(t * 2 + c.x) * .6; g.fillStyle = '#3f8a32'; g.fillRect(c.x - 1 + sw, c.y - 3 - h * 2, 2, 3 + h * 2); g.fillStyle = '#5aae3b'; g.fillRect(c.x - 5 + sw, c.y - 3 - h * 2, 4, 3); g.fillRect(c.x + 1 + sw, c.y - 5 - h * 2, 4, 3); if (h >= 3) { g.fillStyle = '#e8803a'; g.fillRect(c.x - 2, c.y - 1, 4, 4); } }
    else { g.fillStyle = '#6a5a3a'; g.fillRect(c.x - 3, c.y - 2, 6, 1); }
    if (A && c.hp > 0 && c.hp < 3) { g.fillStyle = '#000a'; g.fillRect(c.x - 7, c.y + 7, 14, 3); g.fillStyle = c.hp === 1 ? '#e74c3c' : '#f4d03f'; g.fillRect(c.x - 6, c.y + 8, 12 * c.hp / 3, 1); }
  }
}
function arc2Draw() {
  const g = $('arc2Cv').getContext('2d'), A = ARC2; g.imageSmoothingEnabled = false;
  g.save(); if (A.shake > 0) g.translate((Math.random() - .5) * A.shake, (Math.random() - .5) * A.shake);
  arc2Field(g, A.t, A);
  for (const p of A.pw) { const bob = Math.sin(A.t * 5 + p.x) * 2; if (p.l > 2 || Math.floor(A.t * 8) % 2) { g.font = '11px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.k, p.x, p.y + bob); } }
  for (const e of A.en) { const set = e.k === 'slime' ? SPR.slime[0] : SPR[e.k]; const sp = set[Math.floor(A.t * 5 + e.x) % 2]; g.fillStyle = '#0003'; g.beginPath(); g.ellipse(e.x, e.y + 2, sp.width * .35, 1.6, 0, 0, 7); g.fill(); if (e.fl > 0) g.globalAlpha = .4; g.drawImage(sp, Math.round(e.x - sp.width / 2), Math.round(e.y - sp.height + 3)); g.globalAlpha = 1; if (e.mx > 1) { g.fillStyle = '#000a'; g.fillRect(e.x - 6, e.y - sp.height - 1, 12, 2); g.fillStyle = '#e74c3c'; g.fillRect(e.x - 6, e.y - sp.height - 1, 12 * e.hp / e.mx, 2); } }
  if (A.boss) { const B = A.boss, sp = SPR.slime[Math.min(2, SPR.slime.length - 1)][Math.floor(A.t * 3) % 2]; g.fillStyle = '#0004'; g.beginPath(); g.ellipse(B.x, B.y + 4, 18, 4, 0, 0, 7); g.fill(); if (B.fl > 0) g.globalAlpha = .5; g.drawImage(sp, Math.round(B.x - sp.width), Math.round(B.y - sp.height * 2 + 6), sp.width * 2, sp.height * 2); g.globalAlpha = 1; }
  for (const b of A.bul) { g.fillStyle = '#fff6c0'; g.fillRect(b.x - 1.5, b.y - 1.5, 3, 3); g.fillStyle = '#ffd23a88'; g.fillRect(b.x - b.vx * .012 - 1, b.y - b.vy * .012 - 1, 2, 2); }
  if (!(A.inv > 0 && Math.floor(A.t * 10) % 2)) { g.fillStyle = '#0003'; g.beginPath(); g.ellipse(A.x, A.y + 1, 5, 1.6, 0, 0, 7); g.fill(); g.drawImage(charSpr(me.look, A.dir, A.moving ? [0, 1, 0, 2][Math.floor(A.t * 8) % 4] : 0), Math.round(A.x - 8), Math.round(A.y - 22), 16, 24); }
  for (const p of A.parts) { g.globalAlpha = Math.min(1, p.l * 2.5); g.fillStyle = p.c; g.fillRect(p.x, p.y, 2, 2); } g.globalAlpha = 1;
  g.restore();
  // HUD
  g.fillStyle = '#0008'; g.fillRect(0, 0, 240, 16);
  arc2Txt(g, `${A.score}`, 6, 8, 9, '#fff', 'left'); arc2Txt(g, `DALGA ${A.wave}`, 120, 8, 8, '#ffe08a');
  for (let i = 0; i < 5; i++) { const x = 228 - i * 10; g.fillStyle = i < A.lives ? '#e74c3c' : '#4a2a2a'; g.fillRect(x - 3, 5, 3, 3); g.fillRect(x + 1, 5, 3, 3); g.fillRect(x - 3, 7, 7, 3); g.fillRect(x - 1, 10, 3, 2); }
  if (!A.boss) { g.fillStyle = '#0006'; g.fillRect(60, 18, 120, 3); g.fillStyle = '#7fe07f'; g.fillRect(60, 18, 120 * Math.min(1, A.kills / A.need), 3); }
  else { g.fillStyle = '#000a'; g.fillRect(40, 20, 160, 6); g.fillStyle = '#e74c3c'; g.fillRect(41, 21, 158 * A.boss.hp / A.boss.mx, 4); arc2Txt(g, 'DEV SÜMÜKLÜ', 120, 31, 6, '#ffb0a0'); }
  if (A.combo > 1) arc2Txt(g, `KOMBO x${A.combo}`, 234, 26, 8, A.combo > 3 ? '#ff7a3a' : '#ffd23a', 'right');
  let py = 26; if (A.spd > 0) { g.font = '10px sans-serif'; g.textAlign = 'left'; g.fillText('☕', 4, py + 2); py += 12; } if (A.tri > 0) { g.font = '10px sans-serif'; g.textAlign = 'left'; g.fillText('🔱', 4, py + 2); }
  for (const f of A.fx) { g.globalAlpha = Math.min(1, f.l * 2); if (f.small) arc2Txt(g, f.txt, f.x, f.y - (.7 - f.l) * 20, 7, f.c); else arc2Txt(g, f.txt, 120, f.y, 13, f.c); } g.globalAlpha = 1;
  if (A.paused) { g.fillStyle = '#000a'; g.fillRect(0, 0, 240, 240); arc2Txt(g, 'DURAKLATILDI', 120, 110, 14, '#fff'); arc2Txt(g, 'Devam için ▶ ya da P', 120, 132, 8, '#ddd'); }
}
function arc2Over(why) {
  const A = ARC2; A.on = false; A.over = true; arc2Draw();
  const g = $('arc2Cv').getContext('2d'); g.fillStyle = '#000c'; g.fillRect(0, 0, 240, 240);
  arc2Txt(g, 'OYUN BİTTİ', 120, 50, 18, '#ffe08a'); arc2Txt(g, why, 120, 72, 8, '#ffb0a0');
  const rows = [['Puan', A.score], ['Dalga', A.wave], ['En iyi kombo', 'x' + A.best]];
  rows.forEach(([k, v], i) => { arc2Txt(g, k, 70, 100 + i * 16, 9, '#ccc', 'left'); arc2Txt(g, String(v), 170, 100 + i * 16, 9, '#fff', 'right'); });
  const top = W.arcTop || [], rank = top.filter(r => r.s >= A.score).length + 1;
  if (A.score > 0 && rank <= 5) { arc2Txt(g, rank === 1 ? '🏆 YENİ REKOR!' : `🏅 ${rank}. sıraya girdin!`, 120, 160, 11, '#7fe07f'); sfx('catch'); }
  arc2Txt(g, '↻ Yeniden ile tekrar oyna', 120, 210, 8, '#fff');
  if (A.score > 0) act({ k: 'arcHi', s: A.score, w: A.wave });
  gainXP('combat', Math.min(50, Math.floor(A.score / 25)));
}
// ilk 5 rekor tablosu (kurucuda tutulur, herkese gider)
arcHiAction = function (pid, a, r) {
  const p = pid === 'host' ? me : others[pid], n = (p && p.name) || 'Çiftçi', s = a.s | 0;
  if (!W.arcHi || s > W.arcHi.s) W.arcHi = { s, n };
  W.arcTop = (W.arcTop || (W.arcHi ? [W.arcHi] : [])).concat([{ s, n, w: a.w | 0 }]).sort((x, y) => y.s - x.s).filter((v, i, arr) => arr.findIndex(q => q.s === v.s && q.n === v.n) === i).slice(0, 5);
  dirty = true; r.ok = true;
};

// rakip pes edince doğru mesaj
const _chessIx2 = chessIx;
chessIx = function (m) { if (m.k === 'chessEnd') CH.resign = 1; return _chessIx2(m); };
