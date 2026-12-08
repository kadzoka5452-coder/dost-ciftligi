'use strict';
/* =========================================================
   Arayüz: alt çubuk, envanter, üretim, karakter tasarımı,
   sohbet, dükkan, inşaat ve sandık pencereleri, ana menü
   ========================================================= */
const SKINS = ['#f8dcc0', '#f3c391', '#e0a878', '#c98c5a', '#9a6440', '#6e4428'];
const HAIRC = ['#1f1410', '#4a2f1a', '#7a4a24', '#a8623a', '#c4472a', '#e8c56a', '#f2e6b0', '#b9b4ad', '#f4f4f4', '#3d6fc4', '#7a4ab0', '#e84393', '#f08aa8', '#2f8f6a', '#3ab0b0'];
const CLOTH = ['#e74c3c', '#3498db', '#9b59b6', '#f39c12', '#1abc9c', '#e84393', '#2c3e50', '#6a8a3a', '#f6f0e2', '#8a5a2e', '#f4d03f', '#111111', '#f8b8c8', '#a8d8f0', '#b8e0a0', '#c8b0e8', '#7a1a2a', '#3a5a3a', '#8a8a92', '#e8a060'];
const PANTC = ['#3d5a8a', '#2c3e50', '#5a4a3a', '#6e4a2a', '#8e5aa8', '#c0392b', '#3f7a5a', '#f6f0e2', '#e84393', '#111111', '#a8c8e8', '#d8b888', '#8a8a92', '#2a6a8a'];
const HSTY = [['short', 'Kısa'], ['long', 'Uzun'], ['pony', 'At kuyruğu'], ['bun', 'Topuz'], ['spiky', 'Dikenli'], ['wavy', 'Dalgalı'], ['braid', 'Örgü'], ['pig', 'İki örgü'], ['bob', 'Küt'], ['curly', 'Kıvırcık'], ['afro', 'Afro'], ['side', 'Yan ayrık'], ['mohawk', 'Mohikan'], ['bald', 'Kel'], ['buzz', 'Asker tıraşı'], ['undercut', 'Undercut'], ['curtain', 'Orta ayrık'], ['emo', 'Emo kâkül'], ['topknot', 'Samuray topuzu'], ['twin', 'İki topuz'], ['sidepony', 'Yan at kuyruğu'], ['hime', 'Düz kâküllü uzun'], ['shag', 'Katlı'], ['dread', 'Rasta']];
const HATS = [[null, 'Yok'], ['scarf', 'Eşarp'], ['bandana', 'Bandana'], ['straw', 'Hasır şapka'], ['cap', 'Kep'], ['beanie', 'Bere'], ['beret', 'Fransız bere'], ['flower', 'Çiçek taç'], ['bow', 'Kurdele'], ['helmet', 'Baret']];
const BEARDS = [[null, 'Yok'], ['stubble', 'Kirli sakal'], ['mus', 'Bıyık'], [true, 'Sakal']];
const GLASSES = [[null, 'Yok'], ['round', 'Yuvarlak'], ['sun', 'Güneş']];
const EYES = ['#1d1d1d', '#5a3a1a', '#2f6db0', '#3f8f4a', '#8a6a2a', '#7a4ab0'];
const HATC = [null, '#c0392b', '#2f5d8a', '#f2c230', '#ff6b8b', '#2c3e50', '#6a8a3a', '#f6f0e2', '#c0587a', '#8a5ab0', '#2a9d8f', '#1d1d1d'];

const EMOTES = {
  sit: { e: '🪑', n: 'Otur' }, lie: { e: '🛌', n: 'Yat' }, laugh: { e: '😂', n: 'Gül', dur: 3500 }, hug: { e: '🤗', n: 'Sarıl', dur: 4000 },
  wave: { e: '👋', n: 'El salla', dur: 2500 }, dance: { e: '💃', n: 'Dans', dur: 6000 }, love: { e: '❤️', n: 'Kalp', dur: 3000 },
  cry: { e: '😢', n: 'Ağla', dur: 3500 }, angry: { e: '😡', n: 'Kız', dur: 3000 },
};
function toggleEmotes() { const m = $('emoteMenu'); m.classList.toggle('hidden'); }
function setEmote(k) {
  $('emoteMenu').classList.add('hidden');
  if (k === 'hug') {
    let best = null, bd = 1.8;
    for (const o of Object.values(others)) if (o.map === me.map) { const d = Math.hypot(o.x - me.x, o.y - me.y); if (d < bd) { bd = d; best = o; } }
    if (!best) { toast('Sarılmak için arkadaşına yaklaş 🤗'); return; }
    const dx = best.x - me.x, dy = best.y - me.y; me.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
    me.emote = { k, t: Date.now(), with: best.id }; return;
  }
  if (k === 'lie' || k === 'sit') me.dir = 0;
  me.emote = { k, t: Date.now() };
}

