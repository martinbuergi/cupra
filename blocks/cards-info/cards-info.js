/*
 * cards-info — info cards (info-cards / extended-cards): a section head, then one row per card.
 * Head row (no image): h2 + paragraph (lede).
 * Card row: image cell | content cell with an h3, body paragraphs and a link (the arrow CTA).
 * Small screens: horizontal swipe row with dots; wider screens: two-up grid.
 * Scroll reveal on the head and the list.
 * Decode tier: reconstructive (cards classified by content).
 */

import { reveal } from '../../scripts/scroll.js';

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

function unitOf(node, cell) {
  let n = node;
  while (n.parentElement && n.parentElement !== cell) n = n.parentElement;
  return n;
}

/* ds-link-button: label + arrow icon, built from the authored link */
function arrowLink(a, cell) {
  const unit = unitOf(a, cell);
  const link = el('a', 'link-btn cards-info-link', { href: a.getAttribute('href') });
  if (a.title) link.title = a.title;
  link.append(
    moveInto(el('span', 'link-btn-label'), [...a.childNodes]),
    el('span', 'cards-info-arrow', { 'aria-hidden': 'true' }),
  );
  unit.remove();
  return link;
}

function card(row, index, total) {
  const article = el('article', 'cards-info-card', { role: 'group', 'aria-label': `${index} / ${total}` });
  const cells = [...row.children];
  const mediaCell = cells.find((c) => c.querySelector('picture, img'));
  const body = cells.find((c) => c !== mediaCell) || el('div');
  if (mediaCell) article.append(moveInto(el('div', 'cards-info-image'), [...mediaCell.childNodes]));
  const content = el('div', 'cards-info-content');
  const cta = el('div', 'cards-info-cta');
  [...body.querySelectorAll('a[href]')].filter((a) => !a.closest('h1, h2, h3, h4, h5, h6'))
    .forEach((a) => cta.append(arrowLink(a, body)));
  [...body.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
    const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
    content.append(moveInto(el('div', isHead ? 'cards-info-title' : 'cards-info-text'), [n]));
  });
  if (cta.children.length) content.append(cta);
  article.append(content);
  return article;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .shell')) return;
  const shell = el('div', 'shell');
  const top = el('div', 'cards-info-top');
  const list = el('div', 'cards-info-list');
  const rows = [...block.children];
  const cardRows = rows.filter((r) => r.querySelector('picture, img'));
  rows.forEach((row) => {
    if (cardRows.includes(row)) {
      list.append(card(row, cardRows.indexOf(row) + 1, cardRows.length));
      return;
    }
    [...row.children].forEach((cell) => {
      [...cell.childNodes].forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
        const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
        top.append(moveInto(el('div', isHead ? 'cards-info-heading' : 'cards-info-lede'), [n]));
      });
    });
  });
  const dots = el('div', 'cards-info-dots', { 'aria-hidden': 'true' });
  cardRows.forEach((_, i) => dots.append(el('span', i === 0 ? 'is-active' : '')));
  if (top.children.length) shell.append(top);
  shell.append(list);
  if (cardRows.length > 1) shell.append(dots);
  rows.forEach((row) => row.remove());
  block.append(shell);

  const cards = [...list.children];
  const sync = () => {
    const x = list.scrollLeft;
    let at = 0;
    cards.forEach((c, i) => {
      if (c.offsetLeft - list.offsetLeft - 1 <= x + c.offsetWidth / 2) at = i;
    });
    if (x <= 0) at = 0;
    [...dots.children].forEach((d, i) => d.classList.toggle('is-active', i === at));
  };
  list.addEventListener('scroll', sync, { passive: true });
  /* reduced motion: content stays in its final, visible state */
  if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    reveal(top.children.length ? [top, list] : [list]);
  }
}
