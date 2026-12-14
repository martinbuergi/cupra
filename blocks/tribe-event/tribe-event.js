import { toClassName } from '../../scripts/aem.js';

/**
 * tribe-event — one CUPRA Tribe experience (event, sport, draw, drive or reward).
 *
 * Authoring: one block; its content can sit in one cell or several. Parts are found by
 * element type, not by position in the table:
 *   plain link before the h1            → back link
 *   paragraph before the h1             → kind (Event, Sport, Draw, Drive, Reward)
 *   h1                                  → title
 *   other paragraphs and lists          → summary
 *   list whose items start in bold      → facts (**When** Fri 16 Jan · 20:00)
 *   h2 and what follows it              → a detail section (What's included, Good to know)
 *   bold or italic link alone in a line → button (bold = primary, italic = secondary)
 * Section Metadata `Tone` (#rrggbb) colours the panel; otherwise the kind's colour is used.
 */

function el(tag, className, ...kids) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  e.append(...kids.filter(Boolean));
  return e;
}

const isButton = (item) => item.tagName === 'P'
  && (item.classList.contains('button-wrapper') || Boolean(item.querySelector('a.button')));

const isPlainLink = (item) => {
  const links = item.tagName === 'P' ? item.querySelectorAll('a[href]') : [];
  return links.length === 1 && item.textContent.trim() === links[0].textContent.trim();
};

const isFacts = (item) => item.tagName === 'UL' && item.children.length > 0
  && [...item.children].every((li) => {
    const label = li.querySelector('strong');
    return label && li.textContent.trim().startsWith(label.textContent.trim());
  });

export default function decorate(block) {
  const items = [...block.querySelectorAll(':scope > div > div')].flatMap((cell) => [...cell.children]);
  const title = items.find((item) => item.tagName === 'H1')
    || items.find((item) => /^H[1-6]$/.test(item.tagName));
  const titleAt = items.indexOf(title);

  const hero = el('div', 'tribe-event-hero');
  const summary = el('div', 'tribe-event-summary');
  const facts = el('div', 'tribe-event-facts');
  const details = el('div', 'tribe-event-details');
  const actions = el('div', 'tribe-event-actions');
  let detail = null;
  let detailBody = null;

  items.forEach((item, i) => {
    if (isButton(item)) {
      actions.append(item);
    } else if (i < titleAt) {
      if (isPlainLink(item)) {
        hero.append(el('div', 'tribe-event-back', item));
      } else {
        block.dataset.kind = toClassName(item.textContent);
        hero.append(el('div', 'tribe-event-kind', item));
      }
    } else if (item === title) {
      hero.append(el('div', 'tribe-event-title', item));
    } else if (isFacts(item)) {
      facts.append(item);
      detail = null;
    } else if (/^H[2-6]$/.test(item.tagName)) {
      detailBody = el('div', 'tribe-event-section-body');
      detail = el('section', 'tribe-event-section', item, detailBody);
      details.append(detail);
    } else if (detail) {
      detailBody.append(item);
    } else {
      summary.append(item);
    }
  });

  const tone = block.closest('.section')?.dataset.tone?.trim();
  if (tone && CSS.supports('color', tone)) block.style.setProperty('--tone', tone);

  if (summary.children.length) hero.append(summary);
  const body = el('div', 'tribe-event-body');
  [facts, details, actions].forEach((part) => {
    if (part.children.length) body.append(part);
  });

  const inner = el('div', 'tribe-event-inner', hero);
  if (body.children.length) inner.append(body);
  block.replaceChildren(inner);
}
