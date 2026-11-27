# 🌻 Dost Çiftliği

**Oyna:** https://kadzoka5452-coder.github.io/dost-ciftligi/

Güncelleme yayınlamak için: dosyaları `DostCiftligi-yayin` klasörüne kopyala, o klasörde `git add -A`, `git commit -m "güncelleme"`, `git push` çalıştır. 1-2 dakika içinde site güncellenir.

Telefonda arkadaşınla internet üzerinden birlikte oynanan bir çiftlik oyunu. Kurulum gerektirmez, tarayıcıda açılır.

## Dosyalar
- `index.html`: sayfa, menüler
- `style.css`: görünüm
- `game.js`: tüm oyun (harita, tarım, balık, maden, hayvanlar, çok oyunculu bağlantı)

## Bilgisayarda denemek
```
python -m http.server 8080
```
Ardından tarayıcıda `http://localhost:8080` adresini aç.

## Arkadaşınla telefonda oynamak
Oyunun internette bir adresinin olması gerekiyor. En kolay yol:

1. https://app.netlify.com/drop adresine git (ücretsiz hesap aç).
2. `MeetTime` klasörünü sayfaya sürükleyip bırak.
3. Sana `https://xxxx.netlify.app` gibi bir link verir. Bu linki ikiniz de telefonda açın.
4. Biriniz **Çiftliğimi Aç** der; ekranın üstünde 🔑 oda kodu çıkar.
5. Diğeri kodu yazıp **Katıl** der (veya ☰ menüsünden "Oda kodunu paylaş" ile gelen linke tıklar).

İpucu: Telefonda linki açınca tarayıcı menüsünden "Ana ekrana ekle" dersen uygulama gibi tam ekran açılır.

## Nasıl çalışıyor?
- Çiftliği açan kişi **ev sahibidir**: dünya onun telefonunda kaydedilir (tarla, para, hayvanlar).
- Arkadaşının yaptığı her şey ev sahibine gider, ev sahibi de sonucu herkese yollar.
- Bağlantı PeerJS (WebRTC) ile telefondan telefona kurulur, kendi sunucunu kurman gerekmez.
- Para ortaktır, envanter (çanta) herkesin kendi telefonundadır.
- Ev sahibi oyunu kapatırsa arkadaşı da çıkar. Bir dahaki sefere aynı oda koduyla devam edersiniz.

## Oynanış
| Alet | Ne yapar |
|---|---|
| 🪏 Çapa | Çimi sürer, toprağı ekime hazırlar |
| 💧 Kova | Toprağı sular (gölde dolar, 30 kullanım) |
| ✂️ Tırpan | Uzun otu biçer, 🌾 saman verir |
| ⛏️ Kazma | Taş ve maden kırar (sol alttaki taş ocağı her gün yenilenir) |
| 🪓 Balta | Ağaç ve dal keser |
| 🎣 Olta | Göle bak, at, ❗ çıkınca hemen bas |

- Ürünler sadece **sulandıkları gün** büyür.
- 📦 Kutuya konan ürünlerin parası ertesi sabah gelir.
- Tavuk/inek samanla beslenirse ertesi sabah yere 🥚/🥛 bırakır, üstünden yürüyünce alınır.
- Herkes evin kapısında uyuyunca yeni gün başlar. 02:00'de gün kendiliğinden biter.

## Haritalar
Haritanın kenarındaki yollardan veya kapılardan geçince ekran kararır ve yeni bölgeye geçersin.

| Bölge | Ne var |
|---|---|
| 🌾 Çiftlik | Evin (içinde yatak), tarla, kümes ve ağıl, nehir (balık), yel değirmeni, kuyu |
| 🏘️ Kasaba (çiftliğin doğusu) | Çeşmeli meydan, Muhtarlık, Dükkan, Yılmaz ve Demir ailelerinin evleri, kuzeydoğuda maden girişi |
| 🏞️ Göl (çiftliğin ve kasabanın güneyi) | Büyük göl, iskele, kayık, Balıkçı Rıza'nın kulübesi (daha iyi balıklar) |
| ⛏️ Maden (kasabadan) | Karanlık mağara, her sabah yenilenen taşlar ve madenler |

