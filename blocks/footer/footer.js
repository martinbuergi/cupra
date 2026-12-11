/*
 * footer — CUPRA global footer: language row, link-group accordions, social, legal, copyright.
 * Contract: design/components/footer.json
 */
import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

const desktop = window.matchMedia('(width >= 1024px)');
const NETWORKS = [
  ['instagram', 'instagram'], ['youtu', 'youtube'], ['wa.me', 'whatsapp'], ['whatsapp', 'whatsapp'],
  ['facebook', 'facebook'], ['twitter', 'x'], ['x.com', 'x'], ['vimeo', 'vimeo'],
];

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

async function loadFooter() {
  const meta = getMetadata('footer');
  const [, first] = window.location.pathname.split('/');
  const locale = /^[a-z]{2}(-[a-z]{2})?$/.test(first || '') ? first : '';
  const paths = meta ? [new URL(meta, window.location).pathname]
    : [locale && `/${locale}/footer`, '/footer'].filter(Boolean);
  // eslint-disable-next-line no-restricted-syntax
  for (const path of paths) {
    // eslint-disable-next-line no-await-in-loop
    const fragment = await loadFragment(path);
    if (fragment) return fragment;
  }
  return null;
}

/* sections are recognised by content: headings = link groups, social hosts = social row */
function classify(fragment) {
  const found = { lists: [] };
  [...fragment.querySelectorAll(':scope > .section')].forEach((section) => {
    if (section.querySelector('.metadata')) return;
    const social = [...section.querySelectorAll('li a')]
      .some((a) => NETWORKS.some(([k]) => a.href.includes(k)));
    if (section.querySelector('h2, h3')) found.menu = section;
    else if (section.querySelector('ul') && social) found.social = section;
    else if (section.querySelector('ul')) found.legal = section;
    else if (!section.querySelector('p')) found.empty = section;
    else if (!found.lang && !found.menu) found.lang = section;
    else if (!found.copy) found.copy = section;
  });
  return found;
}

function buildLang(section) {
  const list = el('ul', 'ft-lang');
  [...(section?.querySelectorAll('p') || [])].forEach((p, i) => {
    const item = el('li', 'ft-lang-item');
    if (i === 0) {
      const link = el('a', 'ft-lang-link', { role: 'button', tabindex: '0' });
      const pic = p.querySelector('picture, img');
      if (pic) {
        const img = pic.querySelector('img') || pic;
        img.classList.add('ft-lang-flag');
        link.append(img);
        if (pic !== img) pic.remove();
      } else {
        link.append(el('span', 'mi mi-globe ft-lang-flag'));
      }
      moveInto(link, [...p.childNodes]);
      item.append(link);
    } else {
      item.append(moveInto(el('span'), [...p.childNodes]));
    }
    list.append(item);
  });
  return list;
}

function buildMenu(section) {
  const menu = el('div', 'ft-menu');
  const grid = el('div', 'ft-menu-grid');
  const wrapper = section?.querySelector('.default-content-wrapper') || section;
  let group = null;
  [...(wrapper?.children || [])].forEach((node) => {
    if (/^H[1-6]$/.test(node.tagName)) {
      group = el('div', 'ft-group');
      const title = el('div', 'ft-group-title');
      const toggle = el('button', 'ft-group-toggle', { type: 'button', 'aria-expanded': 'true' });
      toggle.setAttribute('aria-label', node.textContent.trim());
      toggle.addEventListener('click', () => {
        const collapsed = group.classList.toggle('is-collapsed');
        toggle.setAttribute('aria-expanded', String(!collapsed));
      });
      title.append(node, toggle);
      group.append(title);
      grid.append(group);
    } else if (node.tagName === 'UL' && group) {
      group.append(moveInto(el('div', 'ft-group-list'), [node]));
    }
  });
  desktop.addEventListener('change', () => grid.querySelectorAll('.ft-group.is-collapsed')
    .forEach((g) => g.classList.remove('is-collapsed')));
  menu.append(grid);
  return menu;
}

function buildSocial(section) {
  const wrap = el('div', 'ft-social', { 'aria-label': 'Social Media' });
  const list = section?.querySelector('ul');
  if (!list) return wrap;
  list.querySelectorAll('a').forEach((a) => {
    const net = NETWORKS.find(([k]) => a.href.includes(k))?.[1];
    const label = moveInto(el('span', 'sr-only'), [...a.childNodes]);
    a.title = label.textContent.trim() || `${net} social media button`;
    a.target = '_blank';
    a.rel = 'noopener';
    a.append(el('span', `mi mi-${net || 'arrow-right'}`), label);
  });
  wrap.append(list);
  return wrap;
}

function buildLegal(section) {
  const wrap = el('div', 'ft-legal', { 'aria-label': 'Legal and Corporate Information' });
  const list = section?.querySelector('ul');
  if (list) wrap.append(list);
  return wrap;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  if (block.querySelector('.site-footer')) return; // EW9: re-entrant
  const fragment = await loadFooter();
  block.textContent = '';
  if (!fragment) return;
  const found = classify(fragment);
  const footer = el('div', 'site-footer');
  const shell = el('div', 'shell');
  const content = el('div', 'site-footer-content');
  content.append(buildLang(found.lang), buildMenu(found.menu));
  const bottom = el('div', 'ft-bottom');
  const copy = el('div', 'ft-copy');
  const copyWrapper = found.copy?.querySelector('.default-content-wrapper') || found.copy;
  if (copyWrapper) moveInto(copy, [...copyWrapper.children]);
  bottom.append(buildSocial(found.social), buildLegal(found.legal), copy);
  shell.append(content, bottom);
  footer.append(shell);
  block.append(footer);
}
