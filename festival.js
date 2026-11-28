'use strict';
/* =========================================================
   Takvim, doğum günleri ve mevsim festivalleri
   ========================================================= */
const FESTS = [
  { id: 'cicek', s: 0, d: 13, n: 'Çiçek Bayramı', e: '🌸', t0: 540, t1: 1320, desc: 'Meydan çiçeklerle donanır. Sevdiğin biriyle Çiçek Dansı\'na katıl!' },
  { id: 'balik', s: 1, d: 11, n: 'Balık Yarışması', e: '🎣', t0: 540, t1: 1320, desc: '3 saat içinde en çok balığı yakalayan kazanır! Muhtar\'dan kaydını yaptır.' },
  { id: 'hasat', s: 2, d: 16, n: 'Hasat Panayırı', e: '🎃', t0: 540, t1: 1320, desc: 'En güzel ürününü sergile, jüri değerlendirsin. Panayır tezgahında özel eşyalar var.' },
  { id: 'kandil', s: 3, d: 25, n: 'Kandil Gecesi', e: '🏮', t0: 1020, t1: 1440, desc: 'Gökyüzüne fenerler uçurulur. Gizli dostuna hediye ver, o da sana versin!' },
];
const BDAY = { fatma: [0, 5], hasan: [0, 9], deniz: [0, 17], ahmet: [0, 20], ece: [0, 26], kemal: [1, 3], mert: [1, 8], kaan: [1, 15], ayse: [1, 18], emre: [1, 24], elif: [2, 4], burak: [2, 7], selim: [2, 10], riza: [2, 22], gul: [2, 27], zeynep: [3, 3], bahattin: [3, 8], can: [3, 14], selin: [3, 19] };
const festToday = () => { if (!W) return null; const s = seasonOf(W.day), d = seasonDay(W.day); return FESTS.find(f => f.s === s && f.d === d) || null; };
const festActive = () => { const f = festToday(); return f && W.time >= f.t0 && W.time < f.t1 ? f : null; };
const isBday = id => { const b = BDAY[id]; return !!(b && W && seasonOf(W.day) === b[0] && seasonDay(W.day) === b[1]); };
const festKey = f => `dc_fest_${(W && W.code) || 'x'}_${me.name}_${f.id}_${yearOf(W.day)}`;
const festDone = f => !!localStorage.getItem(festKey(f));
const setFestDone = f => localStorage.setItem(festKey(f), '1');

// ---------------- host: festival günü ----------------
function festSpots() { const m = MAPS.town, out = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = 5 + (i % 3); out.push(nearestWalkable(m, Math.round(30 + Math.cos(a) * r * 1.4), Math.round(21 + Math.sin(a) * r * .8))); } return out; }
function festTick() {
  if (role !== 'host' || !W || !W.story) return;
  const f = festToday();
  for (const [id, d] of Object.entries(NPCS)) {
    if (f && d._fest !== W.day) { d.schedFB = d.sched; const sp = festSpots()[Object.keys(NPCS).indexOf(id) % 24], home = d.sched[0]; d.sched = [home, [f.t0, 'town', sp[0], sp[1], 0], [Math.min(1439, f.t1), home[1], home[2], home[3], 0]]; d._fest = W.day; }
    else if (!f && d._fest) { d.sched = d.schedFB || d.sched; delete d._fest; delete d.schedFB; }
  }
  if (f && W.time >= f.t0 && W.festEv !== W.day) { W.festEv = W.day; W.story.ev.push(`fest:${f.id}:${W.day}`); dirty = true; }
  W.fishC = W.fishC || {};
}
function festAction(pid, a, r) {
  const p = pid === 'host' ? me : others[pid], name = (p && p.name) || 'Çiftçi';
  if (a.k === 'festPrize') { W.money += Math.max(0, Math.min(TL(2500), a.amt | 0)); r.ok = true; dirty = true; }
  else if (a.k === 'buyFest' && IT[a.item]) { const price = Math.max(1, a.price | 0); if (W.money < price) { r.msg = 'Yeterli paran yok 💸'; return; } W.money -= price; r.give[a.item] = (r.give[a.item] || 0) + Math.min(20, a.n | 0 || 1); r.msg = `🛒 ${IT[a.item].n} aldın`; r.ok = true; dirty = true; }
  else if (a.k === 'festFriend' && NPCS[a.npc]) { const fr = W.friend[name] || (W.friend[name] = {}); fr[a.npc] = Math.min(Math.max(heartCap(name, a.npc), fr[a.npc] || 0), (fr[a.npc] || 0) + Math.min(120, a.n | 0)); r.ok = true; dirty = true; }
}
function festMorningToast() {
  if (!W) return; const f = festToday(), key = 'fm_' + W.day;
  if (f && festTick._t !== key) { festTick._t = key; setTimeout(() => toast(`${f.e} Bugün ${f.n}! ${fmtTime(f.t0)}'da kasaba meydanına gel, Muhtar Hasan ile konuş.`), 2500); }
  for (const [id, b] of Object.entries(BDAY)) if (isBday(id) && festTick._b !== W.day) { festTick._b = W.day; setTimeout(() => toast(`🎂 Bugün doğum günü: ${NPCS[id].n}! Hediyeler 8 kat değerli.`), 5000); }
}