Bütün binaların içine girilebilir: senin evin, dükkan, muhtarlık, iki aile evi ve balıkçı kulübesi.
Alışveriş, dükkanın içindeki **tezgahtan** yapılır (Fatma Teyze tezgahtayken, 09:00–17:00).
Uyumak için evindeki yatağa git.

## Köylüler ve aileler
Herkesin bir evi ve günlük programı var. Sabah evden çıkar, işe gider, öğlen yemeğe döner, akşam meydanda sohbet eder, gece evinde uyurlar.

**Yılmaz Ailesi** (mavi ev): Marangoz Ahmet (baba), Ayşe (anne, öğretmen), Elif (kızı, öğlen senin çiftliğine gelir), Can (oğlu, gölde gitar çalar)
**Demir Ailesi** (mor ev): Madenci Mert, eşi Demirci Zeynep
**Diğerleri:** Fatma Teyze (dükkan sahibi, Ayşe'nin annesi), Balıkçı Rıza (Fatma'nın kardeşi), Muhtar Hasan

- Yanına gidip 💬 ile konuş (günde ilk sohbet arkadaşlık verir). Kalpler arttıkça aileleri hakkında daha çok şey anlatırlar.
- Elinde bir ürün varken 🎁 ile hediye ver (günde bir). Sevdikleri çok kalp kazandırır, sevmedikleri düşürür.
- Başında ❗ olanın bugün bir **isteği** var. Getirirsen para ve bol arkadaşlık kazanırsın.
- Her 2 kalpte sana özel bir hediye verirler.
- ☰ menüsünde aile aile herkesle kaç kalp olduğunu ve günün isteklerini görebilirsin.

## Karakter
Oyuna ilk girişte karakterini tasarlarsın: cinsiyet, ten rengi, saç modeli ve rengi, üst, pantolon veya etek, şapka (hasır, kep, bere, kurdele, baret) ve renkleri.
Kıyafetini sonradan evindeki **gardıroptan** (yatağın yanındaki dolap) değiştirebilirsin. Arkadaşın seni nasıl tasarladıysan öyle görür.

## Envanter
- Çantanda 36 yer var. İlk 12'si alttaki çubuktur.
- 🎒 tuşuyla envanteri aç: bir eşyaya dokun, sonra başka bir kareye dokun; yer değiştirir ya da aynı eşyalar üst üste biner (en fazla 99).
- 🗑️ ile istemediğin eşyayı atabilirsin (aletler atılamaz).
- Çanta doluyken gelen eşyalar yere düşer; yer açınca üstünden yürüyüp alabilirsin.

## Üretim (🎒 → 🔨 Üretim)
| Eşya | Malzeme | Ne işe yarar |
|---|---|---|
| Çit ×5 | 5 odun | Çiftliğe dizilir |
| Sandık | 40 odun | 24 eşya saklar |
| Fener | 5 odun, 1 bakır | Geceleri aydınlatır |
| Korkuluk | 15 odun, 5 saman | Süs |
| Gübre ×5 | 5 saman, 3 taş | Gübreli toprakta ürün daha hızlı büyür |
| Fıskiye | 3 bakır, 1 demir | Her sabah 4 komşu toprağı sular |
| Kaliteli Fıskiye | 3 demir, 1 ametist | Her sabah etrafındaki 8 toprağı sular |

Yerleştirilen eşyalar baltayla ya da kazmayla geri alınır.

## İnşaat (Usta Ahmet)
Kasabanın batısındaki **Atölye**'ye git, tezgahtan sipariş ver (09:00–17:00, usta oradayken).

| Yapı | Fiyat | Malzeme | Süre | Ne sağlar |
|---|---|---|---|---|
| Kümes | 1500 | 60 odun, 30 taş | 3 gün | Tavuk alabilirsin (8 tavuk) |
| Ahır | 3000 | 100 odun, 60 taş, 10 bakır | 4 gün | İnek alabilirsin (6 inek) |
| Silo | 600 | 40 taş, 5 bakır | 2 gün | Biçilen saman siloya gider, hayvanlar sabahları kendiliğinden beslenir |

