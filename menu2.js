'use strict';
/* =========================================================
   Menü ve harita 2.0 (HUD ile aynı koyu ceviz + altın tema)
   - Duraklatma menüsü: başlık, oyuncu kartı (karakter, gün,
     para), oda kartı, Hikaye / Görevler sekmeleri, ikonlu düğmeler.
   - Dünya haritası: başlık çubuğu, konum etiketi, köylüler için
     portreli iğneler, oyuncular için karakterli iğneler, pusula,
     yakınlaştırma, açıklama ve vagon düğmeleri.
   ========================================================= */
let pzTab = 'story';
function pauseBuild() {
  const P = $('pause'); if (!P || P.dataset.v2) return; P.dataset.v2 = 1;
  const card = P.querySelector('.card'); card.classList.add('pz2');
  const room = $('pauseRoom'), quests = $('pauseQuests'), share = $('shareBtn'), resume = $('resumeBtn'), set = $('pauseSet'), quit = $('quitBtn');
  card.innerHTML = `<div class="pzHead"><div class="pzLogo">🌿 Yeşiltepe</div><div class="pzSub" id="pzSub"></div><button class="pzX" id="pzX">✕</button></div>
    <div class="pzBody"><div class="pzLeft"><div class="pzMe"><canvas id="pzAvatar" width="64" height="64"></canvas><div><b id="pzName"></b><div id="pzMoney"></div><div id="pzDay"></div></div></div>
      <div class="pzRoom" id="pzRoomBox"></div><div class="pzBtns" id="pzBtns"></div></div>
      <div class="pzRight"><div class="pzTabs"><button data-pt="story">📖 Hikaye</button><button data-pt="quests">📋 Görevler</button></div><div class="pzContent" id="pzContent"></div></div></div>`;
  $('pzRoomBox').append(room, share); $('pzBtns').append(resume, set, quit);
  resume.innerHTML = '▶ Devam et'; set.innerHTML = '⚙️ Ayarlar'; quit.innerHTML = '🏠 Ana menü <small>(kaydedilir)</small>'; share.innerHTML = '📤 Kodu paylaş';
  for (const b of [resume, set, quit, share]) b.className = 'pzBtn'; resume.classList.add('go'); quit.classList.add('quit');
  quests.classList.add('hidden'); card.appendChild(quests);
  $('pzX').onclick = () => togglePause();
  card.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { pzTab = b.dataset.pt; pauseFill(); });
}
// iki sütunlu düğmelerde tek kalan düğme tüm satırı kaplasın (yarım satır kalmasın)
function pzBalance() { const B = $('pzBtns'); if (!B) return; const halves = [...B.children].filter(b => !b.classList.contains('hidden') && !b.matches('.go, .quit, .pzToggle')); halves.forEach(b => b.classList.remove('pzSpan')); if (halves.length % 2) halves[halves.length - 1].classList.add('pzSpan'); }
function pauseFill() {
  // başka dosyaların eklediği düğmeleri yeni stile al
  const B = $('pzBtns'); if (B) B.querySelectorAll('button.big').forEach(b => { b.classList.remove('big'); b.classList.add('pzBtn'); if (b.id === 'qbJournal') b.innerHTML = '📖 Günlük'; if (b.textContent.includes('Takvim') || b.textContent.includes('Calendar')) b.innerHTML = '📅 Takvim'; });
  pzBalance(); setTimeout(pzBalance, 0); // başka dosyalar düğme ekleyince de
  const tg = $('qbToggle'); if (tg) { tg.classList.add('pzToggle'); tg.classList.toggle('on', !!SETTINGS.questBox); tg.innerHTML = `<span>👁 Görev kartı</span><i>${SETTINGS.questBox ? 'Açık' : 'Kapalı'}</i>`; tg.onclick = () => { SETTINGS.questBox = !SETTINGS.questBox; saveSettings(); const b = $('storyBox'); if (b) b._h = null; pauseFill(); }; }
  const html = $('pauseQuests').innerHTML, cut = html.indexOf('<h3>📋'), story = cut >= 0 ? html.slice(0, cut) : html, quests = cut >= 0 ? html.slice(cut) : '';
  $('pzContent').innerHTML = (pzTab === 'story' ? story : quests).replace(/<h3>[^<]*<\/h3>/, '');
  document.querySelectorAll('#pause [data-pt]').forEach(b => b.classList.toggle('on', b.dataset.pt === pzTab));
  const sz = SEASONS[seasonOf(W.day)], dn = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'][(W.day - 1) % 7];
  $('pzSub').textContent = `${sz.e} ${sz.n} ${seasonDay(W.day)} · ${dn} · ${fmtTime(W.time)}`;
  $('pzName').textContent = me.name || 'Çiftçi'; $('pzMoney').innerHTML = `<span class="pzCoin">₺</span> ${fmtTL(W.money)}`; $('pzDay').textContent = `${yearOf(W.day)}. yıl · ${W.day}. gün`;
  const c = $('pzAvatar'), g = c.getContext('2d'); g.clearRect(0, 0, 64, 64); g.imageSmoothingEnabled = false;
  try { g.drawImage(charSpr(lookWithGear(me.look, gearLook()), 0, 0), 0, 0, 32, 36, 8, 2, 48, 54); } catch (e) { }
}
const _togglePauseM = togglePause;
togglePause = function () { pauseBuild(); _togglePauseM(); if (!$('pause').classList.contains('hidden')) pauseFill(); };

