# Super Baby Shake (超!赤ちゃんゆらし)

A phone game. Somebody else’s baby won’t stop crying, so you snatch it. Shake just hard enough to fill the burp, stop dead, and let the burp flatten the building. Played at https://wogandavid.github.io/super-baby-shake/.

Plain files with no build step.

- `index.html`: page, menus and styles
- `game.js`: input, rules, sound, camera and on-screen lettering. Difficulty for each stage is in `stages`; how springy the meter feels is in `SP`.
- `world.js`: the five rooms and the baby
- `people.js`, `c/`: the bystanders
- `props.json`, `t/`: props and textures
- `lib/`: three.js r186
- `tools/`: the scripts that prepared the characters and props. They are kept for reference, and their paths need changing before they run again.

To try it locally, run `python3 -m http.server` in this folder. Phones only share the motion sensor with https pages, so drag the baby when testing locally.

Credits are in `CREDITS.txt`.
