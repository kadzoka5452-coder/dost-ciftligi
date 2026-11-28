'use strict';
/* =========================================================
   Arka plan müziği: mevsime, saate, havaya ve mekana göre
   değişen sakin şarkılar. Her parçanın akılda kalan bir
   ana melodisi var (A A B A formu), yumuşak arpej, bas ve
   pad eşliği; her turdan sonra kısa bir nefes arası verir.
   ========================================================= */
if (SETTINGS.mus === undefined) SETTINGS.mus = .45;
const MUS = { bus: null, mode: null, next: 0, step: 0, bar: 0, fade: 1, timer: 0, songs: {} };
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10];
// A ve B bölümlerinin akorları (dizi derecesi), her akor bir ölçü
const TRACKS = {
  spring: { bpm: 84, root: 62, sc: MAJ, A: [0, 5, 3, 4], B: [3, 4, 2, 5], lead: 'triangle', seed: 11, arp: 1, rest: 4 },
  summer: { bpm: 92, root: 65, sc: MAJ, A: [0, 3, 0, 4], B: [5, 3, 1, 4], lead: 'triangle', seed: 23, arp: 1, rest: 4, shaker: 1 },
  fall:   { bpm: 76, root: 57, sc: MIN, A: [0, 5, 2, 6], B: [3, 0, 3, 4], lead: 'triangle', seed: 37, arp: 1, rest: 4 },
  winter: { bpm: 66, root: 64, sc: MAJ, A: [0, 4, 5, 3], B: [1, 4, 0, 4], lead: 'sine', seed: 41, arp: 1, bell: 1, rest: 6 },
  night:  { bpm: 58, root: 57, sc: MAJ, A: [0, 3, 5, 4], B: [3, 0, 1, 4], lead: 'sine', seed: 53, arp: 1, bell: 1, rest: 8 },
  rain:   { bpm: 64, root: 60, sc: MIN, A: [0, 5, 3, 4], B: [5, 6, 0, 4], lead: 'sine', seed: 61, arp: 1, rest: 6 },
  mine:   { bpm: 60, root: 50, sc: DOR, A: [0, 0, 6, 0], B: [3, 3, 6, 4], lead: 'sine', seed: 71, arp: 1, rest: 8, low: 1 },
  inn:    { bpm: 100, root: 62, sc: MAJ, A: [0, 3, 4, 0], B: [5, 3, 1, 4], lead: 'triangle', seed: 83, arp: 1, rest: 2, shaker: 1, kick: 1 },
  fest:   { bpm: 112, root: 67, sc: MAJ, A: [0, 4, 5, 3], B: [3, 4, 0, 4], lead: 'triangle', seed: 97, arp: 1, rest: 2, shaker: 1, kick: 1 },
};
const RHY = [[0, 4, 8, 10, 12, 16, 20, 24], [0, 2, 4, 8, 12, 16, 18, 20, 24], [0, 6, 8, 12, 16, 22, 24], [0, 4, 6, 8, 12, 16, 20], [0, 8, 10, 12, 16, 24], [0, 3, 4, 8, 12, 16, 19, 20, 24]];
const musRng = seed => { let s = seed >>> 0 || 1; return () => (s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), ((s >>>= 0) % 1000) / 1000); };
// bir parçanın 16 ölçülük melodisini bir kez besteler
function composeSong(T) {
  const R = musRng(T.seed * 7919), prog = [...T.A, ...T.A, ...T.B, ...T.A], mel = {};
  const tone = (bar, d) => { const r = prog[bar]; const ct = [r, r + 2, r + 4, r + 7]; let best = ct[0]; for (const c of ct) for (const o of [-7, 0, 7]) if (Math.abs(c + o - d) < Math.abs(best - d)) best = c + o; return best; };
  const motif = (rhy, start) => { const out = []; let d = start; for (let i = 0; i < rhy.length; i++) { if (i) { const mv = [-2, -1, -1, 1, 1, 2, 0, 3, -3][Math.floor(R() * 9)]; d = Math.max(-2, Math.min(9, d + mv)); } out.push(d); } return out; };
  const rA = RHY[Math.floor(R() * RHY.length)], rB = RHY[Math.floor(R() * RHY.length)];
  const mA = motif(rA, 2 + Math.floor(R() * 3)), mB = motif(rB, 4 + Math.floor(R() * 3));
  // iki ölçülük motifi akorlara oturtarak yerleştir
  const place = (bar0, rhy, mot, endDeg) => {
    for (let i = 0; i < rhy.length; i++) {
      const st = rhy[i], bar = bar0 + Math.floor(st / 16), next = i + 1 < rhy.length ? rhy[i + 1] : 32;
      let d = mot[i]; if (st % 8 === 0) d = tone(bar, d);
      if (i === rhy.length - 1 && endDeg !== undefined) d = endDeg;
      mel[bar0 * 16 + st] = [d, Math.max(2, next - st)];
    }
  };
  // A: soru (5. derecede biter) — A': cevap (eve döner) — B: yeni renk — A: kapanış
  place(0, rA, mA); place(2, rA, mA.map(d => d + (R() < .5 ? 1 : -1)), 4);
  place(4, rA, mA); place(6, rA, mA.map(d => d - 1), 0);
  place(8, rB, mB); place(10, rB, mB.map(d => d + 1), 4);
  place(12, rA, mA); place(14, rA, mA.map(d => d - 1), 0);
  return { prog, mel };
}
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
function musBus() {
  const c = SND.ctx; if (MUS.bus) return MUS.bus;
  MUS.bus = c.createGain(); MUS.bus.gain.value = 0;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; lp.Q.value = .4;
  const dl = c.createDelay(1), fb = c.createGain(), wet = c.createGain(); dl.delayTime.value = .36; fb.gain.value = .28; wet.gain.value = .2;
  MUS.bus.connect(lp); lp.connect(c.destination); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(c.destination);
  return MUS.bus;
}
// yumuşak nota: atak, hafif vibrato, doğal sönüm
function mnote(f, t, dur, type, g, at = .02, vib = 0) {
  const c = SND.ctx, o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5; lg.gain.value = f * .006; l.connect(lg); lg.connect(o.frequency); l.start(t + .15); l.stop(t + dur * 1.6 + .2); }
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + at); e.gain.setTargetAtTime(g * .7, t + at, dur * .3); e.gain.setTargetAtTime(0, t + dur * .85, dur * .3);
  o.connect(e); e.connect(MUS.bus); o.start(t); o.stop(t + dur * 1.6 + .2);
}
function mpluck(f, t, g) { mnote(f, t, .5, 'sine', g, .005); mnote(f * 2, t, .25, 'sine', g * .25, .005); }
function mperc(t, kind) {
  const c = SND.ctx;
  if (kind === 'k') { const o = c.createOscillator(), e = c.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); e.gain.setValueAtTime(.16, t); e.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(e); e.connect(MUS.bus); o.start(t); o.stop(t + .2); return; }
  const s = c.createBufferSource(); s.buffer = SND.noise; const f = c.createBiquadFilter(), e = c.createGain();
  f.type = 'bandpass'; f.frequency.value = 6500; f.Q.value = 1.2; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.028, t + .01); e.gain.exponentialRampToValueAtTime(.001, t + .07);
  s.connect(f); f.connect(e); e.connect(MUS.bus); s.start(t, Math.random()); s.stop(t + .1);
}
function musSchedule() {
  const c = SND.ctx; if (!c) return; musBus();
  const target = SETTINGS.mus * (document.hidden ? 0 : 1) * .9 * (typeof storyPlaying !== 'undefined' && storyPlaying ? .35 : 1);
  const mode = musMode();
  if (mode !== MUS.mode) { if (MUS.mode && MUS.fade > 0) { MUS.fade -= .06; MUS.bus.gain.setTargetAtTime(target * Math.max(0, MUS.fade), c.currentTime, .08); if (MUS.fade > 0) return; } MUS.mode = mode; MUS.step = 0; MUS.bar = 0; MUS.next = c.currentTime + .2; }
  MUS.fade = Math.min(1, MUS.fade + .04); MUS.bus.gain.setTargetAtTime(target * MUS.fade, c.currentTime, .4);
  if (target <= 0) { MUS.next = c.currentTime + .1; return; }
  const T = TRACKS[mode], S2 = MUS.songs[mode] || (MUS.songs[mode] = composeSong(T)), sp = 60 / T.bpm / 4, total = 16 + T.rest;
  const deg = d => T.root + T.sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
  if (MUS.next < c.currentTime - .5) MUS.next = c.currentTime + .05;
  while (MUS.next < c.currentTime + .3) {
    const t = MUS.next, st = MUS.step % 16, bar = MUS.bar % total, resting = bar >= 16;
    const cr = resting ? T.A[(bar - 16) % 4 === 3 ? 3 : 0] : S2.prog[bar], low = T.low ? -12 : 0;
    // pad: ölçü başında yumuşak akor
    if (st === 0) for (const d of [cr, cr + 2, cr + 4]) mnote(NOTE(deg(d) - 12 + low), t, sp * 16, 'sine', resting ? .018 : .022, .5);
    // bas: 1. ve 3. vuruş
    if (st === 0 || (st === 8 && !resting)) mnote(NOTE(deg(cr) - 24 + low), t, sp * 7, 'sine', .085, .02);
    // arpej: kırık akor, 8'likler
    if (T.arp && st % 2 === 0 && !(resting && st % 4)) { const pat = [0, 2, 4, 7, 4, 2, 4, 2][st / 2]; mpluck(NOTE(deg(cr + pat) - 12 + low + 12 * (T.low ? 0 : 0)), t, resting ? .016 : .022); }
    // ana melodi
    if (!resting) { const ev = S2.mel[bar * 16 + st]; if (ev) { const f = NOTE(deg(ev[0]) + 12 + low); mnote(f, t, sp * ev[1], T.lead, T.lead === 'triangle' ? .045 : .06, .03, ev[1] >= 6); if (T.bell && ev[1] >= 4) mnote(f * 2, t + sp * 2, sp * 6, 'sine', .012, .005); } }
    if (T.shaker && !resting && st % 4 === 2) mperc(t, 's');
    if (T.kick && !resting && st % 8 === 0) mperc(t, 'k');
    MUS.next += sp; MUS.step++; if (MUS.step % 16 === 0) MUS.bar++;
  }
}
setInterval(() => { try { musSchedule(); } catch (e) { } }, 60);
