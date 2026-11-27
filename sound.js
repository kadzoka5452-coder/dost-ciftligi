'use strict';
/* =========================================================
   Ses motoru: tüm sesler Web Audio ile anında üretilir
   (dosya yok). Efektler + ortama/havaya göre ortam sesleri.
   ========================================================= */
const SND = { ctx: null, sfx: null, amb: null, noise: null, beds: {}, timers: {}, last: 0 };
if (SETTINGS.sfx === undefined) SETTINGS.sfx = .7;
if (SETTINGS.amb === undefined) SETTINGS.amb = .55;

function audioInit() {
  if (SND.ctx) { if (SND.ctx.state === 'suspended') SND.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const c = SND.ctx = new AC();
  const comp = c.createDynamicsCompressor(); comp.connect(c.destination);
  SND.sfx = c.createGain(); SND.sfx.gain.value = SETTINGS.sfx; SND.sfx.connect(comp);
  SND.amb = c.createGain(); SND.amb.gain.value = SETTINGS.amb; SND.amb.connect(comp);
  const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  SND.noise = buf;
  // yankı (mağara için)
  SND.echo = c.createDelay(1); SND.echo.delayTime.value = .22; const fb = c.createGain(); fb.gain.value = .35;
  SND.echoOut = c.createGain(); SND.echoOut.gain.value = 0;
  SND.echo.connect(fb); fb.connect(SND.echo); SND.echo.connect(SND.echoOut); SND.echoOut.connect(SND.sfx);
  // sürekli ortam yatakları
  const bed = (name, type, freq, q, extra) => {
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.playbackRate.value = extra && extra.rate || 1;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g);
    if (extra && extra.lp) { const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = extra.lp; g.connect(f2); f2.connect(SND.amb); } else g.connect(SND.amb);
    src.start(); SND.beds[name] = { g, f, target: 0 };
  };
  bed('rain', 'highpass', 700, .5, { lp: 7000 });
  bed('wind', 'bandpass', 380, .9, { rate: .6 });
  bed('water', 'bandpass', 520, .7, { rate: .8 });
  bed('murmur', 'bandpass', 420, 1.6, { rate: .5 });
  bed('fire', 'highpass', 2500, .5);
  // mağara uğultusu
  const o1 = c.createOscillator(), o2 = c.createOscillator(), dg = c.createGain(); o1.frequency.value = 55; o2.frequency.value = 82.5; o1.type = o2.type = 'sine'; dg.gain.value = 0;
  o1.connect(dg); o2.connect(dg); dg.connect(SND.amb); o1.start(); o2.start(); SND.beds.drone = { g: dg, target: 0 };
}
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, audioInit, { passive: true }));
function setVolumes() { if (!SND.ctx) return; SND.sfx.gain.value = SETTINGS.sfx; SND.amb.gain.value = SETTINGS.amb; }

// ---- yapı taşları ----
function nz({ dur = .1, type = 'lowpass', f = 1000, f2, q = 1, g = .2, at = .004, out, when = 0, rate = 1 }) {
  const c = SND.ctx; if (!c) return; const t = c.currentTime + when;
  const s = c.createBufferSource(); s.buffer = SND.noise; s.playbackRate.value = rate;
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
  const e = c.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + at); e.gain.exponentialRampToValueAtTime(.0008, t + dur);
  s.connect(fl); fl.connect(e); e.connect(out || SND.sfx); s.start(t, Math.random() * 1.5); s.stop(t + dur + .05);
}
function tn({ type = 'sine', f = 440, f2, dur = .1, g = .15, at = .004, out, when = 0 }) {
  const c = SND.ctx; if (!c) return; const t = c.currentTime + when;
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const e = c.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + at); e.gain.exponentialRampToValueAtTime(.0008, t + dur);
  o.connect(e); e.connect(out || SND.sfx); o.start(t); o.stop(t + dur + .05);
}
const vary = (v, p = .12) => v * (1 + (Math.random() - .5) * p * 2);