const iconId = s => IT[s.id] && IT[s.id].tool && s.lv ? s.id + '_' + s.lv : s.id;
const TOOL_FX = { sword: 'Seviye arttıkça canavarlara daha çok hasar verir (8 → 15 → 26 → 42).', hoe: 'Seviye arttıkça aynı anda daha çok toprak sürer (1 → 3 → 5 → 9 kare).', can: 'Daha çok su alır (30 → 50 → 80 → 120) ve birden fazla kare sular.', scythe: 'Bakır ve üstü: 3×3 alanı tek seferde biçer.', pick: 'Taşları daha az vuruşta kırar, daha az yorar.', axe: 'Ağaçları daha az vuruşta keser, daha az yorar.', rod: 'Balık daha uzun bekler, nadir balık şansı artar.' };
function openSmith() {
  const L = $('smithList'); L.innerHTML = '';
  for (const t of ['hoe', 'axe', 'can', 'scythe', 'pick', 'rod', 'sword']) {
    const it = IT[t], has = hasTool(t), lv = toolLv(t), row = document.createElement('div'); row.className = 'shopRow';
    const bt = document.createElement('button');
    if (!has) {
      row.innerHTML = `<div class="e"><img src="${ICON_URL[t]}" alt=""></div><div class="info"><b>${it.n} — ${it.price} ₺</b>${TOOL_FX[t]}</div>`;
      bt.textContent = 'Satın al'; bt.disabled = W.money < it.price;
      bt.onclick = () => { if (!canFit(t, 1)) return toast('🎒 Envanterde yer yok'); act({ k: 'buy', item: t, n: 1 }); setTimeout(openSmith, 400); };
    } else if (lv >= 3) {
      row.innerHTML = `<div class="e"><img src="${ICON_URL[iconId({ id: t, lv })]}" alt=""></div><div class="info"><b>${it.n} · ${TIERS[lv].n}</b>En yüksek seviyede ✓</div>`;
      bt.textContent = 'Maks'; bt.disabled = true;
    } else {
      const nx = TIERS[lv + 1], have = invCount(nx.mat);
      row.innerHTML = `<div class="e"><img src="${ICON_URL[iconId({ id: t, lv })]}" alt=""> <img src="${ICON_URL[iconId({ id: t, lv: lv + 1 })]}" alt="" class="nx"></div><div class="info"><b>${it.n}: ${TIERS[lv].n} → ${nx.n}</b>${TOOL_FX[t]}<div class="need"><span class="${W.money >= nx.price ? 'ok' : 'no'}"><img src="${ICON_URL.coin}">${nx.price}</span><span class="${have >= nx.q ? 'ok' : 'no'}"><img src="${ICON_URL[nx.mat]}">${have}/${nx.q}</span></div></div>`;
      bt.textContent = 'Yükselt'; bt.disabled = W.money < nx.price || have < nx.q;
      bt.onclick = () => act({ k: 'upgrade', tool: t, lv: lv + 1, have: invCount(nx.mat) });
    }
    row.appendChild(bt); L.appendChild(row);
  }
  const hd = document.createElement('h3'); hd.className = 'smithH'; hd.textContent = '⚔️ Silahlar ve zırhlar'; L.appendChild(hd);
  for (const id of ['w_dg1', 'w_dg2', 'w_bow1', 'w_bow2', 'w_sw2', 'ok', 'a_h1', 'a_c1', 'a_b1', 'a_h2', 'a_c2', 'a_b2', 'r_cop']) {
    const it = IT[id]; if (!it || !it.price) continue; const n = id === 'ok' ? 10 : 1, cost = it.price * n, row = document.createElement('div'); row.className = 'shopRow';
    row.innerHTML = `<div class="e"><img src="${ICON_URL[id]}" alt=""></div><div class="info"><b>${it.n}${n > 1 ? ' ×' + n : ''} — ${cost} ₺</b>${it.d || ''}</div>`;
    const bt = document.createElement('button'); bt.textContent = 'Satın al'; bt.disabled = W.money < cost;
    bt.onclick = () => { if (!canFit(id, n)) return toast('🎒 Envanterde yer yok'); act({ k: 'buy', item: id, n }); setTimeout(openSmith, 400); };
    row.appendChild(bt); L.appendChild(row);
  }
  $('smithModal').classList.remove('hidden');
}
function openInn() {
  const L = $('innList'); L.innerHTML = '';
  for (const id of INN_LIST) {
    const it = IT[id], row = document.createElement('div'); row.className = 'shopRow';
    row.innerHTML = `<div class="e"><img src="${ICON_URL[id]}" alt=""></div><div class="info"><b>${it.n} — ${it.price} ₺</b>${it.d}</div>`;
    for (const n of [1, 5]) { const bt = document.createElement('button'); bt.textContent = n === 1 ? 'Al' : '×5'; bt.onclick = () => { if (!canFit(id, n)) return toast('🎒 Envanterde yer yok'); act({ k: 'buy', item: id, n }); }; row.appendChild(bt); }
    L.appendChild(row);
  }
  $('innModal').classList.remove('hidden');
}
function refreshEditBtn() {
  const show = running && MAPS[me.map] && MAPS[me.map].house;
  if (!show) editMode = false;
  $('editBtn').classList.toggle('hidden', !show); $('editBtn').textContent = editMode ? '✅ Bitti' : '🛋️ Düzenle'; if (typeof updateEditBar === 'function') updateEditBar();
}

