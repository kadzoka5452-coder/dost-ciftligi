'use strict';
/* =========================================================
   Yeme / içme animasyonu
   - Yemek hemen bitmez: el yemeği ağza götürür, ısırık alınır,
     kırıntılar düşer; içecekte bardak eğilir, sıcaklarda buhar çıkar.
   - Yürümeye başlarsan yarıda kalır, eşya harcanmaz.
   - Taburede / bankta otururken yenirse oturmaya devam edilir.
   - İfade olarak yayınlandığı için arkadaşın da animasyonu görür.
   ========================================================= */
const DRINK_E = new Set(['☕', '🍺', '🥛', '🍵', '🧃', '🥤', '🍷', '🧋', '🫖', '💧', '🍶']);
function isDrink(id) {
  const it = IT[id]; if (!it) return false;
  return DRINK_E.has(it.e) || !!it.cup || id === 'iksir' || /^keg_|cay|kahve|ayran|limonata|salep|bira|suyu|pinar|iksir|serbet|sahlep/.test(id);
}
const HOT_DRINK = /cay|kahve|salep|sahlep|corba/;
Object.assign(EMOTES, { eat: { e: '🍽️', n: '', dur: 60000 }, yum: { e: '😋', n: '', dur: 1100 } });
if (typeof EMO_FACE !== 'undefined') Object.assign(EMO_FACE, { eat: ['happy', 'o'], yum: ['happy', 'grin'] });
if (typeof USE_ANIM !== 'undefined') USE_ANIM.delete('🍽️');
// ses: tek ısırık ve yudum
Object.assign(SFX, {
  crunch: v => { nz({ dur: .05, type: 'bandpass', f: vary(2000, .3), q: 2.2, g: .11 * v }); nz({ dur: .04, type: 'bandpass', f: vary(1200, .3), q: 2, g: .07 * v, when: .05 }); },
  gulp: v => { tn({ f: vary(260, .1), f2: 150, dur: .11, g: .1 * v }); nz({ dur: .05, type: 'lowpass', f: 600, g: .05 * v, when: .02 }); },
});

let EAT = null;
const EAT_CYC = { food: 640, drink: 620 };
function startEat(id) {
  const it = IT[id]; if (!it || !it.food) return;
  if (energy >= ENERGYMAX && me.hp >= HPMAX) return toast('Karnın tok 😊');
  if (EAT || (me.emote && me.emote.k === 'eat')) return;
  const drink = isDrink(id), dur = drink ? 1900 : 2600, seat = !!(me.emote && me.emote.seat && me.sitFrom);
  const t = Date.now();
  me.emote = { k: 'eat', t, item: id, drink: drink ? 1 : 0, dur, ...(seat ? { seat: 1 } : {}) };
  EAT = { id, t0: t, dur, drink, bites: 0, seat };
}
// yeme zamanlayıcısı (çizimden bağımsız, sekme arka plandayken de doğru biter)
setInterval(() => {
  if (!EAT) return;
  const em = me.emote;
  if (!em || em.k !== 'eat' || em.t !== EAT.t0 || me.faint) { EAT = null; return; } // yürüdü ya da başka bir şey yaptı: yarıda kaldı
  const el = Date.now() - EAT.t0, cyc = EAT.drink ? EAT_CYC.drink : EAT_CYC.food;
  const b = Math.floor((el + cyc * .62) / cyc); // elin ağza değdiği an
  if (b > EAT.bites && el < EAT.dur - 150) { EAT.bites = b; sfx(EAT.drink ? 'gulp' : 'crunch', .6); }
  if (el >= EAT.dur) {
    const { id, seat } = EAT; EAT = null;
    me.emote = seat ? { k: 'sit', t: Date.now(), seat: 1 } : { k: 'yum', t: Date.now() };
    if (invCount(id) > 0) eat(id);
  }
}, 60);

