'use strict';
/* =========================================================
   Kişiye özel açılış hikayesi
   Ana hikaye aynı (Dede Osman'ın şüpheli ölümü, Kara Halka, madenin dibindeki mühür),
   ama adı Kadir olan oyuncu gölgenin, adı Mehlika olan oyuncu meleğin gözünden başlar:
   - Kadir: içinde bir gölge taşır. Soy yüz yıldır mührü gölgeyle bekler; Kara Halka bu gücü ister.
   - Mehlika: dokunduğunu iyileştiren bir ışık taşır. Ninesi gibi "melek"tir; Halka ondan korkar.
   Her oyuncu açılışı kendi cihazında izlediği için birlikte oynayınca herkes kendi hikayesini görür.
   ========================================================= */
// Kadir ile Mehlika oyunun içine çekilmiştir: tek çıkış zindanın (madenin) en dibindeki,
// Kara Halka'nın açmaya çalıştığı mührün ardındaki kapıdır. Güçleri (gölge ve ışık) oyuna
// taşıdıkları kendi parçalarıdır.
const L3 = (who, text, fx) => fx ? [who, text, fx] : [who, text];
const S3_KADIR = [
  { bg: 'city', gl: 1, lines: [L3('', 'Gece yarısı. Herkes çoktan çıktı; ofiste bir tek senin ekranın yanıyor.'), L3('', 'Ekranda yeni indirdiğin bir oyun: "Yeşiltepe". Karakter seçim ekranında tek bir isim yazıyor... Kadir.', 'beat'), L3('', 'Senin adın. Sen yazmadın.'), L3('', 'Ekran titredi. Camdaki yansımanda gözlerin kıpkırmızı yandı ve gölgen senden önce ekrana doğru eğildi.', 'whisper dark'), L3('', 'Klavyeye dokunduğun an, parmakların piksellere dönüşmeye başladı.', 'shake flash')] },
  { bg: 'portal', lines: [L3('', 'Düşüyordun. Etrafında çimen kareleri, çit parçaları, yarım kalmış köy evleri dönüyordu.', 'beat'), L3('???', '"Bir gölge daha geldi... Bu sefer kapıyı o açacak."', 'whisper'), L3('', 'Sonra her şey karardı.', 'dark')] },
  { bg: 'ritual', lines: [L3('', 'Rüyanda bir ormandaydın. Ateşin etrafında kukuletalılar daire olmuş, senin adını fısıldıyordu.'), L3('Kukuletalı Ses', '"Gölge çocuk... Bu dünyadan çıkmanın tek yolu mühürlü kapı. Onu biz açarız, sen de evine dönersin..."', 'whisper red'), L3('', 'Uyandığında gölgen yatağın kenarında oturuyordu. Gerçek dünyada sakladığın şey, burada bir güce dönüşmüştü.')] },
  { bg: 'letter', lines: [L3('✉️ Dede Osman', 'Kadir. Bu dünyaya dışarıdan geldiğini biliyorum; senden öncekiler de böyle geldi, hiçbiri dönemedi.'), L3('✉️ Dede Osman', 'Çıkış zindanın en dibinde, madenin 40. katında. Mührün ardında bir kapı var ama onu bir bekçi korur.', 'beat'), L3('✉️ Dede Osman', 'Kara Halka kapıyı açmak için senin gölgeni istiyor; açılırsa cinler hem bu köye hem senin dünyana taşar. Onlara güvenme. Kapıya kendi yolunla in. — Osman')] },
  { bg: 'grave', lines: [L3('', 'Köylüler seni "Osman\'ın torunu" diye karşıladı. Sanki bir senaryoyu ezberden okuyorlardı.'), L3('', 'Mezarın başında gölgen toprağın üstünde uzandı. Kalabalığın arkasında kukuletalı biri gülümsedi: "Sonunda geldin, gölge çocuk."', 'whisper dark')] },
  { bg: 'farm', who: 'hasan', lines: [L3('Muhtar Hasan', 'Hoş geldin Kadir. Deden "O dışarıdan gelecek ve o çıkacak" derdi. Ne demek istedi bilmem.'), L3('Muhtar Hasan', 'Maden kasabanın kuzeyinde. Derinlere inmek için güçlenmen, alet edinmen lazım. Çiftlik sana yardım eder.'), L3('🎯', 'Amacın: Zindanın sonuna, madenin 40. katına in. Bekçiyi yen, kapıdan çık ve Mehlika ile birlikte bu dünyadan kurtul!'), L3('📖', 'Sol üstteki kartta ilerlemen görünür. Gölgen, Mehlika tehlikedeyken uyanır...')] },
];
const S3_MEHLIKA = [
  { bg: 'city', gl: 1, lines: [L3('', 'Gece yarısı. Uyuyamadın; telefonunda arkadaşının önerdiği oyunu açtın: "Yeşiltepe".'), L3('', 'Karakter ekranında senin adın yazıyordu: Mehlika. Ve hemen yanında bir isim daha... Kadir.', 'beat'), L3('', 'Balkona yaralı bir serçe kondu. Ona uzandığında parmaklarından altın bir ışık süzüldü; ışık ekrana aktı.'), L3('', 'Ekran ışığı yuttu. Sonra seni de.', 'shake flash')] },
  { bg: 'portal', lines: [L3('', 'Altın bir girdabın içinde düşüyordun. Etrafında pikselden ağaçlar, kuyular, yarım kalmış yollar dönüyordu.', 'beat'), L3('???', '"Işıklı olan geldi... Onu durdurun, kapıyı açtırmaz!"', 'whisper'), L3('', 'Sonra her şey bembeyaz oldu.', 'flash')] },
  { bg: 'well', lines: [L3('', 'Rüyanda eski bir kuyunun başındaydın. Dipten birinin ağladığını duydun.'), L3('Kuyudan Ses', '"Işık... Biz de dışarıdan geldik... Burada mahsur kaldık... Çıkışı bul..."', 'whisper'), L3('', 'Elini uzattın; avucundan süzülen ışık dibe kadar indi. Uyandığında yastığın altın tozuyla kaplıydı. Gerçek dünyadaki ışığın burada bir güce dönüşmüştü.')] },
  { bg: 'letter', lines: [L3('✉️ Dede Osman', 'Mehlika\'m. Bu dünyaya dışarıdan geldiğini biliyorum; senden öncekiler kuyunun dibinde kaldı.'), L3('✉️ Dede Osman', 'Çıkış zindanın en dibinde, madenin 40. katında. Mührün ardında bir kapı var ama onu bir bekçi korur.', 'beat'), L3('✉️ Dede Osman', 'Kara Halka seni korkuyla durdurmak isteyecek; çünkü yalnız senin ışığın kapıyı cinler geçmeden açabilir. Kadir\'i yalnız bırakma. — Osman')] },
  { bg: 'grave', lines: [L3('', 'Köylüler seni "Osman\'ın torunu" diye karşıladı. Sanki bir senaryoyu ezberden okuyorlardı.'), L3('', 'Mezarın başına bir ışık huzmesi düştü, kara mumlar birer birer söndü. Kalabalığın arkasında biri dişlerini sıktı.', 'whisper')] },
  { bg: 'farm', who: 'hasan', lines: [L3('Muhtar Hasan', 'Hoş geldin kızım. Deden "Işıklı olan gelince kapı açılacak" derdi. Ne demek istedi bilmem.'), L3('Muhtar Hasan', 'Maden kasabanın kuzeyinde. Derinlere inmek için güçlenmen, alet edinmen lazım. Çiftlik sana yardım eder.'), L3('🎯', 'Amacın: Zindanın sonuna, madenin 40. katına in. Bekçiyi yen, kapıdan çık ve Kadir ile birlikte bu dünyadan kurtul!'), L3('📖', 'Sol üstteki kartta ilerlemen görünür. Işığın, Kadir\'in gölgesini dizginleyebilen tek şey...')] },
];
for (const s of S3_KADIR) s.s3 = 'k';
for (const s of S3_MEHLIKA) s.s3 = 'm';
const s3Who = n => { const k = String(n || '').replace(/[İIı]/g, 'i').toLowerCase().replace(/\s+/g, ''); return k.includes('mehlika') ? S3_MEHLIKA : k.includes('kadir') ? S3_KADIR : null; };
const s3Hero = p => !!p && !!s3Who(p.name);

