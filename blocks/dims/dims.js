/*
 * dims — model dimensions (engine-dimensions): heading, drawing and a data box.
 * Content rows (recognised by content, any order):
 *   h2 + paragraph (section head); an image (the drawing); h3 + paragraph (box head);
 *   two-cell rows = one figure each: label | value (strong = the number, the rest = the unit);
 *   a strong link (CTA).
 * Variant `specs`: the model-specs page instance (larger subtitle and labels).
 * Scroll reveal on the head, the drawing and the box.
 * Decode tier: template-slotted, figures reconstructive.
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

function heads(cell, target, prefix) {
  [...cell.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
    const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
    target.append(moveInto(el('div', `${prefix}-${isHead ? 'title' : 'subtitle'}`), [n]));
  });
}

function figure(row) {
  const [label, value] = row.children;
  const item = el('dl', 'dims-item');
  const dt = moveInto(document.createElement('dt'), [...label.childNodes]);
  const dd = document.createElement('dd');
  [...value.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) {
      if (!n.textContent.trim()) return;
      dd.append(' ', moveInto(el('span', 'dims-unit'), [n]));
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
  const top = el('div', 'dims-top');
  const content = el('div', 'dims-content');
  const image = el('div', 'dims-image');
  const box = el('div', 'dims-box');
  const boxTop = el('div', 'dims-box-top');
  const data = el('div', 'dims-data');
  const cta = el('div', 'dims-cta');
  const rows = [...block.children];
  rows.forEach((row) => {
    const cells = [...row.children];
    if (cells.length >= 2) {
      data.append(figure(row));
      return;
    }
    const cell = cells[0] || row;
    if (cell.querySelector('picture, img')) {
      moveInto(image, [...cell.childNodes]);
      return;
    }
    if (cell.querySelector('h1, h2')) {
      heads(cell, top, 'dims');
      return;
    }
    if (cell.querySelector('h3, h4, h5, h6')) {
      heads(cell, boxTop, 'dims-box');
      return;
    }
    const links = [...cell.querySelectorAll('a[href]')];
    if (links.length) {
      links.forEach((a) => {
        a.classList.remove('button', 'primary', 'secondary', 'accent');
        cta.append(moveInto(el('div', 'btn btn-sm btn-primary'), [unitOf(a, cell)]));
      });
      return;
    }
    heads(cell, boxTop, 'dims-box');
  });
  box.append(boxTop, data);
  if (cta.children.length) box.append(cta);
  content.append(image, box);
  shell.append(top, content);
  rows.forEach((row) => row.remove());
  block.append(shell);
  reveal([top, image, box]);
}
