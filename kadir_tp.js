'use strict';
/* =========================================================
   Kadir'e özel: haritada diğer oyuncuları görür ve gölgeyle ışınlanır
   - Haritada (dünya haritası ve köşedeki küçük harita) herkesin yeri
     görünür. Saklambaç ve ebelemece sırasında kapalıdır.
   - Haritadaki "🌑 Işınlan" ile canının %25'ini verip gölge formuna
     bürünür, seçtiği oyuncunun arkasında belirir ve normale döner.
     3 dakikada bir kullanılabilir.
   ========================================================= */
const KP = { at: 0, cdKey: () => 'dc_kptp_' + ((W && W.code) || 'x') };
const KP_CD = 180000, KP_COST = .25, KP_RISE = 450, KP_FADE = 900;
const kpIsK = () => typeof isKadir === 'function' && typeof me !== 'undefined' && me && isKadir(me.name);
const kpGame = () => (typeof HS !== 'undefined' && HS) || (typeof TG !== 'undefined' && TG);
const kpLast = () => { try { return +localStorage.getItem(KP.cdKey()) || 0; } catch (e) { return 0; } };
const kpLeft = () => Math.max(0, KP_CD - (Date.now() - kpLast()));
// ışınlanma sırasında gölge seviyesi (bond.js bunu bd.s ile herkese yayar)
function kpShadow() {
  if (!KP.at) return 0; const u = performance.now() - KP.at;
  if (u < KP_RISE) return u / KP_RISE;
  if (u < KP_RISE + 250) return 1;
  if (u < KP_RISE + 250 + KP_FADE) return 1 - (u - KP_RISE - 250) / KP_FADE;
  KP.at = 0; return 0;
}

// ---- haritada diğer oyuncular ----
const _markersKP = markers;
markers = function () {
  const r = _markersKP();
  if (!kpIsK() || kpGame()) return r;
  for (const o of Object.values(others)) if (o && o.map && MAPS[o.map]) r.push({ p: o, c: typeof isMehlika === 'function' && isMehlika(o.name) ? '#ffd27a' : '#c08aff' });
  return r;
};

// ---- ışınlanma ----
function kpSpot(o) {
  const d = DIRS[o.dir || 0] || [0, 1], tries = [[-d[0], -d[1]], [d[1], d[0]], [-d[1], -d[0]], [d[0], d[1]]];
  for (const [ax, ay] of tries) for (const r of [.9, 1.3, .6]) { const x = o.x + ax * r, y = o.y + ay * r; if (!collides(x, y)) return [x, y]; }
  return [o.x, o.y];
}
function kpTeleport(id) {
  const o = others[id];
  if (!kpIsK() || !o || !o.map) return;
  if (me.faint || (typeof storyPlaying !== 'undefined' && storyPlaying) || fade.dir) return;
  if (kpGame()) return toast('🌑 Oyun sırasında ışınlanamazsın.');
  const left = kpLeft(); if (left > 0) return toast(`🌑 Gölgen dinleniyor: ${Math.ceil(left / 1000)} sn`);
  const cost = Math.round(HPMAX * KP_COST); if (me.hp <= cost) return toast('🌑 Canın yetmiyor (en az %26 can gerekli).');
  $('worldMap').classList.add('hidden');
  me.hp -= cost; me.emote = null; me.sleep = false; fish = null;
  try { localStorage.setItem(KP.cdKey(), String(Date.now())); } catch (e) { }
  KP.at = performance.now(); sfx('whoosh'); vibrate && vibrate(40);
  if (typeof BOND !== 'undefined') BOND.fx.push({ t: 'burst', map: me.map, x: me.x, y: me.y, at: performance.now() + KP_RISE - 200 });
  setTimeout(() => {
    const p = others[id]; if (!p || !p.map) { KP.at = 0; return; }
    if (p.map.startsWith('mine_') && !MAPS[p.map]) { const n = +p.map.split('_')[1]; if (n > 0) { buildMineFloor(n); act({ k: 'mineEnter', n }); } }
    if (!MAPS[p.map]) { KP.at = 0; return toast('🌑 Gölgen oraya ulaşamadı.'); }
    me.map = p.map; const [x, y] = kpSpot(p); me.x = x; me.y = y;
    me.dir = Math.abs(p.x - x) > Math.abs(p.y - y) ? (p.x < x ? 1 : 2) : (p.y < y ? 3 : 0);
    camX = null; particles.length = 0; if (typeof refreshEditBtn === 'function') refreshEditBtn(); showMapName();
    if (typeof BOND !== 'undefined') BOND.fx.push({ t: 'burst', map: me.map, x: me.x, y: me.y, at: performance.now() });
    sfx('swish'); if (typeof shake === 'function') shake(2);
    toast(`🌑 Gölgeyle ${p.name}'in arkasında belirdin! (-${cost} can)`);
  }, KP_RISE);
}

// ---- harita penceresindeki seçenek ----
function kpButtons() {
  const wm = $('worldMap'); if (!wm) return; let box = $('kpTp');
  if (!kpIsK()) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement('div'); box.id = 'kpTp'; box.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;margin:4px 0 6px;padding:6px 8px;border-radius:9px;background:rgba(20,6,30,.75);border:1px solid rgba(190,120,255,.6);flex:0 0 auto'; }
  // haritanın üstünde, başlığın hemen altında dursun (altta kalınca küçük ekranlarda görünmüyordu)
  const head = wm.querySelector('.wmHead') || wm.querySelector('h2'), frame = wm.querySelector('.wmFrame') || wm.querySelector('.wmWrap');
  if (head && head.nextSibling !== box) head.after(box); else if (!head && frame && frame.previousSibling !== box) frame.before(box);
  const left = kpLeft(), list = Object.values(others).filter(o => o && o.map), game = kpGame(), cost = Math.round(HPMAX * KP_COST);
  box.innerHTML = `<b style="color:#e0c8ff">🌑 Işınlan</b><small style="opacity:.8">(-%25 can · 3 dk'da bir)</small>`;
  if (!list.length) { box.insertAdjacentHTML('beforeend', '<small style="opacity:.8">Oyunda başka oyuncu yok</small>'); return; }
  for (const o of list) {
    const b = document.createElement('button'); const where = MAPS[o.map] ? MAPS[o.map].name : '';
    b.textContent = left > 0 ? `⏳ ${o.name} (${Math.ceil(left / 1000)} sn)` : `🌑 ${o.name}${where ? ' · ' + where : ''}`;
    b.disabled = left > 0 || !!game || me.hp <= cost || me.faint;
    b.title = game ? 'Oyun sırasında kullanılamaz' : me.hp <= cost ? 'Canın yetmiyor' : '';
    b.style.cssText = 'background:#2a1238;color:#f0e0ff;border:1px solid #8a5ac8;border-radius:7px;padding:4px 9px;font:inherit;cursor:pointer';
    b.onclick = () => kpTeleport(o.id); box.appendChild(b);
  }
}
const _openWorldMapKP = openWorldMap;
openWorldMap = function () { const r = _openWorldMapKP.apply(this, arguments); try { kpButtons(); } catch (e) { } return r; };
// harita açıkken geri sayım ve oyuncu listesi güncel kalsın
setInterval(() => { try { const wm = $('worldMap'); if (wm && !wm.classList.contains('hidden')) kpButtons(); } catch (e) { } }, 1000);
