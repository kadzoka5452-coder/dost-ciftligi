'use strict';
/* =========================================================
   Saklambaç: çok oyunculu oyun modu
   - İfadeler → Arkadaşınla → 🙈 Saklambaç: aynı haritadaki oyunculara davet gider.
     Herkes cevap verince (ya da 16 sn sonra) katılanlarla oyun başlar.
   - Katılanlardan biri rastgele ebe olur. Ebe 30 sn gözlerini kapatır: ekranı kararır,
     yerinden kıpırdayamaz. Diğerleri bu sürede saklanır, sonra arama süresi başlar
     (1 saklanan: 3 dk, her ek saklanan +1 dk, en çok 5 dk).
   - Ebe bir saklanana bir kare kadar yaklaşınca onu bulur. Yakalamayı ebenin cihazı görür
     ve herkese bildirir; sonuçları da ebe gönderir, böylece herkeste aynı tablo çıkar.
   - Oyun boyunca saklananların adları görünmez (haritalar zaten yalnız kendi yerini gösterir).
     Arama başladıktan 60 sn sonra ebeye "sıcak / soğuk" ipucu verilir, oyun kilitlenmez.
   - Haritadan çıkan saklanan oyundan düşer; ebe haritadan çıkar ya da oyundan ayrılırsa oyun biter.
   Mesajlar arkadaş etkileşimi kanalından (ixSend) gider, ayrı bir sunucu gerekmez.
   ========================================================= */
const HS_COUNT = 30000, HS_HINT = 60000, HS_CATCH = 1, HS_INV_WAIT = 16000, HS_GRACE = 2500;
const hsL = (tr, en) => (typeof EN === 'function' && EN()) ? en : tr;
let HS = null;
const hsNow = () => performance.now();
const hsFmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const hsName = id => (HS && HS.names && HS.names[id]) || (others[id] && others[id].name) || hsL('Arkadaşın', 'Your friend');
const hsHiders = () => HS ? Object.keys(HS.names).filter(id => id !== HS.seeker) : [];
const hsLeft = () => hsHiders().filter(id => !HS.found[id]);
function hsSendAll(m) { if (!HS || !HS.names) return; for (const id of Object.keys(HS.names)) if (id !== me.id) ixSend(id, { ...m, gid: HS.gid }); }
function hsSfx(k) { try { sfx(k); } catch (e) { } }

