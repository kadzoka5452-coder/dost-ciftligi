'use strict';
/* =========================================================
   Yeşiltepe — iki kişilik çevrimiçi çiftlik oyunu
   Ev sahibi (host) dünyanın asıl kopyasını tutar; misafir
   eylemlerini host'a gönderir, host sonucu herkese yayar.
   ========================================================= */

// ---------- Sabitler ----------
const T = 16;
const SAVE_W = 'dc_world_v2', SAVE_I = 'dc_inv_v2', SAVE_P = 'dc_prof_v1';
const PEER_PREFIX = 'dostciftligi-v3-';
const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]]; // aşağı, sol, sağ, yukarı
const START = { map: 'farm', x: 27.5, y: 10.6 };
const WAKE = { map: 'in_house', x: 9.5, y: 3.6 };
const CANMAX = 30, ENERGYMAX = 150, DAY_END = 25 * 60;
const INV_N = 36, HOT_N = 8, STACK = 99;

const CROPS = {
  carrot:  { n: 'Havuç',    days: 4,  col: '#f08a24', s: [0] },
  potato:  { n: 'Patates',  days: 6,  col: '#c9a36b', s: [0] },
  straw:   { n: 'Çilek',    days: 7,  col: '#e0303a', regrow: 3, s: [0] },
  corn:    { n: 'Mısır',    days: 9,  col: '#f4d03f', regrow: 4, s: [1, 2] },
  domates: { n: 'Domates',  days: 8,  col: '#e8402e', regrow: 3, s: [1] },
  karpuz:  { n: 'Karpuz',   days: 11, col: '#3f9b4a', s: [1] },
  pumpkin: { n: 'Balkabağı', days: 12, col: '#e67e22', s: [2] },
  patlican:{ n: 'Patlıcan', days: 7,  col: '#6a3a8a', regrow: 4, s: [2] },
  lahana:  { n: 'Lahana',   days: 9,  col: '#8ac860', s: [2] },
};
const SEASONS = [{ n: 'İlkbahar', e: '🌸' }, { n: 'Yaz', e: '🌻' }, { n: 'Sonbahar', e: '🍂' }, { n: 'Kış', e: '⛄' }];
const SEASON_LEN = 28;
const seasonOf = d => Math.floor((d - 1) / SEASON_LEN) % 4, seasonDay = d => (d - 1) % SEASON_LEN + 1, yearOf = d => Math.floor((d - 1) / (SEASON_LEN * 4)) + 1;
const WEATHER = { sun: { n: 'Güneşli', e: '☀️' }, rain: { n: 'Yağmurlu', e: '🌧️' }, storm: { n: 'Fırtınalı', e: '⛈️' }, snow: { n: 'Karlı', e: '🌨️' }, wind: { n: 'Rüzgârlı', e: '🍃' } };
function rollWeather(day) { const s = seasonOf(day), r = Math.random(); if (seasonDay(day) === 1) return 'sun'; if (s === 0) return r < .55 ? 'sun' : r < .72 ? 'wind' : r < .95 ? 'rain' : 'storm'; if (s === 1) return r < .65 ? 'sun' : r < .83 ? 'rain' : 'storm'; if (s === 2) return r < .45 ? 'sun' : r < .7 ? 'wind' : 'rain'; return r < .5 ? 'sun' : 'snow'; }
const isWet = () => !!W && (W.weather === 'rain' || W.weather === 'storm');
const badWeather = () => !!W && (W.weather === 'rain' || W.weather === 'storm' || W.weather === 'snow');
const TOOLS = ['hoe', 'can', 'scythe', 'pick', 'axe', 'rod'];
const IT = {
  hoe:    { n: 'Çapa', e: '🪏', tool: 1, d: 'Çimi sürer, toprağı ekime hazırlar.' },
  can:    { n: 'Sulama Kovası', e: '💧', tool: 1, price: 200, d: 'Sürülmüş toprağı sular. Sudan doldurulur.' },
  scythe: { n: 'Tırpan', e: '✂️', tool: 1, price: 120, d: 'Uzun otu biçer, saman verir.' },
  pick:   { n: 'Kazma', e: '⛏️', tool: 1, price: 300, d: 'Taş ve maden kırar.' },
  axe:    { n: 'Balta', e: '🪓', tool: 1, d: 'Ağaç ve dal keser.' },
  rod:    { n: 'Olta', e: '🎣', tool: 1, price: 350, d: 'Suya bakarak at, ünlem çıkınca çek.' },
  s_carrot:  { n: 'Havuç Tohumu', e: '🥕', seed: 'carrot', price: 20 },
  s_potato:  { n: 'Patates Tohumu', e: '🥔', seed: 'potato', price: 45 },
  s_straw:   { n: 'Çilek Tohumu', e: '🍓', seed: 'straw', price: 90 },
  s_corn:    { n: 'Mısır Tohumu', e: '🌽', seed: 'corn', price: 120 },
  s_pumpkin: { n: 'Balkabağı Tohumu', e: '🎃', seed: 'pumpkin', price: 160 },
  s_domates: { n: 'Domates Tohumu', e: '🍅', seed: 'domates', price: 60 },
  s_karpuz: { n: 'Karpuz Tohumu', e: '🍉', seed: 'karpuz', price: 110 },
  s_patlican: { n: 'Patlıcan Tohumu', e: '🍆', seed: 'patlican', price: 70 },
  s_lahana: { n: 'Lahana Tohumu', e: '🥬', seed: 'lahana', price: 80 },
  carrot:  { n: 'Havuç', e: '🥕', sell: 38, food: 12 },
  potato:  { n: 'Patates', e: '🥔', sell: 85 },
  straw:   { n: 'Çilek', e: '🍓', sell: 65, food: 15 },
  corn:    { n: 'Mısır', e: '🌽', sell: 80 },
  pumpkin: { n: 'Balkabağı', e: '🎃', sell: 380 },
  domates: { n: 'Domates', e: '🍅', sell: 55, food: 12 },
  karpuz:  { n: 'Karpuz', e: '🍉', sell: 320, food: 30 },
  patlican:{ n: 'Patlıcan', e: '🍆', sell: 75 },
  lahana:  { n: 'Lahana', e: '🥬', sell: 210 },
  kardelen:{ n: 'Kardelen', e: '🌼', sell: 55, d: 'Karın altından çıkan narin bir çiçek. Kışın ormanda.' },
  kok:     { n: 'Kış Kökü', e: '🥔', sell: 60, food: 15, d: 'Kışın ormanda topraktan çıkar. Yenebilir.' },
  hay:   { n: 'Saman', e: '🌾', sell: 3, price: 20 },
  wood:  { n: 'Odun', e: '🪵', sell: 3 },
  stone: { n: 'Taş', e: '🪨', sell: 2 },
  copper:{ n: 'Bakır', e: '🟠', sell: 18 },
  iron:  { n: 'Demir', e: '⚪', sell: 35 },
  gem:   { n: 'Ametist', e: '💎', sell: 150 },
  egg:   { n: 'Yumurta', e: '🥚', sell: 55, food: 14 },
  milk:  { n: 'Süt', e: '🥛', sell: 130, food: 25 },
  f_hamsi:  { n: 'Hamsi', e: '🐟', sell: 25 },
  f_sazan:  { n: 'Sazan', e: '🐟', sell: 45 },
  f_levrek: { n: 'Levrek', e: '🐠', sell: 75 },
  f_alabalik: { n: 'Alabalık', e: '🐠', sell: 100 },
  f_balon:  { n: 'Balon Balığı', e: '🐡', sell: 220 },
  f_ahtapot:{ n: 'Ahtapot', e: '🐙', sell: 400 },
  duckegg: { n: 'Ördek Yumurtası', e: '🥚', sell: 95 },
  rfur:    { n: 'Tavşan Yünü', e: '🐇', sell: 260 },
  gmilk:   { n: 'Keçi Sütü', e: '🥛', sell: 230 },
  wool:    { n: 'Yün', e: '🧶', sell: 340 },
  mushroom:{ n: 'Mantar', e: '🍄', sell: 45, d: 'Ormanda kendiliğinden yetişir.' },
  berry:   { n: 'Böğürtlen', e: '🫐', sell: 25, food: 8, d: 'Ormanda çalılardan toplanır. Yenebilir.' },
  hazel:   { n: 'Fındık', e: '🌰', sell: 35, food: 10, d: 'Ormanda yere düşer. Yenebilir.' },
  herb:    { n: 'Kekik', e: '🌿', sell: 30, d: 'Şifalı bir ot. Ormanda bulunur.' },
  morel:   { n: 'Kuzugöbeği', e: '🍄', sell: 140, d: 'Nadir ve değerli bir mantar.' },
  cay:   { n: 'Çay', e: '🍵', food: 20, price: 25, d: 'Sıcacık çay. +20 enerji.' },
  corba: { n: 'Mercimek Çorbası', e: '🥣', food: 50, price: 80, d: 'Gül\'ün çorbası. +50 enerji.' },
  borek: { n: 'Börek', e: '🥧', food: 60, price: 100, d: 'Çıtır börek. +60 enerji.' },
  kofte: { n: 'Köfte', e: '🍖', food: 90, price: 160, d: 'Hanın meşhur köftesi. +90 enerji.' },
  chicken: { n: 'Tavuk', e: '🐔', price: 500, animal: 'chicken' },
  duck:    { n: 'Ördek', e: '🦆', price: 900, animal: 'duck' },
  rabbit:  { n: 'Tavşan', e: '🐇', price: 1600, animal: 'rabbit' },
  cow:     { n: 'İnek', e: '🐄', price: 1200, animal: 'cow' },
  goat:    { n: 'Keçi', e: '🐐', price: 1800, animal: 'goat' },
  sheep:   { n: 'Koyun', e: '🐑', price: 2400, animal: 'sheep' },
  cat:     { n: 'Kedi', e: '🐈', price: 300, animal: 'cat' },
  dog:     { n: 'Köpek', e: '🐕', price: 300, animal: 'dog' },
  c_fence:      { n: 'Çit', e: '🪵', place: 'p_fence', d: 'Çiftliğe yerleştirilir. Baltayla geri alınır.' },
  c_chest:      { n: 'Sandık', e: '📦', place: 'p_chest', d: '24 eşya saklar. Çiftliğe ya da madenin girişine koy, önüne gelip aç.' },
  c_torch:      { n: 'Fener', e: '🏮', place: 'p_torch', d: 'Geceleri etrafını aydınlatır.' },
  c_scarecrow:  { n: 'Korkuluk', e: '🎃', place: 'p_scarecrow', d: 'Tarlana şirin bir bekçi.' },
  c_sprinkler:  { n: 'Fıskiye', e: '💦', place: 'p_sprinkler', d: 'Her sabah 4 komşu toprağı kendiliğinden sular.' },
  c_sprinkler2: { n: 'Kaliteli Fıskiye', e: '💦', place: 'p_sprinkler2', d: 'Her sabah etrafındaki 8 toprağı sular.' },
  fert:         { n: 'Gübre', e: '🟤', d: 'Sürülmüş toprağa ser: ürün daha hızlı büyür.' },
};
for (const [k, gd] of Object.entries(GARDEN)) IT['c_' + k] = { n: gd.n, e: '🌳', price: gd.price, place: 'p_' + k, garden: 1, d: gd.d + ' Baltayla geri alınır.' };
for (const [k, f] of Object.entries(FURN)) IT[k] = { n: f.n, e: '🪑', furn: 1, price: f.price, d: f.wall ? 'Duvar süsü. Evinin duvarına as.' : f.rug ? 'Halı (2×2). Evinin zeminine ser.' : f.sit ? 'Üzerine oturulabilir.' : 'Ev mobilyası.' };
for (const [k, d] of Object.entries(DISHES)) IT[k] = { n: d.n, e: '🍽️', food: d.food, sell: d.sell, dish: 1, d: `Ev yemeği. +${d.food} enerji, +${Math.round(d.food / 2)} can.` };
Object.assign(IT, {
  sword: { n: 'Kılıç', e: '🗡️', tool: 1, price: 250, sell: 60, d: 'Madendeki canavarlara karşı. Seçip tuşa basınca savurursun.' },
  jel: { n: 'Ektoplazma', e: '🫧', sell: 15, d: 'Gölge kırıntılarından kalan soğuk, yapışkan öz.' }, kanat: { n: 'Yırtık Kefen', e: '🕸️', sell: 30, d: 'Çığlıkçıların savrulan kefeninden bir parça.' },
  kabuk: { n: 'Gözyaşı Taşı', e: '💧', sell: 60, d: 'Ağlayan ruhların donmuş gözyaşı.' }, gold: { n: 'Altın', e: '🟡', sell: 70, d: 'Madenin derinlerinde bulunur.' },
  elmas: { n: 'Elmas', e: '💎', sell: 750, d: 'Çok nadir! Madenin en derinlerinde.' },
});
for (const [k, o] of Object.entries(ORES2)) IT[k] = { n: o.n, e: o.gem ? '💎' : '🪨', sell: o.sell, d: `Madenin ${o.min}. katından itibaren bulunur.` };
for (const [k, f] of Object.entries(FISH2)) IT[k] = { n: f.n, e: '🐟', sell: f.sell };
for (const [k, w] of Object.entries(WEAPONS)) IT[k] = { n: w.n, e: w.type === 'bow' ? '🏹' : w.type === 'dagger' ? '🔪' : '🗡️', tool: 1, weapon: 1, price: w.price, d: `${w.type === 'bow' ? 'Yay (ok harcar)' : w.type === 'dagger' ? 'Hançer (çok hızlı)' : 'Kılıç (3\'lü kombo)'} · hasar ${w.dmg}` };
for (const [k, a] of Object.entries(ARMOR)) IT[k] = { n: a.n, e: a.slot === 'ring' ? '💍' : '🛡️', armor: 1, price: a.price, sell: Math.round((a.price || 800) / 4), d: a.d || `${({ head: 'Kask', chest: 'Göğüslük', feet: 'Ayakkabı' })[a.slot]} · savunma ${a.def}${a.spd ? ` · hız +${Math.round(a.spd * 100)}%` : ''}` };
IT.ok = { n: 'Ok', e: '➶', price: 4, d: 'Yay ile atılır. 10 tane: 2 odun + 1 taş.' };
IT.kemik = { n: 'Lanetli Kemik', e: '🦴', sell: 40, d: 'Kefenlilerin kefeninden düşer.' }; IT.kor = { n: 'Ruh Közü', e: '🔮', sell: 70, d: 'Kara cinlerin içinde yanan mor ateş.' };
function pickOre(n) {
  const L = [['copper', n < 20 ? 10 : 4], ['coal', 8], ['iron', n >= 6 ? 8 : 0], ['silver', n >= 8 ? 6 : 0], ['gold', n >= 18 ? 5 : 0], ['gem', n >= 12 ? 3 : 0], ['ruby', n >= 16 ? 2 : 0], ['emerald', n >= 22 ? 2 : 0], ['obsidian', n >= 30 ? 2.5 : 0], ['elmas', n >= 28 ? .7 : 0]];
  let tot = L.reduce((a, x) => a + x[1], 0), r = Math.random() * tot; for (const [id, w] of L) if ((r -= w) < 0) return id; return 'copper';
}
const INN_LIST = ['cay', 'corba', 'borek', 'kofte'];
lifeItems();
const HPMAX = 100, MINE_MAX = 40;
const TIERS = [{ n: 'Temel' }, { n: 'Bakır', mat: 'copper', q: 5, price: 500 }, { n: 'Demir', mat: 'iron', q: 5, price: 1500 }, { n: 'Ametist', mat: 'gem', q: 3, price: 4000 }];
const CANCAP = [30, 50, 80, 120];
const HOUSE_UPG = { 1: { n: 'Ev Büyütme', price: 4000, need: { wood: 150 }, days: 3, info: 'Daha geniş bir ev: mutfak köşesi ve oturma alanı' }, 2: { n: 'İki Odalı Ev', price: 10000, need: { wood: 250, iron: 15 }, days: 4, info: 'Ayrı yatak odası olan büyük ev' } };
const houseMap = () => ['in_house', 'in_house1', 'in_house2'][(W && W.houseLvl) || 0];
const SHOP_LIST = ['s_carrot', 's_potato', 's_straw', 's_corn', 's_domates', 's_karpuz', 's_pumpkin', 's_patlican', 's_lahana', 'hay', 'chicken', 'duck', 'rabbit', 'cow', 'goat', 'sheep', 'cat', 'dog'];
const ANIMALS = {
  chicken: { home: 'coop', prod: 'egg', every: 1, sp: 1.1 }, duck: { home: 'coop', prod: 'duckegg', every: 1, sp: 1 }, rabbit: { home: 'coop', prod: 'rfur', every: 2, sp: 1.4 },
  cow: { home: 'barn', prod: 'milk', every: 1, sp: .7 }, goat: { home: 'barn', prod: 'gmilk', every: 2, sp: .9 }, sheep: { home: 'barn', prod: 'wool', every: 3, sp: .7 },
  cat: { home: 'pet', sp: 1.3 }, dog: { home: 'pet', sp: 1.6 },
};
const CAP = { coop: 8, barn: 6 };
const FORAGE = [['mushroom', 30], ['berry', 30], ['hazel', 20], ['herb', 18], ['morel', 4]];
const FORAGE_S = [[['herb', 30], ['mushroom', 15], ['morel', 10], ['berry', 6]], [['berry', 35], ['herb', 25], ['mushroom', 10]], [['mushroom', 35], ['hazel', 30], ['berry', 15], ['morel', 4]], [['kok', 40], ['kardelen', 30], ['hazel', 10]]];
const RECIPES = [
  { id: 'c_fence', out: 5, need: { wood: 5 } },
  { id: 'c_chest', out: 1, need: { wood: 40 } },
  { id: 'c_torch', out: 1, need: { wood: 5, copper: 1 } },
  { id: 'c_scarecrow', out: 1, need: { wood: 15, hay: 5 } },
  { id: 'fert', out: 5, need: { hay: 5, stone: 3 } },
  { id: 'c_sprinkler', out: 1, need: { copper: 3, iron: 1 } },
  { id: 'c_sprinkler2', out: 1, need: { iron: 3, gem: 1 } },
];
const FISH = {
  river: [['f_hamsi', 40], ['f_sazan', 35], ['f_alabalik', 20], ['f_levrek', 5]],
  lake: [['f_hamsi', 20], ['f_sazan', 25], ['f_levrek', 25], ['f_alabalik', 15], ['f_balon', 10], ['f_ahtapot', 5]],
};
FISH.river.push(['f_turna', 12], ['f_yayin', 6], ['f_somon', 8]);
FISH.lake.push(['f_istavrit', 18], ['f_cipura', 14], ['f_lufer', 10], ['f_kalkan', 5], ['f_mersin', 1.5]);
RECIPES.push({ id: 'ok', out: 10, need: { wood: 2, stone: 1 } });
lifeRecipes(); SHOP_LIST.push('buket', 'yuzuk', ...cropSeeds());

