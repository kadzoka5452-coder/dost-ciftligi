'use strict';
/* =========================================================
   Sağlamlık 2.0
   1) Güvenli kayıt: her gün dönen 3 yedek, bozuk kayıtta otomatik
      kurtarma, depolama dolarsa uyarı.
   2) Online: STUN sunucuları (bağlantı daha kolay kurulur),
      kopunca otomatik yeniden bağlanma, kurucu dönmezse çiftliği
      misafirin devralması.
   ========================================================= */
const SAVE_BAK = ['dc_world_v2_b1', 'dc_world_v2_b2', 'dc_world_v2_b3'];
const validWorld = s => { try { const w = JSON.parse(s); return !!(w && w.v === 2 && w.day > 0 && w.objs); } catch (e) { return false; } };
// açılışta: ana kayıt bozuksa en yeni sağlam yedeği geri yükle
(function saveRecover() {
  try {
    const main = localStorage.getItem('dc_world_v2'); if (main === null || validWorld(main)) return;
    for (const k of SAVE_BAK) { const b = localStorage.getItem(k); if (b && validWorld(b)) { localStorage.setItem('dc_world_v2_broken', main); localStorage.setItem('dc_world_v2', b); window.__saveRecovered = JSON.parse(b).day; return; } }
  } catch (e) { }
})();
addEventListener('load', () => {
  if (window.__saveRecovered) setTimeout(() => toast(`💾 Kayıt dosyası bozulmuştu; ${window.__saveRecovered}. günün yedeğinden kurtarıldı.`), 2500);
  // kaydederken: gün değişince yedekleri kaydır, hata olursa uyar
  const _sw = saveWorld; let bakDay = -1, warned = 0;
  saveWorld = function () {
    if (role !== 'host' || !W) return;
    try {
      if (bakDay !== W.day) { const cur = localStorage.getItem(SAVE_W); if (cur && validWorld(cur) && JSON.parse(cur).day !== W.day) { for (let i = SAVE_BAK.length - 1; i > 0; i--) { const p = localStorage.getItem(SAVE_BAK[i - 1]); if (p) localStorage.setItem(SAVE_BAK[i], p); } localStorage.setItem(SAVE_BAK[0], cur); } bakDay = W.day; }
      return _sw.apply(this, arguments);
    } catch (e) { if (Date.now() - warned > 60000) { warned = Date.now(); toast('⚠️ Kayıt yapılamadı: tarayıcı depolaması dolu olabilir. Ayarlar\'dan yedek indir!'); } }
  };
});
// ---------------- PeerJS: STUN sunucuları ----------------
if (typeof Peer !== 'undefined') {
  const _Peer = Peer, ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] };
  window.Peer = class extends _Peer { constructor(id, opts) { if (id && typeof id === 'object') { opts = id; id = undefined; } opts = Object.assign({ config: ICE, debug: 0 }, opts || {}); if (id === undefined) super(opts); else super(id, opts); } };
}
// ---------------- misafir: yeniden bağlanma ve devralma ----------------
const NET = { code: null, re: 0, reTimer: 0, rejoin: false };
function netOverlay(html, btns) {
  let o = $('netOv'); if (!o) { o = document.createElement('div'); o.id = 'netOv'; document.body.appendChild(o); }
  if (!html) { o.classList.add('hidden'); return; }
  o.innerHTML = `<div class="netCard">${html}<div class="netBtns"></div></div>`; o.classList.remove('hidden');
  const B = o.querySelector('.netBtns'); for (const [t, fn, cls] of btns || []) { const b = document.createElement('button'); b.textContent = t; b.className = cls || ''; b.onclick = fn; B.appendChild(b); }
}
function guestConnect(code, isRe) {
  NET.code = code; if (!isRe) $('menuMsg').textContent = 'Bağlanılıyor…';
  role = 'guest'; try { peer && peer.destroy(); } catch (e) { } peer = new Peer();
  const fail = setTimeout(() => { if (isRe) return reconnectFail(); if (!running) { $('menuMsg').textContent = 'Bağlanamadı. Kod doğru mu? Arkadaşın oyunu açık mı?'; cleanupNet(); } }, isRe ? 9000 : 12000);
  peer.on('error', e => { clearTimeout(fail); if (isRe) return reconnectFail(); if (!running) { $('menuMsg').textContent = e.type === 'peer-unavailable' ? 'Bu kodla açık oda yok' : 'Bağlantı hatası: ' + e.type; cleanupNet(); } });
  peer.on('open', () => {
    hostConn = peer.connect(PEER_PREFIX + code, { reliable: true });
    hostConn.on('open', () => hostConn.send({ t: 'hello', p: pubMe() }));
    hostConn.on('data', d => { if (d.t === 'welcome') { clearTimeout(fail); if (running && NET.rejoin) { NET.rejoin = false; NET.re = 0; W = d.w; me.id = d.id; netOverlay(null); toast('🤝 Yeniden bağlandın!'); return; } } onGuestData(d); });
    hostConn.on('close', () => { if (running && role === 'guest') startReconnect(); });
  });
}
addEventListener('load', () => { joinGame = code => guestConnect(code, false); }); // game.js en son yüklenir
function startReconnect() {
  if (NET.rejoin) return; NET.rejoin = true; NET.re = 0; tryReconnect();
}
function tryReconnect() {
  NET.re++;
  netOverlay(`<div class="netSpin"></div><b>Bağlantı koptu</b><p>Yeniden bağlanılıyor… (${NET.re}/5)</p>`, [['Menüye dön', () => { NET.rejoin = false; netOverlay(null); quitToMenu(); }, 'ghost']]);
  guestConnect(NET.code, true);
}
function reconnectFail() {
  if (!NET.rejoin) return;
  if (NET.re < 5) { clearTimeout(NET.reTimer); NET.reTimer = setTimeout(tryReconnect, 1500 + NET.re * 1000); return; }
  netOverlay('<b>Kurucuya ulaşılamıyor</b><p>Arkadaşın oyunu kapatmış ya da interneti kopmuş olabilir. Ne yapmak istersin?</p>', [
    ['🔄 Tekrar dene', () => { NET.re = 0; tryReconnect(); }],
    ['🏡 Çiftliği burada devam ettir', hostTakeover, 'go'],
    ['Menüye dön', () => { NET.rejoin = false; netOverlay(null); quitToMenu(); }, 'ghost'],
  ]);
}
// kurucu dönmezse: misafir dünyanın son kopyasıyla kurucu olur (kendi çiftliği yedeklenir)
function hostTakeover() {
  if (!W) return;
  const own = localStorage.getItem(SAVE_W); if (own) localStorage.setItem('dc_world_v2_own_backup', own);
  NET.rejoin = false; try { peer && peer.destroy(); } catch (e) { } peer = null; hostConn = null; others = {};
  role = 'host'; W.code = randCode(); saveWorld(); startHostPeer(); netOverlay(null);
  toast('🏡 Çiftliği devraldın! Yeni oda kodu: ' + W.code + ' · Kendi eski çiftliğin yedeklendi.');
}
