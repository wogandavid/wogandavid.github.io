// Everything the site shows comes from this file.

const SITE = {
  name: "Wogan’s Sandbox",
  by: "David Wogan",  // shown at the foot of the page; set to "" to hide
  intro: "Games and other small projects, each one ready to try.",
  note: "" // a line at the foot of the page; "" shows nothing
};

// To add an item, copy one { ... } block, paste it in and change the words.
// Every item gets the same kind of card, in this order.
// Only title, summary and link are required. Put pictures in the img folder (4:3 fits best, such as 1200 by 900).
const ITEMS = [
  {
    title: "Waikīkī Keepsakes",
    kind: "3D game",
    year: "2026",
    summary: "Spend an afternoon on Waikīkī Beach with a small curly dog. Collect shells, swim with turtles, and take photos to fill a scrapbook before the sun goes down.",
    link: "/waikiki-keepsakes/",
    action: "Play the game",
    tags: ["Phone or computer", "Saves your progress"],
    image: "img/keepsakes.jpg",
    alt: "A woman and a small curly dog stand at the edge of the water, looking at an orange sunset",
    focus: "56% 40%",      // which part of the picture to keep when it is cropped
    details: [
      { title: "What you can do", text: "Snorkel over the reef, sail on a yellow catamaran, paddle an outrigger canoe and ride a wave in. Trade what you find at the beach shop, or stop for garlic shrimp. There is no rush and no set order." },
      { title: "How it was made", text: "It runs on Three.js, a tool for 3D in the browser. The coastline and buildings come from OpenStreetMap, and the shape of the land from public elevation data, drawn in a painted, cartoon style." }
    ]
  },
  {
    title: "Super Baby Shake",
    kind: "3D game",
    year: "2027",
    summary: "Somebody else’s baby won’t stop crying, so you grab it. Shake your phone just enough, not too much, then stop dead. The burp takes care of the building.",
    link: "/super-baby-shake/",
    action: "Play the game",
    tags: ["Made for phones", "Uses the motion sensor"],
    image: "img/super-baby-shake.jpg",
    alt: "Two hands hold up a laughing cartoon baby in a temple while two monks and a golden Buddha throw up their hands in shock",
    details: [
      { title: "What you can do", text: "Ruin a living room at 3 AM, a silent commuter train, a board meeting, a wedding and a 1,200-year-old temple. The parents react badly, and the damage is added up in yen. Never shake a real baby. This one is made of mochi." },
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
    details: [
      { title: "Good to know", text: "You need the physical game to play. This is an unofficial, fan-made aid. Your progress is saved in your own browser." }
    ]
  }
];
