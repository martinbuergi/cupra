/*
 * hspecs — trim header (header-specs + model-stats): back link, title, intro, key figures, image.
 * Content rows (recognised by content, any order):
 *   a paragraph with a link (back link); a heading + paragraph (title and intro);
 *   two-cell rows = one figure each: label | value (strong = the value, the rest = the unit);
 *   an image (the trim picture).
 * Decode tier: template-slotted, figures reconstructive.
 */

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function moveInto(target, nodes) {
  nodes.forEach((n) => target.append(n));
  return target;
}

const BACK_CSS = ':host{display:block}::slotted(*){display:contents}'
  + 'a{display:flex;align-items:flex-start;gap:8px;padding-bottom:calc(var(--sp-xl) + 7px);'
  + 'color:inherit;letter-spacing:var(--ls);text-decoration:none}'
  + 'svg{display:block;flex:none;width:24px;height:24px;fill:currentcolor}'
  + '.label{letter-spacing:0}';

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path '
  + 'fill-rule="evenodd" clip-rule="evenodd" d="M3.14644 11.6465C2.95118 11.8417 2.95118 12.1583 '
  + '3.14644 12.3536L9.64644 18.8536L10.3535 18.1465L4.7071 12.5L21 12.5L21 11.5L4.7071 11.5L10.3535 '
  + '5.85356L9.64644 5.14645L3.14644 11.6465Z"/></svg>';

/* ds back-link host: the authored label stays in the light DOM, the shadow link draws it
   (EW6: the href is read, then the inner anchor is unwrapped) */
function backLink(host, a) {
  const link = document.createElement('a');
  link.className = 'back-link';
  link.setAttribute('href', a.getAttribute('href'));
  if (a.title) link.title = a.title;
  link.innerHTML = ARROW;
  const label = el('span', 'label');
  label.append(document.createElement('slot'));
  link.append(label);
  const style = document.createElement('style');
  style.textContent = BACK_CSS;
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
  root.replaceChildren(style, link);
  a.replaceWith(...a.childNodes);
}

function figure(row) {
  const [label, value] = row.children;
  const item = el('div', 'hspecs-item');
  const dt = moveInto(el('dt', 'hspecs-label'), [...label.childNodes]);
  const dd = el('dd', 'hspecs-display');
  /* a text-only cell arrives wrapped in one <p> by the block loader: the p moves as it is
     (display: contents), its bare text becomes the unit in place */
  const unit = (n) => {
    const span = el('span', 'hspecs-unit');
    n.replaceWith(span);
    span.append(n);
    return span;
  };
  [...value.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) {
      if (!n.textContent.trim()) return;
      dd.append(unit(n));
      return;
    }
    if (n.nodeName === 'P') {
      [...n.childNodes].forEach((c) => {
        if (c.nodeType === Node.TEXT_NODE && c.textContent.trim()) unit(c);
      });
    }
    dd.append(n);
  });
  item.append(dt, dd);
  return item;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .shell')) return;
  const shell = el('div', 'shell hspecs-container');
  const content = el('div', 'hspecs-content');
  const back = el('div', 'hspecs-back');
  const title = el('div', 'hspecs-title');
  const text = el('div', 'hspecs-text');
  const stats = el('dl', 'hspecs-stats');
  const disclaimer = el('div', 'hspecs-disclaimer');
  const image = el('div', 'hspecs-image');
  const rows = [...block.children];
  rows.forEach((row) => {
    const cells = [...row.children];
    if (cells.length >= 2) {
      stats.append(figure(row));
      return;
    }
    const cell = cells[0] || row;
    if (cell.querySelector('picture, img')) {
      moveInto(image, [...cell.childNodes]);
      return;
    }
    if (cell.querySelector('h1, h2, h3, h4, h5, h6')) {
      [...cell.childNodes].forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
        const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
        if (isHead) {
          const span = el('span', 'hspecs-title-text');
          moveInto(span, [...n.childNodes]);
          n.append(span);
          title.append(n);
          return;
        }
        text.append(n);
      });
      return;
    }
    const link = cell.querySelector('a[href]');
    if (link && !back.children.length) {
      const host = el('span', 'hspecs-back-host');
      moveInto(host, [...cell.childNodes]);
      back.append(host);
      backLink(host, link);
      return;
    }
    moveInto(text, [...cell.childNodes]);
  });
  const statsWrap = el('div', 'hspecs-stats-wrap');
  statsWrap.append(stats);
  content.append(back, title, text);
  if (stats.children.length) content.append(statsWrap);
  content.append(disclaimer);
  shell.append(content);
  if (image.children.length) shell.append(image);
  rows.forEach((row) => row.remove());
  block.append(shell);
}