// ---------- Yemek pişirme ----------
function openCook() {
  const L = $('cookList'); L.innerHTML = ''; const home = MAPS[me.map] && MAPS[me.map].house;
  $('cookModal').querySelector('.hint').textContent = home ? 'Çantandaki ve buzdolabındaki malzemelerle pişir. Yemekler enerji ve can verir, satınca da iyi para eder.' : 'Malzemelerin varsa pişir. Yemekler enerji ve can verir, satınca da iyi para eder.';
  for (const [k, d] of Object.entries(DISHES)) {
    const ok = Object.entries(d.need).every(([id, n]) => haveCount(id) >= n), row = document.createElement('div'); row.className = 'shopRow';
    row.innerHTML = `<div class="e"><img src="${ICON_URL[k]}" alt=""></div><div class="info"><b>${d.n}</b>+${d.food} enerji · satış ${d.sell} ₺<div class="need">${Object.entries(d.need).map(([id, n]) => `<span class="${haveCount(id) >= n ? 'ok' : 'no'}"><img src="${ICON_URL[id]}">${haveCount(id)}/${n}${fridgeCount(id) ? ' 🧊' : ''}</span>`).join('')}</div></div>`;
    const bt = document.createElement('button'); bt.textContent = 'Pişir'; bt.disabled = !ok;
    bt.onclick = () => {
      if (!Object.entries(d.need).every(([id, n]) => haveCount(id) >= n)) return;
      if (!canFit(k, 1)) return toast('🎒 Envanterde yer yok');
      const use = {}; for (const [id, n] of Object.entries(d.need)) { const fi = Math.min(n, invCount(id)); if (fi) invRemove(id, fi); if (n - fi > 0) use[id] = n - fi; }
      if (Object.keys(use).length) { for (const o of Object.values(O(me.map))) if (o.k === 'f_xfridge' && o.items) for (const [id, n0] of Object.entries(use)) { let n = n0; for (let i = 0; i < o.items.length && n > 0; i++) { const s = o.items[i]; if (s && s.id === id) { const q = Math.min(n, s.n); s.n -= q; n -= q; if (!s.n) o.items[i] = null; } } } act({ k: 'fridgeUse', items: role === 'host' ? {} : use }); }
      addInv({ [k]: 1 }); buildHotbar(); saveInv(); sfx('sizzle'); toast(`🍳 ${d.n} pişti! Mis gibi kokuyor.`); openCook();
    };
    row.appendChild(bt); L.appendChild(row);
  }
  $('cookModal').classList.remove('hidden');
}
// ---------- Maden asansörü ----------
function openElevator() {
  const L = $('liftList'); L.innerHTML = ''; const deep = W.deepest || 0;
  const floors = [1]; for (let n = 5; n <= deep; n += 5) floors.push(n);
  for (const n of floors) { const b = document.createElement('button'); b.className = 'liftBtn'; b.textContent = n; b.onclick = () => { $('liftModal').classList.add('hidden'); goMine(n); }; L.appendChild(b); }
  $('liftNote').textContent = deep ? `En derin: ${deep}. kat. Her 5 katta bir asansör durağı açılır.` : 'Henüz aşağı inmedin. Merdivenden ya da buradan 1. kata in.';
  $('liftModal').classList.remove('hidden');
}
// ---------- Harita ----------
const WORLD = { forest: [0, 0], deepforest: [64, -10], farm: [-3, 48], town: [53, 48], lake: [11, 92] };
// haritaları kenar geçişlerine göre yan yana dizerek tek parça dünya haritası
function joinWorld() {
  if (joinWorld.done) return; joinWorld.done = 1; const pos = { farm: [0, 0] }, q = ['farm'];
  while (q.length) { const id = q.shift(); for (const n of neighborsOf(MAPS[id])) { if (pos[n.id] || !(n.id in WORLD)) continue; pos[n.id] = [pos[id][0] + n.ox, pos[id][1] + n.oy]; q.push(n.id); } }
  for (const id of Object.keys(WORLD)) if (pos[id]) WORLD[id] = pos[id];
}
const DOOR_ICON = { in_house: '🏠', in_shop: '🛒', in_hall: '🏛️', in_blue: '💙', in_purple: '⚒️', in_cabin: '🎣', in_workshop: '🔨', in_green: '🩺', in_fcabin: '🌲', in_inn: '🍲', mine: '⛏️' };
let DOORS = null;
function doors() {
  if (DOORS) return DOORS; DOORS = {};
  for (const id of Object.keys(WORLD)) for (const [k, w] of Object.entries(MAPS[id].warps)) if (!WORLD[w.to] && !DOORS[w.to]) { const [x, y] = k.split(',').map(Number); DOORS[w.to] = { map: id, x, y }; }
  return DOORS;
}
function worldPos(map, x, y) {
  if (WORLD[map]) return [WORLD[map][0] + x, WORLD[map][1] + y, null];
  const key = map.startsWith('in_house') ? 'in_house' : map.startsWith('mine') ? 'mine' : map, d = doors()[key];
  if (!d) return null; return [WORLD[d.map][0] + d.x + .5, WORLD[d.map][1] + d.y + .5, MAPS[map] ? MAPS[map].name : map];
}
function thumb(m) {
  if (m.thumb) return m.thumb;
  const S = 3, c = cnv(m.w * S, m.h * S), g = c.getContext('2d');
  g.imageSmoothingEnabled = true; g.drawImage(m.base, 0, 0, c.width, c.height);
  for (const p of m.props) {
    if (p.k === 'bld') { const b = BLD[p.b] || {}; g.fillStyle = b.roof || '#8a5a2e'; g.fillRect(p.x * S, (p.y - p.fh + 1) * S, p.fw * S, p.fh * S); g.fillStyle = '#0005'; g.fillRect(p.x * S, (p.y + 1) * S - 2, p.fw * S, 2); }
    else if (p.k === 'oak' || p.k === 'pine' || p.k === 'sakura') { g.fillStyle = p.k === 'sakura' ? '#e8a0c8' : p.k === 'pine' ? '#245a2e' : '#2f7334'; g.beginPath(); g.arc(p.x * S + 1.5, p.y * S + 1, 2.4, 0, 7); g.fill(); }
    else if (p.solid) { g.fillStyle = '#7a5a3a'; g.fillRect(p.x * S, p.y * S, p.fw * S, S); }
  }
  return m.thumb = c;
}
function markers() {
  const out = [{ p: me, c: '#ffd84a', you: 1 }];
  for (const o of Object.values(others)) out.push({ p: { ...o, x: o.rx ?? o.x, y: o.ry ?? o.y }, c: '#4fc3ff' });
  return out;
}
let miniT = 0;
function drawMini() {
  const c = $('mini'); if (!c || c.classList.contains('hidden') || !SETTINGS.minimap) return;
  const m = MAPS[me.map], th = thumb(m), g = c.getContext('2d'), W2 = c.width, H2 = c.height;
  g.fillStyle = m.indoor ? '#1a120c' : '#2c5a28'; g.fillRect(0, 0, W2, H2);
  const sc = Math.min(W2 / th.width, H2 / th.height), dw = th.width * sc, dh = th.height * sc, ox = (W2 - dw) / 2, oy = (H2 - dh) / 2, k = 3 * sc;
  g.imageSmoothingEnabled = true; g.drawImage(th, ox, oy, dw, dh);
  if (W.mons && W.mons[m.id]) { g.fillStyle = '#ff4d4d'; for (const mo of W.mons[m.id]) g.fillRect(ox + mo.x * k - 1.5, oy + mo.y * k - 1.5, 3, 3); }
  for (const [id, s] of Object.entries(W.npcs || {})) if (s.map === m.id) { g.fillStyle = '#ffffff'; g.fillRect(ox + (s.rx ?? s.x) * k - 1.5, oy + (s.ry ?? s.y) * k - 1.5, 3, 3); }
  for (const mk2 of markers()) if (mk2.p.map === m.id) { g.fillStyle = '#000'; g.beginPath(); g.arc(ox + mk2.p.x * k, oy + mk2.p.y * k, 4, 0, 7); g.fill(); g.fillStyle = mk2.c; g.beginPath(); g.arc(ox + mk2.p.x * k, oy + mk2.p.y * k, 3, 0, 7); g.fill(); }
  g.fillStyle = '#000a'; g.fillRect(0, H2 - 14, W2, 14); g.fillStyle = '#fff'; g.font = '11px ' + PFONT; g.textAlign = 'center'; g.fillText(m.name, W2 / 2, H2 - 3);
}
const WM_IMG = new Image(); let WM_CV = null; WM_IMG.src = 'worldmap.webp';
// resimdeki hazır "Çiftçi" işaretini çim ve yolla kapat (gerçek oyuncu noktası üstüne çizilir)
function wmClean() {
  if (WM_CV || !WM_IMG.naturalWidth) return WM_CV; const c = document.createElement('canvas'); c.width = 1433; c.height = 1098; const h = c.getContext('2d'); h.drawImage(WM_IMG, 0, 0, 1433, 1098);
  const I = WM_IMG, Y = 858, blk = (sx, sy, w, hh, dx, dy) => h.drawImage(I, sx, sy, w, hh, dx, dy, w, hh);
  blk(250, 862, 46, 82, 296, Y); blk(250, 866, 46, 22, 296, Y + 82); blk(247, 862, 49, 78, 367, Y); blk(247, 862, 49, 26, 367, Y + 78);
  blk(341, 975, 26, 40, 341, Y); blk(341, 975, 26, 40, 341, Y + 40); blk(341, 980, 26, 24, 341, Y + 80); return WM_CV = c;
}
const WM_IN = { farm: 1, town: 1, forest: 1, deepforest: 1 }; // resimde çizili bölgeler
function openWorldMap() {
  $('worldMap').classList.remove('hidden'); addTravelButtons();
  const c = $('wmCanvas'), g = c.getContext('2d'); joinWorld();
  if (!WM_IMG.complete || !WM_IMG.naturalWidth) { WM_IMG.onload = () => { if (!$('worldMap').classList.contains('hidden')) openWorldMap(); }; }
  const IW = 1433, IH = 1098, SX = 12.02, SY = 10, OX = 27, OY = 645; // resim ↔ dünya karoları
  const P = (wx, wy) => [OX + wx * SX, OY + wy * SY];
  let maxY = IH; for (const [id, [x0, y0]] of Object.entries(WORLD)) if (!WM_IN[id]) maxY = Math.max(maxY, P(0, y0 + MAPS[id].h + 2)[1]);
  c.width = IW; c.height = Math.ceil(maxY);
  g.fillStyle = '#1d4a1f'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = true;
  // güney şeridi + göl resmin üslubunda üretilir (wmsouth.js); olmazsa eski basit çizime düşülür
  let south = null;
  if (WM_IMG.naturalWidth && typeof wmSouth === 'function') { try { south = wmSouth(c.height); } catch (e) { console.error('[Yeşiltepe] harita güney bölümü çizilemedi:', e); } }
  if (south) { g.drawImage(south, 0, 0); wmsLabel(g); }
  else if (WM_IMG.naturalWidth) for (let y = IH - 20; y < c.height; y += 180) for (let x = 0; x < IW; x += 130) g.drawImage(WM_IMG, 4, 430, 130, 180, x, y, 130, 180); // alt kısım orman dokusu
  for (const [id, [x0, y0]] of Object.entries(WORLD)) {
    if ((WM_IN[id] || (south && id === 'lake')) && WM_IMG.naturalWidth) continue; const m = MAPS[id], [px0, py0] = P(x0, y0);
    g.drawImage(thumb(m), px0, py0, m.w * SX, m.h * SY);
    g.font = 'bold 34px ' + PFONT; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#3b1d08'; const ly = Math.max(py0 + 44, IH + 44); g.strokeText(m.name, px0 + m.w * SX / 2, ly); g.fillStyle = '#fff3d1'; g.fillText(m.name, px0 + m.w * SX / 2, ly);
  }
  if (WM_IMG.naturalWidth && !south) g.drawImage(wmClean(), 0, 0, IW, IH);
  g.font = '28px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textBaseline = 'middle';
  for (const [to, d] of Object.entries(doors())) { const ic = DOOR_ICON[to]; if (!ic || (WM_IN[d.map] && WM_IMG.naturalWidth)) continue; const [x, y] = P(WORLD[d.map][0] + d.x + .5, WORLD[d.map][1] + d.y - 1); g.fillText(ic, x, y); }
  for (const [id, s] of Object.entries(W.npcs || {})) { const wp = worldPos(s.map, s.rx ?? s.x, s.ry ?? s.y); if (!wp) continue; const [x, y] = P(wp[0], wp[1]); g.fillStyle = '#000'; g.fillRect(x - 8, y - 8, 16, 16); g.fillStyle = '#fff'; g.fillRect(x - 6, y - 6, 12, 12); }
  const info = [];
  for (const mk2 of markers()) {
    const wp = worldPos(mk2.p.map, mk2.p.x, mk2.p.y); if (!wp) continue; const [x, y] = P(wp[0], wp[1]);
    g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.fillStyle = mk2.c; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill();
    g.font = 'bold 36px ' + PFONT; g.lineWidth = 8; g.strokeStyle = '#000'; g.strokeText(mk2.p.name, x, y - 46); g.fillStyle = mk2.c; g.fillText(mk2.p.name, x, y - 46);
    info.push(`<span style="color:${mk2.c}">●</span> <b>${mk2.p.name}</b>: ${MAPS[mk2.p.map] ? MAPS[mk2.p.map].name : ''}`);
  }
  $('wmInfo').innerHTML = info.join(' &nbsp; ') + ' &nbsp; <span style="color:#fff">■</span> köylüler';
}

