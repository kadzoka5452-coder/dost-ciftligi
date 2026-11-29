'use strict';
/* =========================================================
   Başlangıç ekranı ve Oyna menüsü 2.0 (HUD teması)
   - Başlık: koyu ceviz menü paneli, kayıt özeti, Enter ile oyna,
     yenilikler kartı, alt bilgi çubuğu.
   - Oyna menüsü: iki sütun. Solda karakter kartı (kaide üstünde
     büyük önizleme, ad, tasarla). Sağda kayıt kartı (gün, mevsim,
     para, hayvan) + devam / yeni çiftlik, altında arkadaşa katıl.
   ========================================================= */
(function startScreens() {
  const $ = id => document.getElementById(id); // game.js henüz yüklenmedi
  // ---------------- başlık ----------------
  const tw = document.querySelector('#title .tWrap'), btns = document.querySelector('#title .tBtns');
  if (tw && btns && !document.querySelector('.tPanel')) {
    const panel = document.createElement('div'); panel.className = 'tPanel'; btns.parentNode.insertBefore(panel, btns); panel.appendChild(btns);
    const hint = document.createElement('div'); hint.className = 'tHint'; hint.innerHTML = '<kbd>Enter</kbd> ile hemen başla'; panel.appendChild(hint);
    const play = $('tPlay'); play.innerHTML = '<span class="tPlayIc">▶</span><span class="tPlayTx">Oyna<small id="tSave"></small></span>';
    $('tSettings').innerHTML = '⚙️ Ayarlar'; $('tCredits').innerHTML = '👤 Yapımcı';
  }
  const news = $('tNews'); if (news && !news.dataset.v2) { news.dataset.v2 = 1; const b = news.querySelector('b'); if (b) b.outerHTML = '<div class="tNewsH"><b>📰 Yenilikler</b><span>v4.0</span></div>'; }
  const ver = document.querySelector('#title .tVer'); if (ver) ver.innerHTML = '<span>🌿 Yeşiltepe v4.0</span><span>KadirGameStudio</span>';
  addEventListener('keydown', e => { const t = $('title'); if (e.key === 'Enter' && t && !t.classList.contains('hidden') && document.activeElement.tagName !== 'INPUT' && [...document.querySelectorAll('.modal')].every(m => m.classList.contains('hidden'))) { e.preventDefault(); $('tPlay').click(); } });

  // ---------------- Oyna menüsü ----------------
  const M = $('menu'), card = M && M.querySelector('.card'); if (!card || card.classList.contains('mn2')) return;
  card.classList.add('mn2');
  const back = $('menuBack'), prev = $('menuPrev'), name = $('nameIn'), charBtn = $('charBtn'), host = $('hostBtn'), nw = $('newBtn'), code = $('codeIn'), join = $('joinBtn'), msg = $('menuMsg'), det = card.querySelector('details');
  card.innerHTML = `<div class="mnHead"></div>
    <div class="mnBody">
      <div class="mnChar"><div class="mnLbl">Karakterin</div><div class="mnStage"><div class="mnPod"></div></div><div class="mnName"><span>Adın</span></div></div>
      <div class="mnRight">
        <div class="mnSec"><div class="mnLbl">🏡 Kendi çiftliğin</div><div class="mnSave" id="mnSave"></div><div class="mnSaveBtns"></div></div>
        <div class="mnSec"><div class="mnLbl">🤝 Arkadaşının çiftliğine katıl</div><div class="mnJoin"></div><div class="mnTip">Arkadaşın "Çiftliğimi Aç" deyince ekranında çıkan 5 harfli kodu buraya yaz.</div></div>
      </div>
    </div><div class="mnFoot"></div>`;
  card.querySelector('.mnHead').append(back, Object.assign(document.createElement('h2'), { textContent: 'Oyuna Başla' }));
  back.className = 'mnBack'; back.innerHTML = '←';
  prev.width = 64; prev.height = 96; card.querySelector('.mnStage').prepend(prev);
  card.querySelector('.mnName').append(name); card.querySelector('.mnChar').append(charBtn); charBtn.className = 'mnCharBtn'; charBtn.innerHTML = '✨ Karakterini tasarla';
  card.querySelector('.mnSaveBtns').append(host, nw); host.className = 'mnPlay'; nw.className = 'mnNew' + (nw.classList.contains('hidden') ? ' hidden' : ''); nw.innerHTML = '🆕 Yeni çiftlik başlat';
  card.querySelector('.mnJoin').append(code, join); join.className = 'mnJoinBtn'; join.innerHTML = 'Katıl →';
  card.querySelector('.mnRight').append(msg); msg.className = 'mnMsg';
  if (det) { card.querySelector('.mnFoot').append(det); det.classList.add('mnHow'); }
})();
const _refreshMenuS = refreshMenu;
refreshMenu = function () {
  _refreshMenuS();
  const c = $('menuPrev'); if (c) { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height); g.drawImage(charSpr(prof.look || DEFAULT_LOOK, 0, 0), 0, 0, 32, 48, 0, 0, 64, 96); }
  const S = $('mnSave'); if (!S) return;
  let sv = null; try { sv = JSON.parse(localStorage.getItem(SAVE_W) || 'null'); } catch (e) { }
  if (sv && sv.day) {
    const sz = SEASONS[seasonOf(sv.day)], an = (sv.animals || []).filter(a => ANIMALS[a.k] && ANIMALS[a.k].home !== 'pet').length, built = Object.keys(sv.built || {}).length;
    S.innerHTML = `<div class="svTop"><span class="svSeason">${sz.e}</span><div><b>${sz.n} ${seasonDay(sv.day)}</b><small>${yearOf(sv.day)}. yıl · ${sv.day}. gün</small></div></div>
      <div class="svStats"><span>💰 ${fmtTL(sv.money || 0)}</span><span>🐔 ${an} hayvan</span><span>🏗️ ${built} bina</span></div>`;
    $('hostBtn').innerHTML = '▶ Çiftliğime Dön';
  } else {
    S.innerHTML = '<div class="svEmpty">🌱 Henüz bir çiftliğin yok.<br><small>Dedenin terk edilmiş çiftliği seni bekliyor.</small></div>';
    $('hostBtn').innerHTML = '🏡 Yeni Çiftlik Kur';
  }
};