// ---------------- görünüm: üst şerit, ebenin kapalı gözleri, sonuç tablosu ----------------
(function hsStyle() {
  const s = document.createElement('style');
  s.textContent = `
#hsHud { position: fixed; left: 50%; top: calc(env(safe-area-inset-top) + 58px); transform: translateX(-50%); z-index: 62; display: flex; align-items: center; gap: 8px; padding: 6px 8px 6px 12px; font-weight: 800; color: #fff3d1; text-shadow: 1px 1px 0 #5b2f12; font-size: 14px; white-space: nowrap; max-width: calc(100vw - 16px); }
#hsHud .hsTxt { overflow: hidden; text-overflow: ellipsis; }
#hsHud .hsHint { color: #ffd27a; }
#hsHud button { flex: none; padding: 4px 9px; font-weight: 800; color: #3b1d08; text-shadow: none; background: #fff3d1; border: 2px solid #a8642a; border-radius: 4px; font-size: 13px; }
#hsBlind { position: fixed; inset: 0; z-index: 61; background: rgba(10, 7, 4, .96); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; color: #fff3d1; text-align: center; pointer-events: none; }
#hsBlind .e { font-size: 64px; } #hsBlind .n { font-size: 72px; font-weight: 900; color: #ffd84a; text-shadow: 3px 3px 0 #5b2f12; } #hsBlind .t { font-size: 18px; font-weight: 800; } #hsBlind .s { font-size: 14px; opacity: .8; }
#hsRes { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 75; min-width: 260px; max-width: calc(100vw - 24px); padding: 14px 16px; color: #fff3d1; text-align: center; }
#hsRes h3 { margin: 0 0 6px; font-size: 18px; text-shadow: 1px 1px 0 #5b2f12; } #hsRes .w { font-weight: 800; color: #ffd84a; margin-bottom: 8px; }
#hsRes .r { display: flex; justify-content: space-between; gap: 12px; padding: 4px 6px; border-bottom: 1px solid rgba(255, 243, 209, .2); font-size: 14px; } #hsRes .r b { color: #fff; }
#hsRes .note { font-size: 12px; opacity: .8; margin-top: 6px; }
#hsRes button { margin-top: 10px; width: 100%; padding: 8px; font-weight: 800; color: #3b1d08; text-shadow: none; background: #fff3d1; border: 2px solid #a8642a; border-radius: 4px; font-size: 15px; }`;
  document.head.appendChild(s);
})();
function hsEl(id, cls) { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; if (cls) e.className = cls; e.setAttribute('data-notl', ''); document.body.appendChild(e); } return e; }
function hsHud(text, hint) {
  const d = hsEl('hsHud', 'wood');
  if (!d._txt) { d.innerHTML = '<span class="hsTxt"></span><span class="hsHint"></span><button>✖</button>'; d._txt = d.children[0]; d._hint = d.children[1]; d.children[2].onclick = hsQuitMine; d.children[2].title = hsL('Oyundan çık', 'Leave the game'); }
  if (d._txt.textContent !== text) d._txt.textContent = text;
  const h = hint || ''; if (d._hint.textContent !== h) d._hint.textContent = h;
  d.classList.remove('hidden');
}
function hsHudOff() { const d = document.getElementById('hsHud'); if (d) d.classList.add('hidden'); const b = document.getElementById('hsBlind'); if (b) b.classList.add('hidden'); }
function hsBlind(ms) {
  const b = hsEl('hsBlind');
  if (!b._n) { b.innerHTML = `<div class="e">🙈</div><div class="t">${hsL('Ebesin! Gözlerini kapattın', 'You are it! Eyes closed')}</div><div class="n"></div><div class="s">${hsL('Arkadaşların saklanıyor…', 'Your friends are hiding…')}</div>`; b._n = b.querySelector('.n'); }
  const n = String(Math.max(0, Math.ceil(ms / 1000))); if (b._n.textContent !== n) b._n.textContent = n;
  b.classList.remove('hidden');
}

// ---------------- davet ----------------
function hsInvite() {
  if (HS) return toast(hsL('🙈 Zaten bir saklambaç oyunundasın', '🙈 You are already in a hide & seek game'));
  if (me.faint || me.sleep) return;
  const near = Object.values(others).filter(o => o.map === me.map && !o.sleep && !o.faint);
  if (!near.length) return toast(Object.keys(others).length ? hsL('🙈 Saklambaç için arkadaşların seninle aynı haritada olmalı (en güzeli Orman!)', '🙈 Your friends must be on the same map for hide & seek (the Forest is best!)') : hsL('🙈 Saklambaç için arkadaşının oyuna katılması gerek', '🙈 A friend needs to join the game for hide & seek'));
  HS = { gid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), org: me.id, phase: 'invite', map: me.map, invited: near.map(o => o.id), joined: [], answered: new Set(), until: hsNow() + HS_INV_WAIT };
  for (const o of near) ixSend(o.id, { k: 'hsReq', gid: HS.gid, map: HS.map });
  me.emote = { k: 'hide', t: Date.now() }; hsSfx('whoosh');
  toast(hsL(`🙈 Saklambaç daveti gönderildi (${near.length} kişi)`, `🙈 Hide & seek invite sent (${near.length})`));
}
function hsInviteDone() { return HS && HS.phase === 'invite' && HS.answered.size >= HS.invited.length; }
// davet bitti: katılanlarla başla. Ebe rastgele; arama süresi saklanan sayısına göre uzar
function hsBegin() {
  if (!HS || HS.phase !== 'invite') return;
  const ids = [me.id, ...HS.joined.filter(id => others[id] && others[id].map === HS.map)];
  if (ids.length < 2) { HS = null; hsHudOff(); return toast(hsL('🙈 Kimse katılmadı, saklambaç başlamadı', '🙈 Nobody joined, hide & seek did not start')); }
  if (me.map !== HS.map) { HS = null; hsHudOff(); return toast(hsL('🙈 Haritadan ayrıldığın için saklambaç iptal oldu', '🙈 You left the map, hide & seek was cancelled')); }
  const names = {}; for (const id of ids) names[id] = id === me.id ? me.name : others[id].name;
  const p = { k: 'hsStart', gid: HS.gid, org: me.id, seeker: ids[Math.floor(Math.random() * ids.length)], names, map: HS.map, seekDur: Math.min(300000, 120000 + 60000 * (ids.length - 1)) };
  HS.names = names; hsSendAll(p); hsSetup(p);
}
function hsSetup(p) {
  HS = { gid: p.gid, org: p.org, seeker: p.seeker, names: p.names, map: p.map, seekDur: p.seekDur, found: {}, phase: 'count', countEnd: hsNow() + HS_COUNT };
  if (HS.seeker === me.id) { HS.fx = me.x; HS.fy = me.y; me.emote = null; toast(hsL('🙈 Ebe sensin! 30\'a kadar say…', '🙈 You are it! Count to 30…')); }
  else toast(hsL(`🙈 Ebe: ${hsName(HS.seeker)}. Saklan, 30 saniyen var!`, `🙈 ${hsName(HS.seeker)} is it. Hide, you have 30 seconds!`));
  hsSfx('whoosh'); vibrate(80); hsTick();
}

