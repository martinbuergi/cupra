/* eslint-disable */
/* global WebImporter */

/**
 * CUPRA sections transformer (model-overview template).
 *
 * Every source component the template's sections[] name is one section, on every model page:
 * each section selector matches ALL its instances (a page can repeat slide cards, spec cards or
 * horizontal-scroll cards, in any order), and the sections follow the page's own order. Model
 * pages differ in which components they have and in what order, so nothing here is positional.
 *
 * No section is styled (all share the #15181e page background), but sections that the source
 * anchor nav targets get an `Anchor` section-metadata row, the same key/format Raval uses:
 *   <div class="section-metadata"><div><div>Anchor</div><div>hero</div></div></div>
 * The anchor value is read from the source DOM: the `.anchor` grid item (`.cmp-anchor[id]`) that
 * immediately precedes the section element (ghost spacers skipped).
 *
 * beforeTransform (parser targets still exist):
 *  - moves `.anchor-nav` to the end of `.container-body` so the bottom anchor nav is last.
 *  - finds every section element, inserts an `<hr>` before each (the first one is temporary);
 *    every `<hr>` carries `data-excat-section-id` and the anchor, if any.
 * afterTransform (parsers have replaced the section elements):
 *  - adds a Section Metadata block at the end of each anchored section (just before the next
 *    section break, or at the end of the page for the last), then removes the markers and the
 *    first section's temporary `<hr>`.
 */
const MARK = 'data-excat-section-id';
const ANCHOR = 'data-excat-section-anchor';

function findAll(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  const out = [];
  selectors.forEach((sel) => {
    if (!sel) return;
    try {
      root.querySelectorAll(sel).forEach((el) => out.push(el));
    } catch (e) {
      // invalid selector: skip it
    }
  });
  return out;
}

/** Every section element on the page, outermost only, in document order. */
function sectionElements(root, sections) {
  const all = [...new Set(sections.flatMap((s) => findAll(root, s)))];
  const outer = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
  // eslint-disable-next-line no-bitwise
  return outer.sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
}

function findAnchorId(el) {
  let prev = el.previousElementSibling;
  while (prev && (prev.classList.contains('ghost') || prev.tagName === 'HR')) {
    prev = prev.previousElementSibling;
  }
  if (!prev || !prev.classList.contains('anchor')) return '';
  const target = prev.querySelector('.cmp-anchor[id]') || (prev.id ? prev : null);
  return target ? target.id.trim() : '';
}

export default function transform(hookName, element, payload) {
  const template = payload && payload.template;
  const sections = template && template.sections;
  if (!sections || !sections.length) return;
  const doc = element.ownerDocument || element;

  if (hookName === 'beforeTransform') {
    const containerBody = element.querySelector('.container-body');
    const anchorNav = containerBody && containerBody.querySelector(':scope > .anchor-nav');
    if (anchorNav) containerBody.append(anchorNav);

    sectionElements(element, sections).forEach((el, i) => {
      const hr = doc.createElement('hr');
      hr.setAttribute(MARK, String(i));
      const anchor = findAnchorId(el);
      if (anchor) hr.setAttribute(ANCHOR, anchor);
      el.before(hr);
    });
  }

  if (hookName === 'afterTransform') {
    const markers = [...element.querySelectorAll(`hr[${MARK}]`)];
    markers.forEach((marker, i) => {
      const anchor = marker.getAttribute(ANCHOR);
      if (!anchor) return;
      const meta = WebImporter.Blocks.createBlock(doc, { name: 'Section Metadata', cells: { Anchor: anchor } });
      const next = markers[i + 1];
      if (next) next.before(meta);
      else element.append(meta);
    });
    markers.forEach((hr, i) => {
      if (i === 0) {
        hr.remove();
      } else {
        hr.removeAttribute(MARK);
        hr.removeAttribute(ANCHOR);
      }
    });
  }
}
