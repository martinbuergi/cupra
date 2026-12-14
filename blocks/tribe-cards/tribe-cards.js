/**
 * tribe-cards — grid of CUPRA Tribe experiences, each card links to its page.
 *
 * Authoring: one row per card.
 *   cell 1: kind (first paragraph), linked title (heading or a lone link), then when / cost lines
 *   cell 2 (optional): tone colour, e.g. #6b4a8a
 * The title link makes the whole card clickable.
 */

function el(tag, className, ...kids) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  e.append(...kids.filter(Boolean));
  return e;
}

function decorateCard(row) {
  const [content, toneCell] = row.children;
  if (!content || !content.textContent.trim()) return null;

  const li = el('li', 'tribe-cards-card');
  const tone = toneCell?.textContent.trim();
  if (tone && CSS.supports('color', tone)) li.style.setProperty('--tone', tone);

  const link = content.querySelector('a[href]');
  const heading = content.querySelector('h2, h3, h4')
    || (link && [...content.children].find((c) => c.contains(link)));
  const parts = [...content.children].filter((c) => c !== heading);
  const kind = heading && parts[0] && parts[0].compareDocumentPosition(heading) === 4
    ? parts.shift() : null;

  const panel = el('div', 'tribe-cards-panel');
  if (kind) panel.append(el('p', 'tribe-cards-kind', kind.textContent.trim()));

  const title = el('h3', 'tribe-cards-title');
  if (link) {
    link.removeAttribute('class');
    title.append(link);
  } else if (heading) {
    title.append(...heading.childNodes);
  }
  panel.append(title);
  li.append(panel);

  if (parts.length) li.append(el('div', 'tribe-cards-meta', ...parts.map((p) => el('p', '', ...p.childNodes))));
  if (link) li.classList.add('has-link');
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