Sipariş verince Usta Ahmet inşaat süresince her gün 09:00–16:00 arası çiftliğindeki arsaya gelip çekiçle çalışır. İskele, kirişler ve çatı gün gün yükselir. Bitince yapı arsada belirir.

## Sohbet
Sol üstteki 💬 tuşuna bas (bilgisayarda **T**), mesajını yaz ve gönder. Mesaj karakterinin üstünde balon olarak ve sol üstteki sohbet geçmişinde görünür.

## Orman
Çiftliğin kuzeyindeki yoldan (evin sağındaki patika) ormana çıkılır. Sık ağaçlar, dere, gölet, ahşap köprü ve Ormancı Selim Dede'nin kulübesi vardır.
- Her sabah yerde **mantar, böğürtlen, fındık, kekik** ve nadiren **kuzugöbeği** çıkar. Önüne gelip 🤲 ile topla.
- Tavşanlar, geyikler ve kuşlar dolaşır; yaklaşınca kaçarlar.
- Baltayla kesilebilen ağaçlar da var (odun için).

## Hayvanlar
| Hayvan | Gereken yapı | Ürün |
|---|---|---|
| Tavuk | Kümes | Yumurta (her gün) |
| Ördek | Kümes | Ördek yumurtası (her gün) |
| Tavşan | Kümes | Tavşan yünü (2 günde bir) |
| İnek | Ahır | Süt (her gün) |
| Keçi | Ahır | Keçi sütü (2 günde bir) |
| Koyun | Ahır | Yün (3 günde bir) |
| Kedi / Köpek | — | Evcil hayvan, çiftlikte dolaşır, sevilmeyi sever |

Kümese 8, ahıra 6 hayvan sığar. Hayvanlar kendi yapılarının çevresinde dolaşır.

## Yeni köylüler: Kaya Ailesi
Kasabanın güneybatısındaki yeşil evde oturur: **Doktor Selin**, eşi **Çoban Emre** ve kızları **Ressam Ece**. Emre'nin babası **Ormancı Selim Dede** ormandaki kulübede yaşar.
Toplam 13 köylü, 4 aile. Konuşmalar her seferinde değişir: saate, bulundukları yere, haftanın gününe, arkadaşlığına, çiftliğine ve diğer köylüler hakkındaki dedikodulara göre.

## Duygu ifadeleri (😊)
Otur, yat, gül, sarıl (arkadaşına yakınken), el salla, dans et, kalp, ağla, kız. Arkadaşın da görür. Yürüyünce oturma ve yatma biter.

## Başlangıç ve aletler
Yeni oyuncu sadece **çapa, balta ve 5 havuç tohumu** ile başlar. Diğer aletleri (sulama kovası, tırpan, kazma, olta) **Demirci Zeynep**'ten alırsın.
Zeynep mor evdeki örsün başında çalışır (08:00–13:00 ve 15:00–18:00). Aletler orada geliştirilir:

| Seviye | Malzeme | Fiyat |
|---|---|---|
| Bakır | 5 bakır | 500 |
| Demir | 5 demir | 1500 |
| Ametist | 3 ametist | 4000 |

Çapa ve kova seviye arttıkça aynı anda 3, 5 ve 9 kareye işler. Kazma ve balta daha az vuruşta kırar. Tırpan 3×3 biçer. Olta nadir balık şansını artırır.

## Enerji ve bayılma
Enerjin biterse bayılırsın ve yerde yatarsın. Arkadaşın yanına gelip 🤝 ile seni kaldırabilir. Yalnızsan Doktor Selin seni bulur (150 💰).
Yemek yiyerek enerji toplarsın: handaki yemekler, havuç, çilek, yumurta, süt, böğürtlen, fındık.

## Han
Kasabanın kuzeybatısında. **Hancı Kemal** ve eşi **Aşçı Gül** işletir (11:00–23:00). Çay, çorba, börek ve köfte satarlar.
Akşamları Rıza, Mert, Muhtar Hasan ve Emre hana uğrar. Han sandalyelerine ve meydandaki banklara oturabilirsin.

