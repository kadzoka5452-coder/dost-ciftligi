'use strict';
/* =========================================================
   Karakter tasarımı ve Yapımcı penceresi 2.0 (HUD teması)
   ========================================================= */
(function creator2() {
  const $ = id => document.getElementById(id);
  // ---------- karakter tasarımı ----------
  const card = document.querySelector('#creator .card');
  if (card && !card.classList.contains('cr2')) {
    card.classList.add('cr2');
    const t = $('crTitle'), head = document.createElement('div'); head.className = 'cr2Head';
    t.parentNode.insertBefore(head, t); head.appendChild(t); t.innerHTML = '✨ Karakterini Tasarla';
    const sub = document.createElement('div'); sub.className = 'cr2Sub'; sub.textContent = 'Yüzünü, saçını ve kıyafetini seç. Önizleme kendi kendine döner.'; head.appendChild(sub);
    $('crOk').innerHTML = '✔ Kaydet ve devam et';
  }
  // ---------- yapımcı ----------
  const cc = document.querySelector('#credits .credCard');
  if (cc && !cc.classList.contains('cred2')) {
    cc.classList.add('cred2'); const close = $('credClose');
    cc.innerHTML = `<div class="cdSky"><div class="cdSun"></div><div class="cdHill a"></div><div class="cdHill b"></div><div class="cdLeaf">🌿</div></div>
      <h2 class="cdTitle">Yeşiltepe</h2><div class="cdTag">Arkadaşınla birlikte oynanan bir çiftlik hikâyesi</div>
      <div class="cdBlock"><div class="cdRole">Yapım, tasarım ve geliştirme</div><div class="cdStudio"><span>🎮</span>KadirGameStudio</div></div>
      <div class="cdGrid"><div><b>🌾</b><span>160+ ekin</span></div><div><b>🧑‍🌾</b><span>Yaşayan köy</span></div><div><b>🕯️</b><span>Gizemli hikâye</span></div><div><b>🤝</b><span>Online ortak oyun</span></div></div>
      <div class="cdBlock"><div class="cdRole">Teşekkürler</div><p>Bu çiftlikte birlikte ekip biçen, balık tutan ve halay çeken herkese 💚</p></div>
      <div class="cdVer">Sürüm 3.0 · HTML5 Canvas</div>`;
    close.className = 'cdClose'; close.textContent = 'Kapat'; cc.appendChild(close);
    $('credits').addEventListener('pointerdown', e => { if (e.target.id === 'credits') $('credits').classList.add('hidden'); });
  }
})();
// önizleme sahnesi: gökyüzü, tepeler, çimen ve kaide
drawCreatorPreview = function () {
  const c = $('crPrev'), g = c.getContext('2d'), W2 = c.width, H2 = c.height; g.imageSmoothingEnabled = false;
  const sky = g.createLinearGradient(0, 0, 0, H2 * .7); sky.addColorStop(0, '#7cc4ec'); sky.addColorStop(1, '#d4f0fc'); g.fillStyle = sky; g.fillRect(0, 0, W2, H2);
  g.fillStyle = '#fff4b0'; g.beginPath(); g.arc(W2 - 18, 18, 9, 0, 7); g.fill(); g.fillStyle = 'rgba(255,244,176,.35)'; g.beginPath(); g.arc(W2 - 18, 18, 14, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; for (const [x, y] of [[14, 22], [24, 20], [34, 23]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  g.fillStyle = '#8fc870'; g.beginPath(); g.ellipse(20, 112, 50, 22, 0, 0, 7); g.fill(); g.fillStyle = '#7ab85a'; g.beginPath(); g.ellipse(84, 116, 46, 20, 0, 0, 7); g.fill();
  g.fillStyle = '#5aa83e'; g.fillRect(0, 112, W2, H2 - 112); g.fillStyle = '#6abf4a'; g.fillRect(0, 112, W2, 3);
  g.fillStyle = '#4a9a32'; for (let i = 0; i < 14; i++) { const x = (i * 37) % W2, y = 118 + (i * 13) % 22; g.fillRect(x, y, 1, 3); g.fillRect(x + 2, y + 1, 1, 2); }
  g.fillStyle = '#c8945a'; g.beginPath(); g.ellipse(48, 128, 26, 7, 0, 0, 7); g.fill(); g.fillStyle = '#e0b07a'; g.beginPath(); g.ellipse(48, 126.5, 26, 6, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(48, 126, 16, 4, 0, 0, 7); g.fill();
  g.drawImage(charSpr(crLook, crDir, 0), 0, 0, 32, 48, 8, 4, 80, 120);
};
