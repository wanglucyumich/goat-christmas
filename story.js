"use strict";
/* The opening walk. Scrolling moves the goat through the snow to the street. */
(() => {
const story = $("#story"), world = $("#world"), goat = $("#goat"), hills = $("#hills"), evening = $("#evening");
const houseBox = (i, door, cls = "") => { const h = Art.house(i); return `<div class="house ${cls}">${h.svg}<span class="doorway"><span class="door" style="--d:${h.look.door}">${door}</span></span></div>`; };
const captions = [
  ["Hi, Goat", `Welcome to your Christmas calendar, made by ${FROM}. Trot on through to see how Christmas is goating to unfold.`],
  ["You have a street now", `${count(gifts.length)} houses, all yours. They're just past these trees.`],
  [early ? "Each door has its day" : "One door opens each day", `${early ? `The first opens on ${nice(gifts[0], short)}${clock(gifts[0])}. Then there's one every day${clock(gifts[1])} from ${nice(gifts[1], short)} to ${nice(last, short)}.` : `From ${nice(gifts[0], short)} to ${nice(last, short)}.`} ${gifts.some(g => g.passcode) ? `${FROM} will send you a secret passcode for each one. ` : ""}Knock early and you might get a hint. Try it.`],
  ["There's a present behind every door", "You'll have to do a little work to get to it."],
  ["They all go in your basket", "It fills up day by day, so you can see everything you've got so far."],
  ["Get your basket from me", `Pick it up on or after ${nice(last, short)}. Super special day! Love, ${SIGNED}`],
];
const N = captions.length;
$("#captions").innerHTML = captions.map((_, i) => `<div class="caption">${i ? "<h2></h2>" : "<h1></h1>"}<p></p>${i === 0 ? `<button type="button" class="pill" id="start">Start trotting</button>` : i === N - 1 ? `<button type="button" class="pill" id="arrive">See your street</button>` : ""}</div>`).join("");
const caps = [...document.querySelectorAll(".caption")];
caps.forEach((c, i) => { c.firstElementChild.textContent = captions[i][0]; $("p", c).textContent = captions[i][1]; });

const tree = (at, s = 1, b = 0) => `<div class="pine" style="left:${at}vw;--s:${s};--b:${b}px">${Art.tree}</div>`;
const prop = (k, cls, html) => `<div class="prop ${cls}" style="--k:${k}">${html}</div>`;
const gold = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 48h72v46H14z" fill="#ffc23d"/><path d="M43 48h14v46H43z" fill="#e0314b"/><g class="top"><path d="M8 32h84v18H8z" fill="#ffc23d"/><path d="M8 46h84v4H8z" fill="#0002"/><path d="M43 32h14v18H43z" fill="#e0314b"/><path d="M50 33C24 32 26 8 40 12c7 2 10 12 10 21 0-9 3-19 10-21 14-4 16 20-10 21z" fill="#e0314b"/></g></svg>`;
const star = c => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${c}" d="M12 1l3.200 7 7.600.8-5.700 5.100 1.600 7.500L12 17.600 5.300 21.400l1.600-7.500L1.200 8.800l7.600-.8z"/></svg>`;
world.innerHTML =
  tree(52, 1.25) + tree(70, .9, 10) + tree(84, 1.1, -6) +
  prop(1, "three", houseBox(1, "") + houseBox(3, "") + houseBox(4, "")) +
  tree(222, 1) + `<button type="button" class="prop knocker" style="--k:2" aria-label="Knock on the door"><span class="bubble">Knock knock!</span>${houseBox(0, "?")}</button>` +
  tree(292, 1.2) + tree(318, .9, 8) + prop(3, "gold", `<div class="pops">${["#ffd873", "#ff8fab", "#8fe3ff", "#fff", "#ffd873"].map(star).join("")}</div>${gold}`) +
  tree(396, 1) + prop(4, "carry", `<div class="falling">${["present", "lights", "fireworks"].map(t => Art.svg(t)).join("")}</div><div class="empty">${Art.basket([])}</div><div class="filled">${Art.basket(["present", "lights", "fireworks"])}</div>`) +
  tree(488, 1.1) + tree(590, 1.2) + prop(5, "friend", `<div class="hearts">${"<i></i>".repeat(3)}</div><button type="button" class="chungus" aria-label="Say hi to ${SIGNED}"><span class="bubble" hidden></span><img src="chungus.webp" alt=""></button><svg class="mound" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40C20 8 50 14 74 10s60-12 88 4 30 18 38 26z" fill="#fbfdff"/></svg>`);
goat.innerHTML = Art.goat();
$(".load", goat).innerHTML = `<svg x="44" y="6" width="96" height="84" viewBox="0 -14 300 264">${Art.basket(["present", "lights", "fireworks"]).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;

const hints = gifts.map(g => g.hint).filter(Boolean); let h = 0;
$(".knocker").onclick = e => {
  Sound.ready(); Sound.knock(); again($(".house", e.currentTarget), "knock");
  const b = $(".bubble", e.currentTarget); b.textContent = ["Not yet! Come back on the day.", hints[0] ? `Psst. ${hints[0]}` : "Psst. It's a good one.", "That's all you get, goat."][h++ % 3]; again(b, "pop");
};
let c = 0;
$(".chungus").onclick = e => {
  again($("img", e.currentTarget), "hop");
  const b = $(".bubble", e.currentTarget); b.hidden = false; b.textContent = [`Hi, I'm ${SIGNED}.`, "I made you all of this.", "Hurry up, goat."][c++ % 3]; again(b, "pop");
};
goat.onclick = () => { again($("svg", goat), "hop"); };

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const street = $("#street");
let seg = 0, target = 0, moving = false;
const read = () => { target = clamp((scrollY - story.offsetTop) / (story.offsetHeight - innerHeight)) * (N - 1); if (calm) target = Math.round(target); if (!moving) { moving = true; requestAnimationFrame(walk); } };
function walk() {
  const d = target - seg;
  seg = calm || Math.abs(d) < .0008 ? target : seg + d * .16;
  if (Math.abs(d) > .004) goat.classList.toggle("back", d < 0);
  draw();
  // Trotting is the only sound on the walk. Browsers allow it after her first tap.
  Sound.gait(Math.abs(d) > .012 && seg > 0 && scrollY < street.offsetTop - 50 && !!navigator.userActivation?.hasBeenActive, Math.abs(d) * 2.5);
  if (seg === target) moving = false; else requestAnimationFrame(walk);
}
function draw() {
  world.style.transform = `translate3d(${-seg * 100}vw,0,0)`;
  hills.style.backgroundPositionX = `${-seg * 40}vw`;
  evening.style.opacity = clamp(seg / (N - 1.6));
  const stride = Math.sin(seg * 34), lift = Math.abs(Math.cos(seg * 34));
  goat.style.setProperty("--leg", `${calm ? 0 : stride * 24}deg`); goat.style.setProperty("--bob", `${calm ? 0 : -lift * 5}px`);
  caps.forEach((c, i) => {
    const a = i === N - 1 && seg > i ? 1 : clamp(1 - (Math.abs(seg - i) - .25) / .17);
    c.style.opacity = a; c.style.visibility = a > .02 ? "visible" : "hidden"; c.style.transform = `translateY(${(i - seg) * 40}px)`;
  });
  const open = clamp((seg - 2.65) / .35);
  world.style.setProperty("--open", open);
  [...document.querySelectorAll(".falling svg")].forEach((f, i) => { const t = clamp((seg - 3.5 - i * .12) / .22); f.style.transform = `translateY(${(t - 1) * 42}vh) rotate(${(1 - t) * 160}deg)`; f.style.opacity = t === 1 ? 0 : clamp(t * 6); });
  world.classList.toggle("has", seg > 3.94);
  const up = seg > 4.36; goat.classList.toggle("loaded", up); world.classList.toggle("taken", up);
  world.classList.toggle("together", seg > 4.85);
}
const go = y => scrollTo({ top: y, behavior: calm ? "auto" : "smooth" });
$("#start").onclick = () => { Sound.ready(); go(story.offsetTop + (story.offsetHeight - innerHeight) / (N - 1)); };
$("#skip").onclick = $("#arrive").onclick = () => { Sound.ready(); go(street.offsetTop); };
addEventListener("scroll", read, { passive: true }); addEventListener("resize", read);
// Once she has opened a door, start her at the street. The walk is still there above it.
if (opened.size) { history.scrollRestoration = "manual"; scrollTo({ top: street.offsetTop, behavior: "instant" }); }
read(); draw();

/* ---------- falling snow ---------- */
if (!calm) {
  const c = $("#snow"), x = c.getContext("2d"); let flakes = [], w = innerWidth, prev = 0;
  const size = () => { c.width = innerWidth; c.height = innerHeight; flakes = Array.from({ length: Math.min(90, innerWidth / 12) }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: 1.5 + Math.random() * 3, p: Math.random() * 7 })); };
  size(); addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; size(); } });
  (function fall(t) {
    const dt = Math.min(50, t - prev || 16) / 16; prev = t;
    x.clearRect(0, 0, c.width, c.height); x.fillStyle = "#fffffff0"; x.beginPath();
    for (const f of flakes) { f.y += f.r * .28 * dt; f.p += .012 * dt; const fx = f.x + Math.sin(f.p) * 14; if (f.y > c.height + 5) f.y = -5; x.moveTo(fx + f.r, f.y); x.arc(fx, f.y, f.r, 0, 7); }
    x.fill(); requestAnimationFrame(fall);
  })(0);
}
})();
