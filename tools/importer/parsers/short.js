/* eslint-disable */
/* global WebImporter */
/**
 * short parser (source: .shortcuts-links.base-container).
 * Rows (1 cell each), as authored on Raval:
 *   1. h2 heading
 *   2. list of links
 */
const BASE = 'https://www.cupra.com';
const abs = (u) => {
  const v = (u || '').trim();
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

  const h2 = txt(element.querySelector('.cmp-shortcuts-links__title'));
  if (h2) cells.push([[make('h2', h2)]]);

  const ul = make('ul');
  element.querySelectorAll('.cmp-shortcuts-links-item').forEach((item) => {
    const a = item.querySelector('a[href]');
    const label = txt(a || item);
    if (!label) return;
    const li = make('li');
    if (a) {
      const l = make('a', label);
      l.href = abs(a.getAttribute('href'));
      li.append(l);
    } else li.textContent = label;
    ul.append(li);
  });
  if (ul.children.length) cells.push([[ul]]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'short', cells });
  element.replaceWith(block);
}
