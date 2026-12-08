'use strict';
/* =========================================================
   Ebelemece: çok oyunculu oyun modu (saklambaç altyapısını kullanır, hideseek.js'ten sonra yüklenir)
   - İfadeler → Arkadaşınla → 🏃 Ebelemece: aynı haritadaki oyunculara davet gider.
   - Katılanlardan biri rastgele ebe olur; ebe 5 sn bekler, sonra kovalar.
   - Ebe birine dokununca (yaklaşık bir kare) ebelik ona geçer; yeni ebe 3 sn donar (hemen geri ebeleyemez).
   - 3 dk sonunda en az süre ebe kalan kazanır. Ebenin adı kırmızı ve ⚡ işaretli görünür.
   - Ebelemeyi yalnızca o anki ebenin cihazı görür ve sıra numarasıyla herkese bildirir;
     herkes aynı olay listesinden süreleri hesapladığı için sonuç tablosu herkeste aynı çıkar.
   - Harita sınırı yok; ebeleme yalnızca aynı haritadaki oyuncular arasında olur.
   ========================================================= */
const TG_DUR = 180000, TG_HEAD = 5000, TG_FREEZE = 3000, TG_TOUCH = .8, TG_INV_WAIT = 16000;
let TG = null;
const tgName = id => (TG && TG.names && TG.names[id]) || (others[id] && others[id].name) || hsL('Arkadaşın', 'Your friend');
const tgActive = () => TG ? Object.keys(TG.names).filter(id => !TG.left[id]) : [];
function tgSendAll(m) { if (!TG || !TG.names) return; for (const id of Object.keys(TG.names)) if (id !== me.id) ixSend(id, { ...m, gid: TG.gid }); }

// ---------------- davet ----------------
function tgInvite() {
  if (TG || HS) return toast(hsL('🏃 Zaten bir oyundasın', '🏃 You are already in a game'));
  if (me.faint || me.sleep) return;
  const near = Object.values(others).filter(o => o.map === me.map && !o.sleep && !o.faint);
  if (!near.length) return toast(Object.keys(others).length ? hsL('🏃 Ebelemece için arkadaşların seninle aynı haritada olmalı', '🏃 Your friends must be on the same map for tag') : hsL('🏃 Ebelemece için arkadaşının oyuna katılması gerek', '🏃 A friend needs to join the game for tag'));
  TG = { gid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), org: me.id, phase: 'invite', invited: near.map(o => o.id), joined: [], answered: new Set(), until: hsNow() + TG_INV_WAIT, left: {} };
  for (const o of near) ixSend(o.id, { k: 'tgReq', gid: TG.gid });
  hsSfx('whoosh');
  toast(hsL(`🏃 Ebelemece daveti gönderildi (${near.length} kişi)`, `🏃 Tag invite sent (${near.length})`));
}
function tgBegin() {
  if (!TG || TG.phase !== 'invite') return;
  const ids = [me.id, ...TG.joined.filter(id => others[id])];
  if (ids.length < 2) { TG = null; hsHudOff(); return toast(hsL('🏃 Kimse katılmadı, ebelemece başlamadı', '🏃 Nobody joined, tag did not start')); }
  const names = {}; for (const id of ids) names[id] = id === me.id ? me.name : others[id].name;
  const p = { k: 'tgStart', gid: TG.gid, org: me.id, names, ebe: ids[Math.floor(Math.random() * ids.length)], dur: TG_DUR };
  TG.names = names; tgSendAll(p); tgSetup(p);
}
function tgSetup(p) {
  const now = hsNow();
  TG = { gid: p.gid, org: p.org, names: p.names, dur: Math.max(30000, Math.min(600000, +p.dur || TG_DUR)), ebe: p.ebe, chg: [[p.ebe, 0]], n: 0, left: {}, phase: 'play', start: now, freezeTo: now + TG_HEAD };
  if (p.ebe === me.id) { TG.fx = me.x; TG.fy = me.y; }
  hsSfx('whoosh'); vibrate(80);
  toast(p.ebe === me.id ? hsL('⚡ Ebesin! 5 sn sonra kovalamaya başla', '⚡ You are it! Start chasing in 5 s') : hsL(`🏃 Ebe ${tgName(p.ebe)}! Kaç!`, `🏃 ${tgName(p.ebe)} is it! Run!`));
  tgTick();
}
// ebeleme olayı: yalnızca o anki ebeden, sıradaki numarayla gelirse geçerli
function tgApply(from, to, n, t) {
  if (!TG || TG.phase !== 'play' || n !== TG.n + 1 || from !== TG.ebe || to === from || !TG.names[to] || TG.left[to]) return false;
  TG.n = n; TG.ebe = to; TG.chg.push([to, Math.max(0, Math.min(TG.dur, +t || 0))]); TG.freezeTo = hsNow() + TG_FREEZE;
  if (to === me.id) { TG.fx = me.x; TG.fy = me.y; hsSfx('hurt'); vibrate(150); toast(hsL(`⚡ ${tgName(from)} seni ebeledi! 3 sn sonra kovala`, `⚡ ${tgName(from)} tagged you! Chase in 3 s`)); }
  else if (from === me.id) { hsSfx('ui_good'); vibrate(60); toast(hsL(`⚡ ${tgName(to)} ebe oldu, kaç!`, `⚡ ${tgName(to)} is it, run!`)); }
  else toast(hsL(`⚡ ${tgName(to)} ebe oldu`, `⚡ ${tgName(to)} is it now`));
  return true;
}

