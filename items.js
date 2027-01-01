// Everything the site shows comes from this file.

const SITE = {
  name: "Wogan’s Sandbox",
  by: "David Wogan",  // shown at the foot of the page; set to "" to hide
  intro: "Games and other small projects, each one ready to try.",
  note: "" // a line at the foot of the page; "" shows nothing
};

// To add an item, copy one { ... } block, paste it in and change the words.
// Every item gets a card on the home page and a page of its own, in this order.
// The page address comes from the title: "Super Baby Shake" is at /projects/super-baby-shake.
// (If you rename an item, add  page: "old-name"  to keep its old address.)
// Only title, summary and link are required. Put pictures in the img folder.
const ITEMS = [
  {
    title: "Waikīkī Keepsakes",
    kind: "3D game",
    year: "2026",
    summary: "Spend an afternoon on Waikīkī Beach with a small curly dog. Collect shells, swim with turtles, and take photos to fill a scrapbook before the sun goes down.",
    link: "/waikiki-keepsakes/",   // where the Play button goes
    action: "Play",
    tags: ["Phone or computer", "Saves your progress"],
    image: "img/keepsakes.jpg",    // the main picture; 4:3 fits best, such as 1200 by 900
    alt: "A woman and a small curly dog stand at the edge of the water, looking at an orange sunset",
    focus: "56% 40%",              // which part of the picture to keep when it is cropped
    shots: [                       // more pictures for the item's own page
      { image: "img/shots/keepsakes-1.jpg", alt: "Snorkeling over sand and coral in clear blue water" },
      { image: "img/shots/keepsakes-2.jpg", alt: "On the deck of the catamaran, with the beach hotels and palms behind" },
      { image: "img/shots/keepsakes-3.jpg", alt: "Watching the sun come up from the top of Diamond Head" }
    ],
    details: [                     // sections on the item's own page
      { title: "What you can do", text: "Snorkel over the reef, sail on a yellow catamaran, paddle an outrigger canoe and ride a wave in. Trade what you find at the beach shop, or stop for garlic shrimp. Stay for hula and fireworks after dark, or get up early to hike Diamond Head at sunrise. There is no rush and no set order." },
      { title: "How to play", text: "On a phone, your left thumb walks and your right thumb looks around. On a computer, walk with W, A, S and D, and drag to look. Your scrapbook is saved in your own browser." },
      { title: "How it was made", text: "It runs on Three.js, a tool for 3D in the browser. The coastline and buildings come from OpenStreetMap, and the shape of the land from public elevation data, drawn in a painted, cartoon style." }
    ]
  },
  {
    title: "Super Baby Shake",
    kind: "3D game",
    year: "2027",
    summary: "Somebody else’s baby won’t stop crying, so you grab it. Shake your phone just enough, not too much, then stop dead. The burp takes care of the building.",
    link: "/super-baby-shake/",
    action: "Play",
    tags: ["Made for phones", "Uses the motion sensor"],
    image: "img/super-baby-shake.jpg",
    alt: "Two hands hold up a laughing cartoon baby in a temple while two monks and a golden Buddha throw up their hands in shock",
    shots: [
      { image: "img/shots/shake-1.jpg", alt: "The crying baby held up in a living room at 3 AM" },
      { image: "img/shots/shake-2.jpg", alt: "The baby starts to laugh on a commuter train as the passengers panic" },
      { image: "img/shots/shake-3.jpg", alt: "The baby is snatched from a bride at a wedding" }
    ],
    details: [
      { title: "What you can do", text: "Ruin a living room at 3 AM, a silent commuter train, a board meeting, a wedding and a 1,200-year-old temple. The parents react badly, and the damage is added up in yen. Never shake a real baby. This one is made of mochi." },
      { title: "How to play", text: "Hold your phone upright and shake it. Keep the marker in the green until the burp is full, then stop dead. You can choose how hard you need to shake. On a computer, hold the baby and drag it about." },
      { title: "How it was made", text: "It runs on Three.js, a tool for 3D in the browser. The people were made with MakeHuman, and the props and textures come from Poly Haven. The over-the-top style is a nod to Japanese arcade games about flipping tables." }
    ]
  },
  {
    title: "Fleet Dice companion",
    kind: "Board game aid",
    year: "2026",
    summary: "Keep your phone beside you while you play Fleet: The Dice Game. It walks through each round, explains every die and building, and adds up the final scores.",
    link: "/fleet-dice/",
    action: "Open the companion",
    tags: ["Made for phones", "Saves your progress"],
    image: "img/fleet-dice.png",
    alt: "The companion on round 4, with a small red fishing boat sailing past a row of numbered buoys",
    shots: [
      { image: "img/shots/fleet-1.png", alt: "The score sheet, with a column of boxes for each kind of boat" },
      { image: "img/shots/fleet-2.png", alt: "The look-up page, with a button for each die face and an explanation of Shrimp" },
      { image: "img/shots/fleet-3.png", alt: "The score page, adding up points for three players" }
    ],
    details: [
      { title: "What it does", text: "Turn walks you through each round. My sheet keeps your score sheet. Look up explains the dice, the buildings and common rules questions, and Score adds up the points for up to four players. There are notes for playing solo too." },
      { title: "Good to know", text: "You need the physical game to play. This is an unofficial, fan-made aid. Your progress is saved in your own browser." }
    ]
  }
];

// The address of an item's own page. Nothing here needs changing.
const pageOf = item => item.page || item.title.normalize("NFD").replace(/[\u0300-\u036f’']/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
