"use strict";
const $ = (s, r = document) => r.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Add ?preview to the address to open every door without saving anything.
const preview = new URLSearchParams(location.search).has("preview");
// Add &music=own to hear the version with no music player.
const ownMusic = (new URLSearchParams(location.search).get("music") || MUSIC) === "own";
// Safari, and every browser on an iPhone or iPad, usually won't start a song she hasn't tapped. There, pressing play
// is what opens the present. Add &tap to the preview to see that version in any browser.
const apple = /^Apple/.test(navigator.vendor || ""), forceTap = new URLSearchParams(location.search).has("tap");
const KEY = "rachel-street-opened";
let opened = new Set();
if (!preview) try { opened = new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch {}
const save = () => { if (!preview) try { localStorage.setItem(KEY, JSON.stringify([...opened])); } catch {} };

const toDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const gifts = [...GIFTS].sort((a, b) => toDate(a.date) - toDate(b.date));
const last = gifts[gifts.length - 1];
const midnight = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const daysUntil = g => Math.round((toDate(g.date) - midnight()) / 864e5);
// The moment a door unlocks: its own time, or the usual one.
const opensAt = g => { const d = toDate(g.date), [h, m] = (g.time || DOOR_TIME).split(":").map(Number); d.setHours(h, m || 0); return d; };
const unlocked = g => preview || Date.now() >= opensAt(g);
const clock = g => { const t = opensAt(g); return t.getHours() || t.getMinutes() ? ` at ${t.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(":00", "")}` : ""; };
const whenOpens = g => { const d = daysUntil(g); return (d <= 0 ? (opensAt(g).getHours() >= 17 ? "tonight" : "today") : d === 1 ? "tomorrow" : `on ${nice(g)}`) + clock(g); };
const nice = (g, o = { weekday: "long", month: "long", day: "numeric" }) => toDate(g.date).toLocaleDateString("en-US", o);
const short = { month: "long", day: "numeric" };
const words = ["Zero","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen"];
// True when the first door opens on its own, days before the rest.
const early = gifts.length > 2 && toDate(gifts[1].date) - toDate(gifts[0].date) > 2 * 864e5;
const count = n => words[n] || String(n);
const inBasket = () => gifts.filter(g => opened.has(g.date));
const again = (el, cls) => { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); };

document.querySelectorAll(".sound").forEach(b => b.onclick = () => {
  const on = Sound.toggle();
  document.querySelectorAll(".sound").forEach(x => { x.textContent = on ? "Sound on" : "Sound off"; x.setAttribute("aria-pressed", on); });
  jukebox.mute(!on); basketBar.mute(!on); streetBar.mute(!on);
});

const plainWord = s => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
document.title = SITE_NAME;

/* ---------- the front door of the whole site ---------- */
const front = $("#front"), IN = "goat-christmas-in";
let inside = !SITE_PASSCODE || !document.documentElement.classList.contains("locked");
const letIn = () => { inside = true; document.documentElement.classList.remove("locked"); if (front.open) front.close(); };
if (inside) letIn(); else {
  $("#front-title").textContent = SITE_NAME; $("#front-goat").innerHTML = Art.goat();
  front.showModal(); $("#front-word").focus();
  // Escape closes a dialog by default. Not this one.
  front.addEventListener("cancel", e => e.preventDefault());
  front.addEventListener("close", () => { if (!inside) front.showModal(); });
  let tries = 0;
  $("#front-form").onsubmit = e => {
    e.preventDefault();
    if (plainWord($("#front-word").value) === plainWord(SITE_PASSCODE)) { try { localStorage.setItem(IN, "1"); } catch {} Sound.ready(); Sound.unlock(); letIn(); return; }
    Sound.baa(); again($("#front-form"), "shake"); again($("#front-goat svg"), "hop"); $("#front-word").select();
    $("#front-note").textContent = ["Baaad passcode. Try again.", "That's not it either.", "Are you sure you're a goat?"][tries++ % 3];
  };
}

/* ---------- the street ---------- */
const town = $("#town");
let columns = 0;
function build() {
  const w = innerWidth, n = gifts.length;
  const c = w < 560 ? 2 : w < 900 ? Math.min(4, Math.ceil(n / 3)) : n <= 14 ? Math.ceil(n / 2) : 7;
  if (c === columns) return;
  columns = c; town.replaceChildren();
  const rows = Math.ceil(n / c);
  for (let r = 0; r < rows; r++) {
    const row = document.createElement("div");
    row.className = "row"; row.style.zIndex = r;
    // Only the front yard is white, so snowy roofs always show against the hill behind.
    const colour = r === rows - 1 ? "#fbfdff" : (rows - r) % 2 ? "#c3d2f3" : "#d3dff9";
    row.innerHTML = `<svg class="hill" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="${r % 2 ? "M0 6Q25 -4 50 5T100 4V20H0z" : "M0 4Q30 10 55 3T100 7V20H0z"}" fill="${colour}"/></svg><div class="fill" style="--g:${colour}"></div>` +
      (w > 1150 ? `<div class="tree" style="left:1.5%;bottom:2px">${Art.tree}</div><div class="tree" style="right:1.5%;bottom:8px">${Art.tree}</div>` : "");
    gifts.slice(r * c, r * c + c).forEach((g, k) => row.append(house(g, r * c + k)));
    town.append(row);
  }
  refresh();
}
function house(g, i) {
  const h = Art.house(i, g === last), b = document.createElement("button");
  b.type = "button"; b.className = "house" + (g === last ? " finale" : ""); b.dataset.date = g.date;
  b.innerHTML = `${h.svg}<span class="doorway"><span class="inside"></span><span class="door" style="--d:${h.look.door}">${toDate(g.date).getDate()}</span></span>`;
  b.onclick = () => visit(g, b);
  return b;
}
function refresh() {
  gifts.forEach(g => {
    const b = $(`[data-date="${g.date}"]`), ready = unlocked(g), isOpen = opened.has(g.date);
    b.classList.toggle("open", isOpen);
    // A wrapped mystery until she has seen the reveal, so an opening door never gives it away.
    const peek = isOpen ? g.theme : "mystery", spot = $(".inside", b);
    if (spot.dataset.shows !== peek) { spot.dataset.shows = peek; spot.innerHTML = Art.svg(peek); }
    b.classList.toggle("today", ready && !isOpen && !preview);
    $(".door", b).classList.toggle("ready-tilt", ready && !isOpen);
    b.setAttribute("aria-label", `${nice(g)}. ${isOpen ? g.gift + ". Look again" : ready ? "Ready to open" : "Locked. Knock for a hint"}`);
  });
  const waiting = gifts.filter(g => unlocked(g) && !opened.has(g.date)).length, next = gifts.find(g => !unlocked(g));
  let s;
  if (preview) s = "Preview: every door opens and nothing is saved";
  else if (waiting) s = waiting === 1 ? "A door is ready for you" : `${count(waiting)} doors are ready for you`;
  else if (next) { const d = daysUntil(next), t = next === gifts[0] ? "first" : "next"; s = d <= 1 ? `The ${t} door opens ${whenOpens(next)}` : `The ${t} door opens in ${d} days`; }
  else s = "Every light on the street is on";
  if ($("#status").textContent !== s) $("#status").textContent = s;
  const got = inBasket();
  $("#mini").innerHTML = Art.basket(got.map(g => g.theme));
  $("#tally").textContent = got.length ? `Your basket: ${got.length} of ${gifts.length}` : "Your basket is empty for now";
}
$("#heading").textContent = `${NAME} Street`;
$("#intro").textContent = early ? `${count(gifts.length)} little houses. One opens on ${nice(gifts[0], short)}, then one each day from ${nice(gifts[1], short)} to ${nice(last, short)}.` : `${count(gifts.length)} little houses, one for each day from ${nice(gifts[0], short)} to ${nice(last, short)}.`;

let toastTimer;
function toast(t) {
  const el = $("#toast"); el.textContent = t; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 4200);
}

let busy = false;
function visit(g, b) {
  if (busy) return;
  Sound.ready(); Sound.knock();
  if (!unlocked(g)) {
    again(b, "knock"); setTimeout(bePatient, 850); // let the knock be heard first
    const when = `Opens ${whenOpens(g)}.`;
    toast(g.hint ? `A voice inside says: “${g.hint}” ${when}` : `Nobody's home yet. ${when}`);
    return;
  }
  streetBar.stop();
  if (opened.has(g.date)) return enter(g, b, true);
  if (g.passcode) return askPasscode(g, b);
  openDoor(g, b);
}
function openDoor(g, b) {
  busy = true; b.classList.remove("today"); b.classList.add("open");
  setTimeout(Sound.creak, 250);
  setTimeout(() => { busy = false; enter(g, b, false); }, calm ? 50 : 900);
}

