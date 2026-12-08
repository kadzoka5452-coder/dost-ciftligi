'use strict';
/* =========================================================
   Serenat (🎻) ifadesine keman müziği
   Keman sesi Web Audio ile üretilir (dosya indirilmez): testere dişi dalga, yay gibi
   yavaş açılan ses, gecikmeli vibrato ve gövde rezonansı veren süzgeçler.
   Serenat yapan oyuncu kim olursa olsun (sen ya da arkadaşın) aynı haritadaysa duyulur;
   ses uzaklıkla azalır, ifade bitince ya da kesilince yumuşakça susar.
   ========================================================= */
// [midi notası, vuruş] · D majörde kısa, duygusal bir ezgi (~6,6 sn)
const VLN_TUNE = [[69, 1], [74, 1], [78, 1.5], [76, .5], [74, 1], [73, .5], [74, .5], [71, 1], [69, 1], [66, .5], [67, .5], [69, 1], [74, 2.5]];
const VLN_BEAT = .55, VLN_RANGE = 14;
const VLN = {}, VLN_DONE = new Set();
function vlnNote(c, out, midi, t, d, vel) {
  const f = 440 * 2 ** ((midi - 69) / 12), end = t + d;
  const body = c.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 1050; body.Q.value = 1.2; body.gain.value = 6;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; lp.Q.value = .6;
  const e = c.createGain(); e.gain.setValueAtTime(0, t);
  e.gain.linearRampToValueAtTime(vel, t + Math.min(.12, d * .3));            // yay telin üstünde hızlanır
  e.gain.linearRampToValueAtTime(vel * .78, t + Math.min(.3, d * .6));
  e.gain.setValueAtTime(vel * .78, Math.max(t + .05, end - .1)); e.gain.linearRampToValueAtTime(0, end + .06);
  body.connect(lp); lp.connect(e); e.connect(out);
  for (const det of [-4, 5]) {   // iki hafif farklı ses: daha dolgun, yaylı çalgı gibi
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.detune.value = det;
    const lfo = c.createOscillator(); lfo.frequency.value = 5.6; const lg = c.createGain();
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .007, t + Math.min(.35, d * .7)); // vibrato notanın ortasında başlar
    lfo.connect(lg); lg.connect(o.frequency); o.connect(body);
    o.start(t); lfo.start(t); o.stop(end + .1); lfo.stop(end + .1);
  }
}
function vlnStart(key) {
  const c = SND.ctx; if (!c || !SND.sfx) return null;
  const bus = c.createGain(); bus.gain.value = 0; bus.connect(SND.sfx);
  let t = c.currentTime + .05;
  for (const [n, b] of VLN_TUNE) { const d = b * VLN_BEAT; vlnNote(c, bus, n, t, d * .96, .12); t += d; }
  return (VLN[key] = { bus, until: t + .2 });
}
function vlnStop(key) {
  const v = VLN[key]; if (!v) return; delete VLN[key];
  try { const c = SND.ctx, now = c.currentTime; v.bus.gain.cancelScheduledValues(now); v.bus.gain.setValueAtTime(v.bus.gain.value, now); v.bus.gain.linearRampToValueAtTime(0, now + .25); setTimeout(() => { try { v.bus.disconnect(); } catch (e) { } }, 400); } catch (e) { }
}
// her 150 ms: serenat yapan oyuncuları bul, sesini uzaklığa göre ayarla
setInterval(() => { try {
  if (typeof SND === 'undefined' || !SND.ctx || typeof running === 'undefined' || !running || typeof me === 'undefined') { for (const k in VLN) vlnStop(k); return; }
  const live = {};
  for (const p of [me, ...Object.values(others || {})]) {
    if (!p || !p.emote || p.emote.k !== 'serenade' || p.map !== me.map) continue;
    const key = (p.id || 'me') + ':' + p.emote.t; live[key] = 1;
    if (VLN_DONE.has(key)) continue;
    const v = VLN[key] || vlnStart(key); if (!v) continue;
    const d = p === me ? 0 : Math.hypot((p.rx ?? p.x) - me.x, (p.ry ?? p.y) - me.y);
    const vol = Math.max(0, 1 - d / VLN_RANGE) * (MAPS[me.map] && MAPS[me.map].indoor ? .9 : 1);
    v.bus.gain.setTargetAtTime(vol, SND.ctx.currentTime, .08);
  }
  for (const k in VLN) if (!live[k] || SND.ctx.currentTime > VLN[k].until) { if (live[k]) VLN_DONE.add(k); vlnStop(k); }
  if (VLN_DONE.size > 50) VLN_DONE.clear();
} catch (e) { } }, 150);
