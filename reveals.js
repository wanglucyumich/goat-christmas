"use strict";
/* One reveal per present. cards: colors for the big words. bits: what falls from the sky.
   act: what covers the screen and gets out of the way. Styles are in style.css under "reveals". */
const Reveals = (() => {
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const bit = s => `<svg viewBox="0 0 40 40" aria-hidden="true">${s}</svg>`;
const bulb = c => bit(`<rect x="15" y="4" width="10" height="8" rx="2" fill="#fff"/><path d="M20 38C6 28 8 11 20 11s14 17 0 27z" fill="${c}"/>`);
const star = c => bit(`<path fill="${c}" d="M20 3l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z"/>`);
const noodle = c => bit(`<path d="M6 8q9-7 14 2t14 0M6 20q9-7 14 2t14 0M6 32q9-7 14 2t14 0" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`);
return {
  chocolate: {
    cards: [["#5b2d1c", "#ffe3c2"], ["#f7c873", "#4a2013"], ["#8a4a30", "#fff1de"], ["#fff1de", "#5b2d1c"]],
    bits: [bit(`<rect x="5" y="5" width="30" height="30" rx="4" fill="#6b3420"/><path d="M11 11h18v18H11z" fill="#8f4f34"/>`), bit(`<circle cx="20" cy="20" r="14" fill="#5b2d1c"/><path d="M9 16q11 10 22-2" fill="none" stroke="#f7c873" stroke-width="4" stroke-linecap="round"/>`)],
    act: () => `<svg class="melt" viewBox="0 0 100 130" preserveAspectRatio="none"><path d="M0 18C5 18 5 2 11 2s6 22 12 22S29 8 35 8s6 18 12 18S53 0 60 0s6 24 13 24S79 10 85 10s7 12 15 12v108H0z" fill="#5b2d1c"/></svg>`,
    sound: () => Sound.glug(),
  },
  kisses: {
    cards: [["#cfd6e4", "#4a2013"], ["#4a2013", "#fff"], ["#e0314b", "#fff"], ["#fff", "#8c1c3a"]],
    bits: ["#cfd6e4", "#e0314b", "#ffc23d"].map(c => bit(`<path d="M20 2c3 8 5 13 11 19 8 8 9 12 6 16H3c-3-4-2-8 6-16C15 15 17 10 20 2z" fill="${c}"/><path d="M12 26q-4 3-4 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)),
    act: () => `<div class="foilL"></div><div class="foilR"></div><div class="foilB"></div>`,
    sound: () => { Sound.paper(); setTimeout(Sound.paper, 260); },
  },
  cookies: {
    cards: [["#ff8fab", "#fff"], ["#fff", "#5b1d4a"], ["#5cb8e6", "#fff"], ["#3a2520", "#fff"]],
    bits: [["#ff5f9a", 20], ["#5cb8e6", -40], ["#ffc23d", 70]].map(([c, d]) => bit(`<rect x="4" y="15" width="32" height="10" rx="5" fill="${c}" transform="rotate(${d} 20 20)"/>`)).concat(bit(`<circle cx="20" cy="20" r="17" fill="#3a2520"/><circle cx="20" cy="20" r="11" fill="none" stroke="#6a4a3f" stroke-width="3" stroke-dasharray="4 4"/>`)),
    act: () => `<div class="cream">${many(40, i => `<i style="left:${(i * 37) % 96 + 2}%;top:${(i * 53) % 94 + 2}%;background:${["#ff5f9a", "#5cb8e6", "#ffc23d", "#7ed3b2"][i % 4]};rotate:${i * 47}deg"></i>`)}</div><div class="wafer"></div>`,
    sound: () => { Sound.snap(); setTimeout(Sound.whoosh, 350); },
  },
  spread: {
    cards: [["#5b2d1c", "#fff"], ["#f3c98b", "#4a2013"], ["#fff", "#8c1c1c"], ["#e0314b", "#fff"]],
    bits: [bit(`<ellipse cx="20" cy="23" rx="13" ry="14" fill="#c98544"/><path d="M6 19Q20 2 34 19q-14 7-28 0z" fill="#7a4a2a"/>`), bit(`<path d="M7 36V17C2 6 14 4 20 4s18 2 13 13v19z" fill="#e5a961" stroke="#b5703a" stroke-width="3"/>`)],
    act: () => `<svg class="smear" viewBox="0 0 130 100" preserveAspectRatio="none"><path d="M0 0h110c14 8-6 14 6 24s10 12-2 22 12 16 2 28 8 14-6 26H0z" fill="#5b2d1c"/><path d="M0 18q50 8 104-2M0 50q60-8 102 4M0 80q50 8 100-4" fill="none" stroke="#7a4028" stroke-width="3"/></svg><svg class="knife" viewBox="0 0 60 300"><path d="M14 0c30 10 34 60 30 170H14z" fill="#e7ecf6"/><rect x="12" y="168" width="32" height="130" rx="14" fill="#e0314b"/></svg>`,
    sound: () => Sound.glug(),
  },
  soap: {
    cards: [["#8fdcf0", "#14385a"], ["#ff8fb8", "#fff"], ["#ffe07a", "#14385a"], ["#fff", "#1279a3"], ["#1279a3", "#fff"]],
    bits: ["#bdeefa", "#ffd3e2", "#e2d4ff"].map(c => bit(`<circle cx="20" cy="20" r="16" fill="${c}" fill-opacity=".45" stroke="#fff" stroke-width="2.500"/><path d="M11 17q2-7 9-8" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`)),
    act: () => `<div class="suds">${many(70, i => `<i style="left:${(i * 37) % 104 - 4}%;top:${(i * 61) % 106 - 5}%;--s:${9 + (i * 7) % 15}vmax;--c:${["#fff", "#eefaff", "#d6f3fb", "#ffeaf3"][i % 4]}"></i>`)}</div><div class="squeegee"><b></b><u></u></div>`,
    sound: () => Sound.wipe(), later: 1000,
  },
  watch: {
    cards: [["#14183f", "#ffc23d"], ["#ff8fab", "#3a1030"], ["#2b9a7c", "#fff"], ["#ffc23d", "#14183f"]],
    bits: ["#ff8fab", "#7ed3b2", "#ffc23d", "#8fe3ff"].map(c => bit(`<rect x="5" y="4" width="30" height="32" rx="10" fill="none" stroke="${c}" stroke-width="6"/>`)),
    act: () => `<div class="dial">${many(12, i => `<u style="rotate:${i * 30}deg"></u>`)}<b class="big"></b><b class="small"></b></div>`,
    sound: () => { for (let i = 0; i < 8; i++) setTimeout(() => Sound.tick(i), i * 110); }, later: 900,
  },
  bricks: {
    cards: [["#c4162f", "#fff"], ["#1f7a64", "#fff"], ["#fff", "#c4162f"], ["#ffd873", "#8c1c3a"]],
    bits: [],
    act: () => `<div class="wall">${many(40, i => `<i style="--c:${["#e0314b", "#1f7a64", "#ffc23d", "#2b9a7c"][(i * 3 + Math.floor(i / 8)) % 4]};--w:${((i * 7) % 13) * .05}s;--r:${(i % 2 ? 1 : -1) * (30 + i * 4 % 60)}deg"></i>`)}</div>`,
    sound: () => { for (let i = 0; i < 9; i++) setTimeout(() => Sound.click(i % 6), i * 75); },
  },
  chicken: {
    cards: [["#e0314b", "#fff"], ["#fff", "#c4162f"], ["#ffc23d", "#8c1c1c"], ["#1f7a64", "#fff"]],
    bits: [bit(`<path d="M24 22l10 10" stroke="#fff6e6" stroke-width="6" stroke-linecap="round"/><circle cx="34" cy="33" r="4" fill="#fff6e6"/><ellipse cx="17" cy="15" rx="13" ry="11" transform="rotate(40 17 15)" fill="#d97f27"/>`), bit(`<path d="M15 4h9l-2 32h-7z" fill="#ffc23d"/>`)],
    act: () => `<div class="lidL"></div><div class="lidR"></div>`,
    sound: () => { Sound.ding(); Sound.paper(); },
  },
  noodles: {
    cards: [["#1d1216", "#ffb05c"], ["#ff9d3b", "#3a0f08"], ["#ffd9c2", "#a32a12"], ["#fff", "#c93a1c"]],
    bits: [noodle("#ffc07a"), noodle("#ff9d3b"), bit(`<ellipse cx="20" cy="20" rx="14" ry="17" fill="#fff"/><circle cx="20" cy="23" r="8" fill="#ffb52e"/>`), bit(`<circle cx="20" cy="20" r="11" fill="none" stroke="#7ec850" stroke-width="6"/>`)],
    act: () => `<div class="strands">${many(18, i => `<svg viewBox="0 0 40 400" preserveAspectRatio="none" style="--w:${((i * 5) % 9) * .07}s"><path d="M20-10q22 35 0 70t0 70 0 70 0 70 0 70 0 80" fill="none" stroke="${["#ff9d3b", "#ffb865", "#f08a28"][i % 3]}" stroke-width="30"/></svg>`)}</div>`,
    sound: () => Sound.slurp(1.1),
  },
  frost: {
    cards: [["#dff0ff", "#1d4a86"], ["#7cc4ee", "#12325f"], ["#fff", "#2a5fa8"], ["#1d4a86", "#fff"]],
    bits: [bit(`<path d="M20 3v34M5 11l30 18M35 11 5 29M14 6l6 6 6-6M14 34l6-6 6 6" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`)],
    act: () => `<div class="ice">${["0 0,38% 0,50% 44%,0 30%", "38% 0,74% 0,50% 44%", "74% 0,100% 0,100% 34%,50% 44%", "100% 34%,100% 72%,50% 44%", "100% 72%,100% 100%,66% 100%,50% 44%", "66% 100%,28% 100%,50% 44%", "28% 100%,0 100%,0 68%,50% 44%", "0 68%,0 30%,50% 44%"].map((p, i) => { const a = (i / 8) * 6.28 - 2.2; return `<i style="clip-path:polygon(${p});--x2:${Math.cos(a) * 90}vw;--y2:${Math.sin(a) * 90}vh;--r:${(i % 2 ? 1 : -1) * 35}deg"></i>`; }).join("")}</div>`,
    sound: () => Sound.shatter(),
  },
  blindbox: {
    cards: [["#ffd3e2", "#7a2350"], ["#bfe8d4", "#17463c"], ["#ffe9a8", "#6b4a00"], ["#cfd8ff", "#2b2f80"]],
    bits: [["#ff9dbf", "?"], ["#7cc9a6", "?"], ["#f2c14e", "?"]].map(([c, t]) => bit(`<rect x="5" y="5" width="30" height="30" rx="6" fill="${c}"/><text x="20" y="28" text-anchor="middle" font-family="Bagel Fat One,sans-serif" font-size="22" fill="#fff">${t}</text>`)),
    act: () => `<div class="tearT"><b>?</b></div><div class="tearB"><b>?</b></div>`,
    sound: () => Sound.rip(),
  },
  lights: {
    cards: [["#111a3d", "#ffd873"], ["#ffd873", "#14564c"], ["#e0314b", "#fff"], ["#14564c", "#ffd873"]],
    bits: [bulb("#ff6b7f"), bulb("#ffd873"), bulb("#8fe3ff")],
    act: () => `<div class="dark"></div>`,
    stay: () => `<div class="marquee">${many(56, i => { const n = 14, s = Math.floor(i / n), k = (i % n + .5) / n * 100; return `<i style="${[`left:${k}%;top:0`, `right:0;top:${k}%`, `right:${k}%;bottom:0`, `left:0;bottom:${k}%`][s]};--w:${(i % 2) * .5}s"></i>`; })}</div>`,
    sound: () => { [0, .16, .3, .62].forEach((t, i) => setTimeout(() => Sound.lamp(), t * 1000)); },
  },
  fireworks: {
    cards: [["#14183f", "#ffd873"], ["#7b5fd0", "#fff"], ["#ffd873", "#252b70"], ["#ff5f9a", "#fff"]],
    bits: [star("#ffd873"), star("#ff8fab"), star("#8fe3ff")],
    act: () => `<div class="nightfall"></div><svg class="rocket" viewBox="0 0 60 160"><path d="M30 0l16 26v44H14V26z" fill="#e0314b"/><path d="M14 38h32v12H14z" fill="#fff"/><path d="M30 72l10 34-10 50-10-50z" fill="#ffd873"/></svg>`,
    sound: () => Sound.firework(7), later: 750,
  },
  takeout: {
    cards: [["#ff7a1f", "#fff"], ["#fff3e0", "#b84a00"], ["#1f6b4f", "#ffd873"], ["#43190a", "#ffb45c"]],
    bits: [bit(`<path d="M14 4v10a5 5 0 0 0 10 0V4M19 4v33" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`), bit(`<path d="M4 30 20 4l16 26z" fill="#ffc23d"/><circle cx="18" cy="20" r="3.500" fill="#e0314b"/><circle cx="25" cy="26" r="3.500" fill="#e0314b"/>`), bit(`<circle cx="20" cy="20" r="15" fill="#c98544"/><circle cx="15" cy="15" r="3" fill="#5b2d1c"/><circle cx="26" cy="18" r="3" fill="#5b2d1c"/><circle cx="18" cy="27" r="3" fill="#5b2d1c"/>`)],
    act: () => `<svg class="cloche" viewBox="0 0 300 190"><circle cx="150" cy="14" r="13" fill="#b9c2d6"/><path d="M18 170C18 70 78 26 150 26s132 44 132 144z" fill="#dfe5f0"/><path d="M52 150C54 90 84 60 120 50" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><rect x="4" y="166" width="292" height="18" rx="9" fill="#b9c2d6"/></svg>`,
    sound: () => { Sound.ding(); Sound.whoosh(); },
  },
  stars: {
    cards: [["#8c1228", "#ffd873"], ["#14183f", "#fff"], ["#ffd873", "#8c1228"], ["#e0314b", "#fff"], ["#14183f", "#ffd873"]],
    bits: [star("#ffd873"), star("#fff"), bit(`<path d="M14 31V8l18-4v23" fill="none" stroke="#ffd873" stroke-width="4"/><ellipse cx="10" cy="31" rx="6" ry="5" fill="#ffd873"/><ellipse cx="28" cy="27" rx="6" ry="5" fill="#ffd873"/>`)],
    act: () => `<div class="curtainL"></div><div class="curtainR"></div>`,
    stay: () => `<div class="spot"></div><div class="valance"></div>`,
    sound: () => Sound.whoosh(),
  },
  cracker: { cards: [["#b01f3c", "#fff"], ["#ffd873", "#8c1c3a"]], bits: [star("#ffd873")], act: () => `<div class="lidL"></div><div class="lidR"></div>`, sound: () => Sound.bang() },
  present: { cards: [["#b83a68", "#fff"], ["#ffd873", "#8c1c3a"]], bits: [star("#ffd873")], act: () => `<div class="tearT"></div><div class="tearB"></div>`, sound: () => Sound.paper() },
};
})();
