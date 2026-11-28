'use strict';
/* =========================================================
   Yeni ekinler: her mevsim 30 ekin (kış dahil), her birinin
   kendine özgü büyüme çizimleri + yeni yemek tarifleri
   [id, ad, emoji, mevsim(ler), gün, tekrar, satış, tür, ürün rengi, yaprak rengi, meyve mi]
   ========================================================= */
const NEW_CROPS = [
  // ---- İlkbahar ----
  ['marul', 'Marul', '🥬', 0, 4, 0, 50, 'leafy', '#9ad860', '#6ab040'], ['ispanak', 'Ispanak', '🥬', 0, 4, 0, 45, 'leafy', '#3f8a3a', '#2f6a2a'],
  ['turp', 'Turp', '🔴', 0, 3, 0, 35, 'root', '#e04060', '#5aa840'], ['bezelye', 'Bezelye', '🫛', 0, 6, 3, 30, 'vine', '#7ac850', '#4a9a3a'],
  ['bakla', 'Bakla', '🫛', 0, 7, 0, 55, 'vine', '#6aa840', '#3f7a32'], ['enginar', 'Enginar', '🌿', 0, 9, 0, 160, 'head', '#6a8a5a', '#4a7a4a'],
  ['kuskonmaz', 'Kuşkonmaz', '🌱', 0, 8, 0, 140, 'stalk', '#7ab050', '#5a9a3a'], ['yesilsogan', 'Yeşil Soğan', '🧅', 0, 4, 0, 30, 'bulb', '#f6f0e2', '#7ac850'],
  ['sarimsak', 'Sarımsak', '🧄', 0, 5, 0, 60, 'bulb', '#f0ead8', '#8ab060'], ['roka', 'Roka', '🌿', 0, 3, 0, 28, 'leafy', '#5aa840', '#3f8a32'],
  ['maydanoz', 'Maydanoz', '🌿', 0, 4, 2, 25, 'herb', '#4a9a3a', '#3a8a2a'], ['dereotu', 'Dereotu', '🌿', 0, 4, 2, 28, 'herb', '#7ac050', '#5aa840'],
  ['nane', 'Nane', '🌿', 0, 5, 3, 35, 'herb', '#5ac070', '#3a9a50'], ['lale', 'Lale', '🌷', 0, 6, 0, 60, 'flower', '#e8304a', '#5aa840'],
  ['papatya', 'Papatya', '🌼', 0, 5, 0, 40, 'flower', '#ffffff', '#6ab040'], ['karnabahar', 'Karnabahar', '🥦', 0, 10, 0, 190, 'head', '#f0ead0', '#5a9a4a'],
  ['brokoli', 'Brokoli', '🥦', 0, 9, 0, 150, 'head', '#3f7a3a', '#5a9a4a'], ['pancar', 'Pancar', '🟣', 0, 6, 0, 70, 'root', '#8a2040', '#6a9a40'],
  ['ravent', 'Ravent', '🌱', 0, 12, 0, 220, 'stalk', '#c0304a', '#4a9a3a'], ['semizotu', 'Semizotu', '🌿', 0, 3, 0, 30, 'herb', '#6ab040', '#4a8a30'],
  ['kereviz', 'Kereviz', '🥬', 0, 8, 0, 110, 'stalk', '#b8d890', '#7ab050'], ['kuzukulagi', 'Kuzukulağı', '🍃', 0, 3, 0, 32, 'leafy', '#5ab050', '#3f8a3a'],
  ['menekse', 'Menekşe', '🪻', 0, 5, 0, 55, 'flower', '#8a4ab0', '#4a8a3a'], ['alabas', 'Alabaş', '🟣', 0, 7, 0, 90, 'bulb', '#9a6ab0', '#6a9a50'],
  ['tere', 'Tere', '🌱', 0, 2, 0, 20, 'herb', '#8ad060', '#6ab040'], ['frenk', 'Frenk Üzümü', '🍒', 0, 10, 3, 50, 'berry', '#d0203a', '#4a8a3a', 1],
  ['nohut', 'Taze Nohut', '🫛', 0, 8, 0, 45, 'vine', '#9ac860', '#5a9a3a'],
  // ---- Yaz ----
  ['biber', 'Sivri Biber', '🫑', 1, 7, 3, 40, 'long', '#4aa83a', '#3a8a2a'], ['kbiber', 'Kırmızı Biber', '🫑', 1, 8, 3, 60, 'fruit', '#e0302a', '#3a8a2a'],
  ['salatalik', 'Salatalık', '🥒', 1, 6, 3, 45, 'vinelong', '#3f8a3a', '#5aa840'], ['kabak', 'Kabak', '🥒', 1, 6, 4, 50, 'melonlong', '#5aa840', '#4a9a3a'],
  ['kavun', 'Kavun', '🍈', 1, 11, 0, 280, 'melon', '#e8c050', '#5aa840', 1], ['fasulye', 'Taze Fasulye', '🫛', 1, 8, 3, 40, 'vine', '#5aa840', '#3f8a32'],
  ['bamya', 'Bamya', '🫛', 1, 7, 3, 55, 'long', '#6ab040', '#4a9a3a'], ['aycicegi', 'Ayçiçeği', '🌻', 1, 9, 0, 90, 'sun', '#f4c030', '#4a9a3a'],
  ['bugday', 'Buğday', '🌾', 1, 5, 0, 25, 'grain', '#e8c060', '#9ab050'], ['yabanmersini', 'Yaban Mersini', '🫐', 1, 11, 4, 50, 'berry', '#3d5ab0', '#3f7a3a', 1],
  ['ahududu', 'Ahududu', '🍓', 1, 9, 3, 65, 'berry', '#e03a5a', '#4a8a3a', 1], ['uzum', 'Üzüm', '🍇', 1, 10, 3, 80, 'grape', '#7a3a9a', '#5a9a3a', 1],
  ['ceri', 'Çeri Domates', '🍅', 1, 6, 2, 30, 'berry', '#e8302a', '#4a9a3a'], ['feslegen', 'Fesleğen', '🌿', 1, 5, 2, 40, 'herb', '#3f9a3a', '#2f8a2a'],
  ['lavanta', 'Lavanta', '🪻', 1, 8, 0, 110, 'spike', '#9a6ad0', '#7a9a6a'], ['gul_c', 'Gül', '🌹', 1, 9, 0, 120, 'flower', '#c0203a', '#3f7a32'],
  ['acibiber', 'Acı Biber', '🌶️', 1, 6, 3, 45, 'long', '#e02a1a', '#3a8a2a'], ['pamuk', 'Pamuk', '☁️', 1, 10, 0, 120, 'boll', '#ffffff', '#5a8a3a'],
  ['susam', 'Susam', '🌾', 1, 8, 0, 70, 'grain', '#e8d8a0', '#6a9a4a'], ['cay', 'Çay Yaprağı', '🍃', 1, 10, 4, 90, 'herb', '#2a6a2a', '#1f5a1f'],
  ['yerfistigi', 'Yer Fıstığı', '🥜', 1, 9, 0, 70, 'root', '#c8a060', '#5a9a3a'], ['saridomates', 'Sarı Domates', '🍅', 1, 8, 3, 65, 'fruit', '#f4c030', '#3f8a32'],
  ['ebegumeci', 'Ebegümeci', '🌺', 1, 6, 0, 50, 'flower', '#e870a8', '#4a8a3a'], ['kapari', 'Kapari', '🌿', 1, 9, 3, 85, 'berry', '#7aa840', '#4a7a3a'],
  ['cinmisir', 'Cin Mısırı', '🌽', 1, 10, 0, 75, 'cob', '#e0602a', '#6aa840'], ['celtik', 'Çeltik (Pirinç)', '🌾', 1, 8, 0, 40, 'grain', '#f0e8c0', '#7ab050'],
  ['barbunya', 'Barbunya', '🫘', 1, 8, 3, 50, 'vine', '#c04050', '#4a8a3a'],
  // ---- Sonbahar ----
  ['tatlipatates', 'Tatlı Patates', '🍠', 2, 9, 0, 120, 'root', '#c05a7a', '#4a8a3a'], ['morlahana', 'Mor Lahana', '🥬', 2, 9, 0, 180, 'leafy', '#7a3a8a', '#5a5a8a'],
  ['bruksel', 'Brüksel Lahanası', '🥬', 2, 10, 0, 140, 'sprout', '#6aa840', '#4a8a3a'], ['kurusogan', 'Kuru Soğan', '🧅', 2, 7, 0, 45, 'bulb', '#c08040', '#7aa850'],
  ['kirmizisogan', 'Kırmızı Soğan', '🧅', 2, 7, 0, 55, 'bulb', '#9a3a6a', '#7aa850'], ['karaturp', 'Kara Turp', '⚫', 2, 7, 0, 60, 'root', '#2a2a30', '#5a9a3a'],
  ['kestanekabagi', 'Kestane Kabağı', '🎃', 2, 10, 0, 160, 'melon', '#3f6a3a', '#5a9a3a'], ['nar', 'Nar', '🍎', 2, 12, 4, 150, 'tree', '#c0202a', '#3f7a32', 1],
  ['ayva', 'Ayva', '🍐', 2, 12, 4, 130, 'tree', '#e8c030', '#4a8a3a', 1], ['elma', 'Elma', '🍎', 2, 12, 4, 100, 'tree', '#d0302a', '#4a8a3a', 1],
  ['armut', 'Armut', '🍐', 2, 12, 4, 110, 'tree', '#b8c840', '#4a8a3a', 1], ['incir', 'İncir', '🟣', 2, 11, 4, 120, 'tree', '#6a3a6a', '#3f7a32', 1],
  ['kizilcik', 'Kızılcık', '🍒', 2, 9, 3, 70, 'berry', '#b01a2a', '#4a7a3a', 1], ['safran', 'Safran', '🌸', 2, 8, 0, 300, 'flower', '#9a6ad0', '#6a9a4a'],
  ['kasimpati', 'Kasımpatı', '🌼', 2, 7, 0, 90, 'flower', '#f08a24', '#4a8a3a'], ['yerelmasi', 'Yer Elması', '🥔', 2, 8, 0, 65, 'root', '#c8a070', '#6aa840'],
  ['pazi', 'Pazı', '🥬', 2, 6, 0, 60, 'leafy', '#3f8a3a', '#c0304a'], ['cinlahanasi', 'Çin Lahanası', '🥬', 2, 7, 0, 110, 'leafy', '#d8e8a0', '#8ab860'],
  ['kokkereviz', 'Kök Kereviz', '🥔', 2, 9, 0, 100, 'root', '#e8dcb8', '#6aa840'], ['zencefil', 'Zencefil', '🫚', 2, 10, 0, 130, 'root', '#d8b070', '#5a9a3a'],
  ['mercimek', 'Mercimek', '🫘', 2, 8, 0, 50, 'vine', '#e08a40', '#6a9a4a'], ['kurufasulye', 'Kuru Fasulye', '🫘', 2, 9, 3, 55, 'vine', '#e8dcc0', '#7a9a4a'],
  ['aronya', 'Aronya', '🫐', 2, 10, 3, 80, 'berry', '#2a1a3a', '#6a5a3a', 1], ['yulaf', 'Yulaf', '🌾', 2, 6, 0, 30, 'grain', '#e8dca0', '#9ab060'],
  ['arpa', 'Arpa', '🌾', 2, 6, 0, 35, 'grain', '#d8b050', '#a8b060'], ['salgam', 'Şalgam', '🟣', 2, 6, 0, 55, 'root', '#9a4aa0', '#5a9a3a'],
  // ---- Kış ----
  ['karalahana', 'Kara Lahana', '🥬', 3, 8, 0, 120, 'leafy', '#2f5a3a', '#3f6a4a'], ['pirasa', 'Pırasa', '🥬', 3, 9, 0, 90, 'bulb', '#e8f0d8', '#5a9a5a'],
  ['kisturpu', 'Kış Turpu', '⚪', 3, 7, 0, 60, 'root', '#f0f0f0', '#5a9a5a'], ['kisispanagi', 'Kış Ispanağı', '🥬', 3, 5, 0, 55, 'leafy', '#2f7a4a', '#2a6a3a'],
  ['kishavucu', 'Kış Havucu', '🥕', 3, 7, 0, 70, 'root', '#f0a050', '#5a9a5a'], ['morbrokoli', 'Mor Brokoli', '🥦', 3, 10, 0, 170, 'head', '#7a4a9a', '#4a7a5a'],
  ['kamelya', 'Kamelya', '🌺', 3, 9, 0, 140, 'flower', '#f080a0', '#2f6a3a'], ['nergis', 'Nergis', '🌼', 3, 8, 0, 110, 'flower', '#f8e050', '#5a9a5a'],
  ['kisgulu', 'Kış Gülü', '🌹', 3, 10, 0, 160, 'flower', '#7a1a3a', '#2f5a3a'], ['sumbul', 'Sümbül', '🪻', 3, 8, 0, 100, 'spike', '#5a7ae0', '#5a9a5a'],
  ['kivircik', 'Kıvırcık', '🥬', 3, 5, 0, 50, 'leafy', '#8ad070', '#5aa850'], ['hardal', 'Hardal Otu', '🌿', 3, 4, 0, 40, 'herb', '#b8c850', '#7a9a40'],
  ['kiskabagi', 'Kış Kabağı', '🎃', 3, 12, 0, 200, 'melon', '#e0802a', '#4a8a4a'], ['ginseng', 'Ginseng', '🫚', 3, 14, 0, 400, 'root', '#e0c890', '#3f7a3a'],
  ['mandalina', 'Mandalina', '🍊', 3, 12, 4, 110, 'tree', '#f08a24', '#2f6a3a', 1], ['portakal', 'Portakal', '🍊', 3, 13, 4, 130, 'tree', '#f0a020', '#2f6a3a', 1],
  ['limon', 'Limon', '🍋', 3, 12, 4, 100, 'tree', '#f8e040', '#2f6a3a', 1], ['greyfurt', 'Greyfurt', '🍊', 3, 13, 4, 140, 'tree', '#f08a60', '#2f6a3a', 1],
  ['kisbezelyesi', 'Kış Bezelyesi', '🫛', 3, 8, 3, 45, 'vine', '#6ab060', '#3f7a3a'], ['kissarimsagi', 'Kış Sarımsağı', '🧄', 3, 9, 0, 80, 'bulb', '#f4ecdc', '#7aa070'],
  ['arpacik', 'Arpacık Soğan', '🧅', 3, 7, 0, 50, 'bulb', '#b07040', '#7aa060'], ['yabanhavucu', 'Yaban Havucu', '🥕', 3, 8, 0, 75, 'root', '#f0e0b0', '#5a9a5a'],
  ['romanesko', 'Romanesko', '🥦', 3, 11, 0, 210, 'head', '#9ad060', '#4a8a4a'], ['adacayi', 'Adaçayı', '🌿', 3, 6, 3, 60, 'herb', '#9ab0a0', '#7a9a8a'],
  ['biberiye', 'Biberiye', '🌿', 3, 6, 3, 55, 'herb', '#3a6a4a', '#2f5a3a'], ['kismarulu', 'Kış Marulu', '🥬', 3, 5, 0, 50, 'leafy', '#a8d880', '#6aa860'],
  ['karcilegi', 'Kar Çileği', '🍓', 3, 10, 3, 90, 'berry', '#f8e8f0', '#4a8a5a', 1], ['buzcicegi', 'Buz Çiçeği', '❄️', 3, 7, 0, 120, 'flower', '#a8e0ff', '#5a9a8a'],
  ['kisbugdayi', 'Kış Buğdayı', '🌾', 3, 9, 0, 35, 'grain', '#d8c070', '#8aa060'], ['cavdar', 'Çavdar', '🌾', 3, 8, 0, 35, 'grain', '#a8885a', '#8a9a5a'],
  // ---- yeni eklenenler: her mevsime 10 ekin ----
  ['kiraz', 'Kiraz', '🍒', 0, 12, 4, 120, 'tree', '#c8102a', '#3f8a3a', 1], ['erik', 'Erik', '🟣', 0, 11, 4, 95, 'tree', '#7a2a7a', '#4a8a3a', 1],
  ['gelincik', 'Gelincik', '🌺', 0, 5, 0, 55, 'flower', '#e8202a', '#5aa840'], ['hercai', 'Hercai Menekşe', '🌸', 0, 5, 0, 60, 'flower', '#e0c030', '#4a8a3a'],
  ['kekik', 'Kekik', '🌿', 0, 5, 3, 45, 'herb', '#7a9a6a', '#5a7a4a'], ['hindiba', 'Hindiba', '🥬', 0, 5, 0, 45, 'leafy', '#7ab050', '#4a8a3a'],
  ['beyazkuskonmaz', 'Beyaz Kuşkonmaz', '🌱', 0, 10, 0, 180, 'stalk', '#f0ead8', '#c8d8a8'], ['iskorcina', 'İskorçina', '🥕', 0, 7, 0, 75, 'root', '#3a2a20', '#5aa840'],
  ['gobekmarul', 'Göbek Marul', '🥬', 0, 6, 0, 65, 'head', '#b8e080', '#6ab040'], ['yonca', 'Yonca', '☘️', 0, 4, 0, 25, 'grain', '#5aa840', '#3f8a32'],
  ['kayisi', 'Kayısı', '🍑', 1, 12, 4, 115, 'tree', '#f0a030', '#4a8a3a', 1], ['seftali', 'Şeftali', '🍑', 1, 12, 4, 125, 'tree', '#f08a70', '#4a8a3a', 1],
  ['bogurtlen', 'Böğürtlen', '🫐', 1, 9, 3, 60, 'berry', '#2a1a3a', '#3f7a3a', 1], ['dut', 'Dut', '🫐', 1, 11, 4, 70, 'tree', '#3a1a2a', '#4a8a3a', 1],
  ['sakizkabagi', 'Sakız Kabağı', '🥒', 1, 6, 3, 50, 'melonlong', '#c8e0a0', '#5aa840'], ['kantaron', 'Kantaron', '🌼', 1, 7, 0, 80, 'flower', '#f8d020', '#4a8a3a'],
  ['karanfil', 'Karanfil', '🌸', 1, 7, 0, 85, 'flower', '#e04070', '#5a9a5a'], ['melisa', 'Melisa', '🌿', 1, 5, 3, 50, 'herb', '#8ad060', '#5aa840'],
  ['kinoa', 'Kinoa', '🌾', 1, 8, 0, 60, 'grain', '#e8b070', '#8aa050'], ['tarhun', 'Tarhun', '🌿', 1, 6, 3, 55, 'herb', '#4a8a4a', '#3a7a3a'],
  ['zeytin', 'Zeytin', '🫒', 2, 13, 4, 90, 'tree', '#4a5a2a', '#6a8a5a', 1], ['ceviz', 'Ceviz', '🌰', 2, 13, 5, 140, 'tree', '#8a6a3a', '#4a8a3a', 1],
  ['findik', 'Fındık', '🌰', 2, 12, 4, 110, 'tree', '#a8703c', '#4a8a3a', 1], ['kestane', 'Kestane', '🌰', 2, 13, 5, 130, 'tree', '#6a3a1a', '#4a7a3a', 1],
  ['hurma', 'Trabzon Hurması', '🟠', 2, 12, 4, 120, 'tree', '#f07a20', '#4a7a3a', 1], ['sumak', 'Sumak', '🔴', 2, 10, 3, 85, 'berry', '#9a1a2a', '#6a7a3a', 1],
  ['cerezkabak', 'Çerezlik Kabak', '🎃', 2, 11, 0, 170, 'melon', '#e8c050', '#4a8a3a'], ['zerdecal', 'Zerdeçal', '🫚', 2, 10, 0, 140, 'root', '#e8a020', '#5a9a3a'],
  ['istiridye', 'İstiridye Mantarı', '🍄', 2, 6, 0, 90, 'head', '#d8d0c0', '#8a8070'], ['yesilmercimek', 'Yeşil Mercimek', '🫘', 2, 8, 0, 55, 'vine', '#7a9a4a', '#5a8a3a'],
  ['kumkat', 'Kamkat', '🍊', 3, 12, 4, 120, 'tree', '#f8a020', '#2f6a3a', 1], ['misketlimon', 'Misket Limonu', '🍋', 3, 12, 4, 110, 'tree', '#8ad040', '#2f6a3a', 1],
  ['cuhacicegi', 'Çuha Çiçeği', '🌼', 3, 7, 0, 95, 'flower', '#f8e080', '#4a8a4a'], ['siklamen', 'Siklamen', '🌸', 3, 8, 0, 120, 'flower', '#e0408a', '#2f6a3a'],
  ['morhavuc', 'Mor Havuç', '🥕', 3, 8, 0, 85, 'root', '#6a2a7a', '#5a9a5a'], ['sekerpancari', 'Şeker Pancarı', '⚪', 3, 9, 0, 70, 'root', '#f0e8d8', '#5a9a5a'],
  ['kisnanesi', 'Kış Nanesi', '🌿', 3, 5, 3, 50, 'herb', '#4ab080', '#3a8a60'], ['kirmizipazi', 'Kırmızı Pazı', '🥬', 3, 6, 0, 65, 'leafy', '#3f7a3a', '#d0304a'],
  ['bergamot', 'Bergamot', '🍋', 3, 13, 4, 150, 'tree', '#c8d040', '#2f6a3a', 1], ['kissogani', 'Kış Soğanı', '🧅', 3, 8, 0, 55, 'bulb', '#e8d8b8', '#6a9a6a'],
];
const CROP_META = {};
function extendCrops() {
  for (const [id, n, e, s, days, regrow, sell, arch, c1, c2, fr] of NEW_CROPS) {
    if (CROPS[id]) continue;
    CROPS[id] = { n, days, col: c1, s: Array.isArray(s) ? s : [s], ...(regrow ? { regrow } : {}) };
    CROP_META[id] = { arch, c1, c2, fr: !!fr };
    IT[id] = { n, e, sell, ...(fr || ['leafy', 'herb'].includes(arch) ? { food: Math.max(6, Math.round(sell / 8)) } : {}) };
    IT['s_' + id] = { n: n + ' Tohumu', e: '🌱', seed: id, price: Math.max(15, Math.round(sell * (regrow ? .9 : .5) / 5) * 5), d: `${SEASONS[CROPS[id].s[0]].e} ${SEASONS[CROPS[id].s[0]].n} ekini · ${days} günde büyür${regrow ? ` · her ${regrow} günde yeniden ürün` : ''}` };
    if (typeof CROP_COL !== 'undefined') CROP_COL[id] = c1;
    if (typeof FRUITS !== 'undefined') { if (fr) FRUITS.push(id); else if (!['flower', 'spike', 'grain', 'boll', 'herb', 'sun'].includes(arch)) VEGS.push(id); }
  }
}
function cropSeeds() { return NEW_CROPS.map(c => 's_' + c[0]); }

