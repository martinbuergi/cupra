/* es-es — scroll-driven offers collapse (lifted from the source's scroll-collapse-cards:
   GSAP ScrollTrigger pin start "center center", end "+=100%"; image tween scale m→1, y→0, x→0,
   duration .5 of a .6 timeline, ease power2.out; content shows at progress ≥ .3; pinned title
   shows once the pin is active). Vanilla, no dependencies. */
(() => {
  const root = document.querySelector('[data-offers]');
  if (!root) return;
  const spacer = root.querySelector('.offers__spacer');
  const pin = root.querySelector('.offers__pin');
  const base = root.querySelector('.offers__container');
  const slider = root.querySelector('.offers__slider');
  const pinnedTop = root.querySelector('.offers__top--pinned');
  const card = root.querySelector('.offer-card.mod__active');
  const img = card && card.querySelector('img');
  if (!spacer || !pin || !base || !img) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let m = 1; let x0 = 0; let y0 = 0; let start = 0; let pinTop = 0;

  const measure = () => {
    img.style.transform = '';
    pin.classList.remove('is-pinned', 'is-after');
    const vw = window.innerWidth; const vh = window.innerHeight;
    const r = img.getBoundingClientRect(); const c = base.getBoundingClientRect();
    m = Math.max(vw / r.width, vh / r.height);
    y0 = (c.top + c.height / 2) - (r.top + r.height / 2);
    x0 = (c.left + c.width / 2) - (r.left + r.width / 2);
    if (vw < 768) {
      const align = card.dataset.mobileAlign;
      if (align === 'left') x0 -= 0.18 * c.width;
      if (align === 'right') x0 += 0.18 * c.width;
    }
    pinTop = (parseFloat(getComputedStyle(root).getPropertyValue('--pin-top')) || 0) * (String(getComputedStyle(root).getPropertyValue('--pin-top')).includes('vh') ? vh / 100 : 1);
    start = spacer.getBoundingClientRect().top + window.scrollY - pinTop;
  };

  const update = () => {
    const vh = window.innerHeight;
    const raw = (window.scrollY - start) / vh;
    const p = Math.min(1, Math.max(0, raw));
    pin.classList.toggle('is-pinned', raw > 0 && raw < 1);
    pin.classList.toggle('is-after', raw >= 1);
    const t = reduce ? 1 : Math.min(1, (p * 0.6) / 0.5);
    const e = 1 - (1 - t) * (1 - t);
    const s = m + (1 - m) * e;
    img.style.transform = `translate(${(x0 * (1 - e)).toFixed(2)}px, ${(y0 * (1 - e)).toFixed(2)}px) scale(${s.toFixed(4)})`;
    pinnedTop.classList.toggle('mod__hide-top', !(p > 0));
    slider.classList.toggle('mod__show-content', reduce || p >= 0.3);
    slider.classList.toggle('mod__can-slide', p >= 0.6);
  };

  const refresh = () => { measure(); update(); };
  refresh();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', refresh);
  window.addEventListener('load', refresh);
})();

/* Hero car range: a car thumb activates its hero item (live: item opacity 3s ease, active thumb shows its link
   with the underline keyframe). Media control toggles the hero video. */
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const items = [...hero.querySelectorAll('.hero__item')];
  const cars = [...hero.querySelectorAll('.hero-car')];
  cars.forEach((car, i) => car.addEventListener('click', (e) => {
    if (car.classList.contains('mod__active') && e.target.closest('a')) return;
    if (car.classList.contains('mod__active')) return;
    e.preventDefault();
    cars.forEach((c, k) => c.classList.toggle('mod__active', k === i));
    items.forEach((it, k) => it.classList.toggle('mod__active', k === i));
  }));
  const mc = hero.querySelector('.media-control');
  const video = hero.querySelector('.hero__video');
  const btn = mc && mc.shadowRoot && mc.shadowRoot.querySelector('button');
  if (btn && video) {
    btn.addEventListener('click', () => {
      const icon = btn.querySelector('img');
      if (video.paused) { video.play(); icon.src = 'assets/icons/pause.svg'; btn.setAttribute('aria-label', 'pause media medium'); }
      else { video.pause(); icon.src = 'assets/icons/play.svg'; btn.setAttribute('aria-label', 'play media medium'); }
    });
  }
})();

/* Universe rail: continuous marquee (live: swiper loop, autoplay delay 0, speed 5000, linear). One slide pitch per
   5 s linear transition, chained by a 5 s timer; slide 1 at rest; the first 5 s step fires once under the capture's timer hold on both sides. */
(() => {
  const track = document.querySelector('.universe__track');
  if (!track) return;
  const mark = () => {
    const k = [...track.children];
    k.forEach((c, i) => { c.classList.toggle('swiper-slide-prev', i === 0); c.classList.toggle('swiper-slide-active', i === 1); c.classList.toggle('swiper-slide-next', i === 2); });
  };
  let moved = false;
  const pitch = () => track.children[1].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
  const step = () => {
    if (moved) {
      track.classList.remove('is-moving');
      track.appendChild(track.children[0]);
      track.style.transform = '';
      void track.offsetWidth;
    }
    track.classList.add('is-moving');
    track.style.transform = `translateX(${-pitch()}px)`;
    moved = true;
    mark();
    setTimeout(step, 5000);
  };
  mark();
  setTimeout(step, 5000);
})();
