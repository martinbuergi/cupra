/**
 * stock — CUPRA car stock search card: head, cover car, filter selects (model / engine / car
 * type), stock count and the "Ver" CTA to the stock locator.
 * Decode tier: template-slotted (prototype `section.stock`), authored nodes MOVED by role.
 * The filters and the count are a settled snapshot of the source's stock API (dynamic-features
 * row 10, interim until the owner exposes the API to this host); the CTA opens the locator.
 *
 * Authoring (rows or one flat cell, classified by content):
 *   h2 title, lede <p> (the first plain paragraph after the title)
 *   picture — the cover car
 *   filters: a label <p> directly followed by a <ul> of options (first option shown)
 *   CTA <p> with a link (<strong> = primary)
 *   any other plain <p> — the stock count line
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

/* ds-select (closed state): label above a box showing the selected option + chevron */
function buildSelect(label, list) {
  const items = [...list.querySelectorAll(':scope > li')];
  const select = (li) => items.forEach((x) => x.classList.toggle('is-selected', x === li));
  select(items[0]);
  const chev = document.createElement('span');
  chev.className = 'select-chev';
  chev.setAttribute('aria-hidden', 'true');
  const box = div('select-box', list, chev);
  const wrap = div('select select-lg', div('select-label', label), box);
  box.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (wrap.classList.contains('is-open') && li) select(li);
    wrap.classList.toggle('is-open');
  });
  return wrap;
}

export default function decorate(block) {
  const nodes = [...block.querySelectorAll(':scope > div > div')].flatMap(cellNodes);
  const top = div('stock-top');
  const content = div('stock-content');
  const filters = div('stock-filters');
  const rest = [];
  let cta = null;
  let lede = null;
  nodes.forEach((n, i) => {
    const next = nodes[i + 1];
    if (/^H[1-6]$/.test(n.tagName)) {
      top.append(div('stock-title', n));
    } else if (pictureOf(n)) {
      content.append(div('stock-image', pictureOf(n)));
    } else if (n.tagName === 'UL' || n.tagName === 'OL') {
      if (!n.closest('.select')) filters.append(div('stock-options', n));
    } else if (n.tagName === 'P' && next && next.tagName === 'UL' && !n.querySelector('a')) {
      filters.append(buildSelect(n, next));
    } else if (n.querySelector('a')) {
      cta = n;
    } else if (!lede && top.childElementCount && !content.childElementCount) {
      lede = n;
      top.append(div('stock-text', n));
    } else {
      rest.push(n);
    }
  });
  if (cta) filters.append(div('stock-btn stock-btn-d', cta));
  content.append(filters);
  if (rest.length) content.append(div('stock-available', ...rest));
  if (cta) content.append(div('stock-btn stock-btn-m', stripInstrumentation(cta.cloneNode(true))));
  block.replaceChildren(div('shell', top, content));
}
