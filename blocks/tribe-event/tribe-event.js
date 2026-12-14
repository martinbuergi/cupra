/**
 * tribe-event — one CUPRA Tribe experience (event, sport, draw, drive or reward).
 *
 * Authoring: a key/value table, one row per field, any order, any row optional.
 *   Kind | Event                       → eyebrow
 *   Title | Rooftop live session       → h1 (a heading in the cell is kept as is)
 *   Colour | #6b4a8a                   → panel tone
 *   Summary | text                     → lede
 *   When / Where / Cost | text         → facts list (any other unknown key is a fact too)
 *   Included | list                    → "What's included"
 *   Good to know | text                → "Good to know"
 *   Action | **link** / *link*         → buttons (strong = primary, em = secondary)
 *   Back | link                        → back link above the eyebrow
 */

const ALIASES = {
  colour: 'tone',
  color: 'tone',
  tone: 'tone',
  kind: 'kind',
  type: 'kind',
  title: 'title',
  summary: 'summary',
  intro: 'summary',
  included: 'includes',
  includes: 'includes',
  "what's included": 'includes',
  'good to know': 'notes',
  notes: 'notes',
  action: 'actions',
  actions: 'actions',
  cta: 'actions',
  back: 'back',
};

function el(tag, className, ...kids) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  e.append(...kids.filter(Boolean));
  return e;
}

function readRows(block) {
  const fields = {};
  const facts = [];
  [...block.children].forEach((row) => {
    const [keyCell, valueCell] = row.children;
    if (!keyCell || !valueCell) return;
    const label = keyCell.textContent.trim();
    if (!label) return;
    const key = ALIASES[label.toLowerCase().replace(/[’‘]/g, "'")];
    if (key) fields[key] = valueCell;
    else facts.push({ label, cell: valueCell });
  });
  return { fields, facts };
}

function inline(cell) {
  const only = cell.children.length === 1 ? cell.firstElementChild : null;
  return only && only.tagName === 'P' ? [...only.childNodes] : [...cell.childNodes];
}

function section(title, cell, className) {
  if (!cell || !cell.textContent.trim()) return null;
  const body = el('div', 'tribe-event-section-body', ...cell.childNodes);
  if (!body.querySelector('p, ul, ol')) body.replaceChildren(el('p', '', ...body.childNodes));
  return el('section', `tribe-event-section ${className}`, el('h2', '', title), body);
}

function actions(cell) {
  if (!cell) return null;
  const links = [...cell.querySelectorAll('a[href]')];
  if (!links.length) return null;
  const wrap = el('div', 'tribe-event-actions');
  links.forEach((a, i) => {
    if (!a.classList.contains('button')) {
      const em = a.closest('em') && !a.closest('strong');
      a.classList.add('button', em || i > 0 ? 'secondary' : 'primary');
    }
    wrap.append(a);
  });
  return wrap;
}

export default function decorate(block) {
  const { fields, facts } = readRows(block);
  const tone = fields.tone?.textContent.trim();

  const hero = el('div', 'tribe-event-hero');
  if (tone && CSS.supports('color', tone)) block.style.setProperty('--tone', tone);

  const backLink = fields.back?.querySelector('a[href]');
  if (backLink) {
    const label = backLink.textContent.trim();
    backLink.className = 'tribe-event-back';
    backLink.replaceChildren(el('span', 'mi mi-arrow-left'), el('span', '', label));
    hero.append(backLink);
  }

  if (fields.kind) hero.append(el('p', 'tribe-event-kind', fields.kind.textContent.trim()));
  if (fields.title) {
    const heading = fields.title.querySelector('h1, h2, h3');
    hero.append(el('h1', 'tribe-event-title', ...(heading ? heading.childNodes : inline(fields.title))));
  }
  if (fields.summary) hero.append(el('div', 'tribe-event-summary', ...fields.summary.childNodes));

  const inner = el('div', 'tribe-event-inner', hero);
  const body = el('div', 'tribe-event-body');

  if (facts.length) {
    const dl = el('dl', 'tribe-event-facts');
    facts.forEach(({ label, cell }) => {
      dl.append(el('div', '', el('dt', '', label), el('dd', '', ...inline(cell))));
    });
    body.append(dl);
  }

  const details = el(
    'div',
    'tribe-event-details',
    section("What's included", fields.includes, 'tribe-event-includes'),
    section('Good to know', fields.notes, 'tribe-event-notes'),
  );
  if (details.children.length) body.append(details);

  const cta = actions(fields.actions);
  if (cta) body.append(cta);

  if (body.children.length) inner.append(body);
  block.replaceChildren(inner);
}
