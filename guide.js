'use strict';
/* =========================================================
   Yeni oyuncu rehberi: ilk gün karşılama mesajı, ilk 12 günün
   sabah ekranında "Günün ipucu", ve misafir için ortak
   çiftliğin yedeğini indirme.
   ========================================================= */
const DAY_TIPS = {
  2: ['🌱', 'Tohumu çapaladığın toprağa ek, her sabah sula. Ürünü satış kutusuna at; parası ertesi sabah kasana gelir.'],
  3: ['🏦', 'Banka taksiti vade sabahı kasandan kesilir. Taksit ekranını uyurken görürsün; parayı vade gününe kadar harcama!'],
  4: ['⚡', 'Enerjin bitince yavaşlarsın, gece 01:00\'de bayılırsın. Handa çay, tost ve çorba enerji verir.'],
  5: ['📋', 'Köy meydanındaki ilan panosunda köylülerin istekleri var. Teslim edince hem para hem dostluk kazanırsın.'],
  6: ['🎁', 'Köylülerle her gün konuş, sevdikleri hediyeleri ver. Kalpleri artınca sana özel sahneler açılır.'],
  7: ['🏪', 'Meydandaki tezgâhına ürün koyup fiyat etiketi yazabilirsin. Piyasa değerine yakın fiyat daha çok müşteri getirir.'],
  8: ['🐔', 'Ahmet Usta\'dan kümes yaptırıp tavuk al. Hayvanları her gün besle ve sev; yumurta ve süt düzenli gelir sağlar.'],
  9: ['⛏️', 'Madende cevher ve taş bulursun. Demirci aletlerini yükseltir; daha iyi alet daha az enerji harcar.'],
  10: ['🔍', 'Dede Osman\'ın ölümünde tuhaf bir şeyler var. Haritada 🔍 işaretli ipuçlarını topla, menüden hikâyeyi takip et.'],
  11: ['🎣', 'Nehirde ve gölde balık tut. Her mevsim farklı balıklar çıkar; nadir olanlar çok para eder.'],
  12: ['💾', 'Ayarlar\'dan kayıt yedeğini indir. Telefon değişirse ya da tarayıcı silinirse çiftliğin kaybolmaz.'],
};
function dayTip(day) {
  if (localStorage.getItem('dc_notips')) return '';
  const t = DAY_TIPS[day]; if (!t) return '';
  return `<div class="dayTip"><span>${t[0]}</span><div><b>Günün ipucu</b>${t[1]}</div></div>`;
}
// ilk gün karşılama (cihaz başına bir kez)
setInterval(() => {
  try {
    if (!W || !running || W.day > 2 || localStorage.getItem('dc_tip1')) return;
    localStorage.setItem('dc_tip1', '1');
    setTimeout(() => showChat('npc', '📖 Rehber', 'Hoş geldin! Çapayla toprağı kaz, tohum ek ve sula. Ürünü evin önündeki satış kutusuna at. İlk taksit için 6 günün var; parayı biriktir. Her sabah ekranda bir ipucu göreceksin.'), 4000);
  } catch (e) { }
}, 1500);

// misafir: ortak çiftliğin yedeği (kurucunun dünyası + kendi çantan/karakterin)
function exportSharedSave() {
  if (!W || role !== 'guest') return;
  try { clearTimeout(invSaveT); localStorage.setItem(SAVE_I, JSON.stringify({ inv, gear, bag: bagLv })); } catch (e) { }
  const data = {}; for (const k of backupKeys()) data[k] = localStorage.getItem(k);
  data[SAVE_W] = JSON.stringify(W);
  const pack = { app: BACKUP_APP, ver: 1, at: new Date().toISOString(), day: W.day, shared: true, data };
  const blob = new Blob([JSON.stringify(pack)], { type: 'application/json' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `yesiltepe-ortak-ciftlik-gun${W.day}.json`; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast(`💾 Ortak çiftliğin yedeği indirildi (${W.day}. gün). Kurucu kaydını kaybederse bu dosyayı yükleyip çiftliği sen açabilirsin.`);
}
const _backupRowG = backupRow;
backupRow = function (row) {
  _backupRowG(row);
  if (typeof role !== 'undefined' && role === 'guest' && W) {
    const b = document.createElement('button'); b.className = 'tg on'; b.textContent = '⬇️ İndir'; b.onclick = exportSharedSave;
    row('🤝 Ortak çiftlik yedeği', b, 'Arkadaşının çiftliğinin bir kopyasını indir. Yüklersen bu çiftliği sen kurarsın.');
  }
  const t = document.createElement('button'), off = !!localStorage.getItem('dc_notips');
  t.className = 'tg' + (off ? '' : ' on'); t.textContent = off ? 'Kapalı' : 'Açık';
  t.onclick = () => { if (off) localStorage.removeItem('dc_notips'); else localStorage.setItem('dc_notips', '1'); openSettings(); };
  row('💡 Günün ipucu', t, 'İlk günlerde sabah ekranında ipucu göster');
};
