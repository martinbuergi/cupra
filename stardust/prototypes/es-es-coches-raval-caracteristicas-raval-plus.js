/* CUPRA Raval trim/specs page — ds scroll-transition reveal observed on the live page
   (engine-data, engine-dimensions, shortcuts title + list, disclaimer): autoAlpha 0 + y 20 → in,
   scrubbed from "top 90%" to "bottom 90%", power2.out — the same curve as the Raval model page. */
(() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const REVEAL = ['.edata__top', '.edata__list', '.dims__top', '.dims__image', '.dims__box', '.short__title', '.short__list', '.pdisc__container'];
  const reveals = REVEAL.flatMap((q) => [...document.querySelectorAll(q)]);
  reveals.forEach((el) => el.setAttribute('data-reveal', ''));
  const run = () => {
    const line = window.innerHeight * 0.9;
    reveals.forEach((el) => {
      const r = el.getBoundingClientRect();
      const top = r.top - (parseFloat(el.dataset.ry) || 0);
      const p = clamp((line - top) / Math.max(1, r.height), 0, 1);
      const e = 1 - (1 - p) * (1 - p);
      const y = 20 * (1 - e);
      el.dataset.ry = String(y);
      el.style.opacity = String(e);
      el.style.visibility = e > 0 ? 'visible' : 'hidden';
      el.style.transform = y ? `translateY(${y}px)` : '';
    });
  };
  window.addEventListener('scroll', run, { passive: true });
  window.addEventListener('resize', run);
  window.addEventListener('load', run);
  run();
})();
