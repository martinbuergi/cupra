/*
 * specs — centred cards carousel (specs-cards): the active card centred, its neighbours scaled
 * at the sides; desktop side areas move the carousel.
 * Content: a heading row (h2 + paragraph), then one row per card:
 *   media cell (image, optional .mp4 link) | h3, paragraph, optional link (VER MÁS).
 * @ew-exempt video source links — read for the <video> source, kept hidden in the DOM.
 * Decode tier: reconstructive (cards classified by content).
 */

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

function reveal(nodes) {
  nodes.forEach((n) => n.setAttribute('data-reveal', ''));
  const run = () => {
    const line = window.innerHeight * 0.9;
    nodes.forEach((n) => {
      const r = n.getBoundingClientRect();
      const top = r.top - (parseFloat(n.dataset.ry) || 0);
      const p = Math.min(1, Math.max(0, (line - top) / Math.max(1, r.height)));
      const e = 1 - (1 - p) * (1 - p);
      const y = 20 * (1 - e);
      n.dataset.ry = String(y);
      n.style.opacity = String(e);
      n.style.visibility = e > 0 ? 'visible' : 'hidden';
      n.style.transform = y ? `translateY(${y}px)` : '';
    });
  };
  window.addEventListener('scroll', run, { passive: true });
  window.addEventListener('resize', run);
  window.addEventListener('load', run);
  run();
}

const LINK_CSS = ':host{display:block}::slotted(*){display:contents}'
  + 'a{display:flex;align-items:center;gap:var(--cta-gap,4px);font-size:inherit;'
  + 'line-height:inherit;letter-spacing:0;color:var(--c-text);text-decoration:none}'
  + '.l{letter-spacing:var(--ls);text-decoration:underline;text-underline-offset:4px;'
  + 'text-decoration-thickness:1px}'
  + '.i{display:inline-block;flex:none;width:var(--cta-icon,16px);height:var(--cta-icon,16px);'
  + 'background-color:currentcolor;mask:url(/icons/arrow-right.svg) no-repeat center/cover}';

/* ds-link-button host: the authored link text stays in the light DOM, the shadow link draws
   it with its arrow (EW6: the href is read, then the inner anchor is unwrapped) */
function shadowLink(host, a) {
  const link = el('a', 'link-btn', { href: a.getAttribute('href') });
  const label = el('span', 'l');
  label.append(document.createElement('slot'));
  link.append(label, el('span', 'i', { 'aria-hidden': 'true' }));
  const style = document.createElement('style');
  style.textContent = LINK_CSS;
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
  root.replaceChildren(style, link);
  a.replaceWith(...a.childNodes);
}

function card(row, index, total) {
  const article = el('article', 'spec', { role: 'group', 'aria-label': `${index} / ${total}` });
  const cells = [...row.children];
  const mediaCell = cells.find((c) => c.querySelector('picture, img'));
  const body = cells.find((c) => c !== mediaCell) || el('div');
  const media = el('div', 'spec-media');
  if (mediaCell) {
    const mp4 = mediaCell.querySelector('a[href$=".mp4"]');
    if (mp4) {
      const src = el('div', 'spec-src');
      src.append(unitOf(mp4, mediaCell));
      const poster = moveInto(el('div', 'spec-poster'), [...mediaCell.childNodes]);
      const video = el('video', 'spec-video', {
        muted: '', loop: '', playsinline: '', preload: 'auto',
      });
      video.muted = true;
      video.append(el('source', '', { src: mp4.getAttribute('href'), type: 'video/mp4' }));
      media.append(poster, video, src);
    } else {
      moveInto(media, [...mediaCell.childNodes]);
    }
  }
  const footer = el('div', 'spec-footer');
  const link = body.querySelector('a[href]');
  let cta;
  if (link) {
    cta = moveInto(el('div', 'spec-cta'), [unitOf(link, body)]);
    shadowLink(cta, link);
  }
  [...body.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
    const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
    footer.append(moveInto(el('div', isHead ? 'spec-title' : 'spec-text'), [n]));
  });
  if (cta) footer.append(cta);
  article.append(media, footer);
  return article;
}

const POS = ['spec-p1', 'spec-n1', 'spec-n2', 'spec-n3', 'spec-n4', 'spec-n5', 'spec-p3', 'spec-p2'];

export default function decorate(block) {
  if (block.querySelector(':scope > .specs-viewport')) return;
  const hero = el('div', 'shell specs-hero');
  const viewport = el('div', 'specs-viewport');
  const track = el('div', 'specs-track');
  const rows = [...block.children];
  const cardRows = rows.filter((r) => r.querySelector('picture, img'));
  rows.forEach((row) => {
    if (cardRows.includes(row)) {
      track.append(card(row, cardRows.indexOf(row) + 1, cardRows.length));
      return;
    }
    [...row.children].forEach((cell) => {
      [...cell.childNodes].forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
        const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
        hero.append(moveInto(el('div', isHead ? 'specs-title' : 'specs-subtitle'), [n]));
      });
    });
  });
  const prev = el('div', 'specs-nav specs-nav-prev', { role: 'button', 'aria-label': 'Previous slide' });
  const next = el('div', 'specs-nav specs-nav-next', { role: 'button', 'aria-label': 'Next slide' });
  const dots = el('div', 'specs-dots', { 'aria-hidden': 'true' });
  const cards = [...track.children];
  const n = cards.length;
  const dotCount = Math.min(n, 4);
  for (let i = 0; i < dotCount; i += 1) dots.append(el('span'));
  viewport.append(track, prev, next, dots);
  rows.forEach((row) => row.remove());
  block.append(hero, viewport);

  let at = 0;
  const place = () => {
    cards.forEach((c, i) => {
      const d = (i - at + n) % n;
      let pos = POS[d];
      if (!pos) pos = d < n / 2 ? 'spec-n5' : 'spec-p3';
      if (n < POS.length && d === n - 1 && n > 2) pos = 'spec-p2';
      c.classList.remove(...POS);
      c.classList.add(pos);
      c.classList.toggle('mod-active', d === 0);
    });
    [...dots.children].forEach((dot, i) => dot.classList.toggle('is-active', i === at % dotCount));
  };
  next.addEventListener('click', () => {
    at = (at + 1) % n;
    place();
  });
  prev.addEventListener('click', () => {
    at = (at - 1 + n) % n;
    place();
  });
  if (n) place();
  reveal([hero, viewport]);
}
