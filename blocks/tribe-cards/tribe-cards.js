import { toClassName } from '../../scripts/aem.js';

/**
 * tribe-cards — grid of CUPRA Tribe experiences, each card links to its page.
 *
 * Authoring: one row per card; its content can sit in one cell or several.
 *   paragraph before the heading → kind (Event, Sport, Draw, Drive, Reward), sets the card colour
 *   heading with a link          → title; the link makes the whole card clickable
 *   paragraphs after the heading → details such as date and cost
 */

function el(tag, className, ...kids) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  e.append(...kids.filter(Boolean));
  return e;
}

function decorateCard(row) {
  const items = [...row.children].flatMap((cell) => [...cell.children]);
  const title = items.find((item) => /^H[1-6]$/.test(item.tagName))
    || items.find((item) => item.querySelector('a[href]'));
  if (!title) return null;
  const titleAt = items.indexOf(title);

  const li = el('li', 'tribe-cards-card');
  const panel = el('div', 'tribe-cards-panel');
  const meta = el('div', 'tribe-cards-meta');

  items.forEach((item, i) => {
    if (i < titleAt) {
      li.dataset.kind = toClassName(item.textContent);
      panel.append(el('div', 'tribe-cards-kind', item));
    } else if (item === title) {
      panel.append(el('div', 'tribe-cards-title', item));
    } else {
      meta.append(item);
    }
  });

  li.append(panel);
  if (meta.children.length) li.append(meta);
  if (title.querySelector('a[href]')) li.classList.add('has-link');
  return li;
}

export default function decorate(block) {
  const ul = el('ul');
  [...block.children].forEach((row) => {
    const card = decorateCard(row);
    if (card) ul.append(card);
  });
  block.replaceChildren(ul);
}
