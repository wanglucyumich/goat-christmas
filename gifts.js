/* =====================================================================
   THIS IS THE ONLY FILE YOU NEED TO EDIT.

   Each { ... } block is one house on the street.

     date    the day its door unlocks (year-month-day)
     time    optional: what time it unlocks that day, like "18:30" for 6:30 PM. Without it,
             the door unlocks at midnight
     passcode  the secret word she types to unlock the door. Capitals and spaces
             don't matter. "" means no passcode
     song    a YouTube or Spotify song link. It plays when the present is revealed. "" uses the
             calendar's own music instead
     songName  what it says under the present
     songStart  how many seconds in to start, so it opens on the best line.
             YouTube: always works, but an ad may play while she does the game.
             Spotify: no ads, but only starts there if she's logged in
     theme   what the page turns into, including its own reveal. Pick from:
             "kisses"     unwrap foil chocolates
             "cookies"    blow out birthday candles
             "spread"     spread chocolate hazelnut on toast
             "watch"      try covers on a watch
             "chocolate"  snap a giant chocolate bar
             "bricks"     build a Christmas tree out of toy bricks
             "chicken"    ring a doorbell, food arrives
             "noodles"    help the goat slurp a bowl of noodles
             "blindbox"   shake the mystery boxes
             "takeout"    drive a scooter to her house
             "frost"      rub the frost off a window
             "lights"     switch on a string of lights
             "fireworks"  launch fireworks
             "cracker"    pull a Christmas cracker
             "present"    unwrap a big present
             "stars"      join the stars to draw a 2
     hint    what she hears if she knocks before the day. "" means no hint
     gift    the big reveal
     note    your message under it. Use \n to start a new line
     countdown  the big cards that flash up one by one before the reveal
     big     optional: true gives it the extra special ending
     squirrel  which squirrel rains down at the end. Pick from: "gray", "red",
             "fox", "california", "arctic", "flying", "pygmy", "giant",
             "chipmunk", "americanred"
     fact    the squirrel fact
     photo   optional: a picture you added to this folder, like "us.jpg"
     link    optional: a web address, like a gift card link
     linkText  optional: the words on the link's button

   Want more days? Copy a block, paste it, change the date.
   ===================================================================== */

const SITE_NAME = "Goat Christmas";
const SITE_PASSCODE = "goblue!"; // typed once to get into the site. "" turns it off
const NAME = "Rachel";
const FROM = "Chungus";
const SIGNED = "Lucy"; // the name at the end of the walk

// "spotify" plays the real songs, with Spotify's player showing.
// "own" plays the calendar's own pop tracks in the background, with no player anywhere.
const MUSIC = "spotify";

// What plays when she knocks on a house that isn't open yet. Spotify links only. "" turns it off.
const LOCKED_SONG = "https://open.spotify.com/track/2drEUEg0TYQR6dDEHkpuPE"; // Patience by Tame Impala
const LOCKED_SONG_START = 57;

// What plays on the basket page: one song while it fills up, another once it's full. Spotify links only.
const BASKET_SONG = "https://open.spotify.com/track/2drEUEg0TYQR6dDEHkpuPE"; // Patience by Tame Impala
const BASKET_SONG_START = 57;
const FULL_BASKET_SONG = "https://open.spotify.com/track/0hUepWE4GoMwtKgU8vE617"; // G.O.A.T. by Eric Bellinger
const FULL_BASKET_SONG_START = 20;