// ---------------- oyun sırasında ----------------
function hsMark(id, t, how) { if (!HS || !HS.names || HS.found[id] || id === HS.seeker || !HS.names[id]) return false; HS.found[id] = { t, how }; if (!hsLeft().length) HS.allAt = hsNow(); return true; }
function hsTick() {
  if (!HS) return; const now = hsNow();
  if (HS.phase === 'invite') {
    if (hsInviteDone() || now >= HS.until) return hsBegin();
    return hsHud(hsL(`🙈 Davet bekleniyor · katılan ${HS.joined.length}/${HS.invited.length} · ${hsFmt(HS.until - now)}`, `🙈 Waiting for answers · joined ${HS.joined.length}/${HS.invited.length} · ${hsFmt(HS.until - now)}`));
  }
  const seeker = HS.seeker === me.id;
  // oyundan düşenler: bağlantısı kopan oyuncu
  for (const id of Object.keys(HS.names)) if (id !== me.id && !others[id]) {
    if (id === HS.seeker) return hsFinish(hsL('Ebe oyundan ayrıldı.', 'The seeker left the game.'));
    hsMark(id, HS.seekStart ? now - HS.seekStart : 0, 'left');
  }
  // oyun alanı: saklanan haritadan çıkarsa düşer, ebe çıkarsa oyun biter
  if (me.map !== HS.map) {
    if (seeker) { hsSendAll({ k: 'hsQuit' }); return hsFinish(hsL('Ebe oyun alanından çıktı.', 'The seeker left the play area.')); }
    if (!HS.found[me.id]) { hsMark(me.id, HS.seekStart ? now - HS.seekStart : 0, 'out'); hsSendAll({ k: 'hsOut', id: me.id }); toast(hsL('🙈 Oyun alanından çıktın, oyundan düştün', '🙈 You left the play area and are out')); }
  }
  if (HS.phase === 'count') {
    if (now < HS.countEnd) {
      if (seeker) { hsBlind(HS.countEnd - now); hsHud(hsL(`🙈 Ebesin · sayıyorsun: ${hsFmt(HS.countEnd - now)}`, `🙈 You are it · counting: ${hsFmt(HS.countEnd - now)}`)); }
      else hsHud(hsL(`🙈 Ebe: ${hsName(HS.seeker)} sayıyor · saklan! ${hsFmt(HS.countEnd - now)}`, `🙈 ${hsName(HS.seeker)} is counting · hide! ${hsFmt(HS.countEnd - now)}`));
      return;
    }
    HS.phase = 'seek'; HS.seekStart = now; HS.seekEnd = now + HS.seekDur; delete HS.fx;
    const b = document.getElementById('hsBlind'); if (b) b.classList.add('hidden');
    hsSfx('ui_info'); vibrate(60);
    toast(seeker ? hsL('🔎 Ara! Bir kare yaklaşınca bulursun', '🔎 Seek! Get within one tile to find someone') : hsL(`👀 ${hsName(HS.seeker)} aramaya başladı!`, `👀 ${hsName(HS.seeker)} started seeking!`));
  }
  const left = hsLeft(), total = hsHiders().length;
  if (seeker) {
    for (const id of left) {
      const o = others[id]; if (!o || o.map !== HS.map) continue;
      if (Math.hypot((o.rx ?? o.x) - me.x, (o.ry ?? o.y) - me.y) < HS_CATCH && hsMark(id, now - HS.seekStart, 'found')) {
        hsSendAll({ k: 'hsFound', id, t: HS.found[id].t }); hsSfx('ui_good'); vibrate(90);
        toast(hsL(`🙈 ${hsName(id)} bulundu!`, `🙈 Found ${hsName(id)}!`));
      }
    }
    if (!hsLeft().length || now >= HS.seekEnd) { hsSendAll({ k: 'hsEnd', found: HS.found }); return hsFinish(); }
    let hint = '';
    if (now - HS.seekStart >= HS_HINT) {
      let d = Infinity; for (const id of hsLeft()) { const o = others[id]; if (o && o.map === HS.map) d = Math.min(d, Math.hypot((o.rx ?? o.x) - me.x, (o.ry ?? o.y) - me.y)); }
      if (d < Infinity) hint = d < 4 ? hsL(' · 🔥 Çok sıcak!', ' · 🔥 Very hot!') : d < 8 ? hsL(' · ♨️ Sıcak', ' · ♨️ Warm') : d < 14 ? hsL(' · 🌤️ Ilık', ' · 🌤️ Lukewarm') : hsL(' · ❄️ Soğuk', ' · ❄️ Cold');
    }
    return hsHud(hsL(`🔎 Ebesin · ⏱ ${hsFmt(HS.seekEnd - now)} · bulunan ${total - hsLeft().length}/${total}`, `🔎 You are it · ⏱ ${hsFmt(HS.seekEnd - now)} · found ${total - hsLeft().length}/${total}`), hint);
  }
  // saklanan: sonucu ebe gönderir; gelmezse kısa bir beklemeden sonra kendi bildiğiyle bitirir
  if (now >= HS.seekEnd + HS_GRACE || (HS.allAt && now - HS.allAt >= HS_GRACE)) return hsFinish();
  const mine = HS.found[me.id];
  hsHud(mine ? hsL(`👀 ${mine.how === 'found' ? 'Bulundun' : 'Oyundan düştün'} · ⏱ ${hsFmt(HS.seekEnd - now)} · saklanan ${left.length}`, `👀 ${mine.how === 'found' ? 'You were found' : 'You are out'} · ⏱ ${hsFmt(HS.seekEnd - now)} · hiding ${left.length}`)
    : hsL(`🤫 Saklanıyorsun · ⏱ ${hsFmt(HS.seekEnd - now)} · saklanan ${left.length}/${total}`, `🤫 Hiding · ⏱ ${hsFmt(HS.seekEnd - now)} · still hidden ${left.length}/${total}`));
}
function hsFinish(note) {
  if (!HS) return; const G = HS; HS = null; hsHudOff();
  if (!G.names) return;
  const hiders = Object.keys(G.names).filter(id => id !== G.seeker), F = G.found || {};
  const rows = hiders.map(id => ({ id, f: F[id] })).sort((a, b) => (a.f ? 1 : 0) - (b.f ? 1 : 0) || ((b.f && b.f.t) || 0) - ((a.f && a.f.t) || 0));
  const caught = hiders.filter(id => F[id] && F[id].how === 'found').length, hidden = hiders.filter(id => !F[id]);
  // kimse saklı kalmadıysa: hepsi bulunduysa ebe kazanır; bazıları oyundan/alandan çıktıysa ona göre yazılır
  const win = !hidden.length ? (caught === hiders.length ? hsL(`🔎 Ebe ${G.names[G.seeker]} herkesi buldu!`, `🔎 ${G.names[G.seeker]} found everyone!`)
      : caught ? hsL(`🔎 Ebe ${G.names[G.seeker]} kalanların hepsini buldu!`, `🔎 ${G.names[G.seeker]} found everyone who stayed!`)
      : hsL('🙈 Saklanan kalmadı, oyun bitti.', '🙈 No hiders left, game over.'))
    : hsL(`🤫 Saklananlar kazandı! (${hidden.map(id => G.names[id]).join(', ')})`, `🤫 The hiders win! (${hidden.map(id => G.names[id]).join(', ')})`);
  const d = hsEl('hsRes', 'wood'); d.innerHTML = '';
  const h = document.createElement('h3'); h.textContent = hsL('🏁 Saklambaç bitti', '🏁 Hide & seek over');
  const w = document.createElement('div'); w.className = 'w'; w.textContent = win; d.append(h, w);
  const sr = document.createElement('div'); sr.className = 'r'; sr.innerHTML = `<span>🔎 <b></b></span><span>${hsL(`ebe · ${caught}/${hiders.length} buldu`, `seeker · found ${caught}/${hiders.length}`)}</span>`; sr.querySelector('b').textContent = G.names[G.seeker]; d.appendChild(sr);
  for (const { id, f } of rows) {
    const r = document.createElement('div'); r.className = 'r';
    const st = !f ? hsL('🏆 bulunamadı', '🏆 never found') : f.how === 'found' ? hsL(`${hsFmt(f.t)}'de bulundu`, `found at ${hsFmt(f.t)}`) : f.how === 'out' ? hsL('alandan çıktı', 'left the area') : hsL('oyundan ayrıldı', 'left the game');
    r.innerHTML = '<span><b></b></span><span></span>'; r.querySelector('b').textContent = G.names[id]; r.children[1].textContent = st; d.appendChild(r);
  }
  if (note) { const n = document.createElement('div'); n.className = 'note'; n.textContent = note; d.appendChild(n); }
  const ok = document.createElement('button'); ok.textContent = hsL('Tamam', 'OK'); ok.onclick = () => d.classList.add('hidden'); d.appendChild(ok);
  d.classList.remove('hidden'); clearTimeout(hsFinish.t); hsFinish.t = setTimeout(() => d.classList.add('hidden'), 25000);
  hsSfx(hidden.length && G.seeker !== me.id && !F[me.id] ? 'ui_good' : 'ui_info');
}
function hsQuitMine() {
  if (!HS) return hsHudOff();
  if (HS.phase === 'invite') { HS = null; hsHudOff(); return toast(hsL('🙈 Saklambaç iptal edildi', '🙈 Hide & seek cancelled')); }
  hsSendAll({ k: 'hsQuit' });
  if (HS.seeker === me.id) return hsFinish(hsL('Ebe oyundan çıktı.', 'The seeker left the game.'));
  HS = null; hsHudOff(); toast(hsL('🙈 Saklambaçtan çıktın', '🙈 You left hide & seek'));
}
setInterval(() => { try { hsTick(); } catch (e) { console.error('[Yeşiltepe] saklambaç:', e); HS = null; hsHudOff(); } }, 100);

