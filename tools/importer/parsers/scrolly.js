/* eslint-disable */
/* global WebImporter */
/**
 * scrolly parser (source: .scrollytelling.base-container).
 * One row per layer, as authored on Raval:
 *   chapter rows: h2 + paragraph (.cmp-scrollytelling-section)
 *   highlight rows: h3 + paragraph (+ VER MÁS link) (.cmp-scrollytelling-highlight)
 *   last row (no heading): step-control labels — counter, current name, skip.
 * The source repeats chapter sections (same title) to stretch the scroll timeline;
 * only the first occurrence of each chapter title is emitted (the block has a
 * two-chapter timeline).
 */
const BASE = 'https://www.cupra.com';
const abs = (u) => {
  const v = (u || '').trim();
  try { return new URL(v, BASE).href; } catch (e) { return v; }
};
const txt = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');

export default function parse(element, { document }) {
  const cells = [];
  const make = (tag, text) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    return n;
  };
  const linkP = (href, text) => {
    const p = make('p');
    const a = make('a', text);
    a.href = abs(href);
    p.append(a);
    return p;
  };

  // chapters
  const seen = new Set();
  element.querySelectorAll('.cmp-scrollytelling-section').forEach((sec) => {
    const titleEl = sec.querySelector('.cmp-scrollytelling-section__title');
    const title = txt(titleEl);
    if (!title || seen.has(title)) return;
    seen.add(title);
    const h2 = make('h2');
    const a = titleEl.querySelector('a[href]');
    if (a) {
      const link = make('a', title);
      link.href = abs(a.getAttribute('href'));
      h2.append(link);
    } else {
      h2.textContent = title;
    }
    const cell = [h2];
    const sub = txt(sec.querySelector('.cmp-scrollytelling-section__subtitle'));
    if (sub) cell.push(make('p', sub));
    cells.push([cell]);
  });

  // highlights
  element.querySelectorAll('.cmp-scrollytelling-highlight').forEach((hl) => {
    const info = hl.querySelector('.cmp-scrollytelling-highlight__info') || hl;
    const title = txt(info.querySelector('.cmp-scrollytelling-highlight__title'));
    if (!title) return;
    const cell = [make('h3', title)];
    const text = txt(info.querySelector('.cmp-scrollytelling-highlight__text'));
    if (text) cell.push(make('p', text));
    const btn = info.querySelector('ds-link-button[href], a[href]');
    if (btn && txt(btn)) cell.push(linkP(btn.getAttribute('href'), txt(btn)));
    cells.push([cell]);
  });

  // step controls
  const ctl = element.querySelector('.cmp-scrollytelling-controls');
  if (ctl) {
    const parts = [
      txt(ctl.querySelector('.cmp-scrollytelling-controls__number')),
      txt(ctl.querySelector('.cmp-scrollytelling-text-animator__item--active, .cmp-scrollytelling-controls__title')),
      txt(ctl.querySelector('.cmp-scrollytelling-controls__button')),
    ].filter(Boolean);
    if (parts.length) cells.push([parts.map((t) => make('p', t))]);
  }

  // image-sequence background: the source's frame folder and timing (data-video-directory and
  // the inline {"configuration": …} JSON), as `key | value` rows the block reads
  const host = element.querySelector('[data-video-directory]') || element.closest('[data-video-directory]');
  const dir = host && host.getAttribute('data-video-directory');
  if (dir) {
    let conf = {};
    // the cleanup transformer's preprocess hook keeps the JSON as data-scrolly-config (the
    // importer drops <script> before parsing); read an inline script too, for the live page
    const raw = host.getAttribute('data-scrolly-config') || [...element.querySelectorAll('script')]
      .map((n) => n.textContent || '')
      .find((t) => t.includes('"configuration"'));
    try { conf = (JSON.parse(raw) || {}).configuration || {}; } catch (e) { conf = {}; }
    const mob = conf.mobile || {};
    const desk = conf.desktop || {};
    const folder = new URL(dir, 'https://www.cupra.com').href;
    const link = make('a', folder);
    link.href = folder;
    const linkP = make('p');
    linkP.append(link);
    cells.push([[make('p', 'Frames')], [linkP]]);
    const count = desk.frameCount || mob.frameCount;
    const fps = desk.fps || mob.fps;
    const pps = desk.pixelsPerSecond || mob.pixelsPerSecond;
    if (count) cells.push([[make('p', 'Frame count')], [make('p', String(count))]]);
    if (fps) cells.push([[make('p', 'Frames per second')], [make('p', String(fps))]]);
    if (pps) cells.push([[make('p', 'Pixels per second')], [make('p', String(pps))]]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'scrolly', cells });
  element.replaceWith(block);
}
