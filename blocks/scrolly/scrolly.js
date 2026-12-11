/*
 * scrolly — scrollytelling over a pinned stage: chapter titles (h2 rows) and highlight cards
 * (h3 rows) fade in and out with the scroll position (timeline sampled from the live page,
 * in viewport heights from the block top).
 * Content: one row per layer — a heading plus its paragraph; an optional row without a heading
 * holds the step-control labels (counter, current name, skip), kept hidden like the source.
 * Decode tier: template-slotted (each row moved into its layer).
 */

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

// chapter windows: [scroll (vh), opacity] keyframes
const SEC = [
  [[1.5, 0], [2.0, 1], [4.2, 1], [4.75, 0]],
  [[5.0, 0], [5.6, 1], [10.3, 1], [10.9, 0]],
];
// highlight: centre of its window (vh), GSAP y offset (px) there, side of the stage
const HL = [
  { at: 2.1, y: -13, side: 'right' },
  { at: 3.1, y: -44, side: 'left' },
  { at: 4.1, y: 114, side: 'right' },
  { at: 8.1, y: 130, side: 'right' },
  { at: 9.1, y: 171, side: 'left' },
  { at: 10.1, y: -30, side: 'right' },
];

const kf = (frames, x) => {
  if (x <= frames[0][0]) return frames[0][1];
  for (let i = 1; i < frames.length; i += 1) {
    const [x1, v1] = frames[i];
    const [x0, v0] = frames[i - 1];
    if (x <= x1) return v0 + ((v1 - v0) * (x - x0)) / (x1 - x0);
  }
  return frames[frames.length - 1][1];
};

const setVis = (node, o) => {
  node.style.opacity = String(o);
  node.style.visibility = o > 0.001 ? 'visible' : 'hidden';
};

export default function decorate(block) {
  if (block.querySelector(':scope > .scrolly-stage')) return;
  const stage = el('div', 'scrolly-stage', { 'aria-hidden': 'true' });
  stage.append(el('canvas', 'scrolly-canvas'));
  const layers = el('div', 'scrolly-layers');
  const secs = [];
  const hls = [];
  const rows = [...block.children];
  let ctl;
  rows.forEach((row) => {
    const cell = row.firstElementChild || row;
    if (!cell.querySelector('h1, h2, h3, h4, h5, h6')) {
      ctl = el('div', 'scrolly-ctl', { 'aria-hidden': 'true' });
      const names = ['scrolly-ctl-num', 'scrolly-ctl-name', 'scrolly-ctl-skip'];
      [...cell.children].forEach((n, i) => {
        const part = el('div', names[i] || 'scrolly-ctl-skip');
        part.append(n);
        ctl.append(part);
      });
      return;
    }
    if (cell.querySelector('h2')) {
      const layer = el('div', 'scrolly-sec');
      const info = el('div', 'scrolly-sec-info');
      info.append(...cell.childNodes);
      layer.append(info);
      secs.push(layer);
      layers.append(layer);
    } else {
      const h = HL[hls.length] || { side: hls.length % 2 ? 'left' : 'right' };
      const layer = el('div', `scrolly-hl scrolly-hl-${h.side}`);
      const info = el('div', 'scrolly-hl-info');
      info.append(...cell.childNodes);
      layer.append(info);
      hls.push(layer);
      layers.append(layer);
    }
  });
  if (ctl) layers.append(ctl);
  rows.forEach((row) => row.remove());
  block.append(stage, layers);

  const run = () => {
    const vh = window.innerHeight;
    const top = block.getBoundingClientRect().top + window.scrollY;
    const s = (window.scrollY - top) / vh;
    secs.forEach((layer, i) => setVis(layer, kf(SEC[i] || SEC[SEC.length - 1], s)));
    hls.forEach((layer, i) => {
      const h = HL[i] || { at: 10.1 + (i - HL.length + 1), y: 0 };
      const o = kf([[h.at - 0.5, 0], [h.at - 0.3, 1], [h.at + 0.3, 1], [h.at + 0.5, 0]], s);
      setVis(layer, o);
      layer.style.transform = `translateY(calc(-50% + ${h.y}px))`;
    });
  };
  window.addEventListener('scroll', run, { passive: true });
  window.addEventListener('resize', run);
  window.addEventListener('load', run);
  run();
}
