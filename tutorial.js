'use strict';
/* =========================================================
   Kontroller eğitimi (isteğe bağlı)
   - Yeni bir oyuncu ilk kez oyuna girince sorulur: "Eğitimi başlat" / "Atla"
   - Adımlar cihaza göre (PC tuşları / dokunmatik) anlatılır ve oyuncu
     gerçekten yapınca kendiliğinden geçer. Her an "Eğitimi geç" denebilir.
   - Ayarlar → Oynanış → "Kontroller eğitimi" ile tekrar oynanır.
   ========================================================= */
const TUT_KEY = 'dc_tut_v1';
const K_ = s => `<kbd>${s}</kbd>`;
let TUT = null, tutActs = 0;
const tutPC = () => typeof IS_PC !== 'undefined' && IS_PC;
const tutOpen = id => { const e = $(id); return !!(e && !e.classList.contains('hidden')); };
const TUT_STEPS = [
  { i: '🚶', t: 'Yürü', pc: () => `${K_('W')}${K_('A')}${K_('S')}${K_('D')} ya da yön tuşlarıyla yürü. Bir yere tıklarsan karakter oraya kendisi gider.`,
    mob: () => 'Gitmek istediğin yere dokun: karakter oraya kendisi yürür. Parmağını basılı tutarsan karakter parmağını takip eder. Yanındaki bir şeye dokunursan onu kullanır.',
    start: s => { s.x = me.x; s.y = me.y; s.d = 0; }, check: s => { s.d += Math.hypot(me.x - s.x, me.y - s.y); s.x = me.x; s.y = me.y; return s.d > 3; } },
  { i: '🏃', t: 'Koş', pc: () => `Yürürken ${K_('Shift')} tuşunu basılı tut: daha hızlı koşarsın.`,
    mob: () => 'Bir yere hızlıca iki kez dokun: karakter oraya koşarak gider. İkinci dokunuşta parmağını basılı tutarsan koşarak takip eder.',
    start: s => { s.r = 0; }, check: s => { if (me.moving && runMul() > 1) s.r++; return s.r > 12; } },
  { i: '🧰', t: 'Eşya seç', pc: () => `Alttaki çubuktan eşya seç: ${K_('1')}–${K_('8')}, fare tekerleği ya da ${K_('Z')} / ${K_('X')}.`,
    mob: () => 'Alttaki çubukta bir kutuya dokunarak eşya seç.', glow: 'hotbar',
    start: s => { s.i = selIdx; }, check: s => selIdx !== s.i },
  { i: '✋', t: 'Kullan ve etkileşim', pc: () => `Önündeki kareyi kullanmak için ${K_(typeof KEY_ACT === 'function' ? KEY_ACT() : 'E')} ya da ${K_('Boşluk')}; fareyle yanındaki kareye tıklayabilirsin. Konuşulacak bir şey olunca hedefin üstünde ipucu çıkar.`,
    mob: () => 'Sağ alttaki büyük tuş önündeki şeyi kullanır; üstünde ne yapacağı yazar. Alet kullanırken basılı tutarsan devam eder. Yanındaki kareye dokunmak da olur.', glow: 'actBtn',
    start: s => { s.a = tutActs; }, check: s => tutActs > s.a },
  { i: '🎒', t: 'Çantayı aç', pc: () => `${K_('I')} ya da ${K_('Tab')} ile çantayı aç. Üretim, karakter ve ilişkiler de orada.`,
    mob: () => 'Çubuğun sonundaki 🎒 kutusuna dokunarak çantayı aç. Üretim, karakter ve ilişkiler de orada.', glowSel: '#hotbar .slot.bag',
    check: () => tutOpen('invModal') },
  { i: '🗺️', t: 'Haritaya bak', pc: () => `${K_('M')} ile dünya haritasını aç.`, mob: () => 'Sol üstteki 🗺️ tuşuyla dünya haritasını aç.', glow: 'mapBtn',
    check: () => tutOpen('worldMap') },
  { i: '☰', t: 'Menü ve görevler', pc: () => `${K_('Esc')} menüyü açar: görevler, hikâye, takvim ve ayarlar burada. ${K_('G')} ifadeler, ${K_('T')} sohbet.`,
    mob: () => 'Sol üstteki ☰ tuşu menüyü açar: görevler, hikâye, takvim ve ayarlar burada. 😊 ifadeler, 💬 sohbet.', glow: 'menuBtn',
    check: () => tutOpen('pause') },
];
const TUT_EN = [
  { pc: () => `Walk with ${K_('W')}${K_('A')}${K_('S')}${K_('D')} or the arrow keys. Click somewhere and your character walks there.`, mob: () => 'Tap where you want to go: your character walks there. Hold your finger down and your character follows it. Tap something next to you to use it.' },
  { pc: () => `Hold ${K_('Shift')} while walking to run faster.`, mob: () => 'Double-tap a spot: your character runs there. Keep holding on the second tap to run after your finger.' },
  { pc: () => `Pick an item from the bottom bar: ${K_('1')}–${K_('8')}, the mouse wheel or ${K_('Z')} / ${K_('X')}.`, mob: () => 'Tap a slot in the bottom bar to pick an item.' },
  { pc: () => `Press ${K_(typeof KEY_ACT === 'function' ? KEY_ACT() : 'E')} or ${K_('Space')} to use the tile in front of you, or click a tile next to you. When there is something to do, a hint appears above the target.`, mob: () => 'The big button at the bottom right uses what is in front of you; its action is written under it. Hold it to keep using a tool. Tapping a tile next to you works too.' },
  { pc: () => `Open your bag with ${K_('I')} or ${K_('Tab')}. Crafting, character and relationships are there too.`, mob: () => 'Tap the 🎒 slot at the end of the bar to open your bag. Crafting, character and relationships are there too.' },
  { pc: () => `Open the world map with ${K_('M')}.`, mob: () => 'Open the world map with the 🗺️ button at the top left.' },
  { pc: () => `${K_('Esc')} opens the menu: quests, story, calendar and settings. ${K_('G')} emotes, ${K_('T')} chat.`, mob: () => 'The ☰ button at the top left opens the menu: quests, story, calendar and settings. 😊 emotes, 💬 chat.' },
];
function tutT(s) { return typeof tl === 'function' ? tl(s) : s; }
function tutAsk() {
  if ($('tutAsk') || TUT) return;
  const d = document.createElement('div'); d.id = 'tutAsk';
  d.innerHTML = `<b>🎮 ${tutT('Kontroller eğitimi')}</b><p>${tutT('Bir dakikalık kısa bir turla yürümeyi, eşya kullanmayı ve menüleri öğren. İstersen atlayabilirsin.')}</p><div class="tutBtns"><button class="go" id="tutGo">▶ ${tutT('Eğitimi başlat')}</button><button id="tutNo">${tutT('Atla')}</button></div>`;
  document.body.appendChild(d);
  $('tutGo').onclick = () => { d.remove(); tutStart(); };
  $('tutNo').onclick = () => { d.remove(); localStorage.setItem(TUT_KEY, 'skip'); toast(tutT('Eğitimi istediğin zaman Ayarlar → Oynanış bölümünden açabilirsin.')); };
}
function tutStart() {
  document.querySelectorAll('.modal:not(.hidden):not(#dayScreen)').forEach(m => m.classList.add('hidden'));
  TUT = { i: 0, s: {}, ok: 0 }; tutShow();
}
function tutGlow(step) {
  document.querySelectorAll('.tutGlow').forEach(e => e.classList.remove('tutGlow'));
  if (!step) return;
  const el = step.glowSel ? document.querySelector(step.glowSel) : step.glow ? $(step.glow) : null;
  if (el && !(step.glow === 'actBtn' && tutPC())) el.classList.add('tutGlow');
}
function tutShow() {
  const st = TUT_STEPS[TUT.i]; let c = $('tutCard');
  if (!c) { c = document.createElement('div'); c.id = 'tutCard'; document.body.appendChild(c); }
  c.classList.remove('ok');
  TUT.s = {}; st.start && st.start(TUT.s); TUT.ok = 0;
  c.innerHTML = `<div class="tIco">${st.i}</div><div class="tHead"><b>${tutT(st.t)}</b><span class="tStep">${TUT.i + 1}/${TUT_STEPS.length}</span></div>
    <div class="tTxt" data-notl>${typeof EN === 'function' && EN() && TUT_EN[TUT.i] ? (tutPC() ? TUT_EN[TUT.i].pc : TUT_EN[TUT.i].mob)() : (tutPC() ? st.pc : st.mob)()}</div>
    <div class="tFoot"><div class="tDots">${TUT_STEPS.map((_, j) => `<i class="${j < TUT.i ? 'done' : j === TUT.i ? 'cur' : ''}"></i>`).join('')}</div><button class="tSkip" id="tutSkip">${tutT('Eğitimi geç')} ⏭</button></div>`;
  $('tutSkip').onclick = tutEnd;
  tutGlow(st);
}
function tutEnd(done) {
  tutGlow(null); const c = $('tutCard'); if (c) c.remove();
  localStorage.setItem(TUT_KEY, done === true ? 'done' : 'skip'); TUT = null;
  if (done === true) { sfx('coin'); toast('🎓 ' + tutT('Eğitim tamam! Görevlerini sol üstteki kartta takip edebilirsin.')); }
}
setInterval(() => { try { tutTick(); } catch (e) { } }, 150);
function tutTick() {
  if (!running) return;
  const busy = (typeof storyPlaying !== 'undefined' && storyPlaying) || fade.dir || $('dayScreen') && !$('dayScreen').classList.contains('hidden');
  if (!TUT) {
    if (!localStorage.getItem(TUT_KEY) && !busy && !anyModalOpen() && !dlg) { tutAsk.n = (tutAsk.n || 0) + 1; if (tutAsk.n > 20) tutAsk(); }
    return;
  }
  if (TUT.ok) return;
  const st = TUT_STEPS[TUT.i];
  if (st.check(TUT.s)) {
    TUT.ok = 1; sfx('pickup', .6); const c = $('tutCard'); if (c) { c.classList.add('ok'); c.querySelector('.tIco').textContent = '✅'; }
    setTimeout(() => {
      // bu adımda açılan pencereyi kapat ki sonraki adım görünsün
      for (const id of ['invModal', 'worldMap', 'pause']) if (tutOpen(id)) { if (id === 'pause') togglePause(); else if (id === 'invModal') toggleInv(); else $(id).classList.add('hidden'); }
      if (!TUT) return; TUT.i++; if (TUT.i >= TUT_STEPS.length) tutEnd(true); else tutShow();
    }, 900);
  }
}
addEventListener('load', () => {
  const _da = doAction; doAction = function () { tutActs++; return _da.apply(this, arguments); };
  // Ayarlar → Oynanış: eğitimi tekrar oyna
  const _br = backupRow; backupRow = function (row) {
    _br(row); const b = document.createElement('div'); b.className = 'seg'; const x = document.createElement('button'); x.textContent = '▶ ' + tutT('Başlat');
    x.onclick = () => { const s = $('settings'); if (s) s.classList.add('hidden'); if (running) tutStart(); else { localStorage.removeItem(TUT_KEY); toast(tutT('Eğitim oyuna girince başlayacak.')); } };
    b.appendChild(x); row('🎓 ' + tutT('Kontroller eğitimi'), b, tutT('Yürüme, eşya kullanma ve menüleri adım adım gösterir'));
  };
  if (typeof SET_TABS !== 'undefined') SET_TABS[2][2].push('Kontroller eğitimi', 'Controls tutorial');
});
