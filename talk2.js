'use strict';
/* =========================================================
   Günlük konuşma: köylüyle günde bir kez gerçek sohbet edilir
   (arkadaşlık puanı da o zaman gelir). Aynı gün tekrar konuşunca
   kısa, duruma göre değişen "işim var / sonra konuşalım" cevapları.
   ========================================================= */
const TALK2_N = {}; // 'oyuncu|köylü|gün' -> bugün kaçıncı tekrar
const BUSY = {
  work: ['Şu an biraz işim var, sonra konuşalım olur mu?', 'Kusura bakma, elimdeki işi bitirmem lazım.', 'Bugün yeterince sohbet ettik, işlerim birikti!', 'Hmm? Şimdi biraz meşgulüm, yarın uğra.', 'Az önce konuştuk ya, işime dönmeliyim.'],
  home: ['Biraz dinlenmek istiyorum, yarın konuşalım mı?', 'Bugün çok yoruldum, yarın sohbet ederiz.', 'Evde biraz kendime vakit ayırıyorum, yarın görüşelim.', 'Az önce konuştuk, hadi sen de işine bak.'],
  night: ['Geç oldu, yarın konuşalım. İyi geceler!', 'Gözlerim kapanıyor, yarın sohbet ederiz.', 'Bu saatte mi? Yarın gel, evlat.'],
  close: ['Seninle konuşmak güzel ama şimdi işim var. Yarın yine gel! 😊', 'Hep sohbet edesim geliyor ama işlerim bekliyor. Yarın?', 'Yarın da gel, seni görmek iyi geliyor. Şimdi işime dönmeliyim.'],
  curt: ['...', 'Evet?', 'Yarın, yarın.', 'Bugün başka konuşacak bir şeyim yok.', '(Seni duymazdan geliyor.)', '(İşine dalmış, başını kaldırmıyor.)'],
};
function busyPick(pname, id, arr) {
  W.busyLast = W.busyLast || {}; const k = pname + '|' + id, last = W.busyLast[k] || [];
  const opts = arr.filter(l => !last.includes(l)), l = pick(opts.length ? opts : arr);
  W.busyLast[k] = [l, ...last].slice(0, 8); return l;
}
function busyLine(id, pname, h) {
  const s = W.npcs[id], d = NPCS[id], k = pname + '|' + id + '|' + W.day, n = (TALK2_N[k] = (TALK2_N[k] || 0) + 1);
  const st = typeof relSt === 'function' ? relSt(pname, id) : '';
  if (st === 'married' || st === 'engaged' || st === 'date') return busyPick(pname, id, ['Akşam evde görüşürüz, tamam mı? 💕', 'Az önce konuştuk ama seni görmek hep güzel. 💕', 'İşlerini bitir, sonra yine konuşuruz. 💕']);
  if (n >= 3) return busyPick(pname, id, BUSY.curt);
  if (W.time >= 1200 || W.time < 360) return busyPick(pname, id, BUSY.night);
  if (h >= 5) return busyPick(pname, id, BUSY.close);
  return busyPick(pname, id, s && d && s.map === d.sched[0][1] ? BUSY.home : BUSY.work);
}
addEventListener('load', () => {
  if (typeof npcAction !== 'function') return;
  const orig = npcAction;
  npcAction = function (pid, a, r) {
    let busy = null;
    if (a && a.k === 'talk' && W.npcs && W.npcs[a.npc] && NPCS[a.npc]) {
      const p = pid === 'host' ? me : others[pid], pname = (p && p.name) || 'Çiftçi', key = pname + '|' + a.npc;
      const special = npcAsleep(a.npc) || (a.npc === 'ahmet' && W.build);
      if (W.talked && W.talked[key] === W.day && !special) busy = busyLine(a.npc, pname, hearts(((W.friend[pname] || {})[a.npc]) || 0));
    }
    orig(pid, a, r);
    if (busy && r.dlg) r.dlg.text = (isBday(a.npc) ? '🎂 ' : '') + busy;
  };
});

/* ---------- tekrar önleyici ----------
   Her oyuncu için söylenen cümleler (selamlama ve ağız eki atılmış hâliyle)
   gün damgasıyla saklanır; 12 gün içinde aynı cümle bir daha seçilmez.
   Hepsi yakın zamanda söylendiyse en eski söyleneni seçilir. */
const SAID_DAYS = 12;
const saidKey = t => { let s = String(t || ''); if (typeof stripGreet === 'function') s = stripGreet(s); return s.replace(/^[🎂💕\s]+/u, '').slice(0, 48); };
function saidDay(pname, t) { const S = (W.said = W.said || {})[pname]; return S ? S[saidKey(t)] : undefined; }
function saidFresh(pname, t) { const d = saidDay(pname, t); return d === undefined || W.day - d >= SAID_DAYS; }
function markSaid(pname, t) {
  W.said = W.said || {}; const S = W.said[pname] || (W.said[pname] = {}); S[saidKey(t)] = W.day;
  const ks = Object.keys(S); if (ks.length > 600) for (const k of ks) if (W.day - S[k] > SAID_DAYS + 2) delete S[k];
}
// fn'i birkaç kez dene, taze olanı al; yoksa en eski söyleneni
function freshPick(pname, fn, tries, pass) {
  let best = null, bestD = Infinity;
  for (let i = 0; i < tries; i++) {
    const l = fn(); if (l == null) continue;
    if ((pass && pass(l)) || saidFresh(pname, l)) { markSaid(pname, l); return l; }
    const d = saidDay(pname, l); if (d < bestD) { bestD = d; best = l; }
  }
  if (best != null) markSaid(pname, best);
  return best;
}
addEventListener('load', () => {
  // günün sohbeti: sırlar (💬) ve anılar (📖) zaten bir kez anlatılır, onlar serbest
  if (typeof talkLine === 'function') {
    const inner = talkLine;
    talkLine = function (id, pname, h, again) { return freshPick(pname, () => inner(id, pname, h, again), 14, l => /^(💬|📖)/.test(l)); };
  }
  // sevgili / nişanlı / eş cümleleri: aynı cümleyi üst üste söylemesin
  if (typeof romanceTalk === 'function') {
    const innerR = romanceTalk;
    romanceTalk = function (id, pname, text) {
      for (let i = 0; i < 8; i++) { const l = innerR(id, pname, text); if (l === text || saidFresh(pname, l)) { if (l !== text) markSaid(pname, l); return l; } }
      return text;
    };
  }
});
