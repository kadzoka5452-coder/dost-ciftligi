'use strict';
/* =========================================================
   Kişiye özel açılış hikayesi
   Ana hikaye aynı (Dede Osman'ın şüpheli ölümü, Kara Halka, madenin dibindeki mühür),
   ama adı Kadir olan oyuncu gölgenin, adı Mehlika olan oyuncu meleğin gözünden başlar:
   - Kadir: içinde bir gölge taşır. Soy yüz yıldır mührü gölgeyle bekler; Kara Halka bu gücü ister.
   - Mehlika: dokunduğunu iyileştiren bir ışık taşır. Ninesi gibi "melek"tir; Halka ondan korkar.
   Her oyuncu açılışı kendi cihazında izlediği için birlikte oynayınca herkes kendi hikayesini görür.
   ========================================================= */
const S3_KADIR = [
  { bg: 'city', s3: 'k', lines: [N('', 'Büyük şehir. Gece yarısı. Ofisin karanlık camında yansımana baktın...'), N('', '...ve gözlerin bir anlığına kıpkırmızı yandı.'), N('', 'Çocukluğundan beri böyle. Öfkelendiğinde gölgen senden ayrı kıpırdar, ışıklar titrer. Bunu kimseye anlatmadın.')] },
  { bg: 'phone', lines: [N('📞 Muhtar Hasan', 'Kusura bakma Kadir, bu saatte... Deden Osman dün gece vefat etti.'), N('📞 Muhtar Hasan', 'Ormanın kenarında, eski kuyunun başında bulduk. Doktor "kalp" diyor ama...'), N('📞 Muhtar Hasan', 'Son günlerinde hep aynı şeyi sayıklıyordu: "Kadir gelsin. Gölgesini de getirsin." Ne demek istedi, anlamadık. Çiftlik vasiyetle sana kaldı.')] },
  { bg: 'letter', lines: [N('✉️ Dede Osman', 'Kadir, torunum. İçindeki gölgeden korkma. O bir lanet değil, ailemizin emanetidir.'), N('✉️ Dede Osman', 'Yüz yıldır soyumuz Yeşiltepe\'nin altındaki mührü gölgeyle bekler. Benim gölgem artık yoruldu; sıra sende.'), N('✉️ Dede Osman', 'Kara Halka o gücü istiyor. Sana tatlı sözler söyleyecekler. Gölgeni öfkeyle değil, köyü korumak için kullan. — Deden Osman')] },
  { bg: 'grave', lines: [N('', 'Cenazede rüzgâr bir anda kesildi. Mezarın başında durunca gölgen toprağın üstünde dedeninkine doğru uzandı.'), N('', 'Kalabalığın en arkasında kukuletalı biri sana bakıp gülümsedi ve fısıldadı: "Sonunda geldin, gölge çocuk."')] },
  { bg: 'farm', who: 'hasan', lines: [N('Muhtar Hasan', 'Hoş geldin Kadir. Deden senden çok bahsederdi. "O benden güçlü olacak" derdi.'), N('Muhtar Hasan', 'Köylüler geceleri ormanda kara bir şeyin dolaştığını söylüyor. Bazıları senin geldiğin gün başladığını fısıldıyor... Kulak asma.'), N('Muhtar Hasan', 'Muhtarlıkta konuşalım. Doktor Selin\'e de uğra, raporu o yazdı.'), N('📖', 'Hikaye başladı! Sol üstteki görev kartını takip et. Gölgen sana yol gösterecek...')] },
];
const S3_MEHLIKA = [
  { bg: 'city', s3: 'm', lines: [N('', 'Büyük şehir. Gece yarısı. Balkonuna yaralı bir serçe düşmüştü.'), N('', 'Avuçlarına aldığında parmaklarından yumuşak, altın bir ışık süzüldü. Serçe kanat çırpıp gökyüzüne uçtu.'), N('', 'Çocukluğundan beri böyle: dokunduğun şey iyileşir. Ama bunu kimseye söyleyemedin.')] },
  { bg: 'phone', lines: [N('📞 Muhtar Hasan', 'Kusura bakma kızım, bu saatte... Deden Osman dün gece vefat etti.'), N('📞 Muhtar Hasan', 'Ormanın kenarında, eski kuyunun başında bulduk. Doktor "kalp" diyor ama...'), N('📞 Muhtar Hasan', 'Son nefesinde senin adını söyledi: "Mehlika\'nın ışığı... Kuyuya ışık lazım." Çiftlik vasiyetle sana kaldı.')] },
  { bg: 'letter', lines: [N('✉️ Dede Osman', 'Mehlika\'m, sendeki ışığı doğduğun gün gördüm. Ninen de öyleydi; köy ona "melek" derdi.'), N('✉️ Dede Osman', 'Kara Halka mührü kırıp cinleri köye salmak istiyor. Karanlık ne kadar büyürse büyüsün, senin ışığın onu geri itebilir.'), N('✉️ Dede Osman', 'Ama ışığın onları da sana çeker. Kanatlarını herkese gösterme. Ben hep yanındayım. — Deden Osman')] },
  { bg: 'grave', lines: [N('', 'Cenazede bulutlar aralandı; mezarın üstüne tek bir ışık huzmesi düştü.'), N('', 'Mezar taşının dibine bırakılmış kara mumlar sen yaklaştıkça birer birer söndü. Kalabalığın arkasında biri dişlerini sıktı.')] },
  { bg: 'farm', who: 'hasan', lines: [N('Muhtar Hasan', 'Hoş geldin kızım. Tıpkı ninene benziyorsun... O da bakınca insanın içini ısıtırdı.'), N('Muhtar Hasan', 'Garip ama sen geleli kuyunun başındaki fısıltılar sustu. Hayvanlar bile rahatladı.'), N('Muhtar Hasan', 'Muhtarlıkta konuşalım. Doktor Selin\'e de uğra, raporu o yazdı.'), N('📖', 'Hikaye başladı! Sol üstteki görev kartını takip et. Işığın karanlıkta yolunu aydınlatacak...')] },
];
const s3Who = n => { const k = String(n || '').replace(/[İIı]/g, 'i').toLowerCase().replace(/\s+/g, ''); return k.includes('mehlika') ? S3_MEHLIKA : k.includes('kadir') ? S3_KADIR : null; };
// açılış sahnesi oynarken oyuncunun adına göre doğru hikaye seçilir (tekrar izle düğmesi de aynısını gösterir)
const _playStoryS3 = playStory;
playStory = function (id) {
  const alt = id === 'intro' && typeof me !== 'undefined' && me ? s3Who(me.name) : null;
  if (!alt) return _playStoryS3(id);
  const orig = SCENES.intro; SCENES.intro = alt;
  try { return _playStoryS3(id); } finally { SCENES.intro = orig; }
};