// ---------------- ağ mesajları (arkadaş etkileşimi kanalı) ----------------
const _onIxHS = onIx;
onIx = function (m) {
  if (!m || typeof m.k !== 'string' || m.k.slice(0, 2) !== 'hs') return _onIxHS(m);
  const from = m.from, who = String(m.fname || hsL('Arkadaşın', 'Your friend')).slice(0, 20);
  if (m.k === 'hsReq') {
    if (HS || me.faint || me.sleep) return ixSend(from, { k: 'hsNo', gid: m.gid, busy: 1 });
    return ixAsk(hsL(`🙈 ${who} saklambaç oynamak istiyor! Katılıyor musun?`, `🙈 ${who} wants to play hide & seek! Join?`), ok => ixSend(from, { k: ok && !HS ? 'hsJoin' : 'hsNo', gid: m.gid }));
  }
  if (!HS || m.gid !== HS.gid) { if (m.k === 'hsStart' && !HS && m.names && m.names[me.id] && typeof m.seeker === 'string' && m.names[m.seeker]) hsSetup(m); return; }
  switch (m.k) {
    case 'hsJoin': if (HS.phase === 'invite' && HS.invited.includes(from) && !HS.answered.has(from)) { HS.answered.add(from); HS.joined.push(from); toast(hsL(`🙈 ${who} katıldı`, `🙈 ${who} joined`)); } break;
    case 'hsNo': if (HS.phase === 'invite' && HS.invited.includes(from) && !HS.answered.has(from)) { HS.answered.add(from); toast(m.busy ? hsL(`🙈 ${who} şu an katılamıyor`, `🙈 ${who} can't join right now`) : hsL(`🙅 ${who} katılmadı`, `🙅 ${who} didn't join`)); } break;
    case 'hsFound':
      if (from !== HS.seeker) break;
      if (hsMark(m.id, +m.t || 0, 'found')) {
        if (m.id === me.id) { hsSfx('hurt'); vibrate(150); toast(hsL(`🙈 ${who} seni buldu!`, `🙈 ${who} found you!`)); }
        else toast(hsL(`🙈 ${hsName(m.id)} bulundu!`, `🙈 ${hsName(m.id)} was found!`));
      }
      break;
    case 'hsOut': if (m.id === from && hsMark(from, HS.seekStart ? hsNow() - HS.seekStart : 0, 'out')) toast(hsL(`🙈 ${who} oyun alanından çıktı`, `🙈 ${who} left the play area`)); break;
    case 'hsQuit':
      if (from === HS.seeker) hsFinish(hsL('Ebe oyundan çıktı.', 'The seeker left the game.'));
      else if (hsMark(from, HS.seekStart ? hsNow() - HS.seekStart : 0, 'left')) toast(hsL(`🙈 ${who} saklambaçtan çıktı`, `🙈 ${who} left hide & seek`));
      break;
    case 'hsEnd':
      if (from !== HS.seeker) break;
      if (m.found && typeof m.found === 'object') { HS.found = {}; for (const [id, f] of Object.entries(m.found)) if (HS.names[id] && f && typeof f === 'object') HS.found[id] = { t: +f.t || 0, how: ['found', 'out', 'left'].includes(f.how) ? f.how : 'found' }; }
      hsFinish(); break;
  }
};

