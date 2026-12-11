/**
 * hero — CUPRA car-range hero: one full-viewport item per model (video or image ground,
 * eyebrow, model name, lede, monthly price + footnote, CTAs) and a thumb rail that switches
 * the active item (opacity 3 s ease, underline keyframe on the active thumb link).
 * Decode tier: template-slotted (prototype `section.hero`), authored nodes MOVED by role.
 *
 * Authoring rows — one row per model, cells classified by content, never by index:
 *   ground cell (before the cell holding the headings): a picture, or a link to an .mp4
 *   copy cell (the cell with the headings): h2 eyebrow, h2 model name, lede <p>,
 *     price title <p>, price <p> with a <sup> footnote index, conditions <p>,
 *     CTAs (<em> secondary, <strong> primary)
 *   thumb cell (after the copy cell): picture, the model name <p> (inactive thumb) and the
 *     link to the model page (active thumb)
 * The first row is active at rest.
 *
 * @ew-exempt <a> video source link (ground cell) — read as the <video> src, never displayed
 */

const PAUSE = '/blocks/hero/pause.svg';
const PLAY = '/blocks/hero/play.svg';

function wrapNode(node, className) {
  const w = document.createElement('div');
  w.className = className;
  w.append(node);
  return w;
}

function div(className, ...kids) {
  const d = document.createElement('div');
  d.className = className;
  d.append(...kids);
  return d;
}

/* authored elements of a cell; expands the runtime's media-led <p> fold (#104) */
function cellNodes(cell) {
  if (!cell) return [];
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

const isMedia = (el) => el.matches('picture, img') || el.querySelector('picture, img');
/* the picture itself (never its <p>): a moved picture keeps its image index */
const media = (el) => {
  const m = el.matches('picture, img') ? el : el.querySelector('picture, img');
  return m.closest('picture') || m;
};

function buildGround(nodes) {
  const bg = div('hero-bg');
  nodes.forEach((n) => {
    const a = n.matches('a') ? n : n.querySelector('a[href*=".mp4"]');
    if (a && /\.mp4(\?|$)/.test(a.getAttribute('href'))) {
      const video = document.createElement('video');
      video.className = 'hero-video';
      video.muted = true;
      video.loop = true;
      video.autoplay = true;
      video.playsInline = true;
      ['muted', 'loop', 'autoplay', 'playsinline'].forEach((k) => video.setAttribute(k, ''));
      video.setAttribute('aria-hidden', 'true');
      video.src = a.getAttribute('href');
      bg.append(video);
      n.remove();
    } else if (isMedia(n)) {
      bg.append(media(n));
    }
  });
  return bg;
}

function buildCopy(nodes) {
  const info = div('hero-info');
  const ctas = div('hero-ctas');
  const heads = nodes.filter((n) => /^H[1-6]$/.test(n.tagName));
  const title = heads[heads.length - 1];
  const eyebrow = heads.length > 1 ? heads[0] : null;
  const paras = nodes.filter((n) => n.tagName === 'P' && !n.querySelector('a'));
  const priceIdx = paras.findIndex((p) => p.querySelector('sup'));
  const priceTitle = priceIdx > 0 ? paras[priceIdx - 1] : null;
  const price = priceIdx >= 0 ? paras[priceIdx] : null;
  const after = priceIdx >= 0 ? paras.slice(priceIdx + 1) : [];
  const before = paras.filter((p) => p !== priceTitle && p !== price && !after.includes(p));
  if (eyebrow) info.append(wrapNode(eyebrow, 'hero-eyebrow'));
  if (title) info.append(wrapNode(title, 'hero-title'));
  if (before.length) info.append(div('hero-desc', ...before));
  if (price) {
    const group = div('hero-price-group');
    if (priceTitle) group.append(wrapNode(priceTitle, 'hero-price-title'));
    group.append(wrapNode(price, 'hero-price'));
    const prices = div('hero-prices', group);
    if (after.length) prices.append(div('hero-price-suffix', ...after));
    info.append(prices);
  }
  nodes.filter((n) => n.tagName === 'P' && n.querySelector('a'))
    .forEach((p) => ctas.append(p));
  // leftovers (lists, extra headings) stay visible in the info column
  nodes.filter((n) => !info.contains(n) && !ctas.contains(n)).forEach((n) => info.append(n));
  return div('shell hero-content', info, ctas);
}

function buildThumb(nodes, i, total) {
  const car = div('hero-car');
  car.setAttribute('role', 'group');
  car.setAttribute('aria-label', `${i + 1} / ${total}`);
  const pic = nodes.find(isMedia);
  if (pic) car.append(div('hero-car-img', media(pic)));
  const link = nodes.find((n) => n !== pic && (n.matches('a') || n.querySelector('a')));
  // the plain name shows on an inactive thumb, the link (name + arrow) on the active one
  nodes.filter((n) => n !== pic && n !== link).forEach((n) => car.append(div('hero-car-text', n)));
  if (link) car.append(div('hero-car-label', link));
  return car;
}

function mediaControl(video) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'media-control';
  // the source names the control by its size: small under 768px, medium above
  const size = window.matchMedia('(width >= 768px)').matches ? 'medium' : 'small';
  btn.setAttribute('aria-label', `pause media ${size}`);
  btn.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" '
    + 'pathLength="100" stroke-dasharray="100" stroke-dashoffset="93"></circle></svg>'
    + `<img src="${PAUSE}" alt="">`;
  btn.addEventListener('click', () => {
    const icon = btn.querySelector('img');
    if (video.paused) {
      video.play();
      icon.src = PAUSE;
      btn.setAttribute('aria-label', `pause media ${size}`);
    } else {
      video.pause();
      icon.src = PLAY;
      btn.setAttribute('aria-label', `play media ${size}`);
    }
  });
  return btn;
}

export default function decorate(block) {
  const rows = [...block.querySelectorAll(':scope > div')];
  const items = [];
  const cars = [];
  rows.forEach((row) => {
    const cells = [...row.children];
    const copyAt = cells.findIndex((c) => c.querySelector('h1, h2, h3, h4, h5, h6'));
    if (copyAt < 0) return;
    const ground = cells.slice(0, copyAt).flatMap(cellNodes);
    const thumb = cells.slice(copyAt + 1).flatMap(cellNodes);
    const item = div('hero-item', buildGround(ground), buildCopy(cellNodes(cells[copyAt])));
    const video = item.querySelector('video');
    if (video) item.append(mediaControl(video));
    items.push(item);
    cars.push(thumb);
  });
  if (!items.length) return;
  const track = div('hero-cars-track', ...cars.map((t, i) => buildThumb(t, i, cars.length)));
  const thumbs = [...track.children];
  const activate = (i) => {
    items.forEach((it, k) => it.classList.toggle('mod-active', k === i));
    thumbs.forEach((c, k) => c.classList.toggle('mod-active', k === i));
  };
  thumbs.forEach((car, i) => car.addEventListener('click', (e) => {
    if (car.classList.contains('mod-active')) return;
    e.preventDefault();
    activate(i);
  }));
  activate(0);
  block.replaceChildren(...items, div('hero-cars', track));
}
