/*
 * short — shortcut links (shortcuts-links): a heading and a list of links, each with an arrow.
 * Content: a row with the heading, a row with the list of links (any order).
 * Variant `specs`: the model-specs page instance (lighter links below 1024px).
 * Scroll reveal on the heading and the list.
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

const ARROW = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path '
  + 'fill-rule="evenodd" clip-rule="evenodd" d="M20.8536 11.6465C21.0488 11.8417 21.0488 12.1583 '
  + '20.8536 12.3536L14.3536 18.8536L13.6465 18.1465L19.2929 12.5L3 12.5L3 11.5L19.2929 11.5L13.6465 '
  + '5.85356L14.3536 5.14645L20.8536 11.6465Z"/></svg>';

export default function decorate(block) {
  if (block.querySelector(':scope > .shell')) return;
  const shell = el('div', 'shell short-inner');
  const title = el('div', 'short-title');
  const list = el('div', 'short-list');
  const rows = [...block.children];
  rows.forEach((row) => {
    [...row.children].forEach((cell) => {
      const ul = cell.querySelector('ul, ol');
      if (ul) {
        list.append(ul);
        return;
      }
      moveInto(title, [...cell.childNodes]);
    });
  });
  list.querySelectorAll('li > a[href]').forEach((a) => {
    if (a.querySelector('.short-icon')) return;
    const icon = el('span', 'short-icon');
    icon.innerHTML = ARROW;
    a.append(icon);
  });
  shell.append(title, list);
  rows.forEach((row) => row.remove());
  block.append(shell);
  reveal([title, list]);
}
