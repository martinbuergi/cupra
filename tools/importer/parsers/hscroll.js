/* eslint-disable */
/* global WebImporter */
/**
 * hscroll parser (source: .horizontal-scroll-cards.base-container).
 * Rows, as authored on Raval:
 *   1. heading row (1 cell): h2 + paragraph
 *   2+. per card (2 cells): media (poster image, optional plain .mp4 link) |
 *       h3, paragraph, optional link (VER MÁS, plain — from <ds-link-button href>)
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
  // clone a paragraph: drop empty inline wrappers, unwrap <u>, absolutise links
  const para = (src) => {
    const p = make('p');
    p.innerHTML = src.innerHTML;
    p.querySelectorAll('b, strong, i, em, span').forEach((n) => {
      if (!n.textContent.replace(/ /g, ' ').trim() && !n.querySelector('img')) n.remove();
    });
    p.querySelectorAll('u').forEach((u) => u.replaceWith(...u.childNodes));
    p.querySelectorAll('a[href]').forEach((a) => { a.href = abs(a.getAttribute('href')); });
    p.innerHTML = p.innerHTML.replace(/^(\s|&nbsp;)+/, '').replace(/\s+/g, ' ').trim();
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
  const h2 = txt(element.querySelector('.cmp-horizontal-scroll-cards__title h2, .cmp-horizontal-scroll-cards__top h2'));
  if (h2) head.push(make('h2', h2));
  element.querySelectorAll('.cmp-horizontal-scroll-cards__text p').forEach((p) => {
    if (txt(p)) head.push(para(p));
  });
  if (head.length) cells.push([head]);

  // cards
  element.querySelectorAll('article.cmp-horizontal-scroll-cards-card').forEach((card) => {
    const media = card.querySelector('.cmp-horizontal-scroll-cards-card__media') || card;
    const srcImg = media.querySelector('img');
    const video = media.querySelector('video');
    const imgSrc = srcImg ? srcImg.getAttribute('src') : (video && video.getAttribute('poster'));
    const mediaCell = [];
    if (imgSrc) {
      const img = make('img');
      img.src = abs(imgSrc);
      img.alt = ((srcImg && srcImg.getAttribute('alt')) || 'Video Poster').trim();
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
    const title = txt(card.querySelector('.cmp-horizontal-scroll-cards-card__title'));
    if (title) content.push(make('h3', title));
    const textEl = card.querySelector('.cmp-horizontal-scroll-cards-card__text');
    if (textEl) {
      const ps = [...textEl.querySelectorAll('p')].filter((p) => txt(p));
      if (ps.length) ps.forEach((p) => content.push(para(p)));
      else if (txt(textEl)) content.push(make('p', txt(textEl)));
    }
    const more = [...card.querySelectorAll('ds-link-button[href], .cta a[href]')]
      .find((a) => !(textEl && textEl.contains(a)));
    if (more && txt(more)) content.push(linkP(more.getAttribute('href'), txt(more)));

    if (mediaCell.length || content.length) cells.push([mediaCell, content]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'hscroll', cells });
  element.replaceWith(block);
}