// ---------------- dünya haritası ----------------
const WM2 = { zoom: 1, pics: {} };
function wmPic(id) { if (WM2.pics[id]) return WM2.pics[id]; const im = new Image(); im.src = portraitURL(id); WM2.pics[id] = im; im.onload = () => { if (!$('worldMap').classList.contains('hidden')) wmOverlay(); }; return im; }
function wmBuild() {
  const M = $('worldMap'); if (!M || M.dataset.v2) return; M.dataset.v2 = 1;
  const card = M.querySelector('.card'); card.classList.add('wm2');
  const h2 = card.querySelector('h2'); h2.outerHTML = `<div class="wmHead"><h2>🗺️ Yeşiltepe Haritası</h2><span class="wmHere" id="wmHere"></span><div class="wmZoom"><button data-z="-1">−</button><button data-z="1">+</button></div><button class="wmX" id="wmX">✕</button></div>`;
  const wrap = card.querySelector('.wmWrap'); const comp = document.createElement('div'); comp.className = 'wmCompass'; comp.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#f6e7c8" stroke="#5b3418" stroke-width="2"/><path d="M20 4 L24 20 L20 36 L16 20 Z" fill="#c0392b"/><path d="M20 20 L24 20 L20 36 L16 20 Z" fill="#5b3418"/><text x="20" y="11" text-anchor="middle" font-size="7" font-weight="900" fill="#fff">K</text></svg>';
  const frame = document.createElement('div'); frame.className = 'wmFrame'; wrap.parentNode.insertBefore(frame, wrap); frame.append(wrap, comp);
  $('wmX').onclick = () => M.classList.add('hidden');
  card.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { WM2.zoom = Math.max(1, Math.min(2.5, WM2.zoom + (+b.dataset.z) * .5)); wmApplyZoom(true); });
  $('wmClose').classList.add('wmCloseBtn');
}
function wmApplyZoom(center) {
  const c = $('wmCanvas'), w = c.parentNode; c.style.width = (WM2.zoom * 100) + '%';
  if (center && WM2.me) requestAnimationFrame(() => { w.scrollLeft = WM2.me[0] / c.width * c.clientWidth - w.clientWidth / 2; w.scrollTop = WM2.me[1] / c.height * c.clientHeight - w.clientHeight / 2; });
}
function wmOverlay() {
  const c = $('wmCanvas'), g = c.getContext('2d'), P = (wx, wy) => [27 + wx * 12.02, 645 + wy * 10];
  // köylüler: portreli iğne
  for (const [id, s] of Object.entries(W.npcs || {})) {
    const wp = worldPos(s.map, s.rx ?? s.x, s.ry ?? s.y); if (!wp) continue; const [x, y] = P(wp[0], wp[1]), r = 24, im = wmPic(id);
    g.fillStyle = '#0006'; g.beginPath(); g.ellipse(x, y + 2, 9, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#f6e7c8'; g.beginPath(); g.moveTo(x - 9, y - 26); g.lineTo(x, y); g.lineTo(x + 9, y - 26); g.fill();
    g.fillStyle = '#3b1d08'; g.beginPath(); g.arc(x, y - 40, r + 3, 0, 7); g.fill(); g.fillStyle = '#f6e7c8'; g.beginPath(); g.arc(x, y - 56, r + 1, 0, 7); g.fill();
    if (im.complete && im.naturalWidth) { g.save(); g.beginPath(); g.arc(x, y - 40, r - 1, 0, 7); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(im, x - r, y - 40 - r, r * 2, r * 2); g.restore(); }
  }
  // oyuncular: karakterli büyük iğne + isim etiketi
  const info = [];
  for (const mk2 of markers()) {
    const wp = worldPos(mk2.p.map, mk2.p.x, mk2.p.y); if (!wp) continue; const [x, y] = P(wp[0], wp[1]), r = 38; if (mk2.p === me) WM2.me = [x, y];
    g.fillStyle = '#0007'; g.beginPath(); g.ellipse(x, y + 3, 13, 5, 0, 0, 7); g.fill();
    g.fillStyle = mk2.c; g.beginPath(); g.moveTo(x - 14, y - 36); g.lineTo(x, y); g.lineTo(x + 14, y - 36); g.fill();
    g.fillStyle = '#1a0e06'; g.beginPath(); g.arc(x, y - 56, r + 4, 0, 7); g.fill(); g.fillStyle = mk2.c; g.beginPath(); g.arc(x, y - 56, r + 1, 0, 7); g.fill(); g.fillStyle = '#f6e7c8'; g.beginPath(); g.arc(x, y - 56, r - 3, 0, 7); g.fill();
    try { g.save(); g.beginPath(); g.arc(x, y - 56, r - 3, 0, 7); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(charSpr(mk2.p.look || me.look, 0, 0), 4, 0, 24, 24, x - r + 1, y - 56 - r + 3, (r - 1) * 2, (r - 1) * 2); g.restore(); } catch (e) { g.restore(); }
    g.font = 'bold 34px ' + PFONT; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(mk2.p.name).width + 22;
    g.fillStyle = '#1a0e06e0'; g.beginPath(); g.roundRect ? g.roundRect(x - tw / 2, y - 140, tw, 42, 12) : g.rect(x - tw / 2, y - 140, tw, 42); g.fill(); g.strokeStyle = mk2.c; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#fff'; g.fillText(mk2.p.name, x, y - 119);
    info.push(`<span class="wmChip"><i style="background:${mk2.c}"></i>${mk2.p === me ? 'Sen' : mk2.p.name} · ${MAPS[mk2.p.map] ? MAPS[mk2.p.map].name : ''}</span>`);
  }
  $('wmInfo').innerHTML = info.join('') + '<span class="wmChip"><i class="npc"></i>Köylüler</span><span class="wmChip">🚪 Kapılar</span>';
}
const _openWorldMapM = openWorldMap;
openWorldMap = function () {
  if (!W) return;
  wmBuild();
  // eski kare işaretleri ve daireleri çizme: kendi iğnelerimizi çizeceğiz
  const npcs = W.npcs, mk0 = markers; W.npcs = {}; markers = () => [];
  try { _openWorldMapM(); } finally { W.npcs = npcs; markers = mk0; }
  wmOverlay(); const here = MAPS[me.map]; $('wmHere').textContent = '📍 ' + (here ? here.name : ''); wmApplyZoom(true);
};
// görev düğmeleri oyun döngüsünde sonradan eklenir: eklenince yeni stile al
const _questMenuButtonsM = questMenuButtons;
questMenuButtons = function () { const had = !!$('qbToggle'); _questMenuButtonsM(); if (!had && $('qbToggle') && $('pzBtns')) pauseFill(); };
