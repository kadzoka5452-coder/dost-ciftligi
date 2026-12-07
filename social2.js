'use strict';
/* =========================================================
   İlişkiler 2.0
   - Tekrar engeli: bir cümleyi son 5 günde duyduysan (hangi
     köylüden olursa olsun) tekrar duymazsın.
   - Köylü sesi: her köylünün kendine has ağzı, kalp seviyesine
     göre değişen cümleleri, ruh hâli ve sırayla anlattığı anıları.
   - 6 kalp sahneleri, konuşma kutusunda ruh hâli, kalp artış efekti.
   ========================================================= */
const VOICE = {
  fatma: { tail: [' evladım.', ', kuzum.'], mood: 'Meraklı',
    t0: ['Yeni gelen sen misin? Dedenin gözleri sende. Bir şey lazım olursa dükkan burada.', 'Fiyatlar yine arttı, ben artırmadım ha! Toptancı Selahattin artırdı.'],
    t1: ['Bugün çorba yaptım, bir kâse ayırdım. Gelirsen sıcak sıcak içersin.', 'Ayşe yine yorgun, okul onu yiyip bitiriyor. Sen bir uğrasan sevinir.'],
    t2: ['Seni görünce Yusuf\'umu hatırlıyorum. O da böyle güler, böyle yorulurdu.', 'Bayram sofrası kuracağım, sen de bizdensin artık. Gelmezsen küserim.'],
    mem: ['Bu dükkanı açtığımız gün raflarda sadece un, tuz, bir de sabun vardı. Yusuf "dolar bunlar" dedi. Doldu.', 'Ayşe doğduğunda kar yağıyordu. Selin\'in annesi ebe gelmişti, yolda kızağı devrildi, yine de yetişti.', 'Osman bir gün tezgaha bir avuç tohum bıraktı. "Bunlar dededen kalma, kimseye satma Fatma" dedi. Hâlâ saklıyorum.'] },
  riza: { tail: [', hey gidi.', '. Göl bilir.'], mood: 'Sakin',
    t0: ['Balığı ürkütme. Konuşacaksan fısılda.', 'Ağ onarmak sabır işidir. Gençler sabretmez.'],
    t1: ['Sabah sisi kalkmadan oltayı at. O saatte göl cömerttir.', 'Fatma\'nın çorbası, benim balığım. Bu ev böyle döner.'],
    t2: ['Kırk yıl bu gölde tek başıma oturdum. Şimdi yanımda biri var. Fena değil.', 'Ağlarımı sana bırakacağım bir gün. Elin yatkın.'],
    mem: ['İlk balığımı yedi yaşında tuttum. Babam sevinçten beni göle attı. Yüzmeyi öyle öğrendim.', 'Bir fırtınada kayığım alabora oldu. Osman beni sudan çıkardı. Ona bir can borcum var.', 'Göl kurumaya yüz tuttuğu yıl köy dua etti. Ertesi sabah kaynak yeniden fışkırdı. Kimse nedenini bilmiyor.'] },
  mert: { tail: [', dostum!', '. Kazma sallayan yorulmaz!'], mood: 'Neşeli',
    t0: ['Madene mi ineceksin? Fenerini unutma, karanlık şaka kaldırmaz.', 'Bakır, demir, altın... Ama asıl hazine sağ salim çıkmak.'],
    t1: ['Zeynep yine örsün başında. Ona bir ayran götür, gülümser. Nadiren gülümser.', 'Onuncu katta duvarlar mırıldanıyor sanki. Kafama göre değil, bilirsin.'],
    t2: ['Senin gibi bir maden arkadaşım olsun isterdim çocukken. Şimdi var.', 'Bir gün en dibe birlikte ineriz. Söz mü?'],
    mem: ['Babam madende kayboldu. Üç gün sonra kendi ayağıyla çıktı ama bir daha hiç konuşmadı.', 'Zeynep\'e ilk kazmamı dövdürmeye gittim. Kazma kırıldı, kalbim kaldı.', 'Yirminci katta bir duvarda Osman\'ın kazıdığı işaretleri buldum. Bir halka, ortasında göz.'] },
  zeynep: { tail: ['.', '. Fazla söze gerek yok.'], mood: 'Ciddi',
    t0: ['Ne istiyorsun? Çabuk söyle, demir soğuyor.', 'Alet kırıldıysa getir. Kırılmadıysa kullan.'],
    t1: ['Kazman iyi tutulmuş. Saygı duyarım.', 'Mert yine maden hikayesi anlattı mı? Yarısı yalan, yarısı abartı.'],
    t2: ['Sana güveniyorum. Bunu pek kimseye söylemem.', 'Babamın örsünün başında senin gibi biri dursa gurur duyardı.'],
    mem: ['On iki yaşında ilk nalımı dövdüm. Eğri büğrüydü. Babam onu kapının üstüne çaktı, hâlâ orada.', 'Şehirde bir fabrika iş teklif etti. Gitmedim. Makine demiri dövmez, ezer.', 'Osman ölmeden önce bana garip bir anahtar dövdürdü. Dişleri yıldız şeklindeydi. Ne açtığını söylemedi.'] },
  ahmet: { tail: [', usta işi!', '. Ölç, biç, sonra kes.'], mood: 'Çalışkan',
    t0: ['Bir yapı mı istiyorsun? Önce kereste, sonra sabır.', 'Çiviyi doğru çakmayan çatıyı da doğru kuramaz.'],
    t1: ['Elif yine evin her duvarına resim çizmiş. Kızamıyorum ki!', 'Senin çiftliğin her geçen gün güzelleşiyor. Göz zevkin var.'],
    t2: ['Deden bana ilk keserimi vermişti. Şimdi sıra bende: sana bir şey öğreteyim.', 'Çocuklarım seni ağabeyleri gibi seviyor. Ben de.'],
    mem: ['Ayşe\'ye evlenme teklifini okulun çatısını onarırken ettim. Çekici düşürdüm, o da kabul etti.', 'Bu köyün yarısının çatısını ben kurdum. Diğer yarısını babam.', 'Osman\'ın ahırının altında bir oda var. Onu ben yaptım ama içine ne koyduğunu hiç görmedim.'] },
  ayse: { tail: ['.', ', bunu bir derste anlatmalıyım!'], mood: 'Düşünceli',
    t0: ['Okuma yazma bilen çiftçi iki kat kazanır. Bunu çocuklara hep söylerim.', 'Merhaba. Elif seni anlatıp duruyor.'],
    t1: ['Bugün çocuklara bitkilerin nasıl büyüdüğünü anlattım. Senin tarlanı örnek gösterdim.', 'Can\'ın notları düştü ama müziği ilerliyor. Ne yapsam bilemiyorum.'],
    t2: ['Bazen öğretmen olmasaydım ne olurdum diye düşünüyorum. Sonra çocukların yüzüne bakıyorum.', 'Sana bir kitap ayırdım. Dedenin okul yıllarına ait bir defter.'],
    mem: ['Annem kızdığında dükkanın arkasına saklanır, kitap okurdum. Öğretmen olmam oradan.', 'Ahmet ile ilk kavgamız bir kitap rafı yüzündendi. Raf hâlâ eğri.', 'Okul arşivinde 1923 tarihli bir kayıt buldum: "Kara Halka mensupları köyden çıkarıldı." Altında Osman\'ın babasının imzası var.'] },
  elif: { tail: ['!', ', söz mü?'], mood: 'Heyecanlı',
    t0: ['Sen yeni çiftçi misin? Tavukların var mı? Kaç tane?', 'Annem yabancılarla konuşma der ama sen yabancı değilsin, değil mi?'],
    t1: ['Bugün bir uğur böceği buldum! Adını senin adın koydum!', 'Can abim yine gitar çalıyor, kulaklarım ağrıdı!'],
    t2: ['Büyüyünce senin gibi olacağım. Ama daha çok tavuğum olacak!', 'Sana gizli yerimi göstereyim mi? Kimseye söyleme ama!'],
    mem: ['Bir keresinde ormanda kayboldum. Selim Dede beni buldu, eve sırtında taşıdı.', 'Gece penceremden ormanda ışıklar görüyorum. Annem ateşböceği diyor. Ama ateşböcekleri yeşil değil ki.', 'Deden bana bir kez masal anlatmıştı: "Halkayı kıran çocuk köyü kurtarır." Sence o çocuk kim?'] },
  can: { tail: [', abi/abla!', '. Rock and roll!'], mood: 'Hevesli',
    t0: ['Gitar dinlemek ister misin? Daha üç akor biliyorum ama!', 'Babam marangoz olmamı istiyor. Ben müzisyen olacağım.'],
    t1: ['Kaan abi bana yeni bir şarkı öğretti! Senin çiftliğini anlatıyor!', 'Rıza dedemle balığa çıktık, tuttuğum balık o kadar büyüktü ki... tamam, küçüktü.'],
    t2: ['İlk şarkımı sana ithaf edeceğim. Adı "Tavuklu Çiftçi" olacak.', 'Herkes bana çocuk gibi davranıyor. Sen davranmıyorsun. Sağ ol.'],
    mem: ['Gitarımı çöpte buldum. Ahmet babam onardı, tellerini Zeynep abla dövdü.', 'Okulda Elif\'i kızdıran çocuğu kovaladım. Sonra müdüre gittim ama değdi.', 'Hanın bodrumunda eski bir kaset buldum. İçinde biri tekrar tekrar aynı kelimeyi fısıldıyor: "Mühür."'] },
  hasan: { tail: ['. Köyümüz için!', ', tutanağa geçsin.'], mood: 'Resmî',
    t0: ['Yeşiltepe\'ye hoş geldiniz. Muhtarlık her zaman hizmetinizde.', 'Perşembe toplantısına gelirseniz sevinirim. Kimse gelmiyor da.'],
    t1: ['Köyün nüfusu ilk kez arttı. Sayende sayılır.', 'Fatma Hanım yine şikâyet dilekçesi verdi. Bu ay on ikinci.'],
    t2: ['Osman ağabey bana muhtarlığı bırakırken "Köy bir aile, sen babasısın" dedi. Şimdi sen de bu ailedensin.', 'Gizli bir dosya var muhtarlıkta. Hazır olduğunda göstereceğim.'],
    mem: ['İlk seçimi tek oyla kazandım. O oy Osman\'ındı.', 'Köyün suyu kesildiğinde üç gün kuyu kazdık. Kemal herkese bedava çorba dağıttı.', 'Muhtarlık arşivinde kırk yıl önceki bir yangının raporu var. Yanan ev Kara Halka\'nın toplandığı evmiş.'] },
  selim: { tail: ['. Orman dinler.', ', yavrum.'], mood: 'Bilge',
    t0: ['Ağaçları kesme, budayabilirsin. Kesilen ağacın ruhu küser.', 'Orman yabancıyı sever ama yalancıyı sevmez.'],
    t1: ['Bugün bir baykuş seni sordu. Şaka değil, ormanda haber çabuk yayılır.', 'Emre koyunlarını yine ormana sokmuş. Torunum ama bunu affetmem.'],
    t2: ['Senin gözlerinde Osman\'ın sabrı var. Ormana iyi bakarsın, biliyorum.', 'Öldüğümde beni yaşlı meşenin altına gömsünler. Sen söylersin onlara.'],
    mem: ['Gençken bir kurdu kapanından kurtardım. Yıllarca her kış kapımın önüne bir tavşan bıraktı.', 'Yaşlı Orman\'daki taş heykel ben doğmadan oradaydı. Dedem, onun dedesinden önce olduğunu söylerdi.', 'Osman ölmeden bir gece önce ormana geldi. "Selim, halkayı kapatamazsam torunum kapatacak" dedi. Seni kastettiğini şimdi anlıyorum.'] },
  emre: { tail: ['...', '. Koyunlar da öyle düşünüyor.'], mood: 'Utangaç',
    t0: ['Ah, merhaba. Pek konuşkan değilim, kusura bakma.', 'Koyunlar beni sever. İnsanlar... emin değilim.'],
    t1: ['Bugün bir kuzu doğdu. Adını henüz koymadım. Sen bir şey önerir misin?', 'Selin dün geceyi yine hastanede geçirdi. Ona çay götürüyorum.'],
    t2: ['Seninle konuşmak kolay. Neden bilmiyorum.', 'Kavalımla bir ezgi yaptım. Sana çalabilirim. Kimseye söyleme.'],
    mem: ['Babam çobandı. Ben altı yaşındayken bir kış dağdan dönmedi. Kavalı geri geldi.', 'Selin\'le dere kenarında tanıştık. Koyunum onun sepetini yemişti.', 'Dağ yolunda siyah cüppeli adamlar gördüm. Kuzu kesiyorlardı. Kaçtım. Kimseye söylemedim, sana söylüyorum.'] },
  selin: { tail: ['. Kendine iyi bak.', ', doktor tavsiyesi.'], mood: 'Yorgun',
    t0: ['Bir yerin acıyorsa söyle. Utanma, ben doktorum.', 'Ellerin nasırlanmış. Tarla işi zor, biliyorum.'],
    t1: ['Bayılıp durma, olur mu? Seni taşımak her seferinde belimi ağrıtıyor.', 'Ece yine resim yapmak için ders kaçırmış. Kime çekti bu kız?'],
    t2: ['Şehirde büyük hastaneler var ama hiçbirinde hastalarım bana ismimle seslenmezdi.', 'Bir gün sen hastalanırsan, ben de geceyi başında geçiririm. Bil bunu.'],
    mem: ['Tıp fakültesinde ilk yılımda bayıldım, kadavra görünce. Şimdi gülüyorum.', 'Emre bana evlenme teklifini koyunların önünde etti. Koyunlar alkışladı sandım.', 'Osman\'ın ölüm raporunu ben yazdım. "Kalp durması" dedim. Ama boynunda yanık bir halka izi vardı. Kimseye söylemedim.'] },
  ece: { tail: ['!', '. Renkler her şeyi anlatır.'], mood: 'Hayalperest',
    t0: ['Seni çizebilir miyim? Kıpırdama! Tamam, kıpırdayabilirsin.', 'Gökyüzünün bugünkü rengi... maviyle mor arası. Adı yok bu rengin.'],
    t1: ['Çiftliğinin resmini yaptım. Biraz fazla çiçek koymuş olabilirim.', 'Annem doktor olmamı istiyor. Ben de ona bir doktor resmi verdim.'],
    t2: ['En güzel tablom seninle olacak. Henüz ne çizeceğimi bilmiyorum ama sen içinde olacaksın.', 'Bir gün sergi açarsam ilk davetiye senin.'],
    mem: ['Beş yaşında duvara gökkuşağı çizdim. Babam üstünü boyamadı, hâlâ evimizde.', 'Şehirdeki sanat okulu beni kabul etti. Gitmedim. Henüz değil.', 'Rüyamda hep aynı şeyi çiziyorum: kırmızı bir halka, ortasında açık bir göz. Uyanınca kâğıtta buluyorum.'] },
  kemal: { tail: [', buyur otur!', '. Afiyet olsun!'], mood: 'Güler yüzlü',
    t0: ['Han açık, çay taze. Gerisini sonra konuşuruz.', 'Yolcu musun, köylü mü? Fark etmez, ikisine de çorba var.'],
    t1: ['Gül\'ün yeni tarifini denedin mi? Ben üç tabak yedim, sakın söyleme.', 'Akşam toplanıyoruz, Kaan çalacak. Sen de gel.'],
    t2: ['Hanın kapısı sana hep açık. Gecenin ikisinde bile.', 'Bir gün bu hanı bırakırsam, sana bırakmak isterim. Şaka değil.'],
    mem: ['Bu hanı babamdan aldım, o da dedesinden. Duvardaki çentikler dört kuşağın boy ölçüsü.', 'Gül\'e ilk aşure günü âşık oldum. Kazanı birlikte karıştırdık.', 'Han defterinde Osman\'ın son gecesi yazıyor: "Üç yabancı, siyah paltolu, çay içmediler." Onları bir daha görmedim.'] },
  gul: { tail: [', ye bakalım!', '. Tuzu kararında.'], mood: 'Şefkatli',
    t0: ['Aç mısın? Yüzünden belli. Otur, getiriyorum.', 'Mutfağıma girmek yasak ama sana bir lokma tattırırım.'],
    t1: ['Senin tarladan gelen domatesler bir harika. Menemenin sırrı onlar.', 'Kemal yine gizlice tatlı yemiş. Kaşığı yalanmış buldum.'],
    t2: ['Annemin tarif defterini sana göstereyim. Bunu kızıma bile göstermedim.', 'Seni beslemek bana iyi geliyor. Biraz kilo al, olur mu?'],
    mem: ['Annem yemekleri ölçmeden yapardı. "Göz kararı, gönül kararı" derdi.', 'İlk düğün yemeğimi on yedi yaşında pişirdim. Pilav yandı, ama herkes yedi.', 'Osman her perşembe mercimek çorbası içerdi. Son perşembe kâsesine dokunmadı. "Tadı demir gibi" dedi.'] },
};
const VOICE_GENERIC = { tail: ['.'], mood: 'Dostça', t0: ['Merhaba, yeni komşu.'], t1: ['Seni görmek güzel.'], t2: ['Sen artık bizdensin.'], mem: [] };