// ---------- Alt çubuk ----------
function slotHTML(s) {
  if (!s) return '';
  return `<img src="${ICON_URL[iconId(s)]}" alt="">` + (s.id === 'can' ? `<span class="cnt">${can}</span>` : IT[s.id].tool || s.n === 1 ? '' : `<span class="cnt">${s.n}</span>`);
}
function buildHotbar() {
  const hb = $('hotbar'); hb.innerHTML = '';
  for (let i = 0; i < HOT_N; i++) {
    const b = document.createElement('button'); b.className = 'slot' + (i === selIdx ? ' sel' : '');
    b.innerHTML = slotHTML(inv[i]);
    b.addEventListener('pointerdown', e => { e.preventDefault(); selectSlot(i); });
    hb.appendChild(b);
  }
  const bag = document.createElement('button'); bag.className = 'slot bag'; bag.textContent = '🎒';
  bag.addEventListener('pointerdown', e => { e.preventDefault(); toggleInv(); }); hb.appendChild(bag);
}
function selectSlot(i) {
  selIdx = i; buildHotbar(); const s = inv[i], e = $('selName');
  e.textContent = s ? IT[s.id].n + (s.id === 'can' ? ` (${can}/${canMax()})` : '') + (IT[s.id].tool && s.lv ? ` · ${TIERS[s.lv].n}` : '') : 'Boş el';
  e.classList.remove('hidden'); clearTimeout(selectSlot.t); selectSlot.t = setTimeout(() => e.classList.add('hidden'), 1300);
}