// ---- efektler ----
const SFX = {
  step_grass: v => nz({ dur: .09, f: vary(900), g: .1 * v }),
  step_dirt: v => { nz({ dur: .07, type: 'bandpass', f: vary(1400), q: 1.2, g: .14 * v }); nz({ dur: .04, type: 'bandpass', f: vary(2600), q: 2, g: .05 * v, when: .015 }); },
  step_stone: v => { nz({ dur: .045, type: 'highpass', f: vary(2400), g: .1 * v }); tn({ f: vary(1700), f2: 1100, dur: .03, g: .03 * v }); },
  step_wood: v => { tn({ f: vary(150), f2: 85, dur: .08, g: .2 * v }); nz({ dur: .05, f: 500, g: .06 * v }); },
  step_sand: v => nz({ dur: .12, type: 'bandpass', f: vary(3200), q: .8, g: .05 * v }),
  step_snow: v => { nz({ dur: .1, type: 'bandpass', f: vary(1300), q: 3, g: .12 * v }); nz({ dur: .06, type: 'bandpass', f: vary(2200), q: 3, g: .06 * v, when: .04 }); },
  step_cave: v => { nz({ dur: .05, type: 'highpass', f: vary(1800), g: .1 * v, out: SND.echo }); nz({ dur: .05, type: 'highpass', f: vary(1800), g: .08 * v }); },
  chop: v => { tn({ type: 'triangle', f: vary(190), f2: 80, dur: .1, g: .3 * v }); nz({ dur: .12, type: 'bandpass', f: vary(900), q: 1.5, g: .22 * v }); },
  treefall: v => { tn({ type: 'sawtooth', f: 130, f2: 55, dur: .55, g: .07 * v }); nz({ dur: .9, f: 260, g: .45 * v, when: .45 }); nz({ dur: .5, type: 'bandpass', f: 1800, q: .6, g: .12 * v, when: .45 }); },
  pick: v => { tn({ type: 'triangle', f: vary(2300), f2: 1900, dur: .14, g: .14 * v }); nz({ dur: .05, type: 'highpass', f: 3200, g: .12 * v }); },
  rockbreak: v => { nz({ dur: .4, type: 'bandpass', f: 700, q: .8, g: .35 * v }); for (let i = 0; i < 4; i++) nz({ dur: .05, type: 'highpass', f: vary(2500, .4), g: .08 * v, when: .05 + i * .06 }); },
  hoe: v => { nz({ dur: .12, f: vary(500), g: .28 * v }); tn({ f: 110, f2: 60, dur: .08, g: .12 * v }); },
  water: v => { nz({ dur: .4, type: 'bandpass', f: vary(2600), q: .7, g: .12 * v }); nz({ dur: .3, type: 'bandpass', f: 1200, q: 1, g: .06 * v, when: .08 }); },
  swish: v => nz({ dur: .18, type: 'bandpass', f: 700, f2: 3200, q: 1.2, g: .14 * v }),
  whoosh: v => nz({ dur: .16, type: 'bandpass', f: 500, f2: 2600, q: 1.5, g: .2 * v }),
  hit: v => { tn({ type: 'square', f: vary(320), f2: 90, dur: .1, g: .12 * v }); nz({ dur: .08, f: 1500, g: .15 * v }); },
  squish: v => { tn({ f: vary(420), f2: 140, dur: .16, g: .18 * v }); nz({ dur: .1, type: 'bandpass', f: 600, q: 3, g: .1 * v }); },
  mdie: v => { tn({ type: 'triangle', f: 620, f2: 90, dur: .35, g: .16 * v }); nz({ dur: .3, f: 900, g: .12 * v }); },
  hurt: v => { tn({ type: 'sawtooth', f: 240, f2: 110, dur: .22, g: .14 * v }); },
  cast: v => { nz({ dur: .25, type: 'bandpass', f: 400, f2: 2200, q: 1.2, g: .12 * v }); },
  plop: v => { tn({ f: 900, f2: 180, dur: .12, g: .16 * v }); nz({ dur: .18, f: 1300, g: .1 * v }); },
  bite: v => { tn({ f: 700, f2: 1100, dur: .07, g: .14 * v }); tn({ f: 700, f2: 1100, dur: .07, g: .14 * v, when: .1 }); },
  catch: v => { nz({ dur: .35, type: 'bandpass', f: 1800, q: .7, g: .2 * v }); [523, 659, 784, 1047].forEach((f, i) => tn({ type: 'triangle', f, dur: .14, g: .1 * v, when: .12 + i * .07 })); },
  harvest: v => tn({ f: 480, f2: 960, dur: .09, g: .14 * v }),
  pickup: v => { tn({ type: 'triangle', f: 880, f2: 1320, dur: .07, g: .08 * v }); },
  coin: v => { tn({ type: 'square', f: 988, dur: .06, g: .06 * v }); tn({ type: 'square', f: 1319, dur: .14, g: .06 * v, when: .06 }); },
  door: v => { nz({ dur: .3, f: 380, g: .2 * v }); tn({ type: 'sawtooth', f: 95, f2: 70, dur: .25, g: .05 * v }); },
  sizzle: v => nz({ dur: .7, type: 'highpass', f: 3500, g: .12 * v }),
  eat: v => { for (let i = 0; i < 3; i++) nz({ dur: .06, type: 'bandpass', f: vary(1800, .3), q: 2, g: .12 * v, when: i * .11 }); },
  click: v => tn({ type: 'triangle', f: 660, dur: .035, g: .05 * v }),
  thunder: v => { nz({ dur: 2.6, f: 140, g: .6 * v, at: .05, out: SND.amb }); nz({ dur: 1.2, f: 400, g: .2 * v, at: .02, out: SND.amb }); },
};
function sfx(name, v = 1, x, y, map) {
  if (!SND.ctx || SETTINGS.sfx <= 0 || !SFX[name]) return;
  if (x !== undefined) { if (map && map !== me.map) return; const d = Math.hypot(x - me.x, y - me.y); if (d > 12) return; v *= Math.max(.1, 1 - d / 12); }
  try { SFX[name](v); } catch (e) { }
}
function surfaceAt(map, x, y) {
  const m = MAPS[map]; if (!m) return 'grass';
  const t = tget(m, Math.floor(x), Math.floor(y));
  if (m.id === 'farm' && W && W.soil && W.soil[K(Math.floor(x), Math.floor(y))]) return 'dirt';
  if (t === TT.D) return 'dirt'; if (t === TT.C) return 'stone'; if (t === TT.S) return 'sand'; if (t === TT.F || t === TT.BR) return 'wood';
  if (t === TT.R) return 'cave';
  if (!m.indoor && W && seasonOf(W.day) === 3) return 'snow';
  return 'grass';
}