// ---- final: bekçi yenilince kapı açılır, Kadir ile Mehlika oyundan çıkar ----
const S3_ESC_HERO = who => [
  { bg: 'exitgate', s3: who, lines: [L3('', 'Dev yengeç yıkıldığında madenin dibi sarsıldı. Mührün halkaları birer birer söndü.', 'shake thunder'), L3('', 'Taşın ortasında bir kapı aralandı. Ardından tanıdık bir ışık sızıyordu: bir bilgisayar ekranının mavi ışığı.', 'beat'), L3('Kukuletalı Ses', '"Hayır! O kapı bizim için açılacaktı!"', 'red shake'), L3('', who === 'k' ? 'Gölgen kapının önüne geçip cinleri geri itti. Bu kez öfkeden değil, korumak için.' : 'Işığın kapının eşiğini sardı; cinler o ışığı geçemedi.', 'flash'), L3('', who === 'k' ? 'Mehlika elini uzattı. Birlikte eşikten geçtiniz.' : 'Kadir elini uzattı. Birlikte eşikten geçtiniz.', 'whisper')] },
  { bg: 'city', s3: who, home: 1, lines: [L3('', 'Gözlerini açtığında sabah olmuştu. Kendi odandaydın; ellerin yine sendi.'), L3('', 'Telefonunda bir mesaj: "Rüyamda seni gördüm... Madenin dibinde. Sen de mi?"', 'beat'), L3('', 'Ekranda Yeşiltepe hâlâ açıktı. Köyün meydanında Muhtar Hasan el sallıyordu. Altında tek bir satır: "Kurtuldunuz. Köy sizi yine de bekleyecek."'), L3('🏆', 'Tebrikler! Kadir ile Mehlika\'yı kurtardınız. Oyun bitti ama Yeşiltepe devam ediyor; çiftliğin, köyün ve madenin hâlâ seni bekliyor.')] },
];
const S3_ESC_OTHER = [
  { bg: 'exitgate', lines: [L3('', 'Dev yengeç yıkıldığında madenin dibi sarsıldı. Mührün ardında bir kapı aralandı.', 'shake thunder'), L3('', 'Kapıdan dışarıdan gelen iki yolcunun dünyası görünüyordu. Kadir ile Mehlika eşikte durup sana el salladı.', 'beat'), L3('🏆', 'Tebrikler! Mahsur kalanları kurtardın. Yeşiltepe devam ediyor.')] },
];
SCENES.escape = S3_ESC_OTHER;
// açılış ve final oynarken oyuncunun adına göre doğru sahne seçilir (tekrar izle düğmesi de aynısını gösterir)
const _playStoryS3 = playStory;
playStory = function (id) {
  const mine = typeof me !== 'undefined' && me ? s3Who(me.name) : null;
  const alt = !mine ? null : id === 'intro' ? mine : id === 'escape' ? S3_ESC_HERO(mine === S3_KADIR ? 'k' : 'm') : null;
  if (!alt) return _playStoryS3(id);
  const orig = SCENES[id]; SCENES[id] = alt;
  try { return _playStoryS3(id); } finally { SCENES[id] = orig; }
};
// sunucu: 40. kattaki bekçi yenilince final olayı eklenir
setInterval(() => {
  try { if (role === 'host' && W && W.story && (W.bossDead || 0) >= 1 && !W.story.ev.includes('escape')) { W.story.ev.push('escape'); dirty = true; } } catch (e) { }
}, 2000);