// ---------------- oyun sırasında ----------------
function tgTick() {
  if (!TG) return; const now = hsNow();
  if (TG.phase === 'invite') {
    if (TG.invited.every(id => TG.answered.has(id)) || now >= TG.until) return tgBegin();
    return hsHud(hsL(`🏃 Davet bekleniyor · katılan ${TG.joined.length}/${TG.invited.length} · ${hsFmt(TG.until - now)}`, `🏃 Waiting for answers · joined ${TG.joined.length}/${TG.invited.length} · ${hsFmt(TG.until - now)}`));
  }
  for (const id of Object.keys(TG.names)) if (id !== me.id && !others[id] && !TG.left[id]) tgLeave(id);
  if (!TG) return;
  const el = now - TG.start;
  if (el >= TG.dur) return tgFinish();
  const iAm = TG.ebe === me.id, frozen = now < TG.freezeTo;
  if (iAm && !frozen) {
    for (const id of tgActive()) {
      if (id === me.id) continue; const o = others[id]; if (!o || o.map !== me.map || o.sleep) continue;
      if (Math.hypot((o.rx ?? o.x) - me.x, (o.ry ?? o.y) - me.y) < TG_TOUCH) { const n = TG.n + 1, t = Math.round(el); if (tgApply(me.id, id, n, t)) tgSendAll({ k: 'tgTag', n, to: id, t }); break; }
    }
  }
  let hint = '';
  if (!iAm) { const e = others[TG.ebe]; if (e && e.map === me.map) { const d = Math.hypot((e.rx ?? e.x) - me.x, (e.ry ?? e.y) - me.y); hint = d < 4 ? hsL(' · ⚠️ Ebe çok yakın!', ' · ⚠️ It is right behind you!') : d < 9 ? hsL(' · 👀 Ebe yakında', ' · 👀 It is close') : ''; } }
  const left = hsFmt(TG.dur - el);
  hsHud(iAm ? (frozen ? hsL(`⚡ Ebesin · ${Math.ceil((TG.freezeTo - now) / 1000)} sn sonra kovala · ⏱ ${left}`, `⚡ You are it · chase in ${Math.ceil((TG.freezeTo - now) / 1000)} s · ⏱ ${left}`) : hsL(`⚡ Ebesin! Birine dokun · ⏱ ${left}`, `⚡ You are it! Touch someone · ⏱ ${left}`))
    : hsL(`🏃 Kaç! Ebe: ${tgName(TG.ebe)} · ⏱ ${left}`, `🏃 Run! ${tgName(TG.ebe)} is it · ⏱ ${left}`), hint);
}
// bir oyuncu ayrıldı: ebe ayrılırsa oyun biter, kalan tek kişiyse de biter
function tgLeave(id) {
  if (!TG || TG.left[id]) return; TG.left[id] = Math.round(hsNow() - TG.start);
  if (TG.phase !== 'play') return;
  if (id === TG.ebe) return tgFinish(hsL(`${tgName(id)} ebeyken oyundan ayrıldı.`, `${tgName(id)} left while being it.`));
  if (tgActive().length < 2) return tgFinish(hsL('Oyunda tek kişi kaldı.', 'Only one player left.'));
  toast(hsL(`🏃 ${tgName(id)} ebelemeceden çıktı`, `🏃 ${tgName(id)} left tag`));
}
function tgFinish(note) {
  if (!TG) return; const G = TG; TG = null; hsHudOff();
  if (!G.names || G.phase !== 'play') return;
  const end = Math.min(G.dur, Math.round(hsNow() - G.start)), tot = {};
  for (const id of Object.keys(G.names)) tot[id] = 0;
  G.chg.forEach(([id, t], i) => { const t2 = i + 1 < G.chg.length ? G.chg[i + 1][1] : end; tot[id] = (tot[id] || 0) + Math.max(0, Math.min(end, t2) - t); });
  const ids = Object.keys(G.names), live = ids.filter(id => !G.left[id]).sort((a, b) => tot[a] - tot[b]);
  const win = live.length ? live.filter(id => tot[id] === tot[live[0]]) : [];
  const d = hsEl('hsRes', 'wood'); d.innerHTML = '';
  const h = document.createElement('h3'); h.textContent = hsL('🏁 Ebelemece bitti', '🏁 Tag over');
  const w = document.createElement('div'); w.className = 'w'; w.textContent = win.length ? hsL(`🏆 Kazanan: ${win.map(id => G.names[id]).join(', ')}`, `🏆 Winner: ${win.map(id => G.names[id]).join(', ')}`) : hsL('Kazanan yok', 'No winner'); d.append(h, w);
  for (const id of [...live, ...ids.filter(id => G.left[id])]) {
    const r = document.createElement('div'); r.className = 'r'; r.innerHTML = '<span><b></b></span><span></span>';
    r.querySelector('b').textContent = (id === G.ebe && !G.left[id] ? '⚡ ' : '') + G.names[id];
    r.children[1].textContent = G.left[id] ? hsL('oyundan ayrıldı', 'left the game') : hsL(`${hsFmt(tot[id])} ebe kaldı`, `it for ${hsFmt(tot[id])}`);
    d.appendChild(r);
  }
  const n = document.createElement('div'); n.className = 'note'; n.textContent = note || hsL('En az süre ebe kalan kazanır. ⚡ son ebe.', 'Least time as "it" wins. ⚡ was it at the end.'); d.appendChild(n);
  const ok = document.createElement('button'); ok.textContent = hsL('Tamam', 'OK'); ok.onclick = () => d.classList.add('hidden'); d.appendChild(ok);
  d.classList.remove('hidden'); clearTimeout(hsFinish.t); hsFinish.t = setTimeout(() => d.classList.add('hidden'), 25000);
  hsSfx(win.includes(me.id) ? 'ui_good' : 'ui_info');
}
function tgQuitMine() {
  if (!TG) return hsHudOff();
  if (TG.phase === 'invite') { TG = null; hsHudOff(); return toast(hsL('🏃 Ebelemece iptal edildi', '🏃 Tag cancelled')); }
  tgSendAll({ k: 'tgQuit' }); TG = null; hsHudOff(); toast(hsL('🏃 Ebelemeceden çıktın', '🏃 You left tag'));
}
setInterval(() => { try { tgTick(); } catch (e) { console.error('[Yeşiltepe] ebelemece:', e); TG = null; hsHudOff(); } }, 100);