// ---------- Yardımcılar ----------
const $ = id => document.getElementById(id);
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const inRect = (r, x, y) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1;
const K = (x, y) => x + ',' + y;
function mulberry(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function randCode() { const a = 'ACDEFHJKLMNPRTUVYZ234679'; let s = ''; for (let i = 0; i < 5; i++) s += a[ri(0, a.length - 1)]; return s; }
function fmtTime(m) { const h = Math.floor(m / 60) % 24, mm = Math.floor(m % 60 / 10) * 10; return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); }
let toastTimer = 0;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1900); }
function vibrate(ms) { try { if (SETTINGS.vibe && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); } catch (e) { } }

// ---------- Dünya ----------
let W = null, dirty = false;
const O = map => W.objs[map] || (W.objs[map] = {});
function plotSolid(x, y) { if (!W) return false; for (const [k, p] of Object.entries(PLOTS)) if ((W.built && W.built[k] || (W.build && W.build.b === k && W.build.placed !== false)) && inPlot(p, x, y) && !isDoor(k, x, y)) return true; return false; }
function nearPlot(x, y) { return Object.values(PLOTS).some(p => x >= p.x - 1 && x <= p.x + p.w && y >= p.y - p.h && y <= p.y + 1); }
function newWorld() {
  const w = { v: 2, day: 1, time: 360, money: 500, bin: 0, soil: {}, objs: { farm: {}, mine: {}, forest: {} }, animals: [], drops: [], nid: 1, code: randCode(), built: {}, build: null, silo: 0 };
  const prev = W; W = w; genFarmObjs(); refillMine(); genForest(); initHouse(); W = prev;
  return w;
}
function nearOpen(m, x, y) {
  for (const [dx, dy] of [[0, 0], ...DIRS]) { const t = tget(m, x + dx, y + dy); if (t === TT.D || t === TT.C || t === TT.BR || m.warps[K(x + dx, y + dy)] || m.acts[K(x + dx, y + dy)]) return true; }
  return false;
}
function farmFree(x, y) {
  const m = MAPS.farm;
  return tget(m, x, y) === TT.G && !mapSolid(m, x, y) && !O('farm')[K(x, y)] && !W.soil[K(x, y)] && !inRect(m.pen, x, y) && !nearOpen(m, x, y) && !nearPlot(x, y) && !(x >= 19 && x <= 36 && y <= 14);
}
function genFarmObjs() {
  const m = MAPS.farm, o = O('farm'); let n = 0, g = 0;
  while (n < 40 && g++ < 8000) { const x = ri(2, 53), y = ri(3, 41); if (!farmFree(x, y) || inRect(m.field, x, y)) continue; o[K(x, y)] = { k: 'tree', hp: 3 }; n++; }
  n = 0; while (n < 60 && g++ < 16000) { const x = ri(2, 53), y = ri(3, 41); if (!farmFree(x, y)) continue; o[K(x, y)] = { k: 'grass' }; n++; }
  n = 0; while (n < 34 && g++ < 24000) { const f = m.field, x = ri(f.x0, f.x1), y = ri(f.y0, f.y1); if (!farmFree(x, y)) continue; o[K(x, y)] = Math.random() < .55 ? { k: 'pebble', hp: 1 } : { k: 'twig', hp: 1 }; n++; }
}
function refillMine() {
  const m = MAPS.mine, o = O('mine'), a = m.area;
  let cnt = Object.values(o).filter(q => q.k === 'rock' || q.k === 'ore').length, g = 0;
  while (cnt < 42 && g++ < 3000) {
    const x = ri(a.x0, a.x1), y = ri(a.y0, a.y1);
    if (o[K(x, y)] || mapSolid(m, x, y) || (x >= 12 && x <= 17 && y >= 15) || (Math.abs(x - 14) <= 1 && Math.abs(y - 5) <= 1)) continue;
    const r = Math.random();
    o[K(x, y)] = r < .55 ? { k: 'rock', hp: 2 } : { k: 'ore', hp: 3, o: r < .8 ? 'copper' : r < .95 ? 'iron' : 'gem' };
    cnt++;
  }
}
// Ev planları değişince (HOUSE_LAYOUT artınca) eski kayıtlar yeni plana taşınır:
// evin varsayılan eşyaları (d) kaldırılıp yeni yerlerine yeniden dizilir, oyuncunun kendi eşyaları korunur.
// İçinde yiyecek saklanan buzdolabı gibi varsayılan eşyalar silinmez, oyuncunun eşyası sayılır.
const HOUSE_LAYOUT = 2;
function migrateHouseLayout() {
  W.hseed = W.hseed || {};
  for (const mid of ['in_house', 'in_house1', 'in_house2']) {
    const objs = W.objs[mid]; delete W.hseed[mid]; if (!objs) continue;
    for (const [k, o] of Object.entries(objs)) if (o.d) { if (o.items && o.items.some(Boolean)) delete o.d; else delete objs[k]; }
  }
  // başlangıç evi 16×12'den 13×10'a küçüldü: ilk eşyalar yerinden oynatılmamışsa yeni yerlerine geçsin
  const h = W.objs.in_house;
  if (h) for (const [from, to, k] of [['2,7', '2,6', 'f_table'], ['4,7', '4,6', 'f_chair'], ['6,10', '11,8', 'f_plant'], ['14,5', '11,5', 'f_wardrobe']])
    if (h[from] && h[from].k === k && !h[to]) { h[to] = h[from]; delete h[from]; }
  const rg = W.rugs && W.rugs.in_house;
  if (rg && rg['3,8'] && !rg['4,4']) { rg['4,4'] = rg['3,8']; delete rg['3,8']; }
  dirty = true;
}
function initHouse() {
  W.houseLvl = W.houseLvl || 0; W.rugs = W.rugs || {};
  if (!W.houseInit) { W.houseInit = 1; W.hlay = HOUSE_LAYOUT; W.objs.in_house = { '2,6': { k: 'f_table', fw: 2 }, '11,8': { k: 'f_plant', fw: 1 }, '11,5': { k: 'f_wardrobe', fw: 1 }, '4,6': { k: 'f_chair', fw: 1 } }; W.rugs.in_house = { '4,4': { k: 'f_rug' } }; }
  if (W.hlay !== HOUSE_LAYOUT) { migrateHouseLayout(); W.hlay = HOUSE_LAYOUT; }
  seedHouseFurn(houseMap()); fixHouseObjs();
}
// yürünebilir ormanda yeni ağaç: 8 komşuda katı kare ya da başka ağaç/kütük olmasın (gövdelerin arası hep geçilebilir kalır)
function woodGap(m, o, x, y) {
  if (!m.forest) return true;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue; if (mapSolid(m, x + dx, y + dy)) return false;
    const q = o[K(x + dx, y + dy)]; if (q && (q.k === 'tree' || q.k === 'stump')) return false;
  }
  return true;
}
function refillTrees(mapId, target, area) {
  const m = MAPS[mapId], o = O(mapId);
  let cnt = Object.values(o).filter(q => q.k === 'tree' || q.k === 'stump').length, g = 0;
  for (const q of Object.values(o)) if (q.k === 'stump') { q.k = 'tree'; q.hp = 3; delete q.d; }
  while (cnt < target && g++ < 3000) {
    const x = area ? ri(area.x0, area.x1) : ri(3, m.w - 4), y = area ? ri(area.y0, area.y1) : ri(3, m.h - 4);
    if (tget(m, x, y) !== TT.G || mapSolid(m, x, y) || o[K(x, y)] || nearOpen(m, x, y) || !woodGap(m, o, x, y) || (mapId === 'farm' && (W.soil[K(x, y)] || nearPlot(x, y)))) continue;
    if (Object.values(W.npcs || {}).some(s => s.map === mapId && Math.floor(s.x) === x && Math.floor(s.y) === y)) continue;
    o[K(x, y)] = { k: 'tree', hp: 3 }; cnt++;
  }
}
function genForest() {
  const m = MAPS.forest, o = O('forest'); let n = 0, g = 0;
  while (n < 30 && g++ < 5000) { const x = ri(3, 60), y = ri(3, 44); if (tget(m, x, y) !== TT.G || mapSolid(m, x, y) || o[K(x, y)] || nearOpen(m, x, y) || !woodGap(m, o, x, y)) continue; o[K(x, y)] = { k: 'tree', hp: 3 }; n++; }
  refillForest();
}
function refillForest(mapId = 'forest') {
  const m = MAPS[mapId], o = O(mapId);
  let cnt = Object.values(o).filter(q => q.k === 'forage').length, g = 0;
  const FG = FORAGE_S[seasonOf(W.day || 1)], tot = FG.reduce((a, f) => a + f[1], 0);
  while (cnt < 28 && g++ < 3000) {
    const x = ri(3, 60), y = ri(3, 44);
    if (tget(m, x, y) !== TT.G || mapSolid(m, x, y) || o[K(x, y)] || m.warps[K(x, y)]) continue;
    let r = Math.random() * tot, item = FG[0][0]; for (const [f, w] of FG) { if ((r -= w) < 0) { item = f; break; } }
    if (mapId === 'deepforest' && seasonOf(W.day || 1) !== 3 && Math.random() < .25) item = Math.random() < .5 ? 'morel' : 'mushroom';
    o[K(x, y)] = { k: 'forage', item }; cnt++;
  }
}
const cropReady = c => c.g >= CROPS[c.t].days;
function roamOf(k, a) { if (a && a.in) { const R = RANCH[(ANIMALS[k] || ANIMALS.chicken).home]; if (R) return R.roam; } const r = MAPS.farm.roam; return r[(ANIMALS[k] || ANIMALS.chicken).home] || r.coop; }
function spawnAnimal(kind, name) { const p = roamOf(kind); W.animals.push({ id: W.nid++, k: kind, name: name ? String(name).slice(0, 14) : undefined, x: ri(p.x0, p.x1) + .5, y: ri(p.y0, p.y1) + .5, fed: 0, c: 0, dir: 1, wait: 1 }); }
function playerById(pid) { return pid === 'host' ? me : others[pid]; }

