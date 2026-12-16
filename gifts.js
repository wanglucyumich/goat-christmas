/* =====================================================================
   THIS IS THE ONLY FILE YOU NEED TO EDIT.

   Each { ... } block is one house on the street.

     date    the day its door unlocks (year-month-day)
     passcode  the secret word she types to unlock the door. Capitals and spaces
             don't matter. "" means no passcode
     theme   what the page turns into. Pick from:
             "chocolate"  snap a giant chocolate bar
             "bricks"     build a Christmas tree out of toy bricks
             "chicken"    ring a doorbell, food arrives
             "spicy"      turn up the heat until the page is on fire
             "glow"       switch off the lamp, something glows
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

const NAME = "Rachel";
const FROM = "Chungus";

const GIFTS = [
  {
    date: "2026-12-24",
    passcode: "meltdown",
    theme: "chocolate",
    hint: "Don't leave it near the fireplace.",
    gift: "Chocolate",
    note: "Something sweet to start us off. The first thing in your basket!",
    countdown: ["It's sweet", "It snaps", "It won't last"],
    squirrel: "gray",
    fact: "They pretend to bury nuts. If someone's watching, a gray squirrel will dig a hole, fill it back in, and keep the nut. Trust nobody.",
  },
  {
    date: "2026-12-25",
    passcode: "jinglegoat",
    theme: "bricks",
    hint: "Whatever you do, don't step on it.",
    gift: "Lego",
    note: "Merry Christmas to the goat. We're building it together.",
    countdown: ["Merry Christmas", "Rachel", "Ready?"],
    big: true,
    squirrel: "red",
    fact: "They grow fluffy ear tufts for winter. Basically built-in earmuffs.",
  },
  {
    date: "2026-12-26",
    passcode: "extracrispy",
    theme: "chicken",
    hint: "Be home for this one. Listen for the doorbell.",
    gift: "Fluffies",
    note: "Delivered to your door today. Yes, actually today. Go get a plate.",
    countdown: ["It's hot", "It's crispy", "It's on its way"],
    squirrel: "fox",
    fact: "They can sort their nuts by type, like folders on a computer. They bury thousands of them a year.",
  },
  {
    date: "2026-12-27",
    passcode: "nocrying",
    theme: "spicy",
    hint: "Keep some milk nearby.",
    gift: "Buldak",
    note: "No crying. Goats don't cry.",
    countdown: ["You said", "you like", "it spicy"],
    squirrel: "california",
    fact: "They heat up their own tails and wave them at rattlesnakes to scare them off. Spicy squirrel.",
  },
  {
    // Not decided yet: change gift and note when you know what it is.
    date: "2026-12-28",
    passcode: "brrrr",
    theme: "frost",
    hint: "My lips are frozen shut.",
    gift: "A secret present",
    note: "It's in the basket, but it stays wrapped until I see you.",
    countdown: ["It's cold", "It's wrapped", "It's a secret"],
    squirrel: "arctic",
    fact: "When they hibernate, their body temperature can drop to 26.8°F. That's below freezing, and they're completely fine.",
  },
  {
    date: "2026-12-29",
    passcode: "nightlight",
    theme: "glow",
    hint: "It's a bit shy until the lights go out.",
    gift: "A Smiski",
    note: "Which one is it? You'll find out when you open the box.",
    countdown: ["It's tiny", "It's shy", "It glows"],
    squirrel: "flying",
    fact: "Shine a UV light on one and its fur glows bubblegum pink. Scientists found out by accident.",
  },
  {
    // Not decided yet
    date: "2026-12-30",
    passcode: "nopeeking",
    theme: "lights",
    hint: "Nice try, goat.",
    gift: "Another secret present",
    note: "Also wrapped. Also not telling you.",
    countdown: ["Lights on", "Eyes closed", "No peeking"],
    squirrel: "pygmy",
    fact: "The smallest squirrel in the world. About five inches long, and that's including the tail.",
  },
  {
    // Not decided yet
    date: "2026-12-31",
    passcode: "kaboom",
    theme: "fireworks",
    hint: "It goes bang, then it goes in the basket.",
    gift: "A New Year's Eve secret",
    note: "The last surprise of 2026. See you next year!",
    countdown: ["One year", "One night", "One last bang"],
    squirrel: "giant",
    fact: "They grow up to three feet long and come in maroon, orange and cream. Also known as the rainbow squirrel.",
  },
  {
    date: "2027-01-01",
    passcode: "feedme",
    theme: "takeout",
    hint: "You won't have to cook.",
    gift: "A Grubhub gift card",
    note: "First dinner of the year is on me. You pick.",
    link: "",
    linkText: "Use your gift card",
    countdown: ["New year", "Same goat", "Very hungry"],
    squirrel: "chipmunk",
    fact: "Yes, chipmunks are squirrels. They stuff food in their cheeks and carry it home, so they invented takeout.",
  },
  {
    // The big one. Change gift and note once you've picked it.
    date: "2027-01-02",
    passcode: "chungus",
    theme: "stars",
    hint: "This is the big one. I'm not saying a word.",
    gift: "The big one",
    note: "Happy super special day, goat. This one's too big for a web page, so you get it in person, with the whole basket.",
    countdown: ["January 2", "Super special day", "One goat", "One last present"],
    big: true,
    squirrel: "americanred",
    fact: "They live alone and fight everyone, but a red squirrel will sometimes adopt a baby relative who lost its mom.",
  },
];
