# Portfolio site

Plain files with no build step, served by GitHub Pages at https://wogandavid.github.io/.

## Add a game or project

1. Put a picture in the `img` folder.
2. Open `items.js`, copy one `{ ... }` block, paste it in the list and change the words.
3. Commit. The site updates in a few minutes.

The item gets a card on the home page and a page of its own, such as `/projects/super-baby-shake`, with the Play button on it. Only `title`, `summary` and `link` are required. `shots` adds more pictures to its page and `details` adds sections of text. The main picture looks best at 4:3.

Then run `node tools/pages.mjs` from this folder and commit what it writes. It makes `index.html`, `404.html` and a small file in `projects/` for each item, which gives shared links the right title and picture. Don't edit those files by hand. Until it is run, a new item's page still opens, but a shared link shows the site's name instead of the item's.

`img/preview.png` is the picture people see when the home page is shared. It shows the cards, so replace it now and then as the list grows.

## Move to your own domain

Add the domain under Settings, then Pages. Then change `HOME` in `tools/pages.mjs` and run it. Links to games on this account start with `/`, so they keep working.

The Figtree font is used under the licence in `fonts/OFL.txt`.
