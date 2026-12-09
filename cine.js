'use strict';
/* =========================================================
   Sinematik ara sahneler: sinema şeritleri, yavaş kamera
   hareketi, karartma geçişleri, sis/kor/toz atmosferi, vinyet,
   film greni, şimşek; satır efektleri (sarsıntı, flaş, kalp
   atışı, fısıltı, gölge), konuşan kişinin portresi ve ses.
   ========================================================= */
const CINE = { sc: null, t0: 0, shake: 0, flash: 0, flashC: '#fff', dark: 0, red: 0, alert: 0, shadow: 0, bolt: 0, lb: 0, chars: 0, drone: null, story: false };
const DARK_BG = new Set(['phone', 'well', 'ritual', 'gate', 'gate2', 'night', 'mine', 'cave', 'forestnight', 'lakenight', 'city', 'grave', 'spring']);
const FOG_BG = new Set(['well', 'ritual', 'gate', 'grave', 'forestnight', 'night']);
const _dsCine = drawScene;
drawScene = function (g, sc, t, now) {
  if (sc !== CINE.sc) { CINE.sc = sc; CINE.t0 = now; CINE.alert = 0; }
  if (!CINE.lb) CINE.lb = now;
  const st = (now - CINE.t0) / 1000, dark = DARK_BG.has(sc.bg);
  // kamera: yavaş yakınlaşma / uzaklaşma / kaydırma + sarsıntı
  const cam = sc.cam || (sc.bg === 'letter' ? 'pan' : 'in'), k = Math.min(st, 14);
  let z = 1, ox = 0, oy = 0;
  if (cam === 'in') z = 1 + k * .007; else if (cam === 'out') z = 1.1 - k * .007; else if (cam === 'pan') { z = 1.06; ox = 8 - k * 1.1; }
  if (CINE.shake > now) { const s = (CINE.shake - now) / 500 * 3; ox += (Math.random() - .5) * s; oy += (Math.random() - .5) * s; }
  g.save(); g.translate(160, 90); g.scale(z, z); g.translate(-160 + ox, -90 + oy);
  if (!(typeof sceneArt === 'function' && sceneArt(g, sc, t, now, _dsCine))) _dsCine(g, sc, t, now);
  // gölge: kadrajın önünden süzülen siluet
  if (CINE.shadow && now - CINE.shadow < 1600 && typeof shadowSpr === 'function') { const q = (now - CINE.shadow) / 1600; g.globalAlpha = Math.sin(q * Math.PI) * .9; g.drawImage(shadowSpr(), -40 + q * 400, 70, 40, 60); g.globalAlpha = 1; }
  g.restore();
  // atmosfer
  if (FOG_BG.has(sc.bg)) for (let i = 0; i < 7; i++) { const x = ((now / 60 * (.4 + i * .1) + i * 70) % 420) - 50, y = 110 + (i % 3) * 18 + Math.sin(now / 1400 + i) * 4; g.fillStyle = `rgba(${sc.bg === 'ritual' ? '60,40,60' : '170,180,200'},${.06 + (i % 2) * .03})`; g.beginPath(); g.ellipse(x, y, 60, 9, 0, 0, 7); g.fill(); }
  if (sc.bg === 'ritual') for (let i = 0; i < 14; i++) { const p = ((now / 1000 * (.3 + (i % 4) * .1) + i * .37) % 1); g.fillStyle = `rgba(255,${140 + (i % 3) * 30},60,${1 - p})`; g.fillRect(150 + Math.sin(i * 7 + now / 400) * 18, 140 - p * 90, 1, 1); }
  if (sc.bg === 'mine' || sc.bg === 'gate' || sc.bg === 'gate2' || sc.bg === 'cave') for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(220,210,190,.35)'; g.fillRect((i * 53 + now / 80 * (1 + i % 3)) % 320, (i * 29 + now / 120) % 180, 1, 1); }
  // şimşek (mühür sahnelerinde ve yüksek gerilimde)
  if ((sc.bg === 'gate' || CINE.bolt > now) && Math.random() < (sc.bg === 'gate' ? .004 : 0)) CINE.bolt = now + 180;
  if (CINE.bolt > now) { g.fillStyle = `rgba(230,220,255,${(CINE.bolt - now) / 180 * .6})`; g.fillRect(0, 0, 320, 180); }
  // flaş, karartma, kızıl ton
  if (CINE.flash > now) { g.globalAlpha = (CINE.flash - now) / 600; g.fillStyle = CINE.flashC; g.fillRect(0, 0, 320, 180); g.globalAlpha = 1; }
  if (CINE.dark > now) { g.fillStyle = `rgba(0,0,0,${.55 * Math.min(1, (CINE.dark - now) / 600)})`; g.fillRect(0, 0, 320, 180); }
  if (CINE.red > now) { g.fillStyle = `rgba(160,0,20,${.25 * Math.min(1, (CINE.red - now) / 800) * (.7 + .3 * Math.sin(now / 90))})`; g.fillRect(0, 0, 320, 180); }
  // vinyet ve film greni
  const vg = g.createRadialGradient(160, 90, 60, 160, 90, 200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${dark ? .7 : .35})`); g.fillStyle = vg; g.fillRect(0, 0, 320, 180);
  if (dark) for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .06})`; g.fillRect(Math.random() * 320, Math.random() * 180, 1, 1); }
  // sahne geçişi: karanlıktan açılış
  if (st < .8) { g.fillStyle = `rgba(0,0,0,${1 - st / .8})`; g.fillRect(0, 0, 320, 180); }
  // sinema şeritleri
  const lb = Math.min(1, (now - CINE.lb) / 600) * 15; g.fillStyle = '#000'; g.fillRect(0, 0, 320, lb); g.fillRect(0, 180 - lb, 320, lb);
  // daktilo sesi
  const el = $('storyLine'), n = el ? el.textContent.length : 0; if (n > CINE.chars + 2) { CINE.chars = n; if (typeof tn === 'function' && SND.ctx) tn({ type: 'square', f: dark ? 180 + Math.random() * 30 : 520 + Math.random() * 80, dur: .025, g: .02 }); } else if (n < CINE.chars) CINE.chars = n;
  cineDrone(dark && storyPlaying ? sc.bg : null);
};
// satır efektleri
function cineLine(fx, who, sc) {
  CINE.chars = 0; cinePortrait(who, sc);
  if (!fx) return; const now = performance.now(), has = w => fx.split(' ').includes(w);
  if (has('shake')) CINE.shake = now + 500;
  if (has('flash')) { CINE.flash = now + 600; CINE.flashC = '#ffffff'; }
  if (has('dark')) CINE.dark = now + 1600;
  if (has('red')) CINE.red = now + 2200;
  if (has('alert')) CINE.alert = now;
  if (has('shadow')) CINE.shadow = now;
  if (has('thunder')) { CINE.bolt = now + 220; cineSnd('thunder'); }
  if (has('beat')) cineSnd('beat');
  if (has('whisper')) cineSnd('whisper');
  if (has('shake') || has('alert')) vibrate && vibrate(60);
}
function cineSnd(k) {
  if (!SND.ctx || typeof nz !== 'function') return; const v = Math.max(.2, SETTINGS.sfx ?? .7);
  if (k === 'beat') { tn({ type: 'sine', f: 62, f2: 40, dur: .16, g: .5 * v }); tn({ type: 'sine', f: 58, f2: 38, dur: .16, g: .4 * v, when: .26 }); tn({ type: 'sine', f: 62, f2: 40, dur: .16, g: .45 * v, when: .9 }); tn({ type: 'sine', f: 58, f2: 38, dur: .16, g: .35 * v, when: 1.16 }); }
  else if (k === 'thunder') { nz({ dur: 1.6, type: 'lowpass', f: 400, f2: 80, g: .5 * v, at: .02 }); nz({ dur: .3, type: 'highpass', f: 2000, g: .15 * v }); }
  else if (k === 'whisper') { for (let i = 0; i < 4; i++) nz({ dur: .5 + Math.random() * .4, type: 'bandpass', f: 1800 + Math.random() * 1200, q: 6, g: .08 * v, at: .15, when: i * .35 }); }
}
// karanlık sahnelerde alçak uğultu
function cineDrone(bg) {
  const c = SND.ctx; if (!c) return;
  if (bg && !CINE.drone) { const gn = c.createGain(); gn.gain.value = 0; gn.connect(c.destination); const o1 = c.createOscillator(), o2 = c.createOscillator(); o1.type = 'sine'; o2.type = 'sine'; o1.frequency.value = 55; o2.frequency.value = 58.3; o1.connect(gn); o2.connect(gn); o1.start(); o2.start(); gn.gain.setTargetAtTime(.05 * (SETTINGS.mus ?? .45) / .45, c.currentTime, .8); CINE.drone = { gn, o1, o2 }; }
  else if (!bg && CINE.drone) { const d = CINE.drone; CINE.drone = null; d.gn.gain.setTargetAtTime(0, c.currentTime, .4); setTimeout(() => { try { d.o1.stop(); d.o2.stop(); } catch (e) { } }, 1500); }
}
setInterval(() => { if (!storyPlaying) { CINE.lb = 0; if (CINE.drone) cineDrone(null); } }, 300);
// konuşanın portresi
const LOOK_PORT = {};
function lookPortrait(look, key, hood) {
  if (LOOK_PORT[key]) return LOOK_PORT[key];
  const c = cnv(48, 48), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = hood ? '#1a1220' : '#3a2a3a'; g.fillRect(0, 0, 48, 48);
  if (hood) { g.fillStyle = '#0a080e'; g.beginPath(); g.ellipse(24, 30, 18, 22, 0, 0, 7); g.fill(); g.fillStyle = '#ff3a2a'; g.fillRect(17, 26, 3, 3); g.fillRect(28, 26, 3, 3); }
  else g.drawImage(charSpr(look, 0, 0), 0, 0, 32, 30, 0, 2, 48, 45);
  return LOOK_PORT[key] = c.toDataURL();
}
function cinePortrait(who, sc) {
  const el = $('storyWho'); if (!el) return; let p = $('storyPic');
  if (!p) { p = document.createElement('img'); p.id = 'storyPic'; $('storyTxt').prepend(p); const col = document.createElement('div'); col.id = 'storyCol'; $('storyTxt').insertBefore(col, $('storyTxt').querySelector('i')); col.append($('storyWho'), $('storyLine')); }
  const name = String(who || '').replace(/^[^A-Za-zÇĞİÖŞÜçğıöşü]+/, '').trim();
  let url = null;
  if (name) { const id = Object.keys(NPCS).find(k => NPCS[k].n === name || NPCS[k].n.endsWith(' ' + name.split(' ').pop()) && name.split(' ').length > 1 && NPCS[k].n.includes(name.split(' ').pop())); if (id) url = portraitURL(id); }
  if (!url && /Dede|Osman/.test(name)) url = lookPortrait(DEDE_LOOK, 'dede');
  if (!url && /Kerem/.test(name)) url = lookPortrait(KEREM_LOOK, 'kerem');
  if (!url && /Kukuletal|Halka/.test(name)) url = lookPortrait(null, 'hood', 1);
  if (url) { p.src = url; p.style.display = ''; } else p.style.display = 'none';
}
// hikaye satırlarına efektler ve kamera
(function cineScript() {
  const fx = (s, i, l, f) => { const sc = SCENES[s] && SCENES[s][i]; if (sc && sc.lines[l]) sc.lines[l][2] = f; };
  const cam = (s, i, c) => { const sc = SCENES[s] && SCENES[s][i]; if (sc) sc.cam = c; };
  fx('intro', 0, 1, 'beat'); fx('intro', 1, 0, 'beat dark'); fx('intro', 1, 2, 'whisper'); fx('intro', 2, 2, 'beat'); fx('intro', 3, 1, 'whisper dark'); cam('intro', 3, 'pan');
  fx('c1', 0, 1, 'beat'); fx('c1', 0, 3, 'shadow whisper dark');
  fx('c2', 0, 0, 'whisper'); fx('c2', 0, 3, 'beat dark');
  fx('c3', 0, 3, 'shake beat');
  fx('c4', 0, 0, 'whisper'); fx('c4', 0, 2, 'dark');
  fx('c5', 0, 2, 'whisper red'); fx('c5', 0, 4, 'alert shake flash beat'); cam('c5', 0, 'in');
  fx('c6', 0, 2, 'beat');
  fx('fin', 0, 1, 'whisper'); fx('fin', 0, 2, 'shake thunder'); fx('fin', 0, 3, 'shake thunder red');
  fx('fin', 1, 0, 'flash shake'); fx('fin', 1, 1, 'thunder flash'); fx('fin', 1, 2, 'whisper'); cam('fin', 1, 'out');
})();