// ---------- Envanter ve üretim ----------
let invPick = null, invTab = 'inv';
function toggleInv() { const m = $('invModal'); if (m.classList.contains('hidden')) { invPick = null; m.classList.remove('hidden'); showInvTab(invTab); } else m.classList.add('hidden'); }
function showInvTab(t) {
  invTab = t; $('tabInv').classList.toggle('on', t === 'inv'); $('tabCraft').classList.toggle('on', t === 'craft'); $('tabGear').classList.toggle('on', t === 'gear'); $('tabFr').classList.toggle('on', t === 'fr'); $('frPane').classList.toggle('hidden', t !== 'fr'); $('tabSkill').classList.toggle('on', t === 'skill'); $('skillPane').classList.toggle('hidden', t !== 'skill');
  $('invPane').classList.toggle('hidden', t !== 'inv'); $('craftPane').classList.toggle('hidden', t !== 'craft'); $('gearPane').classList.toggle('hidden', t !== 'gear');
  refreshInvUI();
}
function itemInfo(s) {
  if (!s) return 'Bir eşyaya dokun, sonra taşımak istediğin yere dokun.';
  const it = IT[s.id];
  return `<b>${it.n}</b>${s.n > 1 ? ' ×' + s.n : ''}<br>${it.d || (it.seed ? `${CROPS[it.seed].days} günde büyür.` : it.sell ? `Satış: ${it.sell} ₺` : '')}`;
}
function refreshInvUI() {
  if ($('invModal').classList.contains('hidden')) return;
  if (invTab === 'gear') return renderGearTab();
  if (invTab === 'fr') return renderFriendsTab();
  if (invTab === 'skill') return renderSkillTab();
  if (invTab === 'inv') {
    const g = $('invGrid'); g.innerHTML = '';
    for (let i = 0; i < INV_N; i++) {
      const b = document.createElement('button'); b.className = 'slot' + (i === invPick ? ' pick' : '') + (i < HOT_N ? ' hot' : '') + (i >= invCap() ? ' lock' : '');
      b.innerHTML = slotHTML(inv[i]) || (i >= invCap() ? '🔒' : '');
      b.onclick = () => invTap(i); g.appendChild(b);
    }
    $('invInfo').innerHTML = itemInfo(invPick !== null ? inv[invPick] : null);
    $('trashBtn').disabled = invPick === null || !inv[invPick] || IT[inv[invPick].id].tool;
  } else {
    const L = $('craftList'); L.innerHTML = '';
    for (const rc of RECIPES) {
      const it = IT[rc.id], okAll = Object.entries(rc.need).every(([id, n]) => invCount(id) >= n);
      const row = document.createElement('div'); row.className = 'shopRow';
      row.innerHTML = `<div class="e"><img src="${ICON_URL[rc.id]}" alt=""></div><div class="info"><b>${it.n}${rc.out > 1 ? ' ×' + rc.out : ''}</b>${it.d || ''}<div class="need">${Object.entries(rc.need).map(([id, n]) => `<span class="${invCount(id) >= n ? 'ok' : 'no'}"><img src="${ICON_URL[id]}">${invCount(id)}/${n}</span>`).join('')}</div></div>`;
      const bt = document.createElement('button'); bt.textContent = 'Üret'; bt.disabled = !okAll;
      bt.onclick = () => {
        if (!Object.entries(rc.need).every(([id, n]) => invCount(id) >= n)) return;
        if (!canFit(rc.id, rc.out)) { toast('🎒 Envanterde yer yok'); return; }
        for (const [id, n] of Object.entries(rc.need)) invRemove(id, n);
        addInv({ [rc.id]: rc.out }); toast(`🔨 ${it.n} üretildi!`);
      };
      row.appendChild(bt); L.appendChild(row);
    }
  }
}
function invTap(i) {
  if (invPick === null) { if (inv[i]) invPick = i; }
  else if (invPick === i) invPick = null;
  else {
    const a = inv[invPick], b = inv[i];
    if ((i >= invCap() || (invPick >= invCap() && b)) && !(b && a && a.id === b.id && stackable(a.id))) { toast('🔒 Bu alan kilitli. Marketten daha büyük çanta al'); invPick = null; refreshInvUI(); return; }
    if (b && a && a.id === b.id && stackable(a.id)) { const k = Math.min(a.n, STACK - b.n); b.n += k; a.n -= k; if (!a.n) inv[invPick] = null; }
    else { inv[i] = a; inv[invPick] = b; }
    invPick = null; buildHotbar(); saveInv();
  }
  refreshInvUI();
}

// ---------- Dükkan ----------
function openShop() {
  const L = $('shopList'); L.innerHTML = '';
  const szNow = seasonOf(W.day);
  for (const id of SHOP_LIST) {
    if (IT[id].seed && !CROPS[IT[id].seed].s.includes(szNow)) continue;
    const it = IT[id], row = document.createElement('div'); row.className = 'shopRow';
    let info = '';
    if (it.seed) { const c = CROPS[it.seed]; info = `${c.days} günde büyür${c.regrow ? `, sonra her ${c.regrow} günde bir verir` : ''} · satış ${IT[it.seed].sell}`; }
    else if (it.animal) { const A = ANIMALS[it.animal]; info = A.home === 'pet' ? 'Evcil hayvan · çiftliğinde dolaşır, sevilmeyi sever' : `${A.home === 'coop' ? 'Kümes' : 'Ahır'} gerekir · ${A.every === 1 ? 'her gün' : A.every + ' günde bir'} ${IT[A.prod].n} ${W.built && W.built[A.home] ? '' : '(henüz yok)'}`; }
    else if (id === 'hay') info = 'Hayvan yemi (tırpanla ottan da çıkar)';
    row.innerHTML = `<div class="e"><img src="${ICON_URL[id]}" alt=""></div><div class="info"><b>${it.n} — ${it.price} ₺</b>${info}</div>`;
    for (const n of it.animal ? [1] : [1, 5]) { const bt = document.createElement('button'); bt.textContent = n === 1 ? 'Al' : '×5'; bt.onclick = () => { if (!it.animal && !canFit(id, n)) return toast('🎒 Envanterde yer yok'); if (it.animal) { if (W.money < it.price) return toast('Yeterli paran yok! 💸'); askAnimalName(id, name => act({ k: 'buy', item: id, n: 1, name })); return; } act({ k: 'buy', item: id, n }); }; row.appendChild(bt); }
    L.appendChild(row);
  }
  shopBagRow(L);
  $('shop').classList.remove('hidden');
}