// ---- Host: eylem işleme ----
function performAction(pid, a) {
  const r = { give: {}, msg: null, ok: false };
  const m = MAPS[a.map] || MAPS.farm, key = K(a.x, a.y), objs = O(m.id), o = objs[key];
  const s = m.id === 'farm' ? W.soil[key] : null;
  const add = (id, n) => { r.give[id] = (r.give[id] || 0) + n; };
  if (a.tiles && (a.k === 'till' || a.k === 'water' || a.k === 'cut')) {
    for (const [tx, ty] of a.tiles) { const sub = performAction(pid, { ...a, x: tx, y: ty, tiles: null }); for (const [id, n] of Object.entries(sub.give)) add(id, n); if (sub.ok) r.ok = true; else if (!r.msg && sub.msg) r.msg = sub.msg; }
    if (r.ok) r.msg = null;
    return r;
  }
  const freeSpot = () => m.id === 'farm' && (tget(m, a.x, a.y) === TT.G || tget(m, a.x, a.y) === TT.D) && !mapSolid(m, a.x, a.y) && !plotSolid(a.x, a.y) && !m.warps[key] && !m.acts[key] && !o && !s;
  switch (a.k) {
    case 'till':
      if (m.id !== 'farm' || !TILLABLE().includes(tget(m, a.x, a.y)) || mapSolid(m, a.x, a.y) || plotSolid(a.x, a.y) || m.warps[key] || m.acts[key]) { r.msg = 'Burası sürülemez'; break; }
      if (o) { r.msg = o.k === 'grass' ? 'Önce otu biç ✂️' : 'Önce engeli temizle'; break; }
      if (!s) { W.soil[key] = { w: isWet() ? 1 : 0, c: null }; r.ok = true; }
      break;
    case 'water': if (s) { s.w = 1; r.ok = true; } break;
    case 'fert': if (s && !s.f) { s.f = 1; add('fert', -1); r.msg = 'Gübre serildi 🟤'; r.ok = true; } else if (s) r.msg = 'Burası zaten gübreli'; break;
    case 'clearCrop': if (s && s.c && s.c.dead) { s.c = null; r.ok = true; } break;
    case 'plant': if (s && !s.c && IT[a.seed] && IT[a.seed].seed && CROPS[IT[a.seed].seed].s.includes(seasonOf(W.day))) { s.c = { t: IT[a.seed].seed, g: 0 }; add(a.seed, -1); r.ok = true; W.stats = W.stats || {}; W.stats.plant = (W.stats.plant || 0) + 1; } break;
    case 'harvest':
      if (s && s.c && cropReady(s.c)) { const cd = CROPS[s.c.t]; add(s.c.t, Math.random() < .15 ? 2 : 1); if (cd.regrow) s.c.g = cd.days - cd.regrow; else s.c = null; r.ok = true; }
      break;
    case 'forage': if (o && o.k === 'forage') { delete objs[key]; add(o.item, 1); r.ok = true; } break;
    case 'cut':
      if (o && o.k === 'grass') {
        delete objs[key]; const n = Math.random() < .5 ? 2 : 1;
        if (W.built && W.built.silo) { W.silo = Math.min(240, (W.silo || 0) + n); r.msg = `+${n} saman siloya 🌾 (silo: ${W.silo})`; } else add('hay', n);
        r.ok = true;
      }
      break;
    case 'mine':
      if (o && (o.k === 'rock' || o.k === 'ore' || o.k === 'pebble')) {
        o.mx = o.mx || o.hp || 1; o.hp = (o.hp || 1) - (a.pow || 1); r.ok = true;
        if (o.hp <= 0) { delete objs[key]; add('stone', o.k === 'pebble' ? 1 : ri(1, 3)); if (o.k === 'ore') { const gemmy = o.o === 'gem' || o.o === 'elmas' || (ORES2[o.o] && ORES2[o.o].gem); add(o.o, gemmy ? 1 : ri(1, 2)); if (a.luck && Math.random() < a.luck) add(o.o, 1); } else if (o.k === 'rock' && Math.random() < .05) add('gem', 1); if (m.mine) mineLadder(m, a.x, a.y, false); }
      } else if (o && o.k.startsWith('p_')) pickUpPlaced(); else if (s && !s.c) { delete W.soil[key]; r.ok = true; }
      break;
    case 'chop':
      if (o && (o.k === 'tree' || o.k === 'stump' || o.k === 'twig')) {
        o.mx = o.mx || o.hp || 1; o.hp = (o.hp || 1) - (a.pow || 1); r.ok = true;
        if (o.hp <= 0) { if (o.k === 'tree') { objs[key] = { k: 'stump', hp: 2, d: 1 }; add('wood', ri(4, 6)); } else { delete objs[key]; add('wood', o.k === 'stump' ? 2 : 1); } }
      } else if (!o && propTreeAt(m, a.x, a.y)) { r.ok = true; chopPropTree(m, a.x, a.y, a.pow || 1, add); }
      else if (o && o.k.startsWith('p_')) pickUpPlaced();
      break;
    case 'place': {
      const it = IT[a.item]; if (!it) break;
      if (it.furn) {
        const f = FURN[a.item];
        if (!m.house) { r.msg = 'Mobilyaları evinin içine yerleştirebilirsin'; break; }
        const floor = (x, y) => tget(m, x, y) === TT.F && !mapSolid(m, x, y) && !m.warps[K(x, y)] && !m.acts[K(x, y)];
        const objAt = (x, y) => objs[K(x, y)] || (objs[K(x - 1, y)] && objs[K(x - 1, y)].fw === 2);
        if (f.wall) { if (a.y !== 1 || tget(m, a.x, a.y) !== TT.WALL || a.x < 1 || a.x > m.w - 2 || objs[key]) { r.msg = 'Tabloyu duvara bakarak as'; break; } objs[key] = { k: a.item, fw: 1 }; }
        else if (f.rug) {
          const rg = W.rugs[m.id] || (W.rugs[m.id] = {});
          const cells = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => [a.x + dx, a.y + dy]);
          if (!cells.every(([x, y]) => tget(m, x, y) === TT.F && !m.warps[K(x, y)]) || Object.keys(rg).some(k => { const [rx, ry] = k.split(',').map(Number); return Math.abs(rx - a.x) < 2 && Math.abs(ry - a.y) < 2; })) { r.msg = 'Halı için 2×2 boş zemin gerekli'; break; }
          rg[key] = { k: a.item };
        } else {
          const cells = f.fw === 2 ? [[a.x, a.y], [a.x + 1, a.y]] : [[a.x, a.y]];
          if (!cells.every(([x, y]) => floor(x, y) && !objAt(x, y) && !Object.values(W.npcs).some(s => s.map === m.id && Math.floor(s.x) === x && Math.floor(s.y) === y))) { r.msg = 'Buraya sığmıyor'; break; }
          objs[key] = { k: a.item, fw: f.fw };
        }
        add(a.item, -1); r.ok = true; break;
      }
      if (!it.place) break;
      const mineSpot = m.id === 'mine' && it.place === 'p_chest' && tget(m, a.x, a.y) === TT.R && !mapSolid(m, a.x, a.y) && !m.warps[key] && !m.acts[key] && !o && !(m.down && Math.abs(a.x - m.down[0]) <= 1 && Math.abs(a.y - m.down[1]) <= 1) && !(a.x >= 13 && a.x <= 16 && a.y >= 18);
      if (!freeSpot() && !mineSpot) { r.msg = m.id === 'mine' ? (it.place === 'p_chest' ? 'Sandığı buraya koyamazsın, boş bir taş zemin seç' : 'Madene yalnızca sandık koyabilirsin') : 'Buraya konamaz (çiftlikte boş bir yer seç)'; break; }
      objs[key] = it.place === 'p_chest' ? { k: 'p_chest', items: new Array(24).fill(null) } : { k: it.place };
      if (MACHINES[it.place]) machinePlaced(objs[key]);
      add(a.item, -1); r.ok = true; break;
    }
    case 'chest': {
      const c = objs[a.key]; if (!c || (c.k !== 'p_chest' && c.k !== 'f_xfridge')) break; if (!c.items) c.items = new Array(36).fill(null);
      if (a.op === 'take') { const st = c.items[a.slot]; if (st) { c.items[a.slot] = null; add(st.id, st.n); r.ok = true; } }
      else if (a.op === 'put') {
        let n = a.n;
        for (const st of c.items) if (n && st && st.id === a.item && !IT[a.item].tool && st.n < STACK) { const k = Math.min(n, STACK - st.n); st.n += k; n -= k; }
        for (let i = 0; i < c.items.length && n; i++) if (!c.items[i]) { c.items[i] = { id: a.item, n }; n = 0; }
        if (n) { add(a.item, n); r.msg = 'Sandık dolu!'; }
        r.ok = true;
      }
      break;
    }
    case 'drop': { const p = playerById(pid); if (p && IT[a.item]) { W.drops.push({ id: W.nid++, map: p.map, x: p.x, y: p.y + .3, item: a.item, n: a.n }); r.ok = true; } break; }
    case 'pickup': { const i = W.drops.findIndex(d => d.id === a.id); if (i >= 0) { const d = W.drops[i]; W.drops.splice(i, 1); add(d.item, d.n || 1); r.ok = true; } break; }
    case 'fridgeUse': {
      for (let [id, n] of Object.entries(a.items || {})) for (const fo of Object.values(objs)) { if (fo.k !== 'f_xfridge' || !fo.items) continue; for (let i = 0; i < fo.items.length && n > 0; i++) { const st = fo.items[i]; if (st && st.id === id) { const k = Math.min(n, st.n); st.n -= k; n -= k; if (!st.n) fo.items[i] = null; } } }
      r.ok = true; break;
    }
    case 'bagUp': { const cost = BAG_PRICE[a.lv]; if (!cost) break; if (W.money < cost) { r.msg = 'Yeterli paran yok! 💸'; break; } W.money -= cost; r.bag = a.lv; r.ok = true; break; }
    case 'unship': {
      const L = W.binLast && W.binLast[pid]; if (!L) { r.msg = 'Kutuda geri alınacak bir şeyin yok'; break; }
      W.bin = Math.max(0, W.bin - L.val); W.binItems = W.binItems || {}; W.binItems[L.item] = Math.max(0, (W.binItems[L.item] || 0) - L.n); if (!W.binItems[L.item]) delete W.binItems[L.item];
      if (W.stats && W.stats.ship) W.stats.ship = Math.max(0, W.stats.ship - L.n); add(L.item, L.n); delete W.binLast[pid]; r.msg = `↩️ ${L.n} ${IT[L.item].n} kutudan geri alındı`; r.ok = true; break;
    }
    case 'ship': { const it = IT[a.item]; if (it && it.sell && a.n > 0) { const val = Math.round(it.sell * a.n * (1 + Math.min(1, Math.max(0, a.mul || 0)))); W.binLast = W.binLast || {}; W.binLast[pid] = { item: a.item, n: a.n, val }; W.bin += val; W.stats = W.stats || {}; W.stats.ship = (W.stats.ship || 0) + a.n; W.binItems = W.binItems || {}; W.binItems[a.item] = (W.binItems[a.item] || 0) + a.n; add(a.item, -a.n); r.msg = `📦 ${a.n} ${it.n} kutuya kondu (+${it.sell * a.n} sabah)`; r.ok = true; } break; }
    case 'buy': {
      const it = IT[a.item], n = a.n || 1; if (!it || !it.price) break;
      const cost = it.price * n;
      if (W.money < cost) { r.msg = 'Yeterli paran yok! 💸'; break; }
      if (it.animal) {
        const home = ANIMALS[it.animal].home;
        if (home === 'pet') { if (W.animals.some(q => q.k === it.animal)) { r.msg = `Zaten bir ${it.n.toLowerCase()} var!`; break; } }
        else {
          if (!(W.built && W.built[home])) { r.msg = `Önce bir ${home === 'coop' ? 'Kümes' : 'Ahır'} yaptırmalısın (Usta Ahmet\'in atölyesi)`; break; }
          if (W.animals.filter(q => ANIMALS[q.k] && ANIMALS[q.k].home === home).length >= CAP[home]) { r.msg = home === 'coop' ? 'Kümes dolu! (8 hayvan)' : 'Ahır dolu! (6 hayvan)'; break; }
        }
        W.money -= cost; spawnAnimal(it.animal, a.name); r.msg = `${it.e} ${a.name ? a.name + ' adlı ' + it.n.toLowerCase() : it.n} çiftliğine geldi!`;
      } else { W.money -= cost; add(a.item, n); r.msg = `${n} ${it.n} alındı`; }
      r.ok = true; break;
    }
    case 'build': {
      if (a.b === 'house') {
        const lv = (W.houseLvl || 0) + 1, u = HOUSE_UPG[lv]; if (!u) { r.msg = 'Evin zaten en büyük hâlinde'; break; }
        if (W.build) { r.msg = 'Usta şu an başka bir inşaatta'; break; }
        if (W.money < u.price) { r.msg = 'Yeterli paran yok! 💸'; break; }
        for (const [id, n] of Object.entries(u.need)) if ((a.have && a.have[id] || 0) < n) { r.msg = `Eksik malzeme: ${IT[id].n}`; return r; }
        W.money -= u.price; for (const [id, n] of Object.entries(u.need)) add(id, -n);
        W.build = { b: 'house', lvl: lv, left: u.days }; r.msg = `🔨 ${u.n} siparişi alındı! ${u.days} gün sürecek.`; r.ok = true; break;
      }
      const p = PLOTS[a.b]; if (!p) break;
      W.built = W.built || {};
      if (W.built[a.b]) { r.msg = 'Bu zaten yapıldı'; break; }
      if (W.build) { r.msg = 'Usta şu an başka bir inşaatta'; break; }
      if (W.money < p.price) { r.msg = 'Yeterli paran yok! 💸'; break; }
      for (const [id, n] of Object.entries(p.need)) if ((a.have && a.have[id] || 0) < n) { r.msg = `Eksik malzeme: ${IT[id].n}`; return r; }
      W.money -= p.price; for (const [id, n] of Object.entries(p.need)) add(id, -n);
      W.build = { b: a.b, left: p.days, placed: false };
      r.msg = `🔨 ${p.n} siparişi alındı! Çiftliğine git ve "📍 Yer seç" düğmesiyle binanın yerini belirle. Usta ${p.days} gün içinde bitirecek.`; r.ok = true; break;
    }
    case 'feed': { const an = W.animals.find(q => q.id === a.id); if (an && ANIMALS[an.k] && ANIMALS[an.k].home === 'pet') { an.h = Date.now() + 1500; r.msg = 'Evcil hayvanlar saman yemez, sadece sevgi ister ❤️'; r.ok = true; } else if (an && !an.fed) { an.fed = 1; an.h = Date.now() + 1500; add('hay', -1); r.msg = 'Afiyet olsun! Yarın ürün verecek'; r.ok = true; } else if (an) r.msg = 'Bugün zaten doydu'; break; }
    case 'pet': { const an = W.animals.find(q => q.id === a.id); if (an) { an.h = Date.now() + 1500; petBonus(an); const pet = ANIMALS[an.k] && ANIMALS[an.k].home === 'pet'; if (pet) an.fed = 1; r.msg = animalName(an) + ': ' + (pet ? (an.k === 'cat' ? '😺 Mırr mırr...' : '🐶 Hav hav! Kuyruğunu sallıyor!') : an.fed ? '❤️ Mutlu!' : '❤️ Karnı aç, samanla besle 🌾'); r.ok = true; } break; }
    case 'clue': clueAction(pid, a, r, objs, key); break;
    case 'mkt': mktAction(pid, a, r); break;
    case 'talk': case 'gift': npcAction(pid, a, r); break;
    case 'hunt': case 'sell': huntAction(pid, a, r); break;
    case 'mload': case 'mcollect': machineAction(m, objs, key, o, a, r, add); break;
    case 'donate': ccAction(pid, a, r); break;
    case 'fmove': fmoveAction(m, objs, a, r); break;
    case 'fflip': if (m.house) fflipAction(m, objs, a, r); break;
    case 'placeBuild': placeBuildAction(a, r); break;
    case 'casino': casinoAction(a, r); break;
    case 'trough': troughAction(a, r); break;
    case 'legend': legendAction(pid, a, r); break;
    case 'poi': poiAction(pid, a, r); break;
    case 'arcHi': arcHiAction(pid, a, r); break;
    case 'pcouple': case 'breakup': romanceAction(pid, a, r); break;
    case 'festPrize': case 'festFriend': case 'buyFest': festAction(pid, a, r); break;
    case 'mineEnter': {
      const n = a.n | 0; if (n < 1 || n > MINE_MAX) break;
      W.mineDay = W.mineDay || {}; if (W.mineDay[n] !== W.day) genMineFloor(n);
      if (n > (W.deepest || 0)) { W.deepest = n; if (n % 5 === 0) r.msg = `⛏️ ${n}. kata ulaştın! Asansör artık buraya iniyor.`; }
      r.ok = true; break;
    }
    case 'attack': {
      const list = W.mons && W.mons[m.id]; if (!list) break;
      const [dx0, dy0] = DIRS[a.dir], range = a.range || 1.7, arc = a.arc ?? .15;
      for (let i = list.length - 1; i >= 0; i--) {
        const mo = list[i], dx = mo.x - a.x, dy = mo.y - (a.y - .3), d = Math.hypot(dx, dy);
        if (d > range || (d > .6 && (dx * dx0 + dy * dy0) / d < arc)) continue;
        hitMonster(m, list, i, Math.round(a.pow * (.9 + Math.random() * .2)), a.crit, dx0 * (a.kb || .7) + dx * .2, dy0 * (a.kb || .7) + dy * .2);
        r.ok = true;
      }
      break;
    }
    case 'tornado': case 'sunpull': ringAction(a, r, m); break;
    case 'shoot': {
      W.proj = W.proj || {}; const pl = W.proj[m.id] || (W.proj[m.id] = []);
      pl.push({ id: W.nid++, k: 'arrow', own: 'p', x: a.x, y: a.y, vx: Math.cos(a.ang) * 11, vy: Math.sin(a.ang) * 11, dmg: a.pow, crit: a.crit, life: .9 });
      r.ok = true; break;
    }
    case 'openChest': {
      if (!o || o.k !== 'mchest') break;
      delete objs[key]; for (const [id, n] of o.loot) add(id, n); if (o.gold) { W.money += o.gold; r.msg = `₺ Sandıktan ${fmtTL(o.gold)} çıktı!`; } r.ok = true; break;
    }
    case 'upgrade': {
      const tr = TIERS[a.lv]; if (!tr || !IT[a.tool] || !IT[a.tool].tool) break;
      if (W.money < tr.price) { r.msg = 'Yeterli paran yok! 💸'; break; }
      if ((a.have || 0) < tr.q) { r.msg = `Eksik malzeme: ${tr.q} ${IT[tr.mat].n}`; break; }
      W.money -= tr.price; add(tr.mat, -tr.q); r.up = { tool: a.tool, lv: a.lv }; r.msg = `⚒️ ${IT[a.tool].n} → ${tr.n} seviyesine yükseltildi!`; r.ok = true; break;
    }
    case 'revive': {
      const p = playerById(pid), name = (p && p.name) || 'Arkadaşın';
      if (a.target === 'host') doRevive(name); else { const c = conns.find(c => c.peer === a.target); c && c.send({ t: 'revive', by: name }); }
      r.msg = '🤝 Arkadaşını ayağa kaldırdın!'; r.ok = true; break;
    }
    case 'doctor': { const fee = Math.min(TL(150), W.money); W.money -= fee; r.doctor = fee; r.ok = true; break; }
    case 'unplace': {
      if (!m.house) break;
      let ok = objs[key] && objs[key].k.startsWith('f_') ? key : null;
      if (!ok) { const lk = K(a.x - 1, a.y); if (objs[lk] && objs[lk].fw === 2 && objs[lk].k.startsWith('f_')) ok = lk; }
      if (ok && objs[ok].items && objs[ok].items.some(Boolean)) { r.msg = 'Önce buzdolabını boşalt'; break; }
      if (ok) { add(objs[ok].k, 1); delete objs[ok]; r.ok = true; break; }
      const rg = W.rugs[m.id] || {}; for (const rk of Object.keys(rg)) { const [rx, ry] = rk.split(',').map(Number); if (a.x >= rx && a.x <= rx + 1 && a.y >= ry && a.y <= ry + 1) { add(rg[rk].k, 1); delete rg[rk]; r.ok = true; break; } }
      break;
    }
  }
  function pickUpPlaced() {
    if (o.k === 'p_chest' && o.items.some(Boolean)) { r.msg = 'Önce sandığı boşalt'; return; }
    if (MACHINES[o.k] && o.out && !MACHINES[o.k].auto) { r.msg = 'Önce makinedeki ürün bitsin ve onu al'; return; }
    delete objs[key]; add('c_' + o.k.slice(2), 1); r.ok = true;
  }
  if (r.ok) dirty = true;
  return r;
}

