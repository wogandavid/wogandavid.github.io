# Portfolio site

Plain files with no build step, served by GitHub Pages at https://wogandavid.github.io/.

## Add a game or project

1. Put a picture in the `img` folder.
2. Open `items.js`, copy one `{ ... }` block, paste it in the list and change the words.
3. Commit. The site updates in a few minutes.

Only `title`, `summary` and `link` are required. Every item gets the same kind of card, in the order of the list. Pictures look best at 4:3.

If you change the site name, change it in `items.js` and in the title lines of `index.html`.

`img/preview.png` is the picture people see when the site is shared. It shows the cards, so replace it now and then as the list grows.

## Move to your own domain

Add the domain under Settings, then Pages. Then change the two `wogandavid.github.io` addresses in the head of `index.html`. Links to games on this account start with `/`, so they keep working.

The Figtree font is used under the licence in `fonts/OFL.txt`.
