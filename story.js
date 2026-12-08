'use strict';
/* =========================================================
   Hikaye: Dedenin Mirası
   Açılış sahnesi, 7 bölümlük ana görev zinciri, ara sahneler,
   dedenin günlük sayfaları, MegaMarket tehdidi ve final
   ========================================================= */
const DEDE_LOOK = { hair: '#e8e8e8', hs: 'short', beard: 1, shirt: '#7a5a3a', pants: '#4a3a2a', skin: '#e0a878', hat: 'straw' };
const KEREM_LOOK = { hair: '#141418', hs: 'side', shirt: '#2a2a34', pants: '#2a2a34', skin: '#f0c49a', glasses: 'sun' };
const STORY = [
  { t: 'Dedenin Mirası', steps: [{ d: 'Kasabadaki Muhtar Hasan ile konuş', k: 'talk', npc: 'hasan' }, { d: '5 tohum ek', k: 'plant', n: 5 }, { d: 'İlk ürününü çiftlikteki 📦 kutudan sat', k: 'ship', n: 1 }], end: 'c1', rew: [500, ['s_straw', 10]] },
  { t: 'Yeni Komşular', steps: [{ d: 'Kasabadan 6 farklı kişiyle tanış', k: 'met', n: 6 }, { d: 'Muhtarlıktaki Köy Defteri\'nden 1 paket tamamla', k: 'bundles', n: 1 }], end: 'c2', rew: [1000, ['c_jar', 1]] },
  { t: 'Madendeki İzler', steps: [{ d: 'Maden girişindeki Savaşçı Bahattin ile konuş', k: 'talk', npc: 'bahattin' }, { d: 'Madenin 10. katına in', k: 'depth', n: 10 }], end: 'c3', rew: [800, ['iksir', 3]] },
  { t: 'MegaMarket\'in Teklifi', steps: [{ d: 'Köy Defteri\'nde 2 odayı tamamla', k: 'rooms', n: 2 }, { d: 'Madenin 20. katına in', k: 'depth', n: 20 }], end: 'c4', rew: [2000, ['c_keg', 1]] },
  { t: 'Dedenin Günlüğü', steps: [{ d: 'Bir çiftlik hayvanı sahiplen', k: 'animals', n: 1 }, { d: '5 zanaat ürünü yap', k: 'artisan', n: 5 }, { d: 'Madenin 30. katına in', k: 'depth', n: 30 }], end: 'c5', rew: [3000, ['r_regen', 1]] },
  { t: 'Köyün Kalbi', steps: [{ d: 'Köy Defteri\'nin 5 odasını da tamamla', k: 'rooms', n: 5 }], end: 'c6', rew: [5000, null] },
  { t: 'Kayıp Pınar', steps: [{ d: 'Madenin en dibine, 40. kata in', k: 'depth', n: 40 }], end: 'fin', rew: [15000, ['pinar', 3]] },
];
const PAGES = [
  { at: 'c3', t: 'Madenin derinliklerinde bir pınar var derler. Suyu kuru toprağa bile can verirmiş. Gençken onu bulmak için her gün biraz daha derine indim.' },
  { at: 'c4', t: 'Pınarı buldum. Ama kimseye söylemeyeceğim. Açgözlü eller onu kurutur. Yolu ancak köyünü gerçekten seven biri bulabilir.' },
  { at: 'c5', t: 'Torunum, bunu okuyorsan sen de toprağı sevdin demektir. 40. katta, pınarın başında sana bir şey bıraktım. Acele etme, önce köyüne sahip çık.' },
];
const N = (who, text) => [who, text];
const SCENES = {
  intro: [
    { bg: 'city', lines: [N('', 'Büyük şehir. Gece yarısı. Ofiste yine son kalan sensin.'), N('', 'Ekranda bitmeyen tablolar, masada soğumuş kahveler... Günler birbirinin aynısı.')] },
    { bg: 'letter', lines: [N('✉️ Dede Osman', 'Sevgili torunum, bu mektubu okuyorsan ben artık aranızda değilim.'), N('✉️ Dede Osman', 'Sana Yeşiltepe\'deki çiftliğimi bırakıyorum. Orada toprak, iyi insanlar ve sakin günler var.'), N('✉️ Dede Osman', 'Bir gün şehirden yorulursan gel. Kalbin seni nereye çekerse oraya git. — Deden Osman')] },
    { bg: 'bus', lines: [N('', 'Ertesi sabah eşyalarını topladın ve köye giden ilk otobüse bindin.'), N('', 'Pencereden geçen yeşil tepeleri izlerken içinde yıllardır hissetmediğin bir huzur vardı.')] },
    { bg: 'farm', who: 'hasan', lines: [N('Muhtar Hasan', 'Hoş geldin evlat! Sen Osman ağabeyin torunu olmalısın. Maşallah, tıpkı ona benziyorsun!'), N('Muhtar Hasan', 'Çiftlik yıllardır bomboş, ot bürüdü her yeri. Ama deden hep derdi: "Bu toprak, emek verene küsmez."'), N('Muhtar Hasan', 'Kasabaya uğra, muhtarlıkta seni bekliyorum. Sana anlatacak çok şeyim var.'), N('📖', 'Hikaye defterin açıldı! Sol üstteki görev kartı sana yol gösterecek.')] },
  ],
  c1: [{ bg: 'farm', who: 'hasan', lines: [N('Muhtar Hasan', 'İlk hasadını sattın ha! Deden de ilk yıl havuçla başlamıştı, bilir misin?'), N('Muhtar Hasan', 'Kasabamız eskiden çok canlıydı. Şimdi gençler şehre gitti, dükkanlar yarı yarıya kapalı...'), N('Muhtar Hasan', 'Muhtarlıkta eski bir Köy Defteri var. Kasabayı birlikte canlandırmanın yolu orada yazılı. Önce komşularınla tanış!')] }],
  c2: [{ bg: 'mega', who: 'kerem', lines: [N('', 'Bir sabah kasaba meydanında parlak siyah bir araba durdu.'), N('Kerem Bey', 'Günaydın köylüler! Ben MegaMarket\'ten Kerem. Bu köyü satın alıp yerine dev bir alışveriş merkezi kuracağız!'), N('Muhtar Hasan', 'Bu köy satılık değil, beyefendi!'), N('Kerem Bey', 'Bakalım... Bu yarı boş kasaba bir yıl daha dayanabilecek mi? Teklifimiz masada.'), N('Muhtar Hasan', 'Evlat, Köy Defteri\'ni tamamlarsak kasaba yeniden canlanır, kimse bizi satamaz. Sana güveniyorum.')] }],
  c3: [{ bg: 'mine', who: 'bahattin', lines: [N('Savaşçı Bahattin', '10. katta bir şey mi buldun? Göster bakayım... Bu, Osman\'ın el yazısı!'), N('📜 Günlük · Sayfa 1', PAGES[0].t), N('Savaşçı Bahattin', 'Deden benim en eski dostumdu. Gözümü kaybettiğim gün de yanımdaydı.'), N('Savaşçı Bahattin', 'Aşağıda daha çok sayfa olmalı. Ama dikkatli ol evlat, derinlerde canavarlar daha çetin.')] }],
  c4: [{ bg: 'mega', who: 'kerem', lines: [N('Kerem Bey', 'Hâlâ buradasınız demek. Etkileyici... ama MegaMarket\'in sabrı sonsuz değil.'), N('Kerem Bey', 'Sonbahara kadar bu kasaba canlanmazsa belediyeyle anlaşmayı imzalayacağız.'), N('📜 Günlük · Sayfa 2', PAGES[1].t), N('', 'Dedenin sırrı ile kasabanın geleceği arasında bir bağ var gibi...')] }],
  c5: [{ bg: 'night', lines: [N('', 'Gece, çiftlik evinde günlüğün yeni sayfasını açtın.'), N('📜 Günlük · Sayfa 3', PAGES[2].t), N('', 'Dışarıda ateşböcekleri uçuşuyordu. Deden de belki aynı pencereden bu gökyüzüne bakmıştı.')] }],
  c6: [{ bg: 'festival', who: 'kerem', lines: [N('Muhtar Hasan', 'Bakın şu kasabaya! Han dolup taşıyor, çocuklar meydanda koşuyor, dükkanlar açık!'), N('Kerem Bey', 'Bu... bu kasaba gerçekten canlanmış. Böyle bir yerde MegaMarket barınamaz.'), N('Kerem Bey', 'Teklifimizi geri çekiyoruz. Ama... belki bir gün ben de buraya taşınırım. Kim bilir.'), N('Herkes', '🎉 Yaşasın Yeşiltepe! 🎉'), N('Muhtar Hasan', 'Deden seninle gurur duyardı evlat. Şimdi git, onun sana bıraktığını bul.')] }],
  fin: [
    { bg: 'spring', lines: [N('', 'Madenin en dibinde, mavi bir ışıkla parlayan bir pınar buldun.'), N('', 'Pınarın başında eski bir tahta sandık ve üstünde katlanmış bir mektup duruyordu.')] },
    { bg: 'letter', lines: [N('✉️ Dede Osman', 'Torunum, başardın. Köyüne sahip çıktın, insanlarına dost oldun.'), N('✉️ Dede Osman', 'Bu pınar artık senin emanetin. Toprağı, insanları ve dostlarını sev. Gerçek hazine budur.'), N('✉️ Dede Osman', 'Ben hep seninleyim; her filizde, her hasatta. — Deden Osman')] },
    { bg: 'farm', lines: [N('', 'Sandıktan 3 şişe Pınar Suyu çıktı. 💧'), N('🌻', 'SON... ama çiftlik hayatı devam ediyor! Oynadığın için teşekkürler. — KadirGameStudio')] },
  ],
};

