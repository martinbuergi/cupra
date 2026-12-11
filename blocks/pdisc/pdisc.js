/*
 * pdisc — page disclaimers (content-fragment disclaimer): legal paragraphs, revealed on scroll.
 * Content: one or more rows of paragraphs.
 * Decode tier: template-slotted.
 */

function reveal(nodes) {
  nodes.forEach((n) => n.setAttribute('data-reveal', ''));
  const run = () => {
    const line = window.innerHeight * 0.9;
    nodes.forEach((n) => {
      const r = n.getBoundingClientRect();
      const top = r.top - (parseFloat(n.dataset.ry) || 0);
      const p = Math.min(1, Math.max(0, (line - top) / Math.max(1, r.height)));
      const e = 1 - (1 - p) * (1 - p);
      const y = 20 * (1 - e);
      n.dataset.ry = String(y);
      n.style.opacity = String(e);
      n.style.visibility = e > 0 ? 'visible' : 'hidden';
      n.style.transform = y ? `translateY(${y}px)` : '';
    });
  };
  window.addEventListener('scroll', run, { passive: true });
  window.addEventListener('resize', run);
  window.addEventListener('load', run);
  run();
}

export default function decorate(block) {
  if (block.querySelector(':scope > .pdisc-container')) return;
  const container = document.createElement('div');
  container.className = 'pdisc-container';
  const rows = [...block.children];
  rows.forEach((row) => {
    [...row.children].forEach((cell) => {
      [...cell.childNodes].forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) return;
        container.append(n);
      });
    });
  });
  rows.forEach((row) => row.remove());
  block.append(container);
  reveal([container]);
}