// ---------------- yeni yemekler ----------------
Object.assign(DISHES, {
  menemen: { n: 'Menemen', food: 60, sell: 180, need: { domates: 1, biber: 1, egg: 1 }, c: ['#e8502a', '#f4d03f'] },
  cacik: { n: 'Cacık', food: 35, sell: 150, need: { salatalik: 1, milk: 1 }, bowl: 1, c: ['#f2f6e8', '#6ab040'] },
  imambayildi: { n: 'İmam Bayıldı', food: 70, sell: 240, need: { patlican: 1, domates: 1, kurusogan: 1 }, c: ['#5a2a6a', '#e8502a'] },
  dolma: { n: 'Biber Dolması', food: 75, sell: 260, need: { kbiber: 2, celtik: 1 }, c: ['#e0302a', '#f0e8c0'] },
  sarma: { n: 'Lahana Sarması', food: 70, sell: 300, need: { lahana: 1, celtik: 1 }, c: ['#8ac860', '#f0e8c0'] },
  mucver: { n: 'Kabak Mücveri', food: 55, sell: 190, need: { kabak: 1, egg: 1, dereotu: 1 }, c: ['#c8a040', '#5aa840'] },
  ispanakli: { n: 'Ispanaklı Börek', food: 70, sell: 220, need: { ispanak: 2, egg: 1 }, c: ['#e8b860', '#3f8a3a'] },
  mkofte: { n: 'Mercimek Köftesi', food: 65, sell: 210, need: { mercimek: 2, maydanoz: 1 }, c: ['#e08a40', '#4a9a3a'] },
  pilav: { n: 'Pirinç Pilavı', food: 50, sell: 140, need: { celtik: 2 }, bowl: 1, c: ['#f6f0e2', '#e8dcc0'] },
  bulgur: { n: 'Bulgur Pilavı', food: 50, sell: 120, need: { bugday: 2, domates: 1 }, bowl: 1, c: ['#d8a050', '#e8502a'] },
  ekmek: { n: 'Köy Ekmeği', food: 45, sell: 110, need: { bugday: 3 }, c: ['#c8904a', '#e8b870'] },
  elmaturta: { n: 'Elmalı Turta', food: 80, sell: 380, need: { elma: 2, bugday: 1, egg: 1 }, c: ['#d0302a', '#e8b860'] },
  ayvatatli: { n: 'Ayva Tatlısı', food: 75, sell: 360, need: { ayva: 2, milk: 1 }, c: ['#c0402a', '#f6f0e2'] },
  portakalsuyu: { n: 'Taze Portakal Suyu', food: 40, sell: 300, need: { portakal: 2 }, cup: 1, c: ['#f0a020', '#f8c860'] },
  salata: { n: 'Çoban Salatası', food: 45, sell: 200, need: { domates: 1, salatalik: 1, biber: 1 }, bowl: 1, c: ['#e8302a', '#5aa840'] },
  enginarz: { n: 'Zeytinyağlı Enginar', food: 60, sell: 340, need: { enginar: 1, kereviz: 1 }, c: ['#8aa860', '#f0e8b0'] },
  fasulyez: { n: 'Zeytinyağlı Fasulye', food: 55, sell: 200, need: { fasulye: 2, domates: 1 }, c: ['#5aa840', '#e8502a'] },
  rizecayi: { n: 'Rize Çayı', food: 30, sell: 160, need: { cay: 2 }, cup: 1, c: ['#a83a1a', '#c85a2a'] },
  narsalata: { n: 'Nar Ekşili Salata', food: 50, sell: 260, need: { nar: 1, marul: 1 }, bowl: 1, c: ['#c0202a', '#9ad860'] },
  kabaktatli: { n: 'Kış Kabağı Tatlısı', food: 85, sell: 420, need: { kiskabagi: 1, milk: 1 }, c: ['#e0802a', '#f6f0e2'] },
  pirasayemek: { n: 'Zeytinyağlı Pırasa', food: 55, sell: 230, need: { pirasa: 1, yabanhavucu: 1 }, c: ['#c8e0a0', '#f0e0b0'] },
  limonlu: { n: 'Limonlu Kurabiye', food: 50, sell: 260, need: { limon: 1, bugday: 1, egg: 1 }, c: ['#f8e040', '#e8b860'] },
  gulreceli: { n: 'Gül Reçeli', food: 40, sell: 420, need: { gul_c: 3 }, jar: 1, c: ['#c0203a', '#a01830'] },
  lavantalimonata: { n: 'Lavantalı Limonata', food: 45, sell: 380, need: { lavanta: 1, limon: 1 }, cup: 1, c: ['#c8a0e8', '#f8e860'] },
});

