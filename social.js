'use strict';
/* =========================================================
   Çantada "İlişkiler" sekmesi: köylülerle kalp seviyeleri,
   bugün konuşma / hediye durumu, istekler, sevdikleri
   ========================================================= */
const PORTRAIT = {};
function portraitURL(id) {
  if (PORTRAIT[id]) return PORTRAIT[id];
  const c = cnv(48, 48), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.fillStyle = '#cfe9f7'; g.fillRect(0, 0, 48, 48); g.fillStyle = '#9fd17a'; g.fillRect(0, 38, 48, 10);
  g.drawImage(charSpr(NPCS[id].look, 0, 0), 0, 0, 32, 34, 0, 0, 48, 51);
  return PORTRAIT[id] = c.toDataURL();
}
let frOpen = null;
function renderFriendsTab() {
  const P = $('frPane'); if (!P) return;
  const fr = (W.friend && W.friend[me.name]) || {}, day = W.day;
  const known = Object.keys(NPCS).filter(id => (fr[id] || 0) > 0 || W.talked[me.name + '|' + id]).length;
  let h = `<div class="frTop">❤️ Tanıştığın kişi: <b>${known}/${Object.keys(NPCS).length}</b> · Her gün konuşmak ve sevdikleri hediyeleri vermek kalpleri artırır.${romanceSummary()}</div>`;
  h += playersHTML();
  for (const f of FAMILIES) {
    h += `<div class="famHead">🏠 ${f.n}</div>`;
    for (const id of f.ids) {
      const d = NPCS[id]; if (!d) continue;
      const pts = fr[id] || 0, hh = hearts(pts), part = hh >= 10 ? 1 : (pts % HEART) / HEART;
      const talked = W.talked[me.name + '|' + id] === day, gifted = W.gifted[me.name + '|' + id] === day;
      const met = pts > 0 || W.talked[me.name + '|' + id];
      const w = W.wish && W.wish[id], s = W.npcs[id], where = s && MAPS[s.map] ? MAPS[s.map].name : '?';
      let heartsH = ''; for (let i = 0; i < 10; i++) heartsH += `<span class="${i < hh ? 'on' : i === hh ? 'part' : ''}" ${i === hh ? `style="--p:${Math.round(part * 100)}%"` : ''}>♥</span>`;
      h += `<div class="frCard${frOpen === id ? ' open' : ''}${met ? '' : ' unknown'}" data-id="${id}">
        <img class="frPic" src="${portraitURL(id)}">
        <div class="frInfo"><b>${met ? d.n : '???'}</b><div class="frHearts">${heartsH}</div>
          <div class="frTags">${romTag(id)}<span class="${talked ? 'ok' : ''}">💬 ${talked ? 'Konuştun' : 'Konuşmadın'}</span><span class="${gifted ? 'ok' : ''}">🎁 ${gifted ? 'Hediye verdin' : 'Hediye yok'}</span>${w && !w.done ? `<span class="wish">❗ ${w.n} ${IT[w.item].n}</span>` : ''}</div></div></div>`;
      if (frOpen === id) {
        const lovesK = hh >= 3, likesK = hh >= 1, it = k => IT[k] ? `<img class="inl" src="${ICON_URL[k] || ''}">${IT[k].n}` : k;
        const famN = (d.fam || []).filter(x => NPCS[x]).map(x => NPCS[x].n).join(', ');
        h += `<div class="frMore"><div><i>${d.role}</i></div><div>📍 Şu an: <b>${where}</b></div>${famN ? `<div>👪 Ailesi: ${famN}</div>` : ''}
          <div>❤️ Çok sever: ${lovesK ? d.loves.map(it).join(', ') : '<span class="dim">3 kalpte öğrenirsin</span>'}</div>
          <div>🙂 Sever: ${likesK ? d.likes.map(it).join(', ') : '<span class="dim">1 kalpte öğrenirsin</span>'}</div>
          <div>😖 Sevmez: ${lovesK ? d.hates.map(it).join(', ') : '<span class="dim">???</span>'}</div>
          ${romMore(id)}<div class="dim">${hh >= 10 ? '💖 En yakın dostun!' : `Sonraki kalbe: ${HEART - (pts % HEART)} puan`}</div></div>`;
      }
    }
  }
  P.innerHTML = h;
  romBind(P);
  P.querySelectorAll('.frCard.player').forEach(c => { c.querySelector('b').textContent = c.dataset.id.slice(2); });
  for (const c of P.querySelectorAll('.frCard')) c.onclick = () => { frOpen = frOpen === c.dataset.id ? null : c.dataset.id; renderFriendsTab(); };
}
