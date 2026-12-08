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
    hostConn.on('open', () => hostConn.send({ t: 'hello', p: pubMe(), cid: NET_CID }));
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

// ---------------- oyuncu çıkış / giriş takibi ----------------
// Sekme kapanınca WebRTC "close" olayı çoğu zaman gelmez; yeniden bağlanan oyuncu
// yeni bir kimlikle gelir. Eski kopya sahnede donup kalmasın diye:
//  · çıkarken / sekme kapanırken 'bye' gönderilir
//  · misafir 3 sn'de bir 'hb' (nabız) yollar, 40 sn ses gelmezse düşürülür
//  · aynı cihazdan yeniden gelen oyuncunun eski kopyası silinir
// cihaza özel kalıcı kimlik: aynı kişi yeniden bağlanınca eski kopyası tanınır (isim aynı olabilir)
const NET_CID = localStorage.getItem('dc_cid') || (() => { const v = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('dc_cid', v); return v; })();
function netDrop(id, say) {
  const o = others[id]; if (!o) return; delete others[id];
  const oc = conns.find(x => x.peer === id); if (oc) { conns = conns.filter(x => x !== oc); try { oc.close(); } catch (e) { } }
  if (say) toast(`👋 ${o.name} ayrıldı`);
}
function sendBye() { try { if (role === 'guest' && hostConn && hostConn.open) hostConn.send({ t: 'bye' }); } catch (e) { } }
addEventListener('pagehide', sendBye);
addEventListener('beforeunload', sendBye);
setInterval(() => { try {
  if (!running) return;
  if (role === 'guest' && hostConn && hostConn.open) { try { hostConn.send({ t: 'hb' }); } catch (e) { } }
  if (role === 'host') { const now = Date.now(); for (const id in others) { const o = others[id]; if (o._seen && now - o._seen > 40000) netDrop(id, true); } }
} catch (e) { } }, 3000);
addEventListener('load', () => {
  const _ohd = onHostData;
  onHostData = function (c, d) {
    if (others[c.peer]) others[c.peer]._seen = Date.now();
    if (d && d.t === 'bye') { netDrop(c.peer, true); return; }
    if (d && d.t === 'hb') return;
    if (d && d.t === 'hello' && d.p && d.cid) for (const id in others) if (id !== c.peer && others[id]._cid === d.cid) netDrop(id, false);
    const r = _ohd(c, d);
    if (others[c.peer]) { others[c.peer]._seen = Date.now(); if (d && d.t === 'hello' && d.cid) others[c.peer]._cid = d.cid; }
    return r;
  };
  // misafir tarafı: liste değişince katıldı / ayrıldı bildirimi
  const _ogd = onGuestData; let firstPs = true;
  onGuestData = function (d) {
    if (d && d.t === 'welcome') firstPs = true;
    if (!d || d.t !== 'ps') return _ogd(d);
    const before = {}; for (const id in others) before[id] = others[id].name;
    const r = _ogd(d);
    if (!firstPs) {
      const nowNames = new Set(Object.values(others).map(o => o.name));
      for (const id in others) if (!(id in before) && !Object.values(before).includes(others[id].name)) toast(`🎉 ${others[id].name} çiftliğe katıldı!`);
      for (const id in before) if (!(id in others) && !nowNames.has(before[id])) toast(`👋 ${before[id]} ayrıldı`);
    }
    firstPs = false; return r;
  };
  if (typeof quitToMenu === 'function') { const _q = quitToMenu; quitToMenu = function () { sendBye(); return _q.apply(this, arguments); }; }
});

// misafir, ev sahibiyle aynı başlangıç noktasında doğuyordu (oyuncunun içinde): ilk konumlar gelince boş bir kareye kayar
addEventListener('load', () => {
  if (typeof startGame !== 'function') return;
  const _sg = startGame;
  startGame = function () {
    const r = _sg.apply(this, arguments);
    if (role === 'guest') { const t0 = performance.now(), iv = setInterval(() => {
      if (!running || performance.now() - t0 > 6000 || me.moving) return clearInterval(iv);
      const near = (x, y) => Object.values(others).some(o => o && o.map === me.map && Math.hypot((o.rx ?? o.x) - x, (o.ry ?? o.y) - y) < 1.2);
      if (!Object.keys(others).length) return; clearInterval(iv);
      if (!near(me.x, me.y)) return;
      for (let r2 = 1; r2 <= 4; r2++) for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [-1, 1], [1, 1], [0, -1], [-1, -1], [1, -1]]) {
        const x = me.x + dx * r2, y = me.y + dy * r2;
        if (!collides(x, y) && !near(x, y)) { me.x = x; me.y = y; camX = null; return; }
      }
    }, 150); }
    return r;
  };
});