// ---- ortam sesleri ----
let ambT = 0;
function ambientTick(dt) {
  if (!SND.ctx || !running || !W) return;
  ambT -= dt; if (ambT > 0) return; ambT = .25;
  const m = MAPS[me.map], t = W.time, w = W.weather || 'sun', out = !m.indoor, sz = seasonOf(W.day);
  const night = t >= 1230 || t < 330, B = SND.beds;
  // suya yakınlık
  let wn = 0; for (let dy = -6; dy <= 6; dy += 2) for (let dx = -6; dx <= 6; dx += 2) if (tget(m, Math.floor(me.x) + dx, Math.floor(me.y) + dy) === TT.W) wn++;
  let fountain = 0; if (m.id === 'town') fountain = Math.max(0, 1 - Math.hypot(me.x - 30.5, me.y - 19.5) / 9);
  B.rain.target = out ? (w === 'rain' ? .32 : w === 'storm' ? .5 : 0) : (w === 'rain' || w === 'storm' ? .07 : 0);
  B.wind.target = out ? (w === 'wind' ? .35 : w === 'storm' ? .3 : w === 'snow' ? .18 : m.forest ? .08 : .04) : 0;
  B.water.target = out ? Math.min(.35, wn * .02 + fountain * .3) : 0;
  B.murmur.target = m.id === 'in_inn' && t >= 660 ? .2 : 0;
  B.fire.target = m.indoor && !m.cave && m.props.some(p => p.k === 'fireplace' || p.k === 'forge') ? .03 : 0;
  B.drone.target = m.cave ? .05 : 0;
  SND.echoOut.gain.value = m.cave ? .6 : 0;
  const now = SND.ctx.currentTime;
  for (const b of Object.values(B)) b.g.gain.setTargetAtTime(b.target, now, .6);
  B.wind.f.frequency.setTargetAtTime(300 + Math.sin(now * .3) * 120, now, .5);
  B.water.f.frequency.setTargetAtTime(480 + Math.sin(now * .8) * 140, now, .3);
  // rastgele olaylar
  const r = Math.random(), A = SND.amb;
  if (out && !night && w !== 'rain' && w !== 'storm' && sz !== 3 && r < (m.forest ? .35 : .15)) chirp(A);
  if (out && night && w === 'sun' && sz !== 3 && r < .5) cricket(A);
  if (m.cave && r < .12) { const f = 900 + Math.random() * 900; tn({ f, f2: f * .6, dur: .08, g: .05, out: SND.echo }); }
  if (B.fire.target && r < .5) nz({ dur: .03, type: 'highpass', f: 2000 + Math.random() * 3000, g: .05 + Math.random() * .05, out: A });
  if (m.id === 'farm' && out && !night && W.animals.length && r < .03) { const a = W.animals[Math.floor(Math.random() * W.animals.length)]; if (Math.hypot(a.x - me.x, a.y - me.y) < 10) animalCall(a.k, A); }
}
function chirp(out) { const base = 2400 + Math.random() * 2200, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) tn({ f: base * (1 + Math.random() * .2), f2: base * (1.3 + Math.random() * .3), dur: .06 + Math.random() * .04, g: .025 + Math.random() * .02, out, when: i * (.08 + Math.random() * .05) }); }
function cricket(out) { const f = 4300 + Math.random() * 500; for (let i = 0; i < 3; i++) tn({ type: 'square', f, dur: .025, g: .008, out, when: i * .05 }); }
function animalCall(k, out) {
  if (k === 'chicken' || k === 'duck') { for (let i = 0; i < 3; i++) tn({ type: 'square', f: k === 'duck' ? 380 : 700, f2: k === 'duck' ? 300 : 900, dur: .07, g: .025, out, when: i * .1 }); }
  else if (k === 'cow') tn({ type: 'sawtooth', f: 160, f2: 110, dur: .7, g: .03, out });
  else if (k === 'sheep' || k === 'goat') tn({ type: 'sawtooth', f: 420, f2: 380, dur: .45, g: .02, out });
  else if (k === 'dog') { tn({ type: 'square', f: 420, f2: 260, dur: .1, g: .03, out }); tn({ type: 'square', f: 420, f2: 260, dur: .1, g: .03, out, when: .18 }); }
  else if (k === 'cat') tn({ type: 'triangle', f: 700, f2: 1000, dur: .3, g: .025, out });
}