// ---------------- tekrar engelli cümle seçimi ----------------
const stripGreet = l => String(l).replace(/^(Günaydın|İyi günler|İyi akşamlar|İyi geceler|Merhaba|Selam|Hey)[^\s]*[,!.]?\s+/i, '').trim();
function heardRecently(pname, line) { const H = (W.heard = W.heard || {})[pname] || {}; const d = H[line]; return d !== undefined && W.day - d < 5; }
function markHeard(pname, line) { W.heard = W.heard || {}; const H = W.heard[pname] || (W.heard[pname] = {}); H[line] = W.day; const ks = Object.keys(H); if (ks.length > 400) for (const k of ks) if (W.day - H[k] > 6) delete H[k]; }
function voiceLine(id, pname, h) {
  const V = VOICE[id] || VOICE_GENERIC, tier = h >= 6 ? V.t2 : h >= 2 ? V.t1 : V.t0;
  // sırayla anlatılan anılar: 1, 3, 5. kalpte birer tane
  W.mem = W.mem || {}; const mk = pname + '|' + id, told = W.mem[mk] || 0, need = [1, 3, 5];
  if (V.mem && told < V.mem.length && h >= need[told] && Math.random() < .5) { W.mem[mk] = told + 1; return '📖 ' + V.mem[told]; }
  const opts = tier.filter(l => !heardRecently(pname, l)); if (!opts.length) return null;
  return pick(opts);
}
const _talkLineS = talkLine;
talkLine = function (id, pname, h, again) {
  const V = VOICE[id] || VOICE_GENERIC;
  let line = null;
  if (!again && Math.random() < .4) line = voiceLine(id, pname, h);
  for (let i = 0; !line && i < 12; i++) { const l = _talkLineS(id, pname, h, again); if (/^(💬|📖)/.test(l) || !heardRecently(pname, stripGreet(l))) line = l; }
  if (!line) line = voiceLine(id, pname, h) || pick(V.t0.concat(V.t1));
  markHeard(pname, stripGreet(line));
  // köylüye has ağız: ara sıra kendi deyişiyle bitir
  if (!/^(💬|📖)/.test(line) && V.tail && Math.random() < .3 && /[.!]$/.test(line)) line = line.replace(/[.!]$/, '') + pick(V.tail);
  return line;
};