// ---------- İnşaat ----------
let buildTab = 'b';
function openBuild() {
  $('bTabB').classList.toggle('on', buildTab === 'b'); $('bTabF').classList.toggle('on', buildTab === 'f'); $('bTabG').classList.toggle('on', buildTab === 'g');
  const L = $('buildList'); L.innerHTML = '';
  if (buildTab === 'g') { openGardenTab(L); $('buildModal').classList.remove('hidden'); return; }
  if (buildTab === 'f') {
    $('buildNote').textContent = 'Mobilyalar çantana gelir. Evinde seçip yerleştir; taşımak için evde 🛋️ Düzenle tuşunu aç.';
    for (const [k, f] of Object.entries(FURN)) {
      const row = document.createElement('div'); row.className = 'shopRow';
      row.innerHTML = `<div class="e"><img src="${ICON_URL[k]}" alt=""></div><div class="info"><b>${f.n} — ${f.price} ₺</b>${IT[k].d}</div>`;
      const bt = document.createElement('button'); bt.textContent = 'Al'; bt.disabled = W.money < f.price;
      bt.onclick = () => { if (!canFit(k, 1)) return toast('🎒 Envanterde yer yok'); act({ k: 'buy', item: k, n: 1 }); setTimeout(openBuild, 300); };
      row.appendChild(bt); L.appendChild(row);
    }
    $('buildModal').classList.remove('hidden'); return;
  }
  { const lv = (W.houseLvl || 0) + 1, u = HOUSE_UPG[lv], row = document.createElement('div'); row.className = 'shopRow';
    const sp = PSPR['bld_farmhouse' + (u ? lv : 2)];
    if (u) {
      row.innerHTML = `<div class="e"><img src="${sp.toDataURL()}" alt=""></div><div class="info"><b>🏠 ${u.n} — ${u.price} ₺ · ${u.days} gün</b>${u.info}<div class="need">${Object.entries(u.need).map(([id, n]) => `<span class="${invCount(id) >= n ? 'ok' : 'no'}"><img src="${ICON_URL[id]}">${invCount(id)}/${n}</span>`).join('')}</div></div>`;
      const bt = document.createElement('button'), cur = W.build && W.build.b === 'house';
      bt.textContent = cur ? `${W.build.left} gün` : 'Yaptır'; bt.disabled = !!W.build || W.money < u.price || !Object.entries(u.need).every(([id, n]) => invCount(id) >= n);
      bt.onclick = () => { const have = {}; for (const id of Object.keys(u.need)) have[id] = invCount(id); act({ k: 'build', b: 'house', have }); $('buildModal').classList.add('hidden'); };
      row.appendChild(bt);
    } else row.innerHTML = `<div class="e"><img src="${sp.toDataURL()}" alt=""></div><div class="info"><b>🏠 Evin</b>En büyük hâlinde ✓</div>`;
    L.appendChild(row);
  }
  for (const [k, p] of Object.entries(PLOTS)) {
    const row = document.createElement('div'); row.className = 'shopRow';
    const done = W.built && W.built[k], cur = W.build && W.build.b === k;
    const icon = k === 'silo' ? PSPR.silo : PSPR['bld_' + k];
    row.innerHTML = `<div class="e"><img src="${icon.toDataURL()}" alt=""></div><div class="info"><b>${p.n} — ${p.price} ₺ · ${p.days} gün</b>${p.info}<div class="need">${Object.entries(p.need).map(([id, n]) => `<span class="${invCount(id) >= n ? 'ok' : 'no'}"><img src="${ICON_URL[id]}">${invCount(id)}/${n}</span>`).join('')}</div></div>`;
    const bt = document.createElement('button');
    if (done) { bt.textContent = '🔀 Taşı'; bt.onclick = () => { plc.want = k; $('buildModal').classList.add('hidden'); toast(`🔀 Çiftliğine git ve "📍 ${p.n} için yer seç" düğmesine bas`); }; }
    else if (cur) { bt.textContent = `${W.build.left} gün`; bt.disabled = true; }
    else {
      bt.textContent = 'İnşa Et'; bt.disabled = !!W.build || W.money < p.price || !Object.entries(p.need).every(([id, n]) => invCount(id) >= n);
      bt.onclick = () => { const have = {}; for (const id of Object.keys(p.need)) have[id] = invCount(id); act({ k: 'build', b: k, have }); $('buildModal').classList.add('hidden'); };
    }
    row.appendChild(bt); L.appendChild(row);
  }
  $('buildNote').textContent = W.build ? `Şu an ${W.build.b === 'house' ? 'evinin tadilatı' : PLOTS[W.build.b].n} yapılıyor, ${W.build.left} gün kaldı. Usta her gün 09:00–16:00 arası çiftliğinde çalışıyor.` : 'Ödemeyi yap, malzemeyi ver; usta inşaatı çiftliğindeki arsada yapsın.';
  $('buildModal').classList.remove('hidden');
}

// ---------- Sandık ----------
let chestKey = null;
function openChest(key) { chestKey = key; const fr = (O(me.map)[key] || {}).k === 'f_xfridge'; $('chestModal').querySelector('h2').textContent = fr ? '🧊 Buzdolabı' : '🗃️ Sandık'; $('chestModal').querySelector('.hint').textContent = fr ? 'Yemek ve malzemeleri burada sakla. Mutfakta pişirirken buzdolabındakiler de kullanılır.' : 'Sandıktaki eşyaya dokun: çantana alırsın. Çantandaki eşyaya dokun: sandığa koyarsın.'; $('chestModal').classList.remove('hidden'); refreshChest(); }
// buzdolabı: evdeki tüm buzdolaplarındaki malzemeler
function fridgeCount(id) { const m = MAPS[me.map]; if (!m || !m.house) return 0; let n = 0; for (const o of Object.values(O(me.map))) if (o.k === 'f_xfridge' && o.items) for (const s of o.items) if (s && s.id === id) n += s.n; return n; }
const haveCount = id => invCount(id) + fridgeCount(id);
function refreshChest() {
  if (!chestKey || $('chestModal').classList.contains('hidden')) return;
  const c = O(me.map)[chestKey]; if (!c || (c.k !== 'p_chest' && c.k !== 'f_xfridge')) { $('chestModal').classList.add('hidden'); return; }
  if (!c.items) c.items = new Array(36).fill(null);
  const cg = $('chestGrid'); cg.innerHTML = '';
  c.items.forEach((s, i) => { const b = document.createElement('button'); b.className = 'slot'; b.innerHTML = slotHTML(s); b.onclick = () => { if (!s) return; if (!canFit(s.id, s.n)) return toast('🎒 Envanterde yer yok'); act({ k: 'chest', key: chestKey, op: 'take', slot: i }); }; cg.appendChild(b); });
  const ig = $('chestInvGrid'); ig.innerHTML = '';
  inv.forEach((s, i) => { const b = document.createElement('button'); b.className = 'slot' + (i < HOT_N ? ' hot' : ''); b.innerHTML = slotHTML(s); b.onclick = () => { if (!s) return; inv[i] = null; buildHotbar(); saveInv(); act({ k: 'chest', key: chestKey, op: 'put', item: s.id, n: s.n }); refreshChest(); }; ig.appendChild(b); });
}

