/**
 * disc — offer disclaimers (footnotes referenced by the hero price indexes).
 * Decode tier: reconstructive — one item per row.
 *
 * Authoring rows: index cell (the footnote number; empty for an unnumbered note) | text cell
 * (one or more paragraphs, inline <b>/<u> kept). A row with a single cell is a note without
 * index.
 */

function div(className, ...kids) {
  const d = document.createElement('div');
  d.className = className;
  d.append(...kids);
  return d;
}

export default function decorate(block) {
  const items = [...block.querySelectorAll(':scope > div')].map((row) => {
    const cells = [...row.children];
    const text = cells[cells.length - 1];
    const item = div('disc-item');
    if (cells.length > 1 && cells[0].textContent.trim()) {
      item.append(div('disc-index', ...cells[0].childNodes));
    }
    item.append(div('disc-text', ...text.childNodes));
    return item;
  });
  block.replaceChildren(...items);
}
