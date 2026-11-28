'use strict';
/* =========================================================
   Köylüler ve aileleri. Her köylünün evi, gün içi programı
   (saat, harita, x, y, gezinme yarıçapı), sevdikleri ve
   konuşmaları var. Konuşmalar saate, yere, arkadaşlığa,
   haftanın gününe, çiftliğine ve dedikoduya göre değişir.
   ========================================================= */
const FAMILIES = [
  { n: 'Yılmaz Ailesi', ids: ['ahmet', 'ayse', 'elif', 'can'] },
  { n: 'Demir Ailesi', ids: ['mert', 'zeynep'] },
  { n: 'Kaya Ailesi', ids: ['selim', 'emre', 'selin', 'ece'] },
  { n: 'Öztürk Ailesi (Han)', ids: ['kemal', 'gul'] },
  { n: 'Diğer köylüler', ids: ['fatma', 'riza', 'hasan'] },
];
const NPCS = {
  fatma: {
    n: 'Fatma Teyze', role: 'Dükkan sahibi · Ayşe\'nin annesi, Elif ile Can\'ın anneannesi', fam: ['ayse', 'elif', 'can', 'riza'],
    look: { shirt: '#8e5aa8', hair: '#b9b4ad', bun: 1, apron: '#f3ead8', skin: '#eab88a' },
    sched: [[0, 'in_shop', 17, 5, 0], [510, 'in_shop', 5, 8, 1], [1050, 'town', 27, 22, 2], [1230, 'in_shop', 17, 5, 0]],
    loves: ['pumpkin', 'milk'], likes: ['corn', 'egg', 'potato', 'straw', 'berry'], hates: ['stone', 'f_balon'],
    wishes: [['egg', 2], ['milk', 1], ['potato', 3], ['carrot', 4], ['berry', 3]], gifts: ['s_pumpkin', 2],
    lines: {
      low: ['Hoş geldin evladım! Tezgaha gel, tohum da var saman da.', 'Kızım Ayşe ile torunlarım mavi evde oturur. Hepsi çok tatlıdır.', 'Yeni çiftçi sen misin? Maşallah, pek de güçlü görünüyorsun.', 'Bu kasabada herkes birbirini tanır, sen de yakında herkesi tanırsın.'],
      mid: ['Kardeşim Rıza bütün gün gölde. Akşamları bana uğrar, balık getirir.', 'Torunum Can gitarını hiç elinden bırakmıyor. Gençlik işte!', 'Geçen gün Elif dükkana geldi, "Anneanne, tavuk alalım!" diye tutturdu, hahaha.', 'Ormandaki Selim Dede\'yle gençken aynı okula giderdik. Hâlâ inatçıdır o!'],
      high: ['Sen artık benim için ailedensin, biliyor musun?', 'Rahmetli eşim de senin gibi çalışkandı. Seni görünce onu hatırlıyorum.', 'Gel bir çay iç benimle. Dükkanın arkasında en güzel çay demlenir.'],
      work: ['Bugün tohumlar taze geldi, kaçırma!', 'Kasa hesabı... dur bir saniye evladım, şaşırdım.'],
      home: ['Akşamları dizlerim ağrıyor, biraz oturuyorum.', 'Torunlarımın resmine bakıyordum. Ne çabuk büyüdüler.'],
      about: ['dükkanda her şeyi bilir, dedikodunun merkezi orası', 'kasabanın en güzel böreğini yapar'],
    },
    react: { love: 'Aaa! Bayıldım, nereden bildin? Çok teşekkür ederim canım! 💜', like: 'Ne incelik, teşekkür ederim evladım.', neutral: 'Sağ ol, eksik olma.', hate: 'Hmm... Bunu ne yapayım ben şimdi?' },
  },
  riza: {
    n: 'Balıkçı Rıza', role: 'Balıkçı · Fatma Teyze\'nin kardeşi', fam: ['fatma', 'can'],
    look: { shirt: '#3f7a5a', hair: '#7a5232', beard: 1, hat: 'cap', hatCol: '#2f5d8a', pants: '#5a4a3a', skin: '#d9a06e' },
    sched: [[0, 'in_cabin', 7, 4, 0], [390, 'lake', 30, 18, 0], [720, 'lake', 20, 10, 2], [900, 'lake', 31, 18, 0], [1170, 'in_inn', 4, 8, 1], [1260, 'in_cabin', 7, 4, 0]],
    loves: ['f_alabalik', 'f_ahtapot', 'f_balon'], likes: ['f_hamsi', 'f_sazan', 'f_levrek', 'corn', 'hazel'], hates: ['milk', 'egg'],
    wishes: [['f_hamsi', 2], ['f_sazan', 1], ['wood', 8], ['corn', 1]], gifts: ['f_alabalik', 1],
    lines: {
      low: ['Şşş! Balıkları ürkütme... Ha, sen yeni çiftçisin. Hoş geldin.', 'İskelenin ucundan olta at. Ünlem görünce hemen çek!', 'Gölde balık çok, sabır az. Senin sabrın var mı?', 'Ormandaki derede alabalık olur, bilir misin?'],
      mid: ['Ablam Fatma beni hep azarlar: "Rıza, yine çamurlu geldin!" Hah!', 'Yeğenimin oğlu Can buraya gelip gitar çalar. Balıklar da dinliyor bence.', 'Dün gece rüyamda dev bir sazan gördüm. Bugün yakalarım kesin!', 'Ece göl kenarına gelip beni çiziyor. Resimde daha yakışıklıyım!'],
      high: ['Sana bir sır vereyim: gölün ortasında ahtapot gördüm. Kimseye söyleme!', 'Babam da balıkçıydı, dedem de. Sen de bizdensin artık.', 'Bir gün seni kayıkla gölün ortasına götüreceğim, söz.'],
      work: ['Bugün balıklar huysuz, hiç vurmuyor.', 'Rüzgâr batıdan esiyor, iyi işaret.'],
      home: ['Ağlarımı onarıyordum. Gel otur.', 'Kulübem küçük ama huzurlu.'],
      about: ['sabahın köründe göle iner', 'geçen hafta kocaman bir sazan tutmuş, kimse inanmıyor'],
    },
    react: { love: 'Vay be! Bu tam bir balıkçı hediyesi. Eline sağlık!', like: 'Güzel, güzel. Sağ ol.', neutral: 'Eh, teşekkürler.', hate: 'Ben bununla ne yapayım? Balık getirsene!' },
  },
  mert: {
    n: 'Madenci Mert', role: 'Madenci · Zeynep\'in eşi', fam: ['zeynep'],
    look: { shirt: '#c8622a', hair: '#2a1d14', hat: 'helmet', pants: '#4a4a52', skin: '#c98c5a', apron: '#6e4a2a' },
    sched: [[0, 'in_purple', 17, 4, 0], [480, 'mine', 14, 10, 4], [1020, 'in_purple', 12, 5, 1], [1140, 'in_inn', 9, 8, 1], [1290, 'in_purple', 17, 4, 0]],
    loves: ['gem', 'iron'], likes: ['copper', 'potato', 'corn', 'milk', 'mushroom'], hates: ['straw', 'f_hamsi'],
    wishes: [['copper', 2], ['stone', 10], ['iron', 1], ['potato', 2]], gifts: ['iron', 3],
    lines: {
      low: ['Madene hoş geldin. Turuncu benekli taşlarda bakır, beyazlarda demir olur.', 'Maden her sabah yenilenir. Kazmayı sağlam tut!', 'Karanlıktan korkmazsın umarım. Meşalelere yakın dur.', 'Kaslarım mı? Yirmi yıllık kazma sallamanın eseri!'],
      mid: ['Karım Zeynep demircidir. Benim çıkardığım demiri o döver, ne güzel ekip değil mi?', 'Akşamları meydanda Ahmet\'le sohbet ederim. İyi adamdır.', 'Madenin derinlerinden garip sesler geliyor. Herhalde rüzgârdır... herhalde.', 'Emre ormandan mantar getirdi, akşam Zeynep çorba yapacak.'],
      high: ['Sen olmasan madende yalnız sıkılırdım valla.', 'Gerçek dostluk ametist gibi: nadir ve değerli.', 'Seni bir gün madenin gizli damarına götüreyim mi?'],
      work: ['Bugün iyi bir damar buldum, keyfim yerinde!', 'Toz yutmaktan sesim kısıldı.'],
      home: ['Zeynep\'in yemeğini bekliyorum. Kokusu geliyor!', 'Ayaklarımı uzattım, dünya umurumda değil.'],
      about: ['madende yeni bir damar bulmuş diyorlar', 'bir oturuşta üç tabak pilav yer'],
    },
    react: { love: 'Oha! Bu harika bir parça! Çok sağ ol!', like: 'Eyvallah, iyi iş.', neutral: 'Sağ ol kardeşim.', hate: 'Bu da ne? Pek bana göre değil...' },
  },
  zeynep: {
    n: 'Demirci Zeynep', role: 'Demirci · Mert\'in eşi', fam: ['mert'],
    look: { g: 'f', shirt: '#4a6a8a', hair: '#1f1410', long: 1, apron: '#5a3a22', skin: '#d9a06e', pants: '#3a3a44' },
    sched: [[0, 'in_purple', 19, 4, 0], [480, 'in_purple', 4, 8, 0], [780, 'in_shop', 12, 11, 1], [900, 'in_purple', 4, 8, 0], [1080, 'town', 37, 16, 2], [1260, 'in_purple', 19, 4, 0]],
    loves: ['iron', 'copper'], likes: ['corn', 'egg', 'f_levrek', 'herb'], hates: ['carrot'],
    wishes: [['copper', 3], ['wood', 10], ['egg', 1]], gifts: ['copper', 4],
    lines: {
      low: ['Ocağın sıcağına dikkat et! Merhaba, ben Zeynep, köyün demircisi.', 'Bakır getirirsen seni sevindirecek şeyler yapabilirim belki bir gün.', 'Demir dövmek sabır ister. Çiftçilik de öyle, değil mi?', 'Ellerim nasırlı ama kalbim yumuşak, hah!'],
      mid: ['Mert akşam madenden kapkara gelir, onu yıkamak ayrı iş!', 'Fatma Teyze\'nin dükkanına öğleden sonra uğrarım. Dedikodu orada döner.', 'Doktor Selin geçen hafta elimdeki yanığa baktı. Çok iyi kadındır.', 'Bir gün kendi bıçak dükkanımı açacağım.'],
      high: ['Senin gibi bir dostum olduğu için şanslıyım.', 'Bir gün sana özel bir kazma döveceğim, söz.', 'Mert\'e söyleme ama senin çiftliğin bizim bahçeden güzel.'],
      work: ['Çekiç sesine alışırsın, merak etme.', 'Bu at nalı bitince biraz soluklanacağım.'],
      home: ['Mert yine horluyordu dün gece, hiç uyuyamadım!', 'Evin işi de bitmiyor ki.'],
      about: ['demiri öyle bir döver ki kıvılcımlar uçuşur', 'çok güzel bıçaklar yapar'],
    },
    react: { love: 'Ooo, kaliteli maden! Bayıldım!', like: 'Teşekkürler, işime yarar.', neutral: 'Sağ ol.', hate: 'Havuç mu? Hiç sevmem...' },
  },
  ahmet: {
    n: 'Usta Ahmet', role: 'Marangoz ve inşaat ustası · Ayşe\'nin eşi, Elif ile Can\'ın babası', fam: ['ayse', 'elif', 'can'],
    look: { shirt: '#6a8a3a', hair: '#4a2f1a', beard: 1, pants: '#3d5a8a', skin: '#e0a878' },
    sched: [[0, 'in_blue', 15, 4, 0], [510, 'in_workshop', 4, 4, 0], [720, 'in_blue', 3, 4, 0], [810, 'in_workshop', 4, 4, 0], [1080, 'town', 33, 15, 3], [1200, 'in_blue', 15, 4, 0]],
    loves: ['wood', 'corn'], likes: ['potato', 'milk', 'f_sazan', 'hazel'], hates: ['f_ahtapot'],
    wishes: [['wood', 15], ['wood', 10], ['potato', 2]], gifts: ['wood', 20],
    lines: {
      low: ['Merhaba komşu! Ben bu kasabanın ustasıyım. Kümes, ahır, silo... Atölyeme gel, tezgahtan sipariş ver!', 'Malzemeni ve paranı getir, birkaç günde çiftliğine yapıvereyim.', 'İyi bir marangoz ağacı dinler, derdi babam.', 'Ormandaki meşeler en sağlam keresteyi verir.'],
      mid: ['Kızım Elif bütün gün senin çiftliğinden bahsediyor. Tavuklara bayılıyor.', 'Oğlum Can müzisyen olmak istiyor. Ben de gençken öyleydim!', 'Kayınvalidem Fatma Teyze bana hâlâ "damat" der, yirmi yıl oldu!', 'Emre\'yle ormana odun toplamaya gidiyoruz bazen.'],
      high: ['Ayşe ile evlendiğimiz gün bu kasabanın en güzel günüydü. Sen de bizden birisin artık.', 'Bir gün çiftliğine güzel bir kulübe yaparım, hediyem olsun.', 'Senin gibi çalışkan birini görmek beni gençleştiriyor.'],
      work: ['Talaş kokusunu severim, huzur verir.', 'Bu masayı muhtar için yapıyorum, sakın söyleme.'],
      home: ['Elif yine yatmamak için bahane arıyor, hah.', 'Ayşe\'nin yemeklerine doyum olmaz.'],
      about: ['bu kasabadaki her çiti o yapmış', 'çok çalışkandır, hiç durmaz'],
    },
    react: { love: 'İşte bu! Tam bir marangoz hediyesi!', like: 'Eline sağlık komşu.', neutral: 'Teşekkürler.', hate: 'Ahtapot mu?! Uzak tut onu benden!' },
  },
  ayse: {
    n: 'Ayşe Yılmaz', role: 'Öğretmen · Ahmet\'in eşi, Fatma Teyze\'nin kızı', fam: ['ahmet', 'elif', 'can', 'fatma'],
    look: { g: 'f', shirt: '#d9534f', hair: '#7a3e1e', long: 1, dress: 1, skin: '#f0c08f' },
    sched: [[0, 'in_blue', 16, 4, 0], [540, 'town', 23, 22, 2], [720, 'in_blue', 12, 5, 0], [840, 'in_shop', 9, 11, 1], [960, 'town', 47, 22, 2], [1140, 'in_blue', 12, 5, 0], [1260, 'in_blue', 16, 4, 0]],
    loves: ['straw', 'pumpkin'], likes: ['egg', 'milk', 'carrot', 'herb'], hates: ['stone'],
    wishes: [['carrot', 3], ['egg', 2], ['straw', 2], ['herb', 2]], gifts: ['s_straw', 4],
    lines: {
      low: ['Merhaba! Ben Ayşe, kasabanın öğretmeniyim. Elif ile Can benim çocuklarım.', 'Annem Fatma Teyze dükkanı işletir. Öğleden sonra ona yardıma giderim.', 'Okumayı sever misin? Muhtarlıkta güzel kitaplar var.', 'Meydandaki çiçekler bu yıl çok güzel açtı, değil mi?'],
      mid: ['Ahmet her sabah atölyesine koşar, ben de meydandaki çiçekleri sularım.', 'Elif büyüyünce çiftçi olacakmış! Senin yüzünden, haha.', 'Ece çok yetenekli bir ressam. Okulda resimlerini asıyorum.', 'Can yine geç kalktı. Bu çocuk gece yarısına kadar gitar çalıyor!'],
      high: ['Akşam yemeğine gel bir gün, annemin börek tarifini yapacağım.', 'Bu kasabaya hayat getirdin, gerçekten.', 'Çocuklarım seni çok seviyor. Ben de.'],
      work: ['Çiçeklerin dibini çapalamak gerek, sen bilirsin bu işleri.', 'Bugün çocuklara tarım anlatacağım, senden örnek vereceğim!'],
      home: ['Yemek pişiyor, mis gibi kokuyor değil mi?', 'Ödev kağıtlarını okuyorum. Elif yine resim çizmiş, hah.'],
      about: ['çocuklara okuma yazma öğretiyor', 'meydandaki çiçekleri o suluyor'],
    },
    react: { love: 'Ah, ne kadar düşüncelisin! Bayıldım!', like: 'Çok naziksin, teşekkürler.', neutral: 'Teşekkür ederim.', hate: 'Taş mı? Hmm, bahçeye koyarım herhalde.' },
  },
  elif: {
    n: 'Elif', role: 'Ahmet ile Ayşe\'nin kızı · Can\'ın kardeşi', fam: ['ahmet', 'ayse', 'can', 'fatma'],
    look: { g: 'f', shirt: '#ef6fa0', hair: '#c4472a', long: 1, dress: 1, skin: '#f6cba3' },
    sched: [[0, 'in_blue', 19, 4, 0], [600, 'town', 30, 22, 4], [780, 'farm', 21, 14, 2], [960, 'town', 33, 23, 3], [1110, 'in_blue', 19, 4, 0]],
    loves: ['straw', 'egg', 'berry'], likes: ['carrot', 'pumpkin', 'milk', 'f_balon', 'rfur'], hates: ['stone', 'wood'],
    wishes: [['straw', 1], ['carrot', 2], ['egg', 1], ['berry', 2]], gifts: ['s_straw', 3],
    lines: {
      low: ['Merhaba! Ben Elif! Senin tavukların var mı? Ben civcivlere bayılırım!', 'Öğlen senin çiftliğine gelip hayvanlara bakacağım, tamam mı?', 'Çeşmeye bozuk para attım, dilek tuttum! Ne dilediğimi söylemem!', 'Kediler mi köpekler mi? Ben ikisini de seviyorum!'],
      mid: ['Abim Can bütün gün gitar çalıyor, kafam şişti!', 'Anneannem Fatma bana hep şeker verir. Sakın anneme söyleme!', 'Ece abla bana resim yapmayı öğretiyor. Ben bir tavuk çizdim!', 'Ormanda tavşan gördüm! Yakalayamadım ama...'],
      high: ['Sen benim en iyi arkadaşımsın! Babam da seni çok seviyor.', 'Bir gün tavuklarından birinin adını ben koyabilir miyim? Pamuk olsun!', 'Büyüyünce senin gibi çiftçi olacağım, söz!'],
      work: ['Kelebek kovalıyorum, sen de gel!', 'Çeşmenin etrafında on tur koştum!'],
      home: ['Annem "yatma vakti" diyor ama hiç uykum yok!', 'Oyuncak bebeğime masal anlatıyorum.'],
      about: ['her gün senin tavuklarından bahsediyor', 'kelebek kovalarken düştü geçen gün, çok güldük'],
    },
    react: { love: 'Yaşasın! Bu benim en sevdiğim! Teşekkürleeer! 💖', like: 'Ooo, çok tatlı! Teşekkür ederim!', neutral: 'Teşekkürler!', hate: 'Iyy... Bunu sevmedim ama yine de teşekkürler.' },
  },
  can: {
    n: 'Can', role: 'Ahmet ile Ayşe\'nin oğlu · Elif\'in abisi', fam: ['ahmet', 'ayse', 'elif', 'riza'],
    look: { shirt: '#2c3e50', hair: '#3a2416', hs: 'spiky', pants: '#5a4a3a', skin: '#e8b688' },
    sched: [[0, 'in_blue', 19, 5, 0], [660, 'lake', 40, 10, 1], [960, 'town', 36, 23, 1], [1140, 'lake', 22, 11, 1], [1290, 'in_blue', 19, 5, 0]],
    loves: ['f_balon', 'pumpkin'], likes: ['corn', 'straw', 'f_levrek', 'berry'], hates: ['milk', 'potato'],
    wishes: [['f_levrek', 1], ['corn', 2], ['pumpkin', 1]], gifts: ['f_levrek', 2],
    lines: {
      low: ['Hey. Ben Can. Gitar çalıyorum, göl kenarında akustik çok iyi.', 'Büyük şehre gidip müzisyen olacağım. Belki. Bir gün.', 'Kulaklığım bozuldu, o yüzden kuşları dinliyorum.', 'Ne bakıyorsun? Şaka şaka, selam.'],
      mid: ['Rıza amca bana balık tutmayı öğretmeye çalıştı. Ben şarkı yazmayı tercih ediyorum.', 'Elif çok gürültücü ama... aslında onu seviyorum. Ona söyleme.', 'Ece\'yle göl kenarında takılıyoruz. O resim yapıyor, ben çalıyorum.', 'Emre amcanın kaval çalışı bambaşka. Bir gün beraber çalacağız.'],
      high: ['Sana bir şarkı yazdım: "Çiftçinin Türküsü". Bir gün dinletirim.', 'Belki de bu kasabadan ayrılmam. Burada iyi dostlarım var.', 'Sen olmasan bu kasaba sıkıcı olurdu, cidden.'],
      work: ['Yeni bir akor buldum, dinle: tıngır mıngır... neyse.', 'Göl bugün çok sakin. Şarkı yazmak için ideal.'],
      home: ['Annem odamı toplamam için bağırıyor.', 'Gece yarısı şarkı yazmak en iyisi.'],
      about: ['gölde gitar çalıyor, çok güzel', 'büyük şehre gitmek istiyormuş'],
    },
    react: { love: 'Vay! Bu efsane! Teşekkürler!', like: 'Hmm, fena değil. Sağ ol.', neutral: 'Ee... teşekkürler.', hate: 'Bunu sevmem ama... düşünmen güzel.' },
  },
  hasan: {
    n: 'Muhtar Hasan', role: 'Kasabanın muhtarı', fam: [],
    look: { shirt: '#3a3a5e', hair: '#d8d4cc', beard: 1, pants: '#2a2a3a', skin: '#e0b088', hat: 'cap', hatCol: '#3a3a5e' },
    sched: [[0, 'in_hall', 16, 4, 0], [480, 'in_hall', 15, 8, 0], [720, 'town', 30, 14, 5], [840, 'in_hall', 15, 8, 0], [1080, 'in_inn', 6, 8, 1], [1260, 'in_hall', 16, 4, 0]],
    loves: ['gem', 'pumpkin'], likes: ['milk', 'f_alabalik', 'corn', 'morel'], hates: ['f_hamsi'],
    wishes: [['pumpkin', 1], ['milk', 2], ['f_alabalik', 1]], gifts: ['gem', 1],
    lines: {
      low: ['Kasabamıza hoş geldin genç çiftçi! Ben muhtar Hasan. Bir derdin olursa muhtarlığa gel.', 'O çiftlik yıllardır boştu. Yeniden canlandığını görmek güzel.', 'Kasabamızın nüfusu senle birlikte arttı! Haha.', 'Çeşmeye dikkat et, kaygandır etrafı.'],
      mid: ['Yılmaz, Demir ve Kaya aileleri bu kasabanın direğidir. Herkesle tanış!', 'Meydandaki çeşmeyi dedem yaptırmış. Hâlâ akıyor, maşallah.', 'Selim Dede ormana kimseyi kesim yapmaya sokmaz, ağaçları ondan iyi koruyan yok.', 'Yeni bir köprü için bütçe arıyorum. Kimseye söyleme.'],
      high: ['Seni kasabanın onur üyesi ilan etsem mi diye düşünüyorum!', 'Bu kasabanın geleceği senin gibi gençlerde.', 'Muhtarlıkta seçim olsa sana oy verirdim, hahaha!'],
      work: ['Evrak, evrak, evrak... Muhtarlık kolay iş değil.', 'Çay demledim, bir bardak ister misin?'],
      home: ['Akşamları eski fotoğraflara bakarım. Kasaba ne çok değişti.', 'Muhtar da olsa insan yoruluyor.'],
      about: ['kasabaya yeni bir köprü yaptırmak istiyor', 'sabahları muhtarlıkta çay demler'],
    },
    react: { love: 'Muhteşem! Muhtarlığın vitrinine koyacağım bunu!', like: 'Teşekkür ederim, çok kibarsın.', neutral: 'Sağ ol evladım.', hate: 'Hamsi... Kokusu dayanılmaz, kusura bakma.' },
  },
  selim: {
    n: 'Ormancı Selim Dede', role: 'Ormancı · Emre\'nin babası, Ece\'nin dedesi', fam: ['emre', 'selin', 'ece'],
    look: { shirt: '#4f6a3a', hair: '#e8e4dc', beard: 1, hat: 'straw', hatCol: '#8a6a3a', pants: '#5a4a3a', skin: '#d9a87a' },
    sched: [[0, 'in_fcabin', 7, 4, 0], [360, 'forest', 25, 30, 6], [720, 'in_fcabin', 4, 5, 0], [810, 'forest', 40, 15, 5], [1110, 'forest', 14, 24, 1], [1230, 'in_fcabin', 7, 4, 0]],
    loves: ['morel', 'hazel', 'mushroom'], likes: ['herb', 'berry', 'f_alabalik', 'wood'], hates: ['gem', 'stone'],
    wishes: [['mushroom', 2], ['hazel', 3], ['herb', 2], ['wood', 10]], gifts: ['morel', 1],
    lines: {
      low: ['Ormanıma hoş geldin evlat. Ağaçlara saygı göster, onlar da sana gösterir.', 'Sabahları mantar çıkar, akşama kadar kimse toplamazsa kuşlar yer.', 'Bu meşe benden yaşlı, biliyor musun?', 'Orman sessizdir ama dinlersen çok şey anlatır.'],
      mid: ['Oğlum Emre koyunlarıyla ormana gelir. Torunum Ece de resim yapar.', 'Gelinim Selin doktordur. Dizlerime iyi bakar, sağ olsun.', 'Gençken Fatma\'yla aynı okuldaydık. O zaman da çok konuşurdu!', 'Dere kenarında alabalık olur, sabırlı ol.'],
      high: ['Sana ormanın gizli yollarını bir gün göstereceğim.', 'Sen ağaçların dilini anlayan nadir insanlardansın.', 'Kulübeme gel, kekik çayı demleyeyim.'],
      work: ['Şu yaşlı çama bak, geçen fırtınada bir dalı kırıldı.', 'Tavşanları ürkütme, yuvaları buralarda.'],
      home: ['Ateşin başında ısınıyorum. Kemiklerim yaşlandı.', 'Kekik kuruttum, kokusunu al bak.'],
      about: ['ormanda tek başına yaşıyor', 'her ağacın adını bilir'],
    },
    react: { love: 'Ah, ormanın en güzel hediyesi! Sağ ol evlat.', like: 'Güzel, güzel. Orman sana cömert davranmış.', neutral: 'Teşekkür ederim.', hate: 'Bunu ormandan mı kopardın? Hmm...' },
  },
  emre: {
    n: 'Çoban Emre', role: 'Çoban · Selin\'in eşi, Ece\'nin babası, Selim Dede\'nin oğlu', fam: ['selin', 'ece', 'selim'],
    look: { shirt: '#8a5a2e', hair: '#3a2416', beard: 1, hat: 'beanie', hatCol: '#6a8a3a', pants: '#3d5a8a', skin: '#c98c5a' },
    sched: [[0, 'in_green', 15, 4, 0], [420, 'forest', 31, 31, 4], [720, 'in_green', 3, 4, 0], [810, 'forest', 22, 36, 4], [1080, 'in_inn', 12, 8, 1], [1260, 'in_green', 15, 4, 0]],
    loves: ['wool', 'gmilk'], likes: ['milk', 'corn', 'hay', 'hazel'], hates: ['f_ahtapot'],
    wishes: [['hay', 10], ['corn', 2], ['milk', 1]], gifts: ['hay', 15],
    lines: {
      low: ['Selam! Ben Emre, çobanım. Hayvanlardan anlarım, bir sorun olursa söyle.', 'Koyun mu? Ahır yaptırırsan dükkandan alabilirsin. Çok uysal olurlar.', 'Ormanda otlatmak en iyisi, ot taze olur.', 'Kaval çalmayı bilir misin? Ben bilirim!'],
      mid: ['Babam Selim ormanda yaşar, inatçıdır ama altın kalplidir.', 'Karım Selin bütün gün hasta bakar, ben de yemeği yaparım.', 'Kızım Ece ressam olacak, ben de çok gururluyum.', 'Can\'la bir gün kaval-gitar düeti yapacağız. Gel dinle!'],
      high: ['Hayvanlarına iyi bakıyorsun, belli. Bunu herkes yapamaz.', 'Senin için özel bir kaval yontacağım.', 'Sen bizden birisin artık, kardeşim.'],
      work: ['Hayvanlar sabahları huysuzdur, sabırlı ol.', 'Ormanın şu tarafında yabani tavşanlar var.'],
      home: ['Akşam yemeğini ben yaptım, Selin\'in vakti yok.', 'Kavalımı temizliyordum.'],
      about: ['ormanda koyun güdüyor', 'harika kaval çalar'],
    },
    react: { love: 'Yün mü? Süt mü? Tam benlik!', like: 'Eyvallah, çok makbule geçti.', neutral: 'Sağ ol.', hate: 'Ahtapot... Ben sadece kara hayvanlarından anlarım!' },
  },
  selin: {
    n: 'Doktor Selin', role: 'Kasabanın doktoru · Emre\'nin eşi, Ece\'nin annesi', fam: ['emre', 'ece', 'selim'],
    look: { g: 'f', shirt: '#f6f0e2', hair: '#2a1d14', hs: 'pony', pants: '#3d6fc4', skin: '#e8b688', apron: '#ffffff' },
    sched: [[0, 'in_green', 17, 4, 0], [480, 'in_green', 6, 8, 0], [720, 'town', 26, 14, 3], [840, 'lake', 18, 10, 2], [960, 'in_green', 6, 8, 0], [1140, 'town', 31, 23, 2], [1230, 'in_green', 17, 4, 0]],
    loves: ['herb', 'straw'], likes: ['egg', 'gmilk', 'f_levrek', 'berry'], hates: ['f_balon'],
    wishes: [['herb', 3], ['egg', 2], ['berry', 3]], gifts: ['fert', 5],
    lines: {
      low: ['Merhaba! Ben Doktor Selin. Kendini yorgun hissedersen erken yat, tamam mı?', 'Çok çalışıyorsun, belli. Su içmeyi unutma!', 'Kekik çok şifalıdır. Ormanda bulursan bana getir.', 'Muayenehanem evimin bir köşesinde. Küçük ama işe yarıyor.'],
      mid: ['Kayınpederim Selim Dede\'ye her hafta bakıyorum. İnatçı ama sağlıklı.', 'Kızım Ece hep resim yapıyor. Doktor olsun isterdim ama mutluysa ben de mutluyum.', 'Emre her akşam yemek yapıyor. Şanslı kadınım!', 'Zeynep\'in elindeki yanık iyileşti, çok sevindim.'],
      high: ['Sen benim en sağlıklı hastamsın, hahaha!', 'Bu kasabayı daha güzel bir yer yapıyorsun.', 'Bir derdin olursa gece yarısı bile gel, kapım açık.'],
      work: ['Bugün üç hasta baktım, herkes iyi çok şükür.', 'İlaç dolabını düzenliyorum.'],
      home: ['Biraz kitap okuyorum, tıp kitabı tabii.', 'Gün yorucuydu, çay iyi gelir.'],
      about: ['kasabanın doktoru, herkesi iyileştirir', 'gece bile hasta görmeye gider'],
    },
    react: { love: 'Ah, ne kadar düşüncelisin! Tam ihtiyacım olan şey.', like: 'Teşekkürler, çok naziksin.', neutral: 'Sağ ol.', hate: 'Balon balığı... Zehirli olabilir, dikkat et!' },
  },
  ece: {
    n: 'Ressam Ece', role: 'Selin ile Emre\'nin kızı · Selim Dede\'nin torunu', fam: ['selin', 'emre', 'selim'],
    look: { g: 'f', shirt: '#f4d03f', hair: '#7a3e1e', hs: 'bun', pants: '#2c3e50', skin: '#f0c08f', hat: 'beanie', hatCol: '#e84393' },
    sched: [[0, 'in_green', 19, 4, 0], [600, 'lake', 24, 11, 1], [840, 'forest', 17, 17, 1], [1020, 'town', 27, 24, 2], [1170, 'in_green', 19, 4, 0]],
    loves: ['berry', 'f_balon'], likes: ['straw', 'pumpkin', 'herb', 'egg'], hates: ['stone', 'iron'],
    wishes: [['berry', 2], ['f_balon', 1], ['straw', 1]], gifts: ['berry', 5],
    lines: {
      low: ['Ah, merhaba! Göl\'ün ışığını yakalamaya çalışıyorum, biraz bekle.', 'Ben Ece. Resim yapıyorum. Seni de çizebilir miyim bir gün?', 'Ormanın yeşilinin kırk tonu var, biliyor muydun?', 'Fırçam kurudu... Neyse, kalemle devam.'],
      mid: ['Dedem Selim bana ormandaki her kuşu tanıttı.', 'Can\'la göl kenarında takılıyoruz. O çalıyor, ben çiziyorum.', 'Annem doktor olmamı istiyor ama ben renklere aşığım.', 'Elif bana bir tavuk resmi verdi. Odamda asılı!'],
      high: ['Seni çizdim! Şapkanla tarlada... Bir gün göstereceğim.', 'Şehirde sergi açarsam ilk davetiye senin.', 'Sen bana ilham veriyorsun, gerçekten.'],
      work: ['Bu gün batımı... mükemmel turuncu!', 'Bir saniye, şu kuşu çizmeden kaçmasın.'],
      home: ['Odam boya kokuyor, annem kızıyor.', 'Bugünkü eskizlere bakıyorum.'],
      about: ['göl kenarında resim yapıyor', 'resimlerini şehirde sergilemek istiyor'],
    },
    react: { love: 'Bu renkler! Tam ilham kaynağı! Çok teşekkürler!', like: 'Ooo, bunu çizebilirim. Sağ ol!', neutral: 'Teşekkürler!', hate: 'Hmm, bu pek ilham verici değil...' },
  },
  kemal: {
    n: 'Hancı Kemal', role: 'Hanın sahibi · Gül\'ün eşi', fam: ['gul'],
    look: { shirt: '#f6f0e2', hair: '#2a1d14', beard: 1, apron: '#8a3a2a', pants: '#3a3a44', skin: '#d9a06e' },
    sched: [[0, 'in_inn', 13, 9, 0], [480, 'town', 33, 23, 2], [660, 'in_inn', 5, 3, 0], [1380, 'in_inn', 13, 9, 0]],
    loves: ['kofte', 'pumpkin', 'gmilk'], likes: ['potato', 'corn', 'mushroom', 'f_levrek'], hates: ['stone'],
    wishes: [['potato', 4], ['corn', 3], ['mushroom', 3], ['egg', 4]], gifts: ['kofte', 2],
    lines: {
      low: ['Hoş geldin yolcu! Hanımıza buyur. Çay, çorba, börek, köfte... Ne istersen!', 'Yorgun düştüysen bir çorba iç, enerjin yerine gelir.', 'Akşamları burası çok kalabalık olur, herkes gelir.', 'Hanın kapısı 12:00\'den gece yarısına kadar açık.'],
      mid: ['Karım Gül mutfağın kraliçesidir. Köftesinin sırrını bana bile söylemez!', 'Mert her akşam gelir, iki çorba içer, hahaha.', 'Rıza ağabey balık hikayelerini anlatmaya başladı mı kimse duramaz.', 'Senin çiftliğinden patates alsam mı? Gül çok beğendi.'],
      high: ['Sana özel masamız hep hazır, dostum.', 'Bu han dedemden kaldı. Senin gibi müşterilerle yaşıyor.', 'Bir akşam gel, Can gitar Emre kaval çalsın, şenlik yapalım!'],
      work: ['Bardaklar bitmiyor ki, hep yıkıyorum!', 'Çaylar taze demlendi, ister misin?'],
      home: ['Han kapandı, artık dinlenme vakti.', 'Bugünkü hesabı topluyorum.'],
      about: ['handa en güzel çayı demler', 'herkesin derdini dinler'],
    },
    react: { love: 'Vay be! Bunu menüye ekleyeceğim, sağ ol!', like: 'Güzel bir hediye, teşekkürler dostum.', neutral: 'Sağ ol.', hate: 'Taş mı? Hanın kapısına dayarım bari...' },
  },
  gul: {
    n: 'Aşçı Gül', role: 'Hanın aşçısı · Kemal\'in eşi', fam: ['kemal'],
    look: { g: 'f', shirt: '#e8a030', hair: '#5a2a1a', hs: 'bun', apron: '#ffffff', pants: '#8a3a2a', dress: 1, skin: '#e8b688' },
    sched: [[0, 'in_inn', 16, 9, 0], [420, 'in_inn', 11, 3, 0], [840, 'town', 24, 21, 2], [960, 'in_inn', 11, 3, 0], [1380, 'in_inn', 16, 9, 0]],
    loves: ['herb', 'straw', 'milk'], likes: ['egg', 'potato', 'carrot', 'berry', 'duckegg'], hates: ['f_balon'],
    wishes: [['herb', 3], ['egg', 3], ['carrot', 5], ['milk', 2]], gifts: ['borek', 2],
    lines: {
      low: ['Mutfakta çok iş var ama sana bir merhaba diyecek vaktim var!', 'Börek yaptım, tadına bakmak ister misin? Kemal\'den al!', 'Taze sebze getirirsen yemekler daha da güzel olur.', 'Kekik her yemeğe yakışır, unutma!'],
      mid: ['Kemal hesap tutmayı bilmez, hep ben düzeltiyorum.', 'Doktor Selin\'e çorba götürüyorum, çok çalışıyor kadıncağız.', 'Ayşe ile tarif değiş tokuşu yapıyoruz. Annesinin börek tarifini istedim!', 'Elif mutfağa gelip kurabiye çalıyor, hah!'],
      high: ['Sana kendi tarifimi öğreteyim mi? Kimseye söyleme ama!', 'Sen artık ailemizden birisin, sofram sana hep açık.', 'Senin getirdiğin sebzelerle yaptığım yemekler en çok beğenilenler!'],
      work: ['Tencereler fokur fokur, kokuyu duydun mu?', 'Çorbanın tuzu tamam mı, tadına bakar mısın?'],
      home: ['Ayaklarım şişti, bütün gün ayaktaydım.', 'Yarın ne pişirsem diye düşünüyorum.'],
      about: ['kasabanın en güzel köftesini yapar', 'mutfakta sihir gibi işler çıkarır'],
    },
    react: { love: 'Ah! Tam da yemeğe lazımdı! Çok teşekkürler canım!', like: 'Bunu güzel bir yemekte kullanırım, sağ ol!', neutral: 'Teşekkürler!', hate: 'Bu mutfağa girmez, kusura bakma!' },
  },
};
const HEART = 100, MAXF = 1000;
const GREET = {
  morning: ['Günaydın!', 'Hayırlı sabahlar!', 'Erkencisin bugün!', 'Sabahın bu saatinde ne güzel insan!'],
  noon: ['İyi günler!', 'Merhaba!', 'Selam!', 'Ooo, kimler gelmiş!'],
  evening: ['İyi akşamlar!', 'Akşam oldu bile...', 'Günün nasıl geçti?'],
  night: ['Bu saatte mi dolaşıyorsun?', 'Geç oldu, sen de yorulmuşsundur.'],
};
const WEEK = ['Pazartesi... haftanın en uzun günü.', 'Salı günleri dükkana taze ürün gelir.', 'Haftanın ortası oldu bile!', 'Perşembe akşamları meydan çok kalabalık olur.', 'Cuma! Hafta sonu geliyor.', 'Cumartesi, herkes biraz tembel bugün.', 'Pazar günü bile mi çalışıyorsun? Biraz dinlen!'];
const AGAIN = ['Yine mi sen? Hoş geldin!', 'Bir şey mi unuttun?', 'Bugün çok konuştuk, hahaha.', 'Seni gördükçe seviniyorum.', 'Ee, başka ne var ne yok?'];
const SEASON_TALK = [
  ['İlkbahar geldi, her yer çiçek açtı!', 'Bahar havası insana iyi geliyor.', 'Tohum ekmenin tam zamanı, havuç ve çilek dikmeyi unutma!', 'Kuşlar yine şakımaya başladı, duydun mu?'],
  ['Bu sıcakta tarlada çalışmak zor olmalı, bol su iç!', 'Yaz akşamları gölde serinlemek gibisi yok.', 'Karpuzun en tatlısı yazın olur!', 'Domatesler kızardı mı? Gül salata yapmak istiyor.'],
  ['Yapraklar sararmaya başladı, ne güzel.', 'Sonbaharda ormanda mantar ve fındık bol olur.', 'Balkabağı mevsimi geldi!', 'Hava serinledi, kalın bir şeyler giy.'],
  ['Brrr, çok soğuk! Sıkı giyin.', 'Kar yağınca kasaba masal gibi oluyor.', 'Kışın tarla dinlenir, sen de biraz dinlen.', 'Ormanda karın altından kardelen çıkıyormuş, gördün mü?'],
];
const WEATHER_TALK = {
  sun: ['Hava ne güzel, değil mi?', 'Güneş yüzünü gösterdi, keyfim yerinde!'],
  rain: ['Yağmur yağıyor, bugün tarlanı sulamana gerek yok!', 'Şemsiyesiz çıkmışsın, sırılsıklam olacaksın!', 'Yağmurlu günlerde balıklar daha iyi vurur derler.'],
  storm: ['Bu fırtınada dışarıda ne işin var?', 'Gök gürültüsünden korkuyorum açıkçası...', 'Şimşek çakınca pencereden uzak dur!'],
  snow: ['Kar tanelerine bak, hepsi farklı!', 'Elif kardan adam yapmak istiyor.', 'Soba başında çay içmenin tam zamanı.'],
  wind: ['Rüzgâr şapkamı uçuracak!', 'Böyle rüzgârlı günlerde yapraklar dans ediyor.'],
};
const GOSSIP_IN = ['Biliyor musun, ', 'Duydun mu? ', 'Aramızda kalsın, ', 'Ha bu arada, ', ''];

