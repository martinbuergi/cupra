/* eslint-disable */
/* global WebImporter */
/**
 * abt parser (source: .slide-cards-center-click — two instances on Formentor).
 * Rows, as authored on Raval:
 *   1. heading row (1 cell): h2 (+ optional paragraph)
 *   2+. per card (2 cells): image | h3, paragraph(s), <strong> CTA link
 * The swiper loop repeats the cards in the DOM: only unique cards are emitted
 * (key = title + text + image).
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

  // heading row
  const head = [];
  const h2 = txt(element.querySelector('.cmp-slide-cards-center-click__title h2, .cmp-slide-cards-center-click__top h2'));
  if (h2) head.push(make('h2', h2));
  element.querySelectorAll('.cmp-slide-cards-center-click__top .text p').forEach((p) => {
    if (txt(p)) head.push(para(p));
  });
  if (head.length) cells.push([head]);

  // unique cards
  const seen = new Set();
  element.querySelectorAll('.cmp-slide-cards-center-click-card').forEach((card) => {
    const srcImg = card.querySelector('.cmp-slide-cards-center-click-card__image img, img');
    const title = txt(card.querySelector('.cmp-slide-cards-center-click-card__title'));
    const textEl = card.querySelector('.cmp-slide-cards-center-click-card__text');
    const key = [title, txt(textEl), srcImg ? srcImg.getAttribute('src') : ''].join('|');
    if (!title && !txt(textEl)) return;
    if (seen.has(key)) return;
    seen.add(key);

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
    if (title) content.push(make('h3', title));
    if (textEl) {
      const ps = [...textEl.querySelectorAll('p')].filter((p) => txt(p));
      if (ps.length) ps.forEach((p) => content.push(para(p)));
      else if (txt(textEl)) content.push(make('p', txt(textEl)));
    }
    card.querySelectorAll('.cmp-slide-cards-center-click-card__button a[href]').forEach((a) => {
      const p = make('p');
      const s = make('strong');
      const l = make('a', txt(a));
      l.href = abs(a.getAttribute('href'));
      s.append(l);
      p.append(s);
      content.push(p);
    });
    cells.push([imgCell, content]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'abt', cells });
  element.replaceWith(block);
}