function moveFurniture(from, to) {
  const src = O(from), dst = O(to), m = MAPS[to];
  W.rugs[to] = Object.assign(W.rugs[to] || {}, W.rugs[from] || {}); delete W.rugs[from];
  const free = [];
  for (let y = 2; y < m.h - 1; y++) for (let x = 1; x < m.w - 2; x++) if (tget(m, x, y) === TT.F && !mapSolid(m, x, y) && !mapSolid(m, x + 1, y) && !m.warps[K(x, y)] && !m.acts[K(x, y)]) free.push([x, y]);
  for (const [k, o] of Object.entries(src)) {
    if (o.d) continue;
    const [x, y] = k.split(',').map(Number), F2 = FURN[o.k] || {};
    const ok = (F2.wall && y === 1 && x < m.w - 1) || (tget(m, x, y) === TT.F && !mapSolid(m, x, y) && (o.fw !== 2 || !mapSolid(m, x + 1, y)));
    if (ok && !dst[k]) dst[k] = o; else { const f = free.find(([fx, fy]) => !dst[K(fx, fy)] && !dst[K(fx + 1, fy)] && !dst[K(fx - 1, fy)]); if (f) dst[K(f[0], f[1])] = o; }
  }
  W.objs[from] = {};
}
function hostNewDay() {
  const passOut = W.time >= DAY_END ? [me, ...Object.values(others)].filter(p => !p.sleep).map(p => p.id) : [];
  for (const [key, s] of Object.entries(W.soil)) {
    if (s.c && s.w && !s.c.dead) { s.c.g++; if (s.f && Math.random() < .4) s.c.g++; if (unlocked('tarla') && Math.random() < .2) s.c.g++; }
    if (!s.c && !s.w && !s.f && Math.random() < .12) delete W.soil[key];
    s.w = 0;
  }
  const fo = O('farm');
  for (const [key, o] of Object.entries(fo)) {
    if (o.k === 'stump' && --o.d <= 0) { o.k = 'tree'; o.hp = 3; delete o.d; }
    if (o.k === 'p_sprinkler' || o.k === 'p_sprinkler2') {
      const [x, y] = key.split(',').map(Number), nb = o.k === 'p_sprinkler' ? DIRS : [...DIRS, [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [dx, dy] of nb) { const s = W.soil[K(x + dx, y + dy)]; if (s) s.w = 1; }
    }
  }
  refillMine();
  refillTrees('farm', 30); refillTrees('farm', 60, MAPS.farm.grove);
  refillTrees('forest', 45); refillTrees('deepforest', 55); refillForest('deepforest');
  let grass = Object.values(fo).filter(o => o.k === 'grass').length, g = 0, added = seasonOf(W.day) === 3 ? 99 : 0;
  while (grass < 75 && added < 10 && g++ < 400) { const x = ri(2, 53), y = ri(3, 41); if (farmFree(x, y) && Math.random() < .5) { fo[K(x, y)] = { k: 'grass' }; grass++; added++; } }
  for (const an of W.animals) {
    const A = ANIMALS[an.k] || ANIMALS.chicken;
    if (A.home === 'pet') { an.fed = 0; continue; }
    if (!an.fed && W.built && W.built.silo && W.silo > 0) { W.silo--; an.fed = 1; }
    if (!an.fed && unlocked('hayvan')) an.fed = 1;
    ranchDay(an, A);
  }
  refillForest();
  const fr = O('forest'); for (const o of Object.values(fr)) if (o.k === 'stump' && --o.d <= 0) { o.k = 'tree'; o.hp = 3; delete o.d; }
  let built = null;
  if (W.build && W.build.placed !== false) { W.build.left--; if (W.build.left <= 0) {
    if (W.build.b === 'house') { const from = houseMap(); W.houseLvl = W.build.lvl; seedHouseFurn(houseMap()); moveFurniture(from, houseMap()); built = HOUSE_UPG[W.build.lvl].n; }
    else { W.built = W.built || {}; W.built[W.build.b] = true; built = PLOTS[W.build.b].n; }
    W.build = null; } }
  for (const k of Object.keys(W.objs)) if (k.startsWith('mine_')) delete W.objs[k];
  W.mons = {}; W.mineDay = {}; W.proj = {}; W.drops = W.drops.filter(d => !(d.map || '').startsWith('mine_'));
  const earned = W.bin, ship = W.binItems || {}; W.binItems = {}; W.binLast = {};
  quotaEarn(W.bin); W.money += W.bin; W.bin = 0; W.day++; W.time = 360;
  npcNewDay(); econApply(); quotaCheck();
  W.weather = W.tomorrow || rollWeather(W.day); W.tomorrow = rollWeather(W.day + 1);
  let seasonMsg = null;
  if (seasonDay(W.day) === 1 && W.day > 1) {
    const sz = seasonOf(W.day); let died = 0;
    for (const s of Object.values(W.soil)) if (s.c && !s.c.dead && !CROPS[s.c.t].s.includes(sz)) { s.c.dead = 1; died++; }
    for (const mid of ['forest', 'deepforest']) { const fo2 = O(mid); for (const k of Object.keys(fo2)) if (fo2[k].k === 'forage') delete fo2[k]; refillForest(mid); }
    seasonMsg = `${SEASONS[sz].e} ${SEASONS[sz].n} geldi!${died ? ` Mevsimi geçen ${died} ürün soldu.` : ''}`;
  }
  if (isWet()) for (const s of Object.values(W.soil)) s.w = 1;
  dirty = true;
  let fee = 0; for (const _ of passOut) { const f2 = Math.min(TL(300), Math.floor(W.money * .1)); W.money -= f2; fee += f2; }
  const d = { t: 'day', day: W.day, earned, built, weather: W.weather, tomorrow: W.tomorrow, seasonMsg, ship, passOut, fee, quota: W.quota, qres: W.qres };
  broadcast(d); onNewDay(d); saveWorld(); flushWorld();
}

// ---------- Oyuncu (bu cihaz) ----------
const DEFAULT_LOOK = { g: 'm', skin: '#f3c391', hs: 'short', hair: '#5a3418', shirt: '#3498db', pants: '#3d5a8a', dress: false, hat: 'straw', hatCol: null };
let me = { hp: 100, id: 'host', name: 'Çiftçi', look: { ...DEFAULT_LOOK }, map: START.map, x: START.x, y: START.y, dir: 0, moving: false, sleep: false, anim: 0, sw: 0 };
let inv = new Array(INV_N).fill(null), selIdx = 0, energy = ENERGYMAX, can = CANMAX;
let others = {};
let role = 'none', running = false, fish = null, actCD = 0;
const selId = () => (inv[selIdx] && inv[selIdx].id) || null;
const toolLv = id => inv.reduce((a, s) => s && s.id === id ? Math.max(a, s.lv || 0) : a, 0);
const hasTool = id => inv.some(s => s && s.id === id);
const canMax = () => CANCAP[toolLv('can')];
let editMode = false, faintT = 0;

// ---- Envanter ----
const stackable = id => !IT[id].tool;
function invCount(id) { return inv.reduce((a, s) => a + (s && s.id === id ? s.n : 0), 0); }
function invAdd(id, n) {
  if (stackable(id)) for (const s of inv) if (n && s && s.id === id && s.n < STACK) { const k = Math.min(n, STACK - s.n); s.n += k; n -= k; }
  for (let i = 0; i < invCap() && n > 0; i++) if (!inv[i]) { const k = stackable(id) ? Math.min(n, STACK) : 1; inv[i] = { id, n: k }; n -= k; }
  return n;
}
function invRemove(id, n) {
  for (const i of [selIdx, ...inv.keys()]) { const s = inv[i]; if (n && s && s.id === id) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) inv[i] = null; } }
}
function canFit(id, n) { let room = 0; inv.forEach((s, i) => { if (!s) { if (i < invCap()) room += stackable(id) ? STACK : 1; } else if (s.id === id && stackable(id)) room += STACK - s.n; }); return room >= n; }
function defaultInv() { const a = new Array(INV_N).fill(null); a[0] = { id: 'hoe', n: 1 }; a[1] = { id: 'axe', n: 1 }; a[2] = { id: 's_carrot', n: 5 }; return a; }
function loadInv() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_I));
    if (d && Array.isArray(d.inv)) { inv = d.inv.map(s => s && IT[s.id] ? s : null); while (inv.length < INV_N) inv.push(null); gear = Object.assign({ head: null, chest: null, feet: null, ring1: null, ring2: null }, d.gear || {}); bagLv = d.bag || 0; return; }
    // kayıtlı envanter yoksa (yeni çiftlik) zırh, yüzük ve çanta da sıfırdan başlar; eskiden önceki çiftliğin zırhı hafızada kalıp geri kaydediliyordu
    gear = { head: null, chest: null, feet: null, ring1: null, ring2: null }; bagLv = 0;
    const old = JSON.parse(localStorage.getItem('dc_inv_v1'));
    if (old && old.inv && !Array.isArray(old.inv)) { inv = defaultInv(); inv[6] = null; for (const [id, n] of Object.entries(old.inv)) if (IT[id] && !IT[id].tool) invAdd(id, n); return; }
  } catch (e) { }
  inv = defaultInv(); gear = { head: null, chest: null, feet: null, ring1: null, ring2: null }; bagLv = 0;
}
let invSaveT = 0;
function saveInv() { clearTimeout(invSaveT); invSaveT = setTimeout(() => localStorage.setItem(SAVE_I, JSON.stringify({ inv, gear, bag: bagLv })), 300); }
function saveWorld() { if (role === 'host' && W) localStorage.setItem(SAVE_W, JSON.stringify(W)); }
function addInv(give) {
  let ch = false;
  for (const [id, n] of Object.entries(give || {})) {
    if (!IT[id] || !n) continue; ch = true;
    if (n > 0) {
      const left = invAdd(id, n);
      if (n - left > 0) { toast(`+${n - left} ${IT[id].e} ${IT[id].n}`); sfx('pickup'); }
      if (left > 0) { toast('🎒 Envanter dolu! Fazlası yere bırakıldı'); act({ k: 'drop', item: id, n: left }); }
    } else invRemove(id, -n);
  }
  if (ch) { buildHotbar(); refreshInvUI(); saveInv(); }
}

