/*
 * cwhero — model hero with a full-bleed background video (cw-hero), price box and CTAs.
 * Content rows (recognised by content, any order):
 *   video links (.mp4; first = desktop >= 1024px, second = small screens),
 *   h1 + intro paragraph (em in the h1 = the pretitle line),
 *   price: label / value (sup = footnote index) / conditions — three paragraphs,
 *   CTAs (em link = secondary, strong link = primary), badge image, scroll hint text.
 * Behaviour: video autoplays muted once (no loop); the hero layer leaves with the scroll.
 * @ew-exempt video source links — read for the <video> sources, kept hidden in the DOM.
 * Decode tier: template-slotted.
 */

import { onScrollFrame } from '../../scripts/scroll.js';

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

const SCROLL_ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" '
  + 'aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M12.884 14.682L18.354 '
  + '9.212L17.646 8.505L12.177 13.975C12.079 14.073 11.921 14.073 11.823 13.975L6.354 8.505L5.646 '
  + '9.212L11.116 14.682C11.604 15.17 12.396 15.17 12.884 14.682Z"/></svg>';

export default function decorate(block) {
  if (block.querySelector(':scope > .cwhero-bg')) return;
  const bg = el('div', 'cwhero-bg', { 'aria-hidden': 'true' });
  const src = el('div', 'cwhero-src');
  const container = el('div', 'shell cwhero-layer');
  const wrapper = el('div', 'cwhero-wrapper');
  const bottom = el('div', 'cwhero-bottom');
  container.append(wrapper);
  const rows = [...block.children];
  const videos = [];
  let badge;
  let scroll;
  let price;

  rows.forEach((row) => {
    const cell = row.firstElementChild || row;
    const mp4 = [...cell.querySelectorAll('a[href$=".mp4"]')];
    if (mp4.length) {
      mp4.forEach((a) => {
        videos.push(a.getAttribute('href'));
        src.append(unitOf(a, cell));
      });
      return;
    }
    const h1 = cell.querySelector('h1');
    if (h1) {
      [...h1.childNodes].forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE && n.textContent.trim()) {
          const name = el('span', 'cwhero-name');
          n.before(name);
          name.append(n);
        }
      });
      const rest = [...cell.children].filter((c) => c !== h1);
      wrapper.append(moveInto(el('div', 'cwhero-title'), [h1]));
      if (rest.length) wrapper.append(moveInto(el('div', 'cwhero-text'), rest));
      return;
    }
    const links = [...cell.querySelectorAll('a[href]')];
    if (links.length) {
      links.forEach((a) => {
        const primary = a.classList.contains('primary') || (!a.classList.contains('secondary')
          && !a.closest('em'));
        a.classList.remove('button', 'primary', 'secondary', 'accent');
        const look = primary ? 'btn-primary' : 'btn-secondary';
        bottom.append(moveInto(el('div', `cwhero-cta btn ${look}`), [unitOf(a, cell)]));
      });
      return;
    }
    if (cell.querySelector('picture, img')) {
      badge = moveInto(el('div', 'cwhero-euroncap'), [...cell.childNodes]);
      return;
    }
    const paras = cell.querySelectorAll(':scope > p');
    if (paras.length >= 2 && !price) {
      const [label, value, ...rest] = paras;
      price = el('div', 'cwhero-price');
      const main = el('div', 'cwhero-price-main');
      main.append(moveInto(el('div', 'cwhero-price-title'), [label]));
      main.append(moveInto(el('div', 'cwhero-price-value'), [value]));
      price.append(main);
      if (rest.length) price.append(moveInto(el('div', 'cwhero-price-suffix'), rest));
      return;
    }
    scroll = el('div', 'cwhero-scroll', { 'aria-hidden': 'true' });
    scroll.append(moveInto(el('div', 'cwhero-scroll-label'), [...cell.childNodes]));
    scroll.insertAdjacentHTML('beforeend', SCROLL_ICON);
  });

  if (price) wrapper.append(price);
  if (bottom.children.length) wrapper.append(bottom);
  if (badge) container.append(badge);
  if (scroll) container.append(scroll);

  if (videos.length) {
    const video = el('video', 'cwhero-video', { preload: 'auto' });
    video.muted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('autoplay', '');
    video.setAttribute('playsinline', '');
    videos.forEach((href, i) => {
      const source = el('source', '', { src: href, type: 'video/mp4' });
      if (i === 0 && videos.length > 1) source.setAttribute('media', '(min-width: 1024px)');
      video.append(source);
    });
    bg.append(video);
    video.play().catch(() => {});
  }
  bg.append(src);
  rows.forEach((row) => row.remove());
  block.append(bg, container);

  // hero curtain: the fixed layers leave with the scroll (live: GSAP curtain)
  const layers = [bg, container];
  onScrollFrame({
    measure: () => ({ vh: window.innerHeight, scrollY: window.scrollY }),
    mutate: ({ vh, scrollY }) => {
      const y = Math.min(scrollY, vh);
      layers.forEach((layer) => {
        layer.style.transform = y ? `translateY(${-y}px)` : '';
        layer.style.visibility = scrollY >= vh ? 'hidden' : '';
      });
    },
  });
}
