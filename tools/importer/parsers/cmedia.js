/* eslint-disable */
/* global WebImporter */
/**
 * cmedia parser (source: .content-media.base-container).
 * One row (2 cells), as authored on Raval: image | h2, paragraphs, CTA links
 * (<strong> = primary; a second CTA becomes <em> secondary).
 * Block option `right` when the source has `cmp-content-media--right`
 * (block name 'cmedia (right)').
 */
const BASE = 'https://www.cupra.com';
const abs = (u) => {
  const v = (u || '').trim().split(/\s+/)[0].replace(/,+$/, '');
  try { return new URL(v, BASE).href; } catch (e) { return v; }
};
const txt = (n) => (n ? n.textContent.replace(/\s+/g, ' ').replace(/ /g, ' ').trim() : '');

export default function parse(element, { document }) {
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

  const mediaCell = [];
  const srcImg = element.querySelector('.cmp-content-media__media img');
  if (srcImg) {
    const img = make('img');
    img.src = abs(srcImg.getAttribute('src'));
    img.alt = (srcImg.getAttribute('alt') || '').trim();
    const p = make('p');
    p.append(img);
    mediaCell.push(p);
  }

  const content = [];
  const h2 = txt(element.querySelector('.cmp-content-media__title'));
  if (h2) content.push(make('h2', h2));
  element.querySelectorAll('.cmp-content-media__text p').forEach((p) => {
    if (txt(p)) content.push(para(p));
  });
  const ctas = [...element.querySelectorAll('.cmp-content-media__buttons a[href], .cmp-content-media__buttons ds-link-button[href]')];
  ctas.forEach((a, i) => {
    const p = make('p');
    const wrap = make(i === 0 ? 'strong' : 'em');
    const l = make('a', txt(a));
    l.href = abs(a.getAttribute('href'));
    wrap.append(l);
    p.append(wrap);
    content.push(p);
  });

  const section = element.querySelector('.cmp-content-media');
  const right = section && section.classList.contains('cmp-content-media--right');
  const name = right ? 'cmedia (right)' : 'cmedia';
  const block = WebImporter.Blocks.createBlock(document, { name, cells: [[mediaCell, content]] });
  element.replaceWith(block);
}
