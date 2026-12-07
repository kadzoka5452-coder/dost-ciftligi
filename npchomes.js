'use strict';
/* =========================================================
   Köylü evleri. Büyük evler (22×14): arkada mutfak | oturma odası |
   yatak odası, önde ailenin işi (dükkan, ofis, fırın, demirhane, klinik).
   Her evin kendi düzeni var; ortak kurallar:
   - eşyalar duvara yaslanır, pencerelerin altına alçak eşya gelir
   - halılar mobilya grubunun altında ortalanır
   - kapıdan her odaya en az bir karelik açık yol kalır
   - NPC'lerin durdukları kareler (gece, iş, yemek) boş bırakılır
   ========================================================= */
function buildNpcHomes() {
  const iw = (m, x0, y0, x1, y1) => fill(m, x0, y0, x1, y1, TT.WALL), gap = (m, x, y) => tset(m, x, y, TT.F);
  const P = (m, list) => { for (const [k, x, y, o] of list) addProp(m, k, x, y, o || {}); };
  // ---- ortak mutfaklar (pencere x=4, lavabo hep pencerenin altında; (3,4) yemek saatinde NPC yeri) ----
  const KITCHEN = {
    a: [['stove', 1, 2], ['kcounter', 3, 2], ['sink', 4, 2], ['kcounter', 5, 2], ['fridge', 6, 2],
      ['table', 3, 5], ['chair', 2, 5], ['chair', 5, 5], ['basket', 1, 4], ['pot', 1, 6]],
    b: [['fridge', 1, 2], ['kcounter', 2, 2], ['kcounter', 3, 2], ['sink', 4, 2], ['stove', 5, 2],
      ['table', 2, 5], ['chair', 1, 5], ['chair', 4, 5], ['sacks', 1, 6], ['basket', 6, 6]],
  };
  const KWD = { a: [['w_pans', 3], ['w_herbs', 5]], b: [['w_herbs', 2], ['w_pans', 3]] };
  // ortak iskelet: arka üç oda + öndeki iş bölümü
  const home = (id, name, out, o) => {
    const m = room(id, 22, 14, { name, exit: 11, to: 'town', out, wins: [4, 12, 18], floorSt: o.floor || 'plank', wallCol: o.wall, wallSt: o.wallSt || 'stripe', seed: o.seed,
      fz: [[1, 2, 6, 6, 'tile'], [15, 2, 20, 6, o.bedFloor || 'herring'], ...(o.fz || [])],
      zw: [[1, 2, 6, 6, '#f2e6cc'], [8, 2, 13, 6, o.liv || '#e8d4b0'], [15, 2, 20, 6, o.bedWall || '#dcd0ec']],
      rugs: [[9, 3, 12, 5, o.rug || '#8a3a2a'], ...(o.bedRugs || [[16, 4, 19, 5, o.bedRug || '#5a7ab0']]), ...(o.rugs || [])] });
    iw(m, 1, 7, 20, 7); gap(m, 10, 7); gap(m, 11, 7);
    iw(m, 7, 2, 7, 6); gap(m, 7, 5); iw(m, 14, 2, 14, 6); gap(m, 14, 5);
    P(m, KITCHEN[o.kit || 'a']); P(m, o.living); P(m, o.bed); P(m, o.front || []);
    m.wd = [...KWD[o.kit || 'a'], ...(o.wd || [])];
    m.iwd = o.iwd || [];
    return m;
  };
  // oturma odaları: şömine ortada (10-11), iki yanda denge; kanepe (10-11,4), (12,5) NPC yeri boş
  const lounge = (left, right, extra = []) => [['fireplace', 10, 2], ['sofa', 10, 4], ['flamp', 9, 4], ['flamp', 12, 4], ...left, ...right, ...extra];

  // ---- Fatma'nın dükkanı: solda tezgah ve arkasında raflar, sağda ürün tezgahları ----
  let m = home('in_shop', 'Dükkan', [35, 11], { wall: '#cfe3c4', wallSt: 'plank', floor: 'tile', seed: 12, rug: '#3f7a5a', bedRug: '#3f7a5a', kit: 'a',
    living: lounge([['shelf', 8, 2]], [['plant', 12, 2], ['vase', 13, 2]], [['plant', 8, 6], ['catbed', 13, 6]]),
    // Fatma tek kişi: dolap, konsol, pencere altında komodin, yatak, abajur; (17,5) gece yeri
    bed: [['wardrobe', 15, 2], ['dresser', 16, 2], ['nightstand', 18, 2], ['bed', 19, 3], ['flamp', 20, 2], ['plant', 15, 6], ['coatrack', 20, 6]],
    front: [['shelf', 1, 8], ['shelf', 3, 8], ['shelf', 13, 8], ['shelf', 15, 8], ['barrel', 18, 8], ['crates', 19, 8], ['barrel', 20, 8],
      ['basket', 14, 10], ['sacks', 15, 10], ['basket', 16, 10], ['crate', 18, 10], ['sacks', 19, 10], ['crate', 20, 10],
      ['plant', 1, 12], ['sacks', 19, 12], ['plant', 20, 12]],
    rugs: [[3, 10, 8, 11, '#3f7a5a']],
    wd: [['w_frame', 19]], iwd: [['w_herbs', 5, 7], ['w_cal', 7, 7], ['w_shelf', 18, 7]] });
  addProp(m, 'counter', 2, 9, { fw: 7 }); addAct(m, 2, 9, 8, 9, 'shop');

  // ---- Muhtarlık: solda Köy Defteri panosu ve dosya dolabı, sağda muhtarın masası ----
  m = home('in_hall', 'Muhtarlık', [24, 11], { wall: '#d9cbe8', wallSt: 'diamond', floor: 'herring', seed: 13, rug: '#3d5a8a', bedRug: '#3d5a8a', kit: 'b',
    // çalışma odası havası: iki yanda kitaplık ve küre, şömine önünde satranç masası
    living: [['bookshelf', 8, 2], ['fireplace', 10, 2], ['globe', 12, 2], ['books', 13, 2], ['chesstable', 10, 4], ['chair', 9, 4], ['chair', 12, 4], ['plant', 8, 6], ['flamp', 13, 6]],
    // Hasan (16,4) ve Deniz (19,4): iki tek yatak, ortada dolap
    bed: [['bed', 15, 3], ['nightstand', 16, 2], ['wardrobe', 17, 2], ['nightstand', 19, 2], ['bed', 20, 3], ['coatrack', 15, 6], ['plant', 20, 6]],
    front: [['plant', 1, 8], ['cabinet', 5, 8], ['books', 7, 8], ['desk', 14, 9], ['chair', 14, 11], ['chair', 16, 11], ['bookshelf', 18, 8], ['globe', 20, 8],
      ['candles', 13, 8], ['plant', 1, 12], ['trunk', 20, 12], ['vase', 8, 12]],
    rugs: [[13, 10, 17, 11, '#3d5a8a'], [2, 10, 5, 11, '#6a4a8a']],
    wd: [['w_clock', 13], ['w_frame', 16], ['w_frame', 19]], iwd: [['w_map', 15, 7], ['w_diploma', 17, 7], ['w_cal', 8, 7]] });
  addProp(m, 'ccboard', 3, 8); addAct(m, 3, 8, 4, 8, 'bundles');

  // ---- Yılmaz evi: önde fırın tezgahı, sağda aile sofrası ----
  m = home('in_blue', 'Yılmaz Evi', [48, 18], { wall: '#cfe0f2', wallSt: 'flower', floor: 'herring', seed: 14, rug: '#d9534f', kit: 'a',
    bedRugs: [[16, 5, 18, 6, '#d9534f']],
    living: lounge([['shelf', 8, 2]], [['toybox', 12, 2], ['guitar', 13, 2]], [['catbed', 8, 6]]),
    // Ahmet (15,4) ve Ayşe (16,4) çift yatağın önünde; Elif (19,4) ve Can (19,5) kendi yataklarının yanında
    bed: [['bed2', 15, 3], ['nightstand', 17, 2], ['bed', 19, 3], ['nightstand', 20, 2], ['bed', 20, 6], ['toybox', 15, 6]],
    front: [['basket', 2, 8], ['sacks', 4, 8], ['basket', 6, 8], ['shelf', 13, 8], ['cabinet', 19, 8],
      ['table', 15, 10], ['chair', 14, 10], ['chair', 17, 10], ['plant', 1, 12], ['boots', 13, 12], ['catbed', 19, 12], ['barrel', 20, 12]],
    rugs: [[14, 9, 17, 11, '#d9534f'], [2, 10, 7, 11, '#c9a46a']],
    wd: [['w_frame', 15], ['w_land', 16]], iwd: [['w_wreath', 4, 7], ['w_frame', 16, 7], ['w_clock', 9, 7]] });
  addProp(m, 'counter', 2, 9, { fw: 6 });

  // ---- Demir evi: önde taş zeminli demirhane, sağda satış köşesi ----
  m = home('in_purple', 'Demir Evi', [45, 35], { wall: '#e6d3ec', wallSt: 'stripe', floor: 'plank', seed: 15, rug: '#7a45b0', bedRug: '#7a45b0', kit: 'b', fz: [[1, 8, 8, 12, 'stone']],
    living: lounge([['cabinet', 8, 2]], [['trunk', 12, 2], ['candles', 13, 2]], [['plant', 8, 6]]),
    // Mert (17,4) ve Zeynep (19,4): çift yatak, iki yanda komodin
    bed: [['wardrobe', 15, 2], ['nightstand', 16, 2], ['bed2', 17, 3], ['nightstand', 19, 2], ['flamp', 20, 2], ['trunk', 15, 6], ['plant', 20, 6]],
    front: [['forge', 1, 8], ['anvil', 4, 9], ['firewood', 6, 8], ['bucket', 7, 8], ['barrel', 1, 12], ['crates', 2, 12], ['woodpile', 6, 12],
      ['shelf', 13, 8], ['cabinet', 15, 8], ['trunk', 20, 8], ['table', 15, 10], ['chair', 17, 10], ['candles', 13, 12], ['plant', 20, 12]],
    rugs: [[14, 9, 17, 11, '#7a45b0']],
    wd: [['w_frame', 16], ['w_land', 19]], iwd: [['w_tools', 3, 7], ['w_tools', 5, 7], ['w_frame', 18, 7]] });
  addAct(m, 4, 9, 4, 9, 'smith');

  // ---- Kaya evi: önde fayanslı klinik (muayene yatağı, masa, ilaç dolabı, bekleme sandalyeleri) ----
  m = home('in_green', 'Kaya Evi', [11, 34], { wall: '#d4ecd0', wallSt: 'dots', floor: 'herring', seed: 18, rug: '#3f8a52', bedRug: '#3f8a52', kit: 'a', fz: [[1, 8, 8, 12, 'tile']],
    living: lounge([['bookshelf', 8, 2]], [['plant', 12, 2], ['plant', 13, 2]], [['easel', 13, 6]]),
    // Emre (15,4), Selin (17,4), Ece (19,4)
    bed: [['bed2', 15, 3], ['nightstand', 17, 2], ['plant', 18, 2], ['bed', 19, 3], ['nightstand', 20, 2], ['coatrack', 20, 6], ['toybox', 15, 6]],
    front: [['cabinet', 1, 8], ['bed', 2, 11], ['nightstand', 3, 10], ['desk', 5, 9], ['chair', 6, 10], ['plant', 1, 12],
      ['shelf', 13, 8], ['cabinet', 16, 8], ['chair', 14, 11], ['chair', 15, 11], ['chair', 16, 11], ['vase', 20, 8], ['plant', 20, 12]],
    rugs: [[13, 10, 17, 11, '#3f8a52']],
    wd: [['w_frame', 15], ['w_land', 16], ['w_frame', 19]], iwd: [['w_diploma', 6, 7], ['w_mirror', 3, 7], ['w_cal', 19, 7]] });

  // ---- küçük evler (14×10): solda yatak köşesi, sağda mutfak, altta oturma alanı ----
  // Pencereler yatak köşesinde (3) ve lavabonun üstünde (10); (2,4) gece yeri
  const small = (id, name, out, o) => {
    const m = room(id, 14, 10, { name, exit: 7, to: 'town', out, wins: [3, 10], floorSt: o.floor || 'plank', wallCol: o.wall, wallSt: o.wallSt || 'stripe', seed: o.seed,
      fz: [[1, 2, 5, 4, o.bedFloor || 'herring'], [7, 2, 12, 4, 'tile']],
      zw: [[1, 2, 5, 4, o.bedWall || '#dcd0ec'], [7, 2, 12, 4, '#f2e6cc']],
      rugs: [[2, 3, 4, 4, o.bedRug || '#5a7ab0'], ...(o.rugs || [])] });
    iw(m, 6, 2, 6, 4);
    P(m, [['bed', 1, 3], ['nightstand', 2, 2], ['dresser', 4, 2], ['stove', 7, 2], ['kcounter', 9, 2], ['sink', 10, 2], ['kcounter', 11, 2], ['fridge', 12, 2],
      ['table', 9, 4], ['chair', 11, 4]]);
    P(m, o.props || []);
    m.wd = o.wd || [['w_frame', 2], ['w_pans', 9]]; // duvar süsü sadece 1, 2, 9, 11'e: pencereler 3/10, uzun eşyalar 4-5, 7-8, 12
    return m;
  };
  small('in_bah', 'Bahattin\'in Evi', [43, 9], { wall: '#c8c4bc', wallSt: 'plank', floor: 'dark', seed: 31, bedRug: '#6a2a22', rugs: [[2, 6, 4, 7, '#6a2a22']],
    // eski savaşçı: silah sandığı, odun, fıçılar; halının üstünde anı defterini yazdığı masa
    props: [['firewood', 1, 5], ['desk', 2, 6], ['chair', 3, 7], ['trunk', 1, 8], ['barrel', 2, 8], ['boots', 4, 8], ['candles', 12, 5], ['crates', 12, 8], ['bucket', 11, 8], ['woodpile', 9, 8]],
    wd: [['w_tools', 1], ['w_map', 2], ['w_pans', 9], ['w_cal', 11]] });
  small('in_kordi', 'Kordi\'nin Evi', [4, 10], { wall: '#e8dcc8', wallSt: 'diamond', floor: 'herring', seed: 32, bedWall: '#d8c8d8', bedRug: '#7a1a2a', rugs: [[9, 6, 12, 7, '#7a1a2a'], [1, 7, 4, 8, '#5a3a6a']],
    // satranç köşesi sağda, okuma köşesi solda
    props: [['chesstable', 10, 6], ['chair', 9, 6], ['chair', 12, 6], ['sofa', 2, 8], ['flamp', 1, 8], ['vase', 4, 8], ['plant', 1, 5], ['globe', 12, 8], ['candles', 9, 8]],
    wd: [['w_frame', 1], ['w_clock', 2], ['w_pans', 9], ['w_frame', 11]] });
  small('in_kaan', 'Kaan\'ın Evi', [21, 35], { wall: '#dfe4ec', wallSt: 'stripe', floor: 'plank', seed: 33, bedRug: '#2a2a40', rugs: [[9, 6, 12, 7, '#3a3a5a']],
    // müzik köşesi: piyano ve gitar solda, kanepe sağda
    props: [['piano', 1, 6], ['guitar', 3, 6], ['flamp', 4, 6], ['sofa', 10, 6], ['flamp', 12, 6], ['books', 9, 8], ['plant', 12, 8], ['plant', 1, 8]],
    wd: [['w_frame', 1], ['w_land', 2], ['w_clock', 9], ['w_frame', 11]] });
  small('in_burak', 'Burak\'ın Evi', [53, 34], { wall: '#e2f0d8', wallSt: 'flower', floor: 'plank', seed: 34, bedWall: '#e8d8e8', bedRug: '#c45a8a', rugs: [[8, 6, 11, 7, '#4a8a3a']],
    // bahçıvan: saksılar, tohum çuvalları, sepetler
    props: [['plant', 1, 5], ['plant', 1, 6], ['plant', 1, 7], ['sacks', 1, 8], ['vase', 2, 8], ['sofa', 9, 6], ['flamp', 11, 6], ['plant', 12, 5], ['basket', 10, 8], ['bucket', 11, 8], ['vase', 12, 8]],
    wd: [['w_herbs', 1], ['w_wreath', 2], ['w_herbs', 9], ['w_land', 11]] });
}
