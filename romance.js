'use strict';
/* =========================================================
   Flört ve evlilik
   - Bekar köylüler: Ressam Ece, Gitarist Kaan, Veteriner Deniz, Çiçekçi Burak
   - 8 kalpte 💐 Buket → sevgili, 10 kalpte 💍 Nişan Yüzüğü → 3 gün sonra düğün
   - Eşin evine taşınır, günlük rutini çiftlikte geçer, bazen kahvaltı hazırlar
   - Oyuncular da birbirine çıkma / evlenme teklif edebilir
   ========================================================= */
const DATABLE = { ece: 'f', kaan: 'm', deniz: 'f', burak: 'm' };
Object.assign(NPCS, {
  kaan: {
    n: 'Gitarist Kaan', role: 'Müzisyen · Şehirden kaçıp handa çalan genç gitarist', fam: [],
    look: { hair: '#2a1a18', hs: 'curly', shirt: '#2a2a30', pants: '#3a3a44', skin: '#e8b48a', eye: '#3a2a1a' },
    sched: [[0, 'in_kaan', 2, 4, 0], [600, 'town', 26, 25, 0], [900, 'lake', 20, 10, 0], [1080, 'in_inn', 12, 8, 0], [1320, 'in_kaan', 2, 4, 0]],
    loves: ['kahve', 'bal', 'f_somon'], likes: ['bira', 'karpuz', 'straw', 'ayran', 'kofte'], hates: ['jel', 'stone'],
    wishes: [['kahve', 2], ['karpuz', 1], ['straw', 5]], gifts: ['kahve', 2],
    lines: {
      low: ['Selam! Ben Kaan. Şehirde stüdyo müzisyeniydim, sonra hepsini bırakıp buraya geldim.', 'Akşamları handa çalıyorum. Gel dinle, ilk şarkı benden!', 'Bu kasabanın sessizliği bana yeni şarkılar yazdırıyor.'],
      mid: ['Göl kenarında melodi bulmak çok kolay. Kuşlar bile ritim tutuyor.', 'Kemal abi bana yer verdi, karşılığında her akşam çalıyorum. İyi anlaşma, değil mi?', 'Senin için bir şarkı yazmaya başladım... ama daha bitmedi, gizli!'],
      high: ['Sen geldiğinden beri şarkılarım daha neşeli çıkıyor. Tesadüf olamaz.', 'Bir gün birlikte festivalde sahneye çıkalım mı?'],
      work: ['Akort tutmuyor bu gitar... Nem yüzünden herhalde.', 'Şu nakarata bir dinle, nasıl?'], home: ['Gece yarısı en güzel şarkılar gelir aklıma.', 'Biraz uyusam iyi olur ama ilham bırakmıyor.'],
      about: ['handa her akşam gitar çalar', 'şehirden kaçıp gelmiş bir müzisyen'],
    },
    react: { love: 'Bu... tam benim tarzım! Nereden bildin? 🎸', like: 'Çok tatlısın, teşekkürler!', neutral: 'Sağ ol, düşünceli bir hediye.', hate: 'Ehh... bunu bir şarkıya bile koyamam.' },
    rom: { yes: 'Buket mi? Benim için mi? ...Evet! Sevgili olalım! 🎸💐', wed: ['Bugün sana bir şarkı yazdım. Adı: "Çiftlikteki Sabah" ❤️', 'Günaydın sevgilim! Kahve hazır ☕'] },
  },
  deniz: {
    n: 'Veteriner Deniz', role: 'Veteriner · Muhtar Hasan\'ın yeğeni, hayvanlara bayılır', fam: ['hasan'],
    look: { g: 'f', hair: '#8a4a1a', hs: 'pony', shirt: '#5ab0a0', pants: '#3d5a8a', skin: '#f0c49a', eye: '#3f8f4a' },
    sched: [[0, 'in_hall', 19, 4, 0], [540, 'farm', 31, 13, 0], [720, 'town', 22, 18, 0], [960, 'forest', 31, 31, 0], [1140, 'in_inn', 4, 8, 0], [1290, 'in_hall', 19, 4, 0]],
    loves: ['milk', 'egg', 'peynir'], likes: ['berry', 'hazel', 'carrot', 'mayonez', 'cay'], hates: ['kemik', 'f_balon'],
    wishes: [['hay', 10], ['milk', 2], ['egg', 4]], gifts: ['hay', 10],
    lines: {
      low: ['Merhaba! Ben Deniz, kasabanın veterineri. Hayvanların hasta olursa bana haber ver!', 'Amcam Hasan beni yıllar önce buraya çağırdı, iyi ki gelmişim.', 'Çiftliğine sabahları uğruyorum, hayvanlarını kontrol ediyorum.'],
      mid: ['Ormanda yaralı bir tilki yavrusu buldum, iyileştiriyorum. Adını sen koymak ister misin?', 'Tavuklar sana bakınca mutlu oluyor, fark ettin mi?', 'Bazen insanlardan çok hayvanlarla konuşuyorum. Ama seninle konuşmak güzel.'],
      high: ['Seninle zaman geçirmek, bir kuzuyu ilk kez kucağıma almak kadar güzel.', 'Bir gün kendi hayvan barınağımı açmak istiyorum. Belki senin çiftliğin yanında?'],
      work: ['Şu ineğin nabzına bakıyorum, çok iyi durumda!', 'Aşı zamanı geldi, unutmamam lazım.'], home: ['Amcam yine muhtarlık işlerine gömüldü.', 'Bugün çok yoruldum ama mutluyum.'],
      about: ['kasabanın veterineri', 'hayvanlarla konuşabildiğini iddia eder'],
    },
    react: { love: 'Ayy, bayıldım! Hayvancıklarım da çok sevecek! 🐄', like: 'Ne güzel, teşekkür ederim!', neutral: 'Sağ ol, çok naziksin.', hate: 'Bunu... hayvanlarıma bile veremem.' },
    rom: { yes: 'Bu buket... benim için mi? Kalbim küt küt atıyor! Evet, sevgili olalım 💐', wed: ['Günaydın canım! Hayvanlara baktım, hepsi turp gibi 🐔', 'Bugün çiftlikte seni izledim, ne kadar çalışkansın ❤️'] },
  },
  burak: {
    n: 'Çiçekçi Burak', role: 'Çiçekçi ve bahçıvan · Balıkçı Rıza\'nın oğlu', fam: ['riza'],
    look: { hair: '#d8a050', hs: 'short', shirt: '#5aa84a', pants: '#6a4a2a', skin: '#e8b48a', hat: 'straw', hatCol: '#e8bf62' },
    sched: [[0, 'in_burak', 2, 4, 0], [480, 'lake', 12, 12, 0], [600, 'town', 38, 18, 0], [1020, 'town', 34, 25, 0], [1200, 'in_inn', 7, 9, 0], [1320, 'in_burak', 2, 4, 0]],
    loves: ['kardelen', 'straw', 'jar_straw'], likes: ['herb', 'mushroom', 'domates', 'f_alabalik', 'cay'], hates: ['kor', 'kemik'],
    wishes: [['herb', 3], ['kardelen', 1], ['straw', 3]], gifts: ['fert', 5],
    lines: {
      low: ['Selam komşu! Ben Burak. Meydandaki çiçekleri ben dikiyorum.', 'Babam Rıza balık tutar, ben çiçek yetiştiririm. Ailede su sevgisi ortak!', 'Toprağına gübre at, ürünlerin şaha kalkar. Bahçıvan sözü!'],
      mid: ['Lalelerin anlamını bilir misin? Kırmızı lale aşk demek...', 'Senin tarlan kasabanın en güzel bahçesi olmaya aday.', 'Bir gün koca bir sera kurmak istiyorum. Kışın bile çiçek açsın diye.'],
      high: ['Her sabah meydana çiçek dikerken aklımda hep sen varsın.', 'Sana en güzel çiçeklerimden bir buket ayırdım... bir gün vereceğim.'],
      work: ['Gül fidelerini budamam lazım.', 'Şu menekşelere bak, ne güzel açmışlar!'], home: ['Babamın balık hikayelerini bininci kez dinliyorum.', 'Akşam toprağın kokusu bir başka.'],
      about: ['meydandaki çiçekleri diker', 'Rıza\'nın bahçıvan oğlu'],
    },
    react: { love: 'Vay! Tam bir bahçıvan hediyesi, çok sevdim! 🌷', like: 'Teşekkürler, çok düşüncelisin!', neutral: 'Sağ ol komşu.', hate: 'Bu ne ya... çiçeklerim bile solar bunu görse.' },
    rom: { yes: 'Bana çiçek veren ilk kişi sensin... Evet! Sevgili olalım 🌷💐', wed: ['Günaydın! Evin önüne yeni çiçekler diktim ❤️', 'Tarlaya baktım, bugün harika bir hasat olacak!'] },
  },
});
NPCS.ece.role = 'Ressam · Şehirde güzel sanatlar okuyup köye dönen genç ressam, Selin ile Emre\'nin kızı';
NPCS.ece.rom = { yes: 'Buket... sanki bir tablodan fırlamış! Evet, sevgili olalım 🎨💐', wed: ['Günaydın! Bugün seni ve çiftliği resmettim ❤️', 'Bu sabahki gün doğumu tam tablo gibiydi, keşke sen de görseydin.'] };
FAMILIES.push({ n: 'Bekar Gençler', ids: ['kaan', 'deniz', 'burak'] });
const DATE_LINES = ['Seni görünce günüm güzelleşiyor 😊', 'Akşam handa buluşalım mı?', 'Bugün hep seni düşündüm...', 'Elini tutabilir miyim? ...Şaka şaka. Ya da değil 😳', 'Seninle yürüyüşe çıkmak istiyorum, göl kenarına.', 'Kasabadakiler bizi konuşuyormuş, umurumda değil ❤️'];
const WED_LINES = ['Günaydın canım! Bugün de çok çalışma, kendine dikkat et ❤️', 'Akşam erken gel, birlikte yemek yiyelim.', 'Seninle evlenmek hayatımın en güzel kararıydı.', 'Çiftlik her gün daha güzel oluyor, seninle gurur duyuyorum.', 'Hayvanlar seni özlemiş, sabah onlara baktım.', 'Bu gece yıldızları seyredelim mi?', 'Bazen seni izliyorum, çok tatlı çalışıyorsun 😊'];

