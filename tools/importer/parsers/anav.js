/* eslint-disable */
/* global WebImporter */
/**
 * anav parser (source: .anchor-nav.base-container).
 * Rows (1 cell each), as authored on Raval:
 *   1. list of #anchor links (hrefs kept as in-page fragments)
 *   2. CTAs from <ds-button href> (no <a> in the source): first = <em> secondary,
 *      last = <strong> primary
 */
const BASE = 'https://www.cupra.com';
const abs = (u) => {
  const v = (u || '').trim();
  if (v.startsWith('#')) return v;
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
  const link = (href, text) => {
    const a = make('a', text);
    a.setAttribute('href', abs(href));
    return a;
  };

  const nav = element.querySelector('ds-secondary-navigation') || element;

  // 1. anchor links
  const ul = make('ul');
  nav.querySelectorAll('a[href^="#"]').forEach((a) => {
    const label = txt(a);
    if (!label) return;
    const li = make('li');
    li.append(link(a.getAttribute('href'), label));
    ul.append(li);
  });
  if (ul.children.length) cells.push([[ul]]);

  // 2. CTAs
  const ctas = [...nav.querySelectorAll('ds-button[href], ds-link-button[href], a[href]:not([href^="#"])')]
    .filter((b) => txt(b));
  if (ctas.length) {
    cells.push([ctas.map((b, i) => {
      const p = make('p');
      const wrap = make(i === ctas.length - 1 ? 'strong' : 'em');
      wrap.append(link(b.getAttribute('href'), txt(b)));
      p.append(wrap);
      return p;
    })]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'anav', cells });
  element.replaceWith(block);
}
