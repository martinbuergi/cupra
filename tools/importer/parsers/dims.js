/* eslint-disable */
/* global WebImporter */
/**
 * dims parser (source: .engine-dimensions.base-container) — option `chips`.
 * Block name: 'dims (chips)' (class "dims chips"), per blocks/dims/dims.js.
 * Rows:
 *   shared (before the first h4):
 *     1. h2 (+ link) + paragraph (section head)
 *     2. h3 + paragraph (data-box head)
 *   per powertrain chip (ds-chip.cmp-engine-dimensions__chip):
 *     - h4 row (chip label)
 *     - drawing image row (data-image / data-alt-image)
 *     - label | value rows (<strong>number</strong> unit) from data-length/-width/
 *       -height/-boot/-seats (+ -unit); labels from the box <dt> elements.
 *   CTA row (strong link) when the box has one.
 * Without chip data-* attributes (e.g. cleaned HTML) the visible drawing and
 * figures become the plain (non-chips) dims structure.
 */
const BASE = 'https://www.cupra.com';
const abs = (u) => {
  const v = (u || '').trim().split(/,\s*/)[0].replace(/,+$/, '');
  try { return new URL(v, BASE).href; } catch (e) { return v; }
};
const txt = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
const KEYS = ['length', 'width', 'height', 'boot', 'seats'];
const DEFAULT_LABELS = ['Largo', 'Ancho', 'Alto', 'Capacidad del maletero', 'Asientos'];

export default function parse(element, { document }) {
  const cells = [];
  const make = (tag, text) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    return n;
  };
  const para = (src) => {
    const p = make('p');
    p.innerHTML = src.innerHTML.replace(/\s+/g, ' ').trim();
    p.querySelectorAll('a[href]').forEach((a) => { a.href = abs(a.getAttribute('href')); });
    return p;
  };
  const heading = (tag, src) => {
    const h = make(tag);
    const a = src.querySelector('a[href]');
    if (a && txt(a) === txt(src)) {
      const l = make('a', txt(a));
      l.href = abs(a.getAttribute('href'));
      h.append(l);
    } else h.textContent = txt(src);
    return h;
  };
  const imageRow = (src, alt) => {
    const img = make('img');
    img.src = abs(src);
    img.alt = clean(alt);
    const p = make('p');
    p.append(img);
    cells.push([[p]]);
  };
  const figureRow = (label, num, unit) => {
    const value = make('div');
    value.append(make('strong', clean(num)));
    if (clean(unit)) value.append(document.createTextNode(` ${clean(unit)}`));
    cells.push([label, value]);
  };

  // 1. section head
  const head = [];
  const h2 = element.querySelector('.cmp-engine-dimensions__title h2, .cmp-engine-dimensions__top h2');
  if (h2 && txt(h2)) head.push(heading('h2', h2));
  element.querySelectorAll('.cmp-engine-dimensions__subtitle p').forEach((p) => {
    if (txt(p)) head.push(para(p));
  });
  if (head.length) cells.push([head]);

  // 2. box head (source h2 -> h3 as on Raval)
  const boxHead = [];
  const bt = element.querySelector('.cmp-engine-dimensions-box__title h2, .cmp-engine-dimensions-box__title h3, .cmp-engine-dimensions-box__title');
  if (bt && txt(bt)) boxHead.push(make('h3', txt(bt)));
  element.querySelectorAll('.cmp-engine-dimensions-box__subtitle p').forEach((p) => {
    if (txt(p)) boxHead.push(para(p));
  });

  const items = [...element.querySelectorAll('.cmp-engine-dimensions-data-item')];
  const labels = KEYS.map((k, i) => txt(items[i] && items[i].querySelector('dt')) || DEFAULT_LABELS[i]);
  const chips = [...element.querySelectorAll('ds-chip.cmp-engine-dimensions__chip')]
    .filter((c) => c.hasAttribute('data-length') || c.hasAttribute('data-image'));

  if (chips.length) {
    if (boxHead.length) cells.push([boxHead]);
    chips.forEach((chip) => {
      cells.push([[make('h4', txt(chip))]]);
      const img = chip.getAttribute('data-image');
      if (img) imageRow(img, chip.getAttribute('data-alt-image'));
      KEYS.forEach((k, i) => {
        const num = chip.getAttribute(`data-${k}`);
        if (num == null || !clean(num)) return;
        figureRow(labels[i], num, chip.getAttribute(`data-${k}-unit`));
      });
    });
  } else {
    // fallback: visible drawing + figures (single powertrain)
    const srcImg = element.querySelector('.cmp-engine-dimensions__image img');
    if (srcImg) imageRow(srcImg.getAttribute('src'), srcImg.getAttribute('alt'));
    if (boxHead.length) cells.push([boxHead]);
    items.forEach((dl) => {
      figureRow(
        txt(dl.querySelector('dt')),
        txt(dl.querySelector('.cmp-engine-dimensions-data-item__num')),
        txt(dl.querySelector('.cmp-engine-dimensions-data-item__unit')),
      );
    });
  }

  // CTA
  const ctas = [...element.querySelectorAll('.cmp-engine-dimensions-box__bottom a[href], .cmp-engine-dimensions-box__bottom ds-link-button[href]')];
  if (ctas.length) {
    cells.push([ctas.map((a) => {
      const p = make('p');
      const s = make('strong');
      const l = make('a', txt(a));
      l.href = abs(a.getAttribute('href'));
      s.append(l);
      p.append(s);
      return p;
    })]);
  }

  const name = chips.length ? 'dims (chips)' : 'dims';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
