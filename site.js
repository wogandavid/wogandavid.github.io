// Draws the home page and each item's own page from items.js. Adding an item does not need any change here.
{
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter(Boolean));
    return n;
  };
  const file = path => /^(https?:)?\//.test(path) ? path : '/' + path;
  const url = item => '/projects/' + pageOf(item);

  const art = (item, alt) => {
    const box = el('div', { className: 'art' });
    if (item.image) {
      const img = el('img', { src: file(item.image), alt });
      if (item.focus) img.style.objectPosition = item.focus;
      box.append(img);
    } else box.append(el('span', { textContent: item.title }));
    return box;
  };
  const kind = item => el('p', { className: 'kind', textContent: [item.kind, item.year].filter(Boolean).join(', ') });
  const tags = item => item.tags?.length && el('ul', { className: 'tags' }, ...item.tags.map(t => el('li', { textContent: t })));

  // the link in the title covers the whole card
  const card = item => el('li', {},
    art(item, item.alt || ''),
    el('div', { className: 'words' },
      kind(item),
      el('h2', {}, el('a', { href: url(item), textContent: item.title })),
      el('p', { textContent: item.summary }),
      tags(item)));

  const home = () => [
    el('header', {},
      el('img', { src: '/img/icon.svg', alt: '' }),
      el('h1', { textContent: SITE.name }),
      el('p', { textContent: SITE.intro })),
    el('ul', { className: 'cards' }, ...ITEMS.map(card))
  ];

  const top = () => el('nav', {}, el('a', { href: '/' }, el('img', { src: '/img/icon.svg', alt: '' }), SITE.name), el('a', { href: '/', textContent: 'All projects' }));

  const page = item => {
    const others = ITEMS.filter(x => x !== item);
    return [
      top(),
      el('article', {},
        el('div', { className: 'lead' },
          art(item, item.alt || ''),
          el('div', { className: 'words' },
            kind(item),
            el('h1', { textContent: item.title }),
            el('p', { className: 'summary', textContent: item.summary }),
            el('a', { className: 'go', href: item.link, textContent: item.action || 'Open' }),
            tags(item))),
        item.shots?.length && el('ul', { className: 'shots' }, ...item.shots.map(s => el('li', {}, el('img', { src: file(s.image), alt: s.alt || '', loading: 'lazy' })))),
        item.details?.length && el('div', { className: 'details' }, ...item.details.map(d =>
          el('section', {}, el('h2', { textContent: d.title }), el('p', { textContent: d.text }))))),
      others.length && el('section', { className: 'more' },
        el('h2', { textContent: 'More projects' }),
        el('ul', {}, ...others.map(x => el('li', {}, art(x, ''), el('h3', {}, el('a', { href: url(x), textContent: x.title }))))))
    ];
  };

  const lost = () => [top(), el('div', { className: 'lost' },
    el('h1', { textContent: 'There’s nothing at this address' }),
    el('p', { textContent: 'The project may have moved.' }),
    el('a', { className: 'go', href: '/', textContent: 'See all projects' }))];

  const path = location.pathname.replace(/\.html$|\/$/g, '');
  const item = ITEMS.find(x => url(x) === path);
  const isHome = path === '' || path === '/index';
  document.title = item ? item.title : isHome ? SITE.name : 'Nothing here';
  document.getElementById('site').replaceChildren(...[
    ...(item ? page(item) : isHome ? home() : lost()),
    (SITE.by || SITE.note) && el('footer', {}, SITE.by && el('p', { textContent: 'Made by ' + SITE.by }), SITE.note && el('p', { textContent: SITE.note }))
  ].filter(Boolean));
}
