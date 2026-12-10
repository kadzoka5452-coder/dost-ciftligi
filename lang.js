'use strict';
/* =========================================================
   Dil sistemi (Türkçe / English)
   - Eşya, köylü ve bölge adları veri düzeyinde çevrilir.
   - Ekrana gelen yazılar sözlük + kalıplarla çevrilir (L10N_UI,
     L10N_RX); bildirimler ve tuvaldeki yazılar da dahil.
   - Çevrilmemiş Türkçe yazılar window.__miss içinde toplanır.
   ========================================================= */
if (SETTINGS.lang === undefined) SETTINGS.lang = (navigator.language || 'tr').toLowerCase().startsWith('tr') ? 'tr' : 'en';
const EN = () => SETTINGS.lang === 'en';
const L10N_UI = {}, L10N_RX = [], L10N_LINES = {};
window.__miss = new Set();
const TR_RE = /[çğıöşüÇĞİÖŞÜ]|\b(ve|bir|bu|için|ile|gün|kat|yok|var|sen|ben)\b/;
const TL_PRE = /^([^\p{L}\p{N}"“'(+\-%]+)([\s\S]+)$/u;
function tlc(t) {
  if (L10N_UI[t] !== undefined) return L10N_UI[t];
  if (L10N_LINES[t] !== undefined) return L10N_LINES[t];
  const m = TL_PRE.exec(t); if (m) { const r = tlc(m[2].trim()); if (r != null) return m[1] + r; }
  if (t.includes(' · ')) { let ch = false; const P = t.split(' · ').map(p => { const r = tlc(p.trim()); if (r != null) { ch = true; return r; } return p; }); if (ch) return P.join(' · '); }
  let out = t, hit = false;
  for (const [re, rep] of L10N_RX) { re.lastIndex = 0; if (re.test(out)) { re.lastIndex = 0; out = out.replace(re, rep); hit = true; } }
  return hit ? out : null;
}
const TL_CACHE = new Map();
function tl(s) {
  if (!EN() || s == null) return s; s = String(s); const t = s.trim(); if (!t) return s;
  let r = TL_CACHE.get(t); if (r === undefined) { r = tlc(t); if (TL_CACHE.size > 4000) TL_CACHE.clear(); TL_CACHE.set(t, r); }
  if (r != null) { if (TR_RE.test(r) && t.length < 400) window.__miss.add(t); return s.replace(t, r); }
  if (TR_RE.test(t) && t.length < 400) window.__miss.add(t);
  return s;
}
// ---------------- veri: eşya adları ----------------
const EN_ITEM = {
  hoe: 'Hoe', can: 'Watering Can', scythe: 'Scythe', pick: 'Pickaxe', axe: 'Axe', rod: 'Fishing Rod', carrot: 'Carrot', potato: 'Potato', straw: 'Strawberry', corn: 'Corn', pumpkin: 'Pumpkin', domates: 'Tomato', karpuz: 'Watermelon', patlican: 'Eggplant', lahana: 'Cabbage', kardelen: 'Snowdrop', kok: 'Winter Root', hay: 'Hay', wood: 'Wood', stone: 'Stone', copper: 'Copper Ore', iron: 'Iron Ore', gem: 'Amethyst', egg: 'Egg', milk: 'Milk',
  f_hamsi: 'Anchovy', f_sazan: 'Carp', f_levrek: 'Sea Bass', f_alabalik: 'Trout', f_balon: 'Pufferfish', f_ahtapot: 'Octopus', duckegg: 'Duck Egg', rfur: 'Rabbit Fur', gmilk: 'Goat Milk', wool: 'Wool', mushroom: 'Mushroom', berry: 'Blackberry', hazel: 'Hazelnut', herb: 'Thyme', morel: 'Morel', cay: 'Tea Leaves', corba: 'Lentil Soup', borek: 'Börek', kofte: 'Meatballs',
  chicken: 'Chicken', duck: 'Duck', rabbit: 'Rabbit', cow: 'Cow', goat: 'Goat', sheep: 'Sheep', cat: 'Cat', dog: 'Dog', c_fence: 'Fence', c_chest: 'Chest', c_torch: 'Torch', c_scarecrow: 'Scarecrow', c_sprinkler: 'Sprinkler', c_sprinkler2: 'Quality Sprinkler', fert: 'Fertilizer',
  c_bench: 'Wooden Bench', c_campfire: 'Campfire', c_sfence: 'Stone Fence', c_lamppost: 'Garden Lamp', c_birdbath: 'Bird Bath', c_planter: 'Flower Planter', c_gnome: 'Garden Gnome', c_picnic: 'Picnic Table', c_haybale: 'Hay Bale', c_signpost: 'Signpost', c_stonepath: 'Stone Path', c_woodpath: 'Wooden Path',
  f_chair: 'Wooden Chair', f_stool: 'Stool', f_armchair: 'Armchair', f_sofa: 'Sofa', f_table: 'Table', f_rtable: 'Round Table', f_lamp: 'Floor Lamp', f_plant: 'Potted Flower', f_bigplant: 'Large Plant', f_bookshelf: 'Bookshelf', f_dresser: 'Dresser', f_wardrobe: 'Wardrobe', f_radio: 'Radio', f_painting: 'Landscape Painting', f_painting2: 'Flower Painting', f_clock: 'Wall Clock', f_rug: 'Red Rug', f_rug2: 'Blue Rug', f_rug3: 'Green Rug',
  f_xfridge: 'Fridge', f_xkcounter: 'Kitchen Counter', f_xsink: 'Sink', f_xtub: 'Bathtub', f_xtoilet: 'Toilet', f_xdresser: 'Vanity', f_xnightstand: 'Nightstand', f_xflamp: 'Table Lamp', f_xpiano: 'Piano', f_xwasher: 'Washing Machine', f_xfireplace: 'Fireplace', f_xbookshelf: 'Large Bookshelf', f_xsofa: 'Purple Sofa', f_xplant: 'Large Pot', f_xfirewood: 'Firewood Pile', f_xbasket: 'Fruit Basket', f_xcoatrack: 'Coat Rack', f_xboots: 'Boots', f_xcatbed: 'Cat Bed', f_xbooks: 'Book Stack', f_xpot: 'Cooking Pot', f_xglobe: 'Globe', f_xtoybox: 'Toy Chest', f_xeasel: 'Easel', f_xcandles: 'Candelabra', f_xvase: 'Vase', f_xtrunk: 'Old Trunk', f_xcabinet: 'Cabinet',
  omlet: 'Omelette', patates_k: 'French Fries', mantar_c: 'Mushroom Soup', kekik_cay: 'Thyme Tea', hamsi_t: 'Fried Anchovies', sebze: 'Roasted Vegetables', recel: 'Strawberry Jam', kurabiye: 'Hazelnut Cookies', sutlac: 'Rice Pudding', turta: 'Blackberry Pie', levrek_i: 'Grilled Sea Bass', misir_e: 'Cornbread', sote: 'Morel Sauté', tatli: 'Pumpkin Dessert', menemen: 'Menemen', cacik: 'Cacık', imambayildi: 'İmam Bayıldı', dolma: 'Stuffed Peppers', sarma: 'Cabbage Rolls', mucver: 'Zucchini Fritters', ispanakli: 'Spinach Börek', mkofte: 'Lentil Patties', pilav: 'Rice Pilaf', bulgur: 'Bulgur Pilaf', ekmek: 'Village Bread', elmaturta: 'Apple Pie', ayvatatli: 'Quince Dessert', portakalsuyu: 'Fresh Orange Juice', salata: 'Shepherd\'s Salad', enginarz: 'Artichokes in Olive Oil', fasulyez: 'Green Beans in Olive Oil', rizecayi: 'Rize Tea', narsalata: 'Pomegranate Salad', kabaktatli: 'Winter Squash Dessert', pirasayemek: 'Leeks in Olive Oil', limonlu: 'Lemon Cookies', gulreceli: 'Rose Jam', lavantalimonata: 'Lavender Lemonade',
  sword: 'Sword', jel: 'Slime Jelly', kanat: 'Bat Wing', kabuk: 'Crab Shell', gold: 'Gold Ore', elmas: 'Diamond', coal: 'Coal', silver: 'Silver', ruby: 'Ruby', emerald: 'Emerald', obsidian: 'Obsidian', f_istavrit: 'Horse Mackerel', f_cipura: 'Sea Bream', f_lufer: 'Bluefish', f_turna: 'Pike', f_yayin: 'Catfish', f_somon: 'Salmon', f_kalkan: 'Turbot', f_mersin: 'Sturgeon',
  w_dg1: 'Rusty Dagger', w_dg2: 'Steel Dagger', w_dg3: 'Shadow Dagger', w_sw2: 'Steel Sword', w_sw3: 'Ruby Sword', w_sw4: 'Obsidian Sword', w_bow1: 'Hunter\'s Bow', w_bow2: 'Longbow', w_bow3: 'Emerald Bow', a_h1: 'Leather Cap', a_h2: 'Iron Helmet', a_h3: 'Ruby Helmet', a_c1: 'Leather Vest', a_c2: 'Iron Breastplate', a_c3: 'Emerald Armor', a_b1: 'Leather Boots', a_b2: 'Iron Boots', a_b3: 'Wind Boots',
  r_cop: 'Copper Ring', r_luck: 'Lucky Ring', r_spd: 'Speed Ring', r_regen: 'Regeneration Ring', r_pow: 'Power Ring', r_glow: 'Glow Ring', r_wind: 'Blade Wind', r_sun: 'Sunpownd', ok: 'Arrow', kemik: 'Bone', kor: 'Ember', bcay: 'Glass of Tea', kahve: 'Turkish Coffee', bira: 'Beer', ayran: 'Ayran', salep: 'Salep', limonata: 'Lemonade', tost: 'Cheese Toastie', lahmacun: 'Lahmacun', iksir: 'Health Potion',
  marul: 'Lettuce', ispanak: 'Spinach', turp: 'Radish', bezelye: 'Peas', bakla: 'Broad Beans', enginar: 'Artichoke', kuskonmaz: 'Asparagus', yesilsogan: 'Spring Onion', sarimsak: 'Garlic', roka: 'Arugula', maydanoz: 'Parsley', dereotu: 'Dill', nane: 'Mint', lale: 'Tulip', papatya: 'Daisy', karnabahar: 'Cauliflower', brokoli: 'Broccoli', pancar: 'Beet', ravent: 'Rhubarb', semizotu: 'Purslane', kereviz: 'Celery', kuzukulagi: 'Sorrel', menekse: 'Violet', alabas: 'Kohlrabi', tere: 'Cress', frenk: 'Redcurrant', nohut: 'Green Chickpeas', biber: 'Green Pepper', kbiber: 'Red Pepper', salatalik: 'Cucumber', kabak: 'Zucchini', kavun: 'Melon', fasulye: 'Green Beans', bamya: 'Okra', aycicegi: 'Sunflower', bugday: 'Wheat', yabanmersini: 'Blueberry', ahududu: 'Raspberry', uzum: 'Grapes', ceri: 'Cherry Tomato', feslegen: 'Basil', lavanta: 'Lavender', gul_c: 'Rose', acibiber: 'Hot Pepper', pamuk: 'Cotton', susam: 'Sesame', yerfistigi: 'Peanut', saridomates: 'Yellow Tomato', ebegumeci: 'Mallow', kapari: 'Caper', cinmisir: 'Popcorn Corn', celtik: 'Rice Paddy', barbunya: 'Borlotti Beans', tatlipatates: 'Sweet Potato', morlahana: 'Red Cabbage', bruksel: 'Brussels Sprouts', kurusogan: 'Onion', kirmizisogan: 'Red Onion', karaturp: 'Black Radish', kestanekabagi: 'Kabocha Squash', nar: 'Pomegranate', ayva: 'Quince', elma: 'Apple', armut: 'Pear', incir: 'Fig', kizilcik: 'Cornelian Cherry', safran: 'Saffron', kasimpati: 'Chrysanthemum', yerelmasi: 'Jerusalem Artichoke', pazi: 'Chard', cinlahanasi: 'Napa Cabbage', kokkereviz: 'Celeriac', zencefil: 'Ginger', mercimek: 'Lentils', kurufasulye: 'Dry Beans', aronya: 'Aronia', yulaf: 'Oats', arpa: 'Barley', salgam: 'Turnip', karalahana: 'Collard Greens', pirasa: 'Leek', kisturpu: 'Winter Radish', kisispanagi: 'Winter Spinach', kishavucu: 'Winter Carrot', morbrokoli: 'Purple Broccoli', kamelya: 'Camellia', nergis: 'Daffodil', kisgulu: 'Hellebore', sumbul: 'Hyacinth', kivircik: 'Curly Lettuce', hardal: 'Mustard Greens', kiskabagi: 'Winter Squash', ginseng: 'Ginseng', mandalina: 'Tangerine', portakal: 'Orange', limon: 'Lemon', greyfurt: 'Grapefruit', kisbezelyesi: 'Winter Peas', kissarimsagi: 'Winter Garlic', arpacik: 'Shallot', yabanhavucu: 'Parsnip', romanesko: 'Romanesco', adacayi: 'Sage', biberiye: 'Rosemary', kismarulu: 'Winter Lettuce', karcilegi: 'Snow Strawberry', buzcicegi: 'Ice Flower', kisbugdayi: 'Winter Wheat', cavdar: 'Rye', kiraz: 'Cherry', erik: 'Plum', gelincik: 'Poppy', hercai: 'Pansy', kekik: 'Thyme', hindiba: 'Chicory', beyazkuskonmaz: 'White Asparagus', iskorcina: 'Salsify', gobekmarul: 'Iceberg Lettuce', yonca: 'Clover', kayisi: 'Apricot', seftali: 'Peach', bogurtlen: 'Blackberry', dut: 'Mulberry', sakizkabagi: 'Summer Squash', kantaron: 'St John\'s Wort', karanfil: 'Carnation', melisa: 'Lemon Balm', kinoa: 'Quinoa', tarhun: 'Tarragon', zeytin: 'Olive', ceviz: 'Walnut', findik: 'Hazelnut', kestane: 'Chestnut', hurma: 'Persimmon', sumak: 'Sumac', cerezkabak: 'Pumpkin Seeds Squash', zerdecal: 'Turmeric', istiridye: 'Oyster Mushroom', yesilmercimek: 'Green Lentils', kumkat: 'Kumquat', misketlimon: 'Lime', cuhacicegi: 'Primrose', siklamen: 'Cyclamen', morhavuc: 'Purple Carrot', sekerpancari: 'Sugar Beet', kisnanesi: 'Winter Mint', kirmizipazi: 'Red Chard', bergamot: 'Bergamot', kissogani: 'Winter Onion',
  peynir: 'Cheese', keci_peynir: 'Goat Cheese', mayonez: 'Mayonnaise', ordek_mayonez: 'Duck Mayonnaise', kumas: 'Cloth', bal: 'Honey', copper_kulce: 'Copper Bar', iron_kulce: 'Iron Bar', gold_kulce: 'Gold Bar', c_jar: 'Preserves Jar', c_keg: 'Keg', c_cheese: 'Cheese Press', c_mayo: 'Mayonnaise Machine', c_loom: 'Loom', c_furnace: 'Furnace', c_hive: 'Bee House', pinar: 'Spring Water',
  f_kefal: 'Mullet', f_palamut: 'Bonito', f_uskumru: 'Mackerel', f_sardalya: 'Sardine', f_mezgit: 'Whiting', f_karagoz: 'Two-banded Bream', f_sudak: 'Zander', f_kizilkanat: 'Rudd', f_inci: 'Pearl Mullet', f_yilan: 'Eel', f_kerevit: 'Crayfish', f_gumus: 'Silverfish', f_siraz: 'Siraz Barbel', f_gece: 'Nightfish', f_kralsazan: 'King Carp', f_altinalabalik: 'Golden Trout', f_golruhu: 'Spirit of the Lake', f_buzlevregi: 'Ice Bass', kral_kiskac: 'King\'s Claw', pasli_anahtar: 'Rusty Key', dede_mektup: 'Grandpa\'s Notes and Amulet', buket: 'Bouquet', yuzuk: 'Engagement Ring',
  h_simit: 'Simit', h_menemen: 'Menemen', h_gozleme: 'Cheese Gözleme', h_pide: 'Minced Meat Pide', h_manti: 'Mantı', h_iskender: 'İskender', h_karniyarik: 'Karnıyarık', h_kumpir: 'Kumpir', h_baklava: 'Pistachio Baklava', h_kunefe: 'Künefe',
};
const EN_NPC = { fatma: ['Aunt Fatma', 'Shopkeeper'], riza: ['Rıza the Fisher', 'Fisherman'], mert: ['Mert the Miner', 'Miner'], zeynep: ['Zeynep the Smith', 'Blacksmith'], ahmet: ['Master Ahmet', 'Carpenter and builder'], ayse: ['Ayşe Yılmaz', 'Teacher'], elif: ['Elif', 'Ahmet and Ayşe\'s daughter'], can: ['Can', 'Ahmet and Ayşe\'s son'], hasan: ['Mayor Hasan', 'Village mayor'], selim: ['Grandpa Selim', 'Forest ranger'], emre: ['Emre the Shepherd', 'Shepherd'], selin: ['Doctor Selin', 'Village doctor'], ece: ['Ece the Painter', 'Painter'], kemal: ['Kemal the Innkeeper', 'Innkeeper'], gul: ['Gül the Cook', 'Inn cook'], kaan: ['Kaan the Guitarist', 'Musician'], deniz: ['Deniz the Vet', 'Veterinarian'], burak: ['Burak', 'Traveler'], kordi: ['Kordi Seps', 'Card dealer'], bahattin: ['Bahattin the Warrior', 'Monster hunter'] };
const EN_MAP = { farm: 'Farm', town: 'Village', lake: 'Lake', forest: 'Forest', deepforest: 'Old Forest', mine: 'Mine', in_house: 'Your House', in_house1: 'Your House', in_house2: 'Your House', in_inn: 'Inn', in_coop: 'Coop', in_barn: 'Barn', in_shop: 'Shop', in_hall: 'Town Hall', in_blue: 'Blue House', in_purple: 'Purple House', in_green: 'Green House', in_cabin: 'Cabin', in_workshop: 'Workshop', in_fcabin: 'Forest Cabin', in_bah: "Bahattin's House", in_kordi: "Kordi's House", in_kaan: "Kaan's House", in_burak: "Burak's House" };
const EN_MON = { slime: 'Shadow Wisp', bat: 'Screamer', crab: 'Weeping Soul', skel: 'Shrouded One', spirit: 'Dark Jinn', kingcrab: 'Seal Warden' };
const EN_SEASON = ['Spring', 'Summer', 'Fall', 'Winter'];
const EN_WEATHER = { sun: 'Sunny', rain: 'Rainy', storm: 'Stormy', snow: 'Snowy', wind: 'Windy', fog: 'Foggy', cloud: 'Cloudy' };
const L10N_ORIG = { it: {}, npc: {}, map: {}, season: null, weather: {} };
function applyDataLang() {
  if (!L10N_ORIG.season) { L10N_ORIG.season = SEASONS.map(s => s.n); for (const [k, v] of Object.entries(IT)) L10N_ORIG.it[k] = [v.n, v.d]; for (const [k, v] of Object.entries(NPCS)) L10N_ORIG.npc[k] = [v.n, v.role]; for (const [k, m] of Object.entries(MAPS)) L10N_ORIG.map[k] = m.name; for (const [k, w] of Object.entries(WEATHER)) L10N_ORIG.weather[k] = w.n; }
  const en = EN();
  for (const [k, v] of Object.entries(IT)) {
    const o = L10N_ORIG.it[k]; if (!o) continue;
    if (!en) { v.n = o[0]; v.d = o[1]; continue; }
    let n = EN_ITEM[k];
    if (!n) { const m = k.match(/^(s_|jar_|keg_)(.+)$/); if (m) { const b = EN_ITEM[m[2]] || (IT[m[2]] && L10N_ORIG.it[m[2]] && EN_ITEM[m[2]]); if (b) n = m[1] === 's_' ? b + ' Seeds' : m[1] === 'keg_' ? b + ' Juice' : (typeof FRUITS !== 'undefined' && FRUITS.includes(m[2]) ? b + ' Jam' : 'Pickled ' + b); } }
    if (n) v.n = n; if (o[1]) v.d = tl(o[1]);
  }
  for (const [k, v] of Object.entries(NPCS)) { const o = L10N_ORIG.npc[k]; if (!o) continue; const e = EN_NPC[k]; v.n = en && e ? e[0] : o[0]; v.role = en && e ? e[1] : o[1]; }
  for (const [k, m] of Object.entries(MAPS)) { const o = L10N_ORIG.map[k]; if (o === undefined) continue; m.name = en && EN_MAP[k] ? EN_MAP[k] : o; }
  if (typeof MONS !== 'undefined') { L10N_ORIG.mon = L10N_ORIG.mon || Object.fromEntries(Object.entries(MONS).map(([k, v]) => [k, v.n])); for (const [k, v] of Object.entries(MONS)) v.n = en && EN_MON[k] ? EN_MON[k] : L10N_ORIG.mon[k]; }
  if (typeof DISHES !== 'undefined') { L10N_ORIG.dish = L10N_ORIG.dish || Object.fromEntries(Object.entries(DISHES).map(([k, v]) => [k, v.n])); for (const [k, v] of Object.entries(DISHES)) v.n = en && IT[k] ? IT[k].n : L10N_ORIG.dish[k]; }
  if (typeof MACHINES !== 'undefined') { L10N_ORIG.mach = L10N_ORIG.mach || Object.fromEntries(Object.entries(MACHINES).map(([k, v]) => [k, [v.n, v.hint]])); for (const [k, v] of Object.entries(MACHINES)) { const o = L10N_ORIG.mach[k]; v.n = en ? tl(o[0]) : o[0]; v.hint = en ? tl(o[1]) : o[1]; } }
  SEASONS.forEach((s, i) => s.n = en ? EN_SEASON[i] : L10N_ORIG.season[i]);
  for (const [k, w] of Object.entries(WEATHER)) w.n = en && EN_WEATHER[k] ? EN_WEATHER[k] : L10N_ORIG.weather[k];
  document.documentElement.lang = en ? 'en' : 'tr';
}
// ---------------- ekrandaki yazılar ----------------
const L10N_SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CANVAS', 'OPTION']);
const TL_DONE = new WeakMap();
function tlNode(n) { if (!EN()) return; const p = n.parentNode; if (!p || L10N_SKIP.has(p.nodeName) || (p.closest && p.closest('[data-notl]'))) return; const v = n.nodeValue; if (!v || !v.trim() || TL_DONE.get(n) === v) return; const r = tl(v); if (r !== v) { n.nodeValue = r; TL_DONE.set(n, r); } }
function tlScan(root) {
  if (!root) return; if (root.nodeType === 3) return tlNode(root); if (root.nodeType !== 1 || L10N_SKIP.has(root.nodeName)) return;
  if (EN()) for (const el of root.querySelectorAll ? [root, ...root.querySelectorAll('[placeholder],[title]')] : []) { if (el.placeholder) el.placeholder = tl(el.placeholder); if (el.title) el.title = tl(el.title); }
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let x; const L = []; while ((x = w.nextNode())) L.push(x); L.forEach(tlNode);
}
let tlQ = new Set(), tlRaf = 0;
addEventListener('load', () => {
  applyDataLang();
  if (EN()) { tlScan(document.body); try { buildHotbar(); } catch (e) { } }
  new MutationObserver(list => { if (!EN()) return; for (const r of list) { if (r.type === 'characterData') tlQ.add(r.target); else for (const n of r.addedNodes) tlQ.add(n); } if (!tlRaf) tlRaf = requestAnimationFrame(() => { tlRaf = 0; const q = tlQ; tlQ = new Set(); for (const n of q) if (n.isConnected) tlScan(n); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  // bildirimler, tuval yazıları
  const _t = toast; toast = m => _t(tl(m));
  if (typeof bubbleDraw === 'function') { const _b = bubbleDraw; bubbleDraw = (g, text, X, Y) => _b(g, tl(text), X, Y); }
  if (typeof showChat === 'function') { const _sc = showChat; showChat = (id, name, text) => _sc(id, id === 'npc' ? tl(name) : name, id === 'npc' ? tl(text) : text); }
});
function setLang(l) { SETTINGS.lang = l; saveSettings(); location.reload(); }
// başlangıç ekranında dil düğmesi + ayarlarda satır
addEventListener('load', () => {
  const t = $('title'); if (t && !$('langBtn')) { const b = document.createElement('div'); b.id = 'langBtn'; b.setAttribute('data-notl', ''); b.innerHTML = `<button class="${EN() ? '' : 'on'}" data-l="tr">TR</button><button class="${EN() ? 'on' : ''}" data-l="en">EN</button>`; b.querySelectorAll('button').forEach(x => x.onclick = () => { if (SETTINGS.lang !== x.dataset.l) setLang(x.dataset.l); }); t.appendChild(b); }
  const _br = backupRow; backupRow = function (row) { _br(row); const d = document.createElement('div'); d.className = 'seg'; d.setAttribute('data-notl', ''); for (const [v, n] of [['tr', 'Türkçe'], ['en', 'English']]) { const b = document.createElement('button'); b.textContent = n; b.className = SETTINGS.lang === v ? 'on' : ''; b.onclick = () => { if (SETTINGS.lang !== v) setLang(v); }; d.appendChild(b); } row('🌐 Dil / Language', d, EN() ? 'The game restarts when you change the language' : 'Dil değişince oyun yeniden başlar'); };
  if (typeof SET_TABS !== 'undefined') SET_TABS[0][2].push('Dil / Language');
});