/* ---------- the songs, in Spotify's or YouTube's own player ---------- */
const spotifyOf = s => (String(s || "").match(/spotify(?:\.com\/(?:intl-\w+\/)?track\/|:track:)(\w{22})/) || [])[1];
let spotifyApi;
const spotify = () => spotifyApi ||= new Promise((ok, no) => {
  window.onSpotifyIframeApiReady = ok;
  document.head.append(Object.assign(document.createElement("script"), { src: "https://open.spotify.com/embed/iframe-api/v1", onerror: () => { spotifyApi = null; no(); } }));
});
// Jump to the best line. Only whole songs have one: a logged-out preview is about 30 seconds, so it plays as it comes.
const jumpTo = (c, d, start) => { if (start && d.duration > 45000 && d.position < start * 1000 - 1500) { c.seek(start); return true; } return false; };
// Every Spotify bar sits in a little suitcase record player, beside the record, with nothing covering either.
document.querySelectorAll("#jukebox, #basket-player, #street-player").forEach(b => {
  b.classList.add("deck");
  b.insertAdjacentHTML("afterbegin", `<span class="platter" aria-hidden="true"><svg viewBox="0 0 96 80"><circle cx="40" cy="40" r="39" fill="#f3d9c4"/><g class="vinyl"><circle cx="40" cy="40" r="36" fill="#2a2140"/><g fill="none" stroke="#4b3f6b" stroke-width="1.2"><circle cx="40" cy="40" r="31"/><circle cx="40" cy="40" r="26"/><circle cx="40" cy="40" r="21"/></g><path d="M40 6a34 34 0 0 1 24 10L54 27a19 19 0 0 0-14-6zM40 74a34 34 0 0 1-24-10l10-11a19 19 0 0 0 14 6z" fill="#fff" opacity=".16"/><circle cx="40" cy="40" r="15" fill="#ff8fab"/><path d="M40 49c-10-7-8-14-3.500-12.500 2 .6 3 2 3.500 3.200.5-1.200 1.500-2.600 3.500-3.200C48 35 50 42 40 49z" fill="#fff"/></g><circle cx="40" cy="40" r="1.800" fill="#2a2140"/><g class="arm"><path d="M86 14 84 44 64 57" fill="none" stroke="#d9a441" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M67 50 56 58l4 6 12-7z" fill="#fff" stroke="#d9a441" stroke-width="1.500"/></g><circle cx="86" cy="13" r="7" fill="#d9a441"/><circle cx="86" cy="13" r="3" fill="#fff6e6"/><circle cx="87" cy="70" r="5" fill="#ff8fab"/></svg><b>\u266A</b><b>\u266B</b></span>`);
});
const spin = (el, d) => el.classList.toggle("spinning", !d.isPaused);

// Loops a song or preview. Spotify says the same "I'm at the end" more than once, so only answer the first.
let lastLoop = 0;
const loopAtEnd = (c, d) => {
  if (!d.duration || d.position < d.duration - 150) return false;
  if (Date.now() - lastLoop > 1500) { lastLoop = Date.now(); c.restart(); }
  return true;
};

const jukebox = (() => {
  let player, loaded = false, wanted = null, start = 0, set = false, playing = false, backup = 0, fallback = null, watch = 0, sawAd = false;
  const idOf = s => (String(s || "").match(/(?:v=|youtu\.be\/|embed\/|shorts\/|^)([\w-]{11})(?![\w-])/) || [])[1];
  // YouTube reports "not started" while an ad runs, but its clock moves.
  const rolling = () => { try { return player.getPlayerState() === 3 || player.getCurrentTime() > .1; } catch { return false; } };
  const adOn = () => { try { return player.getPlayerState() === -1 && player.getCurrentTime() > .1; } catch { return false; } };
  const useBackup = () => { if (fallback && !playing && !rolling()) Sound.play(fallback, .05); };
  const onState = e => {
    if (!wanted) return;
    if (e.data === 1) {
      // The song itself has started, so any ad is over. Line it up on its best part.
      if (!set) { set = true; player.seekTo(start, true); }
      if (fallback) { playing = true; clearTimeout(backup); Sound.stop(); } else player.pauseVideo();
    }
    if (e.data === 0 && fallback) { player.seekTo(start, true); player.playVideo(); }
  };
  // During the game the player stays out of sight unless an ad is running. Ads are always shown, never hidden.
  const warm = () => { clearInterval(watch); watch = setInterval(() => {
    if (adOn()) sawAd = true;
    // Two ads can run back to back, so keep the player up until the song itself starts.
    room.classList.toggle("ad", !!wanted && sawAd && !set && !fallback);
  }, 200); };
  const load = () => { if (wanted && player && player.ok) { player.loadVideoById(wanted); if (!Sound.isOn()) player.mute(); warm(); } };
  function fetchPlayer() {
    if (loaded) return; loaded = true;
    window.onYouTubeIframeAPIReady = () => {
      player = new YT.Player("yt", { width: 320, height: 200, host: "https://www.youtube-nocookie.com", playerVars: { playsinline: 1, rel: 0, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3 },
        events: { onReady: () => { player.ok = true; load(); }, onStateChange: onState, onError: () => { playing = false; wanted = null; room.classList.remove("has-video", "tuned", "ad"); useBackup(); } } });
    };
    document.head.append(Object.assign(document.createElement("script"), { src: "https://www.youtube.com/iframe_api", onerror: () => { loaded = false; } }));
  }
  /* Spotify: same idea with its own player. Without a Spotify login it plays a short preview. */
  let sp, spReady = false, spAsked = false, spWanted = null, spStart = 0, jumped = false, pressed = null, asking = false, silent = false;
  function spFetch() {
    if (spAsked) return; spAsked = true;
    spotify().then(api => api.createController($("#sp-frame"), { uri: spWanted, width: "100%", height: 80 }, c => {
      sp = c;
      c.addListener("ready", () => { spReady = true; if (fallback && spWanted && Sound.isOn() && !asking && !silent) c.play(); });
      c.addListener("playback_update", e => {
        spin($("#jukebox"), e.data); if (!spWanted) return; const d = e.data;
        // Go round again when a song or preview runs out. A pause in the middle is hers, so leave that alone.
        if (playing && fallback && Sound.isOn() && loopAtEnd(c, d)) { jumped = false; return; }
        if (!d.isPaused && !jumped && d.duration) jumped = jumpTo(c, d, spStart) || d.position > 0;
        if (!d.isPaused && d.position > 0) { playing = true; clearTimeout(backup); if (fallback) Sound.stop(); else c.pause(); if (pressed) pressed(); }
      });
    })).catch(() => { spAsked = false; });
  }
  const kind = k => { room.classList.toggle("by-spotify", k === "sp"); room.classList.toggle("by-youtube", k === "yt" && !!wanted); };
  return {
    // Get the song ready while she plays the game, so it can start right on the reveal.
    cue(g) {
      const track = ownMusic ? null : spotifyOf(g.song), id = track || ownMusic ? null : idOf(g.song);
      playing = set = jumped = sawAd = false; fallback = pressed = null; asking = silent = false; start = spStart = g.songStart || 0;
      wanted = id || null; spWanted = track ? `spotify:track:${track}` : null; kind(track ? "sp" : "yt");
      if (track) { if (sp) { spReady = false; sp.loadUri(spWanted); } else spFetch(); }
      if (id) { fetchPlayer(); load(); }
    },
    // Calls back once any ads are over. Gives up after 75 seconds so a stuck ad can't block the present.
    afterAds(go, waiting) {
      const until = Date.now() + 75000, busy = () => wanted && sawAd && !set && Date.now() < until;
      if (!busy()) return go();
      waiting();
      const check = () => busy() ? later(check, 200) : go();
      check();
    },
    // Start the song, then open the present the moment it's playing. If the browser refuses, ask for a tap.
    start(g, go, blocked) {
      if (!spWanted || !Sound.isOn()) return go();
      fallback = g.theme;
      pressed = () => { pressed = null; asking = false; room.classList.add("has-video", "tuned"); room.classList.remove("ask"); go(); };
      const ask = () => {
        if (!pressed) return;
        if (!spReady) { pressed = null; return go(); } // Spotify is slow today: open the present, and the song joins in
        asking = true; room.classList.add("has-video", "ask"); blocked();
      };
      if (forceTap) return spReady ? ask() : later(ask, 1500);
      if (spReady) sp.play();
      later(ask, apple ? 1500 : 3000);
    },
    // She chose to open it without the song. The player is still there if she changes her mind.
    skip() { silent = true; if (pressed) pressed(); },
    // Make room for the player before the present lands, so nothing moves when it appears.
    reserve() { if (wanted || spWanted) room.classList.add("has-video"); },
    play(g, delay) {
      fallback = g.theme;
      if (!wanted && !spWanted) return void Sound.play(g.theme, delay);
      room.classList.remove("ad"); room.classList.add("has-video", "tuned");
      if (spWanted) { const go = () => { if (fallback && !playing && !silent && spReady && Sound.isOn()) sp.play(); }; go(); later(go, 1500); later(go, 3500); } else if (player && player.ok && (set || !sawAd)) player.playVideo();
      clearTimeout(backup); if (!playing && !spWanted) backup = setTimeout(useBackup, 4000);
    },
    stop() { clearTimeout(backup); clearInterval(watch); if (spWanted && sp) sp.pause(); fallback = pressed = null; wanted = null; spWanted = null; playing = false; if (player && player.ok) player.stopVideo(); },
    mute(m) { if (spWanted && sp && fallback) m ? sp.pause() : sp.play(); if (player && player.ok) m ? player.mute() : player.unMute(); },
  };
})();

