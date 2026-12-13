/* eslint-disable */
/* global WebImporter */
/**
 * cards-info parser (source: .info-cards.base-container).
 * Rows, per blocks/cards-info/cards-info.js:
 *   1. head row (1 cell, no image): h2 + paragraph (lede)
 *   2+. per card (2 cells): image | h3, body paragraph(s), CTA link
 * The CTA has no <a> in the source: its href lives on <ds-link-button href>;
 * the link is rebuilt from that attribute (plain link — the block renders it as
 * the arrow button).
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
    p.innerHTML = src.innerHTML;
    p.querySelectorAll('a[href]').forEach((a) => { a.href = abs(a.getAttribute('href')); });
    return p;
  };

  // head row
  const head = [];
  const h2 = txt(element.querySelector('.cmp-info-cards__title h2, .cmp-info-cards__top h2'));
  if (h2) head.push(make('h2', h2));
  element.querySelectorAll('.cmp-info-cards__text p').forEach((p) => {
    if (txt(p)) head.push(para(p));
  });
  if (head.length) cells.push([head]);

  // cards
  element.querySelectorAll('.cmp-info-cards-card').forEach((card) => {
    const srcImg = card.querySelector('.cmp-info-cards-card__image img, img');
    const imgCell = [];
    if (srcImg) {
      const img = make('img');
      img.src = abs(srcImg.getAttribute('src'));
      img.alt = srcImg.getAttribute('alt') || '';
      const p = make('p');
      p.append(img);
      imgCell.push(p);
    }
    const content = [];
    const title = txt(card.querySelector('.cmp-info-cards-card__title'));
    if (title) content.push(make('h3', title));
    card.querySelectorAll('.cmp-info-cards-card__content p').forEach((p) => {
      if (txt(p)) content.push(para(p));
    });
    card.querySelectorAll('.cmp-info-cards-card__cta ds-link-button[href], .cmp-info-cards-card__cta a[href]')
      .forEach((btn) => {
        const label = txt(btn);
        if (!label) return;
        const p = make('p');
        const a = make('a', label);
        a.href = abs(btn.getAttribute('href'));
        p.append(a);
        content.push(p);
      });
    if (imgCell.length || content.length) cells.push([imgCell, content]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-info', cells });
  element.replaceWith(block);
}
