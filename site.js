// Draws the page from items.js. Adding an item does not need any change here.
{
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter(Boolean));
    return n;
  };
  const picture = (item, cls) => {
    if (!item.image) return null;
    const img = el('img', { src: item.image, alt: item.alt || '', className: cls });
    if (item.focus) img.style.objectPosition = item.focus;
    return img;
  };
  const label = item => {
    const words = [item.kind, item.year].filter(Boolean).join(', ');
    return words && el('p', { className: 'kind', textContent: words });
  };
  const notes = item => (item.details || []).map(d =>
    el('section', {}, el('h3', { textContent: d.title }), el('p', { textContent: d.text })));

  const feature = item => {
    const words = el('div', { className: 'words' },
      label(item),
      el('h2', { textContent: item.title }),
      el('p', { className: 'summary', textContent: item.summary }),
      el('a', { className: 'go', href: item.link, textContent: item.action || 'Open' }),
      item.hint && el('p', { className: 'hint', textContent: item.hint }));
    const top = el('article', { className: 'feature' }, words, picture(item, 'shot'));
    if (item.color) top.style.setProperty('--field', item.color);
    const out = [top];
    if (item.extras?.length) out.push(el('section', { className: 'extras' },
      el('h3', { textContent: item.extrasTitle || 'More pictures' }),
      el('ul', {}, ...item.extras.map(x => el('li', {}, el('img', { src: x.image, alt: '' }), x.name)))));
    if (item.details?.length) out.push(el('div', { className: 'notes' }, ...notes(item)));
    return out;
  };

  const card = item => {
    const c = el('li', {},
      picture(item, 'thumb') || el('div', { className: 'thumb' }),
      label(item),
      el('h3', { textContent: item.title }),
      el('p', { textContent: item.summary }),
      item.details?.length && el('details', {}, el('summary', { textContent: 'More about this' }), ...notes(item)),
      el('a', { className: 'go', href: item.link, textContent: item.action || 'Open' }));
    if (item.color) c.style.setProperty('--field', item.color);
    return c;
  };

  const [first, ...rest] = ITEMS;
  document.title = SITE.name;
  document.getElementById('site').replaceChildren(...[
    el('header', {}, el('h1', { textContent: SITE.name }, SITE.by && el('span', { textContent: 'by ' + SITE.by })), el('p', { textContent: SITE.intro })),
    ...(first ? feature(first) : []),
    rest.length && el('section', { className: 'more' }, el('h2', { textContent: 'More projects' }), el('ul', {}, ...rest.map(card))),
    SITE.note && el('footer', { textContent: SITE.note })
  ].filter(Boolean));
}