## Ev dekorasyonu
Usta Ahmet'in atölyesinde **🛋️ Mobilya** sekmesi var: sandalye, tabure, koltuk, kanepe, masalar, ayaklı lamba, bitkiler, kitaplık, şifonyer, gardırop, radyo, tablolar, duvar saati, halılar.
- Mobilyayı çantandan seçip evinin içinde boş bir yere bakarak yerleştir. Tabloları ve saati duvara bakarak as.
- Sandalye, koltuk ve kanepeye bakıp tuşa basınca oturursun.
- Evdeyken sağ üstte **🛋️ Düzenle** tuşu çıkar. Açınca mobilyaya bakıp tuşa basarak çantana alırsın, sonra başka yere koyarsın.

## Ev geliştirme
Usta Ahmet'in atölyesindeki Yapılar sekmesinden:
1. **Ev Büyütme**: 4000 💰 + 150 odun, 3 gün. Daha geniş ev.
2. **İki Odalı Ev**: 10000 💰 + 250 odun + 15 demir, 4 gün. Ayrı yatak odası.

Tadilat süresince evin etrafında iskele kurulur ve usta her gün çalışmaya gelir. Mobilyaların yeni eve taşınır.

## Ağaçlar ve ormanlar
Kesilen ağaçlar ertesi gün geri büyür. Çiftliğin güneybatısında bir koru, ormanda ve **Yaşlı Orman**'da (ormanın doğusundaki yoldan) her gün yenilenen ağaçlar var. Yaşlı Orman'da kuzugöbeği ve mantar daha sık çıkar.

## Yemek pişirme
Evindeki ocağa bakıp 🍳 ile mutfağı aç. Malzemelerin varsa pişir:

| Yemek | Malzeme | Enerji | Satış |
|---|---|---|---|
| Omlet | 1 yumurta | 40 | 90 |
| Patates Kızartması | 1 patates | 45 | 140 |
| Mantar Çorbası | 2 mantar | 55 | 150 |
| Kekik Çayı | 2 kekik | 30 | 80 |
| Hamsi Tava | 2 hamsi | 60 | 120 |
| Fırın Sebze | 1 havuç, 1 patates | 50 | 170 |
| Çilek Reçeli | 3 çilek | 35 | 260 |
| Fındıklı Kurabiye | 2 fındık, 1 yumurta | 40 | 160 |
| Sütlaç | 1 süt, 1 yumurta | 55 | 250 |
| Böğürtlen Turtası | 3 böğürtlen, 1 yumurta | 65 | 220 |
| Izgara Levrek | 1 levrek, 1 kekik | 80 | 260 |
| Mısır Ekmeği | 2 mısır, 1 yumurta | 60 | 280 |
| Kuzugöbeği Sote | 1 kuzugöbeği, 1 kekik | 100 | 400 |
| Balkabağı Tatlısı | 1 balkabağı, 1 süt | 90 | 620 |

Yemekler enerjinin yanında canını da doldurur.