// ---------------- ifade menüsü düğmesi ----------------
Object.assign(EMOTES, { hide: { e: '🙈', n: hsL('Saklambaç', 'Hide & seek'), dur: 1500 } });
EMO_CAT.social.push('hide');
const _setEmoteHS = setEmote;
setEmote = function (k) { if (k !== 'hide') return _setEmoteHS(k); $('emoteMenu').classList.add('hidden'); hsInvite(); };

// saklananların adı oyun boyunca görünmez (taç arkasındaki oyuncuyu ele vermesin); kendi adın görünür
const _nameTagHS = nameTag;
nameTag = function (g, name, X, Y, col) {
  if (HS && HS.names && HS.phase !== 'invite' && name !== me.name) for (const id of Object.keys(HS.names)) if (id !== HS.seeker && !HS.found[id] && HS.names[id] === name) return;
  return _nameTagHS(g, name, X, Y, col);
};
// ebe sayarken yerinden kıpırdayamaz (update game.js'te, sonradan yüklenir)
addEventListener('load', () => {
  const _upd = update;
  update = function (dt) {
    _upd(dt);
    if (HS && HS.phase === 'count' && HS.seeker === me.id && HS.fx != null) { me.x = HS.fx; me.y = HS.fy; me.moving = false; }
  };
});
