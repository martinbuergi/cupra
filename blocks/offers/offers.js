/**
 * offers — CUPRA scroll-collapse cards: a section head, a looped card slider pinned for one
 * viewport while the active card's image collapses from full-bleed into the card
 * (GSAP ScrollTrigger on the source: pin start "center center", end "+=100%"; image tween
 * scale m→1, x/y→0 over .5 of a .6 timeline, power2.out; content shows at progress ≥ .3,
 * the pinned title clone once the pin is active, can-slide at ≥ .6). Vanilla, no scrub smoothing.
 * Decode tier: template-slotted head + reconstructive card group (one card per <h3>).
 *
 * Authoring rows, classified by content:
 *   head row: h2 title + lede <p>
 *   card rows: image cell (desktop image, optional mobile image second) | h3 + <p> + CTA
 *   CTA row: a lone link (<em> = secondary) — the "all offers" button under the slider
 */

import { onScrollFrame } from '../../scripts/scroll.js';

const LOOP = 6;

function div(className, ...kids) {
  const d = document.createElement('div');
  d.className = className;
  d.append(...kids);
  return d;
}

function wrapNode(node, className) {
  return div(className, node);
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

function buildCard(nodes) {
  const pics = nodes.map(pictureOf).filter(Boolean);
  const media = div('offer-card-media');
  if (pics[0]) media.append(wrapNode(pics[0], pics[1] ? 'media-d' : 'media-all'));
  if (pics[1]) media.append(wrapNode(pics[1], 'media-m'));
  const content = div('offer-card-content');
  nodes.filter((n) => !pictureOf(n)).forEach((n) => {
    if (/^H[1-6]$/.test(n.tagName)) content.append(wrapNode(n, 'offer-card-title'));
    else if (n.querySelector('a')) content.append(wrapNode(n, 'offer-card-btn'));
    else content.append(wrapNode(n, 'offer-card-text'));
  });
  const card = div('offer-card', div('offer-card-image', media), content);
  card.setAttribute('role', 'group');
  return card;
}

function scrollCollapse(block) {
  const spacer = block.querySelector('.offers-spacer');
  const pin = block.querySelector('.offers-pin');
  const base = block.querySelector('.offers-box');
  const slider = block.querySelector('.offers-slider');
  const pinnedTop = block.querySelector('.offers-top-pinned');
  const card = block.querySelector('.offer-card.mod-active');
  const img = card && card.querySelector('.offer-card-media');
  if (!spacer || !pin || !base || !img) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let m = 1;
  let x0 = 0;
  let y0 = 0;
  let start = 0;

  const measure = () => {
    img.style.transform = '';
    pin.classList.remove('is-pinned', 'is-after');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const r = img.getBoundingClientRect();
    const c = base.getBoundingClientRect();
    if (!r.width || !r.height) return;
    m = Math.max(vw / r.width, vh / r.height);
    y0 = (c.top + c.height / 2) - (r.top + r.height / 2);
    x0 = (c.left + c.width / 2) - (r.left + r.width / 2);
    if (vw < 768) {
      const align = card.dataset.mobileAlign;
      if (align === 'left') x0 -= 0.18 * c.width;
      if (align === 'right') x0 += 0.18 * c.width;
    }
    const raw = getComputedStyle(block).getPropertyValue('--pin-top');
    const pinTop = (parseFloat(raw) || 0) * (raw.includes('vh') ? vh / 100 : 1);
    start = spacer.getBoundingClientRect().top + window.scrollY - pinTop;
  };

  const update = () => {
    const vh = window.innerHeight;
    const raw = (window.scrollY - start) / vh;
    const p = Math.min(1, Math.max(0, raw));
    pin.classList.toggle('is-pinned', raw > 0 && raw < 1);
    pin.classList.toggle('is-after', raw >= 1);
    const t = reduce ? 1 : Math.min(1, (p * 0.6) / 0.5);
    const e = 1 - (1 - t) * (1 - t);
    const s = m + (1 - m) * e;
    const tx = (x0 * (1 - e)).toFixed(2);
    const ty = (y0 * (1 - e)).toFixed(2);
    img.style.transform = `translate(${tx}px, ${ty}px) scale(${s.toFixed(4)})`;
    pinnedTop.classList.toggle('mod-hide-top', !(p > 0));
    slider.classList.toggle('mod-show-content', reduce || p >= 0.3);
    slider.classList.toggle('mod-can-slide', p >= 0.6);
  };

  let queued = false;
  const refresh = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      measure();
      update();
    });
  };
  refresh();
  // update() reads no layout (scroll position only), so it runs in the shared frame's write phase
  onScrollFrame({ mutate: update });
  window.addEventListener('resize', refresh);
  window.addEventListener('load', refresh);
  block.querySelectorAll('img').forEach((i) => i.addEventListener('load', refresh));
  if (window.ResizeObserver) new ResizeObserver(refresh).observe(document.body);
}

export default function decorate(block) {
  const rows = [...block.querySelectorAll(':scope > div')];
  const top = div('offers-top');
  const cards = [];
  let ctaRow = null;
  rows.forEach((row) => {
    const nodes = [...row.children].flatMap(cellNodes);
    const heading = nodes.some((x) => /^H[1-6]$/.test(x.tagName));
    if (nodes.some(pictureOf)) {
      cards.push(buildCard(nodes));
    } else if (!heading && nodes.length && nodes.every((x) => x.querySelector('a'))) {
      ctaRow = nodes;
    } else {
      nodes.forEach((x) => {
        top.append(wrapNode(x, /^H[1-6]$/.test(x.tagName) ? 'offers-title' : 'offers-text'));
      });
    }
  });

  const pinnedTop = stripInstrumentation(top.cloneNode(true));
  pinnedTop.classList.add('offers-top-pinned', 'mod-hide-top');
  pinnedTop.setAttribute('aria-hidden', 'true');

  // loop slides: originals at 0…n-1, presentational clones fill the swiper loop around them
  const n = cards.length;
  const track = div('offers-track');
  if (n) {
    const total = Math.max(LOOP, n);
    const before = Math.ceil((total - n) / 2);
    const slots = Array.from({ length: total }, (_, k) => k - before);
    slots.forEach((i) => {
      const src = cards[((i % n) + n) % n];
      const card = i >= 0 && i < n ? src : stripInstrumentation(src.cloneNode(true));
      card.style.setProperty('--i', i);
      card.dataset.mobileAlign = ((i % n) + n) % n === 1 ? 'none' : 'right';
      card.setAttribute('aria-label', `${(((i % total) + total) % total) + 1} / ${total}`);
      card.classList.toggle('mod-active', i === 0);
      track.append(card);
    });
  }
  const indicator = div('indicator');
  indicator.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < Math.min(n, 3); i += 1) {
    const bar = document.createElement('span');
    bar.className = i === 0 ? 'indicator-bar is-selected' : 'indicator-bar';
    indicator.append(bar);
  }
  const slider = div('offers-slider', track, indicator);
  const box = div('offers-box', pinnedTop, slider);
  if (ctaRow) box.append(div('offers-btn', ...ctaRow));
  block.replaceChildren(top, div('offers-spacer', div('offers-pin', box)));
  scrollCollapse(block);
}
