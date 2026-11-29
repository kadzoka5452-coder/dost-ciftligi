'use strict';
/* =========================================================
   Maden 2.0: pirinç asansör paneli ve yeniden çizilmiş
   iniş/çıkış merdivenleri
   ========================================================= */
openElevator = function () {
  const M = $('liftModal'), card = M.querySelector('.card'); card.classList.add('lift2');
  const deep = W.deepest || 0, max = MINE_MAX, here = (MAPS[me.map] && MAPS[me.map].mine) || 0;
  const stops = [1]; for (let n = 5; n <= max; n += 5) stops.push(n);
  card.innerHTML = `<div class="lfHead"><div class="lfLamp"></div><h2>🛗 Maden Asansörü</h2><button class="pzX" id="lfX">✕</button></div>
    <div class="lfGauge"><div class="lfBar"><i style="height:${Math.min(100, deep / max * 100)}%"></i><b style="bottom:${Math.min(100, deep / max * 100)}%">${deep}</b></div>
      <div class="lfInfo"><div class="lfBig">${deep ? deep + '. kat' : 'Henüz inmedin'}</div><small>En derin noktan · ${max} kat var</small>
      <div class="lfLeg"><span><i class="ok"></i>Açık durak</span><span><i class="lock"></i>Kilitli</span><span>💀 Boss + sandık</span></div></div></div>
    <div class="lfPanel" id="lfPanel"></div>
    <p class="lfNote">${deep ? 'Her 5 katta bir yeni asansör durağı açılır. Merdivenleri bulmak için taşları kır.' : 'Merdivenden ya da buradan 1. kata in.'}</p>`;
  const P = $('lfPanel');
  for (const n of stops) {
    const open = n === 1 || n <= deep, b = document.createElement('button');
    b.className = 'lfBtn' + (open ? '' : ' lock') + (n === here ? ' here' : '');
    b.innerHTML = `<span>${n}</span><small>${n === 1 ? 'Giriş' : n === max ? 'Dip' : '💀'}</small>`;
    b.disabled = !open; b.title = open ? `${n}. kata in` : `${n}. kata ulaşınca açılır`;
    b.onclick = () => { if (!open) return; sfx('click', .5); M.classList.add('hidden'); goMine(n); };
    P.appendChild(b);
  }
  $('lfX').onclick = () => M.classList.add('hidden');
  M.classList.remove('hidden');
};
function mineSprites() {
  // aşağı inen merdiven: taş kenarlı karanlık kuyu
  SPR.mladder = mk(16, 16, g => {
    sR(g, 0, 1, 16, 15, '#4a4038'); for (const [x, y] of [[0, 1], [5, 0], [11, 1], [0, 12], [12, 12]]) { sR(g, x, y, 5, 3, '#7a6e60'); sR(g, x, y, 4, 1, '#9a8e7e'); }
    sR(g, 2, 3, 12, 11, '#0c0806'); sR(g, 3, 4, 10, 2, '#1e1610');
    sR(g, 4, 3, 1.6, 11, '#a8703c'); sR(g, 10.4, 3, 1.6, 11, '#a8703c'); sR(g, 4, 3, .6, 11, '#d09a5a'); sR(g, 10.4, 3, .6, 11, '#d09a5a');
    for (let y = 5, k = 0; y < 14; y += 3, k++) { g.globalAlpha = 1 - k * .22; sR(g, 4.5, y, 7, 1.3, '#c48a52'); sR(g, 4.5, y + 1.3, 7, .5, '#6e4220'); } g.globalAlpha = 1;
    g.globalAlpha = .5; sR(g, 2, 10, 12, 4, '#000'); g.globalAlpha = 1;
  }, null);
  // yukarı çıkan merdiven: ışık süzülen tavan ağzı
  SPR.mladderUp = mk(16, 22, g => {
    g.globalAlpha = .35; sP(g, [2, 0, 14, 0, 16, 22, 0, 22], '#fff2c0'); g.globalAlpha = 1;
    sR(g, 3.6, 0, 2, 22, '#a8703c'); sR(g, 10.4, 0, 2, 22, '#a8703c'); sR(g, 3.6, 0, .7, 22, '#d8a066'); sR(g, 10.4, 0, .7, 22, '#d8a066');
    for (let y = 2; y < 22; y += 4) { sR(g, 4.5, y, 7.4, 1.5, '#c48a52'); sR(g, 4.5, y, 7.4, .5, '#e0b07a'); sR(g, 4.5, y + 1.5, 7.4, .5, '#6e4220'); }
    sR(g, 3, 20, 4, 2, '#5a4a3a'); sR(g, 9.8, 20, 4, 2, '#5a4a3a');
  });
}
const _hiIconsM = hiIcons;
hiIcons = function () { _hiIconsM(); try { mineSprites(); } catch (e) { console.error(e); } };
