'use strict';
/* =========================================================
   YENİ HİKAYE: Yeşiltepe'nin Sırrı
   Dede Osman şüpheli bir şekilde ölür, çiftlik torununa kalır.
   Ölümünü araştırdıkça köyde gizli bir tarikatın (Kara Halka)
   ayinlerini ve bu ayinler yüzünden köye musallat olan cinleri
   keşfederiz. Her ay paranormal olaylar sıklaşır.
   ========================================================= */
const CULT_LOOK = { hair: '#141418', hs: 'short', shirt: '#2a2030', pants: '#1a1420', skin: '#d8b090' };
// ---------------- bölümler ----------------
STORY.length = 0;
STORY.push(
  { t: 'Şüpheli Ölüm', steps: [{ d: 'Muhtar Hasan ile dedenin ölümünü konuş', k: 'talk', npc: 'hasan' }, { d: 'Doktor Selin\'e ölüm raporunu sor (Kaya Evi)', k: 'talk', npc: 'selin' }, { d: '5 tohum ek, çiftliği ayakta tut', k: 'plant', n: 5 }, { d: 'İlk ürününü 📦 kutudan sat', k: 'ship', n: 1 }], end: 'c1', rew: [500, ['s_straw', 10]] },
  { t: 'Geceleri Fısıltılar', steps: [{ d: 'Köyde 6 kişiyle tanış, dedeni sor', k: 'met', n: 6 }, { d: 'Geceleri beliren 2 tuhaf iz bul ve incele 🔍', k: 'clue', n: 2 }], end: 'c2', rew: [1000, ['c_jar', 1]] },
  { t: 'Dedenin Günlüğü', steps: [{ d: 'Dedenin eski dostu Savaşçı Bahattin ile konuş', k: 'talk', npc: 'bahattin' }, { d: 'Madenin 10. katına in, günlük sayfasını bul', k: 'depth', n: 10 }], end: 'c3', rew: [800, ['iksir', 3]] },
  { t: 'Eski Kuyu', steps: [{ d: 'Ormandaki eski kuyuyu araştır 🪣', k: 'poi', id: 'well' }, { d: '4 iz topla 🔍', k: 'clue', n: 4 }, { d: 'Köy Defteri\'nden 1 paket tamamla (köylülerin güveni)', k: 'bundles', n: 1 }], end: 'c4', rew: [2000, ['c_keg', 1]] },
  { t: 'Kara Halka', steps: [{ d: 'Yaşlı Orman\'daki taş heykeli incele 🗿', k: 'poi', id: 'statue' }, { d: 'Kuyudan çıkan anahtarla gizli sandığı aç 🔒', k: 'poi', id: 'box' }, { d: 'Madenin 20. katına in', k: 'depth', n: 20 }], end: 'c5', rew: [3000, ['r_regen', 1]] },
  { t: 'Mühürler', steps: [{ d: '8 iz topla, ayinlerin yerini çöz 🔍', k: 'clue', n: 8 }, { d: 'Köy Defteri\'nde 2 odayı tamamla', k: 'rooms', n: 2 }, { d: 'Madenin 30. katına in', k: 'depth', n: 30 }], end: 'c6', rew: [5000, null] },
  { t: 'Ayin Gecesi', steps: [{ d: 'Madenin en dibine, 40. kata in ve mührü koru', k: 'depth', n: 40 }], end: 'fin', rew: [15000, ['pinar', 3]] },
);
PAGES.length = 0;
PAGES.push(
  { at: 'c3', t: 'Köyde bir şeyler değişiyor. Geceleri ormanda ateşler yanıyor, ilahiler duyuluyor. Kendilerine "Kara Halka" diyorlar. Babam bana onlardan bahsetmişti; 50 yıl önce susturulduklarını sanıyordum.' },
  { at: 'c4', t: 'Ayinleriyle yerin altındaki eski mührü zayıflatıyorlar. Mühür çatladıkça cinler köye sızıyor. Hayvanlar huzursuz, kuyunun suyu karardı. Anahtarı kuyuya sakladım; sandıkta her şeyi yazdım.' },
  { at: 'c5', t: 'Halkanın başındaki adamı tanıdım. Bana "karışma ihtiyar" dedi. Torunum, bunu okuyorsan bana bir şey oldu demektir. Mühür madenin en dibinde. Dolunay gelmeden onu korumalısın.' },
);
for (const k of Object.keys(SCENES)) delete SCENES[k];
Object.assign(SCENES, {
  intro: [
    { bg: 'city', lines: [N('', 'Büyük şehir. Gece yarısı. Ofiste yine son kalan sensin.'), N('', 'Telefonun titredi. Ekranda tanımadığın bir numara: Yeşiltepe Muhtarlığı.')] },
    { bg: 'phone', lines: [N('📞 Muhtar Hasan', 'Kusura bakma evlat, bu saatte... Deden Osman dün gece vefat etti.'), N('📞 Muhtar Hasan', 'Ormanın kenarında, eski kuyunun başında bulduk. Doktor "kalp" diyor ama...'), N('📞 Muhtar Hasan', 'Yüzündeki ifadeyi görmeliydin. Korkudan donmuş gibiydi. Neyse... Çiftlik vasiyetle sana kaldı.')] },
    { bg: 'letter', lines: [N('✉️ Dede Osman', 'Torunum, bu mektup eline ulaştıysa sözümü tutamamışım demektir.'), N('✉️ Dede Osman', 'Çiftliği sana bırakıyorum. Ama dikkatli ol: Yeşiltepe göründüğü kadar sakin değil.'), N('✉️ Dede Osman', 'Geceleri dışarıda kalma. Kuyuya yalnız yaklaşma. Ve kimseye tam güvenme. — Deden Osman')] },
    { bg: 'grave', lines: [N('', 'Cenaze sessiz geçti. Köylüler fısıldaşıyor, kimse gözünün içine bakmıyordu.'), N('', 'Mezar taşının dibinde biri halka şeklinde siyah mumlar bırakmıştı.')] },
    { bg: 'farm', who: 'hasan', lines: [N('Muhtar Hasan', 'Hoş geldin evlat. Keşke böyle tanışmasaydık. Çiftlik yıllardır bakımsız ama toprak bereketlidir.'), N('Muhtar Hasan', 'Deden son aylarda tuhaflaşmıştı. Geceleri ormana gider, bir şeyler yazar dururdu.'), N('Muhtar Hasan', 'Muhtarlıkta konuşalım. Ve... Doktor Selin\'e de uğra. Raporu o yazdı.'), N('📖', 'Hikaye başladı! Sol üstteki görev kartını takip et. Geceleri gözünü dört aç...')] },
  ],
  c1: [{ bg: 'room', who: 'selin', lines: [N('Doktor Selin', 'Raporu ben yazdım, evet. Resmi olarak kalp durması...'), N('Doktor Selin', 'Ama bileklerinde halka şeklinde kara izler vardı. Yanık gibi, ama yanık değil. Hiç böyle bir şey görmedim.'), N('Doktor Selin', 'Muhtar kimseye söylememi istedi. Köy zaten tedirgin. Lütfen dikkatli ol.'), N('', 'O gece pencerenin önünden bir gölge geçti. Dışarı baktığında kimse yoktu.')] }],
  c2: [{ bg: 'well', lines: [N('', 'İncelediğin izler hep aynı şekli gösteriyordu: iç içe geçmiş kara halkalar.'), N('', 'Toprağa kazınmış, mumlarla çevrelenmiş, tuzla bozulmaya çalışılmış...'), N('Rıza Dayı', 'Ben gölde gece balığa çıkarım evlat. Son aylarda ormandan ilahi sesleri geliyor. Osman da duymuştu.'), N('Rıza Dayı', 'Bir gece bana "Kara Halka geri döndü" dedi. Ertesi hafta öldü.')] }],
  c3: [{ bg: 'mine', who: 'bahattin', lines: [N('Savaşçı Bahattin', '10. katta bir sayfa mı buldun? Göster... Bu Osman\'ın el yazısı!'), N('📜 Günlük · Sayfa 1', PAGES[0].t), N('Savaşçı Bahattin', 'Gözümü bu madende dev yengece kaptırdım, herkes öyle bilir. Ama o gece yengecin gözlerinde bir cinin ateşi yanıyordu. Kimse inanmadı. Osman inandı.'), N('Savaşçı Bahattin', 'Kara Halka yerin altındakileri uyandırmak istiyor. Deden onlara engel oldu. Bu bir kaza değildi.')] }],
  c4: [{ bg: 'well', lines: [N('', 'Kuyunun dibinden gelen fısıltılar her gece biraz daha yüksek.'), N('📜 Günlük · Sayfa 2', PAGES[1].t), N('', 'Kuyunun taşlarında taze mum isi vardı. Biri buraya hâlâ geliyor.'), N('', 'Köyün hayvanları geceleri huzursuz. Bir ay daha geçerse ne olacağını düşünmek bile istemiyorsun.')] }],
  c5: [{ bg: 'ritual', lines: [N('', 'Sandıktaki notları takip ederek dolunay gecesi Yaşlı Orman\'a gittin.'), N('', 'Ağaçların arasında, ateşin etrafında kukuletalı figürler daire olmuş ilahi okuyordu.'), N('Kukuletalı Ses', '"Mühür çatlıyor kardeşler. İhtiyar artık yolumuzda değil. Dolunayda kapı açılacak."'), N('📜 Günlük · Sayfa 3', PAGES[2].t), N('', 'Bir dal kırıldı. Bütün başlar sana döndü. Koştun... arkandan gülüşmeler yükseldi.')] }],
  c6: [{ bg: 'room', who: 'hasan', lines: [N('Muhtar Hasan', 'Anlattıklarını duyunca... Sana bir şey itiraf etmeliyim evlat.'), N('Muhtar Hasan', 'Gençken ben de Halka\'ya gittim. Bir kez. Sonra korkup kaçtım. Osman beni o gün kurtardı.'), N('Muhtar Hasan', 'Liderleri Kerem. Şehirden gelen "iş adamı" sanılan adam. Dedesi Halka\'nın kurucusuydu.'), N('Muhtar Hasan', 'Köylüler artık seninle. Mühür madenin dibinde. Lütfen... deden için bitir bunu.')] }],
  fin: [
    { bg: 'gate', lines: [N('', 'Madenin en dibinde, mor bir ışıkla nabız gibi atan çatlak bir mühür taşı buldun.'), N('', 'Etrafında kara dumandan yapılmış şekiller dönüyor, kızıl gözler seni izliyordu.'), N('Kerem', 'Geç kaldın çiftçi. İhtiyar da tam burada durmaya çalışmıştı. Sonunu biliyorsun.'), N('Kerem', 'Kapı açılınca cinler bize hizmet edecek. Bu köy, bu toprak... hepsi Halka\'nın olacak!')] },
    { bg: 'gate2', lines: [N('', 'Dedenin sandığından çıkan muskayı mühre bastırdın. Taş beyaz bir ışıkla parladı.'), N('', 'Cinler çığlıklarla taşın içine çekildi. Kerem\'in gölgesi de onlarla birlikte karanlığa karıştı.'), N('', 'Sessizlik. Sadece damlayan su sesi... ve uzaktan, çok tanıdık bir ses: "Aferin torunum."')] },
    { bg: 'letter', lines: [N('✉️ Dede Osman', 'Bu satırları ancak mühür yeniden kapandığında okuyabilirsin; öyle yazdım.'), N('✉️ Dede Osman', 'Beni korkuyla değil, bu toprakla hatırla. Köyün artık güvende. Gerçek hazine, sahip çıktığın insanlardır.'), N('✉️ Dede Osman', 'Ben hep seninleyim; her filizde, her hasatta. — Deden Osman')] },
    { bg: 'farm', lines: [N('', 'Sabah olduğunda köyün üstündeki ağırlık kalkmıştı. Kuşlar yıllardır ilk kez kuyunun başında ötüyordu.'), N('', 'Sandıkta 3 şişe Pınar Suyu duruyordu. 💧'), N('🌻', 'SON... ama çiftlik hayatı devam ediyor! Oynadığın için teşekkürler. — KadirGameStudio')] },
  ],
});
// ---------------- ilerleme: yeni adım türleri ----------------
const _storyCount0 = storyCount;
storyCount = function (s) {
  if (s.k === 'clue') return W.clues || 0;
  if (s.k === 'poi') { const P = W.poi || {}; if (s.id === 'box') return P.box ? 1 : 0; return Object.keys(P).some(k => k.startsWith(s.id + '|')) ? 1 : 0; }
  return _storyCount0(s);
};
// ---------------- ara sahne arka planları ----------------
const _drawSceneS = drawScene;
drawScene = function (g, sc, t, now) {
  const W2 = 320, H = 180, me2 = (me && me.look) || DEFAULT_LOOK;
  const sky = (a, b) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W2, H); };
  const ch = (look, x, y, dir = 0) => g.drawImage(charSpr(look, dir, 0), Math.round(x), Math.round(y), 32, 48);
  const spr = (sp, x, y, s = 2) => sp && g.drawImage(sp, Math.round(x), Math.round(y - sp.height * s), sp.width * s, sp.height * s);
  const stars = n => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,255,255,${.25 + .5 * Math.abs(Math.sin(now / 700 + i))})`; g.fillRect((i * 83) % W2, (i * 37) % 70, 1, 1); } };
  const robe = (x, y, s = 1, eye = true) => { g.fillStyle = '#16121c'; g.beginPath(); g.moveTo(x, y - 30 * s); g.quadraticCurveTo(x + 11 * s, y - 30 * s, x + 12 * s, y - 18 * s); g.lineTo(x + 15 * s, y); g.lineTo(x - 15 * s, y); g.lineTo(x - 12 * s, y - 18 * s); g.quadraticCurveTo(x - 11 * s, y - 30 * s, x, y - 30 * s); g.fill(); g.fillStyle = '#05040a'; g.beginPath(); g.ellipse(x, y - 21 * s, 5 * s, 6 * s, 0, 0, 7); g.fill(); if (eye) { g.fillStyle = '#ff3a2a'; g.fillRect(x - 3 * s, y - 22 * s, 1.5 * s, 1.5 * s); g.fillRect(x + 1.5 * s, y - 22 * s, 1.5 * s, 1.5 * s); } g.fillStyle = '#3a1a2a'; g.fillRect(x - 15 * s, y - 2 * s, 30 * s, 2 * s); };
  const jinn = (x, y, s, ph) => { for (let i = 0; i < 6; i++) { const a = now / 600 + ph + i; g.fillStyle = `rgba(70,20,90,${.55 - i * .06})`; g.beginPath(); g.ellipse(x + Math.sin(a) * 4 * s, y - i * 7 * s, (12 - i) * s, 7 * s, 0, 0, 7); g.fill(); } g.fillStyle = '#ff4a3a'; g.globalAlpha = .6 + .4 * Math.sin(now / 200 + ph); g.fillRect(x - 4 * s, y - 34 * s, 2 * s, 2 * s); g.fillRect(x + 2 * s, y - 34 * s, 2 * s, 2 * s); g.globalAlpha = 1; };
  const sigil = (x, y, r, a) => { g.strokeStyle = `rgba(180,40,255,${a})`; g.lineWidth = 1.5; for (const rr of [r, r * .7]) { g.beginPath(); g.ellipse(x, y, rr, rr * .32, 0, 0, 7); g.stroke(); } for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2 + now / 2000; g.beginPath(); g.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r * .32); g.lineTo(x + Math.cos(an + 2.1) * r, y + Math.sin(an + 2.1) * r * .32); g.stroke(); } };
  switch (sc.bg) {
    case 'phone': {
      sky('#141020', '#241a30'); stars(20); g.fillStyle = '#2a2232'; g.fillRect(0, 120, W2, 60); g.fillStyle = '#3a2e44'; g.fillRect(40, 30, 70, 60); g.fillStyle = '#5a7aa8'; g.globalAlpha = .4; g.fillRect(44, 34, 62, 52); g.globalAlpha = 1;
      g.fillStyle = '#5a4a3a'; g.fillRect(150, 112, 120, 8); g.fillRect(156, 120, 4, 30); g.fillRect(262, 120, 4, 30); ch(me2, 186, 70, 0, 0);
      const ring = Math.floor(now / 150) % 2; g.fillStyle = '#1a1a22'; g.fillRect(214, 100, 14, 10); g.fillStyle = ring ? '#7fd0ff' : '#3a5a7a'; g.fillRect(216, 102, 10, 6);
      if (ring) { g.strokeStyle = '#7fd0ff'; g.beginPath(); g.arc(221, 104, 12, -.6, .6); g.stroke(); g.beginPath(); g.arc(221, 104, 12, Math.PI - .6, Math.PI + .6); g.stroke(); } return;
    }
    case 'grave': {
      sky('#4a3a5a', '#c08a7a'); g.fillStyle = '#e8a87a'; g.beginPath(); g.arc(250, 120, 22, 0, 7); g.fill(); g.fillStyle = '#3a4a3a'; g.fillRect(0, 120, W2, 60);
      for (const [x, h] of [[40, 26], [90, 22], [210, 24], [270, 20]]) { g.fillStyle = '#6a6e72'; g.fillRect(x, 130 - h, 18, h); g.beginPath(); g.arc(x + 9, 130 - h, 9, Math.PI, 0); g.fill(); }
      g.fillStyle = '#8a8e92'; g.fillRect(140, 92, 36, 40); g.beginPath(); g.arc(158, 92, 18, Math.PI, 0); g.fill(); g.fillStyle = '#3a3a40'; g.font = '7px ' + PFONT; g.textAlign = 'center'; g.fillText('OSMAN', 158, 100); g.fillText('1948-2025', 158, 110);
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = 158 + Math.cos(a) * 26, y = 140 + Math.sin(a) * 6; g.fillStyle = '#141418'; g.fillRect(x - 1.5, y - 6, 3, 6); g.fillStyle = Math.random() < .5 ? '#ffb84a' : '#ff8a2a'; g.fillRect(x - 1, y - 9, 2, 3); }
      ch(me2, 196, 96, 1, 0); return;
    }
    case 'well': {
      sky('#0a0e1a', '#1a2030'); stars(30); g.fillStyle = '#e8e8d0'; g.beginPath(); g.arc(270, 30, 12, 0, 7); g.fill(); g.fillStyle = '#16241a'; g.fillRect(0, 118, W2, 62);
      for (let i = 0; i < 6; i++) spr(PSPR.pine && PSPR.pine[i % PSPR.pine.length], i * 60 - 10, 124, 1.6);
      spr(PSPR.well, 160, 150, 2.2); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, x = 160 + Math.cos(a) * 40, y = 152 + Math.sin(a) * 8; g.fillStyle = '#141418'; g.fillRect(x - 1.5, y - 6, 3, 6); g.fillStyle = '#ffb84a'; g.globalAlpha = .6 + .4 * Math.sin(now / 120 + i); g.fillRect(x - 1, y - 9, 2, 3); g.globalAlpha = 1; }
      g.fillStyle = `rgba(160,40,255,${.15 + .1 * Math.sin(now / 300)})`; g.beginPath(); g.ellipse(160, 118, 30, 8, 0, 0, 7); g.fill();
      if (Math.floor(now / 1800) % 3 === 0) jinn(60 + Math.sin(now / 900) * 10, 150, .8, 1); ch(me2, 220, 104, 1, 0); return;
    }
    case 'ritual': {
      sky('#05060c', '#141024'); stars(25); g.fillStyle = '#d8d8c0'; g.beginPath(); g.arc(160, 26, 14, 0, 7); g.fill(); g.fillStyle = '#0e160e'; g.fillRect(0, 120, W2, 60);
      for (let i = 0; i < 7; i++) spr(PSPR.pine && PSPR.pine[i % PSPR.pine.length], i * 50 - 20, 122, 1.8);
      const fl = .7 + .3 * Math.sin(now / 80); const gr = g.createRadialGradient(160, 140, 0, 160, 140, 110); gr.addColorStop(0, `rgba(255,120,40,${.45 * fl})`); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, W2, H);
      sigil(160, 148, 60, .5 + .3 * Math.sin(now / 400));
      g.fillStyle = '#5a3a1a'; g.fillRect(150, 142, 20, 4); g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(152, 142); g.quadraticCurveTo(160, 120 - 6 * fl, 168, 142); g.fill(); g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(156, 142); g.quadraticCurveTo(160, 130 - 4 * fl, 164, 142); g.fill();
      const al = typeof CINE !== 'undefined' && CINE.alert && CINE.sc === sc ? (now - CINE.alert) / 1000 : -1;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6, x = 160 + Math.cos(a) * 55, y = 150 + Math.sin(a) * 16, b = al >= 0 ? 0 : Math.sin(now / 300 + i) * 1.5; robe(x + (al >= 0 ? Math.min(1, al) * 4 : 0), y + b, .9, al >= 0); }
      if (al < 0) ch(me2, 266, 118, 1, 0); else if (al < 2.5) g.drawImage(charSpr(me2, 2, [1, 0, 2, 0][Math.floor(al * 10) % 4]), Math.round(266 + Math.max(0, al - .4) * 110), 118, 32, 48);
      return;
    }
    case 'gate': case 'gate2': {
      const won = sc.bg === 'gate2'; sky('#0a0610', '#1a1020'); for (let i = 0; i < 20; i++) { g.fillStyle = '#2a1e28'; g.fillRect((i * 41) % W2, (i * 23) % 90, 18, 10); } g.fillStyle = '#20161e'; g.fillRect(0, 130, W2, 50);
      const pul = .5 + .5 * Math.sin(now / 250), col = won ? `rgba(255,255,230,${.4 + .4 * pul})` : `rgba(170,40,255,${.35 + .35 * pul})`;
      const gr = g.createRadialGradient(160, 110, 0, 160, 110, 140); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W2, H);
      g.fillStyle = '#5a5060'; g.beginPath(); g.moveTo(140, 140); g.lineTo(145, 84); g.lineTo(175, 84); g.lineTo(180, 140); g.fill(); g.strokeStyle = won ? '#fffbe0' : '#c060ff'; g.lineWidth = 2.5; g.beginPath(); g.arc(160, 110, 11, 0, 7); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(160, 110, 6, 0, 7); g.stroke(); g.fillStyle = won ? '#fffbe0' : '#c060ff'; g.beginPath(); g.arc(160, 110, 2, 0, 7); g.fill(); for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2; g.fillRect(160 + Math.cos(an) * 15 - 1, 110 + Math.sin(an) * 15 - 1, 2, 2); }
      if (!won) { g.strokeStyle = '#1a1020'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(150, 88); g.lineTo(162, 112); g.lineTo(156, 136); g.stroke(); for (let i = 0; i < 5; i++) jinn(60 + i * 50 + Math.sin(now / 700 + i) * 8, 150, .9, i); robe(240, 146, 1.1); }
      else for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(255,255,220,${.5 * Math.abs(Math.sin(now / 200 + i))})`; g.fillRect(140 + (i * 37) % 40, 60 + ((now / 20 + i * 23) % 70), 1, 3); }
      ch(me2, 96, 98, 2, 0); return;
    }
  }
  return _drawSceneS(g, sc, t, now);
};
// ---------------- mektup ve sandık metinleri hikayeye uygun ----------------
const _poiItems0 = poiItems;
poiItems = function () { _poiItems0(); IT.dede_mektup = { n: 'Dedenin Notları ve Muska', e: '📜', sell: 1, d: '"Kara Halka her dolunay ormanda toplanıyor. Mühür madenin en dibinde. Bu muska onu kapatır. Bana bir şey olursa torunum bitirsin. — Osman"' }; IT.pasli_anahtar.d = 'Eski kuyunun dibinden çıktı. Dedenin sakladığı sandığın anahtarı olmalı...'; };

