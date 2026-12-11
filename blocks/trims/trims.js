/*
 * trims — versions table (trim-table): a heading row, then one row per version card.
 * Card row: image cell | content cell with an h3 (name, optionally linked), a tagline paragraph,
 * a first list (tags) and a last list (key features), then the CTAs
 * (em link = secondary, strong link = primary).
 * Small screens: horizontal list with arrows and dots. Scroll reveal on the head and the list.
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

function card(row, index, total) {
  const article = el('article', 'trim', { role: 'group', 'aria-label': `${index} / ${total}` });
  const cells = [...row.children];
  const mediaCell = cells.find((c) => c.querySelector('picture, img'));
  const body = cells.find((c) => c !== mediaCell) || el('div');
  if (mediaCell) article.append(moveInto(el('div', 'trim-image'), [...mediaCell.childNodes]));
  const content = el('div', 'trim-content');
  const header = el('div', 'trim-header');
  const intro = el('div', 'trim-intro');
  const ctas = el('div', 'trim-ctas');
  const lists = [...body.querySelectorAll(':scope > ul, :scope > ol')];
  const tags = lists.length > 1 ? lists[0] : null;
  const info = lists.length ? lists[lists.length - 1] : null;
  [...body.querySelectorAll('a[href]')].filter((a) => !a.closest('h1, h2, h3, h4, li'))
    .forEach((a) => {
      const primary = a.classList.contains('primary') || (!a.classList.contains('secondary')
        && !a.closest('em'));
      a.classList.remove('button', 'primary', 'secondary', 'accent');
      const look = primary ? 'btn-primary' : 'btn-secondary';
      ctas.append(moveInto(el('div', `btn btn-md ${look} trim-cta`), [unitOf(a, body)]));
    });
  [...body.childNodes].forEach((n) => {
    if (n === tags || n === info) return;
    if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
    const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
    intro.append(moveInto(el('div', isHead ? 'trim-title' : 'trim-subtitle'), [n]));
  });
  header.append(intro, el('div', 'trim-prices'));
  if (tags) header.append(moveInto(el('div', 'trim-tags'), [tags]));
  content.append(header);
  if (info) content.append(moveInto(el('div', 'trim-info'), [info]));
  if (ctas.children.length) content.append(ctas);
  article.append(content);
  return article;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .shell')) return;
  const shell = el('div', 'shell');
  const top = el('div', 'trims-top');
  const list = el('div', 'trims-list');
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
        top.append(moveInto(el('div', isHead ? 'trims-title' : 'trims-subtitle'), [n]));
      });
    });
  });
  const prev = el('div', 'trims-nav trims-nav-prev', { role: 'button', 'aria-label': 'Previous slide' });
  const next = el('div', 'trims-nav trims-nav-next', { role: 'button', 'aria-label': 'Next slide' });
  const dots = el('div', 'trims-dots', { 'aria-hidden': 'true' });
  cardRows.forEach((_, i) => dots.append(el('span', i === 0 ? 'is-active' : '')));
  shell.append(top, list, prev, next, dots);
  rows.forEach((row) => row.remove());
  block.append(shell);

  const cards = [...list.children];
  const current = () => {
    const x = list.scrollLeft;
    let at = 0;
    cards.forEach((c, i) => {
      if (c.offsetLeft - list.offsetLeft - 1 <= x + c.offsetWidth / 2) at = i;
    });
    return x <= 0 ? 0 : at;
  };
  const sync = () => {
    const at = current();
    [...dots.children].forEach((d, i) => d.classList.toggle('is-active', i === at));
    prev.classList.toggle('is-visible', at > 0);
    next.classList.toggle('is-hidden', at >= cards.length - 1);
  };
  const go = (step) => {
    const target = cards[Math.max(0, Math.min(cards.length - 1, current() + step))];
    if (target) list.scrollTo({ left: target.offsetLeft - list.offsetLeft, behavior: 'smooth' });
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  list.addEventListener('scroll', sync, { passive: true });
  reveal([top, list]);
}
