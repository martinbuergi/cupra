/*
 * scrolly — scrollytelling over a pinned stage: chapter titles (h2 rows) and highlight cards
 * (h3 rows) fade in and out with the scroll position (timeline sampled from the live page,
 * in 900px units from the block top).
 * Content: one row per layer — a heading plus its paragraph; an optional row without a heading
 * holds the step-control labels (counter, current name, skip), kept hidden like the source.
 * Background: an image sequence drawn on the stage canvas as you scroll (source: 264 JPEG frames
 * per model). Optional two-cell configuration rows set it up:
 *   Frames            | sequence folder (link or URL) with desktop/ and mobile/ frame_001.jpg…
 *   Frame count       | number of frames (default 264)
 *   Frames per second | default 12
 *   Pixels per second | scroll px per second of the sequence (default 500); sets the block length
 * Without a Frames row the block uses the known sequence of the model page (SEQUENCES below),
 * else the stage stays a plain dark backdrop.
 * Decode tier: template-slotted (each row moved into its layer).
 */

import { onScrollFrame } from '../../scripts/scroll.js';

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

// Timeline unit in px. The source sizes the stage in pixels (500px per second of its image
// sequence, see scrolly.css), so a step sits at the same scroll offset whatever the viewport
// height; the keyframes below were sampled on a 900px-tall viewport, hence 900px per unit.
const UNIT = 900;
// chapter windows: [in, out] scroll positions; the chapter fades in/out (CSS) when crossing them
const SEC = [
  [1.29, 4.73],
  [5.26, 10.44],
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

/* ---------- image-sequence background ---------- */

const CONFIG_KEYS = {
  frames: 'dir',
  'frame count': 'count',
  'frames per second': 'fps',
  fps: 'fps',
  'pixels per second': 'pps',
};

/** A two-cell configuration row (`Frames | …`), or null for a content row. */
function readConfigRow(row) {
  const cells = [...row.children];
  if (cells.length < 2) return null;
  const key = CONFIG_KEYS[cells[0].textContent.trim().toLowerCase()];
  if (!key) return null;
  const link = cells[1].querySelector('a[href]');
  const value = (link ? link.getAttribute('href') : cells[1].textContent).trim();
  return [key, value];
}

// Sequences of the model pages, from each cupra.com page's scrollytelling configuration. Used
// when the authored block has no Frames row; authored rows always win.
const SEQUENCES = {
  raval: {
    dir: 'https://www.cupra.com/content/dam/cupra/scrollytelling/raval', count: 264, fps: 12, pps: 500,
  },
  formentor: {
    dir: 'https://www.cupra.com/content/dam/cupra/scrollytelling/formentor', count: 350, fps: 8, pps: 300,
  },
  born: {
    dir: 'https://www.cupra.com/content/dam/cupra/scrollytelling/born-pa', count: 258, fps: 12, pps: 600,
  },
};

/** The known sequence for a model page (…/coches/<model>), if any. */
function knownSequence() {
  const model = (window.location.pathname.match(/\/coches\/([^/]+?)\/?$/) || [])[1];
  return (model && SEQUENCES[model]) || null;
}

// the source picks its portrait (9:16) sequence below this width
const portrait = window.matchMedia('(width < 1016px)');
const PRELOAD_RADIUS = 30; // frames loaded first around the current one (source: 30 desktop)
const CONCURRENCY = 6;

/**
 * Draws the frame for the scroll position on the canvas. Frames load once the block is near the
 * viewport: first those around the current frame, then the rest in the background. Until a frame
 * has loaded, the nearest loaded one is shown.
 */
function sequence(block, canvas, config) {
  const count = Math.max(1, parseInt(config.count, 10) || 264);
  const dir = config.dir.replace(/\/+$/, '');
  const ctx = canvas.getContext('2d');
  const sets = { desktop: [], mobile: [] };
  let active = null;
  let current = 0;
  let drawn = -1;
  let started = false;
  let inflight = 0;
  const queue = [];

  const vp = () => (portrait.matches ? 'mobile' : 'desktop');
  const url = (v, i) => `${dir}/${v}/frame_${String(i + 1).padStart(3, '0')}.jpg`;

  // nearest loaded frame, looking back first so the picture doesn't jump ahead
  const nearest = () => {
    const frames = sets[active];
    for (let d = 0; d < count; d += 1) {
      if (frames[current - d]?.ready) return current - d;
      if (frames[current + d]?.ready) return current + d;
    }
    return -1;
  };

  const draw = () => {
    const i = nearest();
    if (i < 0 || i === drawn) return;
    const img = sets[active][i];
    if (canvas.width !== img.naturalWidth) canvas.width = img.naturalWidth;
    if (canvas.height !== img.naturalHeight) canvas.height = img.naturalHeight;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    drawn = i;
  };

  let pump;
  const settled = () => {
    inflight -= 1;
    pump();
  };
  const load = (v, i) => {
    const img = new Image();
    img.decoding = 'async';
    sets[v][i] = img;
    inflight += 1;
    img.onload = () => {
      img.ready = true;
      if (v === active) draw();
      settled();
    };
    img.onerror = settled;
    img.src = url(v, i);
  };
  pump = () => {
    while (inflight < CONCURRENCY && queue.length) {
      const i = queue.shift();
      if (!sets[active][i]) load(active, i);
    }
  };

  // current neighbourhood first, then every frame in order
  const plan = () => {
    queue.length = 0;
    const seen = new Set();
    const add = (i) => {
      if (i >= 0 && i < count && !seen.has(i) && !sets[active][i]) {
        seen.add(i);
        queue.push(i);
      }
    };
    for (let d = 0; d <= PRELOAD_RADIUS; d += 1) {
      add(current + d);
      add(current - d);
    }
    for (let i = 0; i < count; i += 1) add(i);
    pump();
  };

  const useSet = () => {
    const v = vp();
    if (v === active) return;
    active = v;
    drawn = -1;
    canvas.classList.toggle('scrolly-canvas-portrait', v === 'mobile');
    if (started) plan();
  };
  useSet();
  portrait.addEventListener('change', useSet);

  const start = () => {
    if (started) return;
    started = true;
    plan();
  };
  if (window.IntersectionObserver) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        start();
      }
    }, { rootMargin: '100% 0px' });
    io.observe(block);
  } else {
    start();
  }

  return {
    // progress 0..1 through the sequence; the last frame is reached 1.15 viewport heights before
    // the block ends (measured on the source)
    update(progress) {
      const next = Math.round(Math.min(1, Math.max(0, progress)) * (count - 1));
      if (next !== current && started && Math.abs(next - current) > PRELOAD_RADIUS) {
        current = next;
        plan();
      }
      current = next;
      draw();
    },
  };
}