// ---------------- izler (ipuçları): geceleri belirir, incelenir ----------------
const CLUES = {
  mum: ['🕯️ Halka şeklinde dizilmiş, erimiş siyah mumlar. Biri burada ayin yapmış.', '#141418'],
  sembol: ['⭕ Toprağa kazınmış, iç içe geçmiş halkalar... Dedenin bileklerindeki izin aynısı.', '#7a2aa8'],
  tuz: ['🧂 Yere dökülmüş bir tuz halkası. Biri cinlerden korunmaya çalışmış.', '#f0f0f0'],
  tuy: ['🪶 Kuzgun tüyleri ve isli bir taş. Hava burada buz gibi.', '#202028'],
  iz: ['👣 Ters dönmüş ayak izleri. Topuklar ileri bakıyor... Bunlar insan izi değil.', '#3a2a1a'],
  kagit: ['📄 Yırtık bir kâğıt: "...dolunayda Halka toplanacak. İhtiyar artık engel olamaz..."', '#e8dcb8'],
  muska: ['🔺 Üçgen katlanmış eski bir muska. İçinde okunamayan yazılar ve bir isim: Osman.', '#c8a060'],
};
const paraMonth = () => W ? Math.floor((W.day - 1) / 28) : 0;
const paraLevel = () => !W ? 0 : Math.min(6, paraMonth() + Math.floor(((W.story && W.story.ch) || 0) / 2) + 1);
// host: saat başı gece iz bırakma
function clueTick() {
  if (role !== 'host' || !W) return;
  const hr = Math.floor(W.time / 60); if (hr === clueTick.h) return; clueTick.h = hr;
  for (const map of ['farm', 'town', 'forest', 'deepforest']) { const o = W.objs[map] || {}; for (const [k, v] of Object.entries(o)) if (v.k === 'clue' && W.day > v.d) delete o[k]; }
  const night = W.time >= 1140 || W.time < 300; if (!night) return;
  const active = ['farm', 'town', 'forest', 'deepforest'].reduce((a, m) => a + Object.values(W.objs[m] || {}).filter(v => v.k === 'clue').length, 0);
  if (active >= 2 + paraMonth()) return;
  if (Math.random() > .18 + paraLevel() * .08) return;
  const map = pick(['farm', 'farm', 'town', 'forest', 'forest', 'deepforest']), m = MAPS[map]; if (!m) return; const objs = W.objs[map] || (W.objs[map] = {});
  for (let i = 0; i < 60; i++) { const x = ri(3, m.w - 4), y = ri(4, m.h - 4), t = tget(m, x, y); if ((t === TT.G || t === TT.D) && !mapSolid(m, x, y) && !objs[K(x, y)] && !m.warps[K(x, y)] && !m.acts[K(x, y)] && !(map === 'farm' && W.soil[K(x, y)]) && !occupied(m, x, y, 0)) { objs[K(x, y)] = { k: 'clue', v: pick(Object.keys(CLUES)), d: W.day + 1 }; dirty = true; break; } }
}
function clueAction(pid, a, r, objs, key) { const o = objs[key]; if (!o || o.k !== 'clue') return; delete objs[key]; W.clues = (W.clues || 0) + 1; r.msg = (CLUES[o.v] || CLUES.mum)[0] + `  (🔍 ${W.clues} iz)`; r.ok = true; dirty = true; }
function drawClue(g, o, X, Y, now) {
  const c = (CLUES[o.v] || CLUES.mum)[1], gl = .5 + .5 * Math.sin(now / 400 + X);
  g.fillStyle = `rgba(150,60,255,${.12 + .12 * gl})`; g.beginPath(); g.ellipse(X + 8, Y + 11, 8, 3.5, 0, 0, 7); g.fill();
  if (o.v === 'sembol') { g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); g.ellipse(X + 8, Y + 11, 6, 2.6, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(X + 8, Y + 11, 3.5, 1.5, 0, 0, 7); g.stroke(); }
  else if (o.v === 'mum') for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, x = X + 8 + Math.cos(a) * 5, y = Y + 11 + Math.sin(a) * 2; g.fillStyle = '#141418'; g.fillRect(x - .7, y - 3, 1.5, 3); g.fillStyle = Math.random() < .7 ? '#ffb84a' : '#ff6a2a'; g.fillRect(x - .5, y - 4.5, 1, 1.4); }
  else if (o.v === 'tuz') { g.strokeStyle = c; g.lineWidth = 1.2; g.beginPath(); g.ellipse(X + 8, Y + 11, 6, 2.6, 0, 0, 7); g.stroke(); }
  else if (o.v === 'iz') for (let i = 0; i < 3; i++) { g.fillStyle = c; g.beginPath(); g.ellipse(X + 3 + i * 4.5, Y + 9 + (i % 2) * 3, 1.3, 2.2, 0, 0, 7); g.fill(); }
  else if (o.v === 'kagit') { g.fillStyle = c; g.fillRect(X + 4, Y + 8, 8, 6); g.fillStyle = '#8a6a4a'; g.fillRect(X + 5, Y + 9.5, 5, .7); g.fillRect(X + 5, Y + 11.5, 4, .7); }
  else if (o.v === 'muska') { g.fillStyle = c; g.beginPath(); g.moveTo(X + 8, Y + 6); g.lineTo(X + 12, Y + 13); g.lineTo(X + 4, Y + 13); g.fill(); g.fillStyle = '#5a3a1a'; g.fillRect(X + 7.5, Y + 9, 1, 2); }
  else { g.fillStyle = c; for (let i = 0; i < 4; i++) { g.save(); g.translate(X + 5 + i * 2.2, Y + 11); g.rotate(-.6 + i * .4); g.fillRect(-.6, -4, 1.2, 4.5); g.restore(); } }
  if (Math.floor(now / 500 + X) % 4 === 0) { g.fillStyle = '#e8d0ff'; g.fillRect(X + 12, Y + 4, 1, 1); }
}

