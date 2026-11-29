'use strict';
/* =========================================================
   Hedefler: ilk hafta "Çırak görevleri" zinciri, başarımlar
   ve istatistik ekranı (duraklatma menüsünde 🏆 sekmesi).
   İlerleme oyuncuya özel, tarayıcıda saklanır.
   ========================================================= */
const GOAL_KEY = () => 'dc_goals_' + (me.name || 'Çiftçi');
const GOALS = { d: null };
function goalsLoad() { if (GOALS.d && GOALS.d._n === me.name) return GOALS.d; let d = null; try { d = JSON.parse(localStorage.getItem(GOAL_KEY())); } catch (e) { } GOALS.d = Object.assign({ step: 0, ach: {}, c: {} }, d || {}); GOALS.d._n = me.name; return GOALS.d; }
function goalsSave() { try { localStorage.setItem(GOAL_KEY(), JSON.stringify(GOALS.d)); } catch (e) { } }
const gCount = k => (goalsLoad().c[k] || 0);
function gInc(k, n = 1) { const d = goalsLoad(); d.c[k] = (d.c[k] || 0) + n; goalsSave(); }
// ---------------- sayaçlar (oyuncunun kendi eylemleri) ----------------
if (typeof craftGo === 'function') { const _cg = craftGo; craftGo = function (rc) { _cg(rc); setTimeout(() => { if (!CR2.busy) gInc('craft', 1); }, 2000); }; }
// game.js en son yüklenir: onun fonksiyonlarını yükleme bitince sar
addEventListener('load', () => {
  const _eatG = eat; eat = function (id) { const b = invCount(id); const r = _eatG(id); if (invCount(id) < b) gInc('eat'); return r; };
  const _addInvG = addInv; addInv = function (give) { const r = _addInvG(give); try { for (const [id, n] of Object.entries(give || {})) { if (n <= 0) continue; if (id.startsWith('f_') && FISH_ALL().includes(id)) gInc('fish', n); if (typeof DISHES !== 'undefined' && DISHES[id]) gInc('cook', n); } } catch (e) { } return r; };
});
const FISH_ALL = () => (FISH.river || []).concat(FISH.lake || []).map(f => f[0]);
// ---------------- ilk hafta: çırak görevleri ----------------
const myTalked = () => Object.keys(W.talked || {}).filter(k => k.startsWith(me.name + '|')).length;
const farmAnimals = () => (W.animals || []).filter(a => ANIMALS[a.k] && ANIMALS[a.k].home !== 'pet').length;
const INTRO = [
  { t: 'Toprağı çapala', d: 'Çapayı seç ve çiftliğinde 3 kare toprağı kaz.', ok: () => Object.keys(W.soil || {}).length >= 3, rew: [['s_carrot', 5]] },
  { t: 'İlk tohumu ek', d: 'Çapaladığın toprağa bir tohum ek.', ok: () => Object.values(W.soil || {}).some(s => s.c), rew: [['fert', 3]] },
  { t: 'Ekinlerini sula', d: 'Sulama kovasıyla ekili toprağı sula.', ok: () => Object.values(W.soil || {}).some(s => s.c && s.w), rew: [['h_simit', 2]] },
  { t: 'Köylülerle tanış', d: '3 farklı köylüyle konuş.', ok: () => myTalked() >= 3, rew: [['kahve', 2]] },
  { t: 'İlk satışını yap', d: 'Bir ürünü evin önündeki satış kutusuna koy.', ok: () => ((W.stats && W.stats.ship) || 0) >= 1, money: 150 },
  { t: 'Handa karnını doyur', d: 'Handan ya da kendi mutfağından bir şey ye.', ok: () => gCount('eat') >= 1, rew: [['h_menemen', 1]] },
  { t: 'Bir şey üret', d: 'Çantadaki Üretim sekmesinden bir eşya yap.', ok: () => gCount('craft') >= 1, rew: [['wood', 20], ['stone', 10]] },
  { t: 'Madene in', d: 'Kasabanın kuzeyindeki madene gir ve ilk kata in.', ok: () => (W.deepest || 0) >= 1, rew: [['iksir', 2]] },
  { t: 'İlk hayvanını al', d: 'Kümes yaptır ve dükkândan bir hayvan al.', ok: () => farmAnimals() >= 1, money: 400 },
];
function introTick() {
  const d = goalsLoad(); if (d.step >= INTRO.length) return; const q = INTRO[d.step];
  if (!q.ok()) return;
  d.step++; goalsSave();
  const rw = [];
  if (q.rew) { addInv(Object.fromEntries(q.rew)); for (const [id, n] of q.rew) rw.push(`${n} ${IT[id] ? IT[id].n : id}`); buildHotbar(); saveInv(); }
  if (q.money) { act({ k: 'casino', d: TL(q.money) }); rw.push(fmtTL(TL(q.money))); }
  sfx('jingle_quest'); goalBanner('📌', 'Görev tamam: ' + q.t, rw.length ? 'Ödül: ' + rw.join(', ') : '');
  if (d.step >= INTRO.length) setTimeout(() => goalBanner('🎓', 'Çıraklık bitti!', 'Artık gerçek bir Yeşiltepe çiftçisisin.'), 3500);
}
// görev kartına çırak görevi satırı
const _updStoryG = updateStoryBox;
updateStoryBox = function () {
  _updStoryG(); const b = $('storyBox'); if (!b || b.classList.contains('hidden') || !W) return;
  const d = goalsLoad(); let el = b.querySelector('.introQ');
  if (d.step >= INTRO.length) { if (el) el.remove(); return; }
  const q = INTRO[d.step], html = `<b>📌 Çırak görevi ${d.step + 1}/${INTRO.length}</b><div>▫️ ${q.t}</div><small>${q.d}</small>`;
  if (!el) { el = document.createElement('div'); el.className = 'introQ'; b.appendChild(el); }
  if (el._h !== html) { el._h = html; el.innerHTML = html; }
};
// ---------------- başarımlar ----------------
const myFriends = (min) => { const fr = (W.friend && W.friend[me.name]) || {}; return Object.values(fr).filter(p => hearts(p) >= min).length; };
const ACH = [
  { id: 'day7', i: '🌱', n: 'İlk Hafta', d: '7 gün geçir.', v: () => W.day, goal: 7 },
  { id: 'day28', i: '🌸', n: 'Bir Mevsim', d: '28 gün geçir.', v: () => W.day, goal: 28 },
  { id: 'year1', i: '🎂', n: 'Bir Yıl', d: '112 gün geçir.', v: () => W.day, goal: 112 },
  { id: 'plant50', i: '🌾', n: 'Çiftçi', d: '50 tohum ek.', v: () => (W.stats && W.stats.plant) || 0, goal: 50 },
  { id: 'plant500', i: '🚜', n: 'Toprağın Efendisi', d: '500 tohum ek.', v: () => (W.stats && W.stats.plant) || 0, goal: 500 },
  { id: 'ship100', i: '📦', n: 'Tüccar', d: '100 ürün sat.', v: () => (W.stats && W.stats.ship) || 0, goal: 100 },
  { id: 'ship1000', i: '🏪', n: 'Pazarın Yıldızı', d: '1000 ürün sat.', v: () => (W.stats && W.stats.ship) || 0, goal: 1000 },
  { id: 'money10k', i: '💰', n: 'Cebi Dolu', d: 'Kasanda 10.000 ₺ biriktir.', v: () => W.money, goal: 10000 },
  { id: 'money100k', i: '🏦', n: 'Zengin Çiftçi', d: 'Kasanda 100.000 ₺ biriktir.', v: () => W.money, goal: 100000 },
  { id: 'fish10', i: '🎣', n: 'Olta Ustası', d: '10 balık tut.', v: () => gCount('fish'), goal: 10 },
  { id: 'fish100', i: '🐟', n: 'Gölün Efendisi', d: '100 balık tut.', v: () => gCount('fish'), goal: 100 },
  { id: 'mine10', i: '⛏️', n: 'Derinlere', d: 'Madenin 10. katına in.', v: () => W.deepest || 0, goal: 10 },
  { id: 'mine40', i: '💎', n: 'Dibe Vuran', d: 'Madenin dibine (40. kat) in.', v: () => W.deepest || 0, goal: 40 },
  { id: 'friend1', i: '🤝', n: 'Yeni Dost', d: 'Bir köylüyle 5 kalbe ulaş.', v: () => myFriends(5), goal: 1 },
  { id: 'friend5', i: '❤️', n: 'Sevilen Komşu', d: '5 köylüyle 5 kalbe ulaş.', v: () => myFriends(5), goal: 5 },
  { id: 'friend10h', i: '💞', n: 'Can Dostu', d: 'Bir köylüyle 10 kalbe ulaş.', v: () => myFriends(10), goal: 1 },
  { id: 'animal5', i: '🐔', n: 'Küçük Çiftlik', d: '5 çiftlik hayvanın olsun.', v: farmAnimals, goal: 5 },
  { id: 'animal15', i: '🐄', n: 'Büyük Ahır', d: '15 çiftlik hayvanın olsun.', v: farmAnimals, goal: 15 },
  { id: 'craft10', i: '🔨', n: 'Usta Eller', d: '10 kez üretim yap.', v: () => gCount('craft'), goal: 10 },
  { id: 'cook10', i: '🍳', n: 'Ev Aşçısı', d: '10 yemek pişir.', v: () => gCount('cook'), goal: 10 },
  { id: 'eat30', i: '🍽️', n: 'Boğaz Düşkünü', d: '30 kez yemek ye.', v: () => gCount('eat'), goal: 30 },
  { id: 'build', i: '🏡', n: 'Mimar', d: 'Bir bina yaptır (kümes, ahır ya da silo).', v: () => Object.keys(W.built || {}).length, goal: 1 },
  { id: 'story', i: '📖', n: 'Gerçeğin Peşinde', d: 'Hikâyenin 3. bölümüne ulaş.', v: () => ((W.story && W.story.ch) || 0) + 1, goal: 3 },
  { id: 'intro', i: '🎓', n: 'Çıraklık Bitti', d: 'Bütün çırak görevlerini tamamla.', v: () => goalsLoad().step, goal: INTRO.length },
  { id: 'situp', i: '🔥', n: 'Demir Karın', d: 'Tek seferde 20 mekik çek.', v: () => +(localStorage.getItem('dc_situpBest') || 0), goal: 20 },
];
function achTick() {
  const d = goalsLoad(); let any = 0;
  for (const a of ACH) { if (d.ach[a.id]) continue; let v = 0; try { v = a.v() || 0; } catch (e) { } if (v >= a.goal) { d.ach[a.id] = W.day; any++; setTimeout(() => { sfx('jingle_ach'); goalBanner('🏆', 'Başarım: ' + a.n, a.d); }, any * 2600); } }
  if (any) goalsSave();
}
setInterval(() => { try { if (typeof running !== 'undefined' && running && W && me.name) { introTick(); achTick(); } } catch (e) { } }, 2000);
// ---------------- başarım / görev bandı ----------------
const GB = { q: [], busy: false };
function goalBanner(icon, title, sub) { GB.q.push([icon, title, sub]); if (!GB.busy) gbNext(); }
function gbNext() {
  const it = GB.q.shift(); if (!it) { GB.busy = false; return; } GB.busy = true;
  let b = $('goalBanner'); if (!b) { b = document.createElement('div'); b.id = 'goalBanner'; document.body.appendChild(b); }
  b.innerHTML = `<span class="gbIc">${it[0]}</span><div><b>${it[1]}</b>${it[2] ? `<small>${it[2]}</small>` : ''}</div>`;
  b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  setTimeout(() => { b.classList.remove('show'); setTimeout(gbNext, 450); }, 3200);
}
// ---------------- duraklatma menüsünde 🏆 sekmesi ----------------
function achHTML() {
  const d = goalsLoad(), done = ACH.filter(a => d.ach[a.id]).length;
  const st = [['📅', 'Gün', W.day], ['💰', 'Kasa', fmtTL(W.money)], ['🌱', 'Ekilen tohum', (W.stats && W.stats.plant) || 0], ['📦', 'Satılan ürün', (W.stats && W.stats.ship) || 0], ['🐟', 'Tutulan balık', gCount('fish')], ['⛏️', 'En derin kat', W.deepest || 0], ['❤️', '5+ kalp dost', myFriends(5)], ['🍳', 'Pişirilen yemek', gCount('cook')]];
  let h = `<div class="achSum"><div class="achRing" style="--p:${Math.round(done / ACH.length * 100)}%"><b>${done}</b><small>/${ACH.length}</small></div><div><b>Başarımlar</b><small>${done === ACH.length ? 'Hepsini topladın! 🏆' : `${ACH.length - done} başarım kaldı`}</small></div></div>`;
  h += `<div class="achStats">${st.map(([i, n, v]) => `<div><span>${i}</span><small>${n}</small><b>${v}</b></div>`).join('')}</div><div class="achGrid">`;
  for (const a of ACH) { const ok = !!d.ach[a.id]; let v = 0; try { v = Math.min(a.goal, a.v() || 0); } catch (e) { } h += `<div class="achCard ${ok ? 'ok' : ''}"><span class="achIc">${ok ? a.i : '🔒'}</span><div><b>${a.n}</b><small>${a.d}</small>${ok ? `<em>✅ ${d.ach[a.id]}. günde kazanıldı</em>` : `<div class="achBar"><i style="width:${Math.round(v / a.goal * 100)}%"></i></div><em>${v} / ${a.goal}</em>`}</div></div>`; }
  return h + '</div>';
}
const _pauseFillG = typeof pauseFill === 'function' ? pauseFill : null;
if (_pauseFillG) {
  pauseFill = function () {
    const tabs = document.querySelector('#pause .pzTabs');
    if (tabs && !tabs.querySelector('[data-pt="ach"]')) { const b = document.createElement('button'); b.dataset.pt = 'ach'; b.textContent = '🏆 Başarımlar'; b.onclick = () => { pzTab = 'ach'; pauseFill(); }; tabs.appendChild(b); }
    _pauseFillG();
    if (pzTab === 'ach') { $('pzContent').innerHTML = achHTML(); document.querySelectorAll('#pause [data-pt]').forEach(b => b.classList.toggle('on', b.dataset.pt === 'ach')); }
  };
}
