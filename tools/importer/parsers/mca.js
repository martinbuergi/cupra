/* eslint-disable */
/* global WebImporter */
/**
 * mca parser (source: .my-cupra-app.base-container).
 * Rows, as authored on Raval:
 *   1. head (1 cell): h2, paragraph(s), <strong> paragraph (download trigger label)
 *   2-4. per phone (2 cells): image (largest/XL rendition) | h2
 *   5. dialog row (1 cell): download dialog text — read from the page-level
 *      `.go-app` QR dialog (removed by the cleanup transformer afterwards).
 */
const BASE = 'https://www.cupra.com';
const abs = (u) => {
  const v = (u || '').trim().replace(/,+$/, '');
  try { return new URL(v, BASE).href; } catch (e) { return v; }
};
const txt = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');

// highest-density / widest candidate of a srcset
const bestOfSrcset = (srcset) => {
  if (!srcset) return '';
  let best = '';
  let bestVal = -1;
  srcset.split(/,\s+/).forEach((part) => {
    const [url, desc] = part.trim().split(/\s+/);
    if (!url) return;
    const m = /^([\d.]+)([xw])$/.exec(desc || '1x');
    const val = m ? parseFloat(m[1]) * (m[2] === 'w' ? 0.001 : 1) : 1;
    if (val > bestVal) { bestVal = val; best = url; }
  });
  return best;
};

export default function parse(element, { document }) {
  const cells = [];
  const make = (tag, text) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    return n;
  };

  // 1. head
  const head = [];
  const h2 = txt(element.querySelector('.cmp-my-cupra-app__title h2, .cmp-my-cupra-app__top h2'));
  if (h2) head.push(make('h2', h2));
  element.querySelectorAll('.cmp-my-cupra-app__subtitle p').forEach((p) => {
    if (txt(p)) head.push(make('p', txt(p)));
  });
  element.querySelectorAll('.cmp-my-cupra-app__ctas ds-button, .cmp-my-cupra-app__ctas a').forEach((b) => {
    const label = txt(b);
    if (!label) return;
    const p = make('p');
    p.append(make('strong', label));
    head.push(p);
  });
  if (head.length) cells.push([head]);

  // 2-4. phones
  element.querySelectorAll('article.cmp-my-cupra-app-card').forEach((card) => {
    const pic = card.querySelector('picture');
    const fallback = card.querySelector('img');
    let src = '';
    if (pic) {
      const first = pic.querySelector('source');
      if (first) src = bestOfSrcset(first.getAttribute('srcset')) || first.getAttribute('src') || '';
    }
    if (!src && fallback) src = bestOfSrcset(fallback.getAttribute('srcset')) || fallback.getAttribute('src');
    const imgCell = [];
    if (src) {
      const img = make('img');
      img.src = abs(src);
      img.alt = fallback ? (fallback.getAttribute('alt') || '').trim() : '';
      const p = make('p');
      p.append(img);
      imgCell.push(p);
    }
    const title = txt(card.querySelector('.cmp-my-cupra-app-card__title'));
    const textCell = title ? [make('h2', title)] : [];
    if (imgCell.length || textCell.length) cells.push([imgCell, textCell]);
  });

  // 5. dialog text (page-level go-app dialog for my-cupra-app)
  const doc = element.ownerDocument || document;
  const goApp = doc.querySelector('.cmp-go-app[data-id="my-cupra-app"]') || doc.querySelector('.go-app .cmp-go-app');
  if (goApp) {
    const desc = [...goApp.querySelectorAll('ds-dialog-body [slot="description"] p, ds-dialog-body p')]
      .map(txt).filter((t, i, arr) => t && arr.indexOf(t) === i);
    if (desc.length) cells.push([desc.map((t) => make('p', t))]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'mca', cells });
  element.replaceWith(block);
}
