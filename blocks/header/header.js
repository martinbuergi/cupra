/*
 * header — CUPRA global top bar + navigation drawer (cmp-global-top / cmp-global-navigation).
 * Contract: design/components/header.json
 */
import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

const desktop = window.matchMedia('(width >= 1024px)');
const INSTRUMENTATION = ['data-prose-index', 'data-image-index', 'data-block-index'];

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

/* EW4: a presentational clone never carries the editor's indexes */
function stripInstrumentation(node) {
  [node, ...node.querySelectorAll('*')].forEach((n) => {
    INSTRUMENTATION.forEach((a) => n.removeAttribute?.(a));
  });
  return node;
}

/* the delivered pipeline wraps list-item content in <p> (#98): read through it */
function flatNodes(li) {
  return [...li.childNodes].flatMap((n) => (n.nodeName === 'P' ? [...n.childNodes] : [n]))
    .filter((n) => n.nodeName !== 'UL' && n.nodeName !== 'OL');
}

const COOKIE_CSS = ':host{display:contents}.b{display:flex;align-items:center;justify-content:center;'
  + 'gap:8px;height:48px;padding:12px 16px;border-radius:6px;font:500 16px/24px var(--font);'
  + 'letter-spacing:.5px;text-transform:uppercase;color:#a7b5be;cursor:pointer}';
const A11Y_CSS = ':host{display:block}button{display:flex;align-items:center;justify-content:center;'
  + 'width:40px;height:40px;padding:0;border:1px solid transparent;border-radius:100000px;'
  + 'background:#474852;cursor:pointer}img{display:block;width:20px;height:20px}';

/* canon's ds-* hosts: styles live in a shadow root, so authored text keeps its own box */
function shadowHost(host, css, inner) {
  const root = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = css;
  root.append(style, inner);
  return host;
}

function moveInto(target, nodes) {
  nodes.forEach((n) => target.append(n));
  return target;
}

async function loadNav() {
  const meta = getMetadata('nav');
  const [, first] = window.location.pathname.split('/');
  const locale = /^[a-z]{2}(-[a-z]{2})?$/.test(first || '') ? first : '';
  const paths = meta ? [new URL(meta, window.location).pathname]
    : [locale && `/${locale}/nav`, '/nav'].filter(Boolean);
  // eslint-disable-next-line no-restricted-syntax
  for (const path of paths) {
    // eslint-disable-next-line no-await-in-loop
    const fragment = await loadFragment(path);
    if (fragment) return fragment;
  }
  return null;
}

/* authored sections are recognised by content, never by position (authors add and drop them) */
function classify(fragment) {
  const found = {};
  [...fragment.querySelectorAll(':scope > .section')].forEach((section) => {
    if (section.querySelector('.metadata')) return;
    const list = section.querySelector('ul');
    if (list && list.querySelector('li ul')) found.menu = section;
    else if (list && list.querySelector('a')) found.links = section;
    else if (list) found.filters = section;
    else if (section.querySelector('picture, img') && !found.brand) found.brand = section;
    else if (section.querySelector('p')) found.tools = section;
  });
  return found;
}

function buildLogo(brand) {
  const link = brand?.querySelector('a');
  const pic = brand?.querySelector('picture') || brand?.querySelector('img');
  if (!link) return el('span', 'site-header-logo');
  const label = el('span', 'sr-only');
  moveInto(label, [...link.childNodes]);
  link.className = 'site-header-logo';
  link.setAttribute('aria-label', label.textContent.trim() || 'Go to Homepage');
  if (pic) link.append(pic);
  // the logo is always above the fold: don't let the default lazy loading delay it
  link.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
  link.append(label);
  return link;
}

/* a link entry: the authored <a> becomes a.nlink with its text in span.nlink-text */
function linkEntry(a) {
  const wrap = el('div', 'gnav-cta-wrap');
  a.classList.add('nlink');
  a.title = a.title || a.textContent.trim();
  wrap.append(a);
  const text = el('span', 'nlink-text');
  moveInto(text, [...a.childNodes]);
  a.append(text);
  return wrap;
}

function modelEntry(li) {
  const nodes = flatNodes(li);
  const a = nodes.find((n) => n.nodeName === 'A');
  const pic = nodes.find((n) => n.nodeName === 'PICTURE' || n.nodeName === 'IMG');
  const item = el('li', 'nmodel');
  if (!a) return moveInto(item, nodes);
  a.className = 'nmodel-link';
  const title = el('span', 'nmodel-title');
  moveInto(title, [...a.childNodes]);
  const pre = el('span', 'nmodel-pretitle');
  moveInto(pre, nodes.filter((n) => n !== a && n !== pic));
  const media = el('div', 'nmodel-image-container');
  if (pic) {
    media.append(pic);
    pic.querySelector('img')?.classList.add('nmodel-image');
    if (pic.nodeName === 'IMG') pic.classList.add('nmodel-image');
  }
  a.append(media, pre, title);
  item.append(a);
  return item;
}