// ---------- Ağ ----------
let peer = null, conns = [], hostConn = null, rid = 0, sendT = 0, wT = 0;
function broadcast(msg) { for (const c of conns) if (c.open) c.send(msg); }
function startHostPeer() {
  if (typeof Peer === 'undefined') { toast('Çevrimdışı: tek başına oynuyorsun'); return; }
  try { peer = new Peer(PEER_PREFIX + W.code); } catch (e) { return; }
  peer.on('open', () => { $('room').textContent = '🔑 ' + W.code; toast('Oda açık! Kodu arkadaşına ver: ' + W.code); });
  peer.on('error', e => {
    if (e.type === 'unavailable-id') { toast('Oda kodu meşgul, tekrar deneniyor…'); peer.destroy(); setTimeout(() => role === 'host' && startHostPeer(), 4000); }
    else if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error') $('room').textContent = '⚠️ çevrimdışı';
  });
  peer.on('disconnected', () => { if (role === 'host' && peer && !peer.destroyed) setTimeout(() => { if (peer && !peer.destroyed) peer.reconnect(); }, 2000); });
  peer.on('connection', c => {
    // tek bir bozuk paket bağlantıyı ve oyunu düşürmesin
    c.on('data', d => { try { onHostData(c, d); } catch (e) { console.error('[Yeşiltepe] misafirden gelen mesaj işlenemedi:', d && d.t, e); } });
    c.on('close', () => { conns = conns.filter(x => x !== c); const o = others[c.peer]; if (o) toast(`👋 ${o.name} ayrıldı`); delete others[c.peer]; });
    c.on('open', () => conns.push(c));
  });
}
// ağdan gelen oyuncu bilgisini temizle: eski sürümden ya da bozuk gelen bir paket çizimi ve oyunu bozmasın.
// geçersiz alanlar atılır (eldeki eski değer korunur); yeni oyuncuya netNewPlayer varsayılanları verir.
function netPlayer(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const q = { ...p };
  if (q.name != null) q.name = String(q.name).slice(0, 16); else delete q.name;
  for (const k of ['x', 'y']) if (!Number.isFinite(q[k])) delete q[k];
  if (!(Number.isInteger(q.dir) && q.dir >= 0 && q.dir < 4)) delete q.dir;
  if (typeof q.map !== 'string') delete q.map;
  if (q.look != null && typeof q.look !== 'object') delete q.look;
  if (q.gl != null && typeof q.gl !== 'object') q.gl = null;
  if (q.emote != null && typeof q.emote !== 'object') q.emote = null;
  if (q.fb != null && !Array.isArray(q.fb)) q.fb = null;
  if (q.tool != null && !(typeof q.tool === 'string' && Object.prototype.hasOwnProperty.call(IT, q.tool))) q.tool = null;
  if (!Number.isFinite(q.sw)) q.sw = 0;
  if (q.hp != null && !Number.isFinite(q.hp)) delete q.hp;
  if (q.bd != null && (typeof q.bd !== 'object' || Array.isArray(q.bd))) q.bd = null;
  q.iv = q.iv ? 1 : 0;
  return q;
}
function netNewPlayer(p) { const o = { name: 'Çiftçi', map: 'farm', x: 27.5, y: 10.6, dir: 0, ...p }; o.rx = o.x; o.ry = o.y; return o; }
function netMovePlayer(o, p) { if (p.map !== undefined && o.map !== p.map) { o.rx = p.x ?? o.x; o.ry = p.y ?? o.y; } Object.assign(o, p); }
function onHostData(c, d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'hello') {
    const p = netPlayer(d.p); if (!p) return;
    const o = others[c.peer] = netNewPlayer({ ...p, id: c.peer });
    c.send({ t: 'welcome', w: W, id: c.peer });
    toast(`🎉 ${o.name} çiftliğe katıldı!`);
  } else if (d.t === 'p') {
    const o = others[c.peer], p = netPlayer(d.p); if (o && p) netMovePlayer(o, { ...p, id: c.peer });
  } else if (d.t === 'act') {
    // eylem hata verse bile misafire mutlaka cevap dön: aksi halde işlemi askıda kalır
    let r = null;
    try { if (d.a && typeof d.a === 'object') r = performAction(c.peer, d.a); } catch (e) { console.error('[Yeşiltepe] misafir eylemi işlenemedi:', d.a && d.a.k, e); }
    if (!r) r = { give: {}, msg: '⚠️ Bu işlem şu an yapılamadı, tekrar dene.' };
    c.send({ t: 'res', rid: d.rid, give: r.give || {}, msg: r.msg, dlg: r.dlg, hev: r.hev, statue: r.statue, bag: r.bag });
    flushWorld();
  } else if (d.t === 'ixr') { ixRoute(d);
  } else if (d.t === 'chat') {
    const o = others[c.peer], text = String(d.text || '').slice(0, 80); if (!o || !text) return;
    showChat(c.peer, o.name, text); broadcast({ t: 'chat', id: c.peer, name: o.name, text });
  }
}
function joinGame(code) {
  if (typeof Peer === 'undefined') { $('menuMsg').textContent = 'İnternet bağlantısı gerekli'; return; }
  $('menuMsg').textContent = 'Bağlanılıyor…';
  role = 'guest'; peer = new Peer();
  const fail = setTimeout(() => { if (!running) { $('menuMsg').textContent = 'Bağlanamadı. Kod doğru mu? Arkadaşın oyunu açık mı?'; cleanupNet(); } }, 12000);
  peer.on('error', e => { if (!running) { clearTimeout(fail); $('menuMsg').textContent = e.type === 'peer-unavailable' ? 'Bu kodla açık oda yok' : 'Bağlantı hatası: ' + e.type; cleanupNet(); } });
  peer.on('open', () => {
    hostConn = peer.connect(PEER_PREFIX + code, { reliable: true });
    hostConn.on('open', () => hostConn.send({ t: 'hello', p: pubMe() }));
    hostConn.on('data', d => { if (d && d.t === 'welcome') clearTimeout(fail); try { onGuestData(d); } catch (e) { console.error('[Yeşiltepe] sunucudan gelen mesaj işlenemedi:', d && d.t, e); } });
    hostConn.on('close', () => { if (running) { toast('Bağlantı koptu 😢'); quitToMenu(); } });
  });
}
function onGuestData(d) {
  if (!d || typeof d !== 'object') return;
  if (!W && d.t !== 'welcome') return;
  if (d.t === 'welcome') { W = d.w; me.id = d.id; startGame(); }
  else if (d.t === 'w') { const an = W.animals; Object.assign(W, d.w); for (const a of W.animals) { const o = an.find(q => q.id === a.id); if (o) { for (const k of ['rx', 'ry', 'x', 'y', 'dir', 'h', 'in', 'mood', 'mv', '_lx', '_ly', '_mvT', '_stT', '_wk']) if (o[k] !== undefined) a[k] = o[k]; } } refreshChest(); }
  else if (d.t === 'ps') {
    W.time = d.time; W.money = d.money;
    // hava her pakette gelir: gün paketi ya da dünya paketi kaçsa bile misafir ev sahibinin havasında kalır
    if (d.wx && WEATHER[d.wx]) { W.weather = d.wx; if (d.wt && WEATHER[d.wt]) W.tomorrow = d.wt; }
    const seen = {};
    for (const p0 of d.ps || []) {
      const p = netPlayer(p0); if (!p || p.id == null || p.id === me.id) continue; seen[p.id] = 1;
      const o = others[p.id]; if (o) netMovePlayer(o, p); else others[p.id] = netNewPlayer(p);
    }
    for (const id in others) if (!seen[id]) delete others[id];
    for (const [id, x, y, dir, h, inn, mood, mv] of d.an || []) { const a = W.animals.find(q => q.id === id); if (a) { if (!!a.in !== !!inn) { a.rx = x; a.ry = y; } a.x = x; a.y = y; a.dir = dir; a.h = h; a.in = !!inn; a.mood = mood; a.mv = mv; } }
    if (d.mo) { const old = {}; for (const l of Object.values(W.mons || {})) for (const o of l) old[o.id] = o; W.mons = {}; for (const [map, id, k, tier, x, y, hp, max, hit, wd, lh, lc, el] of d.mo) { const p = old[id]; (W.mons[map] || (W.mons[map] = [])).push({ id, k, tier, x, y, hp, max, hit, st: wd ? 'wind' : '', lh, lc, el: el ? 1 : 0, rx: p ? p.rx : x, ry: p ? p.ry : y }); } }
    if (d.pr) { W.proj = {}; for (const [map, id, k, x, y, vx, vy] of d.pr) (W.proj[map] || (W.proj[map] = [])).push({ id, k, x, y, vx, vy, _t: performance.now() }); }
    for (const [id, map, x, y, dir, mv, wk, vs] of d.np || []) { const s = W.npcs[id]; if (!s) continue; if (s.map !== map || Math.hypot(x - s.x, y - s.y) > 3) { s.rx = x; s.ry = y; s.fx = Date.now(); } Object.assign(s, { map, x, y, dir, moving: mv, work: wk, vs: vs && typeof vs === 'object' ? vs : null }); }
  }
  else if (d.t === 'res') { applyRes(d); refreshChest(); }
  else if (d.t === 'day') onNewDay(d);
  else if (d.t === 'chat') { if (d.id !== me.id) showChat(d.id, d.name, d.text); }
  else if (d.t === 'revive') doRevive(d.by);
  else if (d.t === 'hurt') hurtMe(d.dmg, d.x, d.y);
  else if (d.t === 'ix') onIx(d.m);
}
function cleanupNet() { try { peer && peer.destroy(); } catch (e) { } peer = null; conns = []; hostConn = null; others = {}; if (!running) role = 'none'; }
const pubMe = () => ({ id: me.id, name: me.name, look: me.look, map: me.map, x: me.x, y: me.y, dir: me.dir, moving: me.moving, sleep: me.sleep, tool: me.sw > 0 && me.atkTool ? me.atkTool : selId(), tlv: me.sw > 0 && me.atkTool ? me.atkLv : (inv[selIdx] && inv[selIdx].lv || 0), cb: me.combo || 0, gl: gearLook(), sw: me.sw || 0, emote: me.emote || null, faint: !!me.faint, fb: fish ? [fish.x, fish.y, fish.st] : null, hp: me.hp, bd: me.bd || null, iv: me.ivU && Date.now() < me.ivU ? 1 : 0 });
function act(a) {
  a.map = me.map;
  if (a.k === 'ship' || a.k === 'buy' || a.k === 'build' || a.k === 'upgrade') sfx('coin'); else if (a.k === 'harvest' || a.k === 'forage') sfx('harvest');
  if (role === 'host') { const rr = performAction('host', a); rr.k = a.k; applyRes(rr); refreshChest(); }
  else if (hostConn && hostConn.open) { rid++; ACTK[rid] = a.k; hostConn.send({ t: 'act', rid, a }); }
}
function applyRes(r) {
  try { skillGain(r.give, r.k || (r.rid && ACTK[r.rid])); } catch (e) { }
  addInv(r.give); if (r.bag) gotBag(r.bag); if (r.msg) toast(r.msg); if (r.dlg && !r.hev) showDialog(r.dlg); if (r.hev) setTimeout(() => { if (dynScene(r.hev)) playStory(r.hev); }, 150); poiRes(r);
  if (r.up) { const s = inv.find(q => q && q.id === r.up.tool); if (s) { s.lv = r.up.lv; buildHotbar(); saveInv(); if (!$('smithModal').classList.contains('hidden')) openSmith(); } }
  if (r.doctor !== undefined) { me.faint = false; $('faintBox').classList.add('hidden'); energy = 50; me.hp = HPMAX; Object.assign(me, { map: 'in_green', x: 3.5, y: 11.6, dir: 3 }); camX = null; refreshEditBtn(); toast(`🩺 Doktor Selin seni buldu ve iyileştirdi${r.doctor ? ` (-${r.doctor} ₺)` : ''}`); }
}
function doRevive(by) { if (!me.faint) return; me.faint = false; energy = Math.max(energy, 30); me.hp = Math.max(me.hp, 40); $('faintBox').classList.add('hidden'); toast(`🤝 ${by} seni ayağa kaldırdı!`); }
function hurtMe(dmg, fx0, fy0) {
  if (me.faint || (me.inv && Date.now() < me.inv)) return;
  dmg = Math.max(1, Math.round(dmg - (gearStats().def + skillDef()) * .7)); me.hp = Math.max(0, me.hp - dmg); me.inv = Date.now() + 900; if (me.emote) me.emote = null; // hasar ifadeyi bozar vibrate(60); sfx('hurt'); shake(2); dmgNumber(me.x, me.y - 1.3, dmg, false, '#ff6060');
  if (fx0 !== undefined) { const dx = me.x - fx0, dy = me.y - fy0, d = Math.hypot(dx, dy) || 1, nx = me.x + dx / d * .5, ny = me.y + dy / d * .5; if (!collides(nx, me.y)) me.x = nx; if (!collides(me.x, ny)) me.y = ny; }
  if (me.hp <= 0) { faint(); toast('😵 Canın bitti, bayıldın!'); }
}
function mineLadder(m, x, y, force) {
  if (!m.mine || m.mine >= MINE_MAX) return; const objs = O(m.id);
  if (Object.values(objs).some(o => o.k === 'ladder')) return;
  const rocks = Object.values(objs).filter(o => o.k === 'rock' || o.k === 'ore').length;
  if (force || rocks === 0 || Math.random() < .01) { objs[K(x, y)] = { k: 'ladder' }; dirty = true; } // merdiven nadiren çıkar; taşlar bitince kesin
}
function genMineFloor(n) {
  const m = buildMineFloor(n), id = m.id, objs = W.objs[id] = {}; W.mons = W.mons || {}; const mons = W.mons[id] = [];
  W.mineDay[n] = W.day;
  const open = m.open.slice().sort(() => Math.random() - .5), take = () => open.pop();
  const rocks = 22 + ri(0, 10);
  for (let i = 0; i < rocks && open.length; i++) {
    const [x, y] = take(), r = Math.random();
    let ore = null;
    if (r < .45) ore = pickOre(n);
    objs[K(x, y)] = ore ? { k: 'ore', hp: 3 + Math.floor(n / 10), o: ore } : { k: 'rock', hp: 2 + Math.floor(n / 12) };
  }
  if (n % 5 === 0 || n === MINE_MAX) {
    const [x, y] = take(), loot = [[n >= 20 ? 'gold' : 'iron', ri(3, 6)], ['gem', ri(1, 2 + (n >> 4))], [n >= 30 ? 'elmas' : 'copper', n >= 30 ? 1 : ri(5, 9)]];
    objs[K(x, y)] = { k: 'mchest', loot: loot.concat(rollChestLoot(n, true)), gold: TL(n * 40) };
    if (n < MINE_MAX) { const [lx, ly] = take(); objs[K(lx, ly)] = { k: 'ladder' }; }
    spawnBoss(n, mons, m);
    if (n % 5 !== 0) {}
  } else {
    if (Math.random() < .3) { const [cx2, cy2] = take(); objs[K(cx2, cy2)] = { k: 'mchest', loot: rollChestLoot(n, false), gold: TL(n * 10) }; }
    const cnt = Math.min(20, 6 + Math.floor(n / 2.5)), tier = n >= 20 ? 2 : n >= 10 ? 1 : 0, sc = 1 + n * .12, dsc = 1 + n * .06;
    for (let i = 0; i < cnt && open.length; i++) {
      const [x, y] = take(), r = Math.random(), k = n >= 28 && r < .18 ? 'spirit' : n >= 20 && r < .38 ? 'skel' : n >= 15 && r < .55 ? 'crab' : n >= 5 && r < .75 ? 'bat' : 'slime', M = MONS[k];
      const el = n >= 3 && Math.random() < .07 ? 1 : 0, hm = el ? 3 : 1; mons.push({ id: W.nid++, k, tier, el, x: x + .5, y: y + .5, hp: Math.round(M.hp * sc * hm), max: Math.round(M.hp * sc * hm), dmg: Math.round(M.dmg * dsc * (el ? 1.5 : 1)), cd: 0, wait: 0 });
    }
  }
  dirty = true;
}
function hurtPlayer(pl, dmg, x, y) { if (pl === me) hurtMe(dmg, x, y); else { const c = conns.find(c => c.peer === pl.id); c && c.send({ t: 'hurt', dmg, x, y }); } }
function hitMonster(m, list, j, dmg, crit, kx, ky) {
  const mo = list[j]; if (mo.st === 'rec' && mo.k === 'crab') dmg = Math.round(dmg * 1.5);
  mo.hp -= dmg; mo.hit = Date.now(); mo.lh = dmg; mo.lc = crit ? 1 : 0;
  for (const o of list) if (o !== mo && Math.hypot(o.x - mo.x, o.y - mo.y) < 6) o.al = mo.hit + 6000;
  const kl = Math.hypot(kx, ky) || 1, nx = mo.x + kx / kl * .5, ny = mo.y + ky / kl * .5;
  if (MONS[mo.k].fly || walkableFor(m, Math.floor(nx), Math.floor(ny))) { mo.x = nx; mo.y = ny; }
  if (mo.st === 'wind' && Math.random() < .5) { mo.st = 'rec'; mo.t = .4; }
  if (mo.hp <= 0) {
    list.splice(j, 1); huntKill(mo.k); if (MONS[mo.k].boss) bossKilled(m, mo); const n = m.mine || 1;
    W.drops.push({ id: W.nid++, map: m.id, x: mo.x, y: mo.y, item: MONS[mo.k].loot, n: 1 });
    if (Math.random() < (mo.el ? 1 : .35)) W.drops.push({ id: W.nid++, map: m.id, x: mo.x + .3, y: mo.y, item: n >= 20 ? 'gold' : n >= 10 ? 'iron' : 'copper', n: mo.el ? 3 : 1 });
    if (Math.random() < (mo.el ? 1 : .06)) { const [[id, c]] = rollChestLoot(n, false); W.drops.push({ id: W.nid++, map: m.id, x: mo.x - .3, y: mo.y, item: id, n: c }); }
    if (Math.random() < .02) mineLadder(m, Math.floor(mo.x), Math.floor(mo.y), true);
  }
  dirty = true;
}
function monsterUpdate(dt) {
  if (!W.mons) W.mons = {}; W.proj = W.proj || {};
  // canavarı olmayan haritalardaki mermiler (ör. çiftlikte atılan hortum) de ilerleyip yok olsun
  for (const [mapId, pl] of Object.entries(W.proj)) { if (W.mons[mapId] || !pl.length) continue; const m = MAPS[mapId] || (mapId.startsWith('mine_') ? buildMineFloor(+mapId.split('_')[1]) : null); for (let i = pl.length - 1; i >= 0; i--) { const pr = pl[i]; pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt; if (pr.life <= 0 || !m || mapSolid(m, Math.floor(pr.x), Math.floor(pr.y))) pl.splice(i, 1); } }
  const players = [me, ...Object.values(others)];
  for (const [mapId, list] of Object.entries(W.mons)) {
    const here = players.filter(p => p.map === mapId && !p.faint && !(p === me ? me.ivU && Date.now() < me.ivU : p.iv)); // görünmez oyuncuyu canavarlar göremez
    const m = MAPS[mapId] || buildMineFloor(+mapId.split('_')[1]);
    const pl = W.proj[mapId] || (W.proj[mapId] = []);
    for (let i = pl.length - 1; i >= 0; i--) {
      const pr = pl[i]; pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
      let dead = pr.life <= 0 || mapSolid(m, Math.floor(pr.x), Math.floor(pr.y));
      if (!dead && pr.own === 'p') { for (let j = list.length - 1; j >= 0; j--) { const mo = list[j]; if (Math.hypot(mo.x - pr.x, mo.y - .35 - pr.y) < (pr.pierce ? .9 : .6)) { if (pr.pierce) { if (pr.hits[mo.id]) continue; pr.hits[mo.id] = 1; hitMonster(m, list, j, pr.dmg, false, pr.vx * .3, pr.vy * .3); continue; } hitMonster(m, list, j, pr.dmg, pr.crit, pr.vx, pr.vy); dead = true; break; } } }
      else if (!dead && pr.own === 'm') { for (const pp of here) if (Math.hypot(pp.x - pr.x, pp.y - .45 - pr.y) < .45) { hurtPlayer(pp, pr.dmg, pr.x, pr.y); dead = true; break; } }
      if (dead) pl.splice(i, 1);
    }
    if (!here.length) continue;
    for (const mo of list) {
      const M = MONS[mo.k]; if (M.boss) { bossThink(mo, m, list, pl, here, dt); continue; } mo.cd = Math.max(0, (mo.cd || 0) - dt); mo.tc = Math.max(0, (mo.tc || 0) - dt); mo.st = mo.st || 'idle';
      let tgt = null, bd = mo.al > Date.now() ? 16 : 9; for (const pp of here) { const d = Math.hypot(pp.x - mo.x, pp.y - mo.y); if (d < bd) { bd = d; tgt = pp; } }
      const move = (vx, vy) => { const nx = mo.x + vx * dt, ny = mo.y + vy * dt; if (M.fly || walkableFor(m, Math.floor(nx), Math.floor(mo.y))) mo.x = nx; else mo.vx = 0; if (M.fly || walkableFor(m, Math.floor(mo.x), Math.floor(ny))) mo.y = ny; else mo.vy = 0; };
      const toT = (spd) => { const dx = tgt.x - mo.x, dy = tgt.y - .2 - mo.y, d = Math.hypot(dx, dy) || 1; return [dx / d * spd, dy / d * spd]; };
      if (mo.st === 'wind') { mo.t -= dt; if (mo.t <= 0) {
          if (mo.k === 'skel' || mo.k === 'spirit') { if (tgt) { const base = Math.atan2(tgt.y - .45 - (mo.y - .4), tgt.x - mo.x); for (const off of mo.k === 'spirit' ? [-.28, 0, .28] : [0]) { const a = base + off, sp2 = mo.k === 'spirit' ? 4.8 : 7; pl.push({ id: W.nid++, k: mo.k === 'spirit' ? 'fire' : 'arrow', own: 'm', x: mo.x, y: mo.y - .4, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2, dmg: mo.dmg, life: 2.2 }); } } mo.st = 'rec'; mo.t = .5; mo.cd = mo.k === 'spirit' ? 2.6 : 2; }
          else { const spd = mo.k === 'slime' ? 6.5 : mo.k === 'bat' ? 7.5 : 5.5; if (tgt) [mo.vx, mo.vy] = toT(spd); mo.st = 'atk'; mo.t = mo.k === 'crab' ? .55 : .3; }
        } continue; }
      if (mo.st === 'atk') { mo.t -= dt; move(mo.vx || 0, mo.vy || 0); if (tgt && bd < .7 && mo.tc <= 0) { mo.tc = .8; hurtPlayer(tgt, Math.round(mo.dmg * 1.3), mo.x, mo.y); } if (mo.t <= 0) { mo.st = 'rec'; mo.t = mo.k === 'crab' ? .9 : .6; mo.cd = mo.k === 'crab' ? 2.4 : mo.k === 'bat' ? 1.7 : 1.4; } continue; }
      if (mo.st === 'rec') { mo.t -= dt; if (mo.t <= 0) mo.st = 'idle'; continue; }
      if (!tgt) { if ((mo.wait -= dt) <= 0) { mo.wait = 1 + Math.random() * 3; mo.wx = mo.x + (Math.random() - .5) * 4; mo.wy = mo.y + (Math.random() - .5) * 4; } const dx = (mo.wx ?? mo.x) - mo.x, dy = (mo.wy ?? mo.y) - mo.y, d = Math.hypot(dx, dy); if (d > .1) move(dx / d * M.sp * .5, dy / d * M.sp * .5); continue; }
      // kovalama ve saldırı başlatma
      if (mo.k === 'skel' || mo.k === 'spirit') {
        const want = mo.k === 'spirit' ? 4 : 4.5; let [vx, vy] = toT(M.sp);
        if (bd < want - 1.2) { vx = -vx; vy = -vy; } else if (bd < want + 1.2) { const t2 = vx; vx = -vy * .6; vy = t2 * .6; }
        if (mo.k === 'spirit') vy += Math.sin(Date.now() / 300 + mo.id) * .8;
        move(vx, vy);
        if (mo.cd <= 0 && bd < 8) { mo.st = 'wind'; mo.t = .45; }
      } else {
        let [vx, vy] = toT(M.sp * (mo.k === 'slime' ? .6 + Math.abs(Math.sin(Date.now() / 260 + mo.id)) * .9 : 1));
        if (mo.k === 'bat') { vx += Math.sin(Date.now() / 180 + mo.id) * 1.4; vy += Math.cos(Date.now() / 210 + mo.id) * 1.4; }
        move(vx, vy);
        const reach = mo.k === 'slime' ? 2.3 : mo.k === 'bat' ? 3 : 4.5;
        if (mo.cd <= 0 && bd < reach) { mo.st = 'wind'; mo.t = mo.k === 'crab' ? .55 : mo.k === 'bat' ? .3 : .45; }
      }
      if (bd < .6 && mo.tc <= 0) { mo.tc = 1; hurtPlayer(tgt, mo.dmg, mo.x, mo.y); }
    }
  }
}
function faint() {
  if (me.faint) return; me.faint = true; me.emote = null; fish = null; faintT = Date.now(); energy = 0;
  $('faintBox').classList.remove('hidden'); $('faintDoc').classList.add('hidden');
  toast('😵 Bayıldın! Enerjin bitti.');
}
function onNewDay(d) {
  energy = wakeEnergy(d); me.hp = HPMAX; can = canMax(); endFishGame(false, true); fish = null; me.sleep = false; me.emote = null;
  lastShip = null; me.faint = false; $('faintBox').classList.add('hidden'); const hm = houseMap(), wk = MAPS[hm].wake; Object.assign(me, { map: hm, x: wk[0] + (role === 'guest' ? -1 : 0), y: wk[1], dir: 2 }); refreshEditBtn(); camX = null; particles.length = 0;
  $('sleepBox').classList.add('hidden');
  if (d.weather) { W.weather = d.weather; W.tomorrow = d.tomorrow; }
  const sz = seasonOf(d.day), wt = WEATHER[d.weather || 'sun'], tw = WEATHER[d.tomorrow || 'sun'];
  showDayScreen(d);
  buildHotbar();
}