// ---------------- durum yardımcıları ----------------
const relOf = (pname, id) => (W.rel && W.rel[pname] && W.rel[pname][id]) || null;
const relSt = (pname, id) => { const r = relOf(pname, id); return r ? r.st : null; };
const spouseOf = pname => { const R = (W.rel && W.rel[pname]) || {}; return Object.keys(R).find(id => R[id].st === 'married' || R[id].st === 'engaged') || null; };
const npcTakenBy = id => W.rel ? Object.keys(W.rel).find(p => W.rel[p][id] && ['date', 'engaged', 'married'].includes(W.rel[p][id].st)) : null;
const coupleOf = name => (W.couples || []).find(c => c.a === name || c.b === name) || null;
const partnerName = (c, name) => c.a === name ? c.b : c.a;
function heartCap(pname, id) { return DATABLE[id] && !['date', 'engaged', 'married'].includes(relSt(pname, id)) ? 800 : MAXF; }
function romanceTalk(id, pname, text) {
  const st = relSt(pname, id);
  if (st === 'married' && Math.random() < .7) { const own = NPCS[id].rom && NPCS[id].rom.wed; return pick(own && Math.random() < .4 ? own : WED_LINES); }
  if (st === 'engaged') return pick(['Düğünümüze az kaldı, heyecandan uyuyamıyorum! 💍', 'Meydanı çiçeklerle süsleyecekler, herkes gelecek!']);
  if (st === 'date' && Math.random() < .5) return pick(DATE_LINES);
  return text;
}
function romanceGift(pname, a, add, fr) {
  const id = a.npc, d = NPCS[id], h = hearts(fr[id] || 0), st = relSt(pname, id);
  const say = txt => { showChat('npc', '💞 Kasaba', txt); broadcast({ t: 'chat', id: 'npc', name: '💞 Kasaba', text: txt }); };
  if (a.item === 'buket') {
    if (!DATABLE[id]) return 'Çok güzel çiçekler... ama ben seni sadece dostum olarak görüyorum. 🌸';
    if (st) return 'Biz zaten birlikteyiz, aptalcık ❤️';
    const tk = npcTakenBy(id); if (tk) return 'Üzgünüm... kalbim başkasına ait.';
    if (h < 8) return 'Ah, çiçekler çok güzel ama... birbirimizi henüz yeterince tanımıyoruz. (8 kalp gerekli)';
    W.rel = W.rel || {}; (W.rel[pname] || (W.rel[pname] = {}))[id] = { st: 'date', d: W.day }; add('buket', -1); dirty = true;
    say(`💐 ${pname} ile ${d.n} artık sevgili!`); return (d.rom && d.rom.yes) || 'Evet! Sevgili olalım 💐';
  }
  if (a.item === 'yuzuk') {
    if (!DATABLE[id]) return 'Bu çok değerli bir yüzük... ama bunu kabul edemem.';
    if (st === 'married' || st === 'engaged') return 'Zaten sözlüyüz/evliyiz canım ❤️';
    if (st !== 'date') return 'Önce birbirimizi tanımalıyız, değil mi? (Önce 💐 Buket ver)';
    if (h < 10) return 'Seni çok seviyorum ama... henüz hazır değilim. (10 kalp gerekli)';
    if (spouseOf(pname) || coupleOf(pname) && coupleOf(pname).st !== 'date') return 'Senin zaten bir hayat arkadaşın var!';
    if (!W.houseLvl) return 'Evet demek istiyorum ama... evin ikimize dar gelir. Önce Usta Ahmet\'e evini büyüttür. 🏡';
    W.rel[pname][id] = { st: 'engaged', d: W.day, wd: W.day + 3 }; add('yuzuk', -1); dirty = true;
    say(`💍 ${pname} ile ${d.n} nişanlandı! Düğün 3 gün sonra kasaba meydanında!`);
    return 'Evet! Evet, seninle evlenirim! 💍 Düğünümüz 3 gün sonra meydanda olacak. Herkesi çağıracağım!';
  }
  return null;
}
// host: ilişki eylemleri
function romanceAction(pid, a, r) {
  const p = pid === 'host' ? me : others[pid], name = (p && p.name) || 'Çiftçi';
  const say = txt => { showChat('npc', '💞 Kasaba', txt); broadcast({ t: 'chat', id: 'npc', name: '💞 Kasaba', text: txt }); };
  W.couples = W.couples || [];
  if (a.k === 'pcouple') {
    const other = String(a.other || '').slice(0, 24); if (!other || other === name) return;
    let c = W.couples.find(c => (c.a === name && c.b === other) || (c.a === other && c.b === name));
    if (a.st === 'date') { if (c) return; if (coupleOf(name) || coupleOf(other)) { r.msg = 'İkinizden biri zaten bir ilişkide'; return; } W.couples.push({ a: other, b: name, st: 'date', d: W.day }); say(`💐 ${other} ile ${name} artık sevgili!`); }
    else if (a.st === 'engaged') { if (!c || c.st !== 'date') return; if (spouseOf(name) || spouseOf(other)) { r.msg = 'Zaten bir köylüyle evlisin/nişanlısın'; return; } c.st = 'engaged'; c.wd = W.day + 1; say(`💍 ${other} ile ${name} nişanlandı! Düğün yarın sabah meydanda!`); }
    r.ok = true; dirty = true; return;
  }
  if (a.k === 'breakup') {
    if (a.npc && W.rel && W.rel[name] && W.rel[name][a.npc]) { const was = W.rel[name][a.npc].st; delete W.rel[name][a.npc]; const fr = W.friend[name] || {}; fr[a.npc] = Math.min(fr[a.npc] || 0, 500); say(`💔 ${name} ile ${NPCS[a.npc].n} ayrıldı.`); if (was === 'married') restoreSched(a.npc); }
    else if (a.other) { W.couples = W.couples.filter(c => !((c.a === name && c.b === a.other) || (c.a === a.other && c.b === name))); say(`💔 ${name} ile ${a.other} ayrıldı.`); }
    r.ok = true; dirty = true;
  }
}
// eşin yeni günlük rutini
function spouseSched(id) {
  const hm = houseMap(), m = MAPS[hm], wk = m.wake || [8, 4];
  const [nx, ny] = nearestWalkable(m, Math.floor(wk[0]) - 1, Math.floor(wk[1]) + 2), [kx, ky] = nearestWalkable(m, 4, 4);
  const [fx, fy] = nearestWalkable(MAPS.farm, 29, 12), [gx, gy] = nearestWalkable(MAPS.farm, 33, 16);
  return [[0, hm, nx, ny, 0], [480, hm, kx, ky, 3], [600, 'farm', fx, fy, 0], [780, hm, kx, ky, 3], [960, 'farm', gx, gy, 0], [1140, hm, nx, ny, 0]];
}
function restoreSched(id) { const d = NPCS[id]; if (d.sched0) { d.sched = d.sched0; delete d._sp; } }
function romanceTick() {
  if (role !== 'host' || !W || !W.story) return;
  W.rel = W.rel || {}; W.couples = W.couples || [];
  for (const [pname, R] of Object.entries(W.rel)) for (const [id, rel] of Object.entries(R)) {
    if (rel.st === 'engaged' && W.day >= rel.wd) { rel.st = 'married'; rel.d = W.day; W.story.ev.push(`wed:${pname}:${id}`); dirty = true; }
    if (rel.st === 'married') { const d = NPCS[id], hm = houseMap(); if (d._sp !== hm) { d.sched0 = d.sched0 || d.sched; d.sched = spouseSched(id); d._sp = hm; } }
  }
  for (const c of W.couples) if (c.st === 'engaged' && W.day >= c.wd) { c.st = 'married'; c.d = W.day; W.story.ev.push(`wedp:${c.a}:${c.b}`); dirty = true; }
  if (W.romDay !== W.day && W.time > 400) {
    W.romDay = W.day;
    for (const [pname, R] of Object.entries(W.rel)) for (const [id, rel] of Object.entries(R)) if (rel.st === 'married' && rel.d < W.day && Math.random() < .6) {
      const dish = pick(['omlet', 'corba', 'borek', 'kurabiye', 'sutlac', 'cay', 'kahve'].filter(k => IT[k]));
      W.drops.push({ id: W.nid++, map: 'farm', x: 28.2, y: 12.4, item: dish, n: 1 });
      const txt = `💒 ${NPCS[id].n} ${pname} için ${IT[dish].n} hazırladı, evin önünde!`; showChat('npc', '💞 Ev', txt); broadcast({ t: 'chat', id: 'npc', name: '💞 Ev', text: txt }); dirty = true;
    }
  }
}
function romanceItems() {
  IT.buket = { n: 'Çiçek Buketi', e: '💐', price: 200, sell: 40, d: '8 kalpteki bekar bir köylüye verirsen sevgili olursunuz. Oyuncular da birbirine verebilir.' };
  IT.yuzuk = { n: 'Nişan Yüzüğü', e: '💍', price: 5000, sell: 1000, d: 'Sevgilin olan bir köylüye (önce 💐 buket, 10 kalp) verirsen nişanlanırsınız, 3 gün sonra düğün! Evlenince eşin evine taşınır, aynı evde yaşarsınız: gününü çiftlikte geçirir, çoğu sabah sana yemek hazırlayıp kapının önüne bırakır. (Evin büyütülmüş olmalı)' };
}
function buildRomanceIcons() {
  ICON.buket = mk(16, 16, g => { sP(g, [5, 9, 11, 9, 9, 15, 7, 15], '#5aa84a'); sR(g, 7, 9, 2, 2, '#f6f0e2'); for (const [x, y, c] of [[5, 5, '#ff6b8b'], [8, 3, '#ffd84a'], [11, 5, '#e8304a'], [6.5, 7, '#ffffff'], [9.5, 7, '#b48cff']]) { sE(g, x, y, 2.2, 2.2, c); sE(g, x, y, .8, .8, '#f4d03f'); } });
  ICON.yuzuk = mk(16, 16, g => { g.strokeStyle = '#e8bf62'; g.lineWidth = 2; g.beginPath(); g.ellipse(8, 11, 5, 3.5, 0, 0, 7); g.stroke(); sP(g, [6, 6, 8, 3, 10, 6, 8, 8], '#bff4ff'); sR(g, 7, 5, 1, 1, '#ffffff'); });
}
// ---------------- oyuncular arası teklifler ----------------
Object.assign(EMOTES, { flirt: { e: '💐', n: 'Çıkma teklifi', dur: 2000 }, propose: { e: '💍', n: 'Evlenme teklifi', dur: 2500 } });
EMO_CAT.social.push('flirt', 'propose'); SOCIAL.add('flirt'); SOCIAL.add('propose');
const _setEmote0 = setEmote;
setEmote = function (k) {
  if (k !== 'flirt' && k !== 'propose') return _setEmote0(k);
  $('emoteMenu').classList.add('hidden');
  const o = nearFriend(1.9); if (!o) return toast(Object.keys(others).length ? '💞 Arkadaşına yaklaş' : '💞 Bunun için arkadaşının oyuna katılması gerek');
  faceTo(o); const c = coupleOf(me.name);
  if (k === 'flirt') {
    if (c) return toast(partnerName(c, me.name) === o.name ? '💞 Zaten birliktesiniz!' : '💔 Zaten bir ilişkin var');
    if (!invCount('buket')) return toast('💐 Çıkma teklifi için bir Çiçek Buketi lazım (Fatma\'nın dükkanı)');
    ixSend(o.id, { k: 'dateReq' }); me.emote = { k: 'flirt', t: Date.now() }; return toast(`💐 ${o.name} arkadaşına buket uzattın...`);
  }
  if (!c || partnerName(c, me.name) !== o.name || c.st !== 'date') return toast('💍 Önce sevgili olmalısınız (💐 Çıkma teklifi)');
  if (!invCount('yuzuk')) return toast('💍 Evlenme teklifi için Nişan Yüzüğü lazım (Fatma\'nın dükkanı)');
  ixSend(o.id, { k: 'propReq' }); me.emote = { k: 'propose', t: Date.now() }; toast(`💍 Diz çöktün ve yüzüğü uzattın...`);
};
const _onIx0 = onIx;
onIx = function (m) {
  const from = m.from, who = String(m.fname || 'Arkadaşın').slice(0, 20);
  if (m.k === 'dateReq') { ixAsk(`💐 ${who} sana çıkma teklif ediyor! Kabul ediyor musun?`, ok => { if (ok) { act({ k: 'pcouple', other: who, st: 'date' }); ixSend(from, { k: 'dateOk' }); me.emote = { k: 'love', t: Date.now() }; } else ixSend(from, { k: 'no' }); }); return; }
  if (m.k === 'dateOk') { invRemove('buket', 1); buildHotbar(); saveInv(); me.emote = { k: 'love', t: Date.now() }; toast(`💞 ${who} kabul etti! Artık sevgilisiniz!`); return; }
  if (m.k === 'propReq') { ixAsk(`💍 ${who} sana evlenme teklif ediyor!!! Evet mi?`, ok => { if (ok) { act({ k: 'pcouple', other: who, st: 'engaged' }); ixSend(from, { k: 'propOk' }); me.emote = { k: 'love', t: Date.now() }; } else ixSend(from, { k: 'no' }); }); return; }
  if (m.k === 'propOk') { invRemove('yuzuk', 1); buildHotbar(); saveInv(); me.emote = { k: 'love', t: Date.now() }; toast(`💍 ${who} EVET dedi! Düğün yarın sabah!`); return; }
  _onIx0(m);
};
// ---------------- düğün sahneleri ----------------
function lookOfName(name) { if (name === me.name) return me.look; const o = Object.values(others).find(p => p.name === name); return (o && o.look) || DEFAULT_LOOK; }
function dynScene(id) {
  const [kind, a, b] = id.split(':'); if (kind !== 'wed' && kind !== 'wedp') return false;
  const A = a, B = kind === 'wed' ? NPCS[b].n : b, la = lookOfName(a), lb = kind === 'wed' ? NPCS[b].look : lookOfName(b);
  const last = kind === 'wed' ? [B, pick((NPCS[b].rom && NPCS[b].rom.wed) || WED_LINES)] : [A, 'Seninle bu çiftlikte yaşlanmak istiyorum ❤️'];
  SCENES[id] = [{ bg: 'wedding', a: la, b: lb, lines: [N('', 'Kasaba meydanı rengarenk çiçeklerle süslendi. Bütün köy toplandı.'), N('Muhtar Hasan', `Sevgili komşular! Bugün ${A} ile ${B}'nin düğünü için buradayız.`), N('Muhtar Hasan', `${A}, ${B}... Birbirinize iyi günde, kötü günde, hasatta ve kıtlıkta destek olacak mısınız?`), N(`${A} ve ${B}`, 'Evet! 💍'), N('Muhtar Hasan', 'O hâlde sizi karı-koca ilan ediyorum! Mutluluklar! 🎉'), N('Herkes', '🎉 Yaşasın gelin ile damat! 🎉'), last] }];
  return true;
}
function drawWedding(g, sc, t, now) {
  const W2 = 320, H = 180, gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fd8f5'); gr.addColorStop(1, '#e8f6fb'); g.fillStyle = gr; g.fillRect(0, 0, W2, H);
  g.fillStyle = '#c8c0b0'; g.fillRect(0, 120, W2, 60); g.fillStyle = '#b8b0a0'; for (let i = 0; i < 40; i++) g.fillRect((i * 53) % W2, 124 + (i * 17) % 50, 6, 1);
  if (PSPR.bld_townhall) g.drawImage(PSPR.bld_townhall, 6, 124 - PSPR.bld_townhall.height * 1.3, PSPR.bld_townhall.width * 1.3, PSPR.bld_townhall.height * 1.3);
  // çiçek kemeri
  g.strokeStyle = '#f6f0e2'; g.lineWidth = 4; g.beginPath(); g.arc(176, 128, 42, Math.PI, 0); g.stroke();
  for (let i = 0; i <= 14; i++) { const a = Math.PI + i / 14 * Math.PI; g.fillStyle = ['#ff6b8b', '#ffd84a', '#ffffff', '#b48cff'][i % 4]; g.beginPath(); g.arc(176 + Math.cos(a) * 42, 128 + Math.sin(a) * 42, 4, 0, 7); g.fill(); }
  const ch = (look, x, y, dir = 0, s = 1) => g.drawImage(charSpr(look, dir, 0), Math.round(x), Math.round(y), 32 * s, 48 * s);
  ['fatma', 'kemal', 'gul', 'elif', 'riza'].forEach((id, i) => NPCS[id] && ch(NPCS[id].look, 230 + (i % 3) * 30, 100 + Math.floor(i / 3) * 26 + Math.abs(Math.sin(now / 250 + i)) * -2, 1, .8));
  ch(NPCS.hasan.look, 162, 76, 0, 1); ch(sc.a, 140, 104, 2); ch(sc.b, 182, 104, 1);
  if (Math.floor(now / 500) % 2) { g.font = '12px sans-serif'; g.fillText('❤️', 170, 104 - (now / 40) % 12); }
  for (let i = 0; i < 24; i++) { g.fillStyle = ['#ff9ec4', '#ffffff', '#ffd84a'][i % 3]; g.fillRect((i * 41 + now / 30 * (1 + i % 3)) % W2, (i * 23 + now / 20) % H, 2, 2); }
}
const _drawScene0 = drawScene;
drawScene = function (g, sc, t, now) { if (sc.bg === 'wedding') return drawWedding(g, sc, t, now); return _drawScene0(g, sc, t, now); };

