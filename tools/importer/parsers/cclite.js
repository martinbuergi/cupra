/* eslint-disable */
/* global WebImporter */
/**
 * cclite parser (source: .cc-lite.base-container).
 * Rows (one cell each), as authored on Raval:
 *   1. h2 eyebrow, h2 title, paragraph
 *   2. car image desktop (<picture> source >= 1016px), car image mobile (fallback <img>)
 *   3. colours picker: h3 + list of (swatch image, option name, optional <em> type)
 *   4. wheels picker: same
 *   5. strong CTA link
 * Option names/types are read from ds-picker-item data-text / data-disclaimer.
 */
const BASE = 'https://www.cupra.com';
const abs = (u) => {
  const v = (u || '').trim().split(/\s+/)[0].replace(/,+$/, '');
  try { return new URL(v, BASE).href; } catch (e) { return v; }
};
const txt = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const cells = [];
  const make = (tag, text) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    return n;
  };
  const image = (src, alt) => {
    const img = make('img');
    img.src = abs(src);
    img.alt = clean(alt);
    return img;
  };
  const absLinks = (root) => {
    root.querySelectorAll('a[href]').forEach((a) => { a.href = abs(a.getAttribute('href')); });
    return root;
  };

  // 1. texts
  const head = [];
  const pre = txt(element.querySelector('.cmp-cc-lite__pretitle h2, .cmp-cc-lite__pretitle'));
  const title = txt(element.querySelector('.cmp-cc-lite__title h2, .cmp-cc-lite__title'));
  if (pre) head.push(make('h2', pre));
  if (title) head.push(make('h2', title));
  element.querySelectorAll('.cmp-cc-lite__text p').forEach((p) => {
    if (!txt(p)) return;
    const np = make('p');
    np.innerHTML = p.innerHTML;
    head.push(absLinks(np));
  });
  if (head.length) cells.push([head]);

  // 2. car images (desktop source, mobile fallback)
  const pic = element.querySelector('.cmp-cc-lite__image picture');
  if (pic) {
    const fallback = pic.querySelector('img');
    const alt = fallback ? fallback.getAttribute('alt') : '';
    const imgs = [];
    const source = pic.querySelector('source');
    const desk = source && (source.getAttribute('src') || source.getAttribute('srcset'));
    if (desk) imgs.push(image(desk, alt));
    if (fallback && fallback.getAttribute('src')) {
      const mob = image(fallback.getAttribute('src'), alt);
      if (!imgs.length || imgs[0].src !== mob.src) imgs.push(mob);
    }
    if (imgs.length) {
      cells.push([imgs.map((img) => {
        const p = make('p');
        p.append(img);
        return p;
      })]);
    }
  }

  // 3./4. pickers
  element.querySelectorAll('.cmp-cc-lite-pickers-block').forEach((pb) => {
    const h = txt(pb.querySelector('.cmp-cc-lite-pickers-block__title h3, .cmp-cc-lite-pickers-block__title'));
    const ul = make('ul');
    pb.querySelectorAll('.cmp-cc-lite-pickers-block__item').forEach((li) => {
      const item = li.querySelector('ds-picker-item') || li;
      const sw = li.querySelector('img');
      const name = clean(item.getAttribute('data-text') || item.getAttribute('aria-label'))
        || (sw ? clean(sw.getAttribute('alt')) : '');
      const type = clean(item.getAttribute('data-disclaimer'));
      const nli = make('li');
      if (sw) nli.append(image(sw.getAttribute('src'), sw.getAttribute('alt')));
      nli.append(document.createTextNode(name));
      if (type) nli.append(document.createTextNode(' '), make('em', type));
      ul.append(nli);
    });
    const cell = [];
    if (h) cell.push(make('h3', h.replace(/\s+([²³¹⁰-⁹])/g, '$1')));
    if (ul.children.length) cell.push(ul);
    if (cell.length) cells.push([cell]);
  });

  // 5. CTA
  const cta = element.querySelector('.cmp-cc-lite-pickers__bottom a[href], .cmp-cc-lite .cta a[href]');
  if (cta) {
    const p = make('p');
    const s = make('strong');
    const a = make('a', txt(cta));
    a.href = abs(cta.getAttribute('href'));
    s.append(a);
    p.append(s);
    cells.push([[p]]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cclite', cells });
  element.replaceWith(block);
}