// ---------------- festival ara sahneleri ----------------
const _dynScene1 = dynScene;
dynScene = function (id) {
  if (!id.startsWith('fest:')) return _dynScene1(id);
  const f = FESTS.find(q => q.id === id.split(':')[1]); if (!f) return false;
  const L = {
    cicek: ['Kasaba meydanı rengarenk çiçeklerle süslendi, havada bahar kokusu var.', 'Bu yıl da Çiçek Bayramı\'na hoş geldiniz! Akşama kadar dans, müzik ve eğlence var!', 'Bir partner bulup Çiçek Dansı\'na katılmayı unutmayın! 💃'],
    balik: ['Göl kıyısında oltalar hazır, herkes heyecanlı.', 'Balık Yarışması başlıyor! 3 saat içinde en çok balığı tutan kupayı alır!', 'Rıza ağabey geçen yılın şampiyonu... Bakalım bu yıl onu kim geçecek? 🎣'],
    hasat: ['Meydanda panayır tezgahları kuruldu, balkabakları her yerde.', 'Hasat Panayırı\'na hoş geldiniz! Çiftçiler, en güzel ürününüzü jüriye getirin!', 'Kazananlara para ödülü ve kurdele var! 🎃'],
    kandil: ['Gece çöktü, meydan kandillerle ışıl ışıl.', 'Kandil Gecesi\'ne hoş geldiniz. Bu gece gizli dostunuza hediye verme gecesi!', 'Dileklerinizi fenerlere yazın, gökyüzüne uçuralım... 🏮'],
  }[f.id];
  SCENES[id] = [{ bg: 'festival', lines: [N('', L[0]), N('Muhtar Hasan', L[1]), N('Muhtar Hasan', L[2])] }];
  return true;
};
function drawFestDeco(g, m, now) {
  const f = festToday(); if (!f || m.id !== 'town') return;
  const cols = f.id === 'kandil' ? ['#ff9a3a', '#ffd23a', '#ff6a3a'] : f.id === 'hasat' ? ['#e67e22', '#c0392b', '#f4d03f'] : f.id === 'balik' ? ['#3d8fd0', '#ffffff', '#5ac8f0'] : ['#ff6b8b', '#ffd84a', '#ffffff', '#b48cff'];
  const cx = 30.5 * T, cy = 19.5 * T;
  for (let r = 0; r < 2; r++) {
    const R = (7 + r * 3) * T; g.strokeStyle = '#5a3a22'; g.lineWidth = .6; g.beginPath();
    for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * .55 - 14; i ? g.lineTo(x, y + Math.sin(i * 1.7) * 2) : g.moveTo(x, y); } g.stroke();
    for (let i = 0; i < 32; i++) { const a = (i + .5) / 32 * Math.PI * 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * .55 - 13; g.fillStyle = cols[i % cols.length];
      if (f.id === 'kandil') { const gl = .6 + .4 * Math.sin(now / 300 + i); g.globalAlpha = gl; g.fillRect(x - 2, y, 4, 5); g.globalAlpha = 1; } else { g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.lineTo(x, y + 5); g.fill(); } }
  }
  if (f.id === 'kandil' && W.time > 1140) for (let i = 0; i < 10; i++) { const t = ((now / 9000) + i / 10) % 1, x = cx + Math.sin(i * 2.3) * 120, y = cy - t * 220; g.globalAlpha = 1 - t; g.fillStyle = '#ffb347'; g.fillRect(x - 2, y, 4, 5); g.fillStyle = '#fff3b0'; g.fillRect(x - 1, y + 1, 2, 2); } g.globalAlpha = 1;
  if (f.id === 'cicek') for (let i = 0; i < 14; i++) { g.fillStyle = ['#ff9ec4', '#ffffff', '#ffd84a'][i % 3]; g.fillRect(cx - 160 + ((i * 47 + now / 25) % 320), cy - 100 + ((i * 31 + now / 18) % 200), 2, 2); }
}

