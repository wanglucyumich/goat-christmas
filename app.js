"use strict";
(() => {
const $ = (s, r = document) => r.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Add ?preview to the address to open every door without saving anything.
const preview = new URLSearchParams(location.search).has("preview");
const KEY = "rachel-street-opened";
let opened = new Set();
if (!preview) try { opened = new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch {}
const save = () => { if (!preview) try { localStorage.setItem(KEY, JSON.stringify([...opened])); } catch {} };

const toDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const gifts = [...GIFTS].sort((a, b) => toDate(a.date) - toDate(b.date));
const last = gifts[gifts.length - 1];
const midnight = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const daysUntil = g => Math.round((toDate(g.date) - midnight()) / 864e5);
const unlocked = g => preview || daysUntil(g) <= 0;
const nice = (g, o = { weekday: "long", month: "long", day: "numeric" }) => toDate(g.date).toLocaleDateString("en-US", o);
const words = ["Zero","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen"];
const count = n => words[n] || String(n);

/* ---------- sound ---------- */
let audio, soundOn = true;
function note(freq, at = 0, len = .5, type = "sine", vol = .12) {
  if (!soundOn) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
  } catch {}
}
const scale = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
const chime = () => [0, 2, 3, 5].forEach((n, i) => { note(scale[n], i * .1, .9); note(scale[n] * 2, i * .1, .5, "sine", .04); });
const knockSound = () => [0, .14].forEach(t => note(130, t, .1, "triangle", .35));
$("#sound").onclick = e => {
  soundOn = !soundOn;
  e.target.textContent = soundOn ? "Sound on" : "Sound off";
  e.target.setAttribute("aria-pressed", soundOn);
};

/* ---------- houses ---------- */
const looks = [
  { wall: "#e0314b", roof: "#8c1c3a", door: "#1f7a64" },
  { wall: "#ffc23d", roof: "#d9702b", door: "#34429a" },
  { wall: "#2b9a7c", roof: "#14564c", door: "#e0314b" },
  { wall: "#ff8fab", roof: "#b83a68", door: "#1f7a64" },
  { wall: "#5cb8e6", roof: "#2a5fa8", door: "#e0314b" },
];
const win = (x, y, w = 26, h = 30) =>
  `<g class="lit"><rect class="win" x="${x}" y="${y}" width="${w}" height="${h}" rx="4" stroke="#fff" stroke-width="4"/></g><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#fff" stroke-width="2.5"/><path d="M${x - 3} ${y + h + 2}h${w + 6}" stroke="#fbfdff" stroke-width="7" stroke-linecap="round"/>`;
const round = (y, r = 14) => `<g class="lit"><circle class="win" cx="100" cy="${y}" r="${r}" stroke="#fff" stroke-width="4"/></g><path d="M100 ${y - r}v${2 * r}M${100 - r} ${y}h${2 * r}" stroke="#fff" stroke-width="2.5"/>`;
const snow = d => `<path d="${d}" fill="none" stroke="#fbfdff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`;
const chimney = (x, y, c) => `<path d="M${x} ${y}h20v55h-20z" fill="${c}"/>` + snow(`M${x} ${y}h20`);
const shapes = [
  // pointed gable
  c => chimney(138, 34, c.roof) + `<path d="M30 100h140v150H30z" fill="${c.wall}"/><path d="M16 110 100 28l84 82z" fill="${c.roof}"/>` + snow("M16 110 100 28l84 82") + round(84) + win(46, 117, 24, 24) + win(130, 117, 24, 24),
  // stepped gable
  c => `<path d="M30 250V92h22V66h22V40h52v26h22v26h22v158z" fill="${c.wall}"/>` + snow("M30 92h22M52 66h22M74 40h52M126 66h22M148 92h22") + win(87, 62) + win(44, 112) + win(130, 112),
  // barn roof
  c => chimney(44, 26, c.roof) + `<path d="M30 100h140v150H30z" fill="${c.wall}"/><path d="M18 108 44 58l56-28 56 28 26 50z" fill="${c.roof}"/>` + snow("M18 108 44 58l56-28 56 28 26 50") + win(85, 66, 30, 28) + win(46, 118, 24, 22) + win(130, 118, 24, 22),
  // bell gable
  c => `<path d="M30 250V108c22 0 26-18 28-36 3-28 20-42 42-42s39 14 42 42c2 18 6 36 28 36v142z" fill="${c.wall}"/>` + snow("M30 108c22 0 26-18 28-36 3-28 20-42 42-42s39 14 42 42c2 18 6 36 28 36") + round(72, 15) + win(50, 112) + win(124, 112),
  // steep townhouse
  c => `<path d="M30 80h140v170H30z" fill="${c.wall}"/><path d="M22 92 42 34h116l20 58z" fill="${c.roof}"/>` + snow("M22 92 42 34h116l20 58") + win(58, 52, 24, 26) + win(118, 52, 24, 26) + win(46, 110) + win(128, 110),
];
const heartHouse = c => chimney(146, 40, c.roof) + `<path d="M26 100h148v150H26z" fill="${c.wall}"/><path d="M10 112 100 18l90 94z" fill="${c.roof}"/>` + snow("M10 112 100 18l90 94") +
  `<g class="lit"><path class="win" d="M100 100C70 80 78 58 91 62c5 1 8 5 9 9 1-4 4-8 9-9 13-4 21 18-9 38z" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g>` + win(42, 117, 24, 26) + win(134, 117, 24, 26);

const icons = {
  present: `<path d="M8 26h48v30H8z" fill="#e0314b"/><path d="M4 16h56v12H4z" fill="#b01f3c"/><path d="M27 16h10v40H27z" fill="#fff"/><path d="M32 16C14 14 18 0 26 4c4 2 6 8 6 12 0-4 2-10 6-12 8-4 12 10-6 12z" fill="#fff"/>`,
  lights: `<path d="M32 60C6 42 10 14 32 14s26 28 0 46z" fill="#e0314b"/><rect x="22" y="2" width="20" height="15" rx="4" fill="#1f7a64"/>`,
  frost: `<path d="M32 4v56M8 18l48 28M56 18 8 46M24 8l8 8 8-8M24 56l8-8 8 8" fill="none" stroke="#2a5fa8" stroke-width="6" stroke-linecap="round"/>`,
  cracker: `<path d="M2 20l14 8v10L2 46zM62 20l-14 8v10l14 8z" fill="#1f7a64"/><rect x="14" y="20" width="36" height="26" rx="5" fill="#e0314b"/><path d="M26 20h12v26H26z" fill="#fff"/>`,
  fireworks: `<path d="M32 22V4M32 42v18M22 32H4M42 32h18M25 25 12 12M39 25l13-13M25 39 12 52M39 39l13 13" stroke="#e0314b" stroke-width="7" stroke-linecap="round"/>`,
  stars: `<path d="M32 58C-8 32 4 2 22 8c6 2 9 7 10 12 1-5 4-10 10-12 18-6 30 24-10 50z" fill="#e0314b"/>`,
};

const town = $("#town");
let columns = 0;
function build() {
  const w = innerWidth, n = gifts.length;
  const c = w < 560 ? 2 : w < 900 ? Math.min(4, Math.ceil(n / 3)) : n <= 14 ? Math.ceil(n / 2) : 7;
  if (c === columns) return;
  columns = c; town.replaceChildren();
  const rows = Math.ceil(n / c);
  for (let r = 0; r < rows; r++) {
    const street = document.createElement("div");
    street.className = "street"; street.style.zIndex = r;
    // Only the front yard is white, so snowy roofs always show against the hill behind.
    const colour = r === rows - 1 ? "#fbfdff" : (rows - r) % 2 ? "#c3d2f3" : "#d3dff9";
    street.innerHTML = `<svg class="ground" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="${r % 2 ? "M0 6Q25 -4 50 5T100 4V20H0z" : "M0 4Q30 10 55 3T100 7V20H0z"}" fill="${colour}"/></svg><div class="fill" style="--g:${colour}"></div>` +
      ["left:1.5%", "right:1.5%"].map((p, i) => w > 1150 ? `<svg class="tree" style="${p};bottom:${i ? 8 : 2}px" viewBox="0 0 100 150" aria-hidden="true"><path d="M44 125h12v25H44z" fill="#7a4a3a"/><path d="M50 8 80 60H66l26 34H74l22 34H4l22-34H8l26-34H20z" fill="#1c6b5a" stroke="#1c6b5a" stroke-width="6" stroke-linejoin="round"/><path d="M50 8 66 36q-8 8-16 0-8 8-16 0z" fill="#fbfdff" stroke="#fbfdff" stroke-width="6" stroke-linejoin="round"/></svg>` : "").join("");
    gifts.slice(r * c, r * c + c).forEach((g, k) => street.append(house(g, r * c + k)));
    town.append(street);
  }
  refresh();
}
function house(g, i) {
  const finale = g === last, look = finale ? looks[0] : looks[(i + Math.floor(i / 5) * 2) % 5];
  const b = document.createElement("button");
  b.type = "button"; b.className = "house" + (finale ? " finale" : ""); b.dataset.date = g.date;
  b.innerHTML = `<svg viewBox="0 0 200 260" aria-hidden="true">${(finale ? heartHouse : shapes[i % 5])(look)}</svg>
    <span class="doorway"><svg viewBox="0 0 64 64" aria-hidden="true">${icons[g.toy] || icons.present}</svg><span class="door" style="--d:${look.door}">${toDate(g.date).getDate()}</span></span>`;
  b.onclick = () => visit(g, b, look);
  return b;
}
function refresh() {
  gifts.forEach(g => {
    const b = $(`[data-date="${g.date}"]`), ready = unlocked(g), isOpen = opened.has(g.date);
    b.classList.toggle("open", isOpen);
    b.classList.toggle("today", ready && !isOpen && !preview);
    $(".door", b).classList.toggle("ready-tilt", ready && !isOpen);
    b.setAttribute("aria-label", `${nice(g)}. ${isOpen ? "Open. Look inside again" : ready ? "Ready to open" : "Locked"}`);
  });
  const waiting = gifts.filter(g => unlocked(g) && !opened.has(g.date)).length;
  const next = gifts.find(g => !unlocked(g));
  let s;
  if (preview) s = "Preview: every door opens and nothing is saved";
  else if (waiting) s = waiting === 1 ? "A door is ready for you" : `${count(waiting)} doors are ready for you`;
  else if (next) { const d = daysUntil(next), t = next === gifts[0] ? "first" : "next"; s = d === 1 ? `The ${t} door opens tomorrow` : `The ${t} door opens in ${d} days`; }
  else s = "Every light on the street is on";
  if ($("#status").textContent !== s) $("#status").textContent = s;
}
document.title = $("#heading").textContent = `${NAME} Street`;
$("#intro").textContent = `${count(gifts.length)} little houses, one for each day from ${nice(gifts[0], { month: "long", day: "numeric" })} to ${nice(last, { month: "long", day: "numeric" })}.`;

let toastTimer;
function toast(t) {
  const el = $("#toast"); el.textContent = t; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

let busy = false;
function visit(g, b, look) {
  if (busy) return;
  if (!unlocked(g)) {
    b.classList.remove("knock"); void b.offsetWidth; b.classList.add("knock"); knockSound();
    const d = daysUntil(g);
    toast(`Nobody's home yet! Come back ${d === 1 ? "tomorrow" : "on " + nice(g)}.`);
    return;
  }
  if (opened.has(g.date)) return enter(g, look, true);
  busy = true; knockSound();
  b.classList.remove("today"); b.classList.add("open");
  setTimeout(() => { busy = false; enter(g, look, false); }, calm ? 50 : 900);
}

/* ---------- inside a house ---------- */
const room = $("#room"), play = $("#play"), giftEl = $("#gift");
function enter(g, look, again) {
  play.style.setProperty("--room", look.wall === "#ffc23d" ? "#b8431f" : { "#ff8fab": "#b83a68", "#5cb8e6": "#2a5fa8", "#2b9a7c": "#1a6b5b" }[look.wall] || "#b01f3c");
  if (g.toy === "fireworks" || g.toy === "stars") play.style.setProperty("--room", "#34429a");
  giftEl.hidden = true; play.hidden = false; play.replaceChildren(); sparks.length = 0;
  room.showModal(); sizeSparks();
  if (again) return reveal(g, true);
  const t = toys[g.toy] || toys.present;
  play.innerHTML = `<h2 id="room-title">${t.say}</h2><div class="stage"></div><button type="button" class="skip">Skip to the note</button>`;
  let done = false;
  const finish = (wait = 700) => { if (done) return; done = true; const el = play.firstChild; setTimeout(() => { if (room.open && play.firstChild === el) reveal(g); }, calm ? 0 : wait); };
  $(".skip", play).onclick = () => finish(0);
  t.make($(".stage", play), finish);
  ($(".stage button", play) || $(".skip", play)).focus({ focusVisible: false });
}
function reveal(g, again) {
  // Only counts as opened once she has actually seen the note.
  if (!again) { opened.add(g.date); save(); refresh(); }
  play.replaceChildren(); play.hidden = true; giftEl.replaceChildren(); giftEl.hidden = false;
  const add = (tag, props) => giftEl.appendChild(Object.assign(document.createElement(tag), props));
  if (g.photo) add("img", { src: g.photo, alt: "" });
  const h = add("h2", { id: "room-title", textContent: g.title, tabIndex: -1 });
  add("p", { textContent: g.note });
  if (g.link) add("a", { href: g.link, target: "_blank", rel: "noopener", textContent: g.linkText || "Open your gift" });
  room.scrollTop = 0; h.focus({ preventScroll: true });
  if (!again) { sizeSparks(); chime(); burst(.5, .35, 90); if (g === last) [300, 700, 1100, 1500].forEach((t, i) => setTimeout(() => room.open && burst([.2, .8, .35, .65][i], .3, 50), t)); }
}
$("#close").onclick = () => room.close();
room.addEventListener("click", e => { if (e.target === room) { const r = room.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) room.close(); } });
room.addEventListener("close", () => { sparks.length = 0; refresh(); });

/* ---------- confetti and fireworks ---------- */
const sc = $("#sparks"), sx = sc.getContext("2d"), sparks = [];
const party = ["#ffd873", "#e0314b", "#2b9a7c", "#ff8fab", "#5cb8e6"], bright = ["#ffd873", "#ff8fab", "#8fe3ff", "#ffffff", "#9ff0cf"];
let running = false;
function sizeSparks() { const r = room.getBoundingClientRect(); sc.width = room.clientWidth; sc.height = Math.min(r.height, room.clientHeight) || r.height; }
function burst(x, y, n = 60, round = false) {
  if (calm) return;
  const cols = round ? bright : party;
  for (let i = 0; i < n; i++) {
    const a = round ? i / n * Math.PI * 2 : Math.random() * 7, v = round ? 3 + (i % 3) : 2 + Math.random() * 8;
    sparks.push({ x: x * sc.width, y: y * sc.height, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (round ? 0 : 3), life: 1, c: cols[i % 5], s: round ? 3.5 : 5 + Math.random() * 5, r: a, round });
  }
  if (!running) { running = true; requestAnimationFrame(tickSparks); }
}
function tickSparks() {
  sx.clearRect(0, 0, sc.width, sc.height);
  for (let i = sparks.length; i--;) {
    const p = sparks[i];
    p.vx *= .97; p.vy = p.vy * .97 + (p.round ? .05 : .2); p.x += p.vx; p.y += p.vy; p.r += .12; p.life -= p.round ? .015 : .009;
    if (p.life <= 0) { sparks.splice(i, 1); continue; }
    sx.globalAlpha = Math.min(1, p.life * 2); sx.fillStyle = p.c;
    if (p.round) { sx.beginPath(); sx.arc(p.x, p.y, p.s, 0, 7); sx.fill(); }
    else { sx.save(); sx.translate(p.x, p.y); sx.rotate(p.r); sx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); sx.restore(); }
  }
  sx.globalAlpha = 1;
  if (sparks.length) requestAnimationFrame(tickSparks); else { running = false; sx.clearRect(0, 0, sc.width, sc.height); }
}

/* ---------- the six games ---------- */
const toys = {
  present: {
    say: "Tap to unwrap it",
    make(stage, finish) {
      stage.innerHTML = `<button type="button" class="box" aria-label="Unwrap the present"><svg viewBox="0 0 240 240"><path d="M30 100h180v130H30z" fill="#fbfdff"/><path class="band" d="M103 100h34v130h-34z" fill="#ffc23d"/><g class="lid"><rect x="18" y="66" width="204" height="44" rx="8" fill="#dbe5fb"/><path class="band" d="M103 66h34v44h-34z" fill="#ffc23d"/></g><path class="bow" d="M120 68C50 66 58 6 92 18c18 6 26 30 28 50 2-20 10-44 28-50 34-12 42 48-28 50z" fill="#ffc23d"/></svg></button>`;
      const b = $(".box", stage); let n = 0;
      b.onclick = () => { if (n >= 3) return; n++; b.classList.add("s" + n); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); note(scale[n * 2], 0, .4, "triangle"); burst(.5, .5, 14); if (n === 3) finish(600); };
    },
  },
  lights: {
    say: "Switch on the lights",
    make(stage, finish) {
      const pts = [[10, 24], [30, 49], [50, 57], [70, 49], [90, 24]], c = ["#ff6b7f", "#ffd873", "#7df0c0", "#8fe3ff", "#ffa8e0"];
      stage.innerHTML = `<div class="wire"><svg viewBox="0 0 400 230" aria-hidden="true"><path d="M0 18Q200 244 400 18" fill="none" stroke="#fff" stroke-width="5"/></svg>` +
        pts.map(([x, y], i) => `<button type="button" class="bulb" aria-label="Bulb ${i + 1}" style="left:${x}%;top:${y}%;--c:${c[i]}"><svg viewBox="0 0 54 72" aria-hidden="true"><rect x="17" y="0" width="20" height="16" rx="4" fill="#fff"/><path class="glass" d="M27 70C2 52 4 16 27 14c23 2 25 38 0 56z" stroke="#fff" stroke-width="3"/></svg></button>`).join("") + `</div>`;
      let n = 0;
      stage.querySelectorAll(".bulb").forEach((b, i) => b.onclick = () => { note(scale[i + 1], 0, .6); if (b.classList.contains("on")) return; b.classList.add("on"); if (++n === pts.length) finish(900); });
    },
  },
  frost: {
    say: "Rub the frost off the window",
    make(stage, finish) {
      stage.innerHTML = `<div class="pane"><strong>There's something in here for you</strong><canvas></canvas></div>`;
      const c = $("canvas", stage), x = c.getContext("2d", { willReadFrequently: true });
      const r = c.getBoundingClientRect(); c.width = c.clientWidth || r.width; c.height = c.clientHeight || r.height;
      x.fillStyle = "#e9f2ff"; x.fillRect(0, 0, c.width, c.height);
      x.strokeStyle = "#bcd2f5"; x.lineWidth = 2.5; x.lineCap = "round";
      for (let i = 0; i < 16; i++) {
        const cx = (i % 4 + .5) * c.width / 4 + (i * 37 % 19 - 9), cy = (Math.floor(i / 4) + .5) * c.height / 4 + (i * 23 % 15 - 7), s = 11 + i * 7 % 12;
        for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + i; x.beginPath(); x.moveTo(cx - Math.cos(a) * s, cy - Math.sin(a) * s); x.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); x.stroke(); }
      }
      x.globalCompositeOperation = "destination-out"; x.lineWidth = 54; x.lineJoin = "round"; x.strokeStyle = "#000";
      let at = null, moves = 0;
      // Offset measures from the canvas itself so the pane's border doesn't shift the rub.
      const pos = e => { const q = c.getBoundingClientRect(); return [(e.clientX - q.left) * c.width / q.width, (e.clientY - q.top) * c.height / q.height]; };
      const rub = e => { const p = pos(e); x.beginPath(); x.moveTo(...(at || p)); x.lineTo(p[0] + .1, p[1]); x.stroke(); at = p; if (++moves % 6 === 0) { note(1800 + Math.random() * 500, 0, .05, "triangle", .02); check(); } };
      const check = () => { const d = x.getImageData(0, 0, c.width, c.height).data; let clear = 0, all = 0; for (let i = 3; i < d.length; i += 160) { all++; if (d[i] < 60) clear++; } if (clear / all > .55) { c.style.opacity = 0; c.style.pointerEvents = "none"; finish(1100); } };
      c.onpointerdown = e => { c.setPointerCapture(e.pointerId); at = null; rub(e); };
      c.onpointermove = e => { if (at) rub(e); };
      c.onpointerup = c.onpointercancel = () => { at = null; check(); };
    },
  },
  cracker: {
    say: "Grab an end and pull",
    make(stage, finish) {
      const half = `<path d="M0 60 46 84v32L0 140z" fill="#ffc23d"/><path d="M44 66h106v68H44z" fill="#fbfdff"/><path d="M44 66h16v68H44zM98 66h22v68H98z" fill="#ffc23d"/>`;
      stage.innerHTML = `<button type="button" class="cracker" aria-label="Pull the cracker"><svg viewBox="0 0 300 200"><g class="l">${half}</g><g class="r" ><g transform="matrix(-1 0 0 1 300 0)">${half}</g></g></svg></button>`;
      const b = $(".cracker", stage), L = $(".l", b), R = $(".r", b); let start = null, popped = false, dragged = false;
      const set = d => { L.setAttribute("transform", `translate(${-d} 0) rotate(${-d / 8} 75 100)`); R.setAttribute("transform", `translate(${d} 0) rotate(${d / 8} 225 100)`); };
      const pop = () => { if (popped) return; popped = true; set(80); note(90, 0, .25, "square", .25); note(240, 0, .12, "sawtooth", .2); burst(.5, .5, 70); finish(900); };
      b.onpointerdown = e => { start = e.clientX; dragged = false; b.setPointerCapture(e.pointerId); };
      b.onpointermove = e => { if (start === null || popped) return; const d = Math.abs(e.clientX - start); if (d > 5) dragged = true; set(Math.min(d / 5, 18)); if (d > 80) pop(); };
      b.onpointerup = b.onpointercancel = () => { start = null; if (!popped) set(0); };
      let tugs = 0; // taps and the keyboard work too
      b.onclick = () => { if (popped || dragged) return; if (++tugs >= 3) return pop(); note(200 + tugs * 80, 0, .15, "triangle"); set(tugs * 7); setTimeout(() => popped || set(0), 160); };
    },
  },
  fireworks: {
    say: "Tap the sky",
    make(stage, finish) {
      stage.innerHTML = `<button type="button" class="sky" aria-label="Launch a firework"><span>5 fireworks left</span></button>`;
      const b = $(".sky", stage); let n = 0;
      b.onclick = e => {
        if (n >= 5) return; n++;
        const r = room.getBoundingClientRect(), key = !e.detail;
        burst(key ? .15 + n * .14 : (e.clientX - r.left) / r.width, key ? .35 : (e.clientY - r.top) / r.height, 54, true);
        note(70, 0, .5, "sine", .4); note(scale[n + 2], .08, .7);
        $("span", b).textContent = n === 5 ? "Happy New Year!" : `${5 - n} ${n === 4 ? "firework" : "fireworks"} left`;
        if (n === 5) finish(1500);
      };
    },
  },
  stars: {
    say: "Join the stars",
    make(stage, finish) {
      const p = [[92, 98], [112, 56], [160, 36], [208, 58], [216, 106], [184, 158], [138, 206], [94, 250], [226, 250]];
      stage.innerHTML = `<div class="stars"><svg viewBox="0 0 320 290" aria-hidden="true"><polyline fill="none" stroke="#ffd873" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>` +
        p.map(([x, y], i) => `<button type="button" aria-label="Star ${i + 1} of ${p.length}" style="left:${x / 3.2}%;top:${y / 2.9}%"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l3.2 7 7.6.8-5.700 5.100 1.600 7.500L12 17.600 5.300 21.400l1.600-7.500L1.200 8.800l7.600-.8z"/></svg></button>`).join("") + `</div>`;
      const bs = [...stage.querySelectorAll(".stars button")], line = $("polyline", stage); let n = 0;
      bs[0].classList.add("next");
      bs.forEach((b, i) => b.onclick = () => {
        if (i !== n) return; b.classList.remove("next"); b.classList.add("on"); note(scale[n], 0, .8); n++;
        line.setAttribute("points", p.slice(0, n).join(" "));
        if (bs[n]) bs[n].classList.add("next"); else finish(1300);
      });
    },
  },
};

/* ---------- falling snow ---------- */
if (!calm) {
  const c = $("#snow"), x = c.getContext("2d"); let flakes = [];
  const size = () => { c.width = innerWidth; c.height = innerHeight; flakes = Array.from({ length: Math.min(90, innerWidth / 12) }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: 1.5 + Math.random() * 3, p: Math.random() * 7 })); };
  size(); let w = innerWidth; addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; size(); } });
  let prev = 0;
  (function fall(t) {
    const dt = Math.min(50, t - prev || 16) / 16; prev = t;
    x.clearRect(0, 0, c.width, c.height); x.fillStyle = "#fffffff0"; x.beginPath();
    for (const f of flakes) { f.y += f.r * .28 * dt; f.p += .012 * dt; const fx = f.x + Math.sin(f.p) * 14; if (f.y > c.height + 5) f.y = -5; x.moveTo(fx + f.r, f.y); x.arc(fx, f.y, f.r, 0, 7); }
    x.fill(); requestAnimationFrame(fall);
  })(0);
}

build();
addEventListener("resize", () => { build(); if (room.open) sizeSparks(); });
// Doors unlock at midnight even if the page was left open.
setInterval(refresh, 30000);
document.addEventListener("visibilitychange", () => document.hidden || refresh());
})();
