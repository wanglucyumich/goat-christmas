"use strict";
/* All sounds are made in the browser, so there are no audio files. */
const Sound = (() => {
let ctx, out, noiseBuf, on = true;
const live = new Set();
function ready() {
  if (!on) return false;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
    return true;
  } catch { return false; }
}
const keep = s => { live.add(s); s.onended = () => live.delete(s); };
// Stops everything still playing or queued, so a tune never follows her out of a room.
const silence = () => { live.forEach(s => { try { s.stop(); } catch {} }); live.clear(); };
const hush = () => { stopTrack(); silence(); };
function tone(f, at = 0, len = .5, type = "sine", vol = .14, to) {
  if (!ready()) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(out); keep(o); o.start(t); o.stop(t + len + .02);
}
function noise(at = 0, len = .2, freq = 2000, vol = .2, type = "bandpass", to) {
  if (!ready()) return;
  const t = ctx.currentTime + at, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  n.buffer = noiseBuf; n.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  n.connect(f).connect(g).connect(out); keep(n); n.start(t, Math.random()); n.stop(t + len);
}
const hz = m => 440 * 2 ** ((m - 69) / 12);
const bell = (m, at, len = 1.1, vol = .13) => { tone(hz(m), at, len, "sine", vol); tone(hz(m) * 2, at, len * .6, "sine", vol * .4); tone(hz(m) * 3.01, at, len * .3, "sine", vol * .2); };

/* ---------- the tracks ----------
   Every row is 16 steps to the bar. x is a hit. Bass letters are steps above the
   chord's root: 0 root, 3 4 5 7 as named, t flat seventh, c octave. */
const C = { maj: [0, 4, 7], min: [0, 3, 7], maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10], dom: [0, 4, 7, 10], sus: [0, 5, 7] };
const STEP = { 0: 0, 2: 2, 3: 3, 4: 4, 5: 5, 7: 7, 9: 9, t: 10, c: 12 };
const ballad = [[72,6],[72,2],[72,4],[76,4],[74,6],[72,2],[74,4],[76,4],[72,6],[72,2],[76,4],[79,4],[81,12],[81,4],[79,6],[76,2],[76,4],[72,4],[74,6],[72,2],[74,4],[76,4],[72,6],[69,2],[69,4],[67,4],[72,12],[67,4]];
const jingle = [[76,4],[76,4],[76,8],[76,4],[76,4],[76,8],[76,4],[79,4],[72,6],[74,2],[76,16],[77,4],[77,4],[77,6],[77,2],[77,4],[76,4],[76,4],[76,2],[76,2],[76,4],[74,4],[74,4],[76,4],[74,8],[79,8]];
const tracks = {
  chocolate: { name: "Slow Melt", bpm: 76, swing: .3, chords: [[53,"maj7"],[52,"min7"],[50,"min7"],[48,"maj7"]], kick: "x.....x...x.....", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.xx", bass: "0.....0...7...c.", keys: "x.......x..x....", lead: "0.0.2...1.0.....", leadOct: 24, sound: "soft" },
  bricks: { name: "Brick by Brick", bpm: 132, chords: [[48,"maj"],[48,"maj"],[48,"maj"],[48,"maj"],[53,"maj"],[48,"maj"],[50,"dom"],[55,"maj"]], kick: "x...x...x...x...", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", sleigh: true, bass: "0.c.0.c.0.c.0.c.", keys: "..x...x...x...x.", tune: jingle, sound: "chip" },
  chicken: { name: "Extra Crispy", bpm: 104, swing: .22, chords: [[55,"dom"],[55,"dom"],[48,"dom"],[50,"dom"]], kick: "x...x...x...x...", clap: "....x..x....x...", hat: "..x...x...x...xx", bass: "0...7...0..57...", keys: "..x...x...x...x.", lead: "0.1.2.3.2.1.0.12", leadOct: 12, sound: "twang" },
  spicy: { name: "Cry About It", bpm: 146, chords: [[45,"min"],[45,"min"],[48,"min"],[44,"maj"]], kick: "x...x...x...x...", clap: "....x.......x..x", hat: "..x...x...x...x.", bass: "00.00.00c0.00.t0", lead: "2.2.1.2...0.0.1.", leadOct: 24, sound: "acid" },
  frost: { name: "Frozen Solid", bpm: 84, chords: [[57,"min7"],[53,"maj7"],[48,"maj7"],[55,"sus"]], kick: "x.....x....x....", snare: "........x.......", hat: "x.xxx.x.x.x.xxxx", bass: "0.........0...7.", lead: "0.1.2.3.4.3.2.1.", leadOct: 24, sound: "ice" },
  glow: { name: "Night Light", bpm: 96, swing: .2, chords: [[52,"min"],[48,"maj"],[49,"min"],[47,"dom"]], kick: "x..x....x.......", snare: "....x.......x..x", hat: "..x...x...x...x.", bass: "0..0...7..t.0...", lead: "0...2.1...2.0.3.", leadOct: 24, sound: "spook" },
  lights: { name: "All Lit Up", bpm: 120, chords: [[57,"min7"],[50,"min7"],[55,"dom"],[48,"maj7"]], kick: "x...x...x...x...", clap: "....x.......x...", hat: "x.xxx.xxx.xxx.xx", bass: "0.c.0.c.0.c.0.cc", keys: "x..x..x...x..x..", lead: "2...3.2.1...0...", leadOct: 24, sound: "disco" },
  fireworks: { name: "Last Night of the Year", bpm: 128, chords: [[53,"maj"],[55,"maj"],[57,"min"],[48,"maj"]], kick: "x...x...x...x...", clap: "....x.......x...", hat: "..x...x...x...x.", bass: "..0...0...0...0.", keys: "x..x..x...x.x...", lead: "0.2.4.2.4.2.5.4.", leadOct: 12, sound: "big" },
  takeout: { name: "Order's Up", bpm: 108, swing: .18, chords: [[52,"min7"],[52,"min7"],[57,"dom"],[57,"dom"]], kick: "x..x..x...x.....", snare: "....x.......x...", hat: "xxxxxxxxxxxxxxxx", bass: "0..0..c.t.7..0t.", keys: "..x..x....x..x..", lead: "....3.2.....1.0.", leadOct: 12, sound: "funk" },
  cracker: { name: "Paper Crown", bpm: 138, chords: [[48,"maj"],[55,"dom"],[55,"dom"],[48,"maj"]], kick: "x.......x.......", snare: "....x.......x...", hat: "....x.......x...", bass: "0.......7.......", keys: "....x.......x...", lead: "0.1.2.2.3.2.1...", leadOct: 24, sound: "chip" },
  present: { name: "Unwrapped", bpm: 112, chords: [[48,"maj"],[55,"maj"],[57,"min"],[53,"maj"]], kick: "x...x...x...x...", clap: "....x.......x...", hat: "..x...x...x...x.", bass: "0..0..0...0..0..", keys: "x..x..x...x.....", lead: "2.1.0...1.2.3...", leadOct: 24, sound: "disco" },
  stars: { name: "Two Years", bpm: 100, chords: [[48,"maj"],[55,"maj"],[48,"maj"],[53,"maj"],[48,"maj"],[55,"maj"],[53,"maj"],[48,"maj"]], kick: "x.....x.x.......", clap: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", bass: "0.....0.0...7...", keys: "x..x..x...x..x..", tune: ballad, sound: "big" },
};
const voices = {
  soft: { key: (f, t, l) => { tone(f, t, l * 1.6, "sine", .05); tone(f * 2, t, l * .7, "triangle", .012); }, lead: (f, t) => tone(f, t, .7, "sine", .055), bass: ["sine", .3] },
  chip: { key: (f, t) => tone(f, t, .1, "square", .018), lead: (f, t, l) => { tone(f, t, l, "square", .05); tone(f * 2, t, l * .8, "sine", .05); }, bass: ["triangle", .24] },
  twang: { key: (f, t) => tone(f, t, .12, "sawtooth", .026), lead: (f, t) => { tone(f, t, .22, "sawtooth", .045); tone(f * 2, t, .1, "square", .02); }, bass: ["triangle", .28] },
  acid: { key: () => {}, lead: (f, t) => { tone(f, t, .16, "sawtooth", .05); tone(f * 1.01, t, .16, "square", .03); }, bass: ["sawtooth", .13] },
  ice: { key: () => {}, lead: (f, t) => { tone(f, t, 1.2, "sine", .065); tone(f * 3, t, .4, "sine", .014); tone(f, t + .27, .8, "sine", .02); }, bass: ["sine", .34] },
  spook: { key: () => {}, lead: (f, t) => { tone(f, t, .5, "triangle", .09, f * 1.015); tone(f / 2, t, .3, "sine", .04); }, bass: ["sine", .34] },
  disco: { key: (f, t) => tone(f, t, .16, "sawtooth", .024), lead: (f, t) => { tone(f, t, .4, "triangle", .07); tone(f * 2, t, .25, "sine", .03); }, bass: ["sawtooth", .075] },
  big: { key: (f, t, l) => { tone(f, t, l, "sawtooth", .022); tone(f * 1.008, t, l, "sawtooth", .022); }, lead: (f, t, l) => { tone(f, t, l * 1.1, "sawtooth", .038); tone(f * 2, t, l * 1.3, "sine", .06); }, bass: ["sawtooth", .085] },
  funk: { key: (f, t) => tone(f, t, .08, "square", .028), lead: (f, t) => tone(f, t, .2, "sawtooth", .045), bass: ["sawtooth", .1] },
};
const hit = {
  kick: t => { tone(150, t, .22, "sine", .5, 42); noise(t, .02, 2500, .12); },
  snare: t => { noise(t, .17, 1900, .24); tone(210, t, .09, "triangle", .16, 130); },
  clap: t => { noise(t, .03, 1500, .22); noise(t + .025, .15, 1500, .26); },
  hat: t => noise(t, .04, 8500, .06, "highpass"),
  sleigh: t => noise(t, .09, 7000, .09, "highpass"),
};
let loop = null;
const stopTrack = () => { clearInterval(loop); loop = null; };
function playTrack(id, delay = 0) {
  stopTrack(); if (!ctx && !ready()) return;
  const k = tracks[id] || tracks.present, v = voices[k.sound], len = 60 / k.bpm / 4, bars = k.chords.length;
  let step = 0; const start = ctx.currentTime + delay;
  const melody = {}; if (k.tune) { let p = 0; for (const [m, l] of k.tune) { melody[p] = [m, l]; p += l; } }
  const schedule = () => {
    const now = ctx.currentTime;
    // After a background tab wakes up, skip ahead rather than playing every missed beat at once.
    while (start + step * len < now - .05) step++;
    while (start + step * len < now + .4) {
      const i = step % 16, bar = Math.floor(step / 16) % bars, [root, type] = k.chords[bar], chord = C[type];
      const t = start + (step + (i % 2 ? k.swing || 0 : 0)) * len - now;
      if (on) {
        for (const d of ["kick", "snare", "clap", "hat"]) if (k[d] && k[d][i] === "x") hit[d](t);
        if (k.sleigh && i % 4 === 2) hit.sleigh(t);
        const low = k.bass[i]; if (low !== ".") tone(hz(root - 12 + STEP[low]), t, len * 1.9, v.bass[0], v.bass[1]);
        if (k.keys && k.keys[i] === "x") chord.forEach(n => v.key(hz(root + 12 + n), t, len * 3));
        if (k.tune) { const n = melody[step % (bars * 16)]; if (n) v.lead(hz(n[0]), t, n[1] * len * .95); }
        else if (k.lead[i] !== ".") { const n = +k.lead[i]; v.lead(hz(root + k.leadOct + chord[n % chord.length] + 12 * Math.floor(n / chord.length)), t, len * 2); }
      }
      step++;
    }
  };
  schedule(); loop = setInterval(schedule, 120);
}
const trackOf = id => tracks[id] || tracks.present;
const scale = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93];
const S = {
  hush, ready, play: playTrack, track: trackOf,
  toggle() { on = !on; if (!on) silence(); return on; },
  note: i => bell(scale[i % scale.length], 0, .9),
  knock: () => [0, .15].forEach(t => { tone(150, t, .11, "triangle", .45, 80); noise(t, .05, 900, .2); }),
  creak: () => { tone(210, 0, .5, "sawtooth", .025, 330); noise(.35, .4, 500, .12, "lowpass"); },
  whoosh: () => noise(0, .7, 300, .28, "bandpass", 3000),
  step: () => noise(0, .07, 3200, .05, "highpass"),
  baa: () => { for (let i = 0; i < 9; i++) tone(430 - i * 8, i * .055, .07, "sawtooth", .07); },
  snap: () => { noise(0, .06, 2600, .5); tone(240, 0, .07, "triangle", .3, 90); },
  click: i => { tone(700 + i * 90, 0, .05, "square", .08); noise(.01, .04, 4200, .25); tone(160, .02, .08, "triangle", .3); },
  sizzle: l => { noise(0, .5 + l * .25, 5200, .06 + l * .045, "highpass"); tone(90 + l * 40, 0, .5, "sawtooth", .07, 150 + l * 90); },
  fire: () => { noise(0, 1.4, 400, .5, "lowpass", 1800); tone(60, 0, .9, "sawtooth", .16, 200); },
  scoot: i => { tone(110 + i * 12, 0, .38, "sawtooth", .09, 210 + i * 20); if (i % 2) { tone(740, .1, .12, "square", .05); tone(740, .26, .14, "square", .05); } },
  ding: () => { bell(76, 0, 1.2, .22); bell(72, .42, 1.6, .22); },
  lamp: () => { noise(0, .03, 3000, .4); tone(420, .02, 1.1, "sine", .1, 70); },
  spooky: () => [60, 63, 66, 72].forEach((m, i) => tone(hz(m), .4 + i * .16, 1.2, "sine", .09)),
  scratch: () => noise(0, .07, 3800, .06),
  paper: () => { noise(0, .16, 3000, .26); noise(.1, .16, 4600, .18); },
  bang: () => { noise(0, .5, 1400, .7, "lowpass", 100); tone(120, 0, .35, "square", .2, 40); },
  firework: i => { tone(380, 0, .32, "sine", .06, 1500); noise(.32, .8, 1100, .45, "lowpass", 160); for (let k = 0; k < 6; k++) noise(.5 + k * .08, .03, 5000, .1, "highpass"); bell(scale[i % 10], .34, 1, .08); },
  beat: i => { tone(70, 0, .6, "sine", .5, 42); bell(60 + [0, 4, 7, 12][i % 4], 0, 1.2, .1); },
  drum(len) { for (let t = 0; t < len; t += .045) noise(t, .05, 260, .07 + .24 * t / len, "lowpass"); tone(90, 0, len, "triangle", .06, 260); },
  crash() { noise(0, 1.6, 6000, .2, "highpass"); tone(65, 0, .6, "sine", .5, 40); },
  // Christmas Day and January 2 get a fanfare before the track drops
  fanfare() { S.crash(); [[60, 64, 67], [60, 64, 67], [65, 69, 72], [72, 76, 79, 84]].forEach((c, i) => c.forEach(m => { const t = [0, .2, .4, .8][i], l = i === 3 ? 1.5 : .2; tone(hz(m), t, l, "sawtooth", .045); bell(m + 12, t, l + .6, .06); })); for (let i = 0; i < 10; i++) bell(scale[i], .9 + i * .07, .8, .06); noise(.8, 1.4, 6000, .2, "highpass"); },
  plop: () => { tone(300, 0, .16, "sine", .35, 120); noise(0, .12, 700, .22); [76, 79, 84].forEach((m, i) => bell(m, .16 + i * .09, .9)); },
  full: () => [72, 76, 79, 84, 88, 91].forEach((m, i) => bell(m, i * .11, 1.6)),
};
return S;
})();
