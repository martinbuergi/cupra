/*
 * fhero — form-page hero (cw-hero, curtain disabled, image background).
 * Content rows (recognised by content, any order):
 *   images: up to four art-directed crops, widest first (>= 1436px, >= 1016px, >= 764px, smaller);
 *   h1 (em = the pretitle line) + intro paragraph(s);
 *   CTA link(s) (strong link = primary, em link = secondary).
 * Decode tier: template-slotted.
 */

const MEDIA = ['fhero-media-xl', 'fhero-media-l', 'fhero-media-m', 'fhero-media-s'];

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

function moveInto(target, nodes) {
  nodes.forEach((n) => target.append(n));
  return target;
}

function unitOf(node, cell) {
  let n = node;
  while (n.parentElement && n.parentElement !== cell) n = n.parentElement;
  return n;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .fhero-curtain')) return;
  const curtain = el('div', 'fhero-curtain');
  const layer = el('div', 'shell fhero-layer');
  const inner = el('div', 'fhero-inner');
  const top = el('div', 'fhero-top');
  const bottom = el('div', 'fhero-bottom');
  const buttons = el('div', 'fhero-buttons');
  const bg = el('div', 'fhero-bg', { 'aria-hidden': 'true' });
  bottom.append(buttons);
  inner.append(top, bottom);
  layer.append(inner);
  curtain.append(layer, bg);

  const rows = [...block.children];
  rows.forEach((row) => {
    const cell = row.firstElementChild || row;
    const pics = [...cell.querySelectorAll('picture, img')]
      .filter((p) => p.tagName === 'PICTURE' || !p.closest('picture'));
    if (pics.length) {
      pics.forEach((pic, i) => {
        const media = el('div', `fhero-media ${MEDIA[Math.min(i, MEDIA.length - 1)]}`);
        bg.append(moveInto(media, [pic]));
      });
      return;
    }
    const h1 = cell.querySelector('h1');
    if (h1) {
      [...h1.childNodes].forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE && n.textContent.trim()) {
          const title = el('span', 'fhero-title');
          n.before(title);
          title.append(n);
        }
      });
      const rest = [...cell.children].filter((c) => c !== h1);
      top.append(moveInto(el('div', 'fhero-seo'), [h1]));
      if (rest.length) top.append(moveInto(el('div', 'fhero-text'), rest));
      return;
    }
    [...cell.querySelectorAll('a[href]')].forEach((a) => {
      const primary = !a.closest('em') || !!a.closest('strong');
      a.classList.remove('button', 'primary', 'secondary', 'accent');
      const look = primary ? 'btn-primary' : 'btn-secondary';
      buttons.append(moveInto(el('div', `fhero-cta btn ${look}`), [unitOf(a, cell)]));
    });
  });

  // only the image rows are emptied by the moves above; keep any leftover authored nodes
  const leftovers = rows.flatMap((row) => [...row.querySelectorAll(':scope > div > *')])
    .filter((n) => n.textContent.trim());
  if (leftovers.length) top.append(moveInto(el('div', 'fhero-text'), leftovers));
  rows.forEach((row) => row.remove());
  block.append(curtain);
}
