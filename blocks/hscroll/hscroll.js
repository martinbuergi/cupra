/*
 * hscroll — horizontal-scroll cards. Desktop: the stage pins and the track moves 1:1 with the
 * scroll; a card with a video plays it on hover. Small screens: a swipeable row.
 * Content: a heading row (h2 + paragraph), then one row per card:
 *   media cell (poster image, optional .mp4 link) | h3, paragraph, optional link (VER MÁS).
 * @ew-exempt video source links — read for the <video> source, kept hidden in the DOM.
 * Decode tier: reconstructive (cards classified by content).
 */

import { reveal, onScrollFrame, requestScrollFrame } from '../../scripts/scroll.js';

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

const desktop = window.matchMedia('(width >= 1024px)');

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

function card(row) {
  const article = el('article', 'hcard');
  const cells = [...row.children];
  const mediaCell = cells.find((c) => c.querySelector('picture, img'));
  const body = cells.find((c) => c !== mediaCell) || el('div');
  const media = el('div', 'hcard-media');
  if (mediaCell) {
    const mp4 = mediaCell.querySelector('a[href$=".mp4"]');
    if (mp4) {
      const src = el('div', 'hcard-src');
      src.append(unitOf(mp4, mediaCell));
      const poster = moveInto(el('div', 'hcard-poster'), [...mediaCell.childNodes]);
      const video = el('video', 'hcard-video', {
        muted: '', loop: '', playsinline: '', preload: 'auto',
      });
      video.muted = true;
      video.append(el('source', '', { src: mp4.getAttribute('href'), type: 'video/mp4' }));
      media.append(poster, video, src);
      article.addEventListener('mouseenter', () => {
        if (desktop.matches) video.play().catch(() => {});
      });
      article.addEventListener('mouseleave', () => video.pause());
    } else {
      media.append(moveInto(el('div', 'hcard-image'), [...mediaCell.childNodes]));
    }
  }
  const content = el('div', 'hcard-content');
  const link = body.querySelector('a[href]');
  let cta;
  if (link) {
    article.classList.add('hcard-has-cta');
    cta = moveInto(el('div', 'hcard-cta'), [unitOf(link, body)]);
    shadowLink(cta, link);
  }
  [...body.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
    const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
    content.append(moveInto(el('div', isHead ? 'hcard-title' : 'hcard-text'), [n]));
  });
  if (cta) content.append(cta);
  article.append(media, content);
  return { article, content };
}

export default function decorate(block) {
  if (block.querySelector(':scope > .hscroll-stage')) return;
  const stage = el('div', 'hscroll-stage');
  const container = el('div', 'shell hscroll-inner');
  const top = el('div', 'hscroll-top');
  const list = el('div', 'hscroll-list');
  const track = el('div', 'hscroll-track');
  list.append(track);
  const rows = [...block.children];
  const contents = [];
  const heads = [];
  rows.forEach((row) => {
    if (row.querySelector('picture, img')) {
      const { article, content } = card(row);
      track.append(article);
      contents.push(content);
      return;
    }
    [...row.children].forEach((cell) => {
      [...cell.childNodes].forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
        const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
        const part = moveInto(el('div', isHead ? 'hscroll-title' : 'hscroll-text'), [n]);
        heads.push(part);
        top.append(part);
      });
    });
  });
  container.append(top, list);
  stage.append(container);
  rows.forEach((row) => row.remove());
  block.append(stage);

  let hMax = 0;
  const layout = () => {
    if (!desktop.matches) {
      block.style.height = '';
      track.style.transform = '';
      stage.classList.add('is-revealed');
      return;
    }
    const cs = getComputedStyle(container);
    const avail = container.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    hMax = Math.max(0, track.scrollWidth - avail);
    block.style.height = `${window.innerHeight + hMax}px`;
  };
  onScrollFrame({
    measure: () => {
      const d = desktop.matches;
      const start = block.getBoundingClientRect().top + window.scrollY;
      return {
        d,
        start,
        y: window.scrollY,
        end: start + block.offsetHeight - stage.offsetHeight,
        inView: d ? null
          : contents.map((c) => c.getBoundingClientRect().top < window.innerHeight * 0.8),
      };
    },
    mutate: ({
      d, start, y, end, inView,
    }) => {
      if (d) {
        // the live track keeps its 1:1 travel after the pin releases
        const t = start - y;
        track.style.transform = `translateX(${t}px)`;
        stage.classList.toggle('is-revealed', t <= 0);
        stage.classList.toggle('is-pinned', y > start && y < end);
        stage.classList.toggle('is-pinned-end', y >= end && end > start);
      } else {
        stage.classList.remove('is-pinned', 'is-pinned-end');
      }
      contents.forEach((c, i) => {
        if (d) c.classList.add('is-in');
        else c.classList.toggle('is-in', inView[i]);
      });
    },
  });
  // the track width sets the block height (resize, load, track size); then re-run the scroll task
  const relayout = () => {
    layout();
    requestScrollFrame();
  };
  window.addEventListener('resize', relayout);
  window.addEventListener('load', relayout);
  // the section is hidden until it has loaded: measure again once the track has a size
  if (window.ResizeObserver) new ResizeObserver(relayout).observe(track);
  relayout();
  reveal(heads);
}