// ---------------- İlişkiler sekmesine eklemeler ----------------
function romTag(id) {
  const st = relSt(me.name, id), tk = npcTakenBy(id);
  if (st === 'married') return '<span class="rom">💒 Eşin</span>';
  if (st === 'engaged') return `<span class="rom">💍 Nişanlın · düğün ${Math.max(0, relOf(me.name, id).wd - W.day)} gün sonra</span>`;
  if (st === 'date') return '<span class="rom">💑 Sevgilin</span>';
  if (DATABLE[id]) return tk ? `<span>💔 ${tk} ile birlikte</span>` : '<span class="single">💘 Bekar</span>';
  return '';
}
function romMore(id) {
  const st = relSt(me.name, id); let h = '';
  if (DATABLE[id] && !st) h += '<div>💐 8 kalpte <b>Çiçek Buketi</b> verirsen sevgili olabilirsiniz. 8 kalpten sonrası için sevgili olmanız gerekir.</div>';
  if (st === 'date') h += '<div>💍 10 kalpte <b>Nişan Yüzüğü</b> verirsen nişanlanırsınız (evin büyütülmüş olmalı).</div>';
  if (st) h += `<button class="jRe" data-break="${id}">💔 Ayrıl</button>`;
  return h;
}
function romanceSummary() {
  const sp = spouseOf(me.name), c = coupleOf(me.name), dates = Object.entries((W.rel && W.rel[me.name]) || {}).filter(([, r]) => r.st === 'date').map(([id]) => NPCS[id].n);
  let s = '';
  if (sp) s += `<br>💒 ${relSt(me.name, sp) === 'married' ? 'Eşin' : 'Nişanlın'}: <b>${NPCS[sp].n}</b>`;
  if (c) s += `<br>${c.st === 'married' ? '💒 Eşin' : c.st === 'engaged' ? '💍 Nişanlın' : '💑 Sevgilin'}: <b>${partnerName(c, me.name)}</b> (oyuncu) <button class="jRe" data-breakp="${partnerName(c, me.name)}">💔 Ayrıl</button>`;
  if (dates.length) s += `<br>💑 Sevgililerin: ${dates.join(', ')}`;
  return s || '<br>💘 Bekar köylüler: Ece, Kaan, Deniz, Burak. Oyuncular da birbirine 💐 çıkma teklifi edebilir (ifade menüsü → Arkadaşınla).';
}
function romBind(P) {
  for (const b of P.querySelectorAll('[data-break]')) b.onclick = e => { e.stopPropagation(); if (confirm(`${NPCS[b.dataset.break].n} ile ayrılmak istediğine emin misin? Kalpleri düşer.`)) { act({ k: 'breakup', npc: b.dataset.break }); setTimeout(renderFriendsTab, 400); } };
  for (const b of P.querySelectorAll('[data-breakp]')) b.onclick = e => { e.stopPropagation(); if (confirm(`${b.dataset.breakp} ile ayrılmak istediğine emin misin?`)) { act({ k: 'breakup', other: b.dataset.breakp }); setTimeout(renderFriendsTab, 400); } };
}

