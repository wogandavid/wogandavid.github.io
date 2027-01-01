// Everything the site shows comes from this file.

const SITE = {
  name: "Wogan’s Sandbox",
  by: "David Wogan",  // shown beside the site name; set to "" to hide
  intro: "Games and other small projects, each one ready to try.",
  note: "" // a line at the foot of the page; "" shows nothing
};

// To add an item, copy one { ... } block, paste it in and change the words.
// The first item gets the big spot at the top. The rest appear as cards, in this order.
// Only title, summary and link are required. Put pictures in the img folder.
const ITEMS = [
  {
    title: "Waikīkī Keepsakes",
    kind: "3D game",
    year: "2026",
    summary: "An afternoon on Waikīkī Beach with a small curly dog. Collect shells and sea glass, swim with turtles, and take photos to fill a scrapbook before the sun goes down.",
    link: "/waikiki-keepsakes/",
    action: "Play the game",
    hint: "Free, in your browser, on a phone or computer.",
    image: "img/keepsakes.jpg",
    alt: "A woman and a small curly dog stand at the edge of the water, looking at an orange sunset",
    focus: "56% 40%",      // which part of the picture to keep when it is cropped
    color: "#ffb27a",      // background behind the words; choose a light colour
    extrasTitle: "A few things from the game",
    extras: [
      { image: "img/keepsakes-cowrie.png", name: "Cowrie shell" },
      { image: "img/keepsakes-glass.png", name: "Sea glass" },
      { image: "img/keepsakes-plumeria.png", name: "Plumeria" },
      { image: "img/keepsakes-shaveice.png", name: "Shave ice" },
      { image: "img/keepsakes-turtle.png", name: "Sea turtle" }
    ],
    details: [
      { title: "What you can do", text: "Snorkel over the reef, sail on a yellow catamaran, paddle an outrigger canoe and ride a wave in. Trade what you find at the beach shop, or stop for garlic shrimp. There is no rush and no set order." },
      { title: "How it was made", text: "It runs on Three.js, a tool for 3D in the browser. The coastline and buildings come from OpenStreetMap, and the shape of the land from public elevation data, drawn in a painted, cartoon style." }
    ]
  },
  {
    title: "Fleet Dice companion",
    kind: "Board game aid",
    year: "2026",
    summary: "A helper for your phone while you play Fleet: The Dice Game at the table. It walks through each round, keeps your score sheet, explains every die and building, and adds up the final scores.",
    link: "/fleet-dice/",
    action: "Open the companion",
    image: "img/fleet-dice.png",
    alt: "The companion on round 4, with a small red fishing boat sailing past a row of numbered buoys",
    color: "#a9d5df",
    details: [
      { title: "Good to know", text: "You need the physical game to play. This is an unofficial, fan-made aid. Your progress is saved in your own browser." }
    ]
  }
];