/* second-level content: models, titles, links and third-level groups, in authored order */
function buildContent(list) {
  const content = el('div', 'gnav-content', { 'aria-label': 'Global navigation second level' });
  let models = null;
  [...list.children].forEach((li) => {
    const nodes = flatNodes(li);
    const sub = li.querySelector(':scope > ul');
    if (li.querySelector('picture, img')) {
      if (!models) {
        models = el('ul', 'nmodels');
        content.append(models);
      }
      models.append(modelEntry(li));
      return;
    }
    models = null;
    if (sub) {
      const group = el('div', 'gnav-sub-items');
      const name = moveInto(el('span', 'gnav-sub-name', { role: 'button', tabindex: '0' }), nodes);
      const inner = el('div', 'gnav-sub-content', { 'aria-label': 'Global navigation third level' });
      [...sub.querySelectorAll(':scope > li')].forEach((s) => {
        const a = s.querySelector('a');
        if (a) inner.append(linkEntry(a));
      });
      group.append(name, inner);
      content.append(group);
    } else if (nodes.find((n) => n.nodeName === 'A')) {
      content.append(linkEntry(nodes.find((n) => n.nodeName === 'A')));
    } else if (li.textContent.trim()) {
      const title = el('div', 'ntitle-wrap');
      const inner = el('div', 'ntitle');
      inner.append(moveInto(el('span', 'ntitle-text'), nodes));
      title.append(inner);
      content.append(title);
    }
  });
  return content;
}

function buildLevel0(menu, links) {
  const level = el('ul', 'gnav-items mod-active');
  const list = menu?.querySelector('ul');
  [...(list?.children || [])].forEach((li) => {
    const sub = li.querySelector(':scope > ul');
    const nodes = flatNodes(li);
    if (sub) {
      const item = el('li', 'gnav-item');
      const name = moveInto(el('span', 'gnav-name', { role: 'button', tabindex: '0' }), nodes);
      item.append(name, buildContent(sub));
      level.append(item);
    } else if (nodes.find((n) => n.nodeName === 'A')) {
      const item = el('li', 'gnav-top-link');
      item.append(linkEntry(nodes.find((n) => n.nodeName === 'A')));
      level.append(item);
    }
  });
  const group = el('li', 'gnav-links');
  [...(links?.querySelectorAll('li') || [])].forEach((li) => {
    const nodes = flatNodes(li);
    const a = nodes.find((n) => n.nodeName === 'A');
    if (a) {
      group.append(linkEntry(a));
      return;
    }
    const item = moveInto(el('span', 'gnav-links-item', { role: 'button', tabindex: '0' }), nodes);
    if (/cookie/i.test(item.textContent)) item.classList.add('ot-sdk-show-settings');
    else item.setAttribute('aria-label', 'Button to open the accessibility menu');
    group.append(item);
  });
  if (group.children.length) level.append(group);
  return level;
}

function buildFilters(filters) {
  const row = el('div', 'nfilter');
  [...(filters?.querySelectorAll('li') || [])].forEach((li) => {
    row.append(moveInto(el('span', 'nfilter-item chip'), flatNodes(li)));
  });
  return row;
}

function buildBar(found) {
  const bar = el('div', 'site-header');
  const shell = el('div', 'shell site-header-bar');
  const actions = el('div', 'site-header-actions');
  const ctas = el('div', 'site-header-ctas');
  const tools = el('div', 'site-header-links');
  [...(found.tools?.querySelectorAll('p') || [])].forEach((p) => {
    const a = p.querySelector('a');
    if (a) {
      // canon span.btn > a: the box is the wrapper, the authored link stays a plain link (EW3)
      const look = a.classList.contains('primary') ? 'btn-primary' : 'btn-secondary';
      a.classList.remove('button', 'primary', 'secondary', 'accent');
      ctas.append(moveInto(el('span', `btn ${look}`), [p]));
    } else {
      // canon ds-host: the authored text sits on the host, a shadow box paints it
      const host = el('span', 'site-header-cookies ot-sdk-show-settings', { role: 'none' });
      shadowHost(host, COOKIE_CSS, moveInto(el('div', 'b', { role: 'button', tabindex: '0' }), [
        document.createElement('slot')]));
      moveInto(host, [...p.childNodes]);
      p.remove();
      tools.append(host);
    }
  });
  const a11y = el('span', 'site-header-a11y');
  const a11yButton = el('button', '', {
    type: 'button', 'aria-label': 'Button to open the accessibility menu',
  });
  a11yButton.append(el('img', '', {
    src: `${window.hlx.codeBasePath}/icons/person-open-arms.svg`, alt: '', width: '20', height: '20',
  }));
  shadowHost(a11y, A11Y_CSS, a11yButton);
  const menu = el('div', 'site-header-menu');
  const burger = el('button', 'burger', {
    type: 'button',
    'aria-label': 'Button to open the navigation menu',
    'aria-controls': 'gnav',
    'aria-expanded': 'false',
  });
  burger.append(el('span', 'burger-inner'));
  menu.append(burger);
  actions.append(ctas, tools, a11y, menu);
  shell.append(buildLogo(found.brand), actions);
  bar.append(shell);
  return { bar, ctas, burger };
}

