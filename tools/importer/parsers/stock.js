/* eslint-disable */
/* global WebImporter */
/**
 * stock parser (source: .car-stock-search.base-container).
 * Rows, as authored on content/es-es/index (stock block):
 *   1. h2 title + lede paragraph
 *   2. cover car image
 *   3. filters: per ds-select a label paragraph followed by a list of its options
 *   4. CTA: <strong> link (the source repeats the button for mobile — emitted once)
 *   5. stock count paragraph
 */
const BASE = 'https://www.cupra.com';
const abs = (u) => {
  const v = (u || '').trim().split(/\s+/)[0].replace(/,+$/, '');
  try { return new URL(v, BASE).href; } catch (e) { return v; }
};
const txt = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');

export default function parse(element, { document }) {
  const cells = [];
  const make = (tag, text) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    return n;
  };

  // 1. head
  const head = [];
  const h2 = txt(element.querySelector('.cmp-car-stock-search__title'));
  if (h2) head.push(make('h2', h2));
  element.querySelectorAll('.cmp-car-stock-search__text p').forEach((p) => {
    if (txt(p)) head.push(make('p', txt(p)));
  });
  if (head.length) cells.push([head]);

  // 2. cover
  const srcImg = element.querySelector('.cmp-car-stock-search__image img');
  if (srcImg) {
    const img = make('img');
    img.src = abs(srcImg.getAttribute('src'));
    img.alt = (srcImg.getAttribute('alt') || '').trim();
    const p = make('p');
    p.append(img);
    cells.push([[p]]);
  }

  // 3. filters
  // The stock API fills the options in the importer browser's language (en-US); on Spanish pages
  // show the labels the page itself shows.
  const lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
  const ES = {
    all: 'Todos', diesel: 'Diésel', electric: 'Eléctrico', gas: 'Gasolina', petrol: 'Gasolina',
    'plug-in hybrid (gas/electric)': 'Híbrido', hybrid: 'Híbrido', new: 'Nuevo', used: 'Ocasión',
  };
  const localize = (o) => (lang.startsWith('es') ? ES[o.toLowerCase()] || o : o);
  const filters = [];
  element.querySelectorAll('.cmp-car-stock-search__filters ds-select').forEach((sel) => {
    const label = txt(sel.querySelector('label')) || sel.getAttribute('label') || '';
    const opts = [...new Set([...sel.querySelectorAll('option')].map(txt).filter(Boolean).map(localize))];
    if (!label && !opts.length) return;
    if (label) filters.push(make('p', label));
    if (opts.length) {
      const ul = make('ul');
      opts.forEach((o) => ul.append(make('li', o)));
      filters.push(ul);
    }
  });
  if (filters.length) cells.push([filters]);

  // 4. CTA (deduplicated)
  const seen = new Set();
  const ctaCell = [];
  element.querySelectorAll('.cmp-car-stock-search__button a[href], a.cmp-car-stock-search__button[href]').forEach((a) => {
    const href = abs(a.getAttribute('href'));
    const label = txt(a);
    if (!label || seen.has(`${href}|${label}`)) return;
    seen.add(`${href}|${label}`);
    const p = make('p');
    const s = make('strong');
    const l = make('a', label);
    l.href = href;
    s.append(l);
    p.append(s);
    ctaCell.push(p);
  });
  if (ctaCell.length) cells.push([ctaCell]);

  // 5. stock count
  const count = txt(element.querySelector('.cmp-car-stock-search__available-cars'));
  if (count) cells.push([[make('p', count)]]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'stock', cells });
  element.replaceWith(block);
}