// ---------- Karakter tasarımı ----------
let crLook = null, crDone = null, crDir = 0;
function openCreator(fromGame, done) {
  crLook = { ...(fromGame ? me.look : prof.look || DEFAULT_LOOK) }; crDone = done || null;
  $('crTitle').textContent = fromGame ? '👕 Gardırop' : '✨ Karakterini Tasarla';
  buildCreator(); $('creator').classList.remove('hidden');
}
function buildCreator() {
  const R = $('crRows'); R.innerHTML = '';
  const row = (label, el) => { const d = document.createElement('div'); d.className = 'crRow'; d.innerHTML = `<span class="lbl">${label}</span>`; d.appendChild(el); R.appendChild(d); };
  const sw = (list, key, after) => { const d = document.createElement('div'); d.className = 'sw'; for (const c of list) { const b = document.createElement('button'); b.className = 'col' + (crLook[key] === c ? ' sel' : ''); b.style.background = c || 'repeating-linear-gradient(45deg,#ddd 0 4px,#fff 4px 8px)'; b.onclick = () => { crLook[key] = c; after && after(); buildCreator(); }; d.appendChild(b); } return d; };
  const cyc = (list, key) => {
    const d = document.createElement('div'); d.className = 'cyc'; const idx = Math.max(0, list.findIndex(o => o[0] === crLook[key]));
    const mkb = (t, dlt) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { crLook[key] = list[(idx + dlt + list.length) % list.length][0]; buildCreator(); }; return b; };
    d.appendChild(mkb('◀', -1)); const s = document.createElement('span'); s.textContent = list[idx][1]; d.appendChild(s); d.appendChild(mkb('▶', 1)); return d;
  };
  const tog = (opts, key) => { const d = document.createElement('div'); d.className = 'tog'; for (const [v, t] of opts) { const b = document.createElement('button'); b.textContent = t; b.className = crLook[key] === v ? 'on' : ''; b.onclick = () => { crLook[key] = v; if (key === 'g' && v === 'f' && crLook.hs === 'short') crLook.hs = 'long'; buildCreator(); }; d.appendChild(b); } return d; };
  row('Cinsiyet', tog([['m', '👦 Erkek'], ['f', '👧 Kadın']], 'g'));
  row('Ten', sw(SKINS, 'skin'));
  row('Saç', cyc(HSTY, 'hs'));
  row('Saç rengi', sw(HAIRC, 'hair'));
  row('Göz', sw(EYES, 'eye'));
  row('Sakal / bıyık', cyc(BEARDS, 'beard'));
  row('Gözlük', cyc(GLASSES, 'glasses'));
  row('Üst', sw(CLOTH, 'shirt'));
  row('Alt', tog([[false, '👖 Pantolon'], [true, '👗 Etek']], 'dress'));
  row('Alt rengi', sw(PANTC, 'pants'));
  row('Şapka', cyc(HATS, 'hat'));
  if (crLook.hat && crLook.hat !== 'flower') row(crLook.hat === 'scarf' ? 'Eşarp rengi' : 'Şapka rengi', sw(HATC, 'hatCol'));
  drawCreatorPreview();
}
function drawCreatorPreview() {
  const c = $('crPrev'), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#cfe9f7'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#9fd17a'; g.fillRect(0, 110, c.width, 34);
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(48, 124, 20, 5, 0, 0, 7); g.fill();
  g.drawImage(charSpr(crLook, crDir, 0), 0, 0, 32, 48, 8, 6, 80, 120);
}
setInterval(() => { if (!$('creator').classList.contains('hidden') && !(typeof crSpinHold !== 'undefined' && Date.now() < crSpinHold)) { crDir = [0, 2, 3, 1][([0, 2, 3, 1].indexOf(crDir) + 1) % 4]; drawCreatorPreview(); } }, 1400);

// ---------- Sohbet ----------
let chatOpen = false;
function openChat() { if (!running) return; chatOpen = true; $('chatBar').classList.remove('hidden'); setTimeout(() => $('chatIn').focus(), 30); }
function closeChat() { chatOpen = false; $('chatBar').classList.add('hidden'); $('chatIn').blur(); }
function sendChat() {
  const text = $('chatIn').value.trim().slice(0, 80); $('chatIn').value = '';
  if (!text) { closeChat(); return; }
  chatEgg(text);
  showChat(me.id, me.name, text);
  if (role === 'host') broadcast({ t: 'chat', id: 'host', name: me.name, text });
  else if (hostConn && hostConn.open) hostConn.send({ t: 'chat', text });
  closeChat();
}
function showChat(id, name, text) {
  const p = id === me.id ? me : others[id]; if (p) p.say = { text, until: Date.now() + 6000 };
  const log = $('chatLog'), d = document.createElement('div');
  d.innerHTML = `<b></b> `; d.firstChild.textContent = name + ':'; d.appendChild(document.createTextNode(text));
  log.appendChild(d); while (log.children.length > 6) log.firstChild.remove();
  setTimeout(() => d.classList.add('old'), 12000);
}

// ---------- Duraklat / menü ----------
function roomCode() { return W && W.code; }
function togglePause() {
  const p = $('pause'), show = p.classList.contains('hidden');
  p.classList.toggle('hidden', !show);
  if (show) {
    const n = Object.keys(others).length;
    $('pauseRoom').innerHTML = role === 'host' ? `Oda kodun: <b class="code" style="font-size:24px">${roomCode()}</b><br>Bağlı arkadaş: ${n}` : `Arkadaşının çiftliğindesin (kod <b class="code">${roomCode()}</b>)`;
    $('pauseQuests').innerHTML = questsHTML();
  }
}
function quitToMenu() {
  saveWorld(); running = false; cleanupNet(); role = 'none'; closeChat();
  for (const id of ['hud', 'hotbar', 'actBtn', 'sleepBox', 'pause', 'shop', 'dlg', 'mapName', 'invModal', 'buildModal', 'chestModal', 'emoteMenu', 'smithModal', 'innModal', 'faintBox', 'editBtn', 'cookModal', 'liftModal', 'worldMap']) $(id).classList.add('hidden');
  $('menu').classList.remove('hidden'); refreshMenu();
}
let prof = { name: '', look: null };
function refreshMenu() {
  $('nameIn').value = prof.name;
  const c = $('menuPrev'), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height);
  g.drawImage(charSpr(prof.look || DEFAULT_LOOK, 0, 0), 0, 0, 32, 48, 0, 0, 48, 72);
  const sv = localStorage.getItem(SAVE_W);
  let label = '🏡 Çiftliğimi Aç';
  if (sv) { try { label = `🏡 Çiftliğime Dön (${JSON.parse(sv).day}. Gün)`; } catch (e) { } }
  $('hostBtn').textContent = label;
  $('newBtn').classList.toggle('hidden', !sv);
  const q = new URLSearchParams(location.search).get('oda'); if (q && !$('codeIn').value) $('codeIn').value = q.toUpperCase();
}
function saveProf() { prof.name = ($('nameIn').value.trim() || 'Çiftçi').slice(0, 12); localStorage.setItem(SAVE_P, JSON.stringify(prof)); me.name = prof.name; me.look = { ...(prof.look || DEFAULT_LOOK) }; }
function needLook(next) { if (prof.look) return next(); openCreator(false, next); }
function startGame() {
  loadInv(); selIdx = 0; energy = ENERGYMAX; can = canMax(); fish = null;
  Object.assign(me, { map: START.map, x: START.x, y: START.y, dir: 0, sleep: false }); camX = null;
  for (const id of ['hud', 'hotbar', 'actBtn']) $(id).classList.remove('hidden');
  $('menu').classList.add('hidden'); $('menuMsg').textContent = '';
  $('room').textContent = role === 'host' ? '🔑 …' : '🤝 ' + (W.code || '');
  buildHotbar(); running = true; showMapName(); refreshEditBtn();
}
function showMapName() { const e = $('mapName'); e.textContent = MAPS[me.map].name; e.classList.remove('hidden'); clearTimeout(showMapName.t); showMapName.t = setTimeout(() => e.classList.add('hidden'), 1600); }

