'use strict';
/* =========================================================
   Karakter tasarım ekranı: sekmeli (Yüz · Saç · Kıyafet),
   göz ve ağız şekilleri yüz önizlemeleriyle, büyük dönebilen
   önizleme ve rastgele karakter düğmesi
   ========================================================= */
const EYE_ST = [['normal', 'Normal'], ['round', 'Kocaman'], ['cute', 'Parlak'], ['sharp', 'Keskin'], ['sleepy', 'Uykulu'], ['tired', 'Yorgun'], ['happy', 'Mutlu'], ['wink', 'Göz kırp'], ['dot', 'Nokta']];
const MOUTH_ST = [['smile', 'Gülümseme'], ['grin', 'Sırıtma'], ['teeth', 'Kocaman gülüş'], ['cat', 'Kedi ağzı'], ['flat', 'Düz'], ['smirk', 'Yan gülüş'], ['pout', 'Büzük'], ['o', 'Şaşkın'], ['tongue', 'Dil'], ['sad', 'Üzgün']];
const BROWS = [[null, 'Normal'], ['thin', 'İnce'], ['thick', 'Kalın'], ['angry', 'Çatık'], ['worried', 'Endişeli']];
const TOPS = [['hoodie', 'Kapüşonlu'], ['tshirt', 'Tişört'], ['stripes', 'Çizgili'], ['sweater', 'Kazak'], ['jacket', 'Ceket'], ['vest', 'Yelek'], ['overalls', 'Bahçıvan tulumu']];
const TOP2 = ['#f6f0e2', '#111111', '#e74c3c', '#3498db', '#f4d03f', '#6a8a3a', '#e84393', '#8a5a2e', '#2c3e50', '#f39c12'];
let crTab = 'face', crSpinHold = 0;
const FACE_CACHE = {};
function facePreview(look) {
  const key = JSON.stringify(look); if (FACE_CACHE[key]) return FACE_CACHE[key];
  const c = cnv(40, 40), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#f6e3bd'; g.fillRect(0, 0, 40, 40);
  g.drawImage(charSpr(look, 0, 0), 8, 9, 16, 15, 1, 2, 38, 36); return FACE_CACHE[key] = c.toDataURL();
}
buildCreator = function () {
  const R = $('crRows'); R.innerHTML = '';
  // sekmeler
  const tabs = document.createElement('div'); tabs.className = 'crTabs';
  for (const [k, t] of [['face', '👤 Yüz'], ['hair', '💇 Saç'], ['wear', '👕 Kıyafet']]) { const b = document.createElement('button'); b.textContent = t; b.className = crTab === k ? 'on' : ''; b.onclick = () => { crTab = k; buildCreator(); }; tabs.appendChild(b); }
  R.appendChild(tabs);
  const box = document.createElement('div'); box.className = 'crBox'; R.appendChild(box);
  const sec = (label, el) => { const d = document.createElement('div'); d.className = 'crSec'; d.innerHTML = `<div class="lbl">${label}</div>`; d.appendChild(el); box.appendChild(d); };
  const set = (key, v) => { crLook[key] = v; buildCreator(); };
  const sw = (list, key) => { const d = document.createElement('div'); d.className = 'sw'; for (const c of list) { const b = document.createElement('button'); b.className = 'col' + (crLook[key] === c ? ' sel' : ''); b.style.background = c || 'repeating-linear-gradient(45deg,#ddd 0 4px,#fff 4px 8px)'; b.onclick = () => set(key, c); d.appendChild(b); } return d; };
  const chips = (list, key, face) => { const d = document.createElement('div'); d.className = 'chips' + (face ? ' faces' : ''); for (const [v, t] of list) { const b = document.createElement('button'); b.className = (crLook[key] ?? list[0][0]) === v ? 'on' : ''; b.innerHTML = face ? `<img src="${facePreview({ ...crLook, hat: null, [key]: v })}"><span>${t}</span>` : t; b.onclick = () => { if (key === 'g' && v === 'f' && crLook.hs === 'short') crLook.hs = 'long'; set(key, v); }; d.appendChild(b); } return d; };
  if (crTab === 'face') {
    sec('Cinsiyet', chips([['m', '👦 Erkek'], ['f', '👧 Kadın']], 'g'));
    sec('Ten rengi', sw(SKINS, 'skin'));
    sec('Göz şekli', chips(EYE_ST, 'es', true));
    sec('Göz rengi', sw(EYES, 'eye'));
    sec('Ağız', chips(MOUTH_ST, 'ms', true));
    sec('Kaşlar', chips(BROWS, 'brow', true));
    sec('Yüz detayı', chips([[false, 'Yok'], [true, 'Çiller']], 'frk', true));
    sec('Allık', chips([[false, 'Yok'], [true, 'Pembe yanak']], 'blush', true));
    sec('Sakal / bıyık', chips(BEARDS, 'beard'));
    sec('Gözlük', chips(GLASSES, 'glasses'));
  } else if (crTab === 'hair') {
    sec('Saç modeli', chips(HSTY, 'hs', true));
    sec('Saç rengi', sw(HAIRC, 'hair'));
  } else {
    sec('Üst tipi', chips(TOPS, 'top'));
    sec('Üst rengi', sw(CLOTH, 'shirt'));
    if (['stripes', 'jacket', 'vest'].includes(crLook.top)) sec(crLook.top === 'stripes' ? 'Çizgi rengi' : crLook.top === 'jacket' ? 'İç tişört rengi' : 'Yelek rengi', sw(TOP2, 'top2'));
    sec('Alt', chips([[false, '👖 Pantolon'], [true, '👗 Etek']], 'dress'));
    sec('Alt rengi', sw(PANTC, 'pants'));
    sec('Şapka', chips(HATS, 'hat'));
    if (crLook.hat && crLook.hat !== 'flower') sec(crLook.hat === 'scarf' ? 'Eşarp rengi' : 'Şapka rengi', sw(HATC, 'hatCol'));
  }
  crPrevTools(); drawCreatorPreview();
};
// önizleme altında döndürme ve rastgele düğmeleri
function crPrevTools() {
  let t = $('crTools'); if (t) return;
  t = document.createElement('div'); t.id = 'crTools';
  const mk2 = (txt, fn, title) => { const b = document.createElement('button'); b.textContent = txt; b.title = title || ''; b.onclick = fn; t.appendChild(b); };
  const turn = d => { const o = [0, 2, 3, 1]; crDir = o[(o.indexOf(crDir) + d + 4) % 4]; crSpinHold = Date.now() + 5000; drawCreatorPreview(); };
  mk2('⟲', () => turn(-1), 'Döndür'); mk2('🎲', crRandom, 'Rastgele'); mk2('⟳', () => turn(1), 'Döndür');
  const cv = $('crPrev'), wrap = document.createElement('div'); wrap.className = 'crPrevWrap'; cv.parentNode.insertBefore(wrap, cv); wrap.append(cv, t);
}
function crRandom() {
  const p = a => a[Math.floor(Math.random() * a.length)];
  const g = Math.random() < .5 ? 'm' : 'f';
  Object.assign(crLook, { g, skin: p(SKINS), hair: p(HAIRC), eye: p(EYES), es: p(EYE_ST)[0], ms: p(MOUTH_ST.slice(0, 5))[0], hs: p(HSTY)[0], shirt: p(CLOTH), top: p(TOPS)[0], top2: p(TOP2), brow: p(BROWS)[0], frk: Math.random() < .25, blush: Math.random() < .25, pants: p(PANTC), dress: g === 'f' && Math.random() < .4, hat: Math.random() < .5 ? null : p(HATS)[0], hatCol: p(HATC.filter(Boolean)), beard: g === 'm' && Math.random() < .35 ? p(BEARDS)[0] : null, glasses: Math.random() < .2 ? p(GLASSES)[0] : null });
  sfx('pickup'); buildCreator();
}