// ---------- Girdi ----------
const keys = {};
addEventListener('keydown', e => {
  const ae = document.activeElement;
  if (!running || (ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable))) return;
  if (!e.key) return; // tarayıcı otomatik doldurması ve bazı IME olayları tuşsuz gelir
  const k = e.key.toLowerCase();
  // açık bir pencere varken harf/rakam kısayolları çalışmaz (çanta kendi tuşuyla kapanabilir)
  const openM = document.querySelector('.modal:not(.hidden):not(#dayScreen)');
  if (openM && e.key !== 'Escape' && !(openM.id === 'invModal' && (k === 'i' || k === 'tab'))) return;
  keys[k] = true;
  if (e.key === ' ' || k === 'e' || e.key === 'Enter') { e.preventDefault(); doAction(); }
  const n = parseInt(e.key); if (n >= 1 && n <= HOT_N) selectSlot(n - 1);
  if (k === 't') { e.preventDefault(); openChat(); }
  if (k === 'i' || k === 'tab') { e.preventDefault(); toggleInv(); }
  if (e.key === 'Escape') togglePause();
});
addEventListener('keyup', e => { if (e.key) keys[e.key.toLowerCase()] = false; });
const joy = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
const cv = $('c'), ctx = cv.getContext('2d', { alpha: false }); // opak tuval: telefonlarda daha hızlı birleştirme
cv.addEventListener('pointerdown', e => { if (!running || joy.id !== null) return; joyDown(e); cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== joy.id || !joyMove(e)) return;
  let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const L = Math.hypot(dx, dy), M = 55;
  if (L > M) { joy.ox += dx * (1 - M / L); joy.oy += dy * (1 - M / L); dx *= M / L; dy *= M / L; }
  joy.dx = dx / M; joy.dy = dy / M;
});
const endJoy = e => { if (e.pointerId === joy.id) { if (e.type === 'pointerup') joyUp(e); joy.id = null; joy.dx = joy.dy = 0; joy.drag = false; } };
cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);
$('actBtn').addEventListener('pointerdown', e => { e.preventDefault(); doAction(); });

