/*
 * dims — model dimensions (engine-dimensions): heading, drawing and a data box.
 * Content rows (recognised by content, any order):
 *   h2 + paragraph (section head); an image (the drawing); h3 + paragraph (box head);
 *   two-cell rows = one figure each: label | value (strong = the number, the rest = the unit);
 *   a strong link (CTA).
 * Variant `specs`: the model-specs page instance (larger subtitle and labels).
 * Variant `chips`: several powertrains. An h4 row opens a powertrain group (the h4 = chip label);
 *   the image and label | value rows that follow belong to it. Chips swap drawing and figures.
 *   Rows before the first h4 stay shared (always shown).
 * Scroll reveal on the head, the drawing and the box.
 * Decode tier: template-slotted, figures reconstructive.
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

function chipsBar(groups, onSelect) {
  const wrap = el('div', 'dims-chips-wrap');
  const bar = el('div', 'dims-chips', { role: 'tablist' });
  groups.forEach((g, i) => {
    const chip = el('button', 'dims-chip', {
      type: 'button', role: 'tab', 'aria-selected': String(i === 0),
    });
    chip.textContent = g.label;
    chip.addEventListener('click', () => onSelect(i));
    bar.append(chip);
  });
  // overflow arrows (ds-chips scroll-button): pointer helpers only;
  // the chips themselves stay reachable by Tab and swipe
  const arrows = ['left', 'right'].map((dir) => {
    const btn = el('button', `dims-chips-scroll dims-chips-scroll-${dir}`, {
      type: 'button', tabindex: '-1', 'aria-hidden': 'true',
    });
    btn.hidden = true;
    btn.addEventListener('click', () => {
      const step = bar.clientWidth / 2;
      bar.scrollBy({ left: dir === 'left' ? -step : step });
    });
    return btn;
  });
  const sync = () => {
    const max = bar.scrollWidth - bar.clientWidth;
    const at = Math.abs(bar.scrollLeft);
    arrows[0].hidden = !(max > 1 && at > 1);
    arrows[1].hidden = !(max > 1 && at < max - 1);
  };
  bar.addEventListener('scroll', sync, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(sync).observe(bar);
  else window.addEventListener('resize', sync);
  wrap.append(bar, ...arrows);
  return { wrap, bar };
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
  const groups = block.classList.contains('chips') ? [] : null;
  let group = null;
  const chipRow = (row) => {
    const cells = [...row.children];
    const cell = cells[0] || row;
    const h4 = cells.length < 2 && !cell.querySelector('h1, h2, h3') && cell.querySelector('h4');
    if (h4) {
      group = { label: h4.textContent.trim(), image: el('div', 'dims-panel'), data: el('div', 'dims-panel') };
      groups.push(group);
      h4.remove();
      if (cell.querySelector('picture, img')) moveInto(group.image, [...cell.childNodes]);
      return true;
    }
    if (!group) return false;
    if (cells.length >= 2) {
      group.data.append(figure(row));
      return true;
    }
    if (cell.querySelector('picture, img')) {
      moveInto(group.image, [...cell.childNodes]);
      return true;
    }
    return false;
  };
  rows.forEach((row) => {
    if (groups && chipRow(row)) return;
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
  let chips = null;
  let chipButtons = [];
  if (groups && groups.length) {
    const select = (at) => {
      groups.forEach((g, i) => {
        g.image.hidden = i !== at;
        g.data.hidden = i !== at;
      });
      chipButtons.forEach((c, i) => c.setAttribute('aria-selected', String(i === at)));
    };
    groups.forEach((g) => {
      image.append(g.image);
      data.append(g.data);
    });
    const { wrap, bar } = chipsBar(groups, select);
    chips = wrap;
    chipButtons = [...bar.children];
    select(0);
  }
  box.append(boxTop, data);
  if (cta.children.length) box.append(cta);
  content.append(image, box);
  if (chips) shell.append(top, chips, content);
  else shell.append(top, content);
  rows.forEach((row) => row.remove());
  block.append(shell);
  reveal(chips ? [top, chips, image, box] : [top, image, box]);
}
