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
function busyLine(id, pname, h) {
  const s = W.npcs[id], d = NPCS[id], k = pname + '|' + id + '|' + W.day, n = (TALK2_N[k] = (TALK2_N[k] || 0) + 1);
  const st = typeof relSt === 'function' ? relSt(pname, id) : '';
  if (st === 'married' || st === 'engaged' || st === 'date') return pick(['Akşam evde görüşürüz, tamam mı? 💕', 'Az önce konuştuk ama seni görmek hep güzel. 💕', 'İşlerini bitir, sonra yine konuşuruz. 💕']);
  if (n >= 3) return pick(BUSY.curt);
  if (W.time >= 1200 || W.time < 360) return pick(BUSY.night);
  if (h >= 5) return pick(BUSY.close);
  return pick(s && d && s.map === d.sched[0][1] ? BUSY.home : BUSY.work);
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
