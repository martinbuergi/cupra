/*
 * anav — in-page anchor navigation (ds-secondary-navigation), fixed at the viewport bottom.
 * Content: one row with a list of `#anchor` links; one row with the CTAs
 * (em link = secondary, strong link = primary). Sections with `Anchor` section metadata
 * become the link targets. The CTAs show once the page is scrolled past the hero.
 * Decode tier: template-slotted.
 */

import { onScrollFrame } from '../../scripts/scroll.js';

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

const BTN_CSS = ':host{display:inline-flex}::slotted(*){display:contents}'
  + 'a{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;'
  + 'height:48px;max-width:100%;padding:12px 16px;border:0;border-radius:6px;font-size:16px;'
  + 'line-height:24px;font-weight:500;letter-spacing:var(--ls);'
  + 'text-decoration:none;white-space:nowrap;cursor:pointer;box-sizing:border-box}'
  + '.primary{background:var(--c-text);color:var(--c-ink)}'
  + '.secondary{border:2px solid var(--c-text);background:var(--c-glass);color:var(--c-text)}';

/* ds-button host: the authored link text stays in the light DOM, the shadow link draws it
   (EW6: the href is read, then the inner anchor is unwrapped) */
function shadowButton(host, a, look) {
  const link = el('a', look, { href: a.getAttribute('href') });
  if (a.title) link.title = a.title;
  link.append(document.createElement('slot'));
  const style = document.createElement('style');
  style.textContent = BTN_CSS;
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
  root.replaceChildren(style, link);
  a.replaceWith(...a.childNodes);
}

function ctaUnits(root) {
  return [...root.querySelectorAll('a[href]')].map((a) => {
    const primary = a.classList.contains('primary') || (!a.classList.contains('secondary')
      && !a.closest('em'));
    const node = a.closest('p') || a.closest('strong, em') || a;
    return { node, primary, a };
  });
}

export default function decorate(block) {
  if (block.querySelector(':scope > .anav-bar')) return;
  document.querySelectorAll('main .section[data-anchor]').forEach((s) => {
    if (!s.id) s.id = s.dataset.anchor;
  });
  block.setAttribute('role', 'navigation');
  block.setAttribute('aria-label', 'Navegación de la página');
  const bar = el('div', 'anav-bar');
  const rows = [...block.children];
  rows.forEach((row) => {
    const list = row.querySelector('ul, ol');
    if (list) {
      const links = el('div', 'anav-links');
      links.append(list);
      bar.append(links);
      return;
    }
    ctaUnits(row).forEach(({ node, primary, a }) => {
      const host = el('span', `anav-cta anav-cta-${primary ? 'primary' : 'secondary'}`);
      host.append(node);
      shadowButton(host, a, primary ? 'primary' : 'secondary');
      bar.append(host);
    });
  });
  rows.forEach((row) => row.remove());
  block.append(bar);

  const links = [...bar.querySelectorAll('.anav-links a[href^="#"]')];
  const targets = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  const docTop = (t) => t.getBoundingClientRect().top + window.scrollY;
  onScrollFrame({
    measure: () => {
      const vh = window.innerHeight;
      let cur = 0;
      targets.forEach((t, i) => {
        if (t && docTop(t) <= window.scrollY + vh * 0.5) cur = i;
      });
      return { scrolled: window.scrollY > vh * 0.9, cur };
    },
    mutate: ({ scrolled, cur }) => {
      block.classList.toggle('is-scrolled', scrolled);
      links.forEach((a, i) => {
        if (i === cur) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    },
  });
}
