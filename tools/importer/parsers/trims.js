/* eslint-disable */
/* global WebImporter */
/**
 * trims parser (source: .trim-table.base-container).
 * Rows, as authored on Raval:
 *   1. heading row (1 cell): h2 + paragraph
 *   2+. per version card (2 cells): image | h3 (linked), tagline paragraph,
 *       list of tags, list of key features, CTAs (first = <em> secondary,
 *       last = <strong> primary).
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
  const link = (href, text) => {
    const a = make('a', text);
    a.href = abs(href);
    return a;
  };
  // heading/paragraph keeping a single inner link if present
  const textWithLink = (tag, src) => {
    const n = make(tag);
    const a = src.querySelector('a[href]');
    if (a && txt(a) === txt(src)) n.append(link(a.getAttribute('href'), txt(a)));
    else if (a) {
      n.innerHTML = src.innerHTML;
      n.querySelectorAll('a[href]').forEach((l) => { l.href = abs(l.getAttribute('href')); });
    } else n.textContent = txt(src);
    return n;
  };

  // 1. heading row
  const head = [];
  const h2 = element.querySelector('.cmp-trim-table__title h2, .cmp-trim-table__title');
  if (h2 && txt(h2)) head.push(textWithLink('h2', h2));
  element.querySelectorAll('.cmp-trim-table__subtitle p').forEach((p) => {
    if (txt(p)) head.push(textWithLink('p', p));
  });
  if (head.length) cells.push([head]);

  // 2+. cards
  element.querySelectorAll('article.cmp-trim-table-card').forEach((card) => {
    const imgCell = [];
    const srcImg = card.querySelector('img.cmp-trim-table-card__image, img');
    if (srcImg) {
      const img = make('img');
      img.src = abs(srcImg.getAttribute('src'));
      img.alt = srcImg.getAttribute('alt') || '';
      const p = make('p');
      p.append(img);
      imgCell.push(p);
    }

    const content = [];
    const h3 = card.querySelector('.cmp-trim-table-card__top h3, h3');
    if (h3 && txt(h3)) content.push(textWithLink('h3', h3));
    const tagline = txt(card.querySelector('.cmp-trim-table-card__subtitle'));
    if (tagline) content.push(make('p', tagline));
    const prices = card.querySelector('.cmp-trim-table__prices');
    if (prices && txt(prices)) content.push(make('p', txt(prices)));

    const tags = [...card.querySelectorAll('.cmp-trim-table-card__tags li')].map(txt).filter(Boolean);
    if (tags.length) {
      const ul = make('ul');
      tags.forEach((t) => ul.append(make('li', t)));
      content.push(ul);
    }
    const feats = [...card.querySelectorAll('.cmp-trim-table-card__info-item')].map(txt).filter(Boolean);
    if (feats.length) {
      const ul = make('ul');
      feats.forEach((t) => ul.append(make('li', t)));
      content.push(ul);
    }

    const ctas = [...card.querySelectorAll('.cmp-trim-table-card__ctas a[href]')];
    ctas.forEach((a, i) => {
      const p = make('p');
      const wrap = make(i === ctas.length - 1 ? 'strong' : 'em');
      wrap.append(link(a.getAttribute('href'), txt(a)));
      p.append(wrap);
      content.push(p);
    });

    if (imgCell.length || content.length) cells.push([imgCell, content]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'trims', cells });
  element.replaceWith(block);
}