// ---------------- istemci: paranormal olaylar (ay geçtikçe sıklaşır) ----------------
const PARA = { figs: [], next: 0, flick: 0 };
let SHADOW_SPR = null;
function shadowSpr() { if (SHADOW_SPR) return SHADOW_SPR; const s = charSpr(CULT_LOOK, 0, 0), c = cnv(s.width, s.height), g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#06040a'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ff3a2a'; g.fillRect(12, 17, 2, 2); g.fillRect(18, 17, 2, 2); return SHADOW_SPR = c; }
const WHISPERS = ['...osman... osman...', 'Rüzgârda biri adını fısıldadı.', 'Ensende soğuk bir nefes hissettin.', '...halka... tamamlanacak...', 'Uzaktan, ormandan ilahi sesleri geliyor.', 'Biri seni izliyor gibi...', '...kapı... açılıyor...', 'Hayvanlar bir anda sustu.'];
function paraTick(dt) {
  if (!W || !running || storyPlaying || !MAPS[me.map]) return;
  const m = MAPS[me.map], night = W.time >= 1140 || W.time < 330, lv = paraLevel(); if (!night) { PARA.figs.length = 0; return; }
  const now = performance.now(); PARA.figs = PARA.figs.filter(f => now - f.t0 < f.life && f.map === me.map);
  if (now < PARA.next) return;
  PARA.next = now + (16000 + Math.random() * 20000) / (1 + lv * .7);
  const r = Math.random();
  if (!m.indoor && r < .45) { const a = Math.random() * Math.PI * 2, d = 5 + Math.random() * 3, x = me.x + Math.cos(a) * d, y = me.y + Math.sin(a) * d; if (x > 1 && y > 2 && x < m.w - 1 && y < m.h - 1) PARA.figs.push({ map: me.map, x, y, t0: now, life: 2200 + Math.random() * 1800, k: 'shadow' }); }
  else if (!m.indoor && r < .7 && (me.map === 'forest' || me.map === 'deepforest' || me.map === 'farm')) { for (let i = 0; i < 1 + Math.floor(lv / 2); i++) PARA.figs.push({ map: me.map, x: me.x + (Math.random() - .5) * 14, y: me.y + (Math.random() - .5) * 10, t0: now + i * 300, life: 3000, k: 'eyes' }); }
  else if (m.indoor && m.house && r < .8) { sfx('door', .5); toast('🚪 Kapı çalındı... Açtığında kimse yoktu.'); }
  else { sfx('hurt', .15); toast('🌫️ ' + pick(WHISPERS)); if (lv >= 2) PARA.flick = now; }
}
function paraEnts(m, g, ents, now) {
  for (const f of PARA.figs) {
    if (f.map !== m.id || now < f.t0) continue; const age = now - f.t0, a = Math.min(1, age / 500, (f.life - age) / 600), X = Math.round(f.x * T), Y = Math.round(f.y * T);
    if (f.k === 'shadow') { if (Math.hypot(me.x - f.x, me.y - f.y) < 2.6) f.life = Math.min(f.life, age + 250); ents.push({ y: f.y, f: () => { g.globalAlpha = Math.max(0, a) * .85; g.drawImage(shadowSpr(), X - 8, Y - 21, 16, 24); g.globalAlpha = 1; } }); }
    else ents.push({ y: 999, f: () => { if (Math.floor(age / 700) % 5 === 4) return; g.globalAlpha = Math.max(0, a); g.fillStyle = '#ff3a2a'; g.fillRect(X - 2, Y, 1.5, 1.2); g.fillRect(X + 1.5, Y, 1.5, 1.2); g.globalAlpha = 1; } });
  }
}
// ışık titremesi (ekran kararması)
function paraFlicker() { let d = $('paraFlick'); if (!d) { d = document.createElement('div'); d.id = 'paraFlick'; d.style.cssText = 'position:fixed;inset:0;background:#000;pointer-events:none;z-index:6;opacity:0;transition:opacity .06s'; document.body.appendChild(d); } const t = performance.now() - PARA.flick; d.style.opacity = t < 700 ? (Math.floor(t / 90) % 2 ? .75 : .1) : 0; }
setInterval(() => { try { paraFlicker(); clueTick(); } catch (e) { } }, 60);