// ---------------- çizim ----------------
const BITE_CACHE = {};
function bittenIcon(id, stage) {
  const k = id + '|' + stage; if (BITE_CACHE[k]) return BITE_CACHE[k];
  const src = ICON[id]; if (!src) return null;
  const c = document.createElement('canvas'); c.width = 16; c.height = 16; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(src, 0, 0, 16, 16);
  if (stage > 0) {
    g.globalCompositeOperation = 'destination-out';
    const bites = [[13, 4, 3.2], [15, 9, 3.4], [11, 1, 3], [14, 14, 3.4], [8, 2, 3.2], [9, 8, 4]];
    for (let i = 0; i < Math.min(bites.length, stage * 2); i++) { const [x, y, r] = bites[i]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    if (stage >= 3) { g.fillRect(9, 0, 7, 16); }
  }
  return BITE_CACHE[k] = c;
}
function crumbCol(id) {
  const k = 'c|' + id; if (BITE_CACHE[k]) return BITE_CACHE[k];
  let col = '#d8b27a';
  try { const s = ICON[id]; const d = s.getContext('2d').getImageData(0, 0, s.width, s.height).data; let best = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { const sat = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); if (sat > best) { best = sat; col = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; } } } catch (e) { }
  return BITE_CACHE[k] = col;
}
function drawEat(g, p, em, look, X, Y, now, h) {
  const el = Math.max(0, Date.now() - (em.t || 0)), dur = em.dur || 2400, drink = !!em.drink, id = em.item;
  const cyc = drink ? EAT_CYC.drink : EAT_CYC.food, c = (el % cyc) / cyc, prog = Math.min(1, el / dur);
  // kol kaldırma eğrisi: kaldır (0–.4) → ağızda (.4–.68) → indir (.68–1)
  const ease = x => x * x * (3 - 2 * x);
  let a = c < .4 ? ease(c / .4) : c < .68 ? 1 : 1 - ease((c - .68) / .32);
  if (el > dur - 200) a *= Math.max(0, (dur - el) / 200);
  const atMouth = c >= .4 && c < .68;
  const dir = p.dir, seat = !!em.seat;
  if (seat) { Y -= 7; g.drawImage(charSpr(look, dir, 0), 0, 40, 32, 8, X - 8, Y, 16, 4); }
  // yüz: ağızdayken "o", indirince çiğneme
  const chew = !atMouth && !drink && Math.floor(now / 140) % 2;
  const lk = { ...look, es: drink && atMouth ? 'happy' : (look.es || 'happy'), ms: atMouth ? 'o' : chew ? 'flat' : 'smile' };
  if (dir === 3) { // sırtı dönük: yalnızca gövde ve hafif omuz hareketi
    if (seat) g.drawImage(charSpr(lk, 3, 0), 0, 0, 32, 36, X - 8, Y - 18, 16, 18); else h.body(3, 0, 0, a > .5 ? -.5 : 0);
    h.tag(); h.say(); return true;
  }
  const side = dir === 1 || dir === 2, sx = dir === 1 ? -1 : 1;
  const spr = charSpr(Object.assign({}, lk, { noArm: 1 }), dir, 0);
  if (seat) g.drawImage(spr, 0, 0, 32, 36, X - 8, Y - 18, 16, 18); else g.drawImage(spr, X - 8, Y - 23, 16, 24);
  if (seat) { g.fillStyle = shade(look.pants || '#3d5a8a', 0); g.fillRect(X - 4, Y - 2, 8, 2); }
  const by = seat ? Y + 5 : Y; // kol koordinatları ayakta duruşa göre
  // dinlenen kol
  if (!side) h.limb(X - 4.3, by - 11, X - 4.8, by - 5.5);
  // yiyen kol: omuzdan ağza
  const shX = side ? X + sx * 1.5 : X + 4.3, shY = by - 11;
  const rest = side ? [X + sx * 4.5, by - 6.5] : [X + 5.4, by - 6.6], mouth = side ? [X + sx * 4.2, by - 14.2] : [X + 2.2, by - 13.6];
  const hx = rest[0] + (mouth[0] - rest[0]) * a, hy = rest[1] + (mouth[1] - rest[1]) * a;
  // eşya
  const stage = drink ? 0 : Math.min(3, Math.floor(prog * 3.6));
  const ic = id ? bittenIcon(id, stage) : null, sz = 7;
  const drawItem = () => {
    if (!ic) return;
    g.save(); g.translate(hx + (side ? sx * .5 : -.5), hy - 2.5);
    if (drink) g.rotate((side ? sx : -1) * a * (.55 + prog * .5)); else g.rotate((side ? sx : -1) * .12 * a);
    if (side && sx < 0) g.scale(-1, 1);
    g.drawImage(ic, -sz / 2, -sz / 2, sz, sz); g.restore();
  };
  if (side) { drawItem(); h.limb(shX, shY, hx, hy); } else { h.limb(shX, shY, hx, hy); drawItem(); }
  // kırıntılar: her ısırıktan sonra ağızdan düşer
  if (!drink && id) {
    const sinceBite = (el % cyc) - cyc * .45, col = crumbCol(id);
    if (sinceBite > 0 && sinceBite < 420) {
      const k = sinceBite / 420;
      for (let i = 0; i < 4; i++) {
        const seed = (Math.floor(el / cyc) * 7 + i * 13) % 11, dx = (seed - 5) * .45 * k * 3, dy = k * k * 9 + i * .4;
        g.globalAlpha = 1 - k * .7; g.fillStyle = i % 2 ? col : '#f3dcae'; g.fillRect(Math.round(mouth[0] + dx), Math.round(mouth[1] + 1 + dy), 1, 1);
      }
      g.globalAlpha = 1;
    }
  }
  // sıcak içecek: bardak inikken buhar
  if (drink && id && HOT_DRINK.test(id) && a < .6) {
    for (let i = 0; i < 2; i++) {
      const t2 = ((now / 900) + i * .5) % 1; g.globalAlpha = (1 - t2) * .55; g.fillStyle = '#ffffff';
      g.fillRect(Math.round(hx - 1 + i * 2 + Math.sin(now / 200 + i * 2) * 1), Math.round(hy - 6 - t2 * 6), 1, 2);
    }
    g.globalAlpha = 1;
  }
  // yudum: ağızdayken küçük dalga
  if (drink && atMouth) { g.fillStyle = '#ffffffaa'; g.fillRect(Math.round(X + (side ? sx * 1 : -1)), Math.round(by - 9), 1, 1); }
  // ilerleme çubuğu (yalnızca kendin için)
  if (p === me) {
    const w = 14, bx = X - w / 2, py = (seat ? Y - 25 : Y - 30);
    g.fillStyle = '#1a0e06cc'; g.fillRect(bx - 1, py - 1, w + 2, 4);
    g.fillStyle = '#3a2614'; g.fillRect(bx, py, w, 2);
    g.fillStyle = drink ? '#7fc4ff' : '#ffd36a'; g.fillRect(bx, py, Math.max(1, Math.round(w * prog)), 2);
  }
  h.tag(seat ? 5 : 0); h.say(); return true;
}
addEventListener('load', () => {
  if (typeof drawEmote2 !== 'function') return;
  const _de = drawEmote2;
  drawEmote2 = function (g, p, em, look, X, Y, now) {
    if (em && em.k === 'eat') {
      const skin = look.skin || '#f3c391', sleeve = look.armC || look.shirt || '#3498db';
      const h = {
        body: (dir, fr, dx = 0, dy = 0) => g.drawImage(charSpr(look, dir, fr || 0), Math.round(X - 8 + dx), Math.round(Y - 23 + dy), 16, 24),
        tag: (dy = 0) => nameTag(g, p.name, X, Y + dy, '#fff'),
        say: () => { if (p.say && p.say.until > Date.now()) bubble(g, p.say.text, X, Y - 50); },
        limb: (x0, y0, x1, y1, col = sleeve) => { g.lineCap = 'round'; g.strokeStyle = OUTC; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.fillStyle = OUTC; g.fillRect(x1 - 1.5, y1 - 1.5, 3, 3); g.fillStyle = skin; g.fillRect(x1 - 1, y1 - 1, 2, 2); g.lineCap = 'butt'; },
      };
      try { return drawEat(g, p, em, look, X, Y, now, h); } catch (e) { return false; }
    }
    return _de(g, p, em, look, X, Y, now);
  };
});
