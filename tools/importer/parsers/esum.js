/* eslint-disable */
/* global WebImporter */
/**
 * esum parser (source: .engine-summary.base-container).
 * Rows, as authored on Raval:
 *   1. h2 + paragraph (section head)
 *   2. image
 *   3. h3 + paragraph (info)
 *   4. h4 alone (stats box title; h4 keeps the heading order after the info h3 — Raval has h5)
 *   5+. label | value rows (<strong>number</strong> unit)
 *   last. CTAs (primary = <strong>, secondary = <em>)
 */
const BASE = 'https://www.cupra.com';
const abs = (u) => {
  const v = (u || '').trim().split(/\s+/)[0].replace(/,+$/, '');
  try { return new URL(v, BASE).href; } catch (e) { return v; }
};
const txt = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');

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

  // 1. head
  const head = [];
  const h2 = txt(element.querySelector('.cmp-engine-summary__title h2, .cmp-engine-summary__top h2'));
  if (h2) head.push(make('h2', h2));
  element.querySelectorAll('.cmp-engine-summary__subtitle p').forEach((p) => {
    if (txt(p)) head.push(para(p));
  });
  if (head.length) cells.push([head]);

  // 2. image
  const srcImg = element.querySelector('.cmp-engine-summary__image img');
  if (srcImg) {
    const img = make('img');
    img.src = abs(srcImg.getAttribute('src'));
    img.alt = (srcImg.getAttribute('alt') || '').trim();
    const p = make('p');
    p.append(img);
    cells.push([[p]]);
  }

  // 3. info
  const info = [];
  const h3 = txt(element.querySelector('.cmp-engine-summary__title-info'));
  if (h3) info.push(make('h3', h3));
  element.querySelectorAll('.cmp-engine-summary__subtitle-info p').forEach((p) => {
    if (txt(p)) info.push(para(p));
  });
  if (info.length) cells.push([info]);

  // 4./5. stats boxes
  element.querySelectorAll('.cmp-engine-summary-box__block').forEach((box) => {
    const t = txt(box.querySelector('.cmp-engine-summary-box__title'));
    // h4: the box title follows the info h3, so headings stay in order (Raval's h5 skipped a level)
    if (t) cells.push([[make('h4', t.charAt(0).toUpperCase() + t.slice(1).toLowerCase())]]);
    box.querySelectorAll('.cmp-model-stats-item').forEach((item) => {
      const label = txt(item.querySelector('.cmp-model-stats-item__title'));
      const num = txt(item.querySelector('.cmp-model-stats-item__display-odometer'));
      const unit = txt(item.querySelector('.cmp-model-stats-item__display-units'));
      if (!label && !num) return;
      const value = make('div');
      if (num) value.append(make('strong', num));
      if (unit) value.append(document.createTextNode(` ${unit}`));
      cells.push([label, value]);
    });
  });

  // last. CTAs
  const ctas = [...element.querySelectorAll('.cmp-engine-summary__ctas .cta')];
  const ctaCell = [];
  ctas.forEach((cta) => {
    const a = cta.querySelector('a[href], ds-link-button[href]');
    if (!a || !txt(a)) return;
    const secondary = /secondary/.test(cta.className);
    const p = make('p');
    const wrap = make(secondary ? 'em' : 'strong');
    const l = make('a', txt(a));
    l.href = abs(a.getAttribute('href'));
    wrap.append(l);
    p.append(wrap);
    ctaCell.push(p);
  });
  if (ctaCell.length) cells.push([ctaCell]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'esum', cells });
  element.replaceWith(block);
}
