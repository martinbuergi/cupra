/* eslint-disable */
/* global WebImporter */
/**
 * specs parser (source: .specs-cards.base-container — two instances on Formentor).
 * Rows, as authored on Raval:
 *   1. heading row (1 cell): h2 + paragraph
 *   2+. per card (2 cells): media (image, optional plain .mp4 link) | h3, paragraph,
 *       optional link (VER MÁS, plain)
 * The swiper loop repeats cards in the DOM: only unique cards are emitted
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
  const linkP = (href, text) => {
    const p = make('p');
    const a = make('a', text);
    a.href = abs(href);
    p.append(a);
    return p;
  };

  // heading row
  const head = [];
  const h2 = txt(element.querySelector('.cmp-specs-cards__title h2, .cmp-specs-cards__hero h2'));
  if (h2) head.push(make('h2', h2));
  element.querySelectorAll('.cmp-specs-cards__subtitle p').forEach((p) => {
    if (txt(p)) head.push(para(p));
  });
  if (head.length) cells.push([head]);

  const seen = new Set();
  element.querySelectorAll('article.cmp-specs-cards-card').forEach((card) => {
    const media = card.querySelector('.cmp-specs-cards-card__item-media') || card;
    const srcImg = media.querySelector('img');
    const title = txt(card.querySelector('.cmp-specs-cards-card__item-title'));
    const textEl = card.querySelector('.cmp-specs-cards-card__item-subtitle');
    const poster = media.querySelector('video[poster]');
    const imgSrc = srcImg ? srcImg.getAttribute('src') : (poster ? poster.getAttribute('poster') : '');
    const key = [title, txt(textEl), imgSrc].join('|');
    if (!title && !txt(textEl)) return;
    if (seen.has(key)) return;
    seen.add(key);

    const mediaCell = [];
    if (imgSrc) {
      const img = make('img');
      img.src = abs(imgSrc);
      img.alt = (srcImg && srcImg.getAttribute('alt')) || title;
      const p = make('p');
      p.append(img);
      mediaCell.push(p);
    }
    const vsrc = media.querySelector('video source[src], video[src], video source[data-src]');
    if (vsrc) {
      const href = abs(vsrc.getAttribute('src') || vsrc.getAttribute('data-src'));
      mediaCell.push(linkP(href, href));
    }

    const content = [];
    if (title) content.push(make('h3', title));
    if (textEl) {
      const ps = [...textEl.querySelectorAll('p')].filter((p) => txt(p));
      if (ps.length) ps.forEach((p) => content.push(para(p)));
      else if (txt(textEl)) content.push(make('p', txt(textEl)));
    }
    const footer = card.querySelector('.cmp-specs-cards-card__item-footer') || card;
    const more = [...footer.querySelectorAll('ds-link-button[href], .cta a[href], a[href]')]
      .find((a) => !(textEl && textEl.contains(a)));
    if (more && txt(more)) content.push(linkP(more.getAttribute('href'), txt(more)));

    cells.push([mediaCell, content]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'specs', cells });
  element.replaceWith(block);
}
