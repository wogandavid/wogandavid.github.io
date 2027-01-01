// Draws the page from items.js. Adding an item does not need any change here.
{
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter(Boolean));
    return n;
  };

  const art = item => {
    const box = el('a', { className: 'art', href: item.link, tabIndex: -1 });
    if (item.image) {
      const img = el('img', { src: item.image, alt: item.alt || '' });
      if (item.focus) img.style.objectPosition = item.focus;
      box.append(img);
    } else box.append(el('span', { textContent: item.title }));
    return box;
  };

  const card = item => el('li', {},
    art(item),
    el('div', { className: 'words' },
      el('p', { className: 'kind', textContent: [item.kind, item.year].filter(Boolean).join(', ') }),
      el('h2', {}, el('a', { href: item.link, textContent: item.title })),
      el('p', { textContent: item.summary }),
      item.tags?.length && el('ul', { className: 'tags' }, ...item.tags.map(t => el('li', { textContent: t }))),
      item.details?.length && el('details', {}, el('summary', { textContent: 'More about this' }),
        ...item.details.map(d => el('section', {}, el('h3', { textContent: d.title }), el('p', { textContent: d.text })))),
      el('a', { className: 'go', href: item.link, textContent: item.action || 'Open' })));

  document.title = SITE.name;
  document.getElementById('site').replaceChildren(...[
    el('header', {},
      el('img', { src: 'img/icon.svg', alt: '' }),
      el('h1', { textContent: SITE.name }),
      el('p', { textContent: SITE.intro })),
    el('ul', { className: 'cards' }, ...ITEMS.map(card)),
    (SITE.by || SITE.note) && el('footer', {}, SITE.by && el('p', { textContent: 'Made by ' + SITE.by }), SITE.note && el('p', { textContent: SITE.note }))
  ].filter(Boolean));
}