// ---- Host tarafı ----
function schedIdx(d, t) { let i = 0; for (let j = 0; j < d.sched.length; j++) if (d.sched[j][0] <= t) i = j; return i; }
function npcHome(id, s) { const e = NPCS[id].sched[0]; Object.assign(s, { map: e[1], x: e[2] + .5, y: e[3] + .5, rx: e[2] + .5, ry: e[3] + .5, dir: 0, moving: 0, si: -1, legs: [], path: [], wait: 0, arrived: false }); }
function ensureNpcState() {
  W.npcs = W.npcs || {}; W.friend = W.friend || {}; W.talked = W.talked || {}; W.gifted = W.gifted || {}; W.lastLine = W.lastLine || {};
  for (const id in NPCS) if (!W.npcs[id] || !MAPS[W.npcs[id].map]) { W.npcs[id] = {}; npcHome(id, W.npcs[id]); }
  if (!W.wish || Object.values(W.wish).some(w => !w.exp)) W.wish = {};
  if (!Object.keys(W.wish).length) rollWishes();
}
// ilan panosu: aynı anda en fazla 4 ilan; süresi dolan ya da tamamlanan ilan yenisiyle değişir
const WISH_MAX = 4;
function rollWishes() {
  W.wish = W.wish || {};
  for (const [id, w] of Object.entries(W.wish)) if (!NPCS[id] || W.day > w.exp || (w.done && W.day > w.doneDay)) delete W.wish[id];
  const want = Math.min(WISH_MAX, Math.max(Object.keys(W.wish).length, ri(2, WISH_MAX)));
  const pool = Object.keys(NPCS).filter(id => !W.wish[id] && NPCS[id].wishes && NPCS[id].wishes.length);
  while (Object.keys(W.wish).length < want && pool.length) {
    const id = pool.splice(ri(0, pool.length - 1), 1)[0], d = NPCS[id], [item, n] = d.wishes[ri(0, d.wishes.length - 1)];
    if (!IT[item]) continue; const len = ri(2, 4); W.wish[id] = { item, n, done: 0, day: W.day, exp: W.day + len - 1 };
  }
}
function npcNewDay() { rollWishes(); for (const id in NPCS) npcHome(id, W.npcs[id]); }
function planTo(s, e) {
  const route = mapRoute(s.map, e[1]) || [];
  s.legs = route.map(w => ({ x: w.x, y: w.y, warp: { to: w.to, ax: w.tx, ay: w.ty } }));
  s.legs.push({ x: e[2], y: e[3] }); s.path = []; s.arrived = false;
}
function npcUpdate(dt) {
  const now = Date.now();
  for (const [id, d] of Object.entries(NPCS)) {
    const s = W.npcs[id]; let idx = schedIdx(d, W.time), e = d.sched[idx];
    if (id === 'ahmet' && W.build && W.time >= 540 && W.time < 960) { idx = 100; if (W.build.b === 'house') e = [0, 'farm', 23, 10, 0]; else { const p = PLOTS[W.build.b]; e = [0, 'farm', p.x - 1, p.y - 1, 0]; } }
    if (badWeather() && idx !== 100 && id !== 'riza' && MAPS[e[1]] && !MAPS[e[1]].indoor) { idx = 200; e = d.sched[0]; }
    s.work = idx === 100 && !s.path.length && !s.legs.length && s.map === 'farm' ? 1 : 0; if (s.work) s.dir = 2;
    if (idx !== s.si) { s.si = idx; planTo(s, e); }
    s.moving = 0;
    if (s.talk && s.talk > now) continue;
    if (s.path.length) {
      const [tx, ty] = s.path[0], dx = tx - s.x, dy = ty - s.y, dist = Math.hypot(dx, dy), sp = 2.4 * dt;
      if (dist <= sp) { s.x = tx; s.y = ty; s.path.shift(); }
      else { s.x += dx / dist * sp; s.y += dy / dist * sp; s.moving = 1; s.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
      continue;
    }
    if (s.legs.length) {
      const L = s.legs[0];
      if (s.arrived) {
        s.legs.shift(); s.arrived = false;
        if (L.warp) { const from = s.map; s.map = L.warp.to; s.x = L.warp.ax + .5; s.y = L.warp.ay + .5; s.rx = s.x; s.ry = s.y; s.fx = Date.now(); if (typeof me !== 'undefined' && (me.map === s.map || me.map === from) && (MAPS[s.map].indoor || MAPS[from].indoor) && Math.hypot(me.x - s.x, me.y - s.y) < 12) sfx('door', .6); }
        else { s.wait = 1 + Math.random() * 3; s.dir = 0; }
      } else { s.path = findPath(MAPS[s.map], Math.floor(s.x), Math.floor(s.y), L.x, L.y); s.arrived = true; }
      continue;
    }
    if (e[4] > 0 && (s.wait -= dt) <= 0) {
      s.wait = 3 + Math.random() * 5;
      const tx = e[2] + ri(-e[4], e[4]), ty = e[3] + ri(-e[4], e[4]), m = MAPS[s.map];
      if (walkableFor(m, tx, ty) && Math.hypot(tx - s.x, ty - s.y) < e[4] * 2 + 2) s.path = findPath(m, Math.floor(s.x), Math.floor(s.y), tx, ty).slice(0, 12);
    }
  }
}
function npcAsleep(id) { const s = W.npcs[id], d = NPCS[id]; return (W.time >= 1320 || W.time < 330) && s.map === d.sched[0][1] && !s.moving && !(s.legs && s.legs.length) && !(s.path && s.path.length); }
// uyuyan köylüye evindeki yataklardan birini ayır (yatak, çift kişilik yatakta iki yer)
function npcBedSpot(id) {
  const home = NPCS[id].sched[0][1], m = MAPS[home]; if (!m) return null;
  if (!m._beds) { m._beds = []; for (const p of m.props) { if (p.k === 'bed') m._beds.push([p.x * T + 8, (p.y - 1) * T]); if (p.k === 'bed2') m._beds.push([p.x * T + 9, (p.y - 1) * T], [p.x * T + 23, (p.y - 1) * T]); } }
  const mates = Object.keys(NPCS).filter(k => NPCS[k].sched[0][1] === home), i = mates.indexOf(id);
  return m._beds[i] || null;
}
const hearts = pts => Math.floor((pts || 0) / HEART);
const pick = a => a[Math.floor(Math.random() * a.length)];

// Çeşitli konuşma üretici
function talkLine(id, pname, h, again) {
  const d = NPCS[id], s = W.npcs[id], t = W.time, L = d.lines, home = s.map === d.sched[0][1];
  const greet = pick(t < 660 ? GREET.morning : t < 1020 ? GREET.noon : t < 1260 ? GREET.evening : GREET.night);
  if (again && Math.random() < .5) return pick(AGAIN);
  const pool = [...L.low];
  if (h >= 3) pool.push(...L.mid, ...L.mid); if (h >= 6) pool.push(...L.high, ...L.high);
  if (home) pool.push(...L.home); else pool.push(...L.work);
  pool.push(WEEK[(W.day - 1) % 7], pick(SEASON_TALK[seasonOf(W.day)]), pick(SEASON_TALK[seasonOf(W.day)]), pick(WEATHER_TALK[W.weather || 'sun']));
  // dedikodu: önce aile, sonra herkes
  const others = Object.keys(NPCS).filter(k => k !== id), famPick = (d.fam || []).length && Math.random() < .6 ? pick(d.fam) : pick(others);
  pool.push(`${pick(GOSSIP_IN)}${NPCS[famPick].n.replace(/^(Usta|Doktor|Ressam|Çoban|Ormancı|Madenci|Demirci|Balıkçı|Muhtar) /, '')} ${pick(NPCS[famPick].lines.about)}.`);
  // çiftlik yorumları
  const an = W.animals.length, soil = Object.keys(W.soil).length;
  if (W.day <= 3) pool.push('Kasabaya alışabildin mi? İlk günler hep zordur.');
  if (an) pool.push(`${an} hayvanın olmuş duydum, maşallah! Onlara iyi bak.`);
  if (soil > 25) pool.push('Tarlan gittikçe büyüyor, herkes konuşuyor!');
  if (W.money > TL(500)) pool.push('İşlerin iyi gidiyor galiba, yüzün gülüyor!');
  if (W.built && W.built.coop) pool.push('Kümesin çok güzel olmuş, Ahmet usta iyi iş çıkarmış.');
  if (W.built && W.built.barn) pool.push('Ahırın da varmış artık. Gerçek bir çiftçi oldun!');
  const key = pname + '|' + id, lastSet = W.lastLine[key] || [];
  let cand = pool.filter(l => !lastSet.includes(l)); if (!cand.length) cand = pool;
  const line = pick(cand);
  W.lastLine[key] = [line, ...lastSet].slice(0, 6);
  return /^(Merhaba|Selam|Hey|Ah,|Hoş geldin|Günaydın|Kasabamıza|Ormanıma|Şşş|Ocağın)/.test(line) ? line : `${greet} ${line}`;
}
function npcAction(pid, a, r) {
  const d = NPCS[a.npc], s = W.npcs[a.npc]; if (!d || !s) return;
  const p = pid === 'host' ? me : others[pid]; const pname = (p && p.name) || 'Çiftçi';
  const fr = W.friend[pname] || (W.friend[pname] = {}), key = pname + '|' + a.npc, before = fr[a.npc] || 0;
  const addF = n => { fr[a.npc] = Math.max(0, Math.min(Math.max(heartCap(pname, a.npc), fr[a.npc] || 0), (fr[a.npc] || 0) + n)); };
  s.talk = Date.now() + 4500;
  if (p) { const dx = p.x - s.x, dy = p.y - s.y; s.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
  const wish = W.wish && W.wish[a.npc], h = hearts(before);
  const add = (id, n) => { r.give[id] = (r.give[id] || 0) + n; };
  let text;
  if (a.k === 'talk') {
    const again = W.talked[key] === W.day;
    if (!again) { W.talked[key] = W.day; addF(15); }
    if (npcAsleep(a.npc)) text = pick(['Zzz... Ha? Gecenin bu saatinde mi? Yarın konuşalım...', 'Mmm... uykum var evlat, sabah gel...', 'Zzz... (derin uykuda, horluyor)']);
    else {
      text = romanceTalk(a.npc, pname, talkLine(a.npc, pname, h, again));
      if (isBday(a.npc)) text = '🎂 Bugün benim doğum günüm! ' + text;
      heartCheck(pname, a.npc, fr[a.npc] || 0, r);
      if (a.npc === 'ahmet' && W.build) text = `${W.build.b === 'house' ? 'Evinin tadilatı' : PLOTS[W.build.b].n + ' inşaatı'} sürüyor! ${W.build.left} gün sonra bitecek. Her sabah çalışmaya geliyorum.`;
    }
  } else {
    const item = a.item, it = IT[item], rg = romanceGift(pname, a, add, fr);
    if (rg) text = rg;
    else if (!it || !it.sell) return;
    else if (wish && !wish.done && wish.item === item) {
      if ((a.have || 0) >= wish.n) {
        const pay = it.sell * wish.n * 3 + TL(50); add(item, -wish.n); W.money += pay; quotaEarn(pay); wish.done = 1, wish.doneDay = W.day; addF(60);
        text = pick([`Harikasın! Tam da bunu arıyordum. Al bakalım, ${fmtTL(pay)} senin! 🙏`, `Aaa, getirmişsin! Çok teşekkürler, ${fmtTL(pay)} senin.`, `Sen bir tanesin! Şu ${fmtTL(pay)} senin, hak ettin.`]);
      } else text = `Bana ${wish.n} tane ${it.n} lazım, sende ${a.have || 0} tane var. Biraz daha bulabilir misin?`;
    } else if (W.gifted[key] === W.day) text = pick(['Bugün zaten bir hediye verdin, çok naziksin! Yarın yine gel.', 'Bu kadar hediyeyi hak etmiyorum, yarın görüşelim!']);
    else {
      W.gifted[key] = W.day; add(item, -1);
      const kind = d.loves.includes(item) ? 'love' : d.likes.includes(item) ? 'like' : d.hates.includes(item) ? 'hate' : 'neutral';
      addF({ love: 80, like: 45, neutral: 20, hate: -25 }[kind] * (isBday(a.npc) ? (kind === 'hate' ? 2 : 8) : 1));
      text = d.react[kind] + (isBday(a.npc) ? '\n\n🎂 Doğum günümü hatırladın! Çok mutlu oldum!' : '');
    }
  }
  const nh = hearts(fr[a.npc]);
  if (nh > h && nh % 2 === 0 && d.gifts) { add(d.gifts[0], d.gifts[1]); text += `\n\n🎁 ${d.n} sana ${d.gifts[1]} ${IT[d.gifts[0]].n} hediye etti! (${nh} kalp)`; }
  else if (nh > h) text += `\n\n❤️ ${d.n} ile arkadaşlığın ${nh} kalp oldu!`;
  r.dlg = { npc: a.npc, text, pts: fr[a.npc] || 0 }; r.ok = true;
}

// ---- İstemci tarafı ----
function npcAt(f) {
  if (!W.npcs) return null;
  for (const [id, s] of Object.entries(W.npcs)) {
    if (s.map !== me.map || !NPCS[id]) continue;
    const x = s.rx ?? s.x, y = s.ry ?? s.y;
    if (Math.abs(x - (f.x + .5)) < .8 && Math.abs(y - (f.y + .5)) < .9) return id;
  }
  return null;
}
let dlg = null;
function showDialog(d) {
  const def = NPCS[d.npc]; if (!def) return;
  dlg = { text: d.text, shown: 0, t: 0 };
  $('dlgName').textContent = def.n; $('dlgRole').textContent = def.role;
  const h = hearts(d.pts), hb = $('dlgHearts'); hb.innerHTML = '';
  for (let i = 0; i < 10; i++) { const s = document.createElement('span'); s.textContent = i < h ? '♥' : '♡'; s.className = i < h ? 'on' : ''; hb.appendChild(s); }
  const pc = $('dlgPortrait'), g = pc.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, pc.width, pc.height);
  g.fillStyle = '#cfe9f7'; g.fillRect(0, 0, pc.width, pc.height); g.fillStyle = '#9fd17a'; g.fillRect(0, 70, pc.width, 26);
  g.drawImage(charSpr(def.look, 0, 0), 0, 0, 32, 34, 0, 0, 96, 102);
  $('dlgText').textContent = ''; $('dlg').classList.remove('hidden');
}
function dialogTick(dt) {
  if (!dlg || dlg.shown >= dlg.text.length) return;
  dlg.t += dt * 55; const n = Math.min(dlg.text.length, Math.floor(dlg.t));
  if (n !== dlg.shown) { dlg.shown = n; $('dlgText').textContent = dlg.text.slice(0, n); }
}
function dialogAdvance() {
  if (!dlg) return false;
  if (dlg.shown < dlg.text.length) { dlg.shown = dlg.text.length; dlg.t = 1e9; $('dlgText').textContent = dlg.text; }
  else { dlg = null; $('dlg').classList.add('hidden'); }
  return true;
}
function friendsHTML() {
  const fr = (W.friend && W.friend[me.name]) || {};
  return FAMILIES.map(f => `<div class="famHead">🏠 ${f.n}</div>` + f.ids.map(id => {
    const d = NPCS[id], h = hearts(fr[id]), w = W.wish && W.wish[id];
    return `<div class="frRow"><b>${d.n}</b><span class="hearts">${'♥'.repeat(h)}<i>${'♡'.repeat(10 - h)}</i></span><small>${d.role}${w && !w.done ? ` · ❗ İstek: ${w.n} ${IT[w.item].n}` : ''}</small></div>`;
  }).join('')).join('');
}
