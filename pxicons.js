'use strict';
/* =========================================================
   Piksel simge seti: arayüzdeki emojileri oyunun kendi piksel
   simgeleriyle değiştirir (her cihazda aynı görünür).
   - Eşya emojileri oyundaki eşya simgesini kullanır.
   - Semboller (kalp, kilit, onay…) burada 16 pikselde çizilir.
   - Yeni eklenen her metin otomatik taranır; oyun içi tuvaldeki
     ifade simgeleri de aynı seti kullanır.
   ========================================================= */
const PXI = { url: {}, cv: {}, re: null, ready: false };
const PXI_ITEM = { '🥕': 'carrot', '🥔': 'potato', '🍄': 'mantar', '🥚': 'egg', '🐟': 'f_hamsi', '🎣': 'rod', '⛏️': 'pick', '🪣': 'can', '🗡️': 'sword', '⚔️': 'sword', '🛡️': 'a_c1', '💍': 'yuzuk', '💐': 'buket', '☕': 'kahve', '🍲': 'corba', '🫙': 'c_jar', '🥬': 'lahana', '🫐': 'yabanmersini', '🍋': 'limonata', '🌻': 'aycicegi', '🌾': 'bugday', '🪑': 'f_chair', '🛋️': 'f_sofa', '🍯': 'bal', '🧀': 'peynir', '🥛': 'milk', '🍓': 'straw', '🍉': 'karpuz', '🎃': 'pumpkin', '🌽': 'corn', '🍅': 'domates', '🍆': 'patlican', '🐔': 'chicken', '🐄': 'cow', '🐑': 'sheep', '🐐': 'goat', '🦆': 'duck', '🐇': 'rabbit', '🐈': 'cat', '🐕': 'dog', '🪵': 'wood', '🪨': 'stone', '💎': 'gem' };
function pxiGlyphs() {
  const G = {}, I = fn => mk(16, 16, fn);
  const R = sR, E = sE, P = sP, L = sL;
  G['❤️'] = G['♥'] = G['❤'] = I(g => { E(g, 5, 6, 3.4, 3.4, '#e8304a'); E(g, 11, 6, 3.4, 3.4, '#e8304a'); P(g, [1.8, 7, 14.2, 7, 8, 14], '#e8304a'); E(g, 4.6, 5, 1.4, 1.1, '#ff9aa8'); });
  G['💕'] = G['💞'] = I(g => { E(g, 4, 5, 2.4, 2.4, '#ff5a8a'); E(g, 8, 5, 2.4, 2.4, '#ff5a8a'); P(g, [1.6, 6, 10.4, 6, 6, 11], '#ff5a8a'); E(g, 10, 10, 1.8, 1.8, '#ff9ab8'); E(g, 13, 10, 1.8, 1.8, '#ff9ab8'); P(g, [8.2, 10.6, 14.8, 10.6, 11.5, 14.4], '#ff9ab8'); });
  G['💔'] = I(g => { E(g, 5, 6, 3.4, 3.4, '#a8203a'); E(g, 11, 6, 3.4, 3.4, '#a8203a'); P(g, [1.8, 7, 14.2, 7, 8, 14], '#a8203a'); L(g, 8, 3, 7, 7, 1, '#2a1b12'); L(g, 7, 7, 9, 10, 1, '#2a1b12'); });
  G['✅'] = I(g => { R(g, 1, 1, 14, 14, '#4aa83a'); R(g, 1, 1, 14, 2, '#7ad05a'); L(g, 4, 8, 7, 11, 2, '#ffffff'); L(g, 7, 11, 12, 4.5, 2, '#ffffff'); });
  G['❌'] = I(g => { L(g, 3, 3, 13, 13, 3, '#d8302a'); L(g, 13, 3, 3, 13, 3, '#d8302a'); });
  G['▶'] = G['▶️'] = I(g => { P(g, [4, 2, 14, 8, 4, 14], '#f8ead0'); P(g, [4, 2, 14, 8, 9, 8], '#ffffff'); });
  G['🔒'] = I(g => { g.strokeStyle = '#8a8f94'; g.lineWidth = 2; g.beginPath(); g.arc(8, 6.5, 3.4, Math.PI, 0); g.stroke(); R(g, 3, 7, 10, 8, '#e8b030'); R(g, 3, 7, 10, 2, '#ffd860'); R(g, 7, 10, 2, 3, '#6a4a10'); });
  G['🎒'] = I(g => { R(g, 3, 4, 10, 11, '#c8603a'); R(g, 3, 4, 10, 2, '#e8805a'); R(g, 4, 9, 8, 5, '#a84a2a'); R(g, 7, 10, 2, 2, '#f4c040'); g.strokeStyle = '#7a3a1a'; g.lineWidth = 1.4; g.beginPath(); g.arc(8, 4.5, 3, Math.PI, 0); g.stroke(); });
  G['📜'] = I(g => { R(g, 3, 3, 10, 10, '#f2dca0'); E(g, 3, 8, 1.6, 5, '#d8b870'); E(g, 13, 8, 1.6, 5, '#d8b870'); for (const y of [5, 7, 9, 11]) R(g, 5, y, 6, .8, '#a07a3a'); });
  G['📖'] = I(g => { P(g, [1, 3, 8, 5, 8, 14, 1, 12], '#f6ecd0'); P(g, [15, 3, 8, 5, 8, 14, 15, 12], '#ece0c0'); R(g, 7.5, 4.6, 1, 9.4, '#8a5a2a'); for (const y of [6, 8, 10]) { R(g, 2.5, y, 4, .7, '#a08a6a'); R(g, 9.5, y, 4, .7, '#a08a6a'); } });
  G['🌱'] = I(g => { R(g, 7.4, 8, 1.4, 6, '#3a8a2a'); E(g, 5, 7, 3, 1.8, '#5ab03a'); E(g, 11, 6, 3, 1.8, '#6cc04a'); R(g, 4, 13, 8, 2, '#8a5a30'); });
  G['🌿'] = I(g => { L(g, 3, 14, 12, 3, 1.2, '#3a7a2a'); for (const [x, y, s] of [[5, 10, -1], [8, 8, 1], [7, 11, 1], [10, 5, -1], [11, 7, 1]]) E(g, x + s * 1.5, y, 2.2, 1.2, '#5ab03a'); });
  G['🎁'] = I(g => { R(g, 2, 6, 12, 9, '#d8402a'); R(g, 1, 4, 14, 3, '#e8604a'); R(g, 7, 4, 2, 11, '#f4d040'); R(g, 1, 5, 14, 1, '#f4d040'); E(g, 6, 3, 2, 1.4, '#f4d040'); E(g, 10, 3, 2, 1.4, '#f4d040'); });
  G['🔥'] = I(g => { E(g, 8, 10, 5, 5, '#e85a1a'); P(g, [3, 10, 6, 2, 8, 6, 10, 1, 13, 10], '#e85a1a'); E(g, 8, 11, 3, 3.2, '#ffa83a'); E(g, 8, 12, 1.6, 2, '#fff2a0'); });
  G['🔨'] = I(g => { L(g, 4, 14, 10, 6, 2.2, '#9b6534'); P(g, [7, 2, 13, 1, 15, 6, 10, 8], '#8f979a'); R(g, 8, 2.6, 5, 1, '#c3c9ca'); });
  G['🎉'] = I(g => { P(g, [2, 14, 6, 4, 12, 10], '#f4c040'); P(g, [2, 14, 5, 6, 7, 8], '#e8902a'); for (const [x, y, c] of [[10, 3, '#e8304a'], [13, 6, '#3d8fd0'], [8, 1, '#5ab03a'], [14, 2, '#b05cff'], [12, 12, '#e8304a']]) R(g, x, y, 1.6, 1.6, c); });
  G['📦'] = I(g => { P(g, [2, 5, 8, 2, 14, 5, 8, 8], '#d8a060'); P(g, [2, 5, 8, 8, 8, 15, 2, 12], '#b8803a'); P(g, [14, 5, 8, 8, 8, 15, 14, 12], '#a06a2a'); L(g, 5, 3.5, 11, 6.5, 1, '#f2d8a0'); });
  G['🏆'] = I(g => { P(g, [3, 2, 13, 2, 12, 7, 10, 9, 6, 9, 4, 7], '#f4c030'); R(g, 7, 9, 2, 3, '#d8a020'); R(g, 4, 12, 8, 3, '#8a5a2a'); g.strokeStyle = '#f4c030'; g.lineWidth = 1.2; g.beginPath(); g.arc(3, 4.5, 2, Math.PI * .5, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(13, 4.5, 2, -Math.PI * .5, Math.PI * .5); g.stroke(); R(g, 5, 3, 2, 3, '#fff2a0'); });
  G['📍'] = I(g => { E(g, 8, 6, 4.6, 4.6, '#e8304a'); P(g, [4, 8, 12, 8, 8, 15], '#e8304a'); E(g, 8, 6, 1.8, 1.8, '#ffffff'); });
  G['✉️'] = I(g => { R(g, 1, 4, 14, 9, '#f6ecd8'); P(g, [1, 4, 8, 9.5, 15, 4], '#e0d0b0'); L(g, 1, 4, 8, 9.5, .8, '#a08a6a'); L(g, 15, 4, 8, 9.5, .8, '#a08a6a'); E(g, 8, 9, 1.4, 1.4, '#d8402a'); });
  G['✨'] = I(g => { P(g, [8, 1, 9.5, 6.5, 15, 8, 9.5, 9.5, 8, 15, 6.5, 9.5, 1, 8, 6.5, 6.5], '#ffd84a'); R(g, 7.5, 6.5, 1, 3, '#ffffff'); P(g, [13, 1, 13.6, 3, 15, 3.4, 13.6, 3.8, 13, 6, 12.4, 3.8, 11, 3.4, 12.4, 3], '#fff2a0'); });
  G['⭐'] = G['🌟'] = I(g => { P(g, [8, 1, 10, 6, 15, 6, 11, 9.5, 12.5, 15, 8, 11.5, 3.5, 15, 5, 9.5, 1, 6, 6, 6], '#ffc830'); P(g, [8, 3, 9, 6.5, 8, 9, 7, 6.5], '#fff2a0'); });
  G['⚙️'] = I(g => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; R(g, 8 + Math.cos(a) * 5.4 - 1.4, 8 + Math.sin(a) * 5.4 - 1.4, 2.8, 2.8, '#8f979a'); } E(g, 8, 8, 5, 5, '#a8b0b4'); E(g, 8, 8, 2, 2, '#4a5054'); });
  G['🏦'] = I(g => { P(g, [1, 6, 8, 1, 15, 6], '#c8a060'); for (const x of [3, 6.5, 10, 13]) R(g, x - .8, 6.5, 1.6, 6, '#e8dcc0'); R(g, 1, 12.5, 14, 2.5, '#a88a5a'); R(g, 7, 3.5, 2, 2, '#f4d040'); });
  G['💸'] = G['💰'] = I(g => { E(g, 8, 10, 6, 5, '#c8a050'); E(g, 8, 9.5, 5, 4.2, '#e0bc6a'); R(g, 6, 3, 4, 3, '#c8a050'); L(g, 5, 4, 11, 4, 1, '#8a5a2a'); R(g, 7, 7.5, 2, 5, '#6a4a1a'); R(g, 6, 8, 4, 1, '#6a4a1a'); R(g, 6, 11, 4, 1, '#6a4a1a'); });
  G['📋'] = I(g => { R(g, 3, 2, 10, 13, '#b8803a'); R(g, 4, 4, 8, 10, '#f6ecd8'); R(g, 6, 1, 4, 3, '#8f979a'); for (const y of [6, 8, 10, 12]) R(g, 5, y, 6, .8, '#a08a6a'); });
  G['🔍'] = I(g => { E(g, 6.5, 6.5, 4.5, 4.5, '#5a646c'); E(g, 6.5, 6.5, 3.2, 3.2, '#bfe4f5'); R(g, 4.6, 4.6, 1.4, 1.4, '#ffffff'); L(g, 10, 10, 14, 14, 2.4, '#8a5a2a'); });
  G['⏳'] = I(g => { R(g, 3, 1, 10, 2, '#8a5a2a'); R(g, 3, 13, 10, 2, '#8a5a2a'); P(g, [4, 3, 12, 3, 8.6, 8, 12, 13, 4, 13, 7.4, 8], '#d8eef8'); P(g, [5.6, 4, 10.4, 4, 8, 7], '#e8c060'); P(g, [5, 12.6, 11, 12.6, 8, 10], '#e8c060'); });
  G['💧'] = I(g => { P(g, [8, 1, 12, 8, 4, 8], '#3d8fd0'); E(g, 8, 10, 4.2, 4.2, '#3d8fd0'); E(g, 6.6, 9.5, 1.2, 1.8, '#bfe4ff'); });
  G['💦'] = I(g => { for (const [x, y, s] of [[5, 9, 1], [11, 6, .8]]) { P(g, [x, y - 6 * s, x + 3 * s, y, x - 3 * s, y], '#4aa0e0'); E(g, x, y + 1, 3 * s, 3 * s, '#4aa0e0'); } });
  G['🏪'] = I(g => { R(g, 2, 6, 12, 9, '#e8dcc0'); for (let x = 1; x < 15; x += 3) R(g, x, 3, 3, 4, (x / 3) % 2 < 1 ? '#d8402a' : '#ffffff'); R(g, 6, 9, 4, 6, '#8a5a2a'); R(g, 3, 8, 2, 3, '#8fcbea'); R(g, 11, 8, 2, 3, '#8fcbea'); });
  G['💬'] = I(g => { R(g, 1, 2, 14, 9, '#f8f4ea'); P(g, [4, 11, 8, 11, 4, 14], '#f8f4ea'); for (const x of [4.5, 7.5, 10.5]) R(g, x, 6, 1.6, 1.6, '#8a7a6a'); });
  G['💾'] = I(g => { R(g, 2, 2, 12, 12, '#3a6ab0'); R(g, 4, 2, 7, 4, '#d8e0e8'); R(g, 8, 2.6, 2, 2.6, '#3a6ab0'); R(g, 4, 9, 8, 5, '#f4f4f0'); });
  G['⚠️'] = I(g => { P(g, [8, 1, 15, 14, 1, 14], '#f4c030'); R(g, 7.2, 5, 1.6, 5, '#2a1b12'); R(g, 7.2, 11, 1.6, 1.6, '#2a1b12'); });
  G['🏡'] = G['🏠'] = I(g => { P(g, [1, 8, 8, 2, 15, 8], '#c24d34'); R(g, 3, 8, 10, 7, '#e8c99a'); R(g, 7, 10, 3, 5, '#7a4422'); R(g, 4, 9.5, 2, 2, '#8fcbea'); R(g, 11, 4, 2, 3, '#a2604a'); });
  G['🛒'] = I(g => { L(g, 1, 3, 4, 3, 1.2, '#5a646c'); P(g, [4, 4, 15, 4, 13, 10, 5.5, 10], '#8f979a'); R(g, 6, 5.5, 6.5, 3, '#c3c9ca'); E(g, 6.5, 13, 1.5, 1.5, '#3a3a40'); E(g, 12, 13, 1.5, 1.5, '#3a3a40'); });
  G['🎂'] = I(g => { R(g, 2, 8, 12, 7, '#f6d8b0'); R(g, 2, 8, 12, 2, '#ff8ab0'); for (const x of [5, 8, 11]) { R(g, x - .5, 4, 1, 4, '#3d8fd0'); E(g, x, 3, .9, 1.3, '#ffb03a'); } R(g, 2, 12, 12, 1, '#e8b080'); });
  G['⚡'] = I(g => { P(g, [10, 1, 3, 9, 8, 9, 6, 15, 13, 6, 8, 6], '#ffd030'); P(g, [10, 1, 5.6, 7, 8, 7], '#fff2a0'); });
  G['❄️'] = I(g => { for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; L(g, 8 - Math.cos(a) * 6.5, 8 - Math.sin(a) * 6.5, 8 + Math.cos(a) * 6.5, 8 + Math.sin(a) * 6.5, 1.4, '#9fd8f8'); } E(g, 8, 8, 1.6, 1.6, '#ffffff'); });
  G['🎵'] = G['🎶'] = I(g => { R(g, 9, 2, 1.6, 10, '#3a2a5a'); P(g, [10.6, 2, 14, 4, 14, 6, 10.6, 4.6], '#3a2a5a'); E(g, 7.6, 12, 2.6, 2, '#3a2a5a'); });
  G['🌸'] = I(g => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; E(g, 8 + Math.cos(a) * 3.6, 8 + Math.sin(a) * 3.6, 2.6, 2.6, '#ffb0c8'); } E(g, 8, 8, 1.8, 1.8, '#f4c030'); });
  G['🌼'] = I(g => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; E(g, 8 + Math.cos(a) * 3.8, 8 + Math.sin(a) * 3.8, 2.2, 2.2, '#fff4a0'); } E(g, 8, 8, 2.2, 2.2, '#e8902a'); });
  G['🌲'] = I(g => { P(g, [8, 1, 13, 7, 3, 7], '#2f7338'); P(g, [8, 4, 14, 11, 2, 11], '#3f8f47'); R(g, 7, 11, 2, 4, '#6e4220'); });
  G['🍽️'] = I(g => { E(g, 8, 9, 6.5, 5, '#e8eef2'); E(g, 8, 9, 4.5, 3.4, '#ffffff'); R(g, 1, 3, 1, 8, '#8f979a'); R(g, 14, 3, 1, 8, '#8f979a'); });
  G['🎮'] = I(g => { R(g, 2, 5, 12, 7, '#4a4a5a'); E(g, 3, 9, 2.6, 3, '#4a4a5a'); E(g, 13, 9, 2.6, 3, '#4a4a5a'); R(g, 4, 7.5, 3, 1, '#ffffff'); R(g, 5, 6.5, 1, 3, '#ffffff'); E(g, 11, 7.5, .9, .9, '#e8304a'); E(g, 12.6, 9, .9, .9, '#3d8fd0'); });
  G['🗺️'] = I(g => { P(g, [1, 3, 5, 2, 10, 4, 15, 3, 15, 13, 10, 14, 5, 12, 1, 13], '#f2dca0'); R(g, 5, 2, .8, 10, '#d8b870'); R(g, 10, 4, .8, 10, '#d8b870'); E(g, 7, 7, 2, 1.6, '#5ab03a'); E(g, 12, 9, 1.4, 1.2, '#4a90dc'); L(g, 3, 11, 13, 6, .6, '#c0502a'); });
  G['🧊'] = I(g => { P(g, [3, 5, 8, 2, 13, 5, 8, 8], '#d8f2ff'); P(g, [3, 5, 8, 8, 8, 14, 3, 11], '#a8d8f0'); P(g, [13, 5, 8, 8, 8, 14, 13, 11], '#88c0e0'); R(g, 5, 5, 2, 1, '#ffffff'); });
  G['💡'] = I(g => { E(g, 8, 6, 4.5, 4.6, '#ffe060'); R(g, 6, 10, 4, 3, '#c8c8c0'); R(g, 6, 13, 4, 1.6, '#8a8a84'); E(g, 6.6, 4.6, 1.2, 1.4, '#fffbe0'); });
  G['📈'] = I(g => { R(g, 1, 1, 14, 14, '#f6f0e0'); L(g, 3, 12, 7, 8, 1.4, '#4aa83a'); L(g, 7, 8, 9, 10, 1.4, '#4aa83a'); L(g, 9, 10, 13, 4, 1.4, '#4aa83a'); R(g, 2, 13, 12, .8, '#8a7a6a'); });
  G['🏗️'] = I(g => { R(g, 3, 2, 1.6, 13, '#e8a020'); R(g, 3, 2, 11, 1.6, '#e8a020'); L(g, 12, 3, 12, 8, .6, '#3a3a40'); R(g, 10.6, 8, 3, 2, '#8f979a'); R(g, 1, 13, 7, 2, '#8a5a2a'); });
  G['🍳'] = I(g => { E(g, 7, 9, 5.6, 5, '#3a3a40'); R(g, 11.5, 8, 4, 2, '#3a3a40'); E(g, 7, 9, 3.4, 3, '#ffffff'); E(g, 7, 9, 1.6, 1.6, '#f4b820'); });
  G['😵'] = null; // yüz ifadeleri emoji olarak kalır
  for (const k of Object.keys(G)) if (!G[k]) delete G[k];
  return G;
}
function pxiBuild() {
  if (PXI.ready) return; const G = pxiGlyphs();
  for (const [e, c] of Object.entries(G)) { PXI.cv[e] = c; PXI.url[e] = c.toDataURL(); }
  for (const [e, id] of Object.entries(PXI_ITEM)) if (ICON[id] && ICON_URL[id]) { PXI.cv[e] = ICON[id]; PXI.url[e] = ICON_URL[id]; }
  const keys = Object.keys(PXI.url).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  PXI.re = new RegExp('(' + keys.join('|') + ')\\uFE0F?', 'gu'); PXI.ready = true;
}
const PXI_SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CANVAS', 'OPTION', 'TITLE']);
function pxiText(node) {
  const t = node.nodeValue; if (!t || !PXI.re) return; PXI.re.lastIndex = 0; if (!PXI.re.test(t)) return;
  const p = node.parentNode; if (!p || PXI_SKIP.has(p.nodeName) || (p.closest && p.closest('[data-nopxi]'))) return;
  const frag = document.createElement('span'); frag.className = 'pxw'; let last = 0; PXI.re.lastIndex = 0; let m;
  while ((m = PXI.re.exec(t))) { if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index))); const key = m[1], img = document.createElement('img'); img.className = 'pxi'; img.src = PXI.url[key]; img.alt = key; img.draggable = false; frag.appendChild(img); last = m.index + m[0].length; }
  if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
  p.replaceChild(frag, node);
}
function pxiScan(root) {
  if (!root) return; if (root.nodeType === 3) return pxiText(root); if (root.nodeType !== 1 || PXI_SKIP.has(root.nodeName)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; let n; while ((n = w.nextNode())) list.push(n); list.forEach(pxiText);
}
let pxiQ = new Set(), pxiRaf = 0;
function pxiFlush() { pxiRaf = 0; const q = pxiQ; pxiQ = new Set(); for (const n of q) if (n.isConnected) pxiScan(n); }
addEventListener('load', () => {
  setTimeout(() => {
    try { pxiBuild(); } catch (e) { console.error(e); return; }
    pxiScan(document.body);
    new MutationObserver(list => { for (const r of list) { if (r.type === 'characterData') pxiQ.add(r.target); else for (const n of r.addedNodes) pxiQ.add(n); } if (!pxiRaf) pxiRaf = requestAnimationFrame(pxiFlush); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }, 200);
});
// oyun içi tuvaldeki ifade simgeleri de aynı set
const _emoteIconP = emoteIcon;
emoteIcon = function (g, e, X, Y) { const c = PXI.ready && PXI.cv[e]; if (c) { g.drawImage(c, Math.round(X - 5), Math.round(Y - 5), 10, 10); return; } return _emoteIconP(g, e, X, Y); };
