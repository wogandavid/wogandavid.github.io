// Writes projects/*.html and 404.html from items.js, so that a shared link shows the right title and picture.
// Run from the top folder after changing items.js:  node tools/pages.mjs
import fs from 'fs';
const { SITE, ITEMS, pageOf } = new Function(fs.readFileSync('items.js', 'utf8') + ';return { SITE, ITEMS, pageOf }')();
const HOME = 'https://wogandavid.github.io'; // change this when the site moves to its own domain
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const html = (title, text, image, url) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(text)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(text)}">
<meta property="og:image" content="${HOME}/${image}">
<meta name="twitter:card" content="summary_large_image">
${url ? `<meta property="og:url" content="${HOME}${url}">\n` : ''}<link rel="icon" href="/img/icon.svg">
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main id="site"><noscript><p style="padding:24px">This page needs JavaScript to show its projects.</p></noscript></main>
<script src="/items.js"></script>
<script src="/site.js"></script>
</body>
</html>
`;
fs.mkdirSync('projects', { recursive: true });
const want = ITEMS.map(i => pageOf(i) + '.html');
if (new Set(want).size < want.length) throw new Error('Two items have the same page address.');
for (const f of fs.readdirSync('projects')) if (!want.includes(f)) console.log('No longer in items.js: projects/' + f);
for (const i of ITEMS) fs.writeFileSync(`projects/${pageOf(i)}.html`, html(i.title, i.summary, i.image || 'img/preview.png', '/projects/' + pageOf(i)));
fs.writeFileSync('index.html', html(SITE.name, SITE.intro, 'img/preview.png', '/'));
fs.writeFileSync('404.html', html(SITE.name, SITE.intro, 'img/preview.png')); // also draws an item whose page has not been written yet
console.log(want.join('\n'));
