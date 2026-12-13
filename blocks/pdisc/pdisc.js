/*
 * pdisc — page disclaimers (content-fragment disclaimer): legal paragraphs, revealed on scroll.
 * Content: one or more rows of paragraphs.
 * Decode tier: template-slotted.
 */

import { reveal } from '../../scripts/scroll.js';

export default function decorate(block) {
  if (block.querySelector(':scope > .pdisc-container')) return;
  const container = document.createElement('div');
  container.className = 'pdisc-container';
  const rows = [...block.children];
  rows.forEach((row) => {
    [...row.children].forEach((cell) => {
      [...cell.childNodes].forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
        container.append(n);
      });
    });
  });
  rows.forEach((row) => row.remove());
  block.append(container);
  reveal([container]);
}
