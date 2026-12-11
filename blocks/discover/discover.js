/**
 * discover — "Descubre CUPRA": centred coverflow of cards at rest (source
 * slide-cards-center-click, swiper loop of three copies; active card centred, two scaled
 * neighbours each side, the rest parked off-screen).
 * Decode tier: reconstructive — one card per row holding a picture (head = the row without).
 *
 * Authoring rows:
 *   head row: h2 title
 *   card rows: image cell (picture, optional badge <p> such as "Generado por IA") |
 *     heading (h3, or h2) + text <p> + CTA <p> (<strong> = primary)
 */

function div(className, ...kids) {
  const d = document.createElement('div');
  d.className = className;
  d.append(...kids);
  return d;
}

/* EW4: a presentational clone never carries the editor's indexes */
function stripInstrumentation(el) {
  [el, ...el.querySelectorAll('*')].forEach((n) => {
    ['data-prose-index', 'data-image-index', 'data-block-index'].forEach((a) => n.removeAttribute(a));
  });
  return el;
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

function buildCard(cells) {
  const image = div('dcard-image');
  const content = div('dcard-content');
  let seenHeading = false;
  cells.forEach((cell) => {
    const nodes = cellNodes(cell);
    const hasHeading = nodes.some((n) => /^H[1-6]$/.test(n.tagName));
    nodes.forEach((n) => {
      const pic = pictureOf(n);
      if (pic) {
        image.prepend(pic);
      } else if (/^H[1-6]$/.test(n.tagName)) {
        seenHeading = true;
        content.append(div('dcard-title', n));
      } else if (!hasHeading && !seenHeading && !n.querySelector('a')) {
        // a short line beside the image is its badge
        image.classList.add('dcard-image-ia');
        image.append(div('dcard-ia', n));
      } else if (n.querySelector('a')) {
        content.append(div('dcard-btn', n));
      } else {
        content.append(div('dcard-text', n));
      }
    });
  });
  const card = div('dcard', image, content);
  card.setAttribute('role', 'group');
  return card;
}

export default function decorate(block) {
  const rows = [...block.querySelectorAll(':scope > div')];
  const top = div('discover-top');
  const cards = [];
  rows.forEach((row) => {
    const cells = [...row.children];
    if (row.querySelector('picture, img')) cards.push(buildCard(cells));
    else cells.flatMap(cellNodes).forEach((n) => top.append(div('discover-title', n)));
  });

  // swiper loop of three copies: label L (1…3n) shows card (L-1) % n
  const n = cards.length;
  const total = 3 * n;
  const right = Math.ceil((n - 1) / 2);
  const slotOf = (k) => (k <= right ? k + 1 : 2 * n + k + 1);
  const order = [];
  for (let l = 2 * n + 1; l <= total; l += 1) order.push(l);
  for (let l = 1; l <= 2 * n; l += 1) order.push(l);
  // position classes by label (s0 active, s1/s2 to the right, s4/s3 to the left): with fewer
  // than five cards the left neighbours are loop clones, as on the source (3 cards → 4 copies)
  const posClass = (label) => {
    if (label <= 3) return `dcard-s${label - 1}`;
    if (label === total) return 'dcard-s4';
    if (label === total - 1) return 'dcard-s3';
    return label > 2 * n ? 'dcard-out-l' : 'dcard-out-r';
  };
  const pristine = cards.map((c) => stripInstrumentation(c.cloneNode(true)));
  const list = div('discover-list');
  order.forEach((label) => {
    const k = (label - 1) % n;
    const original = slotOf(k) === label;
    const card = original ? cards[k] : pristine[k].cloneNode(true);
    card.classList.add(posClass(label));
    if (original && k === 0) card.classList.add('mod-active');
    card.setAttribute('aria-label', `${label} / ${total}`);
    list.append(card);
  });
  block.replaceChildren(div('discover-inner', top, list));
}
