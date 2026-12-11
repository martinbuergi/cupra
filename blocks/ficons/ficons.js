/*
 * ficons — highlights (feature-icons): a heading and a list of features, each with an icon.
 * Content: a heading row and a list row (any order); each list item = `:icon-name:` + label
 * (the pipeline turns the token into span.icon, the SVG comes from /icons/<name>.svg).
 * Decode tier: template-slotted head, reconstructive items.
 */

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

/* an un-piped `:name:` token (local harness) becomes the span the pipeline would have made */
function tokenIcon(li) {
  const first = [...li.childNodes]
    .find((n) => n.nodeType !== Node.TEXT_NODE || n.textContent.trim());
  if (!first || first.nodeType !== Node.TEXT_NODE) return;
  const m = first.textContent.match(/^\s*:([a-z0-9-]+):\s*/);
  if (!m) return;
  const rest = first.splitText(m[0].length);
  first.replaceWith(el('span', `icon icon-${m[1]}`));
  rest.textContent = rest.textContent.replace(/^\s+/, '');
}

/* the SVG the project's icon decoration loads, for spans the block made itself */
function iconImages(root) {
  root.querySelectorAll('span.icon').forEach((span) => {
    if (span.querySelector('img')) return;
    const name = [...span.classList].find((c) => c.startsWith('icon-'));
    if (!name) return;
    const img = document.createElement('img');
    img.dataset.iconName = name.slice(5);
    img.src = `${window.hlx?.codeBasePath || ''}/icons/${name.slice(5)}.svg`;
    img.alt = '';
    img.loading = 'lazy';
    img.width = 48;
    img.height = 48;
    span.append(img);
  });
}

function item(li) {
  if (li.querySelector(':scope > .ficons-label')) return;
  tokenIcon(li);
  const label = el('span', 'ficons-label');
  [...li.childNodes].forEach((n) => {
    if (n.nodeType === Node.ELEMENT_NODE && n.classList.contains('icon')) return;
    if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
    label.append(n);
  });
  li.append(label);
}

export default function decorate(block) {
  if (block.querySelector(':scope > .shell')) return;
  const shell = el('div', 'shell ficons-container');
  const title = el('div', 'ficons-title');
  const list = el('div', 'ficons-list');
  const rows = [...block.children];
  rows.forEach((row) => {
    [...row.children].forEach((cell) => {
      [...cell.childNodes].forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
        if (n.nodeType === Node.ELEMENT_NODE && /^(UL|OL)$/.test(n.tagName)) {
          list.append(n);
          return;
        }
        title.append(n);
      });
    });
  });
  list.querySelectorAll('li').forEach(item);
  if (list.querySelectorAll('li').length <= 4) list.classList.add('ficons-few');
  iconImages(list);
  shell.append(title, list);
  rows.forEach((row) => row.remove());
  block.append(shell);
}
