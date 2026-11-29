'use strict';
/* =========================================================
   Takvim, ayarlar ve konuşma balonu — HUD temasıyla
   ========================================================= */
// =============================== TAKVİM ===============================
const SEASON_COL = ['#e86a9a', '#e8b030', '#d8682a', '#5aa0d8'];
openCalendar = function () {
  if (!W) return; if (calSeason === null) calSeason = seasonOf(W.day);
  let M = $('cal2Modal');
  if (!M) {
    M = document.createElement('div'); M.id = 'cal2Modal'; M.className = 'modal dyn hidden';
    M.innerHTML = `<div class="card cal2"><div class="c2Head"><button class="c2Nav" id="c2Prev">◀</button><div class="c2Title"><h2 id="c2T"></h2><span id="c2Y"></span></div><button class="c2Nav" id="c2Next">▶</button><button class="pzX" id="c2X">✕</button></div>
      <div class="c2Wx" id="c2Wx"></div>
      <div class="c2Body"><div class="c2Grid" id="c2Grid"></div><div class="c2Side"><div class="c2Lbl">Yaklaşanlar</div><div id="c2List"></div><div id="c2Fish"></div></div></div></div>`;
    document.body.appendChild(M);
    const close = () => { M.classList.add('hidden'); calSeason = null; };
    $('c2X').onclick = close; M.addEventListener('pointerdown', e => { if (e.target === M) close(); });
    $('c2Prev').onclick = () => { calSeason = (calSeason + 3) % 4; openCalendar(); }; $('c2Next').onclick = () => { calSeason = (calSeason + 1) % 4; openCalendar(); };
  }
  const S = SEASONS[calSeason], nowS = seasonOf(W.day), cur = nowS === calSeason, today = seasonDay(W.day), col = SEASON_COL[calSeason];
  M.querySelector('.cal2').style.setProperty('--sc', col);
  $('c2T').textContent = `${S.e} ${S.n}`; $('c2Y').textContent = `${yearOf(W.day)}. yıl${cur ? ' · bu mevsim' : ''}`;
  const wt = WEATHER[W.weather || 'sun'] || WEATHER.sun, tw = WEATHER[W.tomorrow || 'sun'] || WEATHER.sun;
  $('c2Wx').innerHTML = `<div><span>Bugün</span><b>${wt.e} ${wt.n}</b></div><div><span>Yarın</span><b>${tw.e} ${tw.n}</b></div><div><span>Gün</span><b>${SEASONS[nowS].e} ${today} / ${SEASON_LEN}</b></div>`;
  let h = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(d => `<div class="c2Dn">${d}</div>`).join('');
  const ev = [];
  for (let d = 1; d <= SEASON_LEN; d++) {
    const f = FESTS.find(q => q.s === calSeason && q.d === d), bd = Object.entries(BDAY).filter(([, b]) => b[0] === calSeason && b[1] === d).map(([id]) => id);
    const isT = cur && d === today, past = cur && d < today;
    h += `<div class="c2Day${isT ? ' today' : ''}${past ? ' past' : ''}${f ? ' fest' : ''}${bd.length ? ' bday' : ''}" title="${f ? f.n : ''}${bd.map(id => NPCS[id].n + ' doğum günü').join(', ')}"><b>${d}</b>${isT ? '<em>Bugün</em>' : ''}${f ? `<span class="c2E">${f.e}</span>` : ''}${bd.map(id => `<img src="${portraitURL(id)}" alt="">`).join('')}</div>`;
    // sezon içinde kaç gün kaldı (gösterilen mevsim şimdiki mevsimse)
    const left = cur ? d - today : null, when = left === null ? `${d}. gün` : left === 0 ? 'Bugün' : left === 1 ? 'Yarın' : left > 0 ? `${left} gün sonra` : null;
    if (f && when) ev.push({ d, html: `<div class="c2Ev fest"><span class="c2Ic">${f.e}</span><div><b>${f.n}</b><small>${when} · ${fmtTime(f.t0)}–${fmtTime(f.t1)}</small><p>${f.desc}</p></div></div>` });
    for (const id of bd) if (when) { const lv = NPCS[id].loves && IT[NPCS[id].loves[0]]; ev.push({ d, html: `<div class="c2Ev"><img class="c2Ic" src="${portraitURL(id)}" alt=""><div><b>🎂 ${NPCS[id].n}</b><small>${when}</small><p>Sevdiği hediye: ${lv ? `<img class="inl" src="${ICON_URL[NPCS[id].loves[0]]}"> ${lv.n}` : '?'}</p></div></div>` }); }
  }
  $('c2Grid').innerHTML = h;
  $('c2List').innerHTML = ev.length ? ev.sort((a, b) => a.d - b.d).slice(0, 6).map(e => e.html).join('') : '<div class="c2None">Bu mevsimde yaklaşan etkinlik yok.</div>';
  $('c2Fish').innerHTML = cur && typeof fishGuideHTML === 'function' ? `<div class="c2Lbl">🎣 Şu an çıkan balıklar</div><div class="c2FishL">${fishGuideHTML()}</div>` : '';
  M.classList.remove('hidden');
};