function wireDrawer(chrome, nav, burger) {
  const levels = [...nav.querySelectorAll('.gnav-container > .gnav-items')];
  const secondary = nav.querySelector('.gnav-secondary-menu');
  const show = (i) => levels.forEach((l, k) => {
    l.classList.toggle('mod-active', k === i || (i > 0 && k === 0 && desktop.matches));
  });
  const clearActive = () => nav.querySelectorAll('.gnav-item.mod-active')
    .forEach((n) => n.classList.remove('mod-active'));
  const open = () => {
    chrome.classList.add('is-open');
    document.body.classList.add('is-scroll-locked');
    burger.setAttribute('aria-expanded', 'true');
    show(0);
  };
  const close = () => {
    chrome.classList.remove('is-open');
    document.body.classList.remove('is-scroll-locked');
    burger.setAttribute('aria-expanded', 'false');
    clearActive();
    burger.focus();
  };
  burger.addEventListener('click', () => (chrome.classList.contains('is-open') ? close() : open()));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && chrome.classList.contains('is-open')) close();
  });
  nav.querySelectorAll('.gnav-item').forEach((item) => {
    const name = item.querySelector('.gnav-name');
    const content = item.querySelector('.gnav-content');
    const drill = () => {
      clearActive();
      item.classList.add('mod-active');
      secondary.replaceChildren(...[...content.children]
        .map((c) => stripInstrumentation(c.cloneNode(true))));
      secondary.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
      show(1);
    };
    name.addEventListener('click', drill);
    name.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        drill();
      }
    });
  });
  nav.querySelectorAll('.gnav-back-cta').forEach((b) => b.addEventListener('click', () => show(0)));
  nav.addEventListener('click', (e) => {
    const sub = e.target.closest('.gnav-sub-name');
    if (sub) sub.parentElement.classList.toggle('is-open');
  });
  desktop.addEventListener('change', () => {
    if (chrome.classList.contains('is-open')) {
      show(nav.querySelector('.gnav-item.mod-active') ? 1 : 0);
    }
  });
}

function wireConsent(root) {
  root.querySelectorAll('.ot-sdk-show-settings').forEach((n) => n.addEventListener('click', () => {
    window.OneTrust?.ToggleInfoDisplay?.();
  }));
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  if (block.querySelector('.site-chrome')) return; // EW9: re-entrant
  const fragment = await loadNav();
  block.textContent = '';
  if (!fragment) return;
  const found = classify(fragment);
  const chrome = el('div', 'site-chrome');
  const { bar, ctas, burger } = buildBar(found);
  const nav = el('nav', 'gnav', { id: 'gnav', 'aria-label': 'Global navigation' });
  const container = el('div', 'gnav-container');
  const level1 = el('div', 'gnav-items');
  level1.append(
    el('span', 'gnav-back-cta', { role: 'button', tabindex: '0', 'aria-label': 'Back' }),
    buildFilters(found.filters),
    el('div', 'gnav-secondary-menu'),
  );
  const level2 = el('div', 'gnav-items');
  level2.append(
    el('span', 'gnav-back-cta', { role: 'button', tabindex: '0', 'aria-label': 'Back' }),
    el('div', 'gnav-ternary-menu'),
  );
  const drawerCtas = el('div', 'gnav-ctas');
  ctas.querySelectorAll('.btn').forEach((btn) => {
    const wrap = el('div', 'gnav-cta-wrap');
    const copy = el('span', `${btn.className} btn-md gnav-btn`);
    copy.append(stripInstrumentation(btn.querySelector('a').cloneNode(true)));
    wrap.append(copy);
    drawerCtas.append(wrap);
  });
  container.append(buildLevel0(found.menu, found.links), level1, level2, drawerCtas);
  nav.append(container);
  chrome.append(bar, nav);
  block.append(chrome);
  wireDrawer(chrome, nav, burger);
  wireConsent(chrome);
}