/* ---------- the passcode ---------- */
const gate = $("#gate"), word = $("#gate-word");
let knocking = null, misses = 0;
function askPasscode(g, b) {
  knocking = [g, b]; misses = 0; word.value = "";
  $("#gate-number").textContent = toDate(g.date).getDate();
  gate.style.setProperty("--d", $(".door", b).style.getPropertyValue("--d"));
  $("#gate-note").textContent = preview ? `Preview: it's \u201C${g.passcode}\u201D` : `${FROM} has today's secret word.`;
  gate.showModal(); word.focus();
}
$("#gate-form").onsubmit = e => {
  e.preventDefault(); const [g, b] = knocking;
  if (plainWord(word.value) === plainWord(g.passcode)) { gate.close(); Sound.unlock(); openDoor(g, b); return; }
  Sound.baa(); again($("#gate-form"), "shake"); word.select();
  $("#gate-note").textContent = ["Baaad guess. Try again.", "Still no. Nice try, goat.", `Go ask ${FROM}.`][misses++ % 3];
};
$("#gate-cancel").onclick = () => gate.close();

/* ---------- inside a house: the page becomes the present ---------- */
const room = $("#room"), play = $("#play"), giftEl = $("#gift"), dock = $("#dock");
// Timers belong to one visit, so leaving early cancels whatever was coming next.
let timers = [];
const later = (f, ms) => timers.push(setTimeout(f, ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

function enter(g, from, seen) {
  clearTimers();
  const t = themes[g.theme] || themes.present;
  room.className = `t-${themes[g.theme] ? g.theme : "present"}`;
  room.removeAttribute("style");
  const r = from && from.getBoundingClientRect();
  room.style.setProperty("--x", r ? `${r.left + r.width / 2}px` : "50%"); room.style.setProperty("--y", r ? `${r.top + r.height * .75}px` : "50%");
  giftEl.hidden = true; dock.hidden = true; play.hidden = false; play.replaceChildren(); sparks.length = 0;
  room.showModal(); sizeSparks(); Sound.whoosh(); jukebox.cue(g);
  (g.photos || []).forEach(p => { new Image().src = p; });
  if (seen) return reveal(g, true);
  play.innerHTML = `<h2 id="room-title">${t.say}</h2><div class="stage"></div>`;
  let done = false;
  const finish = (wait = 800) => { if (done) return; done = true;
    later(() => jukebox.afterAds(() => buildUp(g), () => {
      play.innerHTML = `<div class="hold"><div class="hold-goat">${Art.goat()}</div><h2 id="room-title">Hold your horses, goat</h2><p>Your present is right after this ad. Tap Skip as soon as you can.</p></div>`;
    }), calm ? 0 : wait);
  };
  t.make($(".stage", play), finish, s => { $("#room-title").textContent = s; });
  const first = $(".stage button", play); if (first) first.focus({ focusVisible: false });
}

// Card one: bold lines, one per beat, then a drumroll.
function buildUp(g) {
  const lines = g.countdown && g.countdown.length ? g.countdown : ["Ready?"];
  const beat = 60000 / Sound.track(g.theme).bpm; let step = beat * 2; while (step < 900) step += beat;
  room.classList.add("hushed");
  play.innerHTML = `<p class="flash" id="room-title"></p>`;
  const paints = (Reveals[g.theme] || Reveals.present).cards, el = $(".flash", play), paint = i => { const [bg, fg] = paints[i % paints.length]; room.style.setProperty("--card", bg); room.style.setProperty("--on", fg); };
  lines.forEach((l, i) => later(() => { paint(i); el.textContent = l; el.dataset.turn = i % 3; again(el, "slam"); Sound.beat(i, ownMusic); }, i * step));
  const roll = lines.length * step;
  later(() => { paint(lines.length); el.textContent = g.big ? "Here it comes" : "It\u2019s\u2026"; again(el, "slam"); Sound.drum(1.15); later(() => el.classList.add("shiver"), 350); }, roll);
  later(() => jukebox.start(g, () => { clearTimers(); reveal(g, false); }, pressPlay), roll + 1200);
}

// Where the browser wants a tap before it plays a song, the player is the tag on a wrapped present, so pressing
// play is what opens it. The player itself sits on top of the box with nothing covering it.
function pressPlay() {
  room.style.setProperty("--card", "#4b3aa6"); room.style.setProperty("--on", "#fff");
  play.innerHTML = `<div class="cue"><p class="cue-title" id="room-title">Press play to open it</p><div class="cue-box"><svg viewBox="0 0 380 330" aria-hidden="true"><path d="M22 128h336v172q0 22-22 22H44q-22 0-22-22z" fill="#e0314b"/><path d="M22 128h336v14H22z" fill="#0002"/><path d="M166 128h48v194h-48z" fill="#ffd873"/><g class="cue-lid"><rect x="6" y="76" width="368" height="54" rx="12" fill="#f04a62"/><path d="M166 76h48v54h-48z" fill="#ffe29a"/><path d="M190 78C120 84 84 40 112 16c30-20 72 20 78 62 6-42 48-82 78-62 28 24-8 68-78 62z" fill="#ffd873"/><path d="M176 66C140 66 116 44 126 32c14-10 40 10 50 34zM204 66c36 0 60-22 50-34-14-10-40 10-50 34z" fill="#e8b53f"/><circle cx="190" cy="72" r="17" fill="#ffe29a"/></g></svg><span class="cue-slot"></span></div></div><button type="button" class="plain cue-skip">Open it without the song</button>`;
  const box = $("#jukebox"), slot = $(".cue-slot", play);
  const place = () => {
    if (!slot.isConnected) return removeEventListener("resize", place);
    const a = slot.getBoundingClientRect(), b = box.getBoundingClientRect(), now = parseFloat(box.style.getPropertyValue("--lift")) || 0;
    box.style.setProperty("--lift", `${a.top + a.height / 2 - (b.top + b.height / 2 - now)}px`);
  };
  // Measure with the box at rest, then let it bounce in.
  const wrap = slot.parentNode; wrap.style.animation = "none"; box.style.removeProperty("--lift"); place(); wrap.style.animation = ""; addEventListener("resize", place);
  $(".cue-skip", play).onclick = jukebox.skip;
}

// Photos that fall with the confetti, as polaroids, in a new order each visit. They keep to the sides on a wide
// screen. On a narrow one they fade out before they reach the words.
function photoShower(g, seen) {
  const box = document.createElement("div"), list = g.photos.map(p => [p, Math.random()]).sort((a, b) => a[1] - b[1]);
  box.className = "photos"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = list.map(([p], i) => `<figure class="${i % 2 ? "right" : "left"}" style="--lean:${(Math.random() * 7 + 3) * (Math.random() < .5 ? -1 : 1)}deg;--nudge:${Math.random()}"><img src="${p}" alt=""></figure>`).join("");
  giftEl.insertBefore(box, $(".prize", giftEl)); room.classList.add("snapped");
  const fit = first => {
    const words = [...giftEl.querySelectorAll("#room-title,.note")], wide = innerWidth >= 1000;
    const side = wide ? Math.min(...words.map(w => { const r = document.createRange(); r.selectNodeContents(w); return r.getBoundingClientRect().left; })) - 28 : innerWidth * .36;
    const tall = wide ? Math.min(innerHeight * .34, side * .64, 300) : Math.min(innerHeight * .17, innerWidth * .3, 170);
    const depth = wide ? innerHeight : words[0].offsetTop - 4, gap = tall * 1.42, lane = Math.ceil(list.length / 2);
    const travel = Math.max(lane * gap, depth + gap), speed = wide ? 120 : 66, time = travel / speed;
    box.classList.toggle("narrow", !wide); box.style.height = `${depth}px`;
    box.style.setProperty("--tall", `${tall}px`); box.style.setProperty("--side", `${side}px`);
    box.style.setProperty("--from", `${depth + gap * .1 - travel}px`); box.style.setProperty("--to", `${depth + gap * .1}px`); box.style.setProperty("--t", `${time}s`);
    if (!first) return;
    const pics = [...box.children];
    if (calm) { pics.forEach((f, i) => { const y = Math.floor(i / 2) * gap + tall * .25; f.hidden = y + tall > depth; f.style.transform = `translateY(${y}px)`; }); return; }
    // A few are already falling when the curtain opens. Opening the door again starts with the sky already full.
    const start = seen ? -time : 1.2 - (travel - depth - gap * 1.1) / speed - time * .4;
    if (first) pics.forEach((f, i) => f.style.setProperty("--w", `${start + i * time / (lane * 2)}s`));
  };
  // Measure the words at their real size, before the title slams in.
  const fresh = room.classList.contains("fresh"); room.classList.remove("fresh"); fit(true); room.classList.toggle("fresh", fresh);
  addEventListener("resize", function again() { box.isConnected ? fit() : removeEventListener("resize", again); });
}

// Card two: the present, with its own track.
function reveal(g, seen) {
  // Only counts once she has actually seen the present.
  if (!seen) { opened.add(g.date); save(); refresh(); }
  const track = Sound.track(g.theme); room.style.setProperty("--beat", `${60 / track.bpm}s`);
  play.replaceChildren(); play.hidden = true; room.classList.remove("hushed");
  jukebox.reserve(); room.classList.add("shown"); room.classList.toggle("grand", !!g.big); room.classList.toggle("fresh", !seen);
  giftEl.className = ""; giftEl.replaceChildren(); giftEl.hidden = false;
  const add = (tag, props) => giftEl.appendChild(Object.assign(document.createElement(tag), props));
  const show = Reveals[g.theme] || Reveals.present;
  if (g.big) add("div", { className: "rays" });
  if (show.stay) add("div", { className: "stay", innerHTML: show.stay() });
  const edge = innerWidth < 700 ? 9 : 24; // keep what falls at the sides, off the words
  if (show.bits.length) add("div", { className: "flurry bits", innerHTML: Array.from({ length: Math.round(Math.min(26, innerWidth / 45 + 6)) }, (_, i) => `<i style="left:${i % 2 ? 100 - edge * Math.random() - 3 : edge * Math.random() - 1}%;--s:${24 + Math.random() * 26}px;--t:${4 + Math.random() * 4}s;--w:${(seen ? -1 : .6) * Math.random() * 6}s;--r:${Math.random() * 500 - 250}deg">${show.bits[i % show.bits.length]}</i>`).join("") });
  if (!seen && !calm) { const act = add("div", { className: "act", innerHTML: show.act() }); later(() => act.remove(), 2600); }
  if (g.date.endsWith("-12-25")) {
    room.classList.add("xmas");
    const c = ["#ffd873", "#ff6b7f", "#7df0c0", "#8fe3ff", "#ffa8e0"], n = Math.max(9, Math.round(innerWidth / 70));
    add("div", { className: "garland", innerHTML: Array.from({ length: n }, (_, i) => `<i style="left:${(i + .5) * 100 / n}%;--c:${c[i % 5]};--d:${(i % 3) * .25}s"></i>`).join("") });
    add("div", { className: "flurry", innerHTML: Array.from({ length: 46 }, () => `<i style="left:${Math.random() * 100}%;--s:${6 + Math.random() * 12}px;--t:${3.5 + Math.random() * 4}s;--w:${-Math.random() * 7}s"></i>`).join("") });
  }
  add("div", { className: "prize", innerHTML: Art.svg(g.theme) });
  const h = add("h2", { id: "room-title", textContent: g.gift, tabIndex: -1 });
  if (g.photo) add("img", { src: g.photo, alt: "" });
  add("p", { className: "note", textContent: g.note });
  if (g.link) add("a", { className: "plain", href: g.link, target: "_blank", rel: "noopener", textContent: g.linkText || "Open your gift" });
  const b = add("button", { type: "button", className: "pill", textContent: "Next" });
  b.onclick = () => showSquirrels(g, seen);
  if (g.photos) photoShower(g, seen);
  room.scrollTop = 0; h.focus({ preventScroll: true });
  if (seen) { Sound.ready(); jukebox.play(g, .15); return; }
  sizeSparks(); show.sound(); later(() => burst(.5, .35, 110), show.later || 500);
  if (!g.big) { later(() => { Sound.crash(); jukebox.play(g, .02); }, show.later || 350); later(() => burst(.2, .4, 40), 1000); later(() => burst(.8, .4, 40), 1250); return; }
  // Christmas Day and January 2 keep going.
  const final = g === last;
  if (ownMusic) { Sound.fanfare(); later(() => jukebox.play(g, .05), 1900); } else { Sound.crash(); jukebox.play(g, .05); }
  for (let i = 0; i < (final ? 24 : 14); i++) later(() => burst(.08 + Math.random() * .84, .1 + Math.random() * .45, final ? 60 : 45, final || i % 2 === 0), 400 + i * 480);
}

// Card three: a shower of one kind of squirrel, with a fact about it.
const rain = $("#rain");
function showSquirrels(g, seen) {
  clearTimers();
  const id = Art.squirrels[g.squirrel] ? g.squirrel : "gray", kind = Art.squirrels[id], src = `data:image/svg+xml,${encodeURIComponent(Art.squirrel(id))}`;
  const px = Math.min(118, Math.max(72, innerWidth / 11)) * kind.size, many = Math.min(90, Math.round(innerWidth * innerHeight / (px * px * 2.6)) + 12);
  rain.innerHTML = Array.from({ length: many }, (_, i) => {
    const s = px * (.75 + Math.random() * .5), t = 2.6 + Math.random() * 2.6;
    return `<img alt="" src="${src}" style="width:${s}px;left:${(i + Math.random()) / many * 108 - 6}vw;--t:${t}s;--wait:${Math.random() * -t + (i % 3) * .5}s;--turn:${(Math.random() < .5 ? -1 : 1) * (kind.fly ? 25 : 200 + Math.random() * 400)}deg;--slide:${kind.fly ? 30 : Math.random() * 12 - 6}vw">`;
  }).join("");
  room.classList.remove("fresh"); room.classList.add("raining"); giftEl.className = "squirrels"; giftEl.replaceChildren();
  const panel = giftEl.appendChild(document.createElement("div")); panel.className = "panel";
  const add = (tag, props) => panel.appendChild(Object.assign(document.createElement(tag), props));
  add("div", { className: "pair", innerHTML: `<div class="star-squirrel">${Art.squirrel(id)}</div><img src="chungus.webp" alt="">` });
  const h = add("h2", { id: "room-title", textContent: `Daily squirrel fact from ${FROM}`, tabIndex: -1 });
  add("p", { className: "species", textContent: `Today it's raining ${kind.many}` });
  add("p", { className: "note", textContent: g.fact || "" });
  const b = add("button", { type: "button", className: "pill", textContent: seen ? "Back to the street" : "Put it in the basket" });
  b.onclick = () => seen ? room.close() : drop(g, b);
  const prize = giftEl.appendChild(document.createElement("div")); prize.className = "prize"; prize.innerHTML = Art.svg(g.theme);
  room.scrollTop = 0; h.focus({ preventScroll: true });
  Sound.crash(); for (let i = 0; i < 9; i++) later(() => Sound.chitter(), i * 330);
}

function drop(g, b) {
  b.disabled = true;
  const prize = $(".prize", giftEl), before = inBasket().filter(x => x !== g), after = inBasket();
  $("#dock-basket").innerHTML = Art.basket(before.map(x => x.theme)); $("#dock-count").textContent = "";
  dock.hidden = false; again(dock, "rise");
  Sound.whoosh(); giftEl.classList.add("leaving"); room.classList.add("settling");
  later(() => {
    const p = prize.getBoundingClientRect(), d = $("#dock-basket").getBoundingClientRect();
    const x = d.left + d.width / 2 - p.left - p.width / 2, y = d.top + d.height * .45 - p.top - p.height / 2;
    prize.style.zIndex = 5;
    if (!calm) prize.animate([{ transform: "none" }, { transform: `translate(${x * .5}px,${Math.min(y, 0) - 45}px) rotate(-16deg) scale(1.05)`, offset: .4, easing: "ease-in" }, { transform: `translate(${x}px,${y}px) rotate(14deg) scale(.3)`, opacity: 1 }], { duration: 850, easing: "ease-out", fill: "forwards" });
  }, 950);
  later(() => {
    prize.style.visibility = "hidden";
    $("#dock-basket").innerHTML = Art.basket(after.map(x => x.theme)); again(dock, "plop"); Sound.plop(); burst(.5, .7, 40);
    const left = gifts.length - after.length;
    $("#dock-count").textContent = left ? `${after.length} of ${gifts.length} in your basket` : "Your basket is full!";
  }, calm ? 500 : 1800);
  later(() => room.classList.add("bye"), calm ? 2100 : 3500);
  later(() => { room.close(); if (after.length === gifts.length) openBasket(); }, calm ? 2200 : 3850);
}
function leave() { clearTimers(); rain.replaceChildren(); Sound.hush(); jukebox.stop(); sparks.length = 0; giftEl.classList.remove("leaving"); refresh(); }
room.addEventListener("close", leave);
document.querySelectorAll("dialog .close").forEach(b => b.onclick = () => b.closest("dialog").close());

/* ---------- the basket ---------- */
const basket = $("#basket");
function openBasket() {
  const got = inBasket(), full = got.length === gifts.length;
  $("#basket-title").textContent = full ? "Your basket is full" : "Your Christmas basket";
  $("#basket-note").textContent = !got.length ? `The first present goes in on ${nice(gifts[0], short)}.` : full ? "Excited to see you!" : `${count(got.length)} in, ${gifts.length - got.length} to go. You get the basket on or after ${nice(last, short)}.`;
  $("#basket-art").innerHTML = Art.basket(got.map(g => g.theme)) + (full ? `<img class="sitter" src="chungus.webp" alt="${FROM}">` : "");
  const dl = $("#totals"), kinds = new Set(got.map(g => g.squirrel)).size;
  dl.hidden = !full;
  if (full) dl.innerHTML = [[got.length, "presents"], [kinds, "kinds of squirrel"], [1, "goat"], [1, FROM]].map(([n, l]) => `<div><dt>${l}</dt><dd>${n}</dd></div>`).join("");
  const ul = $("#basket-list"); ul.replaceChildren();
  got.forEach(g => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.innerHTML = Art.svg(g.theme);
    b.append(Object.assign(document.createElement("span"), { textContent: g.gift }));
    b.onclick = () => { basket.close(); enter(g, $(`[data-date="${g.date}"]`), true); };
    li.append(b); ul.append(li);
  });
  streetBar.stop(); basket.showModal(); Sound.ready(); if (ownMusic) full ? Sound.full() : Sound.note(got.length);
  full ? basketMusic(FULL_BASKET_SONG, FULL_BASKET_SONG_START) : basketMusic(BASKET_SONG, BASKET_SONG_START);
}
/* A Spotify bar outside the houses: one on the basket page, one on the street. */
function spotifyBar(frame, { active, loop }) {
  const deck = frame.closest(".deck");
  let c, uri = null, start = 0, jumped = false, going = false, want = false, ever = false, idle = 0;
  const go = () => { if (want && active() && Sound.isOn()) c.play(); };
  return {
    load(link, from, playNow) {
      const id = !ownMusic && spotifyOf(link); if (!id) return false;
      const next = `spotify:track:${id}`, same = next === uri;
      if (playNow) want = true;
      if (same && going && playNow) return true; // already on: let it carry on
      start = from || 0; jumped = going = false;
      if (c) { if (same) { if (playNow && active() && Sound.isOn()) ever ? c.restart() : c.play(); } else { uri = next; c.loadUri(uri); } return true; }
      if (uri) { uri = next; return true; }
      uri = next;
      spotify().then(api => api.createController(frame, { uri, width: "100%", height: 80 }, made => {
        c = made; c.addListener("ready", go);
        c.addListener("playback_update", e => {
          const d = e.data; spin(deck, d);
          if (!want || !active()) { if (!d.isPaused && d.position < d.duration - 150) c.pause(); return; }
          if (going && d.duration && d.position >= d.duration - 150) { if (loop) { if (Sound.isOn()) { loopAtEnd(c, d); jumped = false; } } else this.stop(); return; }
          clearTimeout(idle);
          if (!d.isPaused) { if (!jumped && d.duration) jumped = jumpTo(c, d, start) || d.position > 0; if (d.position > 0) going = ever = true; }
          else if (going && !loop) idle = setTimeout(() => this.stop(), 1500); // she paused it, so put the bar away
        });
      })).catch(() => { uri = null; });
      return true;
    },
    stop() { if (c && going) c.pause(); want = going = false; if (this.onStop) this.onStop(); },
    mute(m) { if (c && want && active()) m ? c.pause() : c.play(); },
  };
}
const basketBar = spotifyBar($("#basket-frame"), { active: () => basket.open, loop: true });
function basketMusic(link, from) {
  $("#basket-player").hidden = !basketBar.load(link, from, true);
  if (ownMusic) Sound.play(inBasket().length === gifts.length ? "stars" : "present", .6);
}
basket.addEventListener("close", () => { basketBar.stop(); if (ownMusic) Sound.hush(); });

// Knock too early and the street plays Patience.
const streetBox = $("#street-player"), streetBar = spotifyBar($("#street-frame"), { active: () => !room.open && !basket.open && !gate.open, loop: false });
streetBar.onStop = () => document.body.classList.remove("impatient");
const bePatient = () => { if (streetBar.load(LOCKED_SONG, LOCKED_SONG_START, true)) document.body.classList.add("impatient"); };
// Fetch it ahead of time so it starts on the first knock.
if (gifts.some(g => !unlocked(g))) setTimeout(() => streetBar.load(LOCKED_SONG, LOCKED_SONG_START, false), 1500);
$("#open-basket").onclick = openBasket;

/* ---------- confetti and fireworks ---------- */
const sc = $("#sparks"), sx = sc.getContext("2d"), sparks = [];
const party = ["#ffd873", "#e0314b", "#2b9a7c", "#ff8fab", "#5cb8e6"], bright = ["#ffd873", "#ff8fab", "#8fe3ff", "#ffffff", "#9ff0cf"];
let running = false;
function sizeSparks() { sc.width = innerWidth; sc.height = innerHeight; }
function burst(x, y, n = 60, ring = false) {
  if (calm) return;
  const cols = ring ? bright : party, size = Math.min(1.5, Math.max(.8, innerWidth / 900));
  for (let i = 0; i < n; i++) {
    const a = ring ? i / n * Math.PI * 2 : Math.random() * 7, v = (ring ? 3 + (i % 3) * 1.3 : 3 + Math.random() * 13) * size;
    sparks.push({ x: x * sc.width, y: y * sc.height, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (ring ? 0 : 4), life: 1, c: cols[i % 5], s: ring ? 3.5 : 7 + Math.random() * 7, r: a, ring });
  }
  if (sparks.length > 900) sparks.splice(0, sparks.length - 900);
  if (!running) { running = true; requestAnimationFrame(tickSparks); }
}
function tickSparks() {
  sx.clearRect(0, 0, sc.width, sc.height);
  for (let i = sparks.length; i--;) {
    const p = sparks[i];
    p.vx *= .97; p.vy = p.vy * .97 + (p.ring ? .05 : .22); p.x += p.vx; p.y += p.vy; p.r += .12; p.life -= p.ring ? .014 : .008;
    if (p.life <= 0) { sparks.splice(i, 1); continue; }
    sx.globalAlpha = Math.min(1, p.life * 2); sx.fillStyle = p.c;
    if (p.ring) { sx.beginPath(); sx.arc(p.x, p.y, p.s, 0, 7); sx.fill(); }
    else { sx.save(); sx.translate(p.x, p.y); sx.rotate(p.r); sx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); sx.restore(); }
  }
  sx.globalAlpha = 1;
  if (sparks.length) requestAnimationFrame(tickSparks); else { running = false; sx.clearRect(0, 0, sc.width, sc.height); }
}

