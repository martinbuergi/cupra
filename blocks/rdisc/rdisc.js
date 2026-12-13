/*
 * rdisc — legal disclaimers. One row per disclaimer: an optional index cell (footnote mark)
 * and the text cell (paragraphs). Each item appears once it scrolls into view.
 * Decode tier: reconstructive (items classified by cell count).
 */

import { onScrollFrame } from '../../scripts/scroll.js';

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

function moveInto(target, nodes) {
  nodes.forEach((n) => target.append(n));
  return target;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .rdisc-item')) return;
  const rows = [...block.children];
  const items = rows.map((row) => {
    const cells = [...row.children];
    const item = el('div', 'rdisc-item');
    if (cells.length > 1) {
      item.append(moveInto(el('span', 'rdisc-index'), [...cells[0].childNodes]));
    }
    const text = cells[cells.length - 1] || row;
    item.append(moveInto(el('div', 'rdisc-text'), [...text.childNodes]));
    return item;
  });
  rows.forEach((row) => row.remove());
  block.append(...items);

  onScrollFrame({
    measure: () => items.map((item) => item.getBoundingClientRect().top < window.innerHeight * 0.9),
    mutate: (inView) => items.forEach((item, i) => {
      if (inView[i]) item.classList.add('is-in');
    }),
  });
}