// ---------------- ağ mesajları ----------------
const _onIxTG = onIx;
onIx = function (m) {
  if (!m || typeof m.k !== 'string' || m.k.slice(0, 2) !== 'tg') return _onIxTG(m);
  const from = m.from, who = String(m.fname || hsL('Arkadaşın', 'Your friend')).slice(0, 20);
  if (m.k === 'tgReq') {
    if (TG || HS || me.faint || me.sleep) return ixSend(from, { k: 'tgNo', gid: m.gid, busy: 1 });
    return ixAsk(hsL(`🏃 ${who} ebelemece oynamak istiyor! Katılıyor musun?`, `🏃 ${who} wants to play tag! Join?`), ok => ixSend(from, { k: ok && !TG && !HS ? 'tgJoin' : 'tgNo', gid: m.gid }));
  }
  if (!TG || m.gid !== TG.gid) { if (m.k === 'tgStart' && !TG && !HS && m.names && m.names[me.id] && typeof m.ebe === 'string' && m.names[m.ebe]) tgSetup(m); return; }
  switch (m.k) {
    case 'tgJoin': if (TG.phase === 'invite' && TG.invited.includes(from) && !TG.answered.has(from)) { TG.answered.add(from); TG.joined.push(from); toast(hsL(`🏃 ${who} katıldı`, `🏃 ${who} joined`)); } break;
    case 'tgNo': if (TG.phase === 'invite' && TG.invited.includes(from) && !TG.answered.has(from)) { TG.answered.add(from); toast(m.busy ? hsL(`🏃 ${who} şu an katılamıyor`, `🏃 ${who} can't join right now`) : hsL(`🙅 ${who} katılmadı`, `🙅 ${who} didn't join`)); } break;
    case 'tgTag': tgApply(from, m.to, m.n, m.t); break;
    case 'tgQuit': tgLeave(from); break;
  }
};

// ---------------- ifade menüsü, ebe işareti, ebenin donması ----------------
Object.assign(EMOTES, { tag: { e: '🏃', n: hsL('Ebelemece', 'Tag'), dur: 1500 } });
EMO_CAT.social.push('tag');
const _setEmoteTG = setEmote;
setEmote = function (k) { if (k !== 'tag') return _setEmoteTG(k); $('emoteMenu').classList.add('hidden'); tgInvite(); };
const _nameTagTG = nameTag;
nameTag = function (g, name, X, Y, col) {
  if (TG && TG.phase === 'play' && TG.names[TG.ebe] === name) return _nameTagTG(g, '⚡ ' + name, X, Y, '#ff6a5a');
  return _nameTagTG(g, name, X, Y, col);
};
addEventListener('load', () => {
  const _upd = update;
  update = function (dt) {
    _upd(dt);
    if (TG && TG.phase === 'play' && TG.ebe === me.id && TG.fx != null) { if (hsNow() < TG.freezeTo) { me.x = TG.fx; me.y = TG.fy; me.moving = false; } else TG.fx = TG.fy = null; }
  };
});
