/*
 * One scroll loop for every block. Blocks register a task: `measure()` only reads layout and
 * returns what `mutate(state)` needs; `mutate` only writes to the DOM. On scroll, resize and load
 * the loop runs once in the next animation frame: every task's measure first, then every mutate, so
 * the page is laid out once per frame instead of once per block (no layout thrashing).
 * Scroll events fire right before animation frames, so effects stay in the same frame as before.
 */
const tasks = new Set();
let queued = false;

/** Visitors who ask for less motion get the final state of decorative scroll effects. */
export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function flush() {
  queued = false;
  const pending = [...tasks].map((task) => [task, task.measure ? task.measure() : undefined]);
  pending.forEach(([task, state]) => task.mutate(state));
}

/** Runs every registered task in the next animation frame (at most once per frame). */
export function requestScrollFrame() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(flush);
}

let bound = false;
function bind() {
  if (bound) return;
  bound = true;
  window.addEventListener('scroll', requestScrollFrame, { passive: true });
  window.addEventListener('resize', requestScrollFrame);
  window.addEventListener('load', requestScrollFrame);
  reducedMotion.addEventListener('change', requestScrollFrame);
}

/**
 * Registers a scroll task `{ measure?, mutate }` and runs it in the next frame.
 * @returns {Function} removes the task
 */
export function onScrollFrame(task) {
  bind();
  tasks.add(task);
  requestScrollFrame();
  return () => tasks.delete(task);
}

/**
 * Scroll reveal shared by the blocks: each node fades in and rises 20px as it crosses 90% of the
 * viewport height (ease-out quad), and fades back out when scrolled back up. With reduced motion
 * the nodes are simply shown.
 */
export function reveal(nodes) {
  const list = nodes.filter(Boolean);
  list.forEach((n) => n.setAttribute('data-reveal', ''));
  onScrollFrame({
    measure: () => (reducedMotion.matches ? null : {
      line: window.innerHeight * 0.9,
      rects: list.map((n) => n.getBoundingClientRect()),
    }),
    mutate: (state) => list.forEach((n, i) => {
      if (!state) {
        n.dataset.ry = '0';
        n.style.opacity = '';
        n.style.visibility = '';
        n.style.transform = '';
        return;
      }
      const { line, rects } = state;
      const r = rects[i];
      const top = r.top - (parseFloat(n.dataset.ry) || 0);
      const p = Math.min(1, Math.max(0, (line - top) / Math.max(1, r.height)));
      const e = 1 - (1 - p) * (1 - p);
      const y = 20 * (1 - e);
      n.dataset.ry = String(y);
      n.style.opacity = String(e);
      n.style.visibility = e > 0 ? 'visible' : 'hidden';
      n.style.transform = y ? `translateY(${y}px)` : '';
    }),
  });
}
