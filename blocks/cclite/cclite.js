/*
 * cclite — pinned colour / wheel picker (cc-lite) over a decorative backdrop.
 * Content rows (recognised by content):
 *   texts: h2 eyebrow (first h2), h2 title (second h2), paragraph;
 *   car image: one or two images (first = desktop >= 1016px, second = small screens);
 *   pickers: an h3 plus a list — each item a swatch image, the option name and an optional
 *   em option type; the first item starts selected;
 *   CTA: a strong link.
 * Behaviour: pinned (fixed) between the block top and its end on desktop; a click on a
 * swatch selects it and shows its name.
 * Decode tier: template-slotted.
 */

import { onScrollFrame } from '../../scripts/scroll.js';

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

function picker(cell) {
  const pick = el('div', 'pick');
  const heading = cell.querySelector('h2, h3, h4, h5, h6');
  const list = cell.querySelector('ul, ol');
  if (heading) pick.append(moveInto(el('div', 'pick-title'), [heading]));
  const fs = el('fieldset', 'pick-fs');
  pick.append(fs);
  if (list) {
    const options = moveInto(el('div', 'pick-options'), [list]);
    fs.append(options);
    const items = [...list.children];
    // aria-selected is not allowed on a plain <li>: mark the selected swatch button as pressed
    const select = (li) => items.forEach((it) => {
      it.classList.toggle('is-selected', it === li);
      it.querySelector('.pick-btn')?.setAttribute('aria-pressed', String(it === li));
    });
    items.forEach((li) => {
      const media = li.querySelector('picture') || li.querySelector('img');
      const rest = [...li.childNodes].filter((n) => n !== media);
      const label = moveInto(el('span', 'pick-label'), rest);
      const name = label.textContent.replace(label.querySelector('em')?.textContent || '', '');
      const swatch = el('span', 'pick-btn', {
        role: 'button', tabindex: '0', 'aria-label': name.trim(),
      });
      if (media) swatch.append(media);
      li.append(swatch, label);
      swatch.addEventListener('click', () => select(li));
      swatch.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select(li);
        }
      });
    });
    if (items.length) select(items[0]);
  }
  pick.append(el('div', 'pick-selected', { 'aria-hidden': 'true' }));
  return pick;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .cclite-stage')) return;
  const stage = el('div', 'cclite-stage');
  const container = el('div', 'shell cclite-inner');
  const info = el('div', 'cclite-info');
  const texts = el('div', 'cclite-texts');
  const image = el('div', 'cclite-image');
  const pickers = el('div', 'cclite-pickers');
  const bottom = el('div', 'cclite-bottom');
  const rows = [...block.children];

  rows.forEach((row) => {
    const cell = row.firstElementChild || row;
    if (cell.querySelector('ul, ol')) {
      pickers.append(picker(cell));
      return;
    }
    const pics = [...cell.querySelectorAll('picture')];
    if (pics.length || cell.querySelector('img')) {
      const units = pics.length ? pics.map((p) => unitOf(p, cell)) : [...cell.childNodes];
      units.forEach((u, i) => {
        const look = units.length > 1 && i === 0 ? 'cclite-img-desktop' : 'cclite-img-mobile';
        image.append(moveInto(el('div', units.length > 1 ? look : 'cclite-img'), [u]));
      });
      return;
    }
    const link = cell.querySelector('a[href]');
    if (link && !cell.querySelector('h1, h2, h3')) {
      [...cell.querySelectorAll('a[href]')].forEach((a) => {
        a.classList.remove('button', 'primary', 'secondary', 'accent');
        bottom.append(moveInto(el('div', 'btn btn-primary btn-block'), [unitOf(a, cell)]));
      });
      return;
    }
    const heads = [...cell.querySelectorAll(':scope > h2, :scope > h3')];
    [...cell.childNodes].forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
      let cls = 'cclite-text';
      if (heads.includes(n)) {
        cls = heads.length > 1 && n === heads[0] ? 'cclite-pretitle' : 'cclite-title';
      }
      texts.append(moveInto(el('div', cls), [n]));
    });
  });

  info.append(texts, image);
  if (bottom.children.length) pickers.append(bottom);
  container.append(info, pickers);
  stage.append(container);
  rows.forEach((row) => row.remove());
  block.append(stage);

  // pin: fixed between the block top and (block bottom - stage height), like ScrollTrigger pin
  const desktop = window.matchMedia('(width >= 1024px)');
  onScrollFrame({
    measure: () => {
      const start = block.getBoundingClientRect().top + window.scrollY;
      return {
        start, end: start + block.offsetHeight - stage.offsetHeight, y: window.scrollY,
      };
    },
    mutate: ({ start, end, y }) => {
      const on = desktop.matches;
      stage.classList.toggle('is-pinned', on && y > start && y < end);
      stage.classList.toggle('is-pinned-end', on && y >= end && end > start);
    },
  });
}
