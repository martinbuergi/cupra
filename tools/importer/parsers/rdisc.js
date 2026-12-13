/* eslint-disable */
/* global WebImporter */
/**
 * rdisc parser (source: div.disclaimer).
 * One row per .cmp-disclaimer__container, as authored on Raval:
 *   with an index (footnote mark): 2 cells — index | text paragraphs
 *   without index: 1 cell — text paragraphs
 * Empty / &nbsp;-only paragraphs and trailing <br>&nbsp; are dropped.
 */
const BASE = 'https://www.cupra.com';
const abs = (u) => {
  const v = (u || '').trim();
  try { return new URL(v, BASE).href; } catch (e) { return v; }
};
const txt = (n) => (n ? n.textContent.replace(/[\s ]+/g, ' ').trim() : '');

export default function parse(element, { document }) {
  const cells = [];
  const make = (tag, text) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    return n;
  };
  const para = (src) => {
    const p = make('p');
    p.innerHTML = src.innerHTML;
    // drop trailing <br> + nbsp
    while (p.lastChild && ((p.lastChild.nodeType === 3 && !p.lastChild.textContent.replace(/ /g, ' ').trim())
      || (p.lastChild.nodeType === 1 && p.lastChild.tagName === 'BR'))) {
      p.lastChild.remove();
    }
    p.querySelectorAll('b').forEach((b) => {
      const s = make('strong');
      s.append(...b.childNodes);
      b.replaceWith(s);
    });
    p.querySelectorAll('a[href]').forEach((a) => { a.href = abs(a.getAttribute('href')); });
    return p;
  };

  const containers = [...element.querySelectorAll('.cmp-disclaimer__container')];
  containers.forEach((c) => {
    const textEl = c.querySelector('.cmp-disclaimer__text') || c;
    const ps = [...textEl.querySelectorAll('p')].filter((p) => txt(p));
    const textCell = ps.length ? ps.map(para) : (txt(textEl) ? [make('p', txt(textEl))] : []);
    if (!textCell.length) return;
    const idx = txt(c.querySelector('.cmp-disclaimer__index'));
    if (idx) cells.push([idx, textCell]);
    else cells.push([textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'rdisc', cells });
  element.replaceWith(block);
}