// ---------------- host: ilerleme ----------------
function storyCount(s) {
  switch (s.k) {
    case 'talk': return Object.keys(W.talked || {}).some(k => k.endsWith('|' + s.npc)) ? 1 : 0;
    case 'plant': return (W.stats && W.stats.plant) || 0;
    case 'ship': return (W.stats && W.stats.ship) || 0;
    case 'met': return new Set(Object.keys(W.talked || {}).map(k => k.split('|')[1])).size;
    case 'bundles': return CC_ROOMS.reduce((a, r, ri) => a + r.bundles.filter((_, bi) => bundleDone(ri, bi)).length, 0);
    case 'rooms': return CC_ROOMS.filter((_, ri) => roomDone(ri)).length;
    case 'depth': return W.deepest || 0;
    case 'animals': return W.animals.filter(a => ANIMALS[a.k] && ANIMALS[a.k].home !== 'pet').length;
    case 'artisan': return (W.stats && W.stats.art) || 0;
  }
  return 0;
}
const stepDone = s => storyCount(s) >= (s.n || 1);
function storyTick() {
  if (role !== 'host' || !W) return;
  if (!W.story) { W.story = { ch: 0, ev: ['intro'] }; dirty = true; }
  const S = W.story, C = STORY[S.ch]; if (!C) return;
  if (C.steps.every(stepDone)) {
    S.ev.push(C.end); S.ch++;
    const [money0, item] = C.rew, money = TL(money0); W.money += money;
    if (item) for (let i = 0; i < item[1]; i++) W.drops.push({ id: W.nid++, map: 'farm', x: 27.5 + (i % 3) * .4 - .4, y: 12.3 + Math.floor(i / 3) * .3, item: item[0], n: 1 });
    const txt = `📖 Bölüm tamamlandı: ${C.t}! Ödül: ${fmtTL(money)}${item ? ` + ${IT[item[0]].n}${item[1] > 1 ? ' ×' + item[1] : ''} (çiftlik evinin önünde)` : ''}`;
    showChat('npc', '📖 Hikaye', txt); broadcast({ t: 'chat', id: 'npc', name: '📖 Hikaye', text: txt });
    sfx('catch'); dirty = true;
  }
}
function storyItems() {
  IT.pinar = { n: 'Pınar Suyu', e: '💧', food: 150, heal: 100, sell: 2000, d: 'Kayıp Pınar\'ın suyu. Enerjini ve canını tamamen doldurur.' };
}
function buildStoryIcons() { ICON.pinar = mk(16, 16, g => { sR(g, 6, 1, 4, 3, '#a0683a'); sR(g, 6, 4, 4, 2, '#d8eef8'); sE(g, 8, 11, 5.5, 4.5, '#d8eef8'); sE(g, 8, 11.5, 4.3, 3.5, '#3dc8f0'); sE(g, 6.5, 10, 1, 1, '#ffffff'); sR(g, 7, 9, 2, 1, '#bff4ff'); }); }