/* ---------- the themes ---------- */
const themes = {
  chocolate: {
    say: "Snap off a piece",
    make(stage, finish) {
      stage.innerHTML = `<div class="bar">${Array.from({ length: 12 }, (_, i) => `<button type="button" aria-label="Piece ${i + 1}"></button>`).join("")}</div>`;
      const all = [...stage.querySelectorAll("button")]; let n = 0;
      const fall = b => { b.style.setProperty("--r", `${Math.random() * 160 - 80}deg`); b.style.setProperty("--dx", `${Math.random() * 30 - 15}vw`); b.classList.add("gone"); b.tabIndex = -1; };
      all.forEach(b => b.onclick = () => {
        if (b.classList.contains("gone") || n >= 5) return;
        fall(b); Sound.snap(); if (++n < 5) return;
        all.filter(x => !x.classList.contains("gone")).forEach((x, i) => later(() => { fall(x); Sound.snap(); }, 250 + i * 90)); finish(1500);
      });
    },
  },
  kisses: {
    say: "Unwrap the kisses",
    make(stage, finish, say) {
      const foil = ["#cfd6e4", "#e0314b", "#2b9a7c", "#ffc23d", "#cfd6e4", "#e0314b", "#2b9a7c"];
      stage.innerHTML = `<div class="kisses">${foil.map((c, i) => `<button type="button" aria-label="Kiss ${i + 1}"><svg viewBox="-34 -50 68 80" aria-hidden="true"><path d="M0-34C4-20 8-12 18-2c12 12 16 20 10 26H-28c-6-6-2-14 10-26C-8-12-4-20 0-34z" fill="#4a2013"/><path d="M-12 4q-8 6-9 13" fill="none" stroke="#8a4a30" stroke-width="4" stroke-linecap="round"/><g class="foil"><path d="M0-34C4-20 8-12 18-2c12 12 16 20 10 26H-28c-6-6-2-14 10-26C-8-12-4-20 0-34z" fill="${c}"/><path d="M0-34C2-18 4-6 2 24h26c6-6 2-14-10-26C8-12 4-20 0-34z" opacity=".16"/><path d="M-12 4q-8 6-9 13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M0-32q10-14 22-8l-2 7q-10-4-18 4z" fill="#fff"/></g></svg></button>`).join("")}</div>`;
      let n = 0;
      stage.querySelectorAll("button").forEach(b => b.onclick = () => { if (b.classList.contains("bare")) return; b.classList.add("bare"); Sound.paper(); Sound.note(n); n++; if (n === foil.length) { say("Mwah!"); finish(1100); } else if (n === 4) say("Keep going"); });
    },
  },
  cookies: {
    say: "Blow out the candles",
    make(stage, finish, say) {
      const c = ["#ff8fab", "#5cb8e6", "#ffc23d", "#7ed3b2", "#b9a5ff"];
      stage.innerHTML = `<div class="cake"><div class="candles">${c.map((x, i) => `<button type="button" aria-label="Candle ${i + 1}" style="--c:${x}"><i class="smoke"></i><i class="fire"></i><i class="wax"></i></button>`).join("")}</div><svg viewBox="0 0 400 190" aria-hidden="true">${[130, 70].map(y => `<ellipse cx="200" cy="${y + 34}" rx="180" ry="26" fill="#2a1a16"/><path d="M28 ${y + 6}h344v24q-172 40-344 0z" fill="#fff"/><g stroke-width="7" stroke-linecap="round"><path d="M60 ${y + 30}l6 5M180 ${y + 42}h9M300 ${y + 36}l8-3" stroke="#ff5f9a"/><path d="M100 ${y + 36}l8 3M240 ${y + 42}l9-2M345 ${y + 26}l7-3" stroke="#5cb8e6"/><path d="M140 ${y + 41}l8-2M275 ${y + 39}h8" stroke="#ffc23d"/></g><ellipse cx="200" cy="${y}" rx="180" ry="30" fill="#3a2520"/><ellipse cx="200" cy="${y - 2}" rx="148" ry="20" fill="none" stroke="#5a3d34" stroke-width="6" stroke-dasharray="14 12"/>`).join("")}</svg></div>`;
      let n = 0;
      stage.querySelectorAll("button").forEach(b => b.onclick = () => { if (b.classList.contains("out")) return; b.classList.add("out"); Sound.blow(); n++; if (n === 3) say("Make a wish"); if (n === c.length) { say("Wish granted"); Sound.note(6); finish(1100); } });
    },
  },
  spread: {
    say: "Spread it on the toast",
    make(stage, finish, say) {
      stage.innerHTML = `<div class="toast-slice"><canvas></canvas></div>`;
      const c = $("canvas", stage), x = c.getContext("2d", { willReadFrequently: true });
      c.width = c.clientWidth; c.height = c.clientHeight; x.lineCap = x.lineJoin = "round"; x.lineWidth = c.width / 4.2;
      let at = null, moves = 0, over = false;
      const pos = e => { const q = c.getBoundingClientRect(); return [(e.clientX - q.left) * c.width / q.width, (e.clientY - q.top) * c.height / q.height]; };
      const check = () => { if (over) return; const d = x.getImageData(0, 0, c.width, c.height).data; let full = 0, all = 0; for (let i = 3; i < d.length; i += 160) { all++; if (d[i] > 60) full++; } if (full / all > .6) { over = true; say("Perfect"); Sound.note(5); finish(1000); } };
      const line = (from, to, w, s) => { x.lineWidth = w; x.strokeStyle = s; x.beginPath(); x.moveTo(...from); x.lineTo(to[0] + .1, to[1]); x.stroke(); };
      const rub = e => { const p = pos(e), w = c.width / 4.2; line(at || p, p, w, "#5b2d1c"); line((at || p).map(v => v - w * .18), p.map(v => v - w * .18), w * .1, "#8a4a30"); at = p; if (++moves % 5 === 0) Sound.scratch(); if (moves % 8 === 0) check(); };
      // Listen on the whole table, so a swipe can start off the edge of the toast.
      stage.style.touchAction = "none";
      stage.onpointerdown = e => { stage.setPointerCapture(e.pointerId); at = null; rub(e); };
      stage.onpointermove = e => { if (at) rub(e); };
      stage.onpointerup = stage.onpointercancel = () => { at = null; check(); };
    },
  },
  soap: {
    say: "Squish the soap",
    make(stage, finish, say) {
      const shine = `<path d="M62 92q8-26 30-34" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/>`;
      const shapes = [
        [`<path d="M40 70q40-34 92-22 46 4 52 50 4 50-38 66-50 18-92-8-40-34-14-86z" fill="#ff9dc4"/>${shine}`, ""],
        [`<path d="M110 190C20 130 16 60 62 46q30-8 48 22 18-30 48-22c46 14 42 84-48 144z" fill="#ff7fa8"/><path d="M48 92q0-22 18-28" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/>`, "A heart!"],
        [`<path d="M110 22l26 52 58 8-42 40 10 58-52-27-52 27 10-58-42-40 58-8z" fill="#ffc23d" stroke="#ffc23d" stroke-width="16" stroke-linejoin="round"/><path d="M84 92l12-22" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/>`, "A star!"],
        [`<g fill="#b79cf2">${[0, 72, 144, 216, 288].map(a => `<circle cx="110" cy="58" r="36" transform="rotate(${a} 110 110)"/>`).join("")}</g><circle cx="110" cy="110" r="28" fill="#ffe07a"/><path d="M92 48q8-12 22-12" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>`, "A flower!"],
        [`<path d="M78 66C52 58 46 28 60 12c6 22 18 32 36 40zM142 66c26-8 32-38 18-54-6 22-18 32-36 40z" fill="#c9a6ee"/><path d="M62 84q-34-14-48 8 18 24 50 16zM158 84q34-14 48 8-18 24-50 16z" fill="#8fdcf0"/><path d="M110 46q50 0 52 46 0 34-16 62-12 34-36 34t-36-34q-16-28-16-62 2-46 52-46z" fill="#a9e8f7"/><path d="M98 188h24l-12 24z" fill="#8fdcf0"/><ellipse cx="110" cy="150" rx="30" ry="24" fill="#ffd3e2"/><path d="M100 144v6M120 144v6" stroke="#14385a" stroke-width="6" stroke-linecap="round"/><path d="M98 160q12 9 24 0" fill="none" stroke="#14385a" stroke-width="5" stroke-linecap="round"/><circle cx="86" cy="102" r="8" fill="#14385a"/><circle cx="134" cy="102" r="8" fill="#14385a"/><path d="M78 72q8-10 20-12" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>`, "It's a goat!"],
      ];
      stage.innerHTML = `<button type="button" class="lump" aria-label="Squish the soap"><svg viewBox="0 0 220 220" aria-hidden="true">${shapes[0][0]}</svg><span class="froth" aria-hidden="true"></span></button>`;
      const b = $(".lump", stage), s = $("svg", b), froth = $(".froth", b); let n = 0, wet = false;
      b.onclick = () => {
        if (wet || n >= shapes.length - 1) return; n++; wet = true; again(s, "squish"); Sound.squish(n);
        froth.insertAdjacentHTML("beforeend", Array.from({ length: 9 }, () => `<i style="left:${10 + Math.random() * 80}%;--s:${14 + Math.random() * 34}px;--x:${Math.random() * 120 - 60}px;--t:${1.3 + Math.random() * 1.2}s;--w:${Math.random() * .3}s"></i>`).join(""));
        later(() => { s.innerHTML = shapes[n][0]; say(shapes[n][1]); wet = false; if (n === shapes.length - 1) { Sound.baa(); burst(.5, .45, 50); finish(1500); } }, calm ? 0 : 190);
      };
    },
  },
  watch: {
    say: "Try on some covers",
    make(stage, finish, say) {
      const looks = [["#ff8fab", "Cute"], ["#2b9a7c", "Sporty"], ["#e0314b", "Festive"], ["#8fe3ff", "Icy"], ["#ffc23d", "That's the one!"]];
      stage.innerHTML = `<button type="button" class="wrist" aria-label="Change the cover"><svg viewBox="0 0 240 340" aria-hidden="true"><path d="M78 0h84l10 84H68zM68 256h104l-10 84H78z" fill="#3a2c7a"/><rect class="cover" x="36" y="76" width="168" height="188" rx="52"/><rect x="202" y="136" width="14" height="40" rx="7" fill="#d4d9e6"/><rect x="54" y="94" width="132" height="152" rx="36" fill="#0f1330"/><g stroke-linecap="round" stroke="#fff"><path class="minute" d="M120 170v-46" stroke-width="8"/><path class="hour" d="M120 170l26 16" stroke-width="10"/></g><circle cx="120" cy="170" r="8" fill="#ff5f9a"/></svg></button>`;
      const b = $(".wrist", stage); let n = 0;
      b.onclick = () => { if (n >= looks.length) return; b.style.setProperty("--cover", looks[n][0]); b.style.setProperty("--turn", n + 1); say(looks[n][1]); again(b, "bop"); Sound.click(n); n++; if (n === looks.length) { Sound.note(7); finish(1200); } };
    },
  },
  bricks: {
    say: "Tap to build something Christmassy",
    make(stage, finish, say) {
      const plan = ["4T1", "0G9", "1G7", "2G5", "1G7", "2G5", "3G3", "4S1"], cols = ["#e0314b", "#2b9a7c", "#ffd873", "#1f7a64"];
      stage.innerHTML = `<button type="button" class="tower" aria-label="Add bricks"></button>`;
      const b = $(".tower", stage); let n = 0;
      b.onclick = () => {
        if (n >= plan.length) return;
        const [x, k, w] = plan[n]; const r = document.createElement("span"); r.className = "course"; r.style.setProperty("--n", n);
        for (let i = 0; i < +w; i++) { const c = document.createElement("i"); c.style.cssText = `left:${(+x + i) * 100 / 9}%;background:${k === "T" ? "#7a4a3a" : k === "S" ? "#fff" : (i * 5 + n * 3) % 7 === 0 ? cols[(i + n) % 2 ? 0 : 2] : cols[n % 2 ? 1 : 3]}`; r.append(c); }
        b.append(r); Sound.click(n); n++;
        if (n === plan.length) { b.classList.add("done"); say("It's a Christmas tree!"); burst(.5, .35, 50, true); Sound.note(7); finish(1500); }
      };
    },
  },
  chicken: {
    say: "Ring the doorbell",
    make(stage, finish, say) {
      stage.innerHTML = `<div class="porch"><div class="front"><div class="order">${Art.svg("chicken")}<i class="steam"></i><i class="steam"></i><i class="steam"></i></div><div class="leaf"><span class="pane2"></span></div></div><button type="button" class="bell" aria-label="Ring the doorbell"><span></span></button></div>`;
      const b = $(".bell", stage), f = $(".porch", stage); let n = 0;
      b.onclick = () => { if (n > 1) return; n++; Sound.ding(); again(b, "press"); if (n === 1) { f.classList.add("someone"); say("Someone's there. Ring again!"); } else { say("Delivery!"); later(() => { f.classList.add("ajar"); Sound.creak(); }, 600); finish(2100); } };
    },
  },
  noodles: {
    say: "Feed the goat",
    make(stage, finish, say) {
      stage.innerHTML = `<button type="button" class="feast" aria-label="Slurp the noodles"><svg viewBox="0 0 440 290" aria-hidden="true"><svg class="eater" x="0" y="30" width="288" height="240" viewBox="0 0 240 200" overflow="visible">${Art.goat().replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg><g class="slurping" fill="none" stroke-linecap="round"><path d="M262 124q30 34 70 70M264 122q44 18 84 72M260 126q16 46 54 70" stroke="#ff9d3b" stroke-width="9"/><path class="flow" d="M262 124q30 34 70 70M264 122q44 18 84 72M260 126q16 46 54 70" stroke="#ffd08f" stroke-width="3"/></g><g class="heap"><path d="M270 208q4-34 26-28t34-8 34 8 26 28z" fill="#ff9d3b"/><path d="M280 204q8-22 22-14t26-4 24 8 26 10" fill="none" stroke="#e0701c" stroke-width="5"/></g><path d="M254 202h172c0 44-24 66-50 76h-72c-26-10-50-32-50-76z" fill="#1d1216"/><path d="M260 222h160l-4 16H265z" fill="#e0314b"/></svg></button>`;
      const b = $(".feast", stage); let n = 0;
      b.onclick = () => { if (n >= 5) return; n++; b.style.setProperty("--n", n); again(b, "gulp"); Sound.slurp(); say(["Mmm", "So good", "Keep going", "Last bite", "All gone!"][n - 1]); if (n === 5) { b.classList.add("empty"); finish(1000); } };
    },
  },
  blindbox: {
    say: "Shake the boxes",
    make(stage, finish, say) {
      const tint = [0, 120, 45, 220, 300];
      stage.innerHTML = `<div class="shelf">${tint.map((h, i) => `<button type="button" aria-label="Mystery box ${i + 1}" style="filter:hue-rotate(${h}deg)"><span>${Art.svg("blindbox")}</span></button>`).join("")}</div>`;
      const shaken = new Set();
      stage.querySelectorAll(".shelf button").forEach((b, i) => b.onclick = () => {
        if (shaken.size >= 4) return; shaken.add(i); again($("span", b), "jiggle"); Sound.rattle();
        say(["Something's in there", "Not that one", "Ooh, maybe", "That's the one!"][shaken.size - 1]);
        if (shaken.size === 4) { b.classList.add("chosen"); later(() => Sound.note(6), 350); finish(1400); }
      });
    },
  },
  takeout: {
    say: "Tap to deliver it",
    make(stage, finish, say) {
      stage.innerHTML = `<button type="button" class="road" aria-label="Drive the scooter"><span class="homes">${Art.house(3).svg}<span class="doorway"><span class="inside"></span><span class="door" style="--d:${Art.house(3).look.door}"></span></span></span><span class="bike">${Art.scooter}</span><span class="line"></span></button>`;
      const b = $(".road", stage); let n = 0;
      b.onclick = () => { if (n >= 5) return; n++; b.style.setProperty("--go", n); again($(".bike svg", b), "bump"); Sound.scoot(n); say(["On the way", "Left at the snowman", "Nearly there", "I can see your house", "It's here!"][n - 1]); if (n === 5) { later(Sound.knock, 500); later(() => $(".homes", b).classList.add("open"), 1300); finish(2300); } };
    },
  },
  present: {
    say: "Tap to unwrap it",
    make(stage, finish) {
      stage.innerHTML = `<button type="button" class="box" aria-label="Unwrap the present"><svg viewBox="0 0 240 240"><path d="M30 100h180v130H30z" fill="#fbfdff"/><path class="band" d="M103 100h34v130h-34z" fill="#ffc23d"/><g class="lid"><rect x="18" y="66" width="204" height="44" rx="8" fill="#dbe5fb"/><path class="band" d="M103 66h34v44h-34z" fill="#ffc23d"/></g><path class="bow" d="M120 68C50 66 58 6 92 18c18 6 26 30 28 50 2-20 10-44 28-50 34-12 42 48-28 50z" fill="#ffc23d"/></svg></button>`;
      const b = $(".box", stage); let n = 0;
      b.onclick = () => { if (n >= 3) return; n++; b.classList.add("s" + n); again(b, "shake"); Sound.paper(); Sound.note(n * 2); burst(.5, .5, 20); if (n === 3) finish(600); };
    },
  },
  lights: {
    say: "Switch on the lights",
    make(stage, finish) {
      const pts = [[10, 24], [30, 49], [50, 57], [70, 49], [90, 24]], c = ["#ff6b7f", "#ffd873", "#7df0c0", "#8fe3ff", "#ffa8e0"];
      stage.innerHTML = `<div class="wire"><svg viewBox="0 0 400 230" aria-hidden="true"><path d="M0 18Q200 244 400 18" fill="none" stroke="#fff" stroke-width="5"/></svg>` +
        pts.map(([x, y], i) => `<button type="button" class="bulb" aria-label="Bulb ${i + 1}" style="left:${x}%;top:${y}%;--c:${c[i]}"><svg viewBox="0 0 54 72" aria-hidden="true"><rect x="17" y="0" width="20" height="16" rx="4" fill="#fff"/><path class="glass" d="M27 70C2 52 4 16 27 14c23 2 25 38 0 56z" stroke="#fff" stroke-width="3"/></svg></button>`).join("") + `</div>`;
      let n = 0;
      stage.querySelectorAll(".bulb").forEach((b, i) => b.onclick = () => { Sound.note(i + 2); if (b.classList.contains("on")) return; b.classList.add("on"); if (++n === pts.length) finish(900); });
    },
  },
  frost: {
    say: "Rub the frost off the window",
    make(stage, finish) {
      stage.innerHTML = `<div class="pane"><span>${Art.svg("frost")}</span><canvas></canvas></div>`;
      const c = $("canvas", stage), x = c.getContext("2d", { willReadFrequently: true });
      c.width = c.clientWidth; c.height = c.clientHeight;
      x.fillStyle = "#e9f2ff"; x.fillRect(0, 0, c.width, c.height);
      x.strokeStyle = "#bcd2f5"; x.lineWidth = 3; x.lineCap = "round";
      for (let i = 0; i < 20; i++) {
        const cx = (i % 5 + .5) * c.width / 5 + (i * 37 % 19 - 9), cy = (Math.floor(i / 5) + .5) * c.height / 4 + (i * 23 % 15 - 7), s = c.width / 36 + i * 7 % 14;
        for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + i; x.beginPath(); x.moveTo(cx - Math.cos(a) * s, cy - Math.sin(a) * s); x.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); x.stroke(); }
      }
      x.globalCompositeOperation = "destination-out"; x.lineWidth = Math.max(56, c.width / 6); x.lineJoin = "round"; x.strokeStyle = "#000";
      let at = null, moves = 0;
      const pos = e => { const q = c.getBoundingClientRect(); return [(e.clientX - q.left) * c.width / q.width, (e.clientY - q.top) * c.height / q.height]; };
      const check = () => { const d = x.getImageData(0, 0, c.width, c.height).data; let clear = 0, all = 0; for (let i = 3; i < d.length; i += 160) { all++; if (d[i] < 60) clear++; } if (clear / all > .55) { c.style.opacity = 0; c.style.pointerEvents = "none"; Sound.note(5); finish(1100); } };
      const rub = e => { const p = pos(e); x.beginPath(); x.moveTo(...(at || p)); x.lineTo(p[0] + .1, p[1]); x.stroke(); at = p; if (++moves % 4 === 0) Sound.scratch(); if (moves % 8 === 0) check(); };
      c.onpointerdown = e => { c.setPointerCapture(e.pointerId); at = null; rub(e); };
      c.onpointermove = e => { if (at) rub(e); };
      c.onpointerup = c.onpointercancel = () => { at = null; check(); };
    },
  },
  cracker: {
    say: "Grab an end and pull",
    make(stage, finish) {
      const half = `<path d="M0 60 46 84v32L0 140z" fill="#ffc23d"/><path d="M44 66h106v68H44z" fill="#fbfdff"/><path d="M44 66h16v68H44zM98 66h22v68H98z" fill="#ffc23d"/>`;
      stage.innerHTML = `<button type="button" class="cracker" aria-label="Pull the cracker"><svg viewBox="0 0 300 200"><g class="l">${half}</g><g class="r"><g transform="matrix(-1 0 0 1 300 0)">${half}</g></g></svg></button>`;
      const b = $(".cracker", stage), L = $(".l", b), R = $(".r", b); let start = null, popped = false, dragged = false, tugs = 0;
      const set = d => { L.setAttribute("transform", `translate(${-d} 0) rotate(${-d / 8} 75 100)`); R.setAttribute("transform", `translate(${d} 0) rotate(${d / 8} 225 100)`); };
      const pop = () => { if (popped) return; popped = true; set(80); Sound.bang(); burst(.5, .5, 90); finish(900); };
      b.onpointerdown = e => { start = e.clientX; dragged = false; b.setPointerCapture(e.pointerId); };
      b.onpointermove = e => { if (start === null || popped) return; const d = Math.abs(e.clientX - start); if (d > 5) dragged = true; set(Math.min(d / 5, 18)); if (d > 80) pop(); };
      b.onpointerup = b.onpointercancel = () => { start = null; if (!popped) set(0); };
      b.onclick = () => { if (popped || dragged) return; if (++tugs >= 3) return pop(); Sound.paper(); set(tugs * 7); setTimeout(() => popped || set(0), 160); };
    },
  },
  fireworks: {
    say: "Tap the sky",
    make(stage, finish, say) {
      stage.innerHTML = `<button type="button" class="sky" aria-label="Launch a firework"></button>`;
      let n = 0;
      $(".sky", stage).onclick = e => {
        if (n >= 6) return; n++; const key = !e.detail;
        later(() => burst(key ? .1 + n * .13 : e.clientX / innerWidth, key ? .4 : e.clientY / innerHeight, 70, true), 300);
        Sound.firework(n + 2); say(n === 6 ? "Happy New Year!" : `${6 - n} more`);
        if (n === 6) finish(1900);
      };
    },
  },
  stars: {
    say: "Join the stars",
    make(stage, finish, say) {
      const p = [[92, 98], [112, 56], [160, 36], [208, 58], [216, 106], [184, 158], [138, 206], [94, 250], [226, 250]];
      stage.innerHTML = `<div class="stars"><svg viewBox="0 0 320 290" aria-hidden="true"><polyline fill="none" stroke="#ffd873" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>` +
        p.map(([x, y], i) => `<button type="button" aria-label="Star ${i + 1} of ${p.length}" style="left:${x / 3.2}%;top:${y / 2.9}%"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l3.200 7 7.600.8-5.700 5.100 1.600 7.500L12 17.600 5.300 21.400l1.600-7.500L1.200 8.800l7.600-.8z"/></svg></button>`).join("") + `</div>`;
      const bs = [...stage.querySelectorAll(".stars button")], line = $("polyline", stage); let n = 0;
      bs[0].classList.add("next");
      bs.forEach((b, i) => b.onclick = () => {
        if (i !== n) return; b.classList.remove("next"); b.classList.add("on"); Sound.note(n); n++;
        line.setAttribute("points", p.slice(0, n).join(" "));
        if (bs[n]) return bs[n].classList.add("next");
        say("January 2!"); [[.2, .3], [.8, .3], [.5, .2]].forEach(([x, y], k) => later(() => { burst(x, y, 60, true); Sound.firework(k * 2 + 3); }, 300 + k * 350)); finish(1900);
      });
    },
  },
};

build();
addEventListener("resize", () => { build(); if (room.open) sizeSparks(); });
// Doors unlock at midnight even if the page was left open.
setInterval(() => { if (!busy && !room.open && !gate.open) refresh(); }, 30000);
document.addEventListener("visibilitychange", () => document.hidden || room.open || refresh());