## Maden (40 kat)
- Kasabanın kuzeydoğusundaki madene gir. İlk girişte paslı bir kılıç bulursun (Zeynep'te geliştirilir).
- Girişteki merdivenden 1. kata in. Her kat her gün yeniden oluşur.
- Taşları kırınca ya da canavarları öldürünce **aşağı inen merdiven** çıkar. Üstüne yürüyünce bir alt kata inersin.
- Derine indikçe: 6. kattan demir, 12. kattan ametist, 18. kattan altın, 28. kattan elmas. Mağara renkleri değişir.
- Canavarlar: **Balçık** (yeşil, mavi, mor), **Yarasa** (5. kattan), **Taş Yengeci** (15. kattan). Jel, kanat, kabuk ve maden düşürürler.
- Her 5 katta canavar yoktur, bir **hazine sandığı** vardır ve **asansör** o kata açılır. Girişteki asansörden istediğin kata in.
- Kırmızı ❤ çubuğu canındır. Biterse bayılırsın (arkadaşın kaldırabilir ya da doktor gelir). Uyuyunca ve yemek yiyince dolar.

## Harita
- Sağ üstte saatin altında **mini harita** var: bulunduğun yeri, arkadaşını (mavi), köylüleri (beyaz) ve madende canavarları (kırmızı) gösterir.
- Sol üstteki **🗺️** tuşu ya da mini haritaya dokunmak **dünya haritasını** açar: tüm bölgeler, binalar, sen, arkadaşın ve köylüler.

## Mevsimler ve hava durumu
Her mevsim 28 gün sürer: 🌸 İlkbahar → 🌻 Yaz → 🍂 Sonbahar → ⛄ Kış. Manzara mevsime göre değişir (sonbaharda turuncu ağaçlar, kışın kar).

| Mevsim | Ekilebilen ürünler | Ormanda toplananlar |
|---|---|---|
| İlkbahar | Havuç, Patates, Çilek | Kekik, mantar, kuzugöbeği |
| Yaz | Mısır, Domates, Karpuz | Böğürtlen, kekik |
| Sonbahar | Mısır, Balkabağı, Patlıcan, Lahana | Mantar, fındık, böğürtlen |
| Kış | (dışarıda bir şey yetişmez) | Kış kökü, kardelen |

- Mevsim değişince o mevsimde yetişmeyen ürünler solar. Solmuş ürünü 🧹 ile temizle.
- Dükkan sadece mevsimin tohumlarını satar.
- **Hava:** ☀️ güneşli, 🌧️ yağmurlu, ⛈️ fırtınalı (şimşek çakar), 🌨️ karlı, 🍃 rüzgârlı (sonbaharda yaprak, baharda çiçek yaprağı uçuşur).
- Yağmurlu günlerde tarla kendiliğinden sulanır ve nadir balık şansı artar.
- Kötü havada köylüler evlerinde kalır (Balıkçı Rıza hariç, o yağmuru sever).
- Saatin yanında bugünün havası, sabah ekranında yarının tahmini görünür.

## Savaş ve ekipman (v19)
- Silahlar: hançerler (hızlı, kritik), kılıçlar (3'lü kombo, son vuruş dönerek), yaylar (ok harcar, en yakın canavarı hedefler).
- Zırh: kask, göğüslük, ayakkabı ve 2 yüzük. Envanterde "🛡️ Karakter" sekmesinden giyilir.
- Canavarlar saldırmadan önce "!" ile uyarır; iskeletler ok, ateş ruhları üçlü ateş topu atar.
- Madende rastgele sandıklar, yeni cevherler (kömür, gümüş, yakut, zümrüt, obsidyen) ve yeni balıklar.
- Ayarlar → "⚔️ Otomatik saldırı": yakındaki canavara kendiliğinden vurur.
- Karakter: yeni saçlar, eşarp, bandana, bere, çiçek taç, sakal/bıyık, gözlük, göz rengi.

## Yaşam güncellemesi (v20)
- Boşa alet sallamak artık enerji harcamaz; eşya kullanınca eşya ele gelir ve savrulur.
- İfadeler: mutlu, şaşkın, korkmuş, üzgün, sorgulayan, twerk, şınav, mekik, amuda kalkma.
- Arkadaşla: sarılma, kucağına alıp gezdirme, şakadan vurma, şaka (gıdıklama / osuruk minderi), korkutma, davul-zurnalı halay, bilek güreşi.
- Stardew tarzı balık tutma mini oyunu (basılı tut, balığı yeşil çubukta tut, mükemmel yakalayışta bonus).
- Gece yarısından sonra enerji azalır, 01:00'de uyuyakalırsın. Yeni gün sonu ekranı ve satış defteri.
- Evler oda oda: mutfak, oturma odası, yatak odası, banyo (büyük evde çalışma/çocuk odası).
- Han: Türk kahvesi (hız), bira (yalpalama), ayran, salep, limonata, tost, lahmacun.
- Maden girişinde Savaşçı Bahattin: günlük av görevleri, ganimet alım-satımı, iksir ve silah satışı.

## Köy Defteri ve zanaat (v25)
- Zanaat makineleri (Üretim sekmesinden yapılır, çiftliğe konur): Kavanoz (reçel/turşu), Fıçı (meyve-sebze suyu), Peynir Makinesi, Mayonez Makinesi, Dokuma Tezgahı (kumaş), Eritme Fırını (külçe), Arı Kovanı (bal).
- Muhtarlıktaki Köy Defteri: 5 oda, 16 paket. Her paket ödül verir, her oda kasabaya kalıcı bir nimet açar (bereketli toprak, otomatik yemlik, usta balıkçı, maden vagonu ile hızlı yolculuk, bereketli sofra). Hepsi bitince 10.000 altın.

## Hikaye: Dedenin Mirası (v29)
- Açılış sahnesi: şehirdeki ofis hayatı, dedenin mektubu, köye yolculuk, Muhtar Hasan'ın karşılaması.
- 7 bölümlük ana görev zinciri, sol üstte görev kartı, dokununca Hikaye Defteri.
- MegaMarket'ten Kerem Bey köyü satın almak istiyor; Köy Defteri tamamlanınca vazgeçiyor.
- Madenin 10/20/30. katlarında dedenin günlük sayfaları, 40. katta Kayıp Pınar ve final.

## Flört ve evlilik (v31)
- Bekar köylüler: Ressam Ece, Gitarist Kaan, Veteriner Deniz, Çiçekçi Burak.
- 8 kalpte Çiçek Buketi → sevgili; 10 kalpte Nişan Yüzüğü → 3 gün sonra meydanda düğün (ev büyütülmüş olmalı).
- Eş eve taşınır, çiftlikte vakit geçirir, sabahları kahvaltı hazırlar.
- Oyuncular ifade menüsünden birbirine çıkma ve evlenme teklif edebilir.

## Beceriler ve festivaller (v34)
- 5 beceri (Çiftçilik, Madencilik, Balıkçılık, Savaş, Toplayıcılık), 10 seviye, seviye başına bonus, 5 ve 10. seviyede meslek seçimi. Çantada "⭐ Beceri" sekmesi.
- Takvim (saate dokun): festivaller ve 19 köylünün doğum günü. Doğum gününde hediye 8 kat değerli.
- Festivaller: Çiçek Bayramı (İlkbahar 13, dans), Balık Yarışması (Yaz 11), Hasat Panayırı (Sonbahar 16, ürün sergisi), Kandil Gecesi (Kış 25, gizli dost). Meydan süslenir, köylüler toplanır, özel tezgah.

## Ekinler ve yemekler (v37)
- Her mevsim 30 ekin (kış dahil, toplam 119): sebzeler, meyveler, meyve ağaçları, çiçekler, tahıllar, otlar. Her birinin kendine özgü büyüme çizimleri var.
- 24 yeni yemek: menemen, cacık, imam bayıldı, dolma, sarma, mücver, pilav, köy ekmeği, Rize çayı, gül reçeli...
- İlan panosu dükkanın önünde, madende merdivenler daha seyrek, asansörün önü açık, balık tutma orta zorlukta.

## Han ve eğlence (v40)
- Arka plan müziği (mevsim, gece, yağmur, maden, han, festival), ayarlardan ses seviyesi.
- Büyük han: 4 masa, sahne, oyun odası. Akşamları köylüler handa toplanır.
- Oyun odası: satranç (arkadaşla ya da bilgisayara karşı), "Bostan Bekçisi" atari oyunu, Kordi Seps'in blackjack masası.
- Oyuncular birbirine eşya verebilir (ifade menüsü → Eşya ver).
- Görev kartı gizlenebilir, menüden açılır.
- Gizli sürprizler: çeşmeye dilek, gizli kodlar ve daha fazlası...

## Derinlik güncellemesi (v42)
- Kalp sahneleri: 20 köylüyle 4 ve 8 kalpte, bekarlarla 10 kalpte özel sahneler ve hediyeler.
- Kümes ve ahır içi: hayvanlar akşam/kötü havada içeri girer, yemlik, hayvan mutluluğu (sevgi + yem → bol ürün).
- 32 balık (mevsim, saat, hava, yer), 4 efsanevi balık, takvimde "şu an çıkan balıklar".
- Madenin 40. katında Dev Taş Yengeci (taş yağmuru, saldırı), zafer sahnesi ve Kral Kıskacı.
- Açık havada haritalar birbirine bağlı görünür, geçişler kararmadan olur. Kıyı köpüğü, çiçekli zemin, 4 gizemli keşif noktası.
- Doğal, yumuşak ayak sesleri.