// ---------- Etkileşim ----------
function front() { const ct = ctrlTarget(); if (ct) return ct; const d = DIRS[me.dir], f = { x: Math.floor(me.x) + d[0], y: Math.floor(me.y) + d[1] }; return ownTileBetter(f) || f; }
// önündeki karede yapılacak bir şey yoksa ama durduğun karede varsa (çapala, ek, sula, gübrele) durduğun kareyi kullan
function farmUse(x, y) {
  const m = MAPS[me.map]; if (!m || m.id !== 'farm') return false; const id = selId(), it = id ? IT[id] : null; if (!it) return false;
  const s = W.soil[K(x, y)];
  if (id === 'hoe') return canTill(m, x, y);
  if (it.seed) return !!s && !s.c;
  if (id === 'can') return !!s && !s.w && can > 0;
  if (id === 'fert') return !!s && !s.f;
  return false;
}
function ownTileBetter(f) {
  const id = selId(); if (!(id === 'hoe' || id === 'can' || id === 'fert' || (id && IT[id] && IT[id].seed))) return null;
  const p = { x: Math.floor(me.x), y: Math.floor(me.y) };
  if (id === 'can' && tget(MAPS[me.map], f.x, f.y) === TT.W) return null;
  return !farmUse(f.x, f.y) && farmUse(p.x, p.y) ? p : null;
}
function animalAt(f) { return W.animals.find(a => animalMap(a) === me.map && Math.abs((a.rx ?? a.x) - (f.x + .5)) < .85 && Math.abs((a.ry ?? a.y) - (f.y + .5)) < .85); }
function useEnergy(n) { if (me.faint) return false; energy -= n * energyMul(); if (energy <= 0) { energy = 0; faint(); } else if (energy < 15) toast('Çok yorgunsun 😩 Bir şey ye ya da uyu'); return true; }
function shopOpen() { const s = W.npcs.fatma; return s.map === 'in_shop' && W.time >= 540 && W.time < 1020; }
function builderOpen() { const s = W.npcs.ahmet; return s.map === 'in_workshop' && W.time >= 540 && W.time < 1020; }
function furnAt(m, x, y) { const o = O(m.id), a = o[K(x, y)]; if (a && a.k.startsWith('f_')) return [K(x, y), a]; const b = o[K(x - 1, y)]; if (b && b.fw === 2 && b.k.startsWith('f_')) return [K(x - 1, y), b]; return null; }
function rugAt(m, x, y) { const rg = (W.rugs && W.rugs[m.id]) || {}; for (const k of Object.keys(rg)) { const [rx, ry] = k.split(',').map(Number); if (x >= rx && x <= rx + 1 && y >= ry && y <= ry + 1) return k; } return null; }
function faintedAt(f) { return Object.values(others).find(o => o.faint && o.map === me.map && Math.abs(o.x - (f.x + .5)) < 1 && Math.abs(o.y - (f.y + .5)) < 1); }
function sitAt(x, y) { if (!(me.sitFrom && me.emote && me.emote.seat)) me.sitFrom = { x: me.x, y: me.y, map: me.map }; me.x = x + .5; me.y = y + .97; me.dir = 0; me.emote = { k: 'sit', t: Date.now(), seat: 1 }; }
function smithOpen() { const z = W.npcs.zeynep; return z && z.map === 'in_purple' && ((W.time >= 480 && W.time < 780) || (W.time >= 900 && W.time < 1080)); }
function innOpen() { const k = W.npcs.kemal; return k && k.map === 'in_inn' && W.time >= 660 && W.time < 1380; }
function toolTiles(f, lv) {
  const [dx, dy] = DIRS[me.dir];
  if (lv <= 0) return [[f.x, f.y]];
  if (lv >= 3) { const cx = f.x + dx, cy = f.y + dy, t = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) t.push([cx + i, cy + j]); return t; }
  const n = lv === 1 ? 3 : 5, t = []; for (let i = 0; i < n; i++) t.push([f.x + dx * i, f.y + dy * i]); return t;
}
function swing(cb) { me.sw = TOOL_DUR; setTimeout(cb, 170); }
function eat(id) {
  const it = IT[id]; if (energy >= ENERGYMAX && me.hp >= HPMAX) return toast('Karnın tok 😊');
  energy = Math.min(ENERGYMAX, energy + Math.round(it.food * (unlocked('mutfak') ? 1.25 : 1))); me.hp = Math.min(HPMAX, me.hp + (it.heal || Math.round(it.food / 2))); invRemove(id, 1); sfx('eat'); buildHotbar(); saveInv(); toast(`😋 ${it.n} ${it.e === '☕' || it.e === '🍺' || it.e === '🥛' || it.e === '🍋' || id === 'iksir' ? 'içtin' : 'yedin'} (+${it.heal ? it.heal + ' can' : it.food + ' enerji'})`); drinkFx(id);
}
function ctxAction() {
  if (me.faint) return { e: '😵', fn: () => { } };
  if (fishGame) return { e: '🎣', fn: () => { } };
  if (aw) return { e: '💪', fn: awTap };
  if (fish) return { e: fish.st === 'bite' ? '❗' : '🎣', fn: fishTap };
  const m = MAPS[me.map], f = front(), key = K(f.x, f.y), tt = tget(m, f.x, f.y), ak = m.acts[key];
  const s = m.id === 'farm' ? W.soil[key] : null, id = selId(), it = id ? IT[id] : null, o = O(m.id)[key], lv = (inv[selIdx] && inv[selIdx].lv) || 0;
  const fp = faintedAt(f); if (fp) return { e: '🤝', fn: () => act({ k: 'revive', target: fp.id }) };
  if (ak === 'bed') return { e: '🛏️', fn: () => { me.sleep = true; me.bedT = W.time; $('sleepBox').classList.remove('hidden'); } };
  if (ak === 'seat') return { e: '🪑', fn: () => sitAt(f.x, f.y) };
  if (ak === 'shop') return { e: '🛒', fn: () => { if (shopOpen()) openShop(); else toast(closedMsg('Fatma Teyze', W.time < 540 || W.time >= 1020 ? 'Dükkan kapalı (09:00 – 17:00)' : 'Fatma Teyze tezgahta değil')); } };
  if (ak === 'build') return { e: '🔨', fn: () => { if (builderOpen() || W.build) openBuild(); else toast(closedMsg('Usta Ahmet', W.time < 540 || W.time >= 1020 ? 'Atölye kapalı (09:00 – 17:00)' : 'Usta Ahmet tezgahta değil')); } };
  if (ak === 'cook') return { e: '🍳', fn: openCook };
  if (ak === 'bundles') return { e: '📜', fn: openCC };
  if (ak === 'board') return { e: '📋', fn: openBoard };
  if (ak === 'chess') return { e: '♟️', fn: openChess };
  if (ak === 'arcade') return { e: '🕹️', fn: openArcade };
  if (ak === 'blackjack') return { e: '🃏', fn: openBlackjack };
  if (ak === 'wish') return { e: '🪙', fn: fountainWish };
  if (ak === 'trough') return troughCtx(m);
  { const pc = poiCtx(ak); if (pc) return pc; }
  if (ak === 'elevator') return { e: '🛗', fn: openElevator };
  if (o && o.k === 'mchest') return { e: '🧰', fn: () => act({ k: 'openChest', x: f.x, y: f.y }) };
  if (ak === 'smith') return { e: '⚒️', fn: () => { if (smithOpen()) openSmith(); else toast(closedMsg('Demirci Zeynep', 'Demirhane kapalı. Zeynep 08:00–13:00 ve 15:00–18:00 arası ocağın başında.')); } };
  if (ak === 'inn') return { e: '🍲', fn: () => { if (innOpen()) openInn(); else toast('Han mutfağı kapalı (11:00 – 23:00)'); } };
  if (ak === 'bin') return binCtx(it, id);
  if (o && (o.k === 'p_bench' || o.k === 'p_picnic') && id !== 'axe' && id !== 'pick') return { e: '🪑', fn: () => sitAt(f.x, f.y) };
  if (m.house) {
    const fa = furnAt(m, f.x, f.y), rk = !fa && rugAt(m, f.x, f.y);
    if (editMode && (fa || rk)) return { e: '📤', fn: () => { if (!canFit((fa ? fa[1] : W.rugs[m.id][rk]).k, 1)) return toast('🎒 Envanterde yer yok'); act({ k: 'unplace', x: f.x, y: f.y }); } };
    if (it && it.furn) return { e: '📍', fn: () => act({ k: 'place', item: id, x: f.x, y: f.y }) };
    if (fa && fa[1].k === 'f_xfridge') return { e: '🧊', fn: () => openChest(fa[0]) };
    if (fa && (fa[1].k === 'f_xkcounter' || fa[1].k === 'f_xsink' || fa[1].k === 'f_xpot')) return { e: '🍳', fn: openCook };
    if (fa && FURN[fa[1].k].act === 'wardrobe') return { e: '👕', fn: () => openCreator(true) };
    if (fa && FURN[fa[1].k].sit) return { e: '🪑', fn: () => sitAt(f.x, f.y) };
    if (fa) return { e: '🛋️', fn: () => toast('Mobilyayı taşımak için üstteki 🛋️ Düzenle tuşunu aç') };
  }
  if (it && it.furn) return { e: '📍', fn: () => toast('Mobilyaları evinin içine yerleştirebilirsin') };
  if (o && MACHINES[o.k] && id !== 'axe' && id !== 'pick') return machineCtx(o, f, id);
  if (o && o.k === 'p_chest' && id !== 'axe' && id !== 'pick') return { e: '🗃️', fn: () => openChest(key) };
  if (o && (o.k === 'mstall' || o.k === 'mshelf')) return { e: '🏪', fn: openMarket };
  if (o && o.k === 'clue') return { e: '🔍', fn: () => act({ k: 'clue', x: f.x, y: f.y }) };
  if (o && o.k === 'forage') return { e: '🤲', fn: () => act({ k: 'forage', x: f.x, y: f.y }) };
  const np = npcAt(f);
  if (np === 'hasan' && festActive()) return { e: '🎉', fn: openFestival };
  if (np === 'bahattin') return { e: '⚔️', fn: openHunter };
  if (np) return it && it.sell && !it.tool && !it.armor ? { e: '🎁', fn: () => act({ k: 'gift', npc: np, item: id, have: invCount(id) }) } : { e: '💬', fn: () => act({ k: 'talk', npc: np }) };
  const an = animalAt(f);
  if (an) return id === 'hay' ? { e: '🌾', fn: () => act({ k: 'feed', id: an.id }) } : { e: '❤️', fn: () => act({ k: 'pet', id: an.id }) };
  if (s && s.c && s.c.dead) return { e: '🧹', fn: () => act({ k: 'clearCrop', x: f.x, y: f.y }) };
  if (s && s.c && cropReady(s.c)) return { e: '🧺', fn: () => { fx('harvest', f.x, f.y); act({ k: 'harvest', x: f.x, y: f.y }); } };
  if (!it) return { e: '✋', fn: () => { } };
  if (it.seed) return { e: '🌱', fn: () => { const cs = CROPS[it.seed].s, sz = seasonOf(W.day); if (m.id !== 'farm') toast('Tohumları çiftliğine ek'); else if (!cs.includes(sz)) toast(sz === 3 ? '❄️ Kışın dışarıda bir şey yetişmez' : `${CROPS[it.seed].n} ${cs.map(i => SEASONS[i].n).join(' / ')} mevsiminde yetişir`); else if (!s) toast('Önce çapayla toprağı sür 🪏'); else if (s.c) toast('Burada zaten bir şey ekili'); else act({ k: 'plant', x: f.x, y: f.y, seed: id }); } };
  if (it.place) return { e: '📍', fn: () => { if (m.id !== 'farm' && !(m.id === 'mine' && it.place === 'p_chest')) toast(it.place === 'p_chest' ? 'Sandığı çiftliğine ya da madenin girişine koyabilirsin' : 'Bunu çiftliğine yerleştirebilirsin'); else act({ k: 'place', item: id, x: f.x, y: f.y }); } };
  if (id === 'fert') return { e: '🟤', fn: () => { if (!s) toast('Gübreyi sürülmüş toprağa ser'); else act({ k: 'fert', x: f.x, y: f.y }); } };
  if (it.food) return { e: '🍽️', fn: () => (typeof startEat === 'function' ? startEat(id) : eat(id)) };
  if (isWeapon(id)) { const wt = weaponOf(id).type; return { e: wt === 'bow' ? '🏹' : wt === 'dagger' ? '🔪' : '🗡️', fn: () => attackWith(selIdx) }; }
  if (it.armor) return { e: '🛡️', fn: () => equip(id) };
  switch (id) {
    case 'hoe': return { e: '🪏', fn: () => { const tiles = toolTiles(f, lv), okT = tiles.filter(([x, y]) => canTill(m, x, y)); if (!okT.length) { swing(() => sfx('whoosh')); return; } if (useEnergy(1 + (okT.length >> 1))) { swing(() => { tiles.forEach(([x, y]) => fx('till', x, y)); sfx('hoe'); shake(1); }); act({ k: 'till', x: f.x, y: f.y, tiles }); } } };
    case 'can':
      if (tt === TT.W) return { e: '💧', fn: () => { sfx('water'); can = canMax(); toast(`Kova doldu 💧 (${can})`); buildHotbar(); } };
      return { e: '💧', fn: () => {
        const tiles = toolTiles(f, lv).filter(([x, y]) => m.id === 'farm' && W.soil[K(x, y)]);
        if (!tiles.length) return toast('Sadece sürülmüş toprak sulanır'); if (can <= 0) return toast('Kova boş! Sudan doldur');
        const use = tiles.slice(0, can); if (useEnergy(1 + Math.floor(use.length / 2))) { can -= use.length; swing(() => { use.forEach(([x, y]) => pour(x, y)); sfx('water'); }); act({ k: 'water', x: f.x, y: f.y, tiles: use }); buildHotbar(); }
      } };
    case 'scythe': return { e: '✂️', fn: () => { const tiles = lv >= 1 ? toolTiles(f, 3) : [[f.x, f.y]]; if (!tiles.some(([x, y]) => { const ob = O(m.id)[K(x, y)], so = m.id === 'farm' && W.soil[K(x, y)]; return (ob && ['grass', 'twig', 'forage', 'weed'].includes(ob.k)) || (so && so.c); })) { swing(() => sfx('swish')); return; } if (useEnergy(1)) { swing(() => { tiles.forEach(([x, y]) => fx('cut', x, y)); sfx('swish'); }); act({ k: 'cut', x: f.x, y: f.y, tiles }); } } };
    case 'pick': return { e: '⛏️', fn: () => { const hitRock = o && (o.k === 'rock' || o.k === 'ore' || o.k === 'pebble'); if (!hitRock && !(o && o.k.startsWith('p_')) && !(m.id === 'farm' && W.soil[key])) { swing(() => sfx('whoosh')); return; } if (useEnergy(Math.max(1, 2 - (lv >> 1)))) { swing(() => { if (hitRock) { fx('mine', f.x, f.y); sparks(f.x, f.y, o.k === 'ore'); sfx('pick'); shake(1.6); } else { fx('till', f.x, f.y); sfx('hoe'); } }); act({ k: 'mine', x: f.x, y: f.y, pow: 1 + lv, luck: gearStats().luck + mineLuck() }); } } };
    case 'axe': return { e: '🪓', fn: () => { const hitWood = (o && (o.k === 'tree' || o.k === 'stump' || o.k === 'twig')) || (!o && propTreeAt(m, f.x, f.y)); if (!hitWood && !(o && o.k.startsWith('p_'))) { swing(() => sfx('whoosh')); return; } if (useEnergy(Math.max(1, 2 - (lv >> 1)))) { swing(() => { if (hitWood) { fx('chop', f.x, f.y); sfx('chop'); shake(1.6); } else sfx('whoosh'); }); act({ k: 'chop', x: f.x, y: f.y, pow: 1 + lv }); } } };
    case 'rod': return { e: '🎣', fn: () => { if (tt !== TT.W) return toast('Suya bakarak oltayı at 🎣'); if (useEnergy(Math.max(1, 2 - (lv >> 1)))) { const [dx0, dy0] = DIRS[me.dir], d = 2 + lv * .5; let bx = f.x, by = f.y; for (let i = 2; i <= d; i++) { const tx = Math.floor(me.x) + dx0 * i, ty = Math.floor(me.y) + dy0 * i; if (tget(m, tx, ty) === TT.W) { bx = tx; by = ty; } else break; } fish = { st: 'cast', t: .45, wait: 1.5 + Math.random() * 3.5, x: bx, y: by, lv, t0: performance.now() }; me.sw = TOOL_DUR; sfx('cast'); } } };
  }
  return { e: '✋', fn: () => toast(it.sell ? `${it.n}: çiftlikteki 📦 kutuya koyarak sat` : it.n) };
}
let sel = null; // eski kodla uyum için (seçili eşya kimliği)
function anyModalOpen() { if (anyModalOpen.c !== undefined) return anyModalOpen.c; queueMicrotask(() => { anyModalOpen.c = undefined; }); return (anyModalOpen.c = anyModalOpen0()); }
function anyModalOpen0() { return ['shop', 'invModal', 'creator', 'buildModal', 'chestModal', 'pause', 'smithModal', 'innModal', 'cookModal', 'liftModal', 'worldMap'].some(id => !$(id).classList.contains('hidden')) || !!document.querySelector('.modal.dyn:not(.hidden)'); }
function doAction() {
  if (!running || actCD > 0 || fade.dir || anyModalOpen() || chatOpen) return;
  if (dialogAdvance()) { actCD = .2; return; }
  actCD = .22;
  if (me.sleep || me.faint) return;
  sel = selId(); const swBefore = me.sw, ca = ctxAction(); ca.fn(); if (!(me.sw > 0) && !(swBefore > 0) && selId() && !dlg && !anyModalOpen() && USE_ANIM.has(ca.e)) me.sw = .3;
}
function fishTap() {
  if (fish.st === 'cast') return;
  if (fish.st === 'wait') { toast('Çok erken çektin!'); fish = null; return; }
  const id = pickFish(fish.lv || 0);
  startFishGame(id);
}

