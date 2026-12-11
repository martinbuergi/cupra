/*
 * esum — engine summary: section head, image, text and a stats box (engine-summary).
 * Content rows (recognised by content, any order):
 *   h2 + paragraph (section head); an image; h3 + paragraph (info);
 *   a lower heading alone (stats box title, e.g. h5);
 *   two-cell rows = one stat each: label | value (strong = the number, the rest = the unit);
 *   links (CTAs).
 * Scroll reveal on the head, the image and the info column.
 * Decode tier: template-slotted, stats reconstructive.
 */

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

function reveal(nodes) {
  nodes.forEach((n) => n.setAttribute('data-reveal', ''));
  const run = () => {
    const line = window.innerHeight * 0.9;
    nodes.forEach((n) => {
      const r = n.getBoundingClientRect();
      const top = r.top - (parseFloat(n.dataset.ry) || 0);
      const p = Math.min(1, Math.max(0, (line - top) / Math.max(1, r.height)));
      const e = 1 - (1 - p) * (1 - p);
      const y = 20 * (1 - e);
      n.dataset.ry = String(y);
      n.style.opacity = String(e);
      n.style.visibility = e > 0 ? 'visible' : 'hidden';
      n.style.transform = y ? `translateY(${y}px)` : '';
    });
  };
  window.addEventListener('scroll', run, { passive: true });
  window.addEventListener('resize', run);
  window.addEventListener('load', run);
  run();
}

function parts(cell, target, prefix) {
  [...cell.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
    const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
    target.append(moveInto(el('div', `${prefix}-${isHead ? 'title' : 'text'}`), [n]));
  });
}

function stat(row) {
  const [label, value] = row.children;
  const item = el('div', 'stat');
  const dt = moveInto(el('dt', 'stat-title'), [...label.childNodes]);
  const dd = el('dd', 'stat-display');
  [...value.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) {
      if (!n.textContent.trim()) return;
      dd.append(moveInto(el('span', 'stat-unit'), [n]));
      return;
    }
    dd.append(n);
  });
  item.append(dt, dd);
  return item;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .shell')) return;
  const shell = el('div', 'shell');
  const top = el('div', 'esum-top');
  const content = el('div', 'esum-content');
  const image = el('div', 'esum-image');
  const info = el('div', 'esum-info');
  const box = el('div', 'esum-box');
  const stats = el('dl', 'esum-stats');
  const ctas = el('div', 'esum-ctas');
  const rows = [...block.children];
  rows.forEach((row) => {
    const cells = [...row.children];
    if (cells.length >= 2) {
      stats.append(stat(row));
      return;
    }
    const cell = cells[0] || row;
    if (cell.querySelector('picture, img')) {
      moveInto(image, [...cell.childNodes]);
      return;
    }
    if (cell.querySelector('h1, h2')) {
      parts(cell, top, 'esum');
      return;
    }
    const links = [...cell.querySelectorAll('a[href]')];
    if (links.length && !cell.querySelector('h3, h4, h5, h6')) {
      links.forEach((a) => {
        a.classList.remove('button', 'primary', 'secondary', 'accent');
        ctas.append(moveInto(el('div', 'btn btn-md btn-primary'), [unitOf(a, cell)]));
      });
      return;
    }
    const onlyHead = cell.children.length === 1 && /^H[3-6]$/.test(cell.firstElementChild.tagName)
      && info.children.length;
    if (onlyHead) {
      box.append(moveInto(el('div', 'esum-box-title'), [...cell.childNodes]));
      return;
    }
    parts(cell, info, 'esum-info');
  });
  box.append(stats);
  info.append(box);
  if (ctas.children.length) info.append(ctas);
  content.append(image, info);
  shell.append(top, content);
  rows.forEach((row) => row.remove());
  block.append(shell);
  reveal([top, image, info]);
}
