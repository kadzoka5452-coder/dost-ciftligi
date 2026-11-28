'use strict';
/* =========================================================
   Köylülerin haftalık hayatı ve derinleştirilmiş kişilikleri
   - Günlük program haftanın gününe göre değişir: Pazar tatil
     (dükkanlar kapalı, göl pikniği, meydan sohbeti), Cumartesi
     pazar yeri, Perşembe muhtarlıkta köy toplantısı, Cuma han
     gecesi erken başlar, Salı Rıza gece balığına çıkar.
   - Her köylünün karakteri, geçmişi, hikayeye tepkileri, gece
     korkuları ve kalp arttıkça açtığı sırları vardır.
   ========================================================= */
for (const d of Object.values(NPCS)) { d.fam = d.fam || []; d.lines = d.lines || {}; for (const k of ['low', 'mid', 'high', 'home', 'work', 'about']) d.lines[k] = d.lines[k] || ['...']; }
const WEEKDAY = () => W ? (W.day - 1) % 7 : 0; // 0 Pazartesi … 6 Pazar
const WD_NAME = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const BIZ = { fatma: 'in_shop', ahmet: 'in_workshop', zeynep: 'in_purple', selin: 'in_green', hasan: 'in_hall' };
const LAKE_PICNIC = [[20, 12], [22, 12], [24, 12], [26, 12], [21, 14], [25, 14], [23, 10], [27, 10]];
const PLAZA = [[28, 20], [31, 20], [34, 21], [27, 23], [32, 23], [29, 18], [35, 18], [25, 21]];
const HALL_SEATS = [[8, 10], [10, 10], [12, 10], [13, 11], [9, 11], [11, 11]];
function wpt(t, map, x, y, r = 1) { const m = MAPS[map]; if (!m) return [t, map, x, y, r]; const [nx, ny] = nearestWalkable(m, x, y); return [t, map, nx, ny, r]; }
// haftanın gününe göre program (temel programın üzerine)
function weekSched(id, base, wd) {
  const home = base[0], eve = base.filter(e => e[0] >= 1100), day = base.filter(e => e[0] > 0 && e[0] < 1100);
  const idx = Object.keys(NPCS).indexOf(id), H = (t) => [t, home[1], home[2], home[3], 0];
  const fam = { ahmet: 0, ayse: 1, elif: 2, can: 3, emre: 4, selin: 5, ece: 6, fatma: 7 };
  // Pazar: tatil
  if (wd === 6) {
    if (['ahmet', 'ayse', 'elif', 'can'].includes(id)) { const p = LAKE_PICNIC[fam[id]], q = PLAZA[fam[id]]; return [home, H(480), wpt(600, 'lake', p[0], p[1], 1), wpt(900, 'town', q[0], q[1], 2), ...eve]; }
    if (['emre', 'selin', 'ece'].includes(id)) { const p = LAKE_PICNIC[fam[id]]; return [home, H(480), wpt(660, 'forest', 25 + fam[id], 30, 2), wpt(840, 'lake', p[0], p[1], 1), ...eve]; }
    if (id === 'fatma') return [home, wpt(540, 'in_shop', 3, 4, 0), wpt(660, 'town', 29, 21, 2), wpt(840, 'lake', 27, 10, 1), wpt(1000, 'town', 27, 22, 2), ...eve];
    if (id === 'zeynep' || id === 'mert') return [home, H(480), wpt(600, 'forest', id === 'mert' ? 24 : 26, 32, 3), wpt(840, 'town', PLAZA[idx % 8][0], PLAZA[idx % 8][1], 2), ...eve];
    if (id === 'hasan') return [home, wpt(540, 'in_hall', 12, 5, 0), wpt(660, 'town', 30, 16, 2), wpt(900, 'in_hall', 12, 5, 0), ...eve];
    if (id === 'bahattin') return [home, ...day.filter(e => e[0] < 720), wpt(720, 'town', 33, 22, 2), wpt(900, 'mine', 14, 10, 4), ...eve];
    return base;
  }
  // Cumartesi: sabah meydanda pazar yeri, çocuklar gölde
  if (wd === 5) {
    if (['ayse', 'mert', 'emre', 'ece', 'selim', 'zeynep'].includes(id)) { const q = PLAZA[idx % 8]; return [home, ...day.filter(e => e[0] < 540), wpt(540, 'town', q[0], q[1], 2), ...day.filter(e => e[0] >= 720), ...eve].sort((a, b) => a[0] - b[0]); }
    if (id === 'elif' || id === 'can') { const p = LAKE_PICNIC[fam[id]]; return [home, H(480), wpt(600, 'town', 30 + fam[id], 22, 2), wpt(780, 'lake', p[0], p[1], 2), ...eve]; }
    return base;
  }
  // Perşembe: muhtarlıkta köy toplantısı (14:00-16:00)
  if (wd === 3 && ['hasan', 'ahmet', 'mert', 'selim', 'emre', 'fatma'].includes(id)) {
    const seat = id === 'hasan' ? [15, 8] : HALL_SEATS[['ahmet', 'mert', 'selim', 'emre', 'fatma'].indexOf(id)];
    const keep = base.filter(e => e[0] < 840 || e[0] >= 960), at960 = base.filter(e => e[0] <= 960).slice(-1)[0] || home;
    const out = [...keep, wpt(840, 'in_hall', seat[0], seat[1], 0)]; if (!keep.some(e => e[0] === 960)) out.push([960, ...at960.slice(1)]); return out.sort((a, b) => a[0] - b[0]);
  }
  // Cuma: han gecesi erken başlar
  if (wd === 4 && !['kemal', 'gul', 'kordi'].includes(id)) return base.map(e => e[1] === 'in_inn' && e[0] >= 1100 ? [1020, ...e.slice(1)] : e).filter(e => !(e[0] > 1020 && e[0] < 1100 && e[1] !== 'in_inn')).sort((a, b) => a[0] - b[0]);
  // Salı: Rıza gece balığına çıkar
  if (wd === 1 && id === 'riza') return [...base.filter(e => e[0] < 1100), wpt(1100, 'lake', 30, 18, 1), H(1380)];
  // Çarşamba: Doktor Selin öğleden sonra köyü dolaşır
  if (wd === 2 && id === 'selin') return [home, ...day.filter(e => e[0] < 780), wpt(780, 'town', 31, 23, 3), wpt(960, 'farm', 30, 13, 2), ...eve].sort((a, b) => a[0] - b[0]);
  return base;
}
// host: her sabah o günün programını kur
function applyWeek() {
  if (!W) return; const wd = WEEKDAY();
  for (const [id, d] of Object.entries(NPCS)) {
    if (d._fest || d._sp) continue; if (!d.schedBase) d.schedBase = d.sched.map(e => [...e]);
    try { d.sched = weekSched(id, d.schedBase, wd); } catch (e) { d.sched = d.schedBase; }
    if (W.npcs && W.npcs[id]) W.npcs[id].si = -1;
  }
  applyWeek.day = W.day;
}
setInterval(() => { try { if (W && running && role === 'host' && innEvenings.done && applyWeek.day !== W.day) applyWeek(); } catch (e) { } }, 500);
// dükkan kapalı mesajları haftanın gününe göre
function closedMsg(who, open) { const wd = WEEKDAY(); if (wd === 6) return `🔒 Bugün Pazar, ${who} tatilde. Yarın gel!`; if (wd === 3 && W.time >= 840 && W.time < 960) return `🏛️ ${who} muhtarlıkta köy toplantısında (14:00–16:00).`; return open; }