// ---------------- festival penceresi ----------------
let fishContest = null;
function openFestival() {
  const f = festActive(); if (!f) return;
  let M = $('festModal');
  if (!M) { M = document.createElement('div'); M.id = 'festModal'; M.className = 'modal dyn hidden'; M.innerHTML = '<div class="card wide"><h2 id="festT"></h2><p class="hint" id="festD"></p><div id="festBody"></div><button class="big" id="festClose">Kapat</button></div>'; document.body.appendChild(M); $('festClose').onclick = () => M.classList.add('hidden'); }
  $('festT').textContent = `${f.e} ${f.n}`; $('festD').textContent = f.desc;
  const B = $('festBody'); B.innerHTML = '';
  const sec = (title, html) => { const d = document.createElement('div'); d.className = 'ccBundle'; d.innerHTML = `<div class="ccH"><b>${title}</b></div>`; if (html) { const c = document.createElement('div'); c.innerHTML = html; d.appendChild(c); } B.appendChild(d); return d; };
  const btn = (box, t, fn, dis) => { const b = document.createElement('button'); b.className = 'jRe'; b.textContent = t; b.disabled = !!dis; b.onclick = fn; box.appendChild(b); return b; };
  const done = festDone(f), fr = (W.friend && W.friend[me.name]) || {};
  if (f.id === 'cicek') {
    const box = sec('💃 Çiçek Dansı', done ? '<p>Bu yıl dansını ettin! 💐</p>' : '<p>Bir dans partneri seç (en az 4 kalp). Dans ilişkinizi güçlendirir!</p>');
    if (!done) {
      for (const id of Object.keys(DATABLE)) { const h = hearts(fr[id] || 0); btn(box, `${NPCS[id].n} (${h}♥)`, () => { act({ k: 'festFriend', npc: id, n: 100 }); setFestDone(f); me.emote = { k: 'dance', t: Date.now() }; M.classList.add('hidden'); toast(`💃 ${NPCS[id].n} ile Çiçek Dansı ettiniz! (+1 kalp)`); sfx('catch'); }, h < 4); }
      const c = coupleOf(me.name), pn = c && partnerName(c, me.name); if (pn) btn(box, `💑 ${pn} ile dans et`, () => { setFestDone(f); me.emote = { k: 'dance', t: Date.now() }; const o = Object.values(others).find(q => q.name === pn); if (o) ixSend(o.id, { k: 'hug' }); M.classList.add('hidden'); toast(`💃 ${pn} ile dans ettiniz!`); });
    }
  }
  if (f.id === 'balik') {
    const fc = fishContest && fishContest.day === W.day ? fishContest : null;
    const box = sec('🎣 Balık Yarışması', done ? '<p>Yarışmayı tamamladın! 🏆</p>' : fc ? `<p>Yarışma sürüyor! Yakalanan: <b>${fc.n}</b> · Bitiş: ${fmtTime(fc.end)}</p>` : '<p>Kaydını yaptır, 3 oyun saati içinde tutabildiğin kadar balık tut! Rakipler: Rıza, Burak, Kaan.</p>');
    if (!done && !fc) btn(box, '📝 Kaydol ve başla', () => { fishContest = { day: W.day, n: 0, end: Math.min(1300, W.time + 180) }; M.classList.add('hidden'); toast('🎣 Yarışma başladı! Hemen balık tutmaya koş!'); });
  }
  if (f.id === 'hasat') {
    const box = sec('🏆 Ürününü sergile', done ? '<p>Bu yılki sergiye katıldın! 🎃</p>' : '<p>Çantandan bir ürün seç. Jüri değerine ve emeğine bakar (ürün sende kalır).</p>');
    if (!done) { const seen = new Set(); for (const s of inv) { if (!s || seen.has(s.id) || !IT[s.id].sell || IT[s.id].tool) continue; seen.add(s.id); const it = IT[s.id]; const b = btn(box, '', () => judgeHarvest(s.id, f, M)); b.innerHTML = `<img class="inl" src="${ICON_URL[s.id] || ''}"> ${it.n}`; } if (!seen.size) box.appendChild(Object.assign(document.createElement('p'), { textContent: 'Çantanda sergilenecek ürün yok.' })); }
  }
  if (f.id === 'kandil') {
    const pal = festPal();
    const box = sec('🎁 Gizli Dost', done ? '<p>Gizli dostuna hediyeni verdin! 🏮</p>' : `<p>Bu yılki gizli dostun: <b>${NPCS[pal].n}</b>. Ona bir hediye seç:</p>`);
    if (!done) { const seen = new Set(); for (const s of inv) { if (!s || seen.has(s.id) || !IT[s.id].sell || IT[s.id].tool || IT[s.id].armor) continue; seen.add(s.id); const b = btn(box, '', () => giftPal(pal, s.id, f, M)); b.innerHTML = `<img class="inl" src="${ICON_URL[s.id] || ''}"> ${IT[s.id].n}`; } }
  }
  const shop = sec('🛒 Festival Tezgahı', '<p>Bu güne özel eşyalar:</p>');
  for (const [id, n, price] of festShop(f)) { if (!IT[id]) continue; const b = btn(shop, '', () => { if (W.money < price) return toast('Yeterli paran yok 💸'); if (!canFit(id, n)) return toast('🎒 Envanterde yer yok'); act({ k: 'buyFest', item: id, n, price }); }); b.innerHTML = `<img class="inl" src="${ICON_URL[id] || ''}"> ${IT[id].n}${n > 1 ? ' ×' + n : ''} — ${price} ₺`; }
  M.classList.remove('hidden');
}
function festShop(f) {
  return { cicek: [['s_straw', 10, 700], ['buket', 1, 150], ['f_plant', 1, 60], ['f_xvase', 1, 120]], balik: [['ok', 20, 60], ['f_xpot', 1, 90], ['kahve', 3, 90], ['iksir', 2, 250]], hasat: [['fert', 20, 300], ['s_pumpkin', 5, 650], ['c_keg', 1, 1500], ['f_xbasket', 1, 60]], kandil: [['f_lamp', 1, 250], ['f_xcandles', 1, 100], ['salep', 3, 120], ['kurabiye', 3, 300]] }[f.id] || [];
}
function festPal() { const ids = Object.keys(NPCS); let h = 0; for (const ch of me.name + yearOf(W.day)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return ids[h % ids.length]; }
function giftPal(pal, id, f, M) {
  invRemove(id, 1); buildHotbar(); saveInv(); act({ k: 'festFriend', npc: pal, n: 80 }); setFestDone(f);
  const back = pick(['kofte', 'iksir', 'kahve', 'kurabiye', 'sutlac', 'bal', 'pinar'].filter(k => IT[k] && k !== 'pinar'));
  invAdd(back, 1); buildHotbar(); saveInv(); M.classList.add('hidden'); sfx('catch');
  toast(`🏮 ${NPCS[pal].n} hediyene bayıldı ve sana ${IT[back].n} verdi!`);
}
function judgeHarvest(id, f, M) {
  const it = IT[id], base = (it.sell || 0) * (ARTISAN.has(id) ? 1.3 : 1) * (CROPS[id] ? 1.2 : 1);
  const rivals = [['Fatma Teyze', 180 + Math.random() * 120], ['Usta Ahmet', 120 + Math.random() * 200], ['Burak', 200 + Math.random() * 200]];
  const all = [...rivals, [me.name, base]].sort((a, b) => b[1] - a[1]), place = all.findIndex(e => e[0] === me.name) + 1;
  const prize = TL([1000, 500, 200][place - 1] || 50); setFestDone(f); act({ k: 'festPrize', amt: prize }); M.classList.add('hidden');
  toast(place === 1 ? `🥇 ${it.n} birinci oldu! +${prize} ₺` : place === 2 ? `🥈 İkinci oldun! +${prize} ₺` : place === 3 ? `🥉 Üçüncü oldun! +${prize} ₺` : `Katılım ödülü: +${prize} ₺`);
  sfx(place <= 2 ? 'catch' : 'coin');
}
function fishContestCatch() { if (fishContest && fishContest.day === W.day && W.time < fishContest.end) { fishContest.n++; toast(`🎣 Yarışma: ${fishContest.n} balık!`); } }
function fishContestTick() {
  const fc = fishContest; if (!fc || fc.over || !W || fc.day !== W.day || W.time < fc.end) return;
  fc.over = 1; const f = FESTS[1]; setFestDone(f);
  const riv = [['Balıkçı Rıza', 4 + Math.floor(Math.random() * 3)], ['Çiçekçi Burak', 2 + Math.floor(Math.random() * 3)], ['Gitarist Kaan', 1 + Math.floor(Math.random() * 2)]];
  const all = [...riv, [me.name, fc.n]].sort((a, b) => b[1] - a[1]), place = all.findIndex(e => e[0] === me.name) + 1, prize = [1500, 700, 300][place - 1] || 50;
  act({ k: 'festPrize', amt: prize });
  toast(`🎣 Yarışma bitti! ${fc.n} balıkla ${place}. oldun! +${prize} ₺ (${all.map(e => e[0].split(' ').pop() + ':' + e[1]).join(', ')})`);
}

// ---------------- takvim ----------------
let calSeason = null;
function openCalendar() {
  if (!W) return; if (calSeason === null) calSeason = seasonOf(W.day);
  let M = $('calModal');
  if (!M) { M = document.createElement('div'); M.id = 'calModal'; M.className = 'modal dyn hidden'; M.innerHTML = '<div class="card wide"><div class="calHead"><button id="calPrev">◀</button><h2 id="calT"></h2><button id="calNext">▶</button></div><div id="calGrid"></div><div id="calList"></div><button class="big" id="calClose">Kapat</button></div>'; document.body.appendChild(M);
    $('calClose').onclick = () => { M.classList.add('hidden'); calSeason = null; }; $('calPrev').onclick = () => { calSeason = (calSeason + 3) % 4; openCalendar(); }; $('calNext').onclick = () => { calSeason = (calSeason + 1) % 4; openCalendar(); }; }
  const S = SEASONS[calSeason], cur = seasonOf(W.day) === calSeason, today = seasonDay(W.day);
  $('calT').textContent = `${S.e} ${S.n} · ${yearOf(W.day)}. yıl`;
  let h = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(d => `<div class="calDn">${d}</div>`).join('');
  const ev = [];
  for (let d = 1; d <= SEASON_LEN; d++) {
    const f = FESTS.find(q => q.s === calSeason && q.d === d), bd = Object.entries(BDAY).filter(([, b]) => b[0] === calSeason && b[1] === d).map(([id]) => id);
    h += `<div class="calDay${cur && d === today ? ' today' : ''}${cur && d < today ? ' past' : ''}${f ? ' fest' : ''}"><b>${d}</b>${f ? `<span class="calE">${f.e}</span>` : ''}${bd.map(id => `<img src="${portraitURL(id)}" title="${NPCS[id].n}">`).join('')}</div>`;
    if (f) ev.push(`<div>${f.e} <b>${d}. gün:</b> ${f.n} — ${f.desc}</div>`); for (const id of bd) ev.push(`<div>🎂 <b>${d}. gün:</b> Doğum günü: ${NPCS[id].n} (sevdiği: ${IT[NPCS[id].loves[0]] ? IT[NPCS[id].loves[0]].n : '?'})</div>`);
  }
  $('calGrid').innerHTML = h; $('calList').innerHTML = ev.join('') + (cur ? `<hr><div>🎣 <b>Şu an çıkan balıklar</b> (saat ve havaya göre değişir):<br>${fishGuideHTML()}</div>` : '');
  M.classList.remove('hidden');
}

document.getElementById('clockBox').addEventListener('click', () => { if (running) openCalendar(); });