// ---------------- Oyuncular arası arkadaşlık ----------------
const PFR_IX = { hug: 10, punch: 4, prank: 6, boo: 4, carryOk: 12, armOk: 10, halayReq: 8, dateOk: 30, propOk: 50 };
const pairKey = (a, b) => [a, b].sort().join('|');
const pfrPts = (a, b) => (W.pfr && W.pfr[pairKey(a, b)]) || 0;
function pfrBump(a, b, n) {
  if (!a || !b || a === b) return; W.pfr = W.pfr || {}; W.pfrToday = W.pfrToday || {};
  const k = pairKey(a, b), t = W.pfrToday[k] && W.pfrToday[k].d === W.day ? W.pfrToday[k] : (W.pfrToday[k] = { d: W.day, n: 0 });
  const add = Math.min(n, Math.max(0, 80 - t.n)); if (!add) return; t.n += add;
  const before = hearts(W.pfr[k] || 0); W.pfr[k] = Math.min(MAXF, (W.pfr[k] || 0) + add); dirty = true;
  const nh = hearts(W.pfr[k]); if (nh > before) { const txt = `❤️ ${a} ile ${b} arasındaki dostluk ${nh} kalp oldu!`; showChat('npc', '💞 Dostluk', txt); broadcast({ t: 'chat', id: 'npc', name: '💞 Dostluk', text: txt }); }
}
const nameOfId = id => id === me.id ? me.name : (others[id] && others[id].name);
function pfrIx(m, to) { const n = PFR_IX[m.k]; if (n) pfrBump(m.fname, nameOfId(to), n); }
function pfrTick() {
  if (role !== 'host' || !W) return;
  W.plooks = W.plooks || {}; W.pfrTog = W.pfrTog || {}; W.pfrDays = W.pfrDays || {};
  const on = [me, ...Object.values(others)].filter(p => p && p.name);
  for (const p of on) if (p.look && JSON.stringify(W.plooks[p.name]) !== JSON.stringify(p.look)) { W.plooks[p.name] = p.look; dirty = true; }
  for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) {
    const k = pairKey(on[i].name, on[j].name); if (W.pfrTog[k] === W.day) continue;
    W.pfrTog[k] = W.day; W.pfrDays[k] = (W.pfrDays[k] || 0) + 1; pfrBump(on[i].name, on[j].name, 20);
  }
}
const PPORT = {};
function lookPortrait(look) {
  const key = JSON.stringify(look || {}); if (PPORT[key]) return PPORT[key];
  const c = cnv(48, 48), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.fillStyle = '#f6e0f0'; g.fillRect(0, 0, 48, 48); g.fillStyle = '#c8a0d8'; g.fillRect(0, 38, 48, 10);
  g.drawImage(charSpr(look || DEFAULT_LOOK, 0, 0), 0, 0, 32, 34, 0, 0, 48, 51); return PPORT[key] = c.toDataURL();
}
function playersHTML() {
  const online = new Set(Object.values(others).map(o => o.name));
  const names = new Set([...online]);
  for (const k of Object.keys(W.pfr || {})) { const [a, b] = k.split('|'); if (a === me.name) names.add(b); if (b === me.name) names.add(a); }
  for (const c of W.couples || []) { if (c.a === me.name) names.add(c.b); if (c.b === me.name) names.add(c.a); }
  names.delete(me.name);
  let h = '<div class="famHead">🎮 Oyuncular</div>';
  if (!names.size) return h + '<div class="frTop">Henüz seninle oynayan kimse yok. Oda kodunu arkadaşına ver, birlikte oynadıkça burada dostluğunuz görünecek!</div>';
  for (const n of names) {
    const pts = pfrPts(me.name, n), hh = hearts(pts), part = hh >= 10 ? 1 : (pts % HEART) / HEART, c = coupleOf(me.name), isP = c && partnerName(c, me.name) === n;
    const st = isP ? (c.st === 'married' ? '💒 Eşin' : c.st === 'engaged' ? '💍 Nişanlın' : '💑 Sevgilin') : hh >= 8 ? '🤝 Can dostun' : hh >= 5 ? '😊 Yakın arkadaşın' : hh >= 2 ? '🙂 Arkadaşın' : '👋 Yeni tanıştınız';
    let hs = ''; for (let i = 0; i < 10; i++) hs += `<span class="${i < hh ? 'on' : i === hh ? 'part' : ''}" ${i === hh ? `style="--p:${Math.round(part * 100)}%"` : ''}>♥</span>`;
    const k = pairKey(me.name, n), days = (W.pfrDays && W.pfrDays[k]) || 0, today = W.pfrToday && W.pfrToday[k] && W.pfrToday[k].d === W.day ? W.pfrToday[k].n : 0;
    const look = online.has(n) ? (Object.values(others).find(o => o.name === n) || {}).look : (W.plooks && W.plooks[n]);
    const open = frOpen === 'p:' + n;
    h += `<div class="frCard player${open ? ' open' : ''}" data-id="p:${n.replace(/"/g, '')}"><img class="frPic" src="${lookPortrait(look)}"><div class="frInfo"><b></b><div class="frHearts">${hs}</div><div class="frTags"><span class="rom">${st}</span><span class="${online.has(n) ? 'ok' : ''}">${online.has(n) ? '🟢 Çevrimiçi' : '⚪ Çevrimdışı'}</span></div></div></div>`;
    if (open) h += `<div class="frMore"><div>🎮 Birlikte oynanan gün: <b>${days}</b></div><div>💗 Bugün kazanılan dostluk: <b>${today}/80</b></div><div>${hh >= 10 ? '💖 Ayrılmaz ikilisiniz!' : `Sonraki kalbe: ${HEART - (pts % HEART)} puan`}</div><div class="dim">Her gün birlikte oynamak +20 puan. Sarılmak, kucağa almak, halay, bilek güreşi ve şakalar da dostluğu artırır. İfade menüsü → 🤝 Arkadaşınla.</div>${isP ? '' : '<div class="dim">💐 Bir Çiçek Buketi ile çıkma teklif edebilirsin.</div>'}</div>`;
  }
  return h;
}