// ---------------- karakter derinliği ----------------
// trait: karakter özü · wk: haftanın günlerine özel sözler · st: hikaye bölümüne göre (index ≥) · night: gece/paranormal · sec: kalp eşiklerinde açılan sırlar [3, 6, 9]
const DEPTH = {
  fatma: { trait: 'Dedikoducu ama şefkatli; herkesin derdini dinler, kimseye söylemez (söyler).',
    wk: { 6: ['Pazar günü dükkanı kapatırım evladım, bir gün de ben nefes alayım.', 'Göl kenarında çay içmek gibisi yok. Rıza balık tutar, ben izlerim.'], 3: ['Perşembe toplantısında yine herkes bağıracak, Hasan da susacak. Her hafta aynı!'], 1: ['Salı günleri tedarikçi gelir, raflar dolar. Erken gelen kapar!'] },
    st: { 0: ['Osman her sabah ekmek almaya gelirdi. Son haftalarda gelmedi. Gözleri hep ormana kaçardı.'], 2: ['Geceleri dükkanın camına biri vuruyor. Bakıyorum, kimse yok. Kapıya tuz döktüm, annem öyle yapardı.'], 4: ['Kara Halka... O adı annem fısıldayarak söylerdi. Ben çocukken iki çoban kaybolmuştu, kimse aramadı.'] },
    night: ['Bu saatte dışarıda ne işin var? Eve git, kapını kilitle!', 'Duydun mu? Ormandan yine o ses geliyor...'],
    sec: ['Eşim öldüğünde dükkanı kapatacaktım. Osman gelip rafları benimle dizdi. Hiç konuşmadan, bütün gün.', 'Gençken Osman\'a âşıktım, bilir misin? O ise toprağa âşıktı. Hahaha, sakın kimseye söyleme!', 'Osman ölmeden bir gün önce bana bir paket bıraktı: "Torunum gelirse ver" dedi. İçinde sadece bir tutam tuz ve bir muska vardı. Al, artık senin.'] },
  riza: { trait: 'Suskun, gözlemci; az konuşur ama gördüğünü unutmaz.',
    wk: { 1: ['Salı geceleri ay suya düşer. Balık o zaman yemlenir. Bu gece göldeyim.'], 6: ['Pazar mı? Benim için her gün göl günü.'] },
    st: { 1: ['Gece gölün ortasında ışıklar gördüm. Kayıkla yaklaştım; söndüler. Su buz gibiydi, yaz ortasında.'], 3: ['Osman\'la son konuşmamızda bana bir harita çizdi. Kuyu, heykel, sandık... Ne demek istediğini şimdi anlıyorum.'], 5: ['Halka\'nın adamları gece gölden su taşıyor. Ayinleri için. O suda artık balık yok.'] },
    night: ['Şşş... Sesini alçalt. Su dinler.', 'Gece balığa çıkan bilir: karanlıkta yalnız değilsin.'],
    sec: ['Ablam Fatma beni büyüttü. Annemiz erken öldü. Ona ne kadar borçlu olduğumu hiç söyleyemedim.', 'Oğlum Burak şehre gitmek istedi, izin vermedim. Şimdi çiçek yetiştiriyor, mutlu. Ama bazen bana öyle bakıyor ki...', 'Osman öldüğü gece kuyunun oradan kayıkla geçiyordum. Kukuletalı üç kişi gördüm. Korktum, saklandım. Onu kurtarabilirdim belki. Bu yükü taşıyamıyorum artık.'] },
  mert: { trait: 'İçine kapanık madenci; karanlıktan değil, insanlardan çekinir.',
    wk: { 6: ['Pazar günü madene girmem. Zeynep\'le ormanda yürürüz, ağzımı açmadan.'], 3: ['Toplantıda ne konuşacağım ki? Taşı sorun, anlatırım.'] },
    st: { 2: ['Madenin 15. katında duvarlarda halkalar kazılı. Eskiden yoktu. Birileri aşağı iniyor.'], 5: ['Derinlerde taşlar ağlıyor gibi. Kulağını duvara daya, nabız duyarsın.'] },
    night: ['Maden geceleri farklı konuşur.', 'Karanlıktan korkma. Karanlıkta saklanandan kork.'],
    sec: ['Babam bir göçükte öldü. O günden beri madende şarkı söylerim; sessizlik daha korkunç.', 'Zeynep\'e evlenme teklifimi bir demir yüzükle yaptım. Kendi döktü onu, ben sadece taşı buldum.', 'Bir gece 30. katta kukuletalı birini gördüm, aşağı iniyordu. Takip ettim, kayboldu. Kimseye söylemedim çünkü yüzünü tanıdım... ama emin değilim.'] },
  zeynep: { trait: 'İnatçı, gururlu demirci; zor güvenir, güvenince de sonuna kadar.',
    wk: { 6: ['Ocak Pazar soğur, ben de. Bir gün dinlenmezsem çekiç elimden kayar.'], 5: ['Cumartesi pazarda demir eşya satarım. Pazarlık edenlerden nefret ederim, söyleyeyim.'] },
    st: { 2: ['Geçen hafta biri bana gümüş muska dövdürmek istedi. Üstüne halka işareti. Reddettim. Pelerinliydi.'], 4: ['Senin için gümüş bir hançer dövdüm. Cin demirden korkarmış derler. Gümüşten daha da çok.'] },
    night: ['Ocağın ateşi geceleri mavi yanıyor. Bu iyiye işaret değil.'],
    sec: ['Demirciliği babamdan öğrendim. Kız başına yapamazsın dediler. Şimdi bütün köyün aletleri benim elimden geçiyor.', 'Mert\'le çocuğumuz olmadı. Bazen ocağın başında ona isim koyarım, kimse duymadan.', 'Osman ölmeden önce bana bir kilit yaptırdı; anahtarı tek, kopyası yok. Sandığın kilidi buydu demek.'] },
  ahmet: { trait: 'Çalışkan, ailesine düşkün usta; sorunları el emeğiyle çözer.',
    wk: { 6: ['Pazar ailenin günü! Gölde mangal yakarız, Can gitar çalar, ben de yanık köfte yaparım.'], 3: ['Perşembe toplantısında köprü tamirini yine konuşacağız. Üç yıldır konuşuyoruz!'] },
    st: { 1: ['Osman\'ın kapısındaki menteşeler sökülmüş. İçeriden değil, dışarıdan. Kimse bunu sormadı.'], 4: ['Evin kapısına demir çivi çaktım, pencerelere de. Çocuklarım için. Gülme, sen de yap.'] },
    night: ['Bu saatte atölyede tek başıma kalmıyorum artık.'],
    sec: ['İlk evimi Osman\'la birlikte yaptım. Çatıdan düştüm, beni o tuttu. Kolunu kırdı, bir kere bile şikayet etmedi.', 'Ayşe ile okulun çatısında tanıştık. O ders veriyordu, ben çatıyı onarıyordum. Hâlâ bana "çatıdaki adam" der.', 'Osman benden çiftlik evinin döşemesinin altına gizli bir bölme yaptırdı. Ne koyduğunu bilmiyorum. Bakmak sana düşer.'] },
  ayse: { trait: 'Sabırlı öğretmen; mantığa inanır ama korkusunu çocuklarından saklar.',
    wk: { 6: ['Pazar sabahları çocuklarla göle gideriz. Elif kurbağa toplar, ben de sayarım.'], 5: ['Cumartesi pazarından okul için defter alırım. Kalem hep eksik!'] },
    st: { 2: ['Öğrencilerim aynı kâbusu görmeye başladı: kuyunun içinden çağıran biri. Bu tesadüf olamaz.'], 4: ['Okulun arşivinde 1974 tarihli bir gazete buldum: "Ormanda ayin yapan grup dağıtıldı." Osman\'ın adı tanıklar arasında.'] },
    night: ['Elif ile Can uyudu mu bilmiyorum, onları kontrol etmeliyim.'],
    sec: ['Şehirde öğretmenlik teklifi aldım, reddettim. Annem Fatma yalnız kalırdı. Pişman değilim. Çoğu zaman.', 'Can\'ın şehre gitmek istediğini biliyorum. Gitmesine izin vereceğim. Ahmet\'e söylemedim henüz.', 'Osman bana çocuklara korunma duası öğretmemi istemişti. "Masal gibi anlat" dedi. Şimdi neden istediğini anlıyorum.'] },
  elif: { trait: 'Meraklı, cesur küçük kız; hayvanlarla konuşur, büyüklerin söylemediklerini duyar.',
    wk: { 6: ['Pazar günü gölde kurbağa yarışı yaptık! Benimki kazandı, adı Zıpzıp!'], 5: ['Cumartesi Can abimle göle kaçıyoruz, anneme söyleme!'] },
    st: { 1: ['Gece pencereden bir adam gördüm. Ayakları ters dönüktü! Annem rüya dedi ama değildi.'], 3: ['Kedin bana kuyunun yerini gösterdi. Hayvanlar her şeyi bilir.'] },
    night: ['Uyuyamıyorum. Fısıltılar yine başladı...'],
    sec: ['Büyüyünce veteriner olacağım, Deniz abla gibi!', 'Osman dede bana gizlice şeker verirdi. Bir gün "korkunca bu taşı sık" diye mavi bir boncuk verdi. Hep cebimde.', 'Osman dedeyi son gördüğümde ağlıyordu. "Elif, büyüklere güvenme ama torunuma güven" dedi. Sana güveniyorum.'] },
  can: { trait: 'Hayalperest genç gitarist; şehre gitmek ister, köyü sevdiğini kabul etmez.',
    wk: { 6: ['Pazar mangalında gitar çalmak zorundayım. Ailemin canlı müzik sistemiyim.'], 5: ['Cumartesi Elif\'le göle kaçıyoruz. Babam bilmesin.'] },
    st: { 2: ['Gece ormanda kayıt yaptım, şarkı için ses lazımdı. Kaydı dinleyince ilahi sesleri çıktı. Ben orada yalnızdım.'], 5: ['Gitarın teli gece kendiliğinden koptu. Altı tel birden. Artık geceleri çalmıyorum.'] },
    night: ['Gece çalmayı bıraktım. Biri hep eşlik ediyor gibi.'],
    sec: ['Şehirde bir müzik okulundan kabul aldım. Kimseye söylemedim. Gitsem mi?', 'Aslında köy şarkıları yazıyorum. Şehirdekiler anlamaz belki ama ruhları var.', 'Osman dede bana dedemin eski bağlamasını vermişti. "Kötü ruhlar telden korkar" demişti. Şaka sanmıştım.'] },
  hasan: { trait: 'Ağırbaşlı muhtar; köyü korumak için susmayı seçmiş, geçmişinin yükünü taşıyor.',
    wk: { 3: ['Perşembe köy toplantısı var, 14:00\'te muhtarlıkta. Gel, sesin olsun.'], 6: ['Pazar günü meydanda herkesi dinlerim. Resmi olmayan muhtarlık günü.'] },
    st: { 0: ['Osman\'ı kuyunun başında ben buldum. Elinde yarım bir muska vardı. Polise vermedim. Neden mi? Bilmiyorum. Korktum.'], 3: ['Arşivde 1974 dosyası eksik. Birisi almış. Anahtarı sadece bende ve... eski muhtarda vardı.'], 5: ['Kerem köye geldiğinden beri imar planları değişiyor. Kuyu, heykel, maden... hepsi "koruma alanı" ilan edilmek isteniyor.'] },
    night: ['Muhtar olarak gece devriyesi başlattım. Gönüllü azlığı... anlarsın.'],
    sec: ['Muhtarlığa aday olduğumda kimse oy vermeyecek sanıyordum. Osman kapı kapı dolaştı benim için.', 'Hiç evlenmedim. Gençken sevdiğim kız şehre gitti. Mektuplarını hâlâ saklarım.', 'Halka\'nın ayinine gittiğim o gece Osman beni çemberden çekip çıkardı. "Kendine gel" dedi. Yıllarca ona borçlu yaşadım, sonunda ödeyemeden gitti.'] },
  selim: { trait: 'Yaşlı ormancı; ormanın dilini okur, eski inanışları bilir.',
    wk: { 1: ['Salı günleri ormanın kuzeyini dolaşırım. Ağaçlar bana kimin geçtiğini söyler.'], 3: ['Toplantıya gidip yine "ormanda tuhaflıklar var" diyeceğim. Yine gülecekler.'] },
    st: { 1: ['Ağaç kabuklarına halkalar kazınmış. Bu işaretleri dedem anlatırdı: "kapı izleri".'], 3: ['Kuyu eskiden "dilek kuyusu"ydu. Halka onu "çağırma kuyusu"na çevirdi.'], 4: ['Heykel Halka\'dan önce de oradaydı. Koruyucuydu. Gözlerine bak; birisi oyup kırmızı taş takmış.'] },
    night: ['Orman geceleri nefes alır. Bu aralar nefesi ağır.'],
    sec: ['Karım ormanda yaşamayı hiç sevmedi ama benim için kaldı. Mezarı çam ağacının altında; her sabah selam veririm.', 'Oğlum Emre çoban oldu, ben ormancı. Babam da oduncuydu. Hiçbirimiz ağaç kesmeyi sevmedik.', 'Gençken Halka\'ya katılmam istendi. Reddettim. O gece kulübem yandı. Osman yeniden yapmama yardım etti; ikimiz o günden beri onları izliyorduk.'] },
  emre: { trait: 'Sakin çoban; hayvanlarının huzursuzluğunu herkesten önce fark eder.',
    wk: { 6: ['Pazar günü sürüyü erken bırakıp ailemle ormanda yürürüm.'], 5: ['Cumartesi pazarında yün satarım. Bu yıl yün az, koyunlar huzursuz.'] },
    st: { 1: ['Koyunlarım gece ağıla girmek istemiyor. Kapıda duruyor, titriyorlar.'], 4: ['Bir kuzum kayboldu. Ormanda bulduk; etrafı mumlarla çevriliydi. Yaşıyordu, Allah\'a şükür.'] },
    night: ['Sürü bu gece çok sessiz. Kötü işaret.'],
    sec: ['Selin şehirli doktor, ben dağ çobanı. Herkes bizi garip buldu. On beş yıl oldu, hâlâ en iyi dostum.', 'Ece\'nin resimlerinde hep aynı kukuletalı figür var. Ona nereden gördüğünü sormaya korkuyorum.', 'Babam Selim yıllardır Halka\'yı izliyor. Bana hiç söylemedi ama günlüklerini okudum. Sana göstereyim mi?'] },
  selin: { trait: 'Bilime inanan doktor; açıklayamadığı şeyler onu her gün biraz daha korkutuyor.',
    wk: { 2: ['Çarşamba öğleden sonra ev ziyaretleri yapıyorum. Senin çiftliğe de uğrarım.'], 6: ['Pazar günü telefonu kapatırım. Acil değilse... gerçekten acil değilse.'] },
    st: { 0: ['O izler... tıbbi açıklaması yok. Raporu değiştirmem için baskı yapıldı. Kim mi? Söyleyemem.'], 2: ['Hastalarımda aynı belirtiler: uykusuzluk, kâbus, bileklerde kızarıklık. Salgın değil. Başka bir şey.'], 5: ['Osman\'ın kan tahlilinde bilinmeyen bir bitki özü çıktı. Ormanda yetişen, ayinlerde yakılan türden.'] },
    night: ['Gece nöbetinde camdan biri bakıyordu. Kafatası gibi bembeyaz bir yüz.'],
    sec: ['Şehirde büyük hastanede çalışırdım. Burada bir köy doktoruyum. Ve hayatımda hiç bu kadar işe yaramamıştım.', 'Bazen Emre\'nin hayvanlarını ben tedavi ediyorum. Deniz\'e söyleme, kızar.', 'Raporu imzalamam için beni tehdit eden Kerem\'di. Ece\'nin adını söyledi. O gün sustum. Artık susmayacağım.'] },
  ece: { trait: 'Hassas genç ressam; rüyalarını resmeder, resimleri bazen geleceği gösterir.',
    wk: { 6: ['Pazar sabahı gölü resmediyorum, ışık çok güzel.'], 5: ['Cumartesi pazarında resimlerimi satıyorum. Kimse almıyor ama olsun.'] },
    st: { 1: ['Rüyamda bir kuyu gördüm, içinden kollar uzanıyordu. Sabah resmettim. Babam tuvali yaktı.'], 4: ['Bu resmi Osman öldüğü gece çizmişim. Bak: kuyu, üç kukuletalı, ve... sen.'] },
    night: ['Fırçam kendi kendine kımıldıyor gece. Sanki biri elimi tutuyor.'],
    sec: ['Sanat okuluna gitmek istiyorum. Annem "önce lise" diyor. Haklı ama...', 'En sevdiğim renk kırmızı değil, sabah sisinin rengi. Ona isim bulamadım daha.', 'Resimlerimdeki kukuletalının yüzünü bir kere gördüm rüyamda. Kerem Bey değil. Daha yaşlı. Muhtarlığın duvarındaki eski fotoğraftaki adam.'] },
  kemal: { trait: 'Neşeli hancı; herkesin sırrını bilir ama onları birbirine karşı asla kullanmaz.',
    wk: { 4: ['Cuma akşamı! Han erken açılıyor, Kaan çalıyor, herkes geliyor. Kaçırma!'], 6: ['Pazar akşamları sakin olur. Sadece gerçek müdavimler.'] },
    st: { 2: ['Kerem her gece aynı masada oturuyor, kimseyle konuşmadan. Ama herkesi dinliyor.'], 4: ['Hanın mahzenine biri girmiş. Sadece eski bir sandık açılmış: dedemden kalma, içinde mum ve tütsü vardı.'] },
    night: ['Kapanış saati geldi ama... biraz daha kal istersen. Yalnız yürümek istemiyorum ben de.'],
    sec: ['Han dedemden kaldı. Bir zamanlar köyün tek misafirhanesiydi; Halka\'nın da buluşma yeriydi. Bunu yeni öğrendim.', 'Gül\'le evliliğimizin ilk yılı her akşam kavga ettik. Sonra ben yemek yapmayı bıraktım, o da kavgayı.', 'Dedem Halka\'nın kurucularından biriymiş. Bulduğum mektuplarda yazıyor. Torunu olarak bu lekeyi temizlemek istiyorum.'] },
  gul: { trait: 'Titiz aşçı; geleneklere bağlı, her derde bir çorba ve bir dua bilir.',
    wk: { 4: ['Cuma akşamı mutfak yanıyor! Köfte, pilav, tatlı... Kimse aç gitmez.'], 6: ['Pazar sabahı annemin tarifiyle kurabiye yaparım. Gel, sıcakken ye.'] },
    st: { 2: ['Mutfakta tuz kavanozu her sabah boş. Gece biri alıyor. Koruma için mi, başka bir şey için mi?'], 5: ['Ninem cinlere karşı kapı eşiğine üzerlik yakardı. Ben de yakıyorum artık. Sana da bir demet ayırdım.'] },
    night: ['Kazanın dibinde bir yüz gördüm. Sonra çorba kaynadı, kayboldu.'],
    sec: ['Çocuğumuz olmadı ama hanın her müşterisi benim çocuğum gibi.', 'Kemal\'in dedesini çocukken tanıdım. Hep siyah giyerdi ve gözleri soğuktu.', 'Osman ölmeden bir hafta önce hana geldi, sadece çorba içti. Giderken "Gül, kapını tuzla" dedi. Ben de güldüm. Şimdi her gece tuzluyorum.'] },
  bahattin: { trait: 'Yaralı eski savaşçı; korkuyu tanır ve ona rağmen ileri gider.',
    wk: { 6: ['Pazar günü bile kılıcımı bilerim. Ama öğlen meydana inip çay içerim, söz.'] },
    st: { 2: ['Madenin derinlerinde yengeçlerin bile korktuğu bir şey var. Ben gözümü ona kaybettim.'], 5: ['Mühür madenin dibinde. 40. katta. Dev yengeç onu bekçi gibi koruyor; ya da tutsak gibi.'] },
    night: ['Gece maden girişinde nöbet tutuyorum. Bir şey çıkmaya çalışırsa ilk beni geçecek.'],
    sec: ['Gençken sınırda askerdim. Savaşın kötülüğünü gördüm. Burada da aynısını görüyorum; sadece daha sessiz.', 'Osman\'la birlikte bir gece 40. kata kadar indik. O mührü gördü, ben gözümü kaybettim. Bunu kimseye anlatmadık.', 'Kılıcımın kabzasındaki taş Osman\'ın verdiği muska taşı. "Bir gün torunum gelirse ona ver" dedi. Al. Artık senin savaşın.'] },
};
// derinlik sözü seç
function depthLine(id, pname, h) {
  const D = DEPTH[id]; if (!D) return null;
  const opts = [], wd = WEEKDAY(), ch = (W.story && W.story.ch) || 0, night = W.time >= 1200 || W.time < 330;
  if (D.wk && D.wk[wd]) opts.push(...D.wk[wd], ...D.wk[wd]);
  if (D.st) for (const [c, L] of Object.entries(D.st)) if (ch >= +c) opts.push(...L);
  if (night && D.night) opts.push(...D.night, ...D.night);
  // sırlar: kalp eşiği geçildiyse ve henüz duyulmadıysa öncelik
  W.secret = W.secret || {}; const sk = pname + '|' + id, heard = W.secret[sk] || 0, need = [3, 6, 9];
  if (D.sec && heard < 3 && h >= need[heard] && Math.random() < .6) { W.secret[sk] = heard + 1; return '💬 ' + D.sec[heard]; }
  return opts.length ? pick(opts) : null;
}
const _talkLineV = talkLine;
talkLine = function (id, pname, h, again) { if (!again && Math.random() < .55) { const l = depthLine(id, pname, h); if (l) return l; } return _talkLineV(id, pname, h, again); };