// ---- görev kartının üstünde ana amaç: zindanın sonu ----
function s3Goal() {
  const b = $('storyBox'); if (!b || b.classList.contains('hidden') || !W) return;
  const deep = W.deepest || 0, ev = (W.story && W.story.ev) || [], esc = ev.includes('escape'), boss = esc || ev.some(e => String(e).startsWith('boss:'));
  const hero = s3Hero(me);
  let h;
  if (esc) h = `<b>🏆 ${hero ? 'Kurtuldunuz!' : 'Mahsur kalanlar kurtarıldı!'}</b><div>40. kattaki kapı açık. Yeşiltepe devam ediyor.</div>`;
  else if (deep >= MINE_MAX && !boss) h = `<b>🎯 Çıkış kapısı: 40. kat</b><div>Kapıyı koruyan bekçiyi, Dev Taş Yengeci'ni yen!</div>`;
  else h = `<b>🎯 ${hero ? 'Oyundan çık' : 'Mahsur kalanları kurtar'}: zindanın sonuna in</b><div class="s3Bar"><i style="width:${Math.min(100, deep / MINE_MAX * 100)}%"></i></div><div>En derin: ${deep}/${MINE_MAX}. kat</div>`;
  let el = b.querySelector('#s3Goal');
  if (!el || b.firstChild !== el) { el = el || document.createElement('div'); el.id = 's3Goal'; b.prepend(el); }
  if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
(function () {
  const st = document.createElement('style');
  st.textContent = '#s3Goal{margin:-2px -2px 6px;padding:5px 7px;border-radius:7px;background:rgba(30,10,40,.55);border:1px solid rgba(255,210,120,.45)}#s3Goal b{color:#ffd88a}#s3Goal .s3Bar{height:5px;margin:4px 0 2px;border-radius:3px;background:rgba(0,0,0,.4);overflow:hidden}#s3Goal .s3Bar i{display:block;height:100%;background:linear-gradient(90deg,#8a4ad8,#ffd27a)}';
  document.head.appendChild(st);
})();
const _updStoryBoxS3 = updateStoryBox;
updateStoryBox = function () { const r = _updStoryBoxS3.apply(this, arguments); try { s3Goal(); } catch (e) { } return r; };