// =============================== AYARLAR ===============================
const SET_TABS = [
  ['view', '🖥️ Görüntü', ['Tam ekran', 'Yatay ekran', 'Yakınlaştırma', 'Arayüz boyutu', 'Grafik kalitesi', 'Mini harita', 'İsimleri göster', 'Hava efektleri']],
  ['sound', '🔊 Ses', ['Efekt sesi', 'Ortam sesi', 'Müzik', 'Titreşim']],
  ['play', '🎮 Oynanış', ['Otomatik saldırı', 'Günün ipucu', 'Klavye kısayolları']],
  ['save', '💾 Kayıt', ['Kayıt yedeği', 'Ortak çiftlik yedeği']],
];
let setTab = 'view';
const _openSettings3 = openSettings;
openSettings = function () {
  _openSettings3();
  const box = $('settings'), card = box.querySelector('.card'); card.classList.add('set2');
  const h2 = card.querySelector('h2'); if (h2 && !card.querySelector('.s2Head')) { h2.outerHTML = '<div class="s2Head"><h2>⚙️ Ayarlar</h2><button class="pzX" id="s2X">✕</button></div>'; $('s2X').onclick = () => $('setClose').click(); }
  let tabs = card.querySelector('.s2Tabs'); if (!tabs) { tabs = document.createElement('div'); tabs.className = 's2Tabs'; $('setRows').before(tabs); }
  tabs.innerHTML = SET_TABS.map(([k, t]) => `<button data-st="${k}" class="${setTab === k ? 'on' : ''}">${t}</button>`).join('');
  tabs.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { setTab = b.dataset.st; openSettings(); });
  const rows = [...$('setRows').querySelectorAll('.setRow')];
  for (const r of rows) {
    const lbl = (r.querySelector('b') || {}).textContent || '', tab = (SET_TABS.find(([, , ks]) => ks.some(k => lbl.includes(k) || (typeof tl === 'function' && lbl.includes(tl(k))))) || SET_TABS[2])[0];
    r.classList.toggle('hidden', tab !== setTab);
    const tg = r.querySelector('.tg'); if (tg && !tg.classList.contains('sw')) { tg.classList.add('sw'); }
  }
  $('setClose').textContent = 'Tamam';
};

// =============================== KONUŞMA BALONU ===============================
const BUB_T = new Map();
function bubbleDraw(g, text, X, Y) {
  const now = performance.now(), k = text; let t0 = BUB_T.get(k); if (!t0 || now - t0 > 20000) { t0 = now; BUB_T.set(k, now); if (BUB_T.size > 60) BUB_T.clear(); }
  const age = now - t0, q = Math.min(1, age / 200) - 1, pop = age < 200 ? .4 + .6 * (1 + 2.70158 * q * q * q + 1.70158 * q * q) : 1;
  g.save(); g.font = '6px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'middle';
  const words = String(text).split(' '), lines = []; let cur = '';
  for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > 78 && cur) { lines.push(cur); cur = w; } else cur = tt; }
  if (cur) lines.push(cur); const L = lines.slice(0, 4); if (lines.length > 4) L[3] = L[3].replace(/.{0,2}$/, '…');
  const w = Math.min(86, Math.max(...L.map(l => g.measureText(l).width)) + 10), h = L.length * 7 + 6, r = 3;
  g.translate(X, Y); g.scale(pop, pop); g.translate(-X, -Y);
  const bx = Math.round(X - w / 2), by = Math.round(Y - h - 2);
  const path = (x, y, ww, hh) => { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + ww - r, y); g.quadraticCurveTo(x + ww, y, x + ww, y + r); g.lineTo(x + ww, y + hh - r); g.quadraticCurveTo(x + ww, y + hh, x + ww - r, y + hh); g.lineTo(X + 3, y + hh); g.lineTo(X, y + hh + 3); g.lineTo(X - 3, y + hh); g.lineTo(x + r, y + hh); g.quadraticCurveTo(x, y + hh, x, y + hh - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); };
  // gölge
  g.fillStyle = 'rgba(0,0,0,.28)'; g.translate(1, 1.5); path(bx, by, w, h); g.fill(); g.translate(-1, -1.5);
  // gövde + kenar
  path(bx, by, w, h); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#3b2412'; g.stroke();
  g.fillStyle = 'rgba(216,178,90,.35)'; g.fillRect(bx + 2, by + h - 2, w - 4, 1);
  g.fillStyle = '#2a1a0e'; L.forEach((l, i) => g.fillText(l, X, by + 6.5 + i * 7));
  g.restore();
};

// balonlar gece karartmasının altında kalmasın: kuyruğa al, ışıklandırmadan sonra çiz
const BUB_Q = [];
bubble = function (g, text, X, Y) { if (g === ctx) BUB_Q.push([g.getTransform(), text, X, Y]); else bubbleDraw(g, text, X, Y); };
const _renderB = render;
render = function (dt) {
  BUB_Q.length = 0; _renderB(dt);
  if (BUB_Q.length) { const g = ctx; g.save(); for (const [tr, text, X, Y] of BUB_Q) { g.setTransform(tr); bubbleDraw(g, text, X, Y); } g.restore(); BUB_Q.length = 0; }
};
