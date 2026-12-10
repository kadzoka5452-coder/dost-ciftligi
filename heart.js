'use strict';
/* =========================================================
   Kalp sahneleri: köylülerle 4 ve 8 kalpte (bekarlarla ayrıca
   10 kalpte) açılan kısa hikaye sahneleri
   ========================================================= */
const HE = {
  fatma: { 4: ['room', [['', 'Fatma Teyze dükkânın arka odasında eski bir fotoğraf albümüne bakıyor.'], ['Fatma Teyze', 'Bak, bu rahmetli eşim Yusuf... Bu dükkânı birlikte açmıştık.'], ['Fatma Teyze', 'Senin deden de her sabah ekmek almaya gelirdi. Sen geldin, dükkân yeniden şenlendi.'], ['Fatma Teyze', 'Al bakalım, eşimin en sevdiği reçel. Sana emanet.']], ['recel', 1]],
    8: ['town2', [['', 'Fatma Teyze meydanda torunları Elif ile Can\'a sarılmış.'], ['Fatma Teyze', 'Evlat, seni artık kendi torunum gibi görüyorum.'], ['Fatma Teyze', 'Bayramlarda sofraya bir tabak fazla koyacağım. Senin için.']]] },
  riza: { 4: ['lake', [['', 'Rıza göl kıyısında ağını onarıyor.'], ['Balıkçı Rıza', 'Gel otur şöyle. Bu gölde kırk yıldır balık tutarım.'], ['Balıkçı Rıza', 'Bir sır vereyim: yağmurlu sabahlar sazanlar kıyıya yaklaşır.']]],
    8: ['lakenight', [['Balıkçı Rıza', 'Bir gece burada Gölün Ruhu\'nu gördüm desem gülersin. Ama gördüm!'], ['Balıkçı Rıza', 'Sonbaharın fırtınalı gecelerinde, göl gümüş gibi parlar...'], ['Balıkçı Rıza', 'Belki bir gün onu sen tutarsın, evlat.']], ['f_sazan', 3]] },
  mert: { 4: ['cave', [['', 'Mert kazmasını bırakıp sana göz kırpıyor.'], ['Madenci Mert', 'Onuncu katta bir damar buldum, kimseye söyleme!'], ['Madenci Mert', 'Zeynep\'le ilk orada tanıştık, biliyor musun? O da cevher arıyordu.']]],
    8: ['inn2', [['', 'Mert handa sana bir ayran ısmarlıyor.'], ['Madenci Mert', 'Seninle kazma sallamak bir zevk, dostum.'], ['Madenci Mert', 'Al şu bakır yüzüğü. İlk kazancımla yaptırmıştım. Sende dursun.']], ['r_cop', 1]] },
  zeynep: { 4: ['room', [['', 'Zeynep örsün başında, alnında ter.'], ['Demirci Zeynep', 'Demir dövmek sabır ister. Çok hızlı vurursan çatlar.'], ['Demirci Zeynep', 'Senin gibi sabırlı biri iyi demirci olurdu, biliyor musun?']]],
    8: ['night', [['', 'Zeynep evin önünde yıldızlara bakıyor.'], ['Demirci Zeynep', 'Babam da demirciydi. Bu çekiç ondan kaldı.'], ['Demirci Zeynep', 'Sana bir hançer dövdüm. Babamın yöntemiyle. Seni korusun.']], ['w_dg2', 1]] },
  ahmet: { 4: ['farm', [['', 'Usta Ahmet çiftliğinin çitlerini inceliyor.'], ['Usta Ahmet', 'Bu çitleri deden ile birlikte çakmıştık. Hâlâ sapasağlam!'], ['Usta Ahmet', 'İyi işçilik zamana meydan okur, evlat.']]],
    8: ['town2', [['', 'Ahmet atölyenin önünde minik bir ev yapıyor.'], ['Usta Ahmet', 'Elif\'in doğum günü için. Senin evinin minyatürü!'], ['Usta Ahmet', 'Çocuklar sana bayılıyor. Ben de... ama söyleme onlara.']], ['wood', 30]] },
  ayse: { 4: ['room', [['', 'Ayşe Öğretmen okul defterlerini okuyor.'], ['Ayşe Yılmaz', 'Çocuklara çiftçiliği anlatırken senin çiftliğini örnek gösterdim!'], ['Ayşe Yılmaz', 'Elif o günden beri "ben de çiftçi olacağım" diyor.']]],
    8: ['town2', [['Ayşe Yılmaz', 'Bir gün çocukları çiftliğine geziye götürebilir miyim?'], ['', 'Başını salladın.'], ['Ayşe Yılmaz', 'Harika! Senin gibi bir komşumuz olduğu için çok şanslıyız.']], ['egg', 5]] },
  elif: { 4: ['town2', [['', 'Elif seni görünce koşarak geliyor.'], ['Elif', 'Bak, senin için resim çizdim! Bu sensin, bunlar da tavukların!'], ['Elif', 'Tavuklar biraz kare oldu ama... olsun!']]],
    8: ['forest', [['', 'Elif ormanda kelebek kovalıyor.'], ['Elif', 'Büyüyünce senin gibi çiftçi olacağım!'], ['Elif', 'Bana tohum ekmeyi öğretir misin? Söz, hepsini sularım!']], ['s_straw', 5]] },
  can: { 4: ['inn2', [['', 'Can handa gitar çalıyor... biraz yanlış akorlarla.'], ['Can', 'Kaan abi bana öğretiyor! Bir gün meşhur olacağım.'], ['Can', 'İlk konserime sen de gelirsin, değil mi?']]],
    8: ['lake', [['Can', 'Rıza dedemle balığa çıktık, tuttuğum ilk balığı sana sakladım!'], ['Can', 'Biraz küçük ama... bir de kokuyor. Neyse, al!']], ['f_hamsi', 2]] },
  hasan: { 4: ['room', [['', 'Muhtar Hasan eski haritaları inceliyor.'], ['Muhtar Hasan', 'Bu köy iki yüz yıllık. Eskiden ipek yolunun üstündeydi.'], ['Muhtar Hasan', 'Bak, Osman ağabeyin adı burada, köy defterinin ilk sayfasında.']]],
    8: ['town2', [['Muhtar Hasan', 'Seçimlerde muhtarlığa aday ol desem güler misin?'], ['Muhtar Hasan', 'Şaka şaka... Ama bil ki bu köy seni çok seviyor.']], ['kahve', 3]] },
  selim: { 4: ['forest', [['', 'Selim Dede yaşlı bir meşe ağacına dokunuyor.'], ['Ormancı Selim Dede', 'Bu ağaç benden de yaşlı. Ormanı dinlersen sana konuşur.'], ['Ormancı Selim Dede', 'Hadi gözlerini kapat... Duydun mu? Kuşlar sana selam veriyor.']]],
    8: ['forestnight', [['', 'Selim Dede ateşin başında hikâye anlatıyor.'], ['Ormancı Selim Dede', 'Yaşlı Orman\'ın derinliklerinde taş bir heykel vardır.'], ['Ormancı Selim Dede', 'Önünde dua edene orman bir armağan verir derler. Bir dene derim.']], ['morel', 2]] },
  emre: { 4: ['farm', [['', 'Çoban Emre koyunlarını otlatıyor.'], ['Çoban Emre', 'Koyunlarla konuşmak insanlarla konuşmaktan kolay, bilir misin?'], ['Çoban Emre', 'Ama seninle konuşmak da kolay. Tuhaf.']]],
    8: ['night', [['', 'Emre kavalıyla hüzünlü bir ezgi çalıyor.'], ['Çoban Emre', 'Bu ezgiyi babam bana öğretti. Şimdi sana öğreteyim mi?'], ['', 'Gece boyunca birlikte kaval çaldınız.']], ['milk', 2]] },
  selin: { 4: ['room', [['', 'Doktor Selin yorgun görünüyor.'], ['Doktor Selin', 'Dün gece Elif\'in ateşi için hiç uyumadım. Neyse ki iyileşti.'], ['Doktor Selin', 'Sen de kendine iyi bak, çok çalışıyorsun! Al şu iksirleri.']], ['iksir', 2]],
    8: ['town2', [['Doktor Selin', 'Şehirde büyük bir hastanede çalışabilirdim.'], ['Doktor Selin', 'Ama burada herkes beni adımla tanıyor. Bu paha biçilmez.']]] },
  ece: { 4: ['forest', [['', 'Ece şövalesini kurmuş, manzarayı resmediyor.'], ['Ressam Ece', 'Işık şu an tam doğru... Bak, çiftliğin bu tablonun ortasında!'], ['Ressam Ece', 'Seni de koysam mı? Kıpırdama!']]],
    8: ['night', [['', 'Ece seni yıldızlara bakmaya çağırıyor.'], ['Ressam Ece', 'Şehirde hiç yıldız göremezdim. Burada her gece bir tablo.'], ['Ressam Ece', 'Seninle burada olmak... çok güzel.']]],
    10: ['lake', [['Ressam Ece', 'Sana bir tablo hediye etmek istiyorum. Adı: Bizim Köyümüz.'], ['Ressam Ece', 'Resimdeki iki kişiden biri benim. Diğeri... sensin. ❤️']], ['f_painting2', 1]] },
  kemal: { 4: ['inn2', [['', 'Kemal kasada hesap yapıyor, kaşları çatık.'], ['Hancı Kemal', 'Han dedemden kaldı. Bazı aylar zor geçiyor.'], ['Hancı Kemal', 'Ama sen geldiğinden beri müşteri arttı. Sağ ol, dostum.']]],
    8: ['inn2', [['Hancı Kemal', 'Sana özel bir şey: hanın gizli köfte tarifi!'], ['Hancı Kemal', 'Gül duymasın, yoksa ikimizi de kapı dışarı eder. Hahaha!']], ['kofte', 3]] },
  gul: { 4: ['inn2', [['', 'Gül tencerenin başında, buhar yüzüne vuruyor.'], ['Aşçı Gül', 'Tadına bak bakalım... Tuzu tamam mı?'], ['Aşçı Gül', 'Annem bana bu çorbayı öğretti, şimdi ben sana öğretiyorum.']], ['corba', 2]],
    8: ['night', [['Aşçı Gül', 'Kemal\'le gençken bu handa tanıştık. O garsondu, ben bulaşıkçı.'], ['Aşçı Gül', 'Şimdi bak bize! Hayat güzel sürprizlerle dolu, evlat.']]] },
  bahattin: { 4: ['mine', [['', 'Bahattin kılıcını biliyor.'], ['Savaşçı Bahattin', 'Gözümü kaybettiğim gün... Osman beni sırtında madenden çıkardı.'], ['Savaşçı Bahattin', 'O olmasaydı bugün burada olmazdım. Sana borçluyum evlat, ona borçluydum.']]],
    8: ['mine', [['Savaşçı Bahattin', 'Al, bu benim eski miğferim. Artık senin.'], ['Savaşçı Bahattin', '40. kattaki Mühür Bekçisi... Onu yenersen, gözümün hesabını sen sormuş olursun.']], ['a_h2', 1]] },
  kaan: { 4: ['inn2', [['', 'Kaan sahnede yeni bir şarkı deniyor.'], ['Gitarist Kaan', 'Şehirde hep başkalarının şarkılarını çalardım.'], ['Gitarist Kaan', 'Burada ilk kez kendi şarkımı yazıyorum. Dinlemek ister misin?']]],
    8: ['lake', [['', 'Kaan göl kenarında sana gitar çalıyor.'], ['Gitarist Kaan', 'Bu şarkının henüz adı yok...'], ['Gitarist Kaan', '...ama senden ilham aldım.']]],
    10: ['night', [['Gitarist Kaan', 'Şarkının adını buldum: "Yeşiltepe\'de Bir Akşam".'], ['Gitarist Kaan', 'Sana ithaf ediyorum. Her notası senin için. ❤️']], ['kahve', 5]] },
  deniz: { 4: ['farm', [['', 'Deniz hayvanlarını muayene ediyor.'], ['Veteriner Deniz', 'Hayvanların çok mutlu! Onlara gerçekten iyi bakıyorsun.'], ['Veteriner Deniz', 'Bunu her çiftçiye söylemem, bilesin.']]],
    8: ['forest', [['', 'Deniz iyileştirdiği tilki yavrusunu ormana salıyor.'], ['Veteriner Deniz', 'Gitme vakti, küçüğüm...'], ['Veteriner Deniz', 'Benimle burada olduğun için teşekkürler. Yalnız yapamazdım.']]],
    10: ['town2', [['Veteriner Deniz', '"Hayvanlarla konuşabilirim" dediğimde gülmemiştin.'], ['Veteriner Deniz', 'O gün senden hoşlandım. Hâlâ hoşlanıyorum. ❤️']], ['milk', 3]] },
  burak: { 4: ['town2', [['', 'Burak meydandaki çiçekleri suluyor.'], ['Çiçekçi Burak', 'Bu laleler dedemin bahçesinden. Her bahar yeniden açıyorlar.'], ['Çiçekçi Burak', 'Bazı şeyler hiç ölmez, değil mi?']]],
    8: ['lake', [['Çiçekçi Burak', 'Babamla aram iyi değildi. Ama dün göl kenarında barıştık.'], ['Çiçekçi Burak', 'Sen olmasan cesaret edemezdim. Teşekkür ederim.']]],
    10: ['farm', [['', 'Burak çiftliğinin kenarına bir gül fidanı dikiyor.'], ['Çiçekçi Burak', 'Her açışında beni hatırla. ❤️']], ['s_gul_c', 5]] },
  kordi: { 4: ['inn2', [['', 'Kordi kartları karıştırırken gülümsüyor.'], ['Kordi Seps', 'Bir sır: ben aslında hiç kumar oynamam.'], ['Kordi Seps', 'Sadece insanların yüzündeki heyecanı izlemeyi severim.']]],
    8: ['night', [['', 'Kordi gözlüğünü ilk kez çıkarıyor. Gözleri yemyeşil.'], ['Kordi Seps', 'Bunu kimseye söyleme. Gizem önemlidir, dostum.']], ['gem', 2]] },
};
const heartLevels = id => DATABLE[id] ? [4, 8, 10] : [4, 8];
// host: konuşunca açılan sahne var mı?
function heartCheck(pname, id, pts, r) {
  const E = HE[id]; if (!E) return false;
  W.hev = W.hev || {}; const seen = W.hev[pname] || (W.hev[pname] = []);
  for (const lv of heartLevels(id)) {
    if (!E[lv] || seen.includes(id + lv) || hearts(pts) < lv) continue;
    if (lv === 10 && !['date', 'engaged', 'married'].includes(relSt(pname, id))) continue;
    seen.push(id + lv); const rew = E[lv][2]; if (rew && IT[rew[0]]) r.give[rew[0]] = (r.give[rew[0]] || 0) + rew[1];
    r.hev = `heart:${id}:${lv}`; dirty = true; return true;
  }
  return false;
}
const _dynScene2 = dynScene;
dynScene = function (sid) {
  if (!sid.startsWith('heart:')) return _dynScene2(sid);
  const [, id, lv] = sid.split(':'), E = HE[id] && HE[id][lv]; if (!E) return false;
  const rew = E[2];
  SCENES[sid] = [{ bg: E[0], who: id, lines: [...E[1].map(([w, t]) => N(w, t)), N('💗', `${NPCS[id].n} ile ${lv} kalp anısı${rew && IT[rew[0]] ? ` · Hediye: ${IT[rew[0]].n}${rew[1] > 1 ? ' ×' + rew[1] : ''}` : ''}`)] }];
  return true;
};
// yeni sahne arka planları
function drawScene3(g, sc, t, now) {
  const W2 = 320, H = 180, me2 = me.look || DEFAULT_LOOK, look = sc.who && NPCS[sc.who] ? NPCS[sc.who].look : DEFAULT_LOOK;
  const sky = (a, b) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W2, H); };
  const ch = (lk, x, y, dir = 0) => g.drawImage(charSpr(lk, dir, 0), Math.round(x), Math.round(y), 32, 48);
  const spr = (sp, x, y, s = 2) => sp && g.drawImage(sp, Math.round(x), Math.round(y - sp.height * s), sp.width * s, sp.height * s);
  const stars = n => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,255,255,${.3 + .5 * Math.abs(Math.sin(now / 600 + i))})`; g.fillRect((i * 83) % W2, (i * 37) % 70, 1, 1); } };
  const night = sc.bg.endsWith('night');
  switch (sc.bg.replace('night', '')) {
    case 'town2': sky('#9fd8f5', '#e8f6fb'); g.fillStyle = '#c8c0b0'; g.fillRect(0, 120, W2, 60); spr(PSPR.fountain, 135, 132, 1.2); spr(PSPR.bld_shop, 6, 124, 1.3); spr(PSPR.bld_inn, 214, 124, 1.25); break;
    case 'lake': sky(night ? '#0b1030' : '#f6c890', night ? '#2a3a6a' : '#cfe9f7'); if (night) stars(40);
      g.fillStyle = night ? '#1d3a6a' : '#4b94dd'; g.fillRect(0, 96, W2, 40); for (let i = 0; i < 12; i++) { g.fillStyle = night ? '#a8c8ff55' : '#ffffff66'; g.fillRect(((i * 47 + now / 30) % W2), 100 + (i * 7) % 30, 10, 1); }
      g.fillStyle = night ? '#2a4a2a' : '#7fbe6a'; g.fillRect(0, 136, W2, 44); g.fillStyle = night ? '#4a3a2a' : '#ecd59b'; g.fillRect(0, 132, W2, 6); spr(PSPR.pine && PSPR.pine[0], 10, 140, 1.4); spr(PSPR.oak && PSPR.oak[1], 270, 140, 1.4); break;
    case 'forest': sky(night ? '#0b1030' : '#bfe0c8', night ? '#1a2a3a' : '#e8f4e0'); if (night) stars(25);
      g.fillStyle = night ? '#1d3a1d' : '#5aa84a'; g.fillRect(0, 120, W2, 60); for (let i = 0; i < 7; i++) spr((i % 2 ? PSPR.pine : PSPR.oak)[i % 3], i * 48 - 10, 128 + (i % 2) * 6, 1.5);
      if (night) { const fl = .7 + .3 * Math.sin(now / 90); g.fillStyle = `rgba(255,150,60,${.4 * fl})`; g.beginPath(); g.arc(170, 150, 40, 0, 7); g.fill(); g.fillStyle = fl > .85 ? '#ffd23a' : '#ff8a2a'; g.fillRect(166, 142, 8, 8); g.fillStyle = '#6a4a2a'; g.fillRect(160, 150, 20, 3); } break;
    case 'cave': sky('#1a1210', '#2a1e18'); for (let i = 0; i < 18; i++) { g.fillStyle = '#3a2a22'; g.fillRect((i * 41) % W2, (i * 23) % 90, 18, 10); } g.fillStyle = '#4a3a30'; g.fillRect(0, 130, W2, 50); { const fl = .7 + .3 * Math.sin(now / 90); g.fillStyle = `rgba(255,170,80,${.3 * fl})`; g.beginPath(); g.arc(60, 90, 70, 0, 7); g.fill(); g.fillStyle = fl > .8 ? '#ffd23a' : '#ff8a2a'; g.fillRect(56, 80, 8, 8); } break;
    case 'inn2': sky('#5a3a22', '#3a2416'); g.fillStyle = '#9b6534'; g.fillRect(0, 110, W2, 70); for (let x = 0; x < W2; x += 16) { g.fillStyle = '#7a4a24'; g.fillRect(x, 110, 1, 70); }
      spr(PSPR.fireplace, 20, 112, 1.6); spr(PSPR.shelf, 200, 112, 1.6); spr(typeof PSPR.counter === 'function' ? PSPR.counter(4) : PSPR.counter, 96, 120, 2); g.fillStyle = `rgba(255,190,90,${.15 + .05 * Math.sin(now / 200)})`; g.fillRect(0, 0, W2, H); break;
    case 'room': sky('#e8c99a', '#d8b47a'); g.fillStyle = '#b07a42'; g.fillRect(0, 112, W2, 68); for (let x = 0; x < W2; x += 20) { g.fillStyle = '#9b6534'; g.fillRect(x, 112, 1, 68); }
      g.fillStyle = '#5a3a22'; g.fillRect(40, 30, 50, 40); g.fillStyle = '#9fd8f5'; g.fillRect(43, 33, 44, 34); spr(PSPR.bookshelf, 200, 112, 1.5); spr(PSPR.plant, 280, 116, 1.6); break;
    default: return false;
  }
  if (night && sc.bg !== 'lakenight' && sc.bg !== 'forestnight') { g.fillStyle = 'rgba(10,16,48,.45)'; g.fillRect(0, 0, W2, H); }
  ch(me2, 130, 104, 2); ch(look, 172, 104, 1);
  return true;
}
const _drawScene1 = drawScene;
drawScene = function (g, sc, t, now) { if (['town2', 'lake', 'lakenight', 'forest', 'forestnight', 'inn2', 'room', 'cave'].includes(sc.bg)) { if (drawScene3(g, sc, t, now)) return; } return _drawScene1(g, sc, t, now); };
