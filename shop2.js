'use strict';
/* =========================================================
   Dükkân pencereleri 2.0: satırlardaki "Ad — 120 ₺" başlıklarını
   ad + fiyat etiketine ayırır; yetmeyen parayı kırmızı gösterir.
   Bütün dükkânlar (köy dükkânı, demirci, han, atölye, avcı) için.
   ========================================================= */
(function shop2() {
  const SHOPS = ['shop', 'smithModal', 'innModal', 'buildModal', 'hunterModal', 'marketModal', 'cookModal'];
  const fix = row => {
    if (row.dataset.s2) return; row.dataset.s2 = 1;
    const b = row.querySelector('.info > b'); if (!b) return;
    const m = b.textContent.match(/^(.*?)\s*[—–-]\s*([\d.,]+\s*₺)\s*$/);
    if (m) { b.innerHTML = ''; const nm = document.createElement('span'); nm.textContent = m[1]; const pr = document.createElement('span'); pr.className = 'prTag'; pr.textContent = m[2]; b.append(nm, pr); const v = +m[2].replace(/[^\d]/g, ''); if (typeof W !== 'undefined' && W && v > W.money) pr.classList.add('no'); }
    row.querySelectorAll('button').forEach(bt => { if (/^(Al|Satın al|Ye|Yükselt|Sipariş|Yaptır|Pişir|Buy|Eat|Upgrade|Order|Build|Cook)/.test(bt.textContent.trim())) bt.classList.add('buyB'); });
  };
  const scan = root => root.querySelectorAll && root.querySelectorAll('.shopRow').forEach(fix);
  const mo = new MutationObserver(list => { for (const r of list) for (const n of r.addedNodes) if (n.nodeType === 1) { if (n.classList.contains('shopRow')) fix(n); else scan(n); } });
  const hook = () => { for (const id of SHOPS) { const el = document.getElementById(id); if (el && !el.dataset.s2o) { el.dataset.s2o = 1; el.classList.add('shop2'); mo.observe(el, { childList: true, subtree: true }); scan(el); } } };
  // pencere sonradan oluşturulduğunda boyanmadan önce yakala (eski görünüm bir an bile görünmesin)
  hook(); new MutationObserver(list => { for (const r of list) for (const n of r.addedNodes) if (n.nodeType === 1 && (SHOPS.includes(n.id) || n.querySelector && n.querySelector(SHOPS.map(i => '#' + i).join(',')))) { hook(); return; } }).observe(document.body, { childList: true });
  setInterval(hook, 1500);
})();