export default function decorate(block) {
  if (block.querySelector(':scope > .scrolly-stage')) return;
  const stage = el('div', 'scrolly-stage', { 'aria-hidden': 'true' });
  const canvas = el('canvas', 'scrolly-canvas');
  stage.append(canvas);
  const layers = el('div', 'scrolly-layers');
  const secs = [];
  const hls = [];
  const rows = [...block.children];
  const config = {};
  let ctl;
  rows.forEach((row) => {
    const entry = readConfigRow(row);
    if (entry) {
      const [key, value] = entry;
      config[key] = value;
      return;
    }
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

  if (!config.dir) Object.assign(config, knownSequence());

  let seq = null;
  if (config.dir) {
    // block length: the sequence's duration at its scroll speed (source: frames / fps x px/s)
    const count = parseInt(config.count, 10) || 264;
    const fps = parseFloat(config.fps) || 12;
    const pps = parseFloat(config.pps) || 500;
    block.style.setProperty('--scrolly-length', `${Math.round((count / fps) * pps)}px`);
    seq = sequence(block, canvas, config);
  }

  onScrollFrame({
    measure: () => {
      const { top } = block.getBoundingClientRect();
      return {
        // s = scroll position from the block top, in timeline units
        s: -top / UNIT,
        // sequence progress: the last frame lands 1.15 viewport heights before the block ends
        p: seq ? -top / Math.max(1, block.offsetHeight - 1.15 * window.innerHeight) : 0,
      };
    },
    mutate: ({ s, p }) => {
      if (seq) seq.update(p);
      secs.forEach((layer, i) => {
        const [from, to] = SEC[i] || SEC[SEC.length - 1];
        layer.classList.toggle('scrolly-on', s >= from && s < to);
      });
      hls.forEach((layer, i) => {
        const h = HL[i] || { at: 10.1 + (i - HL.length + 1), y: 0 };
        const o = kf([[h.at - 0.5, 0], [h.at - 0.3, 1], [h.at + 0.3, 1], [h.at + 0.5, 0]], s);
        setVis(layer, o);
        layer.style.transform = `translateY(calc(-50% + ${h.y}px))`;
      });
    },
  });
}
