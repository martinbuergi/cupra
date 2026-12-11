/*
 * edata — engine data (engine-data + model-stats): a head and groups of figures.
 * Content rows (recognised by content, any order within a group):
 *   h2 + h3/paragraph (section head); h4 (group title, starts a group);
 *   two-cell rows = one figure each: label | value (strong = the value, the rest = the unit).
 * Scroll reveal on the head and the list.
 * Decode tier: template-slotted head, reconstructive groups (segmented on the group heading).
 */

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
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

function figure(row) {
  const [label, value] = row.children;
  const item = el('div', 'edata-item');
  const dt = moveInto(el('dt', 'edata-label'), [...label.childNodes]);
  const dd = el('dd', 'edata-display');
  /* a text-only cell arrives wrapped in one <p> by the block loader: the p moves as it is
     (display: contents), its bare text becomes the unit in place */
  const unit = (n) => {
    const span = el('span', 'edata-unit');
    n.replaceWith(span);
    span.append(n);
    return span;
  };
  [...value.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) {
      if (!n.textContent.trim()) return;
      dd.append(unit(n));
      return;
    }
    if (n.nodeName === 'P') {
      [...n.childNodes].forEach((c) => {
        if (c.nodeType === Node.TEXT_NODE && c.textContent.trim()) unit(c);
      });
    }
    dd.append(n);
  });
  item.append(dt, dd);
  return item;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .shell')) return;
  const shell = el('div', 'shell');
  const top = el('div', 'edata-top');
  const title = el('div', 'edata-title');
  const text = el('div', 'edata-text');
  const list = el('div', 'edata-list');
  let group = null;
  const newGroup = () => {
    group = el('div', 'edata-block');
    group.append(el('div', 'edata-block-title'), el('dl', 'edata-stats'));
    list.append(group);
    return group;
  };
  const rows = [...block.children];
  rows.forEach((row) => {
    const cells = [...row.children];
    if (cells.length >= 2) {
      (group || newGroup()).querySelector('.edata-stats').append(figure(row));
      return;
    }
    const cell = cells[0] || row;
    [...cell.childNodes].forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
      if (n.nodeType === Node.ELEMENT_NODE && /^H[4-6]$/.test(n.tagName)) {
        newGroup().querySelector('.edata-block-title').append(n);
        return;
      }
      if (n.nodeType === Node.ELEMENT_NODE && /^H[12]$/.test(n.tagName) && !title.children.length) {
        title.append(n);
        return;
      }
      if (group) {
        group.querySelector('.edata-block-title').append(n);
        return;
      }
      text.append(n);
    });
  });
  top.append(title);
  if (text.childNodes.length) top.append(text);
  shell.append(top, list);
  rows.forEach((row) => row.remove());
  block.append(shell);
  reveal([top, list]);
}