// ---------- Güncelleme ----------
function blockedTile(tx, ty) { const m = MAPS[me.map]; if (mapSolid(m, tx, ty)) return true; if (m.id === 'farm' && plotSolid(tx, ty)) return true; const ob = O(m.id), o = ob[K(tx, ty)]; if (o && o.k !== 'grass' && o.k !== 'ladder' && o.k !== 'clue' && !(FURN[o.k] && FURN[o.k].wall) && !(GARDEN[o.k.slice(2)] && GARDEN[o.k.slice(2)].walk)) return true; const l = ob[K(tx - 1, ty)]; return !!(l && l.fw === 2); }
function collides(x, y) {
  const rx = .3, ry = .2;
  return blockedTile(Math.floor(x - rx), Math.floor(y - ry)) || blockedTile(Math.floor(x + rx), Math.floor(y - ry)) || blockedTile(Math.floor(x - rx), Math.floor(y + ry)) || blockedTile(Math.floor(x + rx), Math.floor(y + ry));
}
function goMine(n) {
  if (fade.dir) return; buildMineFloor(n); act({ k: 'mineEnter', n });
  startFade(() => { const mm = MAPS['mine_' + n]; Object.assign(me, { map: mm.id, x: mm.arrive[0] + .5, y: mm.arrive[1] + .6, dir: 0 }); camX = null; fish = null; particles.length = 0; showMapName(); refreshEditBtn(); });
}
const LOCKED_HOMES = new Set(['in_shop', 'in_hall', 'in_blue', 'in_purple', 'in_green', 'in_workshop', 'in_cabin', 'in_fcabin']);
const homesLocked = () => W && (W.time >= 1200 || W.time < 360);
function checkWarp() {
  const m = MAPS[me.map], tx0 = Math.floor(me.x), ty0 = Math.floor(me.y), w = m.warps[K(tx0, ty0)];
  if (fade.dir) return;
  if (m.down && tx0 === m.down[0] && ty0 === m.down[1]) return goMine(1);
  if (m.mine) {
    const o = O(m.id)[K(tx0, ty0)];
    if (o && o.k === 'ladder' && m.mine < MINE_MAX) return goMine(m.mine + 1);
    if (m.up && tx0 === m.up[0] && ty0 === m.up[1]) return startFade(() => { Object.assign(me, { map: 'mine', x: 14.5, y: 7.6, dir: 0 }); camX = null; showMapName(); });
  }
  if (!w) return;
  let to = w.to, tx = w.tx, ty = w.ty; if (to === 'in_house') { to = houseMap(); [tx, ty] = MAPS[to].arrive; }
  if (LOCKED_HOMES.has(to) && !m.indoor && homesLocked()) { me.y += .45; me.walk = null; if (Date.now() - (checkWarp.lt || 0) > 2500) { checkWarp.lt = Date.now(); sfx('door', .4); toast(`🔒 ${MAPS[to].name} kapısı kilitli. Herkes evinde dinleniyor, sabah 06:00'dan sonra gel. (Han açık 🍺)`); } return; }
  if (seamlessWarp(m, to, tx, ty, w)) return;
  if (MAPS[to].indoor || m.indoor) sfx('door');
  startFade(() => { Object.assign(me, { map: to, x: tx + .5, y: ty + .6, dir: w.dir }); camX = null; fish = null; particles.length = 0; editMode = false; showMapName(); refreshEditBtn(); });
}
const pickPending = {};
let lastAct = '', saveT = 0;
function update(dt) {
  actCD = Math.max(0, actCD - dt); dialogTick(dt); me.sw = Math.max(0, (me.sw || 0) - dt); if (me.sw <= 0) me.atkTool = null; combatTick(dt); lifeTick(dt); fishGameTick(dt); awTick();
  let mx = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
  let my = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
  if (joy.id !== null && Math.hypot(joy.dx, joy.dy) > .25) { mx = joy.dx; my = joy.dy; }
  else if (!mx && !my && typeof holdDir === 'function') { const h = holdDir(); if (h) { [mx, my] = h; } } // telefonda basılı tutunca parmağı takip et
  if (mx || my) me.walk = null; else if (me.walk) [mx, my] = walkStep();
  const L = Math.hypot(mx, my);
  me.moving = L > 0 && !dlg && !fade.dir && !anyModalOpen() && !chatOpen && !me.faint && !fishGame && !(me.emote && (me.emote.k === 'carried' || me.emote.k === 'arm' || me.emote.k === 'passout'));
  if (me.emote && ((me.moving && !EMOTES[me.emote.k].keep) || (EMOTES[me.emote.k].dur && Date.now() - me.emote.t > EMOTES[me.emote.k].dur))) { if (me.emote.seat && me.sitFrom) { if (!me.sitFrom.map || me.sitFrom.map === me.map) { me.x = me.sitFrom.x; me.y = me.sitFrom.y; } me.sitFrom = null; } me.emote = null; }
  // oturma başka bir ifadeyle kesildiyse kalkış noktasına dön (taburenin içinde kalmasın)
  if (me.sitFrom && !(me.emote && me.emote.seat)) { if (me.sitFrom.map === me.map) { me.x = me.sitFrom.x; me.y = me.sitFrom.y; } me.sitFrom = null; }
  if (me.faint) {
    const alone = role === 'host' && !Object.keys(others).length, waited = Date.now() - faintT;
    if (alone && waited > 4000 && !me.docCalled) { me.docCalled = 1; act({ k: 'doctor' }); }
    if (!alone && waited > 20000) $('faintDoc').classList.remove('hidden');
  } else me.docCalled = 0;
  if (me.moving) {
    if (me.sleep) { me.sleep = false; $('sleepBox').classList.add('hidden'); }
    if (fish) { fish = null; toast('Olta toplandı'); }
    const sp = 4.2 * (1 + gearStats().spd + buffSpd()) * Math.min(1, L) * (typeof runMul === 'function' ? runMul() : 1) * dt; mx /= L; my /= L;
    if (drunk()) { const a = Math.sin(performance.now() / 280) * .75, c = Math.cos(a), s2 = Math.sin(a); [mx, my] = [mx * c - my * s2, mx * s2 + my * c]; }
    me.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 1 : 2) : (my < 0 ? 3 : 0);
    const nx = me.x + mx * sp, ny = me.y + my * sp;
    const stuck = collides(me.x, me.y); // katı bir karenin içinde kaldıysa dışarı çıkabilsin
    if (stuck || !collides(nx, me.y)) me.x = nx;
    if (stuck || !collides(me.x, ny)) me.y = ny;
    me.anim += dt * 8;
    { const fr = Math.floor(me.anim); if (fr !== me._st && fr % 2 === 1) { me._st = fr; sfx('step_' + surfaceAt(me.map, me.x, me.y), .7); } }
    checkWarp();
  }
  // yerdeki eşyaları topla
  for (const d of W.drops) if ((d.map || 'farm') === me.map && !pickPending[d.id] && Math.abs(me.x - d.x) < .6 && Math.abs(me.y - d.y) < .6 && canFit(d.item, d.n || 1)) { pickPending[d.id] = 1; act({ k: 'pickup', id: d.id }); }
  if (fish && fish.st !== 'game') { fish.t -= dt; if (fish.t <= 0) { if (fish.st === 'cast') { fish.st = 'wait'; fish.t = fish.wait; sfx('plop'); splash(fish.x + .5, fish.y + .5, 8); } else if (fish.st === 'wait') { fish.st = 'bite'; fish.t = 1.6 + (fish.lv || 0) * .3; vibrate(80); sfx('bite'); splash(fish.x + .5, fish.y + .5, 5); } else { toast('Balık kaçtı! 🐟💨'); fish = null; } } }
  const k = Math.min(1, dt * 12), lerp = o => { o.rx = (o.rx ?? o.x) + (o.x - (o.rx ?? o.x)) * k; o.ry = (o.ry ?? o.y) + (o.y - (o.ry ?? o.y)) * k; };
  for (const o of Object.values(others)) { lerp(o); if (o.moving) { o.anim = (o.anim || 0) + dt * 8; const fr = Math.floor(o.anim); if (fr !== o._st && fr % 2 === 1) { o._st = fr; sfx('step_' + surfaceAt(o.map, o.x, o.y), .5, o.x, o.y, o.map); } } }
  ambientTick(dt);
  if (role === 'host') hostUpdate(dt);
  for (const a of W.animals) lerp(a);
  for (const l of Object.values(W.mons || {})) for (const mo of l) lerp(mo);
  for (const s of Object.values(W.npcs)) { lerp(s); if (s.moving) s.anim = (s.anim || 0) + dt * 7; }
  if (role === 'guest' && hostConn && hostConn.open && (sendT -= dt) <= 0) { sendT = .08; hostConn.send({ t: 'p', p: pubMe() }); }
  // HUD yazıları yalnızca değişince yazılır (emoji→piksel simge dönüştürücüsüyle her karede çekişip telefonda kasma yapıyordu)
  const hud = HUD_LAST, dS = SEASONS[seasonOf(W.day)].e + ' ' + ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][(W.day - 1) % 7] + '. ' + seasonDay(W.day), tS = (WEATHER[W.weather || 'sun'].e) + ' ' + fmtTime(W.time), mS = fmtTL(W.money);
  if (hud.d !== dS) { hud.d = dS; $('dayV').textContent = dS; }
  if (hud.t !== tS) { hud.t = tS; $('timeV').textContent = tS; }
  if (hud.m !== mS) { hud.m = mS; $('moneyV').textContent = mS; $('shopMoney').textContent = mS; $('smithMoney').textContent = mS; }
  $('energyFill').style.height = (energy / ENERGYMAX * 100) + '%'; $('hpFill').style.height = (me.hp / HPMAX * 100) + '%';
  sel = selId(); const a = ctxAction().e; if (a !== lastAct) { $('actBtn').textContent = a; lastAct = a; }
}
const HUD_LAST = {};
function hostUpdate(dt) {
  W.time += dt * 10 / 7;
  npcUpdate(dt);
  monsterUpdate(dt);
  for (const a of W.animals) {
    if (a.wait > 0) { a.mv = 0; a.wait -= dt; if (a.wait <= 0) { const pen = roamOf(a.k, a); a.tx = ri(pen.x0, pen.x1) + .5; a.ty = ri(pen.y0, pen.y1) + .5; } continue; }
    const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), sp = ((ANIMALS[a.k] || ANIMALS.chicken).sp) * dt;
    if (d < sp || !(d > 0)) { a.wait = 1 + Math.random() * 4; a.mv = 0; continue; }
    a.x += dx / d * sp; a.y += dy / d * sp; a.mv = 1; if (Math.abs(dx) > .05) a.dir = dx < 0 ? 1 : 2;
  }
  const players = [me, ...Object.values(others)];
  if (W.time >= DAY_END) { W.time = DAY_END; hostUpdate.po = hostUpdate.po || Date.now(); if (Date.now() - hostUpdate.po > 3000) { hostUpdate.po = 0; hostNewDay(); } }
  else if (players.every(p => p.sleep)) hostNewDay();
  if ((sendT -= dt) <= 0 && conns.length) {
    sendT = .08;
    broadcast({ t: 'ps', time: W.time, money: W.money, wx: W.weather, wt: W.tomorrow,
      ps: players.map(p => p === me ? pubMe() : { id: p.id, name: p.name, look: p.look, map: p.map, x: p.x, y: p.y, dir: p.dir, moving: p.moving, sleep: p.sleep, tool: p.tool, tlv: p.tlv, sw: p.sw, emote: p.emote, faint: p.faint, fb: p.fb, cb: p.cb, gl: p.gl, hp: p.hp, bd: p.bd, iv: p.iv ? 1 : 0 }),
      an: W.animals.map(a => [a.id, a.x, a.y, a.dir, a.h || 0, a.in ? 1 : 0, a.mood ?? 60, a.mv ? 1 : 0]),
      np: Object.entries(W.npcs).map(([id, s]) => [id, s.map, s.x, s.y, s.dir, s.moving, s.work || 0, s.vs || 0]),
      mo: Object.entries(W.mons || {}).flatMap(([map, l]) => l.map(o => [map, o.id, o.k, o.tier, o.x, o.y, o.hp, o.max, o.hit || 0, o.st === 'wind' ? 1 : 0, o.lh || 0, o.lc || 0, o.el || 0])),
      pr: Object.entries(W.proj || {}).flatMap(([map, l]) => l.map(q => [map, q.id, q.k, q.x, q.y, q.vx, q.vy])) });
  }
  if (dirty && (wT -= dt) <= 0) flushWorld();
  if ((saveT -= dt) <= 0) { saveT = 20; saveWorld(); }
}
function flushWorld() {
  if (!dirty) return;
  wT = .1; dirty = false;
  if (conns.length) broadcast({ t: 'w', w: { day: W.day, money: W.money, bin: W.bin, binItems: W.binItems, soil: W.soil, objs: W.objs, drops: W.drops, friend: W.friend, wish: W.wish, market: W.market, quota: W.quota, econ: W.econ, houseLvl: W.houseLvl, rugs: W.rugs, clues: W.clues, gifted: W.gifted, romDay: W.romDay, fishC: W.fishC, festEv: W.festEv, pfrTog: W.pfrTog, built: W.built, build: W.build, silo: W.silo, hunt: W.hunt, hev: W.hev, trough: W.trough, legend: W.legend, bossDead: W.bossDead, poi: W.poi, arcHi: W.arcHi, arcTop: W.arcTop, plotPos: W.plotPos, pfr: W.pfr, pfrToday: W.pfrToday, pfrDays: W.pfrDays, plooks: W.plooks, rel: W.rel, couples: W.couples, story: W.story, stats: W.stats, deepest: W.deepest, talked: W.talked, cc: W.cc, unlock: W.unlock, ccFinal: W.ccFinal, felled: W.felled, weather: W.weather, tomorrow: W.tomorrow, animals: W.animals.map(a => ({ id: a.id, k: a.k, x: a.x, y: a.y, fed: a.fed, dir: a.dir, name: a.name })) } });
}

// ---------- Döngü ----------
let last = performance.now();
let frameErrN = 0, frameErrLast = '';
function frameErr(e) {
  frameErrN++; const msg = String(e && e.message || e);
  if (msg !== frameErrLast) { frameErrLast = msg; console.error('[Yeşiltepe] kare hatası:', e); }
  // yarıda kalan çizimin açık bıraktığı save() katmanlarını ve saydamlık/karışım ayarını geri al: sonraki kareler bozuk görünmesin
  try { if (typeof ctx !== 'undefined' && ctx) { for (let i = 0; i < 16; i++) ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } } catch (e2) { }
  if (frameErrN === 1 || frameErrN % 600 === 0) { try { saveWorld(); toast('⚠️ Küçük bir hata oldu, oyun kaydedildi ve devam ediyor.'); } catch (e2) { } }
}
function frame(t) {
  // telefonda 90/120 Hz ekranlarda saniyede ~60 kareye sabitle (çift iş yapılmasın)
  // yalnızca 100 Hz üstü ekranlarda (120/144 Hz) her ikinci kare çizilir: sayaçla, eşit aralıkla (zamana bakan eski sınırlayıcı 60/90 Hz'te kare düşürüp titretiyordu)
  if (frame.pt) { const iv = t - frame.pt; if (iv > 2 && iv < 50) frame.iv = frame.iv ? frame.iv * .95 + iv * .05 : iv; } frame.pt = t;
  if (typeof IS_TOUCH !== 'undefined' && IS_TOUCH && frame.iv && frame.iv < 9.5 && (frame.odd = !frame.odd)) { requestAnimationFrame(frame); return; }
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  // tek karelik bir hata oyunu dondurmasın: döngü her durumda sürer
  try { if (running && W) { update(dt); render(dt); if (typeof ctxReset === 'function') ctxReset(); } } catch (e) { frameErr(e); }
  requestAnimationFrame(frame);
}
setInterval(() => {
  const t = performance.now();
  if (!running || !W || t - last < 200) return;
  const dt = Math.min(.25, (t - last) / 1000); last = t;
  update(dt);
  if (fade.dir) { if (fade.dir === 1 && fade.cb) { const cb = fade.cb; fade.cb = null; cb(); } fade.dir = 0; fade.a = 0; }
}, 100);
addEventListener('visibilitychange', () => { if (document.hidden) saveWorld(); });
addEventListener('pagehide', saveWorld);

initGfx(); resize(); initUI(); initTitle(); initControls(); orientCheck();
requestAnimationFrame(frame);
