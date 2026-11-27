'use strict';
/* =========================================================
   Arka plan müziği: mevsime, saate, havaya ve mekana göre
   değişen, anında üretilen sakin çiptün melodiler
   ========================================================= */
if (SETTINGS.mus === undefined) SETTINGS.mus = .45;
const MUS = { bus: null, mode: null, next: 0, step: 0, bar: 0, fade: 1, timer: 0 };
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
const TRACKS = {
  spring: { bpm: 96, root: 62, scale: [0, 2, 4, 7, 9], prog: [0, 3, 4, 0], lead: 'triangle', bass: 'sine', pad: 1, dens: .55, oct: 12 },
  summer: { bpm: 112, root: 65, scale: [0, 2, 4, 7, 9], prog: [0, 4, 5, 3], lead: 'square', bass: 'triangle', pad: 0, dens: .7, oct: 12, perc: 1 },
  fall: { bpm: 88, root: 57, scale: [0, 2, 3, 7, 8], prog: [0, 5, 3, 4], lead: 'triangle', bass: 'sine', pad: 1, dens: .5, oct: 12 },
  winter: { bpm: 72, root: 64, scale: [0, 2, 4, 7, 11], prog: [0, 5, 3, 4], lead: 'sine', bass: 'sine', pad: 1, dens: .4, oct: 24, bell: 1 },
  night: { bpm: 64, root: 57, scale: [0, 3, 5, 7, 10], prog: [0, 5, 3, 0], lead: 'sine', bass: 'sine', pad: 1, dens: .3, oct: 12 },
  rain: { bpm: 70, root: 60, scale: [0, 2, 3, 7, 10], prog: [0, 3, 5, 4], lead: 'triangle', bass: 'sine', pad: 1, dens: .35, oct: 12 },
  mine: { bpm: 80, root: 48, scale: [0, 1, 5, 7, 8], prog: [0, 0, 1, 0], lead: 'triangle', bass: 'sawtooth', pad: 0, dens: .3, oct: 12, low: 1 },
  inn: { bpm: 118, root: 62, scale: [0, 2, 4, 5, 7, 9], prog: [0, 3, 4, 0], lead: 'square', bass: 'triangle', pad: 0, dens: .75, oct: 12, perc: 1 },
  fest: { bpm: 126, root: 67, scale: [0, 2, 4, 7, 9], prog: [0, 4, 3, 4], lead: 'square', bass: 'triangle', pad: 0, dens: .8, oct: 12, perc: 1 },
};
function musMode() {
  if (!W || !running || !MAPS[me.map]) return 'spring';
  const m = MAPS[me.map];
  if (m.cave) return 'mine';
  if (me.map === 'in_inn') return 'inn';
  if (typeof festActive === 'function' && festActive() && me.map === 'town') return 'fest';
  if (W.time >= 1230 || W.time < 330) return 'night';
  if (!m.indoor && (W.weather === 'rain' || W.weather === 'storm')) return 'rain';
  return ['spring', 'summer', 'fall', 'winter'][seasonOf(W.day)];
}
function mnote(f, t, dur, type, g, at = .02) {
  const c = SND.ctx, o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + at); e.gain.setTargetAtTime(0, t + dur * .6, dur * .35);
  o.connect(e); e.connect(MUS.bus); o.start(t); o.stop(t + dur * 2 + .1);
}
function mperc(t, kind) {
  const c = SND.ctx, s = c.createBufferSource(); s.buffer = SND.noise; const f = c.createBiquadFilter(), e = c.createGain();
  if (kind === 'k') { mnote(90, t, .12, 'sine', .25, .003); return; }
  f.type = 'highpass'; f.frequency.value = kind === 'h' ? 7000 : 2500; e.gain.setValueAtTime(kind === 'h' ? .05 : .08, t); e.gain.exponentialRampToValueAtTime(.001, t + (kind === 'h' ? .04 : .1));
  s.connect(f); f.connect(e); e.connect(MUS.bus); s.start(t, Math.random()); s.stop(t + .15);
}
const musRng = seed => { let s = seed >>> 0 || 1; return () => (s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), ((s >>>= 0) % 1000) / 1000); };
function musSchedule() {
  const c = SND.ctx; if (!c) return;
  if (!MUS.bus) { MUS.bus = c.createGain(); MUS.bus.gain.value = 0; MUS.bus.connect(c.destination); }
  const target = SETTINGS.mus * (document.hidden ? 0 : 1);
  const mode = musMode();
  if (mode !== MUS.mode) { if (MUS.mode && MUS.fade > 0) { MUS.fade -= .08; MUS.bus.gain.setTargetAtTime(target * Math.max(0, MUS.fade), c.currentTime, .05); if (MUS.fade > 0) return; } MUS.mode = mode; MUS.step = 0; MUS.bar = 0; MUS.next = c.currentTime + .1; }
  MUS.fade = Math.min(1, MUS.fade + .05); MUS.bus.gain.setTargetAtTime(target * MUS.fade, c.currentTime, .3);
  if (target <= 0) { MUS.next = c.currentTime + .1; return; }
  const T = TRACKS[mode], sp = 60 / T.bpm / 4;
  if (MUS.next < c.currentTime - .5) MUS.next = c.currentTime + .05;
  while (MUS.next < c.currentTime + .25) {
    const t = MUS.next, st = MUS.step % 16, bar = MUS.bar, deg = T.prog[bar % T.prog.length], phrase = Math.floor(bar / 4);
    const sc = T.scale, chord = [0, 2, 4].map(i => T.root + sc[(deg + i) % sc.length] + (deg + i >= sc.length ? 12 : 0));
    if (st === 0 && T.pad) for (const n of chord) mnote(NOTE(n), t, sp * 16, 'sine', .035, .4);
    if (st % 8 === 0 || (T.perc && st === 10)) mnote(NOTE(chord[0] - 24 + (T.low ? 0 : 0)), t, sp * (T.perc ? 3 : 6), T.bass, T.low ? .05 : .09, .01);
    if (T.perc) { if (st % 8 === 0) mperc(t, 'k'); if (st % 4 === 2) mperc(t, 'h'); if (st === 4 || st === 12) mperc(t, 's'); }
    const R = musRng((phrase % 2 ? 7 : 3) * 1000 + (bar % 4) * 97 + st * 13 + mode.length * 31);
    if (R() < T.dens * (st % 2 ? .45 : 1)) {
      const idx = Math.floor(R() * sc.length * 1.6), n = T.root + T.oct + sc[idx % sc.length] + (idx >= sc.length ? 12 : 0) + (st === 0 ? 0 : 0);
      mnote(NOTE(n), t, sp * (R() < .3 ? 4 : 2), T.lead, T.lead === 'square' ? .028 : .05);
      if (T.bell && R() < .3) mnote(NOTE(n + 12), t + sp, sp * 6, 'sine', .02, .005);
    }
    MUS.next += sp; MUS.step++; if (MUS.step % 16 === 0) MUS.bar++;
  }
}
setInterval(() => { try { musSchedule(); } catch (e) { } }, 60);