// ---------------- paylaşılan çiftliğin misafirdeki kopyası ----------------
// Dünya yalnızca kurucunun tarayıcısında kayıtlıydı: kurucu uzun süre gelmezse ya da kaydı silinirse çiftlik kayboluyordu.
// Misafir artık son hâlini kendi cihazında saklar; menüde "Arkadaşının çiftliğini aç" ile kaldığı yerden kurucu olarak devam edebilir
// (kendi çiftliği önce yedeklenir, Ayarlar'dan geri yüklenebilir). Tarayıcıdan da kayıtların silinmemesi istenir.
const SAVE_SH = 'dc_shared_v2';
function sharedSave() {
  if (role !== 'guest' || !running || !W || !W.objs) return;
  try { const h = Object.values(others).find(o => o.id === 'host'); localStorage.setItem(SAVE_SH, JSON.stringify({ code: NET.code || W.code || '', host: (h && h.name) || '', day: W.day, at: Date.now(), w: W })); } catch (e) { }
}
setInterval(() => { try { sharedSave(); } catch (e) { } }, 30000);
addEventListener('pagehide', sharedSave);
addEventListener('visibilitychange', () => { if (document.hidden) sharedSave(); });
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (e) { }
function sharedBtn() {
  let b = $('sharedBtn'); let s = null;
  try { s = JSON.parse(localStorage.getItem(SAVE_SH)); } catch (e) { }
  const ok = s && s.w && validWorld(JSON.stringify(s.w));
  if (!ok) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 'sharedBtn'; b.style.cssText = 'display:block;width:100%;margin-top:8px;padding:9px 10px;border-radius:6px;background:#3a2414;color:#ffe6a8;border:2px dashed #c98a4a;font:inherit;font-weight:800;font-size:12px;cursor:pointer;text-shadow:none'; const row = $('codeIn') && $('codeIn').parentElement; if (!row) return; row.after(b); }
  const en = typeof EN === 'function' && EN(), hn = String(s.host || '').slice(0, 12);
  b.setAttribute('data-notl', '');
  b.textContent = en ? `🤝 Open the shared farm here (${hn ? hn + ' · ' : ''}day ${s.day})` : `🤝 Paylaşılan çiftliği burada aç (${hn ? hn + ' · ' : ''}${s.day}. gün)`;
  b.title = en ? 'Host away? Continue the shared farm from where you left off, as the host' : 'Kurucu yokken paylaşılan çiftliğe son kaldığın yerden kurucu olarak devam et';
  b.onclick = () => {
    if (!confirm(en ? `The last copy of the shared farm (day ${s.day}) will open on your device with you as the host.\nYour own farm is backed up; you can restore it in Settings. Continue?`
      : `Paylaşılan çiftliğin son kopyası (${s.day}. gün) senin cihazında açılacak ve kurucu sen olacaksın.\nKendi çiftliğin yedeklenir, Ayarlar'dan geri yükleyebilirsin. Devam edilsin mi?`)) return;
    const own = localStorage.getItem(SAVE_W); if (own) localStorage.setItem('dc_world_v2_own_backup', own);
    const w = s.w; w.code = randCode();
    try { localStorage.setItem(SAVE_W, JSON.stringify(w)); } catch (e) { return toast('⚠️ Kaydedilemedi: tarayıcı depolaması dolu olabilir'); }
    localStorage.removeItem(SAVE_SH); b.remove(); $('hostBtn').click();
  };
}
addEventListener('load', () => { sharedBtn(); setInterval(() => { if (!running) sharedBtn(); }, 4000); });
