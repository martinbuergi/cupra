/*
 * abt — centred slide cards with a coverflow at rest (slide-cards-center-click).
 * Content: a heading row, then one row per card: image cell | h3, paragraph, CTA (strong link).
 * The second card starts centred; a click on a side card centres it.
 * Scroll reveal on the head and the list.
 * Decode tier: reconstructive (cards classified by content).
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

const POS = ['abt-card-s0', 'abt-card-s1', 'abt-card-s4', 'abt-card-out-l', 'abt-card-out-r'];

function card(row, index, total) {
  const item = el('div', 'abt-card', { role: 'group', 'aria-label': `${index} / ${total}` });
  const cells = [...row.children];
  const mediaCell = cells.find((c) => c.querySelector('picture, img'));
  const body = cells.find((c) => c !== mediaCell) || el('div');
  if (mediaCell) item.append(moveInto(el('div', 'abt-card-image'), [...mediaCell.childNodes]));
  const content = el('div', 'abt-card-content');
  const ctas = [];
  [...body.querySelectorAll('a[href]')].forEach((a) => {
    a.classList.remove('button', 'primary', 'secondary', 'accent');
    ctas.push(moveInto(el('div', 'btn btn-md btn-primary abt-card-btn'), [unitOf(a, body)]));
  });
  [...body.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
    const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
    content.append(moveInto(el('div', isHead ? 'abt-card-title' : 'abt-card-text'), [n]));
  });
  content.append(...ctas);
  item.append(content);
  return item;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .abt-inner')) return;
  const inner = el('div', 'abt-inner');
  const top = el('div', 'abt-top');
  const list = el('div', 'abt-list');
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
        top.append(moveInto(el('div', 'abt-title'), [n]));
      });
    });
  });
  inner.append(top, list);
  rows.forEach((row) => row.remove());
  block.append(inner);

  const cards = [...list.children];
  const n = cards.length;
  let active = Math.min(1, n - 1);
  const place = () => {
    cards.forEach((c, i) => {
      const d = (i - active + n) % n;
      let pos = 'abt-card-out-l';
      if (d === 0) pos = 'abt-card-s0';
      else if (d === 1) pos = 'abt-card-s1';
      else if (d === n - 1) pos = 'abt-card-s4';
      else if (d < n / 2) pos = 'abt-card-out-r';
      c.classList.remove(...POS);
      c.classList.add(pos);
      c.classList.toggle('mod-active', d === 0);
    });
  };
  cards.forEach((c, i) => c.addEventListener('click', (e) => {
    if (i === active || e.target.closest('a')) return;
    active = i;
    place();
  }));
  place();
  reveal([top, list]);
}