// ---------------- çizim: her ekin için farklı büyüme evreleri ----------------
function cropRng(id) { let h = 2166136261; for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return mulberry(h >>> 0); }
function drawStage(g, id, st) {
  const M = CROP_META[id], R = cropRng(id), F = M.c1, L = M.c2, Ld = shade(L, -28), Ll = shade(L, 28), Fd = shade(F, -30), Fl = shade(F, 40), GY = 21;
  const v = Math.floor(R() * 3), lean = (R() - .5) * 2, hMul = .85 + R() * .35, nLeaf = 3 + Math.floor(R() * 3);
  const leaf = (x, y, ang, len, w, c) => { g.save(); g.translate(x, y); g.rotate(ang); sE(g, 0, -len / 2, w, len / 2, shade(c, -18)); sE(g, -w * .15, -len / 2 - .2, w * .72, len / 2 - .4, c); sE(g, -w * .35, -len * .62, w * .28, len * .22, shade(c, 32)); sL(g, 0, -.2, 0, -len + .8, .35, shade(c, -38)); g.restore(); };
  const stem = (x0, y0, x1, y1, w = 1, c = Ld) => sL(g, x0, y0, x1, y1, w, c);
  const fruit = (x, y, rx, ry, c) => { sE(g, x, y, rx, ry, shade(c, -26)); sE(g, x - rx * .12, y - ry * .14, rx * .82, ry * .8, c); sE(g, x - rx * .38, y - ry * .42, rx * .3, ry * .26, shade(c, 55)); };
  if (st === 0) { sE(g, 8, GY + .3, 5, 2, '#5a3a1e'); sE(g, 8, GY - .3, 4.2, 1.5, '#7e5a34'); sE(g, 7, GY - .8, 2, .6, '#9a7246'); for (let i = 0; i < 2 + v; i++) { sE(g, 6 + i * 2, GY - .6, .55, .45, shade(F, -45)); sR(g, 5.8 + i * 2, GY - .9, .3, .3, '#e8d8b0'); } return; }
  const a = M.arch;
  if (st === 1) {
    sE(g, 8, GY + .5, 4, 1.4, '#6a4a2a');
    if (a === 'bulb' || a === 'grain' || a === 'stalk' || a === 'spike') { for (let i = 0; i < 2 + v; i++) stem(7 + i, GY, 6 + i * 1.5 + lean, GY - 5 - i, 1, Ll); }
    else if (a === 'tree') { stem(8, GY, 8 + lean, GY - 7, 1.2, '#7a4a24'); leaf(8 + lean, GY - 6, -.8, 3, 1.4, L); leaf(8 + lean, GY - 6, .8, 3, 1.4, Ll); }
    else if (a === 'melon' || a === 'melonlong') { leaf(8, GY, -1.1, 4, 2, L); leaf(8, GY, 1.1, 4, 2, Ll); }
    else if (a === 'herb') { for (let i = -1; i <= 1; i++) leaf(8, GY, i * .7, 3 + v, 1.2, i ? L : Ll); }
    else { leaf(8, GY, -.7 + lean * .2, 4 + v, 1.6, L); leaf(8, GY, .7 + lean * .2, 4 + v, 1.6, Ll); }
    return;
  }
  const big = st >= 3, ready = st === 4, sc = (st === 2 ? .72 : st === 3 ? .9 : 1) * hMul;
  sE(g, 8, GY + .6, 5, 1.6, '#00000022');
  switch (a) {
    case 'leafy': case 'sprout': {
      const r = 5 * sc + 1; for (let i = 0; i < nLeaf + 2; i++) { const an = -1.4 + i / (nLeaf + 1) * 2.8; leaf(8, GY, an, r + 3, 2.2, i % 2 ? L : Ld); }
      if (big) { sE(g, 8, GY - r * .6, r * .8, r * .55, ready ? F : shade(F, -10)); sE(g, 7, GY - r * .8, r * .4, r * .25, shade(F, 25)); if (a === 'sprout' && ready) for (let i = 0; i < 4; i++) sE(g, 5 + i * 2, GY - 8 - (i % 2) * 3, 1.4, 1.4, F); }
      if (id === 'pazi' && big) for (let i = 0; i < 3; i++) stem(8, GY, 5 + i * 3, GY - 9, 1, L);
      break;
    }
    case 'head': {
      for (let i = 0; i < nLeaf + 1; i++) leaf(8, GY, -1.3 + i / nLeaf * 2.6, 7 * sc + 2, 2.4, i % 2 ? L : Ld);
      if (big) { const r = ready ? 4 : 2.6; sE(g, 8, GY - 6 * sc, r, r * .8, F); for (let i = 0; i < 5; i++) sE(g, 6 + (i % 3) * 2, GY - 7 * sc + Math.floor(i / 3) * 2, 1.2, 1.2, Fl); }
      break;
    }
    case 'root': {
      for (let i = 0; i < nLeaf; i++) leaf(8, GY - 1, -.9 + i / (nLeaf - 1) * 1.8 + lean * .1, (6 + v) * sc + 2, 1.6, i % 2 ? L : Ll);
      if (big) { sE(g, 8, GY - .5, ready ? 3.4 : 2.2, ready ? 2.2 : 1.4, F); sR(g, 7, GY - 1.5, 1, 1, Fl); }
      break;
    }
    case 'bulb': {
      for (let i = 0; i < 3 + v; i++) stem(8, GY - 1, 5 + i * 2 + lean, GY - (9 + (i % 2) * 3) * sc - 2, 1.2, i % 2 ? L : Ll);
      if (big) { sE(g, 8, GY - 1, ready ? 3.2 : 2, ready ? 2.6 : 1.6, F); sR(g, 7, GY - 2.5, 1, 1, Fl); }
      break;
    }
    case 'herb': {
      const n = 4 + v + (st > 2 ? 2 : 0); for (let i = 0; i < n; i++) { const x = 4 + i * 8 / n + R(); stem(8, GY, x, GY - (4 + R() * 5) * sc - 2, .8, Ld); leaf(x, GY - (4 + R() * 5) * sc - 1, (R() - .5) * 1.2, 3, 1.3, i % 2 ? L : Ll); }
      if (ready) for (let i = 0; i < 3; i++) sR(g, 5 + i * 3, GY - 9 * sc, 1, 1, Fl);
      break;
    }
    case 'flower': case 'spike': {
      const n = st === 2 ? 1 : 1 + v % 2 + (a === 'spike' ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const x = 8 + (i - (n - 1) / 2) * 4 + lean, top = GY - (10 + i * 2) * sc - 2;
        stem(8 + (i - (n - 1) / 2) * 2, GY, x, top, 1, L); leaf(x - .5, GY - 3, -.9, 4, 1.4, Ll); leaf(x + .5, GY - 5, .9, 4, 1.4, L);
        if (st === 3) sE(g, x, top, 1.4, 2, shade(F, -20));
        if (ready) { if (a === 'spike') for (let k = 0; k < 5; k++) sE(g, x, top + k * 1.5, 1.5 - k * .1, 1, k % 2 ? F : Fl); else { for (let k = 0; k < 5; k++) { const an = k / 5 * Math.PI * 2; sE(g, x + Math.cos(an) * 2, top + Math.sin(an) * 2, 1.6, 1.6, k % 2 ? F : Fl); } sE(g, x, top, 1.2, 1.2, F === '#ffffff' || F === '#f8e050' ? '#f4c030' : '#f8e070'); } }
      }
      break;
    }
    case 'grain': case 'stalk': case 'cob': case 'sun': {
      const n = a === 'sun' ? 1 : a === 'cob' ? 2 : 3 + v;
      for (let i = 0; i < n; i++) {
        const x = 8 + (i - (n - 1) / 2) * 2.5 + lean * .5, top = GY - (a === 'sun' ? 17 : 13) * sc + (i % 2);
        stem(8 + (i - (n - 1) / 2), GY, x, top, a === 'sun' || a === 'stalk' ? 1.4 : 1, a === 'stalk' ? F : L);
        if (a !== 'stalk') { leaf(x, GY - 5, -1, 4, 1.2, Ll); leaf(x, GY - 8, 1, 4, 1.2, L); }
        if (big && a === 'grain') for (let k = 0; k < 4; k++) sE(g, x + (k % 2 ? .8 : -.8), top + k * 1.3, 1, 1.1, ready ? F : Ll);
        if (big && a === 'cob') { sE(g, x + 1.5, top + 5, 1.6, 3, ready ? F : Ll); sL(g, x + 1.5, top + 2, x + 2.5, top, .6, '#f0e0a0'); }
        if (a === 'stalk' && big) { leaf(x, top, -.4, 3, 1.4, L); }
      }
      if (a === 'sun' && big) { const x = 8 + lean * .5, y = GY - 17 * sc; for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2; sE(g, x + Math.cos(an) * 3, y + Math.sin(an) * 3, 1.5, 1.5, ready ? F : Ll); } sE(g, x, y, 2.4, 2.4, ready ? '#6a3a1a' : L); }
      break;
    }
    case 'fruit': case 'long': case 'berry': case 'boll': {
      for (let i = 0; i < nLeaf + 2; i++) { const an = -1.2 + i / (nLeaf + 1) * 2.4; leaf(8, GY, an, (8 + v) * sc + 2, 2.2, i % 2 ? L : Ld); }
      stem(8, GY, 8 + lean, GY - 10 * sc, 1, Ld);
      if (st === 3) for (let i = 0; i < 3; i++) sE(g, 5 + i * 3, GY - 6 * sc - (i % 2) * 2, .9, .9, '#ffffff');
      if (ready) {
        const spots = a === 'berry' ? 6 : 3;
        for (let i = 0; i < spots; i++) { const x = 4 + (i * 5.3 + v * 2) % 9, y = GY - 3 - ((i * 7 + v) % 8);
          if (a === 'long') { sE(g, x, y + 1, 1, 2.6, F); sR(g, x - .5, y - 2, 1, 1, Ld); }
          else if (a === 'berry') { sE(g, x, y, 1.2, 1.2, F); sR(g, x - .5, y - .8, .7, .7, Fl); }
          else if (a === 'boll') { sE(g, x, y, 1.8, 1.6, F); sE(g, x - .5, y - .5, .8, .8, '#e8e8e8'); }
          else fruit(x, y, 1.9, 1.8, F); }
      }
      break;
    }
    case 'vine': case 'vinelong': case 'grape': {
      sR(g, 7.5, GY - 18, 1, 18, '#a07040'); sR(g, 5, GY - 16, 6, 1, '#a07040');
      const h = (st === 2 ? 9 : 16) * hMul;
      for (let k = 0; k < h; k += 2.4) { leaf(8 + (k % 4.8 ? 1 : -1), GY - k, (k % 4.8 ? 1 : -1) * 1.1, 3.4, 1.5, (k / 2.4) % 2 ? L : Ld); }
      if (st === 3) for (let i = 0; i < 3; i++) sE(g, 6 + i * 2, GY - 6 - i * 4, .9, .9, '#ffffff');
      if (ready) {
        if (a === 'grape') for (const [x, y] of [[5, GY - 10], [11, GY - 6]]) for (let k = 0; k < 6; k++) sE(g, x + (k % 2) * 1.6 - .8 * (k > 3), y + Math.floor(k / 2) * 1.5, 1.1, 1.1, k % 3 ? F : Fl);
        else for (let i = 0; i < 4; i++) { const x = i % 2 ? 10.5 : 5.5, y = GY - 4 - i * 3.5; if (a === 'vinelong') sE(g, x, y, 1.2, 2.6, F); else { sE(g, x, y, .9, 2.4, F); sR(g, x - .3, y - 1, .6, 2, Fl); } }
      }
      break;
    }
    case 'melon': case 'melonlong': {
      for (let i = 0; i < 4 + v; i++) { const x = 2 + i * 3, y = GY - 1 - (i % 2); leaf(x, y, (i % 2 ? .3 : -.3), 3 + st, 2, i % 2 ? L : Ld); }
      sL(g, 2, GY, 14, GY - 1, .8, Ld);
      if (st === 3) sE(g, 10, GY - 3, 1.2, 1.2, '#f4d03f');
      if (ready) { if (a === 'melonlong') { sE(g, 8, GY - 1.5, 4.5, 1.8, F); sR(g, 5, GY - 2.5, 5, .6, Fl); } else { fruit(8.5, GY - 3, 4.4, 3.6, F); for (let k = -1; k <= 1; k++) sL(g, 8.5 + k * 2, GY - 6, 8.5 + k * 2.2, GY, .5, Fd); sE(g, 7, GY - 5, 1.4, .8, Fl); } }
      break;
    }
    case 'tree': {
      const th = 9 * sc + 3; sL(g, 8, GY, 8 + lean * .5, GY - th, 1.8, '#6e4220');
      const cr = (st === 2 ? 3.5 : 5.5) * hMul; sE(g, 8 + lean * .5, GY - th - cr * .6, cr, cr * .85, L); sE(g, 7 + lean * .5, GY - th - cr, cr * .6, cr * .5, Ll);
      if (st === 3) for (let i = 0; i < 4; i++) sE(g, 5 + i * 2.2, GY - th - 2 - (i % 2) * 3, .8, .8, '#ffffff');
      if (ready) for (let i = 0; i < 5; i++) { const x = 4.5 + (i * 3.1 + v) % 8, y = GY - th - 1 - ((i * 5) % 7); fruit(x, y, 1.6, 1.6, F); }
      break;
    }
  }
}
function cropIcon(id) {
  const M = CROP_META[id], F = M.c1, L = M.c2, Fl = shade(F, 40), Fd = shade(F, -30), a = M.arch;
  return mk(16, 16, g => {
    if (a === 'root') { sP(g, [5, 6, 11, 6, 8.5, 15], F); sR(g, 6, 7, 2, 4, Fl); for (let i = 0; i < 3; i++) sL(g, 8, 6, 5 + i * 3, 1, 1.2, L); }
    else if (a === 'leafy' || a === 'sprout') { sE(g, 8, 9, 6, 5.5, L); sE(g, 8, 9.5, 4.5, 4, F); sE(g, 6.5, 8, 1.6, 1.2, Fl); sL(g, 8, 14, 8, 6, .6, shade(F, -20)); }
    else if (a === 'head') { sE(g, 8, 11, 6.5, 3.5, L); for (let i = 0; i < 6; i++) sE(g, 5 + (i % 3) * 3, 6 + Math.floor(i / 3) * 3, 2.2, 2.2, i % 2 ? F : Fl); }
    else if (a === 'bulb') { sE(g, 8, 11, 4.5, 4, F); sE(g, 7, 10, 1.4, 1.6, Fl); sL(g, 8, 7, 6, 1, 1, L); sL(g, 8, 7, 10, 1, 1, L); sL(g, 8, 15, 8, 14, 1, Fd); }
    else if (a === 'herb') { sL(g, 8, 15, 8, 4, .8, shade(L, -30)); for (let i = 0; i < 5; i++) { sE(g, 8 + (i % 2 ? 2.5 : -2.5), 4 + i * 2.2, 2, 1.3, i % 2 ? F : L); } }
    else if (a === 'flower' || a === 'spike') { sL(g, 8, 15, 8, 7, 1, L); sE(g, 6, 11, 2, 1, L); if (a === 'spike') for (let k = 0; k < 5; k++) sE(g, 8, 2 + k * 1.6, 2 - k * .2, 1.2, k % 2 ? F : Fl); else { for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2; sE(g, 8 + Math.cos(an) * 3, 5 + Math.sin(an) * 3, 2.2, 2.2, k % 2 ? F : Fl); } sE(g, 8, 5, 1.6, 1.6, '#f4c030'); } }
    else if (a === 'grain') { for (let i = 0; i < 3; i++) { sL(g, 6 + i * 2, 15, 5 + i * 3, 3, .8, shade(F, -30)); for (let k = 0; k < 4; k++) sE(g, 5 + i * 3 + (k % 2 ? .8 : -.8), 3 + k * 1.6, 1, 1.2, F); } sR(g, 5, 11, 6, 1.5, '#c0392b'); }
    else if (a === 'stalk') { for (let i = 0; i < 3; i++) { sR(g, 5 + i * 2.5, 3 + i, 2, 12 - i, i % 2 ? F : Fl); } sE(g, 8, 3, 3, 1.5, L); }
    else if (a === 'cob') { sE(g, 8, 8, 3, 6, F); for (let k = 0; k < 4; k++) sR(g, 6.5, 4 + k * 2.5, 3, .6, Fd); sP(g, [5, 14, 8, 6, 4, 4], L); sP(g, [11, 14, 8, 6, 12, 4], L); }
    else if (a === 'sun') { for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2; sE(g, 8 + Math.cos(an) * 4.5, 8 + Math.sin(an) * 4.5, 2, 2, F); } sE(g, 8, 8, 3.5, 3.5, '#6a3a1a'); sR(g, 7, 7, 1, 1, '#8a5a2a'); }
    else if (a === 'boll') { sE(g, 8, 9, 5, 4.5, F); sE(g, 5.5, 8, 2.6, 2.6, '#f2f2f2'); sE(g, 10.5, 8, 2.6, 2.6, '#f2f2f2'); sP(g, [4, 13, 8, 10, 12, 13, 8, 15], '#8a6a3a'); }
    else if (a === 'long' || a === 'vinelong' || a === 'melonlong') { g.save(); g.translate(8, 8.5); g.rotate(.6); sE(g, 0, 0, 2.6, 6, F); sE(g, -1, -2, .8, 3, Fl); g.restore(); sR(g, 10, 2, 2, 2, L); }
    else if (a === 'berry' || a === 'grape') { const n = a === 'grape' ? 9 : 5; for (let k = 0; k < n; k++) { const x = a === 'grape' ? 5.5 + (k % 3) * 2.5 + (Math.floor(k / 3) % 2) * 1.2 : 4 + k * 2, y = a === 'grape' ? 5 + Math.floor(k / 3) * 2.6 : 9 + (k % 2) * 2; sE(g, x, y, 1.6, 1.6, F); sR(g, x - .7, y - .8, .7, .7, Fl); } sL(g, 8, 4, 9, 1, 1, '#6a4a2a'); sE(g, 11, 2.5, 2, 1, L); }
    else if (a === 'vine') { g.save(); g.translate(8, 8); g.rotate(.7); sE(g, 0, 0, 2.6, 6.5, F); for (let k = -1; k <= 1; k++) sE(g, 0, k * 3, 1.2, 1.2, Fl); g.restore(); }
    else if (a === 'melon') { sE(g, 8, 9.5, 6.5, 5.5, F); for (let k = -1; k <= 1; k++) sL(g, 8 + k * 3, 4.5, 8 + k * 3.4, 14.5, .7, Fd); sE(g, 5.5, 7, 1.6, 1, Fl); sR(g, 7.5, 3, 1.4, 2, '#6a4a2a'); }
    else { sE(g, 8, 9.5, 5, 5, F); sE(g, 6, 7.5, 1.5, 1.2, Fl); sR(g, 7.5, 3, 1.2, 2.5, '#6a4a2a'); sE(g, 10, 4, 2.2, 1.2, L); }
  });
}
function seedIcon(id) { const M = CROP_META[id]; return mk(16, 16, g => { sR(g, 3, 2, 10, 13, '#e8dcb8'); sR(g, 3, 2, 10, 2, '#c8a070'); sE(g, 8, 9, 3.6, 3.6, M.c1); sE(g, 7, 8, 1.2, 1, shade(M.c1, 40)); sE(g, 8, 13.5, 3, .8, M.c2); for (let i = 0; i < 3; i++) sR(g, 5 + i * 3, 4.5, 1, 1, '#8a6a3a'); }); }
// büyüme çizimleri ilk kez görüldüğünde üretilir (159 ekin × 5 evre açılışı yavaşlatmasın)
function lazyCrop(id, meta) {
  Object.defineProperty(SPR.crop, id, { configurable: true, enumerable: true, get() {
    const tmp = meta && !CROP_META[id]; if (tmp) CROP_META[id] = meta;
    const v = [0, 1, 2, 3, 4].map(st => mk(32, 48, g => { g.scale(2, 2); drawStage(g, id, st); }, st ? '#1f3d17' : null));
    if (tmp) delete CROP_META[id];
    Object.defineProperty(SPR.crop, id, { value: v, writable: true, configurable: true, enumerable: true }); return v;
  } });
}
// ilk ekinler de kendine özgü büyüme evreleriyle (simgeleri aynı kalır)
const OLD_CROP_LOOK = { carrot: { arch: 'root', c1: '#f0782a', c2: '#4caf50' }, potato: { arch: 'root', c1: '#c8a060', c2: '#5a9a3a' }, straw: { arch: 'berry', c1: '#e8302e', c2: '#3f9a3a' },
  corn: { arch: 'cob', c1: '#f4d03f', c2: '#5aae3e' }, domates: { arch: 'fruit', c1: '#e8402e', c2: '#3d9440' }, karpuz: { arch: 'melon', c1: '#3f9b4a', c2: '#4a9a3a' },
  pumpkin: { arch: 'melon', c1: '#f08a24', c2: '#4a9a3a' }, patlican: { arch: 'long', c1: '#6a3a8a', c2: '#4a8a3a' }, lahana: { arch: 'head', c1: '#9ad070', c2: '#5a9a3a' } };
function buildCrops() {
  for (const [id, M] of Object.entries(OLD_CROP_LOOK)) { if (CROP_META[id] || !SPR.crop[id]) continue; lazyCrop(id, M); }
  for (const id of Object.keys(CROP_META)) {
    lazyCrop(id);
    ICON[id] = cropIcon(id); ICON['s_' + id] = seedIcon(id);
  }
}