// ---------------- ruh hâli (konuşma kutusunda görünür) ----------------
function npcMood(id) {
  const V = VOICE[id] || VOICE_GENERIC, wt = W.weather || 'sun', t = W.time;
  if (typeof isBday === 'function' && isBday(id)) return '🎂 Doğum günü';
  if (t >= 1260 || t < 360) return '😴 Uykulu';
  if (wt === 'storm') return '😟 Tedirgin';
  if (wt === 'rain' && ['riza', 'emre', 'selim'].includes(id)) return '🌧️ Keyifsiz';
  return ({ Meraklı: '🧐', Sakin: '😌', Neşeli: '😄', Ciddi: '😐', Çalışkan: '💪', Düşünceli: '🤔', Heyecanlı: '🤩', Hevesli: '😃', Resmî: '🎩', Bilge: '🦉', Utangaç: '😳', Yorgun: '😮‍💨', Hayalperest: '🎨', 'Güler yüzlü': '😊', Şefkatli: '🥰', Dostça: '🙂' }[V.mood] || '🙂') + ' ' + V.mood;
}
const _showDialogS = showDialog;
showDialog = function (d) {
  _showDialogS(d);
  try { const r = $('dlgRole'), def = NPCS[d.npc]; if (r && def) r.innerHTML = `${def.role} <span class="dlgMood">${npcMood(d.npc)}</span>`; if (d.text && /❤️|kalp oldu|hediye etti/.test(d.text)) heartBurst(d.npc); } catch (e) { }
};
function heartBurst(id) {
  const s = W.npcs && W.npcs[id]; if (!s || typeof particles === 'undefined') return;
  const x = (s.rx ?? s.x) * T, y = (s.ry ?? s.y) * T - 20;
  for (let i = 0; i < 10; i++) particles.push({ x, y, vx: (Math.random() - .5) * 40, vy: -30 - Math.random() * 30, l: 1, c: ['#ff5a72', '#ff8aa0', '#ffd0dc'][i % 3], s: 2 });
  if (typeof sfx === 'function') sfx('pickup', .5);
}

