/**
 * mosaic — CUPRA mosaic cards (layout-5): section head, topic chips (mobile), a savings
 * calculator card and four image cards with a title and an arrow link.
 * Decode tier: template-slotted head/chips/calculator + reconstructive image cards.
 * The calculator is a settled snapshot of the source's finance card (dynamic-features row 11,
 * interim until the owner names the quote source); its link opens the full calculator.
 *
 * Variant: compact — no calculator row; the section pads 40px below 1024px (cupra.com/en/).
 *
 * Authoring rows, classified by content:
 *   head row: h1/h2 title + lede <p>
 *   chips row: a <ul> of topics (first one selected)
 *   calculator row: label <p>, amount <p> (<strong> value + period), desktop picture and
 *     optional mobile picture, selects (a label <p> directly followed by a one-item <ul>),
 *     CTA <p> (<em> = secondary)
 *   image card rows: picture | h2 title + link <p> (drawn as the source ds-link-button)
 */

function div(className, ...kids) {
  const d = document.createElement('div');
  d.className = className;
  d.append(...kids);
  return d;
}

function cellNodes(cell) {
  const kids = [...cell.children];
  const only = kids.length === 1 ? kids[0] : null;
  if (only && only.tagName === 'P' && only.querySelector('picture, img')
    && only.childNodes.length > 1) {
    return [...only.childNodes].map((n) => {
      if (n.nodeType === 1) return n;
      if (!n.textContent.trim()) return null;
      // harness-only fallback (EW5): move the bare text node into a <p>
      const p = document.createElement('p');
      p.append(n);
      return p;
    }).filter(Boolean);
  }
  return kids;
}

const pictureOf = (el) => {
  const m = el.matches('picture, img') ? el : el.querySelector('picture, img');
  return m ? (m.closest('picture') || m) : null;
};
const isHeading = (el) => /^H[1-6]$/.test(el.tagName);
const isList = (el) => el.tagName === 'UL' || el.tagName === 'OL';

function buildSelect(label, list) {
  [...list.children].forEach((li, i) => li.classList.toggle('is-selected', i === 0));
  const chev = document.createElement('span');
  chev.className = 'select-chev';
  chev.setAttribute('aria-hidden', 'true');
  return div('select select-md', div('select-label', label), div('select-box', list, chev));
}

function buildCalc(nodes) {
  const calc = div('calc');
  const pics = nodes.map(pictureOf).filter(Boolean);
  const selects = div('calc-selects');
  let car = null;
  nodes.forEach((n, i) => {
    const next = nodes[i + 1];
    if (pictureOf(n)) {
      if (!car) {
        car = div('calc-car');
        calc.append(car);
      }
      const pic = pictureOf(n);
      car.append(div(pics.length > 1 && pic === pics[1] ? 'media-m' : 'media-d', pic));
      if (pics.length < 2) car.lastChild.className = 'media-all';
    } else if (isList(n)) {
      if (!n.closest('.select')) selects.append(n);
    } else if (next && isList(next) && !n.querySelector('a')) {
      selects.append(buildSelect(n, next));
      if (!selects.parentElement) calc.append(selects);
    } else if (n.querySelector('a')) {
      calc.append(div('calc-btn', n));
    } else if (n.querySelector('strong, b')) {
      calc.append(div('calc-amount', n));
    } else {
      calc.append(div('calc-label', n));
    }
  });
  const card = div('mcard mcard-calc', calc);
  return card;
}

const LINK_CSS = ':host{display:block;letter-spacing:0}'
  + 'a{display:flex;align-items:center;gap:8px;font-size:16px;line-height:24px;'
  + 'color:var(--c-text);text-decoration:none}'
  + '.l{letter-spacing:var(--ls);text-decoration:underline;text-underline-offset:4px;'
  + 'text-decoration-thickness:1px}svg{flex:none;width:24px;height:24px}';
const ARROW = '<svg viewBox="0 0 24 24" fill="white" aria-hidden="true"><path fill-rule="evenodd" '
  + 'clip-rule="evenodd" d="M14.6821 12.8839L9.21243 18.3535L8.50532 17.6464L13.975 12.1768C14.0726 '
  + '12.0791 14.0726 11.9208 13.975 11.8232L8.50533 6.35355L9.21243 5.64644L14.6821 11.1161C15.1703 '
  + '11.6043 15.1703 12.3957 14.6821 12.8839Z"></path></svg>';

/* ds-link-button host (as on the source): the authored paragraph stays in the light DOM,
   slotted into a shadow link; the inner anchor unwraps after its href is read (EW6) */
function linkButton(p) {
  const host = div('mcard-link', p);
  const a = p.querySelector('a');
  if (!a || !host.attachShadow) return host;
  const root = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = LINK_CSS;
  const link = document.createElement('a');
  link.className = 'link-btn';
  link.href = a.href;
  link.innerHTML = `<span class="l"><slot></slot></span>${ARROW}`;
  root.append(style, link);
  a.replaceWith(...a.childNodes);
  return host;
}

function buildImageCard(nodes) {
  const image = div('mcard-image');
  const content = div('mcard-content');
  nodes.forEach((n) => {
    const pic = pictureOf(n);
    if (pic) image.append(pic);
    else if (isHeading(n)) content.append(div('mcard-title', n));
    else if (n.querySelector('a')) content.append(linkButton(n));
    else content.append(div('mcard-text', n));
  });
  return div('mcard mcard-img', image, content);
}

export default function decorate(block) {
  const rows = [...block.querySelectorAll(':scope > div')];
  const top = div('mosaic-top');
  const grid = div('mosaic-grid');
  let chips = null;
  rows.forEach((row) => {
    const nodes = [...row.children].flatMap(cellNodes);
    const hasPic = nodes.some(pictureOf);
    if (hasPic && nodes.some(isHeading)) {
      grid.append(buildImageCard(nodes));
    } else if (hasPic || (nodes.some(isList) && nodes.some((n) => n.tagName === 'P'))) {
      grid.append(buildCalc(nodes));
    } else if (nodes.length && nodes.every(isList)) {
      nodes.forEach((list) => {
        [...list.children].forEach((li, i) => li.classList.toggle('is-selected', i === 0));
      });
      const next = document.createElement('span');
      next.className = 'chips-next';
      next.setAttribute('aria-hidden', 'true');
      chips = div('chips', div('chips-row', ...nodes), next);
    } else {
      nodes.forEach((n) => top.append(div(isHeading(n) ? 'mosaic-title' : 'mosaic-text', n)));
    }
  });
  const cards = [...grid.children];
  cards.forEach((card, i) => {
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', `${i + 1} / ${cards.length}`);
    if (card.classList.contains('mcard-img')) card.classList.add(`mcard-${i + 1}`);
  });
  const shell = div('shell', top);
  if (chips) shell.append(chips);
  shell.append(grid);
  block.replaceChildren(shell);
}
