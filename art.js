"use strict";
/* Every drawing on the site. */
const Art = (() => {
const win = (x, y, w = 26, h = 30) =>
  `<g class="lit"><rect class="win" x="${x}" y="${y}" width="${w}" height="${h}" rx="4" stroke="#fff" stroke-width="4"/></g><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#fff" stroke-width="2.5"/><path d="M${x - 3} ${y + h + 2}h${w + 6}" stroke="#fbfdff" stroke-width="7" stroke-linecap="round"/>`;
const round = (y, r = 14) => `<g class="lit"><circle class="win" cx="100" cy="${y}" r="${r}" stroke="#fff" stroke-width="4"/></g><path d="M100 ${y - r}v${2 * r}M${100 - r} ${y}h${2 * r}" stroke="#fff" stroke-width="2.5"/>`;
const snow = d => `<path d="${d}" fill="none" stroke="#fbfdff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`;
const chimney = (x, y, c) => `<path d="M${x} ${y}h20v55h-20z" fill="${c}"/>` + snow(`M${x} ${y}h20`);
const looks = [
  { wall: "#e0314b", roof: "#8c1c3a", door: "#1f7a64" },
  { wall: "#ffc23d", roof: "#d9702b", door: "#34429a" },
  { wall: "#2b9a7c", roof: "#14564c", door: "#e0314b" },
  { wall: "#ff8fab", roof: "#b83a68", door: "#1f7a64" },
  { wall: "#5cb8e6", roof: "#2a5fa8", door: "#e0314b" },
];
const shapes = [
  c => chimney(138, 34, c.roof) + `<path d="M30 100h140v150H30z" fill="${c.wall}"/><path d="M16 110 100 28l84 82z" fill="${c.roof}"/>` + snow("M16 110 100 28l84 82") + round(84) + win(46, 117, 24, 24) + win(130, 117, 24, 24),
  c => `<path d="M30 250V92h22V66h22V40h52v26h22v26h22v158z" fill="${c.wall}"/>` + snow("M30 92h22M52 66h22M74 40h52M126 66h22M148 92h22") + win(87, 62) + win(44, 112) + win(130, 112),
  c => chimney(44, 26, c.roof) + `<path d="M30 100h140v150H30z" fill="${c.wall}"/><path d="M18 108 44 58l56-28 56 28 26 50z" fill="${c.roof}"/>` + snow("M18 108 44 58l56-28 56 28 26 50") + win(85, 66, 30, 28) + win(46, 118, 24, 22) + win(130, 118, 24, 22),
  c => `<path d="M30 250V108c22 0 26-18 28-36 3-28 20-42 42-42s39 14 42 42c2 18 6 36 28 36v142z" fill="${c.wall}"/>` + snow("M30 108c22 0 26-18 28-36 3-28 20-42 42-42s39 14 42 42c2 18 6 36 28 36") + round(72, 15) + win(50, 112) + win(124, 112),
  c => `<path d="M30 80h140v170H30z" fill="${c.wall}"/><path d="M22 92 42 34h116l20 58z" fill="${c.roof}"/>` + snow("M22 92 42 34h116l20 58") + win(58, 52, 24, 26) + win(118, 52, 24, 26) + win(46, 110) + win(128, 110),
];
const heartHouse = c => chimney(146, 40, c.roof) + `<path d="M26 100h148v150H26z" fill="${c.wall}"/><path d="M10 112 100 18l90 94z" fill="${c.roof}"/>` + snow("M10 112 100 18l90 94") +
  `<g class="lit"><path class="win" d="M100 100C70 80 78 58 91 62c5 1 8 5 9 9 1-4 4-8 9-9 13-4 21 18-9 38z" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g>` + win(42, 117, 24, 26) + win(134, 117, 24, 26);
const house = (i, finale) => { const c = finale ? looks[0] : looks[(i + Math.floor(i / 5) * 2) % 5]; return { look: c, svg: `<svg viewBox="0 0 200 260" aria-hidden="true">${(finale ? heartHouse : shapes[i % 5])(c)}</svg>` }; };

const tree = `<svg viewBox="0 0 100 150" aria-hidden="true"><path d="M44 125h12v25H44z" fill="#7a4a3a"/><path d="M50 8 80 60H66l26 34H74l22 34H4l22-34H8l26-34H20z" fill="#1c6b5a" stroke="#1c6b5a" stroke-width="6" stroke-linejoin="round"/><path d="M50 8 66 36q-8 8-16 0-8 8-16 0z" fill="#fbfdff" stroke="#fbfdff" stroke-width="6" stroke-linejoin="round"/></svg>`;

/* Presents, all on a 100 by 100 square */
const wrapped = (c, r) => `<path d="M14 44h72v48H14z" fill="${c}"/><path d="M8 30h84v18H8z" fill="${c}"/><path d="M8 44h84v4H8z" fill="#0003"/><path d="M43 30h14v62H43z" fill="${r}"/><path d="M50 31C24 30 26 6 40 10c7 2 10 12 10 21 0-9 3-19 10-21 14-4 16 20-10 21z" fill="${r}"/>`;
const brick = (x, y, w, c) => `<path d="M${x + 5} ${y - 6}h${w / 2 - 10}v8H${x + 5}zM${x + w / 2 + 5} ${y - 6}h${w / 2 - 10}v8h-${w / 2 - 10}z" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="22" rx="2" fill="${c}"/><path d="M${x} ${y + 17}h${w}v5h-${w}z" fill="#0002"/>`;
const items = {
  kisses: `<g transform="translate(50 40) scale(0.95)"><path d="M0-34C4-20 8-12 18-2c12 12 16 20 10 26H-28c-6-6-2-14 10-26C-8-12-4-20 0-34z" fill="#cfd6e4"/><path d="M0-34C2-18 4-6 2 24h26c6-6 2-14-10-26C8-12 4-20 0-34z" fill="#9aa5ba" opacity=".55"/><path d="M-12 4q-8 6-9 13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M0-32q10-14 22-8l-2 7q-10-4-18 4z" fill="#fff" stroke="#b9c2d6" stroke-width="1"/></g><g transform="translate(28 70) scale(0.95)"><path d="M0-34C4-20 8-12 18-2c12 12 16 20 10 26H-28c-6-6-2-14 10-26C-8-12-4-20 0-34z" fill="#e0314b"/><path d="M0-34C2-18 4-6 2 24h26c6-6 2-14-10-26C8-12 4-20 0-34z" fill="#8c1c3a" opacity=".55"/><path d="M-12 4q-8 6-9 13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M0-32q10-14 22-8l-2 7q-10-4-18 4z" fill="#fff" stroke="#b9c2d6" stroke-width="1"/></g><g transform="translate(72 70) scale(0.95)"><path d="M0-34C4-20 8-12 18-2c12 12 16 20 10 26H-28c-6-6-2-14 10-26C-8-12-4-20 0-34z" fill="#2b9a7c"/><path d="M0-34C2-18 4-6 2 24h26c6-6 2-14-10-26C8-12 4-20 0-34z" fill="#14564c" opacity=".55"/><path d="M-12 4q-8 6-9 13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M0-32q10-14 22-8l-2 7q-10-4-18 4z" fill="#fff" stroke="#b9c2d6" stroke-width="1"/></g>`,
  cookies: `<ellipse cx="50" cy="74" rx="38" ry="15" fill="#2a1a16"/><path d="M14 62h72v10q-36 16-72 0z" fill="#fff"/><g stroke-width="4" stroke-linecap="round"><path d="M24 70l3 2M50 76h4" stroke="#ff5f9a"/><path d="M36 74l4-1M74 70l3-2" stroke="#5cb8e6"/><path d="M64 75l3-2" stroke="#ffc23d"/></g><ellipse cx="50" cy="60" rx="38" ry="15" fill="#3a2520"/><ellipse cx="50" cy="59" rx="28" ry="9" fill="none" stroke="#5a3d34" stroke-width="3" stroke-dasharray="5 5"/><path d="M46 32h8v24h-8z" fill="#ff8fab"/><path d="M46 40l8-5M46 49l8-5" stroke="#fff" stroke-width="3"/><path d="M50 10c8 9 8 18 0 20-8-2-8-11 0-20z" fill="#ffc23d"/>`,
  spread: `<path d="M22 28h56l5 14v40q0 12-12 12H29q-12 0-12-12V42z" fill="#5b2d1c"/><path d="M24 34q26 9 52 0" fill="none" stroke="#8a4a30" stroke-width="5" stroke-linecap="round"/><rect x="18" y="10" width="64" height="20" rx="5" fill="#fff"/><path d="M28 12v16M39 12v16M50 12v16M61 12v16M72 12v16" stroke="#dbe1ec" stroke-width="3"/><path d="M19 50h62v28H19z" fill="#fff6e6"/><ellipse cx="40" cy="65" rx="9" ry="10" fill="#c98544"/><path d="M31 62q9-10 18 0" fill="#8a5630"/><ellipse cx="59" cy="66" rx="9" ry="10" fill="#b5703a"/><path d="M50 63q9-10 18 0" fill="#7a4a2a"/>`,
  soap: `<path d="M50 10l12 23 26 4-19 18 5 26-24-12-24 12 5-26-19-18 26-4z" fill="#ff8fb8" stroke="#ff8fb8" stroke-width="9" stroke-linejoin="round"/><path d="M36 42l8-14" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><g fill="#fff"><circle cx="22" cy="84" r="12"/><circle cx="40" cy="88" r="13"/><circle cx="60" cy="86" r="14"/><circle cx="79" cy="86" r="11"/><path d="M12 86h76v10q0 2-4 2H16q-4 0-4-2z"/></g><g fill="#d6f3fb"><circle cx="33" cy="86" r="4"/><circle cx="54" cy="89" r="5"/><circle cx="72" cy="85" r="3.500"/></g><g fill="#bdeefa" stroke="#fff" stroke-width="2"><circle cx="88" cy="22" r="8"/><circle cx="13" cy="26" r="6"/><circle cx="94" cy="58" r="5"/></g>`,
  watch: `<path d="M34 4h32l4 22H30zM30 74h40l-4 22H34z" fill="#ff8fab"/><rect x="20" y="20" width="60" height="60" rx="18" fill="#ffc23d"/><rect x="28" y="28" width="44" height="44" rx="12" fill="#14183f"/><rect x="79" y="40" width="6" height="14" rx="3" fill="#d9962a"/><path d="M50 50V37M50 50l9 6" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="3" fill="#ff5f9a"/>`,
  chocolate: `<g transform="rotate(10 50 50)"><path d="M26 6h48v52H26z" fill="#5b2d1c"/><path d="M42 6v52M58 6v52M26 24h48M26 42h48" stroke="#8a4a30" stroke-width="3"/><path d="M22 46l7 6 7-6 7 6 7-6 7 6 7-6 7 6 7-6v48H22z" fill="#e0314b"/><path d="M22 62h56v18H22z" fill="#ffd873"/></g>`,
  bricks: brick(10, 70, 80, "#2b9a7c") + brick(24, 44, 56, "#e0314b") + brick(16, 18, 56, "#ffc23d"),
  noodles: `<path d="M62 6 50 58M78 8 58 58" stroke="#8a4a30" stroke-width="5" stroke-linecap="round"/><path d="M12 52c2-22 18-12 22-20s18-6 22 2 26 0 32 18z" fill="#ff9d3b"/><path d="M20 50c4-14 12-4 16-10s10 2 14 0 14 0 18 10" fill="none" stroke="#e0701c" stroke-width="4"/><ellipse cx="34" cy="43" rx="13" ry="9" fill="#fff"/><circle cx="34" cy="43" r="5.500" fill="#ffb52e"/><circle cx="70" cy="44" r="4" fill="none" stroke="#7ec850" stroke-width="3"/><path d="M4 50h92c0 24-12 38-26 44H30C16 88 4 74 4 50z" fill="#1d1216"/><path d="M8 62h84l-3 9H11z" fill="#e0314b"/>`,
  blindbox: `<path d="M16 30 50 16l34 14v50L50 96 16 80z" fill="#ff9dbf"/><path d="M50 44l34-14v50L50 96z" fill="#e67aa3"/><path d="M16 30 50 16l34 14-34 14z" fill="#ffd3e2"/><circle cx="33" cy="64" r="13" fill="#fff"/><path d="M28.500 61c0-7 9-6 9 0 0 5-5 4-5 8M32.500 73v.4" fill="none" stroke="#b83a68" stroke-width="4" stroke-linecap="round"/><path d="M57 50v36M66 46v36M75 43v36" stroke="#ffd3e2" stroke-width="3" opacity=".6"/>`,
  takeout: `<g transform="rotate(-8 50 50)"><rect x="6" y="24" width="88" height="56" rx="8" fill="#ff7a1f"/><path d="M28 24h13v56H28z" fill="#fff"/><path d="M34 46C14 46 14 26 26 29c5 1 8 10 8 17 0-7 3-16 8-17 12-3 12 17-8 17z" fill="#fff"/><path d="M62 36v12a5 5 0 0 0 10 0V36M67 36v32M82 36c-6 4-6 16 0 18v14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`,
  chicken: `<path d="M24 24C12 12 22 2 34 8c8-8 24-8 30 0 12-6 22 6 12 16z" fill="#e58a2e"/><path d="M34 18c4-6 10-4 12 0M56 16c4-5 10-2 10 2" fill="none" stroke="#b85a16" stroke-width="4" stroke-linecap="round"/><path d="M14 24h72l-8 70H22z" fill="#e0314b"/><path d="M30 24h10l2 70h-9zM60 24h10l-3 70h-9z" fill="#fff"/>`,
  frost: wrapped("#7cc4ee", "#fff"), lights: wrapped("#2b9a7c", "#ffd873"), fireworks: wrapped("#7b5fd0", "#ffd873"), cracker: wrapped("#e0314b", "#fff"), present: wrapped("#ff8fab", "#fff"),
  mystery: wrapped("#e0314b", "#fff"),
  stars: `<rect x="16" y="12" width="68" height="34" rx="16" fill="#e7ecf6"/><rect x="22" y="18" width="56" height="26" rx="11" fill="#c3cbdc"/><g fill="#fff"><path d="M30 30c-2-12 16-14 17-2 0 6-4 9-8 10v20h-8V38c-1-2-1-4-1-8zM70 30c2-12-16-14-17-2 0 6 4 9 8 10v20h8V38c1-2 1-4 1-8z"/></g><circle cx="36" cy="28" r="3.500" fill="#59627a"/><circle cx="64" cy="28" r="3.500" fill="#59627a"/><path d="M14 50h72v22q0 22-22 22H36q-22 0-22-22z" fill="#fff"/><path d="M14 50h72v5H14z" fill="#dbe1ec"/><path d="M50 82c-14-9-10-20-4-18 2 1 4 2 4 4 0-2 2-3 4-4 6-2 10 9-4 18z" fill="#e0314b"/>`,
};
const item = t => items[t] || items.present;

/* A wicker basket with whatever is already in it */
const basket = list => {
  const n = list.length, big = list.includes("stars"), rest = list.filter(t => t !== "stars"), per = Math.max(4, Math.ceil(rest.length / 2));
  let inside = big ? `<svg x="95" y="-8" width="110" height="110" viewBox="0 0 100 100">${item("stars")}</svg>` : "";
  const back = rest.slice(per), front = rest.slice(0, per);
  const row = (a, y, s) => a.map((t, i) => { const x = a.length === 1 ? 150 : 52 + i * 196 / (a.length - 1); return `<svg x="${x - s / 2}" y="${y + (i % 2) * 8}" width="${s}" height="${s}" viewBox="0 0 100 100" overflow="visible"><g transform="rotate(${(i % 3 - 1) * 9} 50 50)">${item(t)}</g></svg>`; }).join("");
  inside += row(back, big ? 50 : 42, 64) + row(front, 84, 68);
  return `<svg viewBox="0 -14 300 264" aria-hidden="true"><path d="M30 150C30 -32 270 -32 270 150" fill="none" stroke="#8f5526" stroke-width="13"/><ellipse cx="150" cy="146" rx="132" ry="17" fill="#5f3617"/>${inside}
  <path d="M20 146h260l-28 96q-2 6-9 6H57q-7 0-9-6z" fill="#c98544"/><path d="M27 170h246M34 194h232M41 218h218" stroke="#a5672f" stroke-width="5"/><path d="M62 150l12 96M106 150l6 96M150 150v96M194 150l-6 96M238 150l-12 96" stroke="#a5672f" stroke-width="5"/><path d="M18 146h264" stroke="#e0a35f" stroke-width="16" stroke-linecap="round"/>
  <path d="M150 166c-42-26-58 22-34 26 14 2 28-12 34-26 6 14 20 28 34 26 24-4 8-52-34-26z" fill="#e0314b"/><path d="M144 172l-20 46 16-6 10-32 10 32 16 6-20-46z" fill="#b01f3c"/><circle cx="150" cy="172" r="10" fill="#ff6b7f"/></svg>`;
};

/* The goat */
const goat = (o = {}) => { const b = o.body || "#fff6e6", d = o.dark || "#e9d3b4", s = o.scarf || "#e0314b", s2 = o.scarf2 || "#b01f3c", leg = (x, n, c) => `<g class="leg l${n}"><path d="M${x} 132h16v48h-16z" fill="${c}"/><path d="M${x - 1} 176h18v12h-18z" fill="#5b3a2a"/></g>`;
return `<svg viewBox="0 0 240 200" aria-hidden="true">${leg(66, 2, d)}${leg(140, 1, d)}
<path d="M48 96q-22-8-18-28 16 2 26 16z" fill="${d}"/><rect x="42" y="78" width="126" height="72" rx="35" fill="${b}"/><path d="M60 140q10 12 20 0 10 12 20 0 10 12 20 0 10 12 20 0" fill="${b}"/>
${leg(54, 1, b)}${leg(126, 2, b)}<g class="load"></g>
<path d="M134 118q-6-50 24-66h22l-6 62z" fill="${b}"/>
<g class="head"><path d="M170 34q-4-28-30-26 14 8 13 32zM186 32q2-28-22-30 12 10 9 34z" fill="#8a6a54"/><path d="M150 46q-26-2-30 14 18 8 34-2z" fill="${d}"/>
<path d="M150 50q2-24 30-22 22 2 30 22l12 18q6 14-10 18h-32q-30-2-30-36z" fill="${b}"/><path d="M212 62q12 4 11 14-2 10-13 10-6-12 2-24z" fill="#ffc2c2"/>
<circle cx="187" cy="52" r="5.500" fill="#2b2140"/><circle cx="189" cy="50" r="1.800" fill="#fff"/><circle cx="179" cy="68" r="7" fill="#ffb3bf"/><path d="M200 76q5 4 11 1" fill="none" stroke="#2b2140" stroke-width="3" stroke-linecap="round"/><path d="M186 85h18l-7 22z" fill="${d}"/></g>
<path d="M132 92q20 18 50 6l2 16q-30 14-56-4z" fill="${s}"/><path class="tail" d="M136 104l-26 34 20 6 20-32z" fill="${s2}"/></svg>`; };

const scooter = `<svg viewBox="0 0 160 120" aria-hidden="true"><rect x="4" y="14" width="52" height="46" rx="6" fill="#e0314b"/><path d="M4 30h52" stroke="#fff" stroke-width="7"/><path d="M14 62h66l14 22h22L104 34h-12" fill="none" stroke="#2b2140" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 66h62l16 24H18q-12-10-4-24z" fill="#fff"/><circle cx="34" cy="98" r="17" fill="#2b2140"/><circle cx="34" cy="98" r="7" fill="#fff"/><circle cx="124" cy="98" r="17" fill="#2b2140"/><circle cx="124" cy="98" r="7" fill="#fff"/><path d="M96 34l14 3" stroke="#2b2140" stroke-width="9" stroke-linecap="round"/></svg>`;
/* Squirrels, all on a 120 by 120 square */
const squirrels = {
  gray: { many: "eastern gray squirrels", fur: "#8f929c", belly: "#f4f2ee", tail: "#a9adb8", size: 1 },
  red: { many: "Eurasian red squirrels", fur: "#c4502a", belly: "#fff1e0", tail: "#d8693c", tufts: true, size: .95 },
  fox: { many: "fox squirrels", fur: "#9a6b42", belly: "#f0964a", tail: "#c9793c", size: 1.1 },
  california: { many: "California ground squirrels", fur: "#a58a68", belly: "#efe0c4", tail: "#ff6a3c", slim: true, spots: "#e8dcc4", size: .95 },
  arctic: { many: "Arctic ground squirrels", fur: "#a8794c", belly: "#efc48c", tail: "#8a6240", slim: true, spots: "#fff", size: .95 },
  flying: { many: "flying squirrels", fly: true, size: 1.15 },
  pygmy: { many: "African pygmy squirrels", fur: "#8f8a56", belly: "#ece6c0", tail: "#a5a06a", slim: true, size: .42 },
  giant: { many: "Indian giant squirrels", fur: "#7a2340", belly: "#f6dcae", tail: "#2d1a2c", tip: "#f0a04a", ear: "#e8843a", size: 1.8 },
  chipmunk: { many: "eastern chipmunks", fur: "#b5703a", belly: "#fff1de", tail: "#8a5630", slim: true, stripes: true, cheeks: true, size: .7 },
  americanred: { many: "American red squirrels", fur: "#a84e2e", belly: "#ffffff", tail: "#bd6238", line: "#3a1f1a", size: .9 },
};
const squirrel = id => {
  const q = squirrels[id] || squirrels.gray;
  if (q.fly) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60 78c-10 10-12 26-6 40h12c6-14 4-30-6-40z" fill="#ff9fd0"/><path d="M14 30Q60 44 106 30 94 58 102 92 60 78 18 92 26 58 14 30z" fill="#ff7fc0"/><path d="M14 30Q60 44 106 30 98 48 98 60 60 70 22 60 22 48 14 30z" fill="#ffa6d6"/><g fill="#ffd9ee"><circle cx="13" cy="29" r="6"/><circle cx="107" cy="29" r="6"/><circle cx="18" cy="93" r="6"/><circle cx="102" cy="93" r="6"/></g><ellipse cx="60" cy="60" rx="17" ry="28" fill="#ff5fb0"/><path d="M44 18q0-12 8-8zM76 18q0-12-8-8z" fill="#ff5fb0"/><circle cx="60" cy="28" r="19" fill="#ff7fc0"/><circle cx="51" cy="26" r="6.500" fill="#2b1030"/><circle cx="69" cy="26" r="6.500" fill="#2b1030"/><circle cx="53" cy="24" r="2" fill="#fff"/><circle cx="71" cy="24" r="2" fill="#fff"/><ellipse cx="60" cy="37" rx="3.500" ry="2.500" fill="#2b1030"/></svg>`;
  const ear = q.ear || q.fur;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">` +
    (q.slim ? `<path d="M52 106C24 108 12 86 22 56" fill="none" stroke="${q.tail}" stroke-width="17" stroke-linecap="round"/>` : `<path d="M50 112C6 112-4 60 12 30 22 8 54 8 54 30c0 14-13 16-11 30 2 16 18 24 18 46z" fill="${q.tail}"/>`) +
    (q.tip ? `<path d="M12 30C22 8 54 8 54 30c0 9-5 13-8 18C36 34 22 30 12 30z" fill="${q.tip}"/>` : "") +
    (q.tufts ? `<path d="M60 26 56 2l14 18zM80 22 84 0l8 22z" fill="${q.tail}"/>` : "") +
    `<ellipse cx="66" cy="27" rx="7" ry="10" fill="${ear}"/><ellipse cx="84" cy="26" rx="7" ry="10" fill="${ear}"/>
    <ellipse cx="66" cy="84" rx="26" ry="29" fill="${q.fur}"/><ellipse cx="76" cy="88" rx="15" ry="22" fill="${q.belly}"/>` +
    (q.line ? `<path d="M62 66q-5 18 2 38" fill="none" stroke="${q.line}" stroke-width="4" stroke-linecap="round"/>` : "") +
    (q.stripes ? `<path d="M54 62q-9 20-2 42" fill="none" stroke="#3a1f1a" stroke-width="10" stroke-linecap="round"/><path d="M54 64q-8 18-2 38" fill="none" stroke="#fff1de" stroke-width="4" stroke-linecap="round"/>` : "") +
    (q.spots ? `<g fill="${q.spots}"><circle cx="50" cy="72" r="2.500"/><circle cx="56" cy="82" r="2.500"/><circle cx="48" cy="90" r="2.500"/><circle cx="57" cy="96" r="2.500"/></g>` : "") +
    `<circle cx="78" cy="47" r="21" fill="${q.fur}"/><ellipse cx="93" cy="54" rx="${q.cheeks ? 15 : 10}" ry="${q.cheeks ? 13 : 8}" fill="${q.belly}"/>` +
    (q.stripes ? `<path d="M66 38q14-8 30 2" fill="none" stroke="#fff1de" stroke-width="4" stroke-linecap="round"/>` : "") +
    `<circle cx="85" cy="45" r="5" fill="#241420"/><circle cx="87" cy="43" r="1.800" fill="#fff"/><ellipse cx="102" cy="49" rx="3.500" ry="2.800" fill="#241420"/>
    <path d="M70 76q12 10 24 4" fill="none" stroke="${q.fur}" stroke-width="9" stroke-linecap="round"/><path d="M90 74h18q0 16-9 20-9-4-9-20z" fill="#c98544"/><path d="M87 75q12-12 24 0z" fill="#7a4a2a"/><path d="M99 68v-5" stroke="#7a4a2a" stroke-width="3" stroke-linecap="round"/><ellipse cx="74" cy="112" rx="18" ry="6" fill="${q.fur}"/></svg>`;
};
return { squirrel, squirrels, house, tree, item, basket, goat, scooter, svg: t => `<svg viewBox="0 0 100 100" aria-hidden="true">${item(t)}</svg>` };
})();