// ---- her karakterin kendine ait rüya sahnesi ve görsel efektleri ----
S3_KADIR.splice(1, 0, { bg: 'ritual', lines: [
  N('', 'O gece rüyanda bir ormandaydın. Ateşin etrafında kukuletalılar daire olmuş, senin adını fısıldıyordu.'),
  N('Kukuletalı Ses', '"Kadir... Gölgenin efendisi gelecek. Mührü o kıracak..."'),
  N('', 'Uyandığında gölgen yatağın kenarında oturuyordu. Sen kıpırdamadan, o yavaşça ayağa kalktı.')] });
S3_MEHLIKA.splice(1, 0, { bg: 'well', lines: [
  N('', 'O gece rüyanda eski bir kuyunun başındaydın. Dipten birinin ağladığını duydun.'),
  N('Kuyudan Ses', '"Işık... Bir ışık gelsin... Burası çok karanlık..."'),
  N('', 'Elini kuyuya uzattın; avucundan süzülen ışık karanlığı yarıp dibe kadar indi. Uyandığında yastığın altın tozuyla kaplıydı.')] });
for (const s of S3_KADIR) s.s3 = 'k';
for (const s of S3_MEHLIKA) s.s3 = 'm';

const _drawSceneS3 = drawScene;
drawScene = function (g, sc, t, now) {
  _drawSceneS3(g, sc, t, now);
  if (!sc || !sc.s3) return;
  const W2 = g.canvas.width, H = g.canvas.height, cx = 170, cy = H - 75, p = .5 + .5 * Math.sin(now / 400);
  g.save();
  if (sc.s3 === 'k') {
    // kenarlardan sızan mor-siyah gölge, gölge figürü ve kırmızı gözler
    const v = g.createRadialGradient(cx, cy, 30, cx, cy, W2 * .75);
    v.addColorStop(0, 'rgba(20,0,30,0)'); v.addColorStop(1, `rgba(20,0,30,${.55 + .15 * p})`);
    g.fillStyle = v; g.fillRect(0, 0, W2, H);
    for (let i = 0; i < 14; i++) { const a = now / 900 + i * .45, r = 34 + 8 * Math.sin(now / 300 + i); g.fillStyle = 'rgba(30,0,40,.55)'; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy - 20 + Math.sin(a) * r * .6), 3, 3); }
    const sx = cx + 34, sy = cy - 52;
    g.fillStyle = `rgba(8,0,14,${.6 + .2 * p})`; g.beginPath(); g.ellipse(sx, sy + 26, 13, 30, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(sx, sy - 4, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = `rgba(255,30,40,${.6 + .4 * p})`; g.fillRect(sx - 5, sy - 6, 3, 2); g.fillRect(sx + 2, sy - 6, 3, 2);
  } else {
    // altın ışık halesi, süzülen kıvılcımlar ve yukarıdan inen huzme
    const v = g.createRadialGradient(cx - 10, cy - 20, 4, cx - 10, cy - 20, 70);
    v.addColorStop(0, `rgba(255,230,140,${.45 + .2 * p})`); v.addColorStop(1, 'rgba(255,230,140,0)');
    g.fillStyle = v; g.fillRect(0, 0, W2, H);
    g.fillStyle = `rgba(255,245,200,${.10 + .06 * p})`; g.beginPath(); g.moveTo(cx - 22, 0); g.lineTo(cx + 2, 0); g.lineTo(cx + 22, H); g.lineTo(cx - 42, H); g.fill();
    for (let i = 0; i < 18; i++) { const k = ((now / 2600 + i / 18) % 1), x = cx - 40 + (i * 37) % 70 + Math.sin(now / 500 + i) * 4, y = H - 20 - k * 120; g.fillStyle = `rgba(255,240,160,${1 - k})`; g.fillRect(Math.round(x), Math.round(y), 2, 2); }
  }
  g.restore();
};
