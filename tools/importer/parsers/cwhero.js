/* eslint-disable */
/* global WebImporter */
/**
 * cwhero parser (source: .cw-hero.base-container).
 * Rows (one cell each), as authored on Raval:
 *   1. desktop .mp4 link, mobile .mp4 link (plain links)
 *   2. h1 (<em> = pretitle) + intro paragraph
 *   3. price: label / value (<sup> footnote index) / conditions
 *   4. CTAs: first = secondary (<em>), last = primary (<strong>)
 *   5. Euro NCAP badge image
 *   6. scroll hint text
 */
const BASE = 'https://www.cupra.com';
const abs = (u) => {
  const v = (u || '').trim().replace(/,+$/, '');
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
    a.href = href;
    return a;
  };

  // 1. videos
  const videoCell = [...element.querySelectorAll('.cmp-cw-hero__bg video source[src], .cmp-cw-hero__bg video[src]')]
    .map((s) => abs(s.getAttribute('src')))
    .filter((v, i, arr) => v && arr.indexOf(v) === i)
    .map((href) => {
      const p = make('p');
      p.append(link(href, href));
      return p;
    });
  if (videoCell.length) cells.push([videoCell]);

  // 2. title + intro
  const titleCell = [];
  const h1Src = element.querySelector('h1.cmp-cw-hero__seo-block, h1');
  if (h1Src) {
    const h1 = make('h1');
    const pre = txt(h1Src.querySelector('.cmp-cw-hero__seo-pretitle'));
    const title = txt(h1Src.querySelector('.cmp-cw-hero__seo-title')) || txt(h1Src).replace(pre, '').trim();
    if (pre) {
      h1.append(make('em', pre), document.createTextNode(' '));
    }
    h1.append(document.createTextNode(title));
    titleCell.push(h1);
  }
  element.querySelectorAll('.cmp-cw-hero__text p').forEach((p) => {
    if (txt(p)) titleCell.push(make('p', txt(p)));
  });
  if (titleCell.length) cells.push([titleCell]);

  // 3. price
  const priceBox = element.querySelector('.cmp-cw-hero__price-container');
  if (priceBox) {
    const priceCell = [];
    const label = txt(priceBox.querySelector('.cmp-cw-hero__price-title'));
    if (label) priceCell.push(make('p', label));
    const num = priceBox.querySelector('.cmp-cw-hero-big-price-box__number');
    if (num) {
      const p = make('p', txt(num));
      const idx = txt(priceBox.querySelector('.cmp-cw-hero-big-price-box__currency_disclaimer_index'));
      if (idx) {
        p.append(document.createTextNode(' '), make('sup', idx));
      }
      priceCell.push(p);
    }
    const suffix = txt(priceBox.querySelector('.cmp-cw-hero__price-suffix'));
    if (suffix) priceCell.push(make('p', suffix));
    if (priceCell.length) cells.push([priceCell]);
  }

  // 4. CTAs (first secondary/em, last primary/strong — Raval convention)
  const ctas = [...element.querySelectorAll('.cmp-cw-hero__buttons a[href]')];
  if (ctas.length) {
    const ctaCell = ctas.map((a, i) => {
      const p = make('p');
      const wrap = make(i === ctas.length - 1 ? 'strong' : 'em');
      wrap.append(link(abs(a.getAttribute('href')), txt(a)));
      p.append(wrap);
      return p;
    });
    cells.push([ctaCell]);
  }

  // 5. badge
  const badge = element.querySelector('.cmp-euroncap img');
  if (badge) {
    const img = make('img');
    img.src = abs(badge.getAttribute('src'));
    img.alt = badge.getAttribute('alt') || '';
    const p = make('p');
    p.append(img);
    cells.push([[p]]);
  }

  // 6. scroll hint
  const hint = txt(element.querySelector('.cmp-cw-hero-scroll-indicator p'));
  if (hint) cells.push([[make('p', hint)]]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'cwhero', cells });
  element.replaceWith(block);
}
