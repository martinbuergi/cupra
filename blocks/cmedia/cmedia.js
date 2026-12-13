/*
 * cmedia — content + media (media left): image cell | h2, paragraphs and CTA links.
 * Variant `right`: media on the right (CSS only).
 * Scroll reveal on the text column.
 * Decode tier: template-slotted.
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

export default function decorate(block) {
  if (block.querySelector(':scope > .cmedia-info')) return;
  const media = el('div', 'cmedia-media');
  const info = el('div', 'cmedia-info');
  const title = el('div', 'cmedia-title');
  const text = el('div', 'cmedia-text');
  const buttons = el('div', 'cmedia-buttons');
  const rows = [...block.children];
  rows.forEach((row) => {
    [...row.children].forEach((cell) => {
      if (cell.querySelector('picture, img') && !cell.querySelector('h1, h2, h3, p a')) {
        moveInto(media, [...cell.childNodes]);
        return;
      }
      [...cell.querySelectorAll('a[href]')].forEach((a) => {
        const primary = a.classList.contains('primary') || (!a.classList.contains('secondary')
          && !a.closest('em'));
        a.classList.remove('button', 'primary', 'secondary', 'accent');
        const look = primary ? 'btn-primary' : 'btn-secondary';
        buttons.append(moveInto(el('div', `btn btn-sm ${look}`), [unitOf(a, cell)]));
      });
      [...cell.childNodes].forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
        const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
        (isHead ? title : text).append(n);
      });
    });
  });
  if (title.childNodes.length) info.append(title);
  if (text.childNodes.length) info.append(text);
  if (buttons.children.length) info.append(buttons);
  rows.forEach((row) => row.remove());
  block.append(media, info);
  reveal([info]);
}
