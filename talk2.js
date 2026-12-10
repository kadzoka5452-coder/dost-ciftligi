'use strict';
/* =========================================================
   Sohbet: köylülerle istediğin kadar konuşabilirsin.
   - Günün ilk sohbeti arkadaşlık puanı getirir (eskisi gibi).
   - Köylü konuşunca kutuda konu seçenekleri çıkar:
     Sohbet et · Nasılsın? · Ne var ne yok? · Hoşça kal
   - Her köylünün kendine has konuşma tarzı (STYLE): selamlaşması,
     hâl hatır sorunca verdiği cevaplar, dedikoduya girişi,
     vedalaşması ve ağzı. Aynı gün ikinci kez konuşunca yeniden
     "Merhaba!" demezler, kaldıkları yerden devam ederler.
   ========================================================= */
// hi: günün ilk selamı · re: aynı gün yeniden konuşunca · how: "Nasılsın?" · cl: yakın dostlara ek
// bye: vedalaşma · gos: dedikodu girişi · tic: ağız (genel sözlerin başına) · rq: rica girişi · {ad}: oyuncunun adı
const STYLE = {
  fatma: {
    hi: ['Ay {ad}, hoş geldin evladım! Gel gel, ayakta kalma.', 'Kuzum benim! Ben de tam seni düşünüyordum.', 'Aaa, bak kim gelmiş! Yüzün gözün gülüyor bugün.', 'Gel bakalım evladım, anlat, neler yaptın?'],
    re: ['Yine mi geldin kuzum? İyi ettin.', 'Bir şey mi unuttun evladım?', 'Ay, dur gitme, aklıma bir şey geldi.'],
    how: ['İyiyim evladım, dizlerim biraz sızlıyor ama kim takar. Sen nasılsın, yemek yiyor musun?', 'Ay sorma, sabahtan beri tezgahın başındayım. Ama şikâyet yok, çok şükür.', 'Bomba gibiyim kuzum! Bu yaşta bomba gibi olmak da kolay değil ha.', 'Elif sabah sabah boynuma sarıldı, bütün gün keyfim yerinde.'],
    cl: ['Sen geldin ya, daha iyi oldum evladım.', 'Sen bu köyün torunu oldun artık, biliyorsun değil mi?'],
    bye: ['Hadi git bakalım, ama akşam sıcak bir şey ye, tamam mı?', 'Yolun açık olsun kuzum. Yine gel, kapım açık.', 'Git git, işlerin var biliyorum. Ama unutma beni.'],
    gos: ['Aman kimseye söyleme ama ', 'Ay, duydun mu evladım? ', 'Bak bu aramızda kalacak: '], tic: ['Ay evladım, ', 'Aman kuzum, '], rq: 'Kuzum, senden bir ricam var: ',
  },
  riza: {
    hi: ['Hm. Gel otur.', 'Selam. Sessiz ol, balık var.', '{ad}. Hoş geldin.', 'Göl bugün sakin. Sen de öyle ol.'],
    re: ['Yine sen.', 'Hm? Söyle.', 'Gitmedin mi?'],
    how: ['İyiyim. Göl iyi, ben iyi.', 'Bel ağrıyor. Yaş. Geçer.', 'Sabah üç sazan. Fena değil.', 'Ne olayım. Oturuyorum, bekliyorum. Balıkçılık bu.'],
    cl: ['Senin gelişin iyi geliyor. Söylemem ama.', 'Otur biraz. Konuşmasak da olur.'],
    bye: ['Hadi. Yolun açık olsun.', 'Hm. Görüşürüz.', 'Oltan hep gergin olsun.'],
    gos: ['Laf taşımam ama ', 'Göl her şeyi duyar. ', 'Hm. '], tic: ['Hm. ', 'Neyse. '], rq: 'Bir şey lazım. ',
  },
  mert: {
    hi: ['Heyy {ad}! Gel buraya dostum!', 'Vay, kimleri görüyorum! Madenden mi geliyorsun? Yüzün kapkara değil, hahaha!', 'Dostum! Tam zamanında geldin, sıkılıyordum.', 'Ooo, benim en sevdiğim çiftçi! Ne haber?'],
    re: ['Yine mi sen? Hahaha, gel bakalım!', 'Dur dur, bir fıkra daha anlatacağım!', 'Ne o, beni özledin mi dostum?'],
    how: ['Turp gibiyim dostum! Bugün iki bakır damarı buldum, daha ne olsun!', 'Kollarım koptu ama keyfim yerinde, hahaha!', 'Zeynep bana gülümsedi bugün. Yani harika bir gün!', 'Biraz toz yuttum ama madenci tozdan korkmaz!'],
    cl: ['Senin gibi bir dostla dertler hafifliyor, ciddiyim.', 'Gel bir gün birlikte inelim, iki kazma bir kazmadan iyidir!'],
    bye: ['Hadi dostum, kazman keskin olsun!', 'Görüşürüz! Taşa dikkat, başına düşmesin, hahaha!', 'Kolay gelsin dostum! Akşam handa bir çay?'],
    gos: ['Dostum, sana bir şey anlatayım: ', 'Hahaha, bunu duyunca güleceksin: ', 'Kimseye söyleme ama '], tic: ['Vay be dostum, ', 'Hahaha, '], rq: 'Dostum, bir iyilik yapar mısın? ',
  },
  zeynep: {
    hi: ['Selam.', '{ad}. Gel.', 'Ocak yanıyor, uzak dur. Ne istiyorsun?', 'Hm. Hoş geldin.'],
    re: ['Yine mi?', 'Söyle.', 'Kısa tut, demir soğuyor.'],
    how: ['İyiyim. İş çok.', 'Yorgunum ama iş bitince geçer.', 'Fena değil. Mert yine gürültü yapıyor.', 'Bugün iyi bir bıçak dövdüm. Memnunum.'],
    cl: ['Seninle konuşmak... fena değil.', 'Kimseye söyleme ama sana güveniyorum.'],
    bye: ['Git. İşin var.', 'Görüşürüz.', 'Aletlerine iyi bak.'],
    gos: ['Dedikodu sevmem ama ', 'Duydum ki ', 'Söyleyeyim: '], tic: ['Hm. ', 'Bak. '], rq: 'Bir şeye ihtiyacım var. ',
  },
  ahmet: {
    hi: ['Selam komşu! Atölyeden yeni çıktım, ellerim talaş.', 'Ooo {ad}! Gel, bir soluklan.', 'Hoş geldin komşu. İşler nasıl, çatı akıtmıyor ya?', 'Merhaba usta! Şaka şaka, usta benim, hahaha.'],
    re: ['Yine sen komşu! Bir şey mi lazım?', 'Ne oldu, bir yer mi bozuldu?', 'Söyle bakalım komşu.'],
    how: ['İyiyim komşu, tezgahta iş bitmiyor ama alışkınız.', 'Sırtım biraz tutuldu, kalas taşımaktan. Geçer.', 'Can yine gitarla beni uyutmadı ama olsun, iyiyim.', 'Bugün güzel bir kapı yaptım. Usta işi!'],
    cl: ['Senin gibi çalışkan komşu az bulunur, gurur duyuyorum.', 'Bir gün sana bedavaya bir şey yapacağım, kimseye söyleme.'],
    bye: ['Hadi kolay gelsin komşu!', 'Görüşürüz, bir şey lazım olursa atölye orada.', 'İyi çalışmalar! Ölç, biç, sonra kes, unutma.'],
    gos: ['Komşu, laf aramızda: ', 'Atölyede duydum: ', 'Biliyor musun komşu, '], tic: ['Komşu, ', 'Bak usta, '], rq: 'Komşu, senden bir ricam var: ',
  },
  ayse: {
    hi: ['Merhaba {ad}! Seni görmek ne güzel.', 'Ah, hoş geldin! Ders hazırlıyordum, biraz mola iyi gelir.', 'Selam! Bugün biraz yorgun görünüyorsun, iyi misin?', 'Hoş geldin. Biliyor musun, tam senden bahsediyorduk.'],
    re: ['Bir şey mi sormak istedin?', 'Aklına bir soru mu geldi?', 'Tekrar merhaba!'],
    how: ['İyiyim, teşekkür ederim. Çocuklar bugün çok uslu, bu da bir mucize.', 'Biraz yorgunum aslında. Öğretmenlik sabır ister, bende de sabır azaldı bugün.', 'İyiyim. Akşam bir kitap okuyacağım, sadece onu düşünüyorum.', 'Annem yine çorba göndermiş. İyiyim yani, tok ve mutlu.'],
    cl: ['Seninle konuşunca kafam dağılıyor, iyi ki varsın.', 'Elif seni çok seviyor, biliyorsun değil mi? Ben de.'],
    bye: ['Görüşürüz! Kendine iyi bak.', 'Hoşça kal. Yine uğra, olur mu?', 'İyi günler! Bir şey öğrenmek istersen okul açık.'],
    gos: ['Aslında kimseye söylememem lazım ama ', 'Biliyor musun, ', 'Okulda çocuklar anlattı: '], tic: ['Aslında ', 'Biliyor musun, '], rq: 'Senden küçük bir ricam olacak: ',
  },
  elif: {
    hi: ['{ad}! {ad}! Geldin! Gel bak ne buldum!', 'Yaşasın, sen geldin! Bugün çok sıkıldım ya!', 'Merhabaa! Tavukların nasıl? Civciv çıktı mı?', 'Ayy, seni görünce çok sevindim!'],
    re: ['Yine mi sen? Yaşasın!', 'Gitme ya, daha anlatacaklarım var!', 'Bir şey daha söyleyeyim mi?'],
    how: ['Çok iyiyim! Bugün bir kurbağa yakaladım, sonra bıraktım ama!', 'Biraz kızgınım, Can abim gitarını ellettirmiyor. Ama sen geldin, geçti!', 'Süperim! Annem yarın okulda resim yapacağız dedi!', 'Karnım aç ama iyiyim! Anneannem kurabiye yapıyor!'],
    cl: ['Sen benim en sevdiğim büyüğümsün, söz mü kimseye söylemeyeceksin?', 'Büyüyünce senin gibi olacağım!'],
    bye: ['Bay bay! Yarın da gel, söz mü?', 'Görüşürüz! Tavuklarına benden selam söyle!', 'Hoşça kal! Giderken bana el salla ama!'],
    gos: ['Sana bir sır vereyim mi? ', 'Biliyor musun ne oldu? ', 'Kimseye söyleme ama '], tic: ['Biliyor musun, ', 'Ya, '], rq: 'Bana bir şey getirir misin, lütfen lütfen lütfen? ',
  },
  can: {
    hi: ['Ooo, selam! N\'aber?', 'Hey {ad}! Tam yeni bir riff çalıyordum.', 'Selam! Valla seni görmek iyi oldu, sıkıntıdan patlıyordum.', 'Naber? Bugün efsane bir gün, hissediyorum.'],
    re: ['Yine sen! Takılıyoruz yani, güzel.', 'Ne var ne yok?', 'Hee, söyle.'],
    how: ['Valla iyiyim. Yeni bir şarkı yazıyorum, nakarat hâlâ yok ama.', 'Sıkıldım biraz. Bu köyde konser yok, sahne yok... Ama iyiyim yani.', 'Efsaneyim! Kaan abi bugün bana yeni bir akor öğretti.', 'Babam yine "gitar ekmek getirmez" dedi. Neyse, iyiyim.'],
    cl: ['Sen bu köydeki tek havalı insansın, ciddiyim.', 'İlk konserimde en önde sen olacaksın, tamam mı?'],
    bye: ['Hadi görüşürüz! Rock and roll!', 'Kaçtım ben, Kaan abi bekliyor. Görüşürüz!', 'Takıl sen, görüşürüz!'],
    gos: ['Valla bak, ', 'Bunu duydun mu? ', 'Aramızda kalsın ama '], tic: ['Valla ', 'Ya bak, '], rq: 'Bana bir iyilik yapar mısın? ',
  },
  hasan: {
    hi: ['Ah, sayın {ad}! Hoş geldiniz, buyurun.', 'İyi günler genç çiftçimiz. Köyümüz sizinle güzel.', 'Merhaba efendim. Muhtarlık olarak sizi görmekten memnuniyet duyarız.', 'Ooo, köyümüzün gururu! Buyurun, buyurun.'],
    re: ['Başka bir talebiniz mi var?', 'Buyurun efendim, dinliyorum.', 'Bir dilekçeniz mi var?'],
    how: ['Gayet iyiyim, teşekkür ederim. Bugün üç evrak imzaladım, verimli bir gün.', 'İyiyim efendim. Köyün dertleri bitmez ama muhtar yılmaz.', 'Biraz yorgunum. Toplantılar, tutanaklar... Ama görev görevdir.', 'Çok şükür iyiyim. Yeğenim Deniz bugün beni ziyaret etti, keyfim yerinde.'],
    cl: ['Size bir sır vereyim: köyde en güvendiğim kişilerdensiniz.', 'Bu köy sizin gibi gençlerle ayakta kalacak, tutanağa geçsin.'],
    bye: ['İyi günler efendim, işlerinizde başarılar.', 'Görüşmek üzere. Muhtarlığın kapısı her zaman açık.', 'Hoşça kalın. Köyümüz için çalışmaya devam!'],
    gos: ['Resmî olarak söyleyemem ama ', 'Kayıtlara göre ', 'Muhtarlığa gelen duyumlara göre '], tic: ['Efendim, ', 'Bilginize, '], rq: 'Muhtarlık olarak bir ricamız var: ',
  },
  selim: {
    hi: ['Gel yavrum, gel. Otur şöyle.', 'Hoş geldin evlat. Rüzgâr seni getirdi.', '{ad}... Ağaçlar senin geleceğini söyledi.', 'Selam olsun yavrum. Yorulmuşsun, biraz dinlen.'],
    re: ['Yine geldin yavrum. Güzel.', 'Söyle evlat, dinliyorum.', 'Aklında bir şey mi var?'],
    how: ['İhtiyar çınar gibiyim yavrum. Dallar kurudu ama kök sağlam.', 'İyiyim. Sabah bir baykuş gördüm, iyiye işarettir.', 'Kemiklerim sızlıyor, yağmur geliyor demek. Ama gönlüm iyi.', 'Emre uğradı bugün. Çocuk büyümüş de haberim yok. İyiyim yavrum.'],
    cl: ['Sende dedenin sabrı var. Bu beni mutlu ediyor.', 'Sen bu ormanın dostusun artık yavrum.'],
    bye: ['Yolun açık olsun yavrum. Orman seninle.', 'Git evlat. Ama ağaçlara selam vermeyi unutma.', 'Hadi bakalım. Acele eden ağaç meyve vermez, yavaş git.'],
    gos: ['Rüzgâr fısıldadı ki ', 'Orman konuşur yavrum, dinlersen: ', 'Eskiler derdi ki... neyse. '], tic: ['Yavrum, ', 'Evlat, '], rq: 'Yavrum, ihtiyarın bir ricası var: ',
  },
  emre: {
    hi: ['Ş-şey... merhaba.', 'Ah, sen misin? Selam...', 'Merhaba {ad}... koyunlar seni sevdi galiba.', 'Selam... ben de tam... şey, neyse.'],
    re: ['Ş-şey... bir şey mi vardı?', 'Yine mi... yani, hoş geldin.', 'Hı? Ha, sen...'],
    how: ['İyiyim... sanırım. Koyunlar iyiyse ben de iyiyim.', 'Şey... biraz utanıyorum ama iyiyim. Sorduğun için sağ ol.', 'Bugün bir kuzu doğdu. Çok mutluyum... gerçekten.', 'Biraz yorgunum. Dağda rüzgâr çok... ama iyiyim.'],
    cl: ['Seninle konuşmak... kolay. Başkalarıyla öyle değil.', 'Sen... iyi bir insansın. Bunu söylemek istedim.'],
    bye: ['Ş-şey... görüşürüz.', 'Hoşça kal... koyunlar da hoşça kal diyor.', 'Kendine iyi bak... yani, iyi günler.'],
    gos: ['Şey... söylemesem mi... neyse, ', 'Kimseye söyleme ama... ', 'Duydum ki... '], tic: ['Şey... ', 'Yani... '], rq: 'Ş-şey... bir ricam olacak... ',
  },
  selin: {
    hi: ['Merhaba {ad}. Rengin yerinde, güzel.', 'Ah, hoş geldin. Uyuyabildin mi dün gece?', 'Selam. Yeterince su içiyor musun? Neyse, hoş geldin.', 'Merhaba. Bugün hasta yok, nihayet bir nefes.'],
    re: ['Bir şikâyetin mi var?', 'Yine geldin, bir yerin mi ağrıyor?', 'Söyle, dinliyorum.'],
    how: ['Yorgunum açıkçası. Doktorlar da hasta olur, kimse inanmaz ama.', 'İyiyim. Bugün kimse kolunu kırmadı, büyük başarı.', 'Biraz uykusuzum ama kahve iyi geldi. Sen nasılsın, başın ağrımıyor ya?', 'Emre akşam yemek yapmış. Hayatımda yediğim en tuzlu yemekti, ama iyiyim.'],
    cl: ['Seninle konuşmak iyi geliyor. Bunu reçeteye yazmalıyım.', 'Kendine iyi bak. Sen bu köy için önemlisin.'],
    bye: ['Görüşürüz. Erken yat, doktor tavsiyesi.', 'Hoşça kal. Bol su iç!', 'İyi günler. Bir şey olursa muayenehane açık.'],
    gos: ['Hasta mahremiyeti var ama bunu söyleyebilirim: ', 'Muayenehanede duydum: ', 'Aramızda kalsın, '], tic: ['Doktor olarak söylüyorum, ', 'Bak, '], rq: 'İlaç yapmam için bir şey lazım: ',
  },
  ece: {
    hi: ['Ah, {ad}! Tam ışık güzelleşmişti, sen de geldin.', 'Merhaba! Bugün her şey biraz turuncu, sen de fark ettin mi?', 'Selam! Seni çizsem mi acaba? Dur, kıpırdama!', 'Hoş geldin! Rüyamda gölü mor gördüm, ilginç değil mi?'],
    re: ['Yine sen! Renklerin değişmiş sanki.', 'Ah, tekrar merhaba!', 'Söyle, fırçamı bıraktım.'],
    how: ['Güzelim! Sabah bir bulut gördüm, aynı tavşana benziyordu.', 'Biraz kararsızım. Mavi mi yeşil mi... hayat hep bu soru.', 'İçimde garip bir huzur var bugün. Belki havadandır.', 'Fırçam kırıldı, çok üzüldüm. Ama sen sorunca biraz geçti.'],
    cl: ['Sen benim tablolarımdaki en sıcak renksin, biliyor musun?', 'Bir gün senin yüzünü çizmek istiyorum. İzin verir misin?'],
    bye: ['Görüşürüz! Gün batımına bakmayı unutma!', 'Hoşça kal! Renklerin solmasın!', 'Git ama ışığını bırak, hahaha. Şaka şaka, görüşürüz!'],
    gos: ['Bir şey gördüm, hâlâ aklımda: ', 'Tuvalime bakar gibi baktım ve fark ettim ki ', 'Biliyor musun, '], tic: ['Bence ', 'Hmm, '], rq: 'Tablom için bir şeye ihtiyacım var: ',
  },
  kemal: {
    hi: ['Hoş geldin yolcu! Buyur otur, çay geliyor!', 'Ooo {ad}! Hanımızın şeref müşterisi!', 'Gel gel! Çay demlendi, tam zamanında geldin.', 'Hoş geldin! Yorgun görünüyorsun, bir çorba içmez misin?'],
    re: ['Bir çay daha?', 'Yine buyur, buyur!', 'Ne lazım, söyle yeter!'],
    how: ['Bomba gibiyim! Han dolu, kasa dolu, gönül dolu!', 'İyiyim yolcu, Gül\'ün böreği kokuyor, daha ne isterim?', 'Biraz yorgunum, dün gece kart oyunu sabaha kadar sürdü. Ama keyif yerinde!', 'Şükür iyiyim. Bu hanın kapısı açık oldukça ben iyiyim.'],
    cl: ['Sen artık müşteri değil, aileden birisin. Çay benden!', 'Senin gibi müşterim olsun, han batmaz!'],
    bye: ['Yolun açık olsun! Akşam yine bekleriz!', 'Hadi güle güle! Çay demde kalsın!', 'Görüşürüz! Acıkırsan yerimizi biliyorsun!'],
    gos: ['Handa her şey duyulur, bak: ', 'Dün gece masada konuşuluyordu, ', 'Laf aramızda yolcu, '], tic: ['Yolcu, ', 'Buyur bak, '], rq: 'Mutfak için bir şey lazım, yardım eder misin? ',
  },
  gul: {
    hi: ['Gel yavrum, acıkmışsındır sen!', 'Hoş geldin! Elim hamurda, kusura bakma.', '{ad}, kuzum! Bir lokma bir şey ye bakayım.', 'Ay, sen geldin! Tencereyi kapatayım, geliyorum.'],
    re: ['Yine mi acıktın? Gel gel!', 'Söyle yavrum.', 'Bir şey mi unuttun, tabağını mı?'],
    how: ['İyiyim yavrum, mutfak sıcak ama gönlüm de sıcak.', 'Ayağım şişti biraz, bütün gün ayaktayım. Ama dert değil.', 'Bugün mantı açtım, kollarım koptu. Ama herkes parmaklarını yedi!', 'İyiyim. Kemal yine çay demledi, bana da sordu. Ne tatlı adam.'],
    cl: ['Sen yemeğimi sevdikçe ben de seni seviyorum yavrum.', 'Senin için her gün ayrı bir kap ayırıyorum, bilesin.'],
    bye: ['Git yavrum, ama aç kalma sakın!', 'Görüşürüz! Akşama çorba var, unutma.', 'Hadi bakalım, afiyet olsun şimdiden!'],
    gos: ['Mutfakta laf çok döner yavrum: ', 'Tencere kaynarken duydum: ', 'Aramızda kalsın ama '], tic: ['Yavrum, ', 'Bak kuzum, '], rq: 'Yavrum, mutfak için şuna ihtiyacım var: ',
  },
  bahattin: {
    hi: ['Evlat. Gel.', 'Hey! Kılıcın bileli mi?', '{ad}. Hâlâ ayaktasın, güzel.', 'Hoş geldin evlat. Maden bugün huysuz.'],
    re: ['Yine mi sen evlat?', 'Söyle. Kısa.', 'Ne var?'],
    how: ['Tek gözle de iyi görüyorum evlat. İyiyim.', 'Yara izi kaşınıyor. Yağmur gelir.', 'Bugün iki çığlıkçı dağıttım. Keyfim yerinde.', 'Yaşlandım. Ama kılıç kolum hâlâ genç.'],
    cl: ['Sende savaşçı ruhu var evlat. Osman da öyleydi.', 'Arkamı sana dönerim. Bu büyük laftır.'],
    bye: ['Git evlat. Kılıcını bırakma.', 'Aşağıda dikkat. Görüşürüz.', 'Sağ kal evlat.'],
    gos: ['Savaşçı laf taşımaz ama ', 'Gözümle gördüm: ', 'Bil ki '], tic: ['Evlat, ', 'Dinle. '], rq: 'Evlat, bir iş var: ',
  },
  kaan: {
    hi: ['Selam {ad}. İyi ki geldin, kafam çok doluydu.', 'Hey dostum. Otur biraz, sessizlik de bir şarkıdır.', 'Selaam. Bugün hava tam bir blues havası.', 'Ooo, gel. Kafamda yeni bir melodi var, sen gelince netleşti.'],
    re: ['Yine sen, güzel.', 'Hee, söyle dostum.', 'Gitmedin mi? İyi.'],
    how: ['İyiyim dostum. Şehirde hiç bu kadar sakin olmamıştım.', 'Biraz melankoliğim ama bu da şarkıya iyi gelir.', 'Telim koptu, yenisi yok. Ama idare ediyoruz.', 'İyiyim. Can ilk kez bir şarkıyı baştan sona hatasız çaldı, gururluyum.'],
    cl: ['Seninle konuşmak iyi bir akor gibi, her şey yerine oturuyor.', 'Yeni şarkının ilk dinleyicisi sen olacaksın.'],
    bye: ['Takıl dostum, görüşürüz.', 'Hadi, kulağında hep müzik olsun.', 'Görüşürüz. Akşam handa çalıyorum, bekliyorum.'],
    gos: ['Sahneden her şey görünür dostum: ', 'Handa bir şey duydum, ', 'Bak, '], tic: ['Dostum, ', 'Valla, '], rq: 'Dostum, bir iyilik lazım: ',
  },
  deniz: {
    hi: ['Selam {ad}! Hayvanların nasıl, hepsi iyi mi?', 'Merhaba! Az önce bir kuzunun tırnağını kestim, çok tatlıydı!', 'Ooo, hoş geldin! Yüzün ne güzel gülüyor bugün.', 'Selam! Tavukların yumurtluyor mu? Sormadan edemiyorum.'],
    re: ['Bir hayvan mı hastalandı?', 'Yine sen! Söyle bakalım.', 'Ne oldu, kedi mi lazım? Hahaha.'],
    how: ['Harikayım! Bugün üç keçiye aşı yaptım, hiçbiri beni tekmelemedi!', 'Biraz yorgunum, bütün gece doğum yapan bir ineğin başındaydım. Ama buzağı çok tatlı!', 'İyiyim! Amcam Hasan yine nutuk attı ama dinlemedim, hahaha.', 'Çok iyiyim! Hayvanlarla gün geçirince insan mutlu oluyor.'],
    cl: ['Hayvanlarına bu kadar iyi bakan biri iyi biridir. Sen de öylesin.', 'Bir gün seninle ata binmeye gidelim mi?'],
    bye: ['Görüşürüz! Hayvanlarına benden sevgiler!', 'Hoşça kal! Tavuklara su vermeyi unutma!', 'Bay bay! Bir şey olursa koşarak gelirim!'],
    gos: ['Ahırlarda dedikodu çok, bak: ', 'Bunu bir keçiden duydum, şaka şaka: ', 'Biliyor musun, '], tic: ['Biliyor musun, ', 'Ay, '], rq: 'Hayvanlar için bir şey lazım: ',
  },
  burak: {
    hi: ['Selam komşu! Bugün güller açtı, gördün mü?', 'Ooo {ad}! Saçına bir papatya yakışırdı aslında.', 'Hoş geldin! Elim toprak, sarılamam, hahaha.', 'Merhaba! Bahar gibi geldin yine.'],
    re: ['Yine sen! Güzel, güzel.', 'Söyle komşu, çiçekler bekleyebilir.', 'Bir şey mi lazım? Tohum mu, fide mi?'],
    how: ['Çok iyiyim! Lalelerim bu yıl hiç olmadığı kadar güzel.', 'Biraz sırtım ağrıyor, bütün gün eğilip toprak kazdım. Ama değdi.', 'Babam bugün bana "çiçek de bir şeydir" dedi. Rıza Baba\'dan bu iltifat, düşün!', 'İyiyim! Bir arı beni soktu ama ona kızamıyorum, iş yapıyor sonuçta.'],
    cl: ['Senin bahçen de benimki kadar güzel olacak, ben inanıyorum.', 'Sana özel bir çiçek yetiştiriyorum, kimseye söyleme.'],
    bye: ['Görüşürüz komşu! Çiçeklerini sula!', 'Hoşça kal! Güneş seninle olsun.', 'Hadi bakalım, yolun çiçekli olsun!'],
    gos: ['Çiçekler konuşmaz ama ben konuşurum: ', 'Meydanda duydum ki ', 'Laf aramızda komşu, '], tic: ['Komşu, ', 'Bak, '], rq: 'Bahçe için bir şey lazım: ',
  },
  kordi: {
    hi: ['Ah, {ad}. Kartlar senin geleceğini söylemişti.', 'Hoş geldin dostum. Şans bugün senden yana görünüyor.', 'Kordi Seps, hizmetinizde. Bugün kazanmaya mı geldin, kaybetmeye mi?', 'Ooo, masanın en sevdiğim misafiri.'],
    re: ['Bir el daha mı, dostum?', 'Hmm, yine sen. Kartlar da şaşırdı.', 'Söyle, kartları bekletiyorum.'],
    how: ['Bir as kadar iyiyim dostum.', 'Dün gece masa beni yendi. Nadir olur. Ama iyiyim.', 'Gözlüğümün ardında ne olduğunu bilsen... Şaka, iyiyim.', 'Şans gelir gider dostum. Ben hep buradayım.'],
    cl: ['Sen bu kasabanın en iyi oyuncususun. Bunu her masada söylerim.', 'Sana bir sır: bazen kaybetmeyi severim. Seninle oynarken.'],
    bye: ['Şans seninle olsun dostum.', 'Görüşürüz. Masam her akşam açık.', 'Kartlarını iyi oyna, hayatta da.'],
    gos: ['Masada konuşulanlar masada kalır ama ', 'Bir kumarbazın kulağına gelenler: ', 'Kartlar söyledi ki '], tic: ['Dostum, ', 'Hmm, '], rq: 'Dostum, bir pazarlık teklifim var: ',
  },
};
const STYLE_GEN = {
  hi: ['Merhaba {ad}!', 'Selam, hoş geldin!', 'Ooo, sen misin? Gel bakalım.'], re: ['Bir şey mi vardı?', 'Söyle bakalım.'],
  how: ['İyiyim, sağ ol. Sen nasılsın?', 'Fena değil, işler yolunda.'], cl: ['Seni görmek hep iyi geliyor.'],
  bye: ['Görüşürüz!', 'Kendine iyi bak!'], gos: ['Biliyor musun, ', 'Duydum ki '], tic: ['Bak, '], rq: 'Bir ricam var: ',
};
const stl = id => STYLE[id] || STYLE_GEN;
const TALK_TOPICS = [['chat', '💬', 'Sohbet et'], ['how', '🙂', 'Nasılsın?'], ['news', '🗞️', 'Ne var ne yok?'], ['bye', '👋', 'Hoşça kal']];
const WEATHER_TR = { sun: 'güneşli', rain: 'yağmurlu', storm: 'fırtınalı', snow: 'karlı', wind: 'rüzgârlı', fog: 'sisli', cloud: 'bulutlu' };
const WX_TIP = { sun: 'tarla işi için birebir.', rain: 'ekinleri sulamana gerek kalmaz.', storm: 'dışarıda fazla dolaşma.', snow: 'sıkı giyin.', wind: 'şapkanı sıkı tut.', fog: 'yolunu şaşırma.', cloud: 'ne sıcak ne soğuk, tam kıvamında.' };
const TALK_CTX = { first: false, chat: false };
const trUp = s => s ? s.charAt(0).toLocaleUpperCase('tr') + s.slice(1) : s;
let NPC_WORDS = null;
// genel bir cümleyi köylünün ağzıyla söylet: "Ay evladım, hava ne güzel, değil mi?"
function joinTic(S, sentence) {
  if (!NPC_WORDS) NPC_WORDS = new Set(Object.values(NPCS).flatMap(d => d.n.split(' ')));
  const t = pick(S.tic), [first, second = ''] = sentence.split(/[\s,.!?']+/);
  if (/[.!?…]\s*$/.test(t)) return t + trUp(sentence);
  // özel isimler (köylü adı, "Çiçek Bayramı" gibi) büyük harfle kalsın
  const proper = NPC_WORDS.has(first) || (/^\p{Lu}/u.test(second) && /^\p{Lu}/u.test(first));
  return t + (proper ? sentence : sentence.charAt(0).toLocaleLowerCase('tr') + sentence.slice(1));
}
const shortN = x => NPCS[x].n.replace(/^(Usta|Doktor|Ressam|Çoban|Ormancı|Madenci|Demirci|Balıkçı|Muhtar|Hancı|Aşçı|Gitarist|Veteriner|Çiçekçi|Savaşçı) /, '');
// aynı köylü aynı cümleyi üst üste söylemesin
const STY_LAST = {};
function stPick(id, kind, arr) { const k = id + '|' + kind, last = STY_LAST[k] || [], o = arr.filter(l => !last.includes(l)), l = pick(o.length ? o : arr); STY_LAST[k] = [l, ...last].slice(0, Math.max(1, arr.length - 1)); return l; }
function howLine(id, pname, h) {
  const S = stl(id);
  if (typeof isBday === 'function' && isBday(id)) return '🎂 ' + joinTic(S, 'bugün doğum günüm, nasıl olayım? Bulutların üstündeyim!');
  let l = stPick(id, 'how', S.how);
  if (h >= 5 && S.cl && Math.random() < .45) l += ' ' + stPick(id, 'cl', S.cl);
  return l;
}
function byeLine(id) { return stPick(id, 'bye', stl(id).bye); }
// "Ne var ne yok?": ricası, yaklaşan doğum günleri ve bayramlar, yarının havası, dedikodu
function newsLine(id, pname) {
  const S = stl(id), C = [], d = NPCS[id];
  const w = W.wish && W.wish[id]; if (w && !w.done && IT[w.item]) C.push([3, '', `${S.rq}${w.n} tane ${IT[w.item].n} bulabilirsen çok sevinirim.`]);
  const L = typeof SEASON_LEN !== 'undefined' ? SEASON_LEN : 28, Y = L * 4, today = seasonOf(W.day) * L + seasonDay(W.day);
  if (typeof BDAY !== 'undefined') for (const [x, b] of Object.entries(BDAY)) {
    if (x === id || !NPCS[x]) continue; const n = (b[0] * L + b[1] - today + Y) % Y; if (n < 1 || n > 7) continue;
    const lv = (NPCS[x].loves || []).find(k => IT[k]);
    C.push([3, 1, `${n === 1 ? 'yarın' : n + ' gün sonra'} ${NPCS[x].n} doğum gününü kutlayacak.${lv ? ` ${IT[lv].n} çok sever, benden duymuş olma.` : ''}`]);
  }
  if (typeof FESTS !== 'undefined') for (const f of FESTS) { const n = (f.s * L + f.d - today + Y) % Y; if (n <= 10) C.push([4, 1, n === 0 ? `bugün ${f.n}! ${f.desc}` : `${f.n} ${n === 1 ? 'yarın' : n + ' gün sonra'}. ${f.desc}`]); }
  if (W.tomorrow && WX_TIP[W.tomorrow]) C.push([2, 1, `yarın hava ${WEATHER_TR[W.tomorrow]} olacakmış, ${WX_TIP[W.tomorrow]}`]);
  const fam = (d.fam || []).filter(k => NPCS[k]), all = Object.keys(NPCS).filter(k => k !== id);
  for (let i = 0; i < 4; i++) { const x = fam.length && Math.random() < .45 ? pick(fam) : pick(all), ab = NPCS[x].lines && NPCS[x].lines.about; if (ab && ab.length) C.push([2, pick(S.gos), `${shortN(x)} ${pick(ab)}.`]); }
  if (!C.length) return stPick(id, 'how', S.how);
  // c = [ağırlık, ön ek ('' yok, 1 = ağız eki), cümle]; tazelik çıplak cümleye bakar
  const say = c => (markSaid(pname, c[2]), c[1] === 1 ? joinTic(S, c[2]) : c[1] + c[2]);
  const fresh = C.filter(c => saidFresh(pname, c[2])), pool = fresh.length ? fresh : C;
  let r = Math.random() * pool.reduce((a, c) => a + c[0], 0);
  for (const c of pool) { r -= c[0]; if (r <= 0) return say(c); }
  return say(pool[0]);
}
addEventListener('load', () => {
  if (typeof npcAction !== 'function') return;
  const orig = npcAction;
  npcAction = function (pid, a, r) {
    if (!(a && a.k === 'talk' && W.npcs && W.npcs[a.npc] && NPCS[a.npc])) return orig(pid, a, r);
    const p = pid === 'host' ? me : others[pid], pname = (p && p.name) || 'Çiftçi', key = pname + '|' + a.npc, s = W.npcs[a.npc];
    const pts = () => ((W.friend[pname] || {})[a.npc]) || 0;
    if ((a.topic === 'how' || a.topic === 'news') && !npcAsleep(a.npc)) {
      if (p) { const dx = p.x - s.x, dy = p.y - s.y; s.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
      s.talk = Date.now() + 12000;
      r.dlg = { npc: a.npc, text: a.topic === 'how' ? howLine(a.npc, pname, hearts(pts())) : newsLine(a.npc, pname), pts: pts(), talk: 1 }; r.ok = true; return;
    }
    TALK_CTX.first = !a.topic && (!W.talked || W.talked[key] !== W.day); TALK_CTX.chat = a.topic === 'chat';
    try { orig(pid, { k: 'talk', npc: a.npc, map: a.map }, r); } finally { TALK_CTX.first = TALK_CTX.chat = false; }
    if (r.dlg && !npcAsleep(a.npc)) { r.dlg.talk = 1; s.talk = Date.now() + 12000; }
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

/* ---------- insan gibi konuşma ----------
   (tekrar önleyiciden sonra sarılır: taze cümle seçilir, sonra köylünün ağzına uydurulur)
   - Her cümlenin başına yapıştırılan genel "Merhaba! / Günaydın!" kaldırılır.
   - Günün ilk sohbetinde köylü kendi tarzıyla selam verir; sonra selam vermez.
   - Herkesin söylediği genel sözler (hava, mevsim, hafta) köylünün ağzıyla söylenir. */
addEventListener('load', () => {
  if (typeof talkLine !== 'function') return;
  const GREETS = (typeof GREET !== 'undefined' ? Object.values(GREET).flat() : []).sort((a, b) => b.length - a.length);
  const GENERIC = [...(typeof WEEK !== 'undefined' ? WEEK : []), ...(typeof SEASON_TALK !== 'undefined' ? SEASON_TALK.flat() : []), ...(typeof WEATHER_TALK !== 'undefined' ? Object.values(WEATHER_TALK).flat() : [])].map(l => l.replace(/[.!?…]+$/, ''));
  const AGAIN_L = typeof AGAIN !== 'undefined' ? AGAIN : [];
  // npc.js'teki çiftlik yorumları da herkesin ağzında aynı durmasın
  const FARM_TALK = /^(Kasabaya alışabildin mi|\d+ hayvanın olmuş|Tarlan gittikçe büyüyor|İşlerin iyi gidiyor galiba|Kümesin çok güzel olmuş|Ahırın da varmış artık)/;
  const inner = talkLine;
  talkLine = function (id, pname, h, again) {
    let l = String(inner(id, pname, h, false) || ''); const S = stl(id);
    const special = /^(💬|📖)/.test(l);
    if (!special) {
      for (const g of GREETS) if (l.startsWith(g + ' ')) { l = l.slice(g.length + 1); break; }
      if (typeof stripGreet === 'function') l = stripGreet(l);
      if (AGAIN_L.includes(l)) l = stPick(id, 'how', S.how);
      else if (GENERIC.some(g => g && l.startsWith(g)) || FARM_TALK.test(l)) l = joinTic(S, l);
    }
    let pre = '';
    if (TALK_CTX.first) pre = stPick(id, 'hi', S.hi).replace(/\{ad\}/g, pname || 'komşu');
    else if (!TALK_CTX.chat && !special && Math.random() < .35) pre = stPick(id, 're', S.re);
    // selamda "evladım" dediyse cümlenin sonunda bir daha demesin
    const V = typeof VOICE !== 'undefined' && VOICE[id];
    if (pre && V && V.tail) for (const t of V.tail) { const core = t.replace(/[^\p{L}\s]/gu, '').trim(); if (core && l.endsWith(t) && pre.includes(core)) { l = l.slice(0, -t.length) + (t.trim().endsWith('!') ? '!' : '.'); break; } }
    return pre ? pre + ' ' + l : l;
  };
});

/* ---------- konuşma kutusunda konu seçenekleri ---------- */
const TALK_UI = { pts: 0 };
function talkOpts(id, d) {
  let o = $('dlgOpts');
  if (!o) {
    const body = document.querySelector('#dlg .dlgBody'); if (!body) return;
    o = document.createElement('div'); o.id = 'dlgOpts'; body.insertBefore(o, body.querySelector('.dlgHint'));
    o.addEventListener('pointerdown', e => e.stopPropagation());
  }
  o.classList.remove('show'); $('dlg').classList.remove('hasOpts');
  if (!id || !dlg) { o.innerHTML = ''; return; }
  dlg.opt = id; TALK_UI.pts = (d && d.pts) || 0;
  o.innerHTML = TALK_TOPICS.map(([k, e, n], i) => `<button type="button" data-tp="${k}" class="tp-${k}"><b class="k">${i + 1}</b><span class="l">${e} ${n}</span></button>`).join('');
  o.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); talkPick(b.dataset.tp); });
}
function talkPick(tp) {
  if (!dlg || !dlg.opt) return; const id = dlg.opt;
  try { sfx('click', .4); } catch (e) { }
  if (tp === 'bye') { showDialog({ npc: id, text: byeLine(id), pts: TALK_UI.pts }); return; }
  $('dlgOpts').querySelectorAll('button').forEach(b => b.disabled = true);
  act({ k: 'talk', npc: id, topic: tp });
}
addEventListener('load', () => {
  if (typeof showDialog !== 'function') return;
  const sd = showDialog;
  showDialog = function (d) { sd(d); try { talkOpts(d && d.talk ? d.npc : null, d); } catch (e) { } };
  const tick = dialogTick;
  dialogTick = function (dt) {
    tick(dt);
    if (dlg && dlg.opt && dlg.shown >= dlg.text.length) { const o = $('dlgOpts'); if (o && !o.classList.contains('show')) { o.classList.add('show'); $('dlg').classList.add('hasOpts'); } }
  };
  const adv = dialogAdvance;
  dialogAdvance = function () { const r = adv(); if (!dlg) { const o = $('dlgOpts'); if (o) o.classList.remove('show'); $('dlg').classList.remove('hasOpts'); } return r; };
  // bilgisayarda 1-4 tuşlarıyla seç (alt çubuk yerine)
  addEventListener('keydown', e => {
    if (!dlg || !dlg.opt || !/^[1-4]$/.test(e.key)) return; const o = $('dlgOpts'); if (!o || !o.classList.contains('show')) return;
    e.preventDefault(); e.stopImmediatePropagation(); talkPick(TALK_TOPICS[+e.key - 1][0]);
  }, true);
});