// ---------------- istemci: ara sahneler ----------------
let storyPlaying = false;
const seenKey = () => 'dc_seen_' + ((W && W.code) || 'x');
function storySeen() { try { return JSON.parse(localStorage.getItem(seenKey()) || '[]'); } catch (e) { return []; } }
function storyClientTick() {
  if (!W || !W.story || storyPlaying || !running || fade.dir || anyModalOpen() || dlg) return;
  const seen = storySeen(), next = W.story.ev.find(e => !seen.includes(e));
  if (next && (SCENES[next] || dynScene(next))) playStory(next);
  updateStoryBox();
}
function playStory(id) {
  storyPlaying = true;
  let M = $('storyCut');
  if (!M) { M = document.createElement('div'); M.id = 'storyCut'; M.innerHTML = '<canvas id="storyCv" width="320" height="180"></canvas><div id="storyTxt"><b id="storyWho"></b><span id="storyLine"></span><i>▼</i></div><button id="storySkip">Atla ⏭</button>'; document.body.appendChild(M); }
  M.classList.remove('hidden');
  const scenes = SCENES[id]; let si = 0, li = 0, shown = 0, full = '', t0 = performance.now(), raf = 0;
  const done = () => { cancelAnimationFrame(raf); M.classList.add('hidden'); storyPlaying = false; const s = storySeen(); s.push(id); localStorage.setItem(seenKey(), JSON.stringify(s)); if (id === 'fin') toast('🌻 Hikayeyi bitirdin! Tebrikler!'); };
  const setLine = () => { const [who, text, fx] = scenes[si].lines[li]; $('storyWho').textContent = who; $('storyWho').style.display = who ? '' : 'none'; full = text; shown = 0; if (typeof cineLine === 'function') cineLine(fx, who, scenes[si]); };
  const next = () => {
    if (shown < full.length) { shown = full.length; return; }
    li++; if (li >= scenes[si].lines.length) { si++; li = 0; t0 = performance.now(); if (si >= scenes.length) return done(); }
    setLine(); sfx('click', .5);
  };
  M.onpointerdown = e => { if (e.target.id === 'storySkip') return; e.preventDefault(); next(); };
  $('storySkip').onclick = done;
  storyKey = e => { if (e.key === ' ' || e.key === 'Enter' || (e.key || '').toLowerCase() === 'e') next(); if (e.key === 'Escape') done(); };
  setLine();
  const cvs = $('storyCv'), g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
  const loop = () => {
    if (M.classList.contains('hidden')) return;
    const now = performance.now(); shown = Math.min(full.length, shown + Math.min(.1, (now - (loop.l || now)) / 1000) * 48); loop.l = now; $('storyLine').textContent = full.slice(0, Math.floor(shown));
    drawScene(g, scenes[si] || scenes[scenes.length - 1], (now - t0) / 1000, now); raf = requestAnimationFrame(loop);
  };
  loop();
}
let storyKey = null;
addEventListener('keydown', e => { if (storyPlaying && storyKey) { e.stopImmediatePropagation(); e.preventDefault(); storyKey(e); } }, true);
function drawScene(g, sc, t, now) {
  const W2 = 320, H = 180, me2 = (me && me.look) || DEFAULT_LOOK;
  const sky = (a, b) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W2, H); };
  const ch = (look, x, y, dir = 0, fr = 0, s = 1) => g.drawImage(charSpr(look, dir, fr), Math.round(x), Math.round(y), 32 * s, 48 * s);
  const spr = (sp, x, y, s = 2) => sp && g.drawImage(sp, Math.round(x), Math.round(y - sp.height * s), sp.width * s, sp.height * s);
  const npc = id => (NPCS[id] && NPCS[id].look) || DEFAULT_LOOK;
  const ground = (y, c, c2) => { g.fillStyle = c; g.fillRect(0, y, W2, H - y); g.fillStyle = c2; for (let i = 0; i < 40; i++) g.fillRect((i * 53) % W2, y + 4 + (i * 17) % (H - y - 6), 3, 1); };
  switch (sc.bg) {
    case 'city': {
      sky('#0b1030', '#2a2a5a');
      for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,255,${.3 + .4 * Math.abs(Math.sin(now / 700 + i))})`; g.fillRect((i * 97) % W2, (i * 31) % 60, 1, 1); }
      for (let i = 0; i < 12; i++) { const bw = 22 + (i * 7) % 14, bh = 50 + (i * 29) % 70, bx = i * 28 - 4; g.fillStyle = '#1a1c30'; g.fillRect(bx, H - 40 - bh, bw, bh); g.fillStyle = '#ffd27a'; for (let wy = H - 36 - bh; wy < H - 44; wy += 8) for (let wx = bx + 3; wx < bx + bw - 3; wx += 6) if ((wx * wy + i) % 5 < 2) g.fillRect(wx, wy, 2, 3); }
      g.fillStyle = '#3a3a48'; g.fillRect(0, H - 40, W2, 40); ch(me2, 150, H - 100, 3, 0, 1.1); g.fillStyle = '#5a4a3a'; g.fillRect(110, H - 58, 110, 6); g.fillRect(118, H - 52, 4, 30); g.fillRect(208, H - 52, 4, 30);
      g.fillStyle = '#1d1d24'; g.fillRect(150, H - 82, 40, 26); g.fillStyle = '#5ac8f0'; g.fillRect(153, H - 79, 34, 20); g.fillStyle = '#e8eef2'; g.fillRect(126, H - 64, 6, 6);
      break;
    }
    case 'letter': {
      sky('#3a2a1a', '#1a120a'); g.fillStyle = '#f2e2b8'; g.fillRect(70, 18, 180, 144); g.fillStyle = '#e0cc98'; g.fillRect(70, 18, 180, 4); g.fillRect(70, 158, 180, 4);
      g.fillStyle = '#8a6a4a'; for (let y = 36; y < 150; y += 10) g.fillRect(84, y, 152 - ((y * 7) % 40), 2);
      g.fillStyle = '#c0392b'; g.beginPath(); g.arc(230, 146, 7, 0, 7); g.fill(); g.fillStyle = '#ffd27a'; g.globalAlpha = .15 + .1 * Math.sin(now / 300); g.fillRect(0, 0, W2, H); g.globalAlpha = 1; break;
    }
    case 'bus': {
      sky('#8fd0f5', '#d8f0fb'); g.fillStyle = '#7ab85a'; g.beginPath(); g.moveTo(0, 110); for (let x = 0; x <= W2; x += 20) g.lineTo(x, 100 + Math.sin((x + t * 40) / 40) * 10); g.lineTo(W2, H); g.lineTo(0, H); g.fill();
      g.fillStyle = '#5aa84a'; g.fillRect(0, 128, W2, 52); g.fillStyle = '#6a6a72'; g.fillRect(0, 140, W2, 22); g.fillStyle = '#f2f2f2'; for (let x = -((t * 120) % 40); x < W2; x += 40) g.fillRect(x, 150, 20, 2);
      for (let i = 0; i < 5; i++) spr(PSPR.oak && PSPR.oak[i % PSPR.oak.length], ((i * 90 - t * 60) % (W2 + 80) + W2 + 80) % (W2 + 80) - 40, 130, 1.5);
      const bx = 110, by = 112 + Math.sin(t * 8) * 1; g.fillStyle = '#e8b030'; g.fillRect(bx, by, 100, 34); g.fillStyle = '#c08a20'; g.fillRect(bx, by + 26, 100, 8); g.fillStyle = '#bfe4f5'; for (let x = bx + 8; x < bx + 90; x += 18) g.fillRect(x, by + 6, 14, 12);
      g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(bx + 20, by + 34, 7, 0, 7); g.arc(bx + 80, by + 34, 7, 0, 7); g.fill();
      g.drawImage(charSpr(me2, 1, 0), 0, 0, 32, 24, bx + 48, by + 6, 16, 12); break;
    }
    case 'farm': case 'night': {
      const nt = sc.bg === 'night'; sky(nt ? '#0b1030' : '#f6b878', nt ? '#2a3a6a' : '#bfe6fb');
      if (nt) { for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${.3 + .5 * Math.abs(Math.sin(now / 600 + i))})`; g.fillRect((i * 83) % W2, (i * 37) % 80, 1, 1); } g.fillStyle = '#f2f0d8'; g.beginPath(); g.arc(260, 34, 10, 0, 7); g.fill(); }
      else { g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(250, 50 - Math.min(20, t * 6), 14, 0, 7); g.fill(); }
      ground(120, nt ? '#2a4a2a' : '#7fbe6a', nt ? '#1d3a1d' : '#5aa84a');
      spr(PSPR.bld_farmhouse, 30, 126, 1.6); spr(PSPR.oak && PSPR.oak[0], 250, 130, 1.6); spr(PSPR.pine && PSPR.pine[1], 290, 128, 1.4);
      if (nt) { for (let i = 0; i < 8; i++) { g.fillStyle = '#e8ff8a'; g.globalAlpha = .5 + .5 * Math.sin(now / 300 + i); g.fillRect(160 + Math.sin(now / 900 + i * 2) * 60, 120 + Math.cos(now / 700 + i) * 20, 2, 2); } g.globalAlpha = 1; g.fillStyle = '#ffd27a'; g.fillRect(70, 96, 8, 8); }
      ch(me2, 180, 104, sc.who ? 2 : 0, 0); if (sc.who) ch(npc(sc.who), 222, 104, 1, 0); break;
    }
    case 'mega': {
      sky('#bfe6fb', '#e8f6fb'); ground(118, '#b8b0a0', '#a8a090'); spr(PSPR.fountain, 140, 130, 1.2); spr(PSPR.bld_townhall, 10, 124, 1.4); spr(PSPR.bld_shop, 220, 124, 1.4);
      const cx = Math.min(70, -60 + t * 120); g.fillStyle = '#141418'; g.fillRect(cx, 136, 70, 22); g.fillRect(cx + 12, 126, 40, 12); g.fillStyle = '#5a7a9a'; g.fillRect(cx + 16, 128, 14, 8); g.fillRect(cx + 34, 128, 14, 8); g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(cx + 14, 158, 6, 0, 7); g.arc(cx + 56, 158, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx + 66, 140, 4, 3);
      ch(KEREM_LOOK, 150, 112, 0, 0); ch(npc('hasan'), 196, 112, 1, 0); ch(me2, 240, 116, 1, 0); g.fillStyle = '#c0392b'; g.fillRect(165, 137, 2, 8); break;
    }
    case 'mine': {
      sky('#1a1210', '#2a1e18'); for (let i = 0; i < 20; i++) { g.fillStyle = '#3a2a22'; g.fillRect((i * 41) % W2, (i * 23) % 90, 18, 10); }
      ground(130, '#4a3a30', '#3a2a22'); const fl = .7 + .3 * Math.sin(now / 90); const gr = g.createRadialGradient(60, 90, 0, 60, 90, 120); gr.addColorStop(0, `rgba(255,170,80,${.35 * fl})`); gr.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, W2, H);
      g.fillStyle = '#6a4a2a'; g.fillRect(58, 82, 4, 20); g.fillStyle = fl > .8 ? '#ffd23a' : '#ff8a2a'; g.fillRect(56, 76, 8, 8);
      ch(me2, 150, 114, 2, 0); ch(npc('bahattin'), 196, 114, 1, 0); g.fillStyle = '#f2e2b8'; g.fillRect(186, 136, 8, 10); break;
    }
    case 'festival': {
      sky('#1a1a4a', '#4a2a5a'); ground(122, '#b8b0a0', '#a8a090'); spr(PSPR.fountain, 140, 134, 1.2);
      for (let i = 0; i < 9; i++) { const x = 20 + i * 36; g.fillStyle = '#4a3a2a'; g.fillRect(x, 60, 1, 6); g.fillStyle = ['#e74c3c', '#f4d03f', '#3d8fd0', '#5ad04a'][i % 4]; g.fillRect(x - 3, 66, 7, 8); }
      g.strokeStyle = '#4a3a2a'; g.beginPath(); g.moveTo(0, 60); for (let i = 0; i < 10; i++) g.lineTo(20 + i * 36, 60 + (i % 2) * 4); g.stroke();
      for (let k = 0; k < 3; k++) { const ft = (t * .6 + k * .33) % 1, fx = 60 + k * 100, fy = 50 - ft * 20; if (ft > .4) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = (ft - .4) * 50; g.fillStyle = ['#ffd23a', '#ff6b8b', '#7fd0ff'][k]; g.globalAlpha = 1 - ft; g.fillRect(fx + Math.cos(a) * r, fy + Math.sin(a) * r, 2, 2); } g.globalAlpha = 1; }
      ['fatma', 'kemal', 'elif', 'can'].forEach((id, i) => ch(npc(id), 20 + i * 34, 112 + Math.abs(Math.sin(now / 200 + i)) * -4, 0, 0, .9));
      ch(me2, 200, 110, 0, 0); ch(npc('hasan'), 236, 110, 1, 0); ch(KEREM_LOOK, 272, 110, 1, 0); break;
    }
    case 'spring': {
      sky('#0a1020', '#101a30'); ground(130, '#1a2a3a', '#14202e');
      const gl = .6 + .4 * Math.sin(now / 400); const gr = g.createRadialGradient(170, 120, 0, 170, 120, 140); gr.addColorStop(0, `rgba(80,200,255,${.55 * gl})`); gr.addColorStop(1, 'rgba(80,200,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W2, H);
      g.fillStyle = '#3dc8f0'; g.beginPath(); g.ellipse(170, 140, 50, 12, 0, 0, 7); g.fill(); g.fillStyle = '#bff4ff'; g.beginPath(); g.ellipse(170, 138, 34, 6, 0, 0, 7); g.fill();
      for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(190,244,255,${.4 + .6 * Math.abs(Math.sin(now / 300 + i))})`; g.fillRect(120 + (i * 37) % 100, 60 + ((now / 30 + i * 23) % 70), 1, 2); }
      g.fillStyle = '#7a4a24'; g.fillRect(232, 126, 22, 14); g.fillStyle = '#c9a53e'; g.fillRect(232, 131, 22, 2); g.fillStyle = '#f2e2b8'; g.fillRect(238, 122, 10, 5);
      ch(me2, 196, 104, 2, 0); break;
    }
  }
}

// ---------------- hikaye kartı ve defter ----------------
function updateStoryBox() {
  let b = $('storyBox'); const S = W && W.story;
  if (!b) { b = document.createElement('div'); b.id = 'storyBox'; b.className = 'wood'; b.onclick = openJournal; document.body.appendChild(b); }
  const show = running && S && !anyModalOpen();
  b.classList.toggle('hidden', !show); if (!show) return;
  const C = STORY[S.ch];
  const html = C ? `<b>📖 Bölüm ${S.ch + 1}: ${C.t}</b>${C.steps.map(s => { const c = Math.min(storyCount(s), s.n || 1), ok = stepDone(s); return `<div class="${ok ? 'ok' : ''}">${ok ? '✅' : '▫️'} ${s.d}${(s.n || 1) > 1 ? ` (${c}/${s.n})` : ''}</div>`; }).join('')}` : '<b>📖 Hikaye tamamlandı 🌻</b><div>Defteri açmak için dokun</div>';
  if (b._h !== html) { b._h = html; b.innerHTML = html; }
}
function openJournal() {
  let M = $('journal');
  if (!M) { M = document.createElement('div'); M.id = 'journal'; M.className = 'modal dyn hidden'; M.innerHTML = '<div class="card wide"><h2>📖 Hikaye Defteri</h2><div id="jBody"></div><button class="big" id="jClose">Kapat</button></div>'; document.body.appendChild(M); $('jClose').onclick = () => M.classList.add('hidden'); }
  const S = W.story, B = $('jBody'); let h = '';
  STORY.forEach((C, i) => {
    const st = i < S.ch ? 'done' : i === S.ch ? 'now' : 'lock';
    h += `<div class="jCh ${st}"><b>${st === 'done' ? '✅' : st === 'now' ? '📍' : '🔒'} Bölüm ${i + 1}: ${st === 'lock' ? '???' : C.t}</b>`;
    if (st !== 'lock') h += C.steps.map(s => `<div>${stepDone(s) || st === 'done' ? '✅' : '▫️'} ${s.d}</div>`).join('') + `<small>Ödül: ${C.rew[0]} ₺${C.rew[1] ? ' + ' + IT[C.rew[1][0]].n : ''}</small>`;
    if (st === 'done') h += `<button class="jRe" data-ev="${C.end}">▶ Sahneyi tekrar izle</button>`;
    h += '</div>';
  });
  const pages = PAGES.filter(p => S.ev.includes(p.at));
  h += `<h3>📜 Dedenin Günlüğü (${pages.length}/${PAGES.length})</h3>` + (pages.length ? pages.map((p, i) => `<div class="jPage"><b>${p.n || 'Sayfa ' + (i + 1)}</b><br>${p.t}${p.n ? `<br><button class="jRe" data-ev="${p.at}">▶ Sahneyi tekrar izle</button>` : ''}</div>`).join('') : '<p class="hint">Madenin derinliklerinde dedenin günlük sayfaları saklı...</p>');
  h += '<button class="jRe" data-ev="intro">▶ Açılış sahnesini tekrar izle</button>';
  B.innerHTML = h;
  for (const b of B.querySelectorAll('.jRe')) b.onclick = () => { M.classList.add('hidden'); playStory(b.dataset.ev); };
  M.classList.remove('hidden');
}
