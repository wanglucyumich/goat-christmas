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
   Original pop songs, one per present. Four bars, 16 steps to the bar.
   chords are scale degrees, one per bar. hook is the tune: 1-7 are notes of the
   scale, 8 9 the next octave up, e f g the 5 6 7 below. A dot is a rest. */
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
const four = "x...x...x...x...", back = "....x.......x...", off = "..x...x...x...x.";
const tracks = {
  chocolate: { name: "Slow Melt", bpm: 94, key: 53, scale: MAJ, chords: [4, 3, 6, 1], kick: "x.....x...x.....", clap: back, hat: "x.x.x.xxx.x.x.x.", bass: "x.....x...x...x.", stab: "x.....x.........", hook: "5..3..2.1...2.3.5..3..2.1.....e.f..1..2.3...2.1.2..1..f.1.......", voice: "silk" },
  bricks: { name: "Brick by Brick", bpm: 118, key: 55, scale: MAJ, chords: [1, 6, 4, 5], kick: four, clap: back, hat: off, bells: true, bass: "x..x..x.x..x..x.", stab: off, hook: "5.5.3.5...8...6.6.5.3...1.2.3...4.4.3.4...6...5.5...4.3.2...5...", voice: "bright" },
  chicken: { name: "Extra Crispy", bpm: 112, key: 50, scale: MAJ, chords: [1, 5, 6, 4], kick: "x...x..xx...x...", clap: back, hat: "x.xxx.xxx.xxx.xx", bass: "x..x..x...x.x...", stab: "..x..x....x..x..", hook: "1.1.2.3..5.3.2..2.2.3.2..1.f....1.1.2.3..5.6.5..4..3..1.2.......", voice: "pluck" },
  noodles: { name: "Extra Sauce", bpm: 138, key: 52, scale: MIN, chords: [1, 6, 3, 7], kick: four, clap: "....x.......x..x", hat: "x.xxx.xxx.xxx.xx", bass: "..xx..xx..xx..xx", stab: "x..x..x.........", hook: "5.5.5.4.3...1...5.5.5.4.3.4.5...7.7.7.5.4...3...4.3.2.3.2...g...", voice: "bite" },
  frost: { name: "Frozen Solid", bpm: 106, key: 57, scale: MIN, chords: [6, 7, 1, 3], kick: "x.....x.x.......", clap: back, hat: "x.x.x.x.x.xxx.x.", bass: "x.....x.x.....x.", stab: "x...............", hook: "3...5..4..3..1..2...4..3..2..g..1...3..2..1..e..3..4..5.....5.7.", voice: "glass" },
  blindbox: { name: "Which One", bpm: 102, key: 54, scale: MIN, chords: [1, 6, 4, 7], kick: "x...x...x...x.x.", clap: back, hat: off, bass: "x.x.x.x.x.x.x.x.", stab: "x.......x.......", hook: "1..3..5...4.3...1..3..6...5.3...4..3..1...f.1...2..3..2...g.....", voice: "glass" },
  lights: { name: "All Lit Up", bpm: 120, key: 57, scale: MIN, chords: [6, 7, 5, 1], kick: four, clap: back, hat: "x.xxx.xxx.xxx.xx", bass: "x.x..xx.x.x..xx.", stab: "x..x..x...x..x..", hook: "5..5..3.4..3..1.5..5..7.5..4..3.2..2..3.5..4..2.3.....1.........", voice: "bright" },
  fireworks: { name: "Last Night of the Year", bpm: 126, key: 53, scale: MAJ, chords: [6, 4, 1, 5], kick: four, clap: back, hat: off, bass: "..x...x...x...x.", stab: "x..x..x..x..x.x.", hook: "3..3..5.6..5..3.6..6..5.3..2..1.3..3..5.8..6..5.9..8..6.5.......", voice: "lead" },
  takeout: { name: "Order's Up", bpm: 110, key: 52, scale: MIN, chords: [1, 4, 6, 5], kick: "x..x..x.x...x...", clap: back, hat: "xxx.xxxxxxx.xxxx", bass: "x..x..xx..x.x.x.", stab: "..x..x....x..x..", hook: "5.3.4.5...3.1...4.3.1.4...3.1...6.5.3.5...3.1...2.2.3.2.....g...", voice: "pluck" },
  cracker: { name: "Paper Crown", bpm: 124, key: 55, scale: MAJ, chords: [1, 4, 6, 5], kick: four, clap: back, hat: off, bass: "x..x..x.x..x..x.", stab: off, hook: "8...5.3.5.......6...4.1.4.......6...5.3.1...2.3.2...5...........", voice: "bright" },
  present: { name: "Unwrapped", bpm: 116, key: 50, scale: MAJ, chords: [4, 5, 6, 1], kick: four, clap: back, hat: off, bass: "x..x..x...x.x...", stab: "x..x..x.........", hook: "6.5.3.5.....3.5.6.5.3.2.....1.2.3...5...3.2.1...2.1.............", voice: "lead" },
  stars: { name: "Super Special Day", bpm: 122, key: 50, scale: MAJ, chords: [1, 5, 6, 4], kick: four, clap: back, hat: "x.xxx.xxx.xxx.xx", bells: true, bass: "x.xxx.xxx.xxx.xx", stab: "x..x..x..x..x.x.", hook: "5..5..6.5..3....5..5..6.7..5....8..8..7.6..5..3.4..4..5.6...8...", voice: "lead" },
};
Object.assign(tracks, { kisses: tracks.chocolate, cookies: tracks.cracker, spread: tracks.present, watch: tracks.lights });
/* Synths. duck dips everything but the drums on each kick, the pumping sound of modern pop. */
let duck, echo;
function desk() {
  if (duck) return;
  duck = ctx.createGain(); duck.connect(out);
  echo = ctx.createDelay(1); const back = ctx.createGain(), wet = ctx.createGain(); back.gain.value = .34; wet.gain.value = .26;
  echo.connect(back).connect(echo); echo.connect(wet).connect(duck);
}
function synth(f, at, len, { type = "sawtooth", vol = .05, cut = 2400, to = cut, spread = 0, attack = .006, wet = 0, res = .7 }) {
  const t = ctx.currentTime + Math.max(0, at), g = ctx.createGain(), q = ctx.createBiquadFilter();
  q.type = "lowpass"; q.Q.value = res; q.frequency.setValueAtTime(cut, t); q.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setValueAtTime(vol, t + Math.max(attack, len * .6)); g.gain.exponentialRampToValueAtTime(.0001, t + len + .12);
  for (const d of spread ? [-spread, spread] : [0]) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = d; o.connect(q); keep(o); o.start(t); o.stop(t + len + .15); }
  q.connect(g).connect(duck); if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w).connect(echo); }
}
const voices = {
  silk: (f, t, l) => { synth(f, t, l, { type: "triangle", vol: .13, cut: 2600, wet: .5, attack: .02 }); synth(f * 2, t, l * .6, { type: "sine", vol: .03, wet: .4 }); },
  bright: (f, t, l) => { synth(f, t, l, { vol: .05, cut: 5200, to: 1800, spread: 9, wet: .35 }); synth(f * 2, t, l * .5, { type: "sine", vol: .06, wet: .4 }); },
  pluck: (f, t) => { synth(f, t, .16, { vol: .09, cut: 4600, to: 500, spread: 6, wet: .4, res: 3 }); synth(f * 2, t, .1, { type: "square", vol: .018, wet: .2 }); },
  bite: (f, t, l) => synth(f, t, l * .8, { type: "square", vol: .065, cut: 5200, to: 900, spread: 14, wet: .3, res: 5 }),
  glass: (f, t, l) => { synth(f, t, l + .25, { type: "triangle", vol: .12, cut: 5000, wet: .7 }); synth(f * 2, t, .3, { type: "sine", vol: .045, wet: .7 }); },
  lead: (f, t, l) => { synth(f, t, l, { vol: .055, cut: 6000, to: 2600, spread: 12, wet: .4 }); synth(f / 2, t, l, { vol: .03, cut: 2200, spread: 8 }); },
};
const hit = {
  kick: t => { tone(170, t, .24, "sine", .55, 44); noise(t, .012, 3500, .14); const n = ctx.currentTime + t; duck.gain.setValueAtTime(.35, n); duck.gain.linearRampToValueAtTime(1, n + .2); },
  clap: t => { [0, .012, .026].forEach(d => noise(t + d, .025, 1700, .2)); noise(t + .03, .2, 1900, .2); tone(190, t, .08, "triangle", .12, 120); },
  hat: (t, open) => noise(t, open ? .11 : .035, 9000, open ? .07 : .055, "highpass"),
  bells: t => noise(t, .08, 7200, .07, "highpass"),
};
let loop = null;
const stopTrack = () => { clearInterval(loop); loop = null; };
function playTrack(id, delay = 0) {
  stopTrack(); if (!ctx && !ready()) return; desk();
  const k = tracks[id] || tracks.present, len = 60 / k.bpm / 4, start = ctx.currentTime + delay;
  echo.delayTime.value = len * 3; duck.gain.cancelScheduledValues(0); duck.gain.value = 1;
  const note = d => k.key + 12 * Math.floor((d - 1) / 7) + k.scale[(((d - 1) % 7) + 7) % 7];
  const low = { e: -2, f: -1, g: 0 };
  let step = 0;
  const schedule = () => {
    const now = ctx.currentTime;
    // After a background tab wakes up, skip ahead rather than playing every missed beat at once.
    while (start + step * len < now - .05) step++;
    while (start + step * len < now + .4) {
      const i = step % 16, bar = Math.floor(step / 16), deg = k.chords[bar % 4], t = start + step * len - now;
      // Every fourth time round, the drums drop out for two bars and then come back in.
      const lull = bar % 16 === 12 || bar % 16 === 13;
      if (on) {
        if (!lull && k.kick[i] === "x") hit.kick(t);
        if (k.clap[i] === "x" && !(lull && i < 8)) hit.clap(t);
        if (k.hat[i] === "x") hit.hat(t, i % 4 === 2);
        if (k.bells && i % 4 === 0) hit.bells(t);
        if (i === 0 && bar % 8 === 0) noise(t, 1.2, 6500, .12, "highpass");
        if (bar % 8 === 7 && i === 8) noise(t, len * 8, 900, .09, "bandpass", 7000);
        const root = note(deg), chord = [deg, deg + 2, deg + 4, deg + 6].map(note);
        if (!lull && k.bass[i] === "x") { let b = root; while (b > 45) b -= 12; synth(hz(b), t, len * 1.4, { vol: .16, cut: 750, to: 260, res: 2 }); tone(hz(b), t, len * 1.7, "sine", .2); }
        if (i === 0) chord.forEach(n => synth(hz(n), t, len * 15, { vol: .013, cut: lull ? 900 : 1500, to: lull ? 4200 : 1500, spread: 10, attack: .08 }));
        if (k.stab[i] === "x") chord.slice(0, 3).forEach(n => synth(hz(n + 12), t, len * 1.3, { vol: .024, cut: 3800, to: 1000, spread: 11, wet: .12 }));
        const c = k.hook[(bar % 4) * 16 + i];
        if (c !== ".") { let l = 1; while (l < 6 && k.hook[((bar % 4) * 16 + i + l) % 64] === ".") l++; const f = hz(note(c in low ? low[c] : +c) + 12); voices[k.voice](f, t, len * l * .9); if (bar % 8 > 3) synth(hz(note((c in low ? low[c] : +c) + 2) + 12), t, len * l * .8, { type: "triangle", vol: .035, wet: .3 }); }
      }
      step++;
    }
  };
  schedule(); loop = setInterval(schedule, 120);
}
const trackOf = id => tracks[id] || tracks.present;
const scale = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93];
const hoof = (at, pitch, vol) => {
  const p = pitch * (.97 + Math.random() * .06);
  noise(at, .028, 1500 * p, .55 * vol); noise(at, .05, 620 * p, .4 * vol);
  tone(560 * p, at, .06, "sine", .3 * vol, 330 * p); tone(1180 * p, at, .03, "triangle", .13 * vol, 760 * p); tone(105, at, .07, "sine", .22 * vol, 60);
};
const S = {
  hush, ready, play: playTrack, stop: stopTrack, track: trackOf, isOn: () => on,
  toggle() { on = !on; if (!on) silence(); return on; },
  note: i => bell(scale[i % scale.length], 0, .9),
  // Knuckles on a wooden door, three times. Most of it sits where laptop and phone speakers can play it.
  knock: () => [[0, 1], [.19, .85], [.38, 1]].forEach(([t, v]) => {
    noise(t, .022, 1900, 1.1 * v); noise(t, .06, 720, .95 * v);
    tone(430, t, .1, "sine", .6 * v, 250); tone(860, t, .045, "triangle", .34 * v, 560); tone(150, t, .13, "sine", .5 * v, 75);
  }),
  creak: () => { tone(210, 0, .5, "sawtooth", .025, 330); noise(.35, .4, 500, .12, "lowpass"); },
  whoosh: () => noise(0, .7, 300, .28, "bandpass", 3000),
  // A horse's trot: an even two-beat. Feet land in diagonal pairs, so each beat is two hooves a hair apart.
  gait(going, speed = 0) {
    S.pace = 285 - 85 * Math.min(1, speed); S.going = going;
    if (!going || S.timer || !ready()) return;
    let n = 0;
    const beat = () => {
      S.timer = 0; if (!S.going) return;
      const near = n++ % 2; hoof(0, near ? 1 : .87, .95); hoof(.016 + Math.random() * .012, near ? .93 : 1.06, .6);
      S.timer = setTimeout(beat, S.pace + Math.random() * 12);
    };
    beat();
  },
  baa: () => { for (let i = 0; i < 9; i++) tone(430 - i * 8, i * .055, .07, "sawtooth", .07); },
  unlock: () => { tone(900, 0, .05, "square", .1); tone(500, .07, .07, "square", .1); [76, 81, 88].forEach((m, i) => bell(m, .15 + i * .08, .8)); },
  chitter: () => { const f = 1500 + Math.random() * 900; for (let i = 0; i < 4; i++) tone(f, i * .055, .04, "triangle", .07, f * 1.5); },
  slurp: (l = .45) => { noise(0, l, 500, .4, "bandpass", 3800); for (let t = 0; t < l; t += .05) tone(260 + t * 700, t, .05, "sawtooth", .03); tone(900, l, .06, "sine", .2, 300); },
  rattle: () => { for (let i = 0; i < 6; i++) { noise(i * .055, .03, 2400 + i * 200, .3); tone(420 + (i % 2) * 160, i * .055, .04, "triangle", .16); } },
  glug: () => { for (let i = 0; i < 6; i++) tone(120 + i * 26, i * .15, .13, "sine", .35, 230 + i * 34); noise(0, .9, 300, .2, "lowpass"); },
  shatter: () => { noise(0, .35, 5200, .6, "highpass"); for (let i = 0; i < 14; i++) tone(1900 + Math.random() * 3200, Math.random() * .5, .22, "sine", .05); },
  rip: () => { for (let i = 0; i < 9; i++) noise(i * .045, .05, 2200 + i * 350, .3); },
  blow: () => { noise(0, .35, 1400, .35, "bandpass", 500); },
  tick: i => { tone(i % 2 ? 1500 : 1900, 0, .03, "square", .12); noise(0, .02, 6000, .15); },
  squeak: () => { tone(620, 0, .13, "triangle", .2, 1250); tone(1150, .15, .2, "triangle", .2, 520); },
  snap: () => { noise(0, .06, 2600, .5); tone(240, 0, .07, "triangle", .3, 90); },
  click: i => { tone(700 + i * 90, 0, .05, "square", .08); noise(.01, .04, 4200, .25); tone(160, .02, .08, "triangle", .3); },
  scoot: i => { tone(110 + i * 12, 0, .38, "sawtooth", .09, 210 + i * 20); if (i % 2) { tone(740, .1, .12, "square", .05); tone(740, .26, .14, "square", .05); } },
  ding: () => { bell(76, 0, 1.2, .22); bell(72, .42, 1.6, .22); },
  lamp: () => { noise(0, .03, 3000, .4); tone(420, .02, 1.1, "sine", .1, 70); },
  scratch: () => noise(0, .07, 3800, .06),
  paper: () => { noise(0, .16, 3000, .26); noise(.1, .16, 4600, .18); },
  bang: () => { noise(0, .5, 1400, .7, "lowpass", 100); tone(120, 0, .35, "square", .2, 40); },
  firework: i => { tone(380, 0, .32, "sine", .06, 1500); noise(.32, .8, 1100, .45, "lowpass", 160); for (let k = 0; k < 6; k++) noise(.5 + k * .08, .03, 5000, .1, "highpass"); bell(scale[i % 10], .34, 1, .08); },
  beat: (i, tune) => { tone(70, 0, .6, "sine", .5, 42); if (tune) bell(60 + [0, 4, 7, 12][i % 4], 0, 1.2, .1); },
  drum(len) { for (let t = 0; t < len; t += .045) noise(t, .05, 260, .07 + .24 * t / len, "lowpass"); tone(90, 0, len, "triangle", .06, 260); },
  // Soap: a squelch and a few bubbles popping, then a squeegee across wet glass.
  squish(i = 0) { tone(190 + i * 24, 0, .2, "sine", .4, 80); noise(0, .16, 620, .22, "lowpass"); for (let k = 0; k < 4; k++) tone(520 + Math.random() * 500, .18 + k * .09, .05, "sine", .13, 1300); },
  wipe() { noise(0, 1.1, 3200, .16, "bandpass"); tone(900, .12, .8, "sine", .07, 1500); for (let k = 0; k < 10; k++) tone(500 + Math.random() * 700, .9 + k * .07, .05, "sine", .12, 1500); },
  crash() { noise(0, 1.6, 6000, .2, "highpass"); tone(65, 0, .6, "sine", .5, 40); },
  // Christmas Day and January 2 get a fanfare before the track drops
  fanfare() { S.crash(); [[60, 64, 67], [60, 64, 67], [65, 69, 72], [72, 76, 79, 84]].forEach((c, i) => c.forEach(m => { const t = [0, .2, .4, .8][i], l = i === 3 ? 1.5 : .2; tone(hz(m), t, l, "sawtooth", .045); bell(m + 12, t, l + .6, .06); })); for (let i = 0; i < 10; i++) bell(scale[i], .9 + i * .07, .8, .06); noise(.8, 1.4, 6000, .2, "highpass"); },
  plop: () => { tone(300, 0, .16, "sine", .35, 120); noise(0, .12, 700, .22); [76, 79, 84].forEach((m, i) => bell(m, .16 + i * .09, .9)); },
  full: () => [72, 76, 79, 84, 88, 91].forEach((m, i) => bell(m, i * .11, 1.6)),
};
return S;
})();
