/*
 * mca — My CUPRA App: head with a download trigger and three phone mock-ups (pinned on desktop,
 * the phones rise into place as the block scrolls in).
 * Content rows (recognised by content):
 *   head: h2, paragraph(s) and a strong paragraph (the download trigger label);
 *   cards: image cell | heading cell;
 *   dialog: a row without heading or image — the download dialog text (shown on the trigger).
 * Decode tier: template-slotted, cards reconstructive.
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

const PHONE_FROM = [700, -141, 700];

const BTN_CSS = ':host{display:inline-flex}::slotted(*){display:block}'
  + '.b{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;'
  + 'height:48px;max-width:100%;padding:12px 16px;border:0;border-radius:6px;font-size:16px;'
  + 'line-height:24px;font-weight:500;letter-spacing:var(--ls);'
  + 'white-space:nowrap;cursor:pointer;box-sizing:border-box;background:var(--c-text);'
  + 'color:var(--c-ink)}';

/* ds-button host: the authored label stays in the light DOM, the shadow box draws it */
function shadowButton(host) {
  const box = el('span', 'b');
  box.append(document.createElement('slot'));
  const style = document.createElement('style');
  style.textContent = BTN_CSS;
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
  root.replaceChildren(style, box);
}

export default function decorate(block) {
  if (block.querySelector(':scope > .mca-pin')) return;
  const pin = el('div', 'mca-pin');
  const container = el('div', 'shell mca-inner');
  const top = el('div', 'mca-top');
  const ctas = el('div', 'mca-ctas');
  const cards = el('div', 'mca-cards');
  const dialog = el('dialog', 'mca-dialog', { 'aria-label': 'My CUPRA App' });
  const rows = [...block.children];
  rows.forEach((row) => {
    const cells = [...row.children];
    const media = cells.find((c) => c.querySelector('picture, img'));
    if (media) {
      const card = el('article', 'mca-card');
      card.append(moveInto(el('div', 'mca-card-image'), [...media.childNodes]));
      cells.filter((c) => c !== media).forEach((c) => {
        card.append(moveInto(el('div', 'mca-card-title'), [...c.childNodes]));
      });
      cards.append(card);
      return;
    }
    const cell = cells[0] || row;
    if (!cell.querySelector('h1, h2, h3, h4, h5, h6')) {
      moveInto(dialog, [...cell.childNodes]);
      return;
    }
    [...cell.childNodes].forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
      const isHead = n.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(n.tagName);
      const isTrigger = !isHead && n.nodeType === Node.ELEMENT_NODE && n.querySelector('strong')
        && n.textContent.trim() === n.querySelector('strong').textContent.trim();
      if (isTrigger) {
        const trigger = moveInto(el('span', 'mca-download', {
          role: 'button', tabindex: '0',
        }), [n]);
        shadowButton(trigger);
        const open = () => {
          if (dialog.showModal) dialog.showModal();
        };
        trigger.addEventListener('click', open);
        trigger.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        });
        ctas.append(trigger);
        return;
      }
      top.append(moveInto(el('div', isHead ? 'mca-title' : 'mca-subtitle'), [n]));
    });
  });
  if (ctas.children.length) top.append(ctas);
  const close = el('span', 'mca-dialog-close', {
    role: 'button', tabindex: '0', 'aria-label': 'close',
  });
  close.addEventListener('click', () => dialog.close());
  dialog.prepend(close);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  container.append(top, cards);
  pin.append(container);
  rows.forEach((row) => row.remove());
  block.append(pin, dialog);

  const phones = [...cards.children];
  const desktop = window.matchMedia('(width >= 1024px)');
  const run = () => {
    const vh = window.innerHeight;
    const start = block.getBoundingClientRect().top + window.scrollY;
    const y = window.scrollY;
    if (!desktop.matches) {
      phones.forEach((p) => {
        p.style.transform = '';
      });
      pin.classList.remove('is-pinned', 'is-pinned-end');
      return;
    }
    const p = Math.min(1, Math.max(0, (y - (start - vh)) / vh));
    phones.forEach((phone, i) => {
      const sc = i === 1 ? 1 + 0.5 * (1 - p) : 1;
      phone.style.transform = `translateY(${(PHONE_FROM[i] || 0) * (1 - p)}px) scale(${sc})`;
    });
    const end = start + block.offsetHeight - pin.offsetHeight - 15;
    pin.classList.toggle('is-pinned', y > start && y < end);
    pin.classList.toggle('is-pinned-end', y >= end && end > start);
  };
  window.addEventListener('scroll', run, { passive: true });
  window.addEventListener('resize', run);
  window.addEventListener('load', run);
  run();
  reveal([top, cards]);
}