function initUI() {
  try { Object.assign(prof, JSON.parse(localStorage.getItem(SAVE_P)) || {}); } catch (e) { }
  $('coinImg').src = ICON_URL.coin;
  $('shopClose').onclick = () => $('shop').classList.add('hidden');
  $('menuBtn').onclick = togglePause; $('resumeBtn').onclick = togglePause;
  $('dlg').addEventListener('pointerdown', e => { e.preventDefault(); dialogAdvance(); });
  $('wakeBtn').onclick = () => { me.sleep = false; $('sleepBox').classList.add('hidden'); };
  $('quitBtn').onclick = () => quitToMenu();
  $('shareBtn').onclick = async () => {
    const text = `Yeşiltepe'ye gel! Oda kodu: ${roomCode()}\n${location.href.split('?')[0]}?oda=${roomCode()}`;
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast('Kopyalandı!'); } } catch (e) { }
  };
  $('tabInv').onclick = () => showInvTab('inv'); $('tabCraft').onclick = () => showInvTab('craft'); $('tabGear').onclick = () => showInvTab('gear'); $('tabFr').onclick = () => showInvTab('fr'); $('tabSkill').onclick = () => showInvTab('skill');
  $('invClose').onclick = () => $('invModal').classList.add('hidden');
  $('trashBtn').onclick = () => { if (invPick === null || !inv[invPick] || IT[inv[invPick].id].tool) return; const s = inv[invPick]; inv[invPick] = null; invPick = null; toast(`🗑️ ${s.n} ${IT[s.id].n} atıldı`); buildHotbar(); saveInv(); refreshInvUI(); };
  $('buildClose').onclick = () => $('buildModal').classList.add('hidden');
  $('chestClose').onclick = () => { $('chestModal').classList.add('hidden'); chestKey = null; };
  $('crOk').onclick = () => {
    prof.look = { ...crLook }; if ($('nameIn').value.trim()) prof.name = $('nameIn').value.trim().slice(0, 12);
    localStorage.setItem(SAVE_P, JSON.stringify(prof)); me.look = { ...crLook };
    $('creator').classList.add('hidden'); refreshMenu();
    if (crDone) { const f = crDone; crDone = null; f(); }
  };
  $('charBtn').onclick = () => openCreator(false);
  $('chatBtn').onclick = openChat;
  $('mapBtn').onclick = openWorldMap; $('mini').onclick = openWorldMap;
  $('wmClose').onclick = () => $('worldMap').classList.add('hidden');
  $('cookClose').onclick = () => $('cookModal').classList.add('hidden');
  $('liftClose').onclick = () => $('liftModal').classList.add('hidden');
  setInterval(() => { if (running) drawMini(); }, 250);
  $('editBtn').onclick = () => { editMode = !editMode; refreshEditBtn(); toast(editMode ? '🛋️ Düzenleme açık: bir eşyaya dokun, sonra yeni yerine dokun' : 'Düzenleme kapandı'); };
  $('faintDoc').onclick = () => act({ k: 'doctor' });
  $('smithClose').onclick = () => $('smithModal').classList.add('hidden');
  $('innClose').onclick = () => $('innModal').classList.add('hidden');
  $('bTabB').onclick = () => { buildTab = 'b'; openBuild(); }; $('bTabF').onclick = () => { buildTab = 'f'; openBuild(); }; $('bTabG').onclick = () => { buildTab = 'g'; openBuild(); };
  $('emoteBtn').onclick = toggleEmotes;
  const em = $('emoteMenu'); em.innerHTML = '';
  buildEmoteMenu();
  $('chatSend').onclick = sendChat;
  $('chatIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sendChat(); } if (e.key === 'Escape') closeChat(); e.stopPropagation(); });
  $('hostBtn').onclick = () => needLook(() => {
    saveProf();
    try { W = JSON.parse(localStorage.getItem(SAVE_W)); } catch (e) { W = null; }
    if (!W || W.v !== 2) W = newWorld();
    W.built = W.built || {}; W.silo = W.silo || 0;
    if (!W.objs.forest) { W.objs.forest = {}; genForest(); }
    if (!W.weather) { W.weather = 'sun'; W.tomorrow = rollWeather(W.day + 1); }
    initHouse(); if (!W.objs.deepforest) { W.objs.deepforest = {}; refillTrees('deepforest', 55); refillForest('deepforest'); }
    try { forestFix(); } catch (e) { console.error('[Yeşiltepe] orman düzeni güncellenemedi:', e); }
    { const fm = MAPS.farm, fo = O('farm'); for (const k of Object.keys(fo)) { const [x, y] = k.split(',').map(Number); if (tget(fm, x, y) !== TT.G) delete fo[k]; } }
    for (const d of W.drops) { d.map = d.map || 'farm'; d.n = d.n || 1; }
    const op = O('farm'); for (const k of Object.keys(op)) { const [x, y] = k.split(',').map(Number); if (Object.values(PLOTS).some(p => inPlot(p, x, y))) delete op[k]; }
    ensureNpcState();
    role = 'host'; me.id = 'host'; startGame(); startHostPeer();
  });
  $('newBtn').onclick = () => { if (!confirm('Kayıtlı çiftlik silinip yeni bir çiftlik başlasın mı?')) return; localStorage.removeItem(SAVE_W); localStorage.removeItem(SAVE_I); refreshMenu(); };
  $('joinBtn').onclick = () => needLook(() => {
    const code = $('codeIn').value.trim().toUpperCase();
    if (code.length < 4) { $('menuMsg').textContent = 'Arkadaşının oda kodunu yaz'; return; }
    saveProf(); joinGame(code);
  });
  refreshMenu();
}