const GIFTS = [
  {
    date: "2026-12-17",
    time: "18:30",
    passcode: "nogrilledchicken",
    song: "https://open.spotify.com/track/3xClevycpBON8bkyxFbAna",
    songName: "Taste Back by Harry Styles",
    songStart: 65,
    theme: "chicken",
    hint: "Be home for this one. Listen for the doorbell.",
    gift: "Fluffies",
    note: "Remember when you tried Fluffies but had no taste? Let's hope you got your taste back, and try again! Yassss Fluffies!",
    countdown: ["It's hot", "It's crispy", "This time you'll taste it"],
    squirrel: "fox",
    fact: "This is the squirrel you see all over Ann Arbor (yay, Go Blue!). They can sort their nuts by type, like folders on a computer, and they bury thousands of them a year.",
  },
  {
    date: "2026-12-25",
    passcode: "sparklingbaby67",
    song: "https://open.spotify.com/track/0bYg9bo50gSsH3LtXe2SQn",
    songName: "All I Want for Christmas Is You by Mariah Carey",
    songStart: 90,
    theme: "bricks",
    hint: "Whatever you do, don't step on it.",
    gift: "Lego",
    note: "Merry Christmas to the GOAT! Make sure to leave out a Cava bowl for Santa (basmati rice, chicken, feta and tzatziki, with all the veggies!). They say he really likes Cava.",
    countdown: ["Merry Christmas", "Goat", "It's time"],
    big: true,
    squirrel: "red",
    fact: "They grow fluffy ear tufts for winter. Basically built-in earmuffs.",
  },
  {
    date: "2026-12-26",
    passcode: "drpepper",
    song: "https://open.spotify.com/track/44Ljlpy44mHvLJxcYUvTK0",
    songName: "Chocolate by The 1975",
    songStart: 51,
    theme: "kisses",
    hint: "Don't leave it near the fireplace.",
    gift: "Hershey's Kisses",
    note: "Something sweet for your basket!",
    countdown: ["It's sweet", "It's shiny", "Mwah"],
    squirrel: "gray",
    fact: "They fake burying nuts to fool anyone watching, then keep the nut. They're all over NJ, so trust nobody at home.",
  },
  {
    date: "2026-12-27",
    passcode: "sonionjit",
    song: "https://open.spotify.com/track/5B3GZOZYXNzWpUXQC42hxZ",
    songName: "Sugar Talking by Sabrina Carpenter",
    songStart: 73,
    theme: "cookies",
    hint: "Make a wish.",
    gift: "Birthday Cake Oreos",
    note: "Forget leaving sugar cookies for Santa. These Oreos are doing all the sugar talking this Christmas.",
    countdown: ["It's sweet", "It's sprinkly", "It's sugar talking"],
    squirrel: "pygmy",
    fact: "The smallest squirrel in the world. About five inches long, and that's including the tail.",
  },
  {
    date: "2026-12-28",
    passcode: "chungus",
    song: "https://open.spotify.com/track/6FcDxtnGfsYHOcGkXN2OIG",
    songName: "Add Up My Love by Clairo",
    songStart: 51,
    theme: "blindbox",
    hint: "It likes to hide in corners.",
    gift: "A Smiski",
    note: "Which one is it? Nobody knows until you open the box. It might even be one of the ones that glows.",
    countdown: ["It's tiny", "It's quiet", "It's a mystery"],
    squirrel: "flying",
    fact: "Shine a UV light on one and its fur glows bubblegum pink. They live in NJ too, but they only come out at night.",
  },
  {
    date: "2026-12-29",
    passcode: "ilovebuldakramen",
    song: "https://open.spotify.com/track/1cSO94kRdktvh9zbndRhFX",
    songName: "No Better by Lorde",
    songStart: 55,
    theme: "noodles",
    hint: "Get your chopsticks ready.",
    gift: "Buldak",
    note: "Not because it's spicy. Because it's delicious. Nothing is better than Buldak!",
    countdown: ["It's saucy", "It's slurpy", "It's one of your favorites"],
    squirrel: "california",
    fact: "They heat up their own tails and wave them at rattlesnakes to scare them off. Do not mess with a California squirrel.",
  },
  {
    date: "2026-12-30",
    passcode: "rachelisthegoat",
    song: "https://open.spotify.com/track/1wsLt0uxVHxUMXfwfI6Gsn",
    songName: "It Isn't Perfect But It Might Be by Olivia Dean",
    songStart: 65,
    theme: "spread",
    hint: "Bring a spoon.",
    gift: "Nutella",
    note: "Nutella isn't perfect, but it might be! Toast is optional. A spoon is not.",
    countdown: ["It's smooth", "It's nutty", "Get a spoon"],
    squirrel: "arctic",
    fact: "When they hibernate, their body temperature can drop to 26.8°F. That's below freezing, and they're completely fine.",
  },
  {
    date: "2026-12-31",
    passcode: "santamouse",
    song: "https://open.spotify.com/track/4mOLsya7jOsaONExOxpryV",
    songName: "Out of Touch by Daryl Hall and John Oates",
    songStart: 75,
    theme: "watch",
    hint: "It's about time.",
    gift: "Apple Watch screen protector",
    note: "Don't be out of touch with your health and sleep! This protects your Apple Watch, so you can use it again and track that sleep score I've been mentioning. See you next year!",
    countdown: ["Tick", "Tock", "It's about time"],
    squirrel: "giant",
    fact: "They grow up to three feet long and come in maroon, orange and cream. Also known as the rainbow squirrel.",
  },
  {
    date: "2027-01-01",
    passcode: "gotribe!",
    song: "https://open.spotify.com/track/5wjmqUGN7vrAqFqDWrywlZ",
    songName: "Midnight Memories by One Direction",
    songStart: 35,
    theme: "takeout",
    hint: "You won't have to cook.",
    gift: "A Grubhub gift card",
    note: "Make midnight memories at Swem with some Cooks! Then go try all the other spots around Wammy.",
    countdown: ["New year", "New spots", "Hungry goat"],
    link: "",
    linkText: "Use your gift card",
    squirrel: "chipmunk",
    fact: "Yes, chipmunks are squirrels. They stuff food in their cheeks and carry it home, so they invented takeout. You can find them in NJ.",
  },
  {
    date: "2027-01-02",
    passcode: "bigchungus",
    song: "https://open.spotify.com/track/4feXcsElKIVsGwkbnTHAfV",
    songName: "Somethin' Stupid by Frank and Nancy Sinatra",
    songStart: 38,
    theme: "stars",
    hint: "This is the big one. I'm not saying a word.",
    gift: "AirPods",
    note: "Here's something stupid for you. Happy super special day, goat.",
    countdown: ["January 2", "Super special day", "One goat", "Something stupid"],
    big: true,
    photos: ["photos/1.webp", "photos/2.webp", "photos/3.webp", "photos/4.webp", "photos/5.webp", "photos/6.webp", "photos/7.webp", "photos/8.webp", "photos/9.webp", "photos/10.webp"],
    squirrel: "americanred",
    fact: "They live alone and fight everyone, but a red squirrel will sometimes adopt a baby relative who lost its mom. NJ has these too.",
  },
];