// ---------------- 6 kalp sahneleri ----------------
const HE6 = {
  fatma: ['room', [['', 'Fatma Teyze dükkanı erken kapatmış, tezgahın üstünde bir kavanoz tohum duruyor.'], ['Fatma Teyze', 'Bunları deden bıraktı. "Torunum gelince ver" dedi. On yıl bekledim.'], ['Fatma Teyze', 'Herkes dedikoducu der bana. Ama bu sırrı on yıl tuttum, bak.'], ['Fatma Teyze', 'Ek bunları evladım. Osman\'ın toprağı Osman\'ın tohumunu tanır.']], ['s_pumpkin', 5]],
  riza: ['lake', [['', 'Şafak sökerken Rıza kayığını sana doğru sürüyor.'], ['Balıkçı Rıza', 'Bin hadi. Kimseyi kayığıma almam, biliyorsun.'], ['', 'Göl sessiz. Sis suyun üstünde dans ediyor.'], ['Balıkçı Rıza', 'Deden beni bu gölden çıkardı. Şimdi ben seni gölün ortasına götürüyorum. Hesap kapandı say.'], ['Balıkçı Rıza', 'Bak, şurası en derin yer. Fırtınada bile burası durgun. Neden, kimse bilmez.']], ['f_alabalik', 2]],
  mert: ['cave', [['', 'Mert yirminci katta bir duvarın önünde, fenerini sana uzatıyor.'], ['Madenci Mert', 'Bak. Bu işaretleri deden kazımış.'], ['', 'Duvarda bir halka, ortasında bir göz. Altında bir tarih: ölümünden bir hafta öncesi.'], ['Madenci Mert', 'Kimseye göstermedim. Zeynep\'e bile. Ama sen bilmelisin.'], ['Madenci Mert', 'Aşağıda bir şey var dostum. Ve deden onu kapatmaya çalışıyordu.']], ['iron_kulce', 2]],
  zeynep: ['room', [['', 'Zeynep örsün başında, elinde yıldız dişli tuhaf bir anahtar.'], ['Demirci Zeynep', 'Bunu deden için dövdüm. Ölmeden iki gün önce.'], ['Demirci Zeynep', 'Kopyasını gizlice yaptım. Neden bilmiyorum. İçimden bir ses yap dedi.'], ['Demirci Zeynep', 'Al. Ne açtığını bulduğunda bana da söyle. Merak etmem, ama... söyle.']]],
  ahmet: ['farm', [['', 'Ahmet ahırın arkasında bir döşeme tahtasını kaldırıyor.'], ['Usta Ahmet', 'Burası. Deden bu odayı yaptırdı, içine ne koyduğunu hiç söylemedi.'], ['Usta Ahmet', 'Kilidi değiştirmiş. Benim anahtarım uymuyor artık.'], ['Usta Ahmet', 'Belki sen açarsın bir gün. Ben sadece kapıyı gösterebilirim.']]],
  ayse: ['room', [['', 'Ayşe okulun arşivinde, tozlu bir defteri açıyor.'], ['Ayşe Yılmaz', 'Dedenin çocukluk defteri. Bak, burada bir resim var.'], ['', 'Çocuk eliyle çizilmiş bir halka. Altında: "Babam buna yaklaşma dedi."'], ['Ayşe Yılmaz', 'Bu köyde herkes bir şey biliyor ama kimse tamamını bilmiyor. Belki sen birleştirirsin.']], ['kitap', 1]],
  elif: ['forest', [['', 'Elif seni ormanda gizli yerine götürüyor: kocaman bir çınarın kovuğu.'], ['Elif', 'Burası benim kalem! Kimseye söylemedim, sadece sana!'], ['Elif', 'Bak, burada deden bana bir kutu sakladı. "Büyüyünce aç" dedi.'], ['Elif', 'Ama ben korkuyorum. Sen açar mısın? Birlikte?'], ['', 'Kutunun içinde kurutulmuş bir çiçek ve bir not var: "Korkma. Halka kırılabilir."']]],
  can: ['inn2', [['', 'Can handa sahneye çıkıyor, elleri titriyor.'], ['Can', 'Bu ilk konserim. Herkes burada... ama ben sadece seni görmek istedim.'], ['', 'Şarkı biraz yanlış başlıyor, sonra güzelleşiyor. Han alkışa boğuluyor.'], ['Can', 'Duydun mu? Alkışladılar! Gerçekten alkışladılar!']], ['kahve', 2]],
  hasan: ['room', [['', 'Muhtar Hasan kilitli bir dolaptan sararmış bir dosya çıkarıyor.'], ['Muhtar Hasan', 'Kırk yıllık bir yangın raporu. Yanan ev, Kara Halka\'nın toplandığı ev.'], ['Muhtar Hasan', 'Yangını çıkaran kişinin adı karalanmış. Ama el yazısını tanıyorum.'], ['Muhtar Hasan', 'Osman ağabeyin yazısı bu. Deden o geceyi kimseye anlatmadı. Belki de anlatamadı.']]],
  selim: ['forestnight', [['', 'Selim Dede ateşin başında, alevlere bakıyor.'], ['Ormancı Selim Dede', 'Deden son gecesi buradaydı. Bu ateşin başında.'], ['Ormancı Selim Dede', '"Selim, halkayı kapatamazsam torunum kapatacak" dedi.'], ['Ormancı Selim Dede', 'Seni ilk gördüğümde anladım. Gözlerin aynı. Sabrın aynı.'], ['Ormancı Selim Dede', 'Orman seni koruyacak yavrum. Ama sen de ormanı korumalısın.']]],
  emre: ['night', [['', 'Emre seni dağ yolunda bekliyor, elinde kaval.'], ['Çoban Emre', 'Burada... burada onları gördüm. Siyah cüppeliler.'], ['Çoban Emre', 'Kimseye söylemedim, korktum. Selin\'e bile.'], ['Çoban Emre', 'Ama sen deden gibisin. Korkmuyorsun. Belki ben de korkmamayı öğrenirim.'], ['', 'Emre kavalını çalıyor. Ezgi dağlarda yankılanıyor, sanki karanlığı biraz itiyor.']]],
  selin: ['room', [['', 'Doktor Selin muayenehanenin kapısını kilitliyor, perdeleri çekiyor.'], ['Doktor Selin', 'Dedenin ölüm raporunu ben yazdım. "Kalp durması" dedim.'], ['Doktor Selin', 'Ama boynunda yanık bir halka izi vardı. Hiçbir hastalık böyle iz bırakmaz.'], ['Doktor Selin', 'Korktum ve sustum. Bir doktor susmamalı. Özür dilerim.']]],
  ece: ['town2', [['', 'Ece sana bir tuval uzatıyor, elleri boyalı.'], ['Ressam Ece', 'Her gece aynı rüyayı görüyorum ve uyanınca bunu çizmiş buluyorum.'], ['', 'Tuvalde kırmızı bir halka, ortasında açık bir göz. Kenarda küçük bir figür: sen.'], ['Ressam Ece', 'Sen neden resmimdesin bilmiyorum. Ama elinde ışık var. Bu iyi bir şey, değil mi?']]],
  kemal: ['inn2', [['', 'Kemal kapalı handa eski bir defteri açıyor.'], ['Hancı Kemal', 'Dedenin son gecesi buradaydı. Bak, yazmışım: "Üç yabancı, siyah paltolu."'], ['Hancı Kemal', 'Çay içmediler. Bu handa çay içmeyen kimse görmedim.'], ['Hancı Kemal', 'Deden onlarla konuştu, sonra sapsarı çıktı. Ertesi sabah... biliyorsun.']], ['corba', 2]],
  gul: ['room', [['', 'Gül mutfakta, önünde iki kâse mercimek çorbası.'], ['Aşçı Gül', 'Deden her perşembe bunu içerdi. Son perşembe "tadı demir gibi" dedi.'], ['Aşçı Gül', 'O gün tencereyi başkası karıştırdı. Mutfağıma girmesine izin verdim. Yabancı biri.'], ['Aşçı Gül', 'Kendimi hiç affetmedim. Bu kâse senin. Bu sefer ben pişirdim, sadece ben.']], ['corba', 3]],
};
for (const [id, sc] of Object.entries(HE6)) if (HE[id] && !HE[id][6]) HE[id][6] = sc;
const _heartCheckS = heartCheck;
heartCheck = function (pname, id, pts, r) {
  if (_heartCheckS(pname, id, pts, r)) return true;
  const E = HE[id]; if (!E || !E[6]) return false;
  W.hev = W.hev || {}; const seen = W.hev[pname] || (W.hev[pname] = []);
  if (seen.includes(id + 6) || hearts(pts) < 6) return false;
  seen.push(id + 6); const rew = E[6][2]; if (rew && IT[rew[0]]) r.give[rew[0]] = (r.give[rew[0]] || 0) + rew[1];
  r.hev = `heart:${id}:6`; dirty = true; return true;
};
