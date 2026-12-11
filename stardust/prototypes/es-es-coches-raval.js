/* CUPRA Raval model page — scroll-driven behaviour observed on the live page:
   anchor-nav state, scrollytelling titles/highlights over a pinned stage, horizontal-scroll-cards
   track (pinned on desktop), My CUPRA App phone entrance, ds scroll-transition reveal, hero video. */
(() => {
  const vh = () => window.innerHeight;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;
  const desktop = () => window.matchMedia('(min-width: 1024px)').matches;

  /* piecewise-linear keyframes: [[x, value], ...] */
  const kf = (frames, x) => {
    if (x <= frames[0][0]) return frames[0][1];
    for (let i = 1; i < frames.length; i += 1) {
      const [x1, v1] = frames[i];
      const [x0, v0] = frames[i - 1];
      if (x <= x1) return v0 + ((v1 - v0) * (x - x0)) / (x1 - x0);
    }
    return frames[frames.length - 1][1];
  };

  /* ---- Scrollytelling: timeline in viewport heights from the section top ---- */
  const scrolly = document.querySelector('.scrolly');
  const secs = scrolly ? [...scrolly.querySelectorAll('.scrolly-sec')] : [];
  const hls = scrolly ? [...scrolly.querySelectorAll('.scrolly-hl')] : [];
  const SEC = [
    [[1.5, 0], [2.0, 1], [4.2, 1], [4.75, 0]],
    [[5.0, 0], [5.6, 1], [10.3, 1], [10.9, 0]],
  ];
  // highlight: centre of its window (vh) and the card top (px) there, desktop / mobile
  // highlight: centre of its window (vh from the section top) and its GSAP y offset (px) there
  const HL = [{ at: 2.1, y: -13 }, { at: 3.1, y: -44 }, { at: 4.1, y: 114 }, { at: 8.1, y: 130 }, { at: 9.1, y: 171 }, { at: 10.1, y: -30 }];
  const setVis = (el, o) => {
    el.style.opacity = String(o);
    el.style.visibility = o > 0.001 ? 'visible' : 'hidden';
  };
  const runScrolly = () => {
    if (!scrolly) return;
    const s = (window.scrollY - docTop(scrolly)) / vh();
    secs.forEach((el, i) => setVis(el, kf(SEC[i], s)));
    hls.forEach((el, i) => {
      const h = HL[i];
      const o = kf([[h.at - 0.5, 0], [h.at - 0.3, 1], [h.at + 0.3, 1], [h.at + 0.5, 0]], s);
      setVis(el, o);
      el.style.transform = `translateY(calc(-50% + ${h.y}px))`;
    });
  };

  /* ---- Horizontal scroll cards (desktop): pinned section, track moves 1:1 with the scroll ---- */
  const hpin = document.querySelector('.hscroll-pin');
  const hsec = hpin && hpin.querySelector('.hscroll');
  const track = hpin && hpin.querySelector('.hscroll__track');
  let hMax = 0;
  const layoutH = () => {
    if (!hpin) return;
    if (!desktop()) { hpin.style.height = ''; track.style.transform = ''; hsec.classList.add('is-revealed'); return; }
    const inner = hsec.querySelector('.hscroll__container');
    const cs = getComputedStyle(inner);
    const avail = inner.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    hMax = Math.max(0, track.scrollWidth - avail);
    hpin.style.height = `${vh() + hMax}px`;
  };
  const runH = () => {
    if (!hpin || !desktop()) return;
    // the live track keeps its 1:1 travel after the pin releases (scrub tween longer than the pin)
    const t = docTop(hpin) - window.scrollY;
    track.style.transform = `translateX(${t}px)`;
    hsec.classList.toggle('is-revealed', t <= 0);
  };

  /* ---- My CUPRA App phones (desktop): entrance while the section rises into view ---- */
  const mca = document.querySelector('.mca');
  const phones = mca ? [...mca.querySelectorAll('.mca-card')] : [];
  const PHONE_FROM = [700, -141, 700];
  const runMca = () => {
    if (!mca) return;
    if (!desktop()) { phones.forEach((p) => { p.style.transform = ''; }); return; }
    const p = clamp((window.scrollY - (docTop(mca) - vh())) / vh(), 0, 1);
    phones.forEach((el, i) => {
      const sc = i === 1 ? 1 + 0.5 * (1 - p) : 1;
      el.style.transform = `translateY(${PHONE_FROM[i] * (1 - p)}px) scale(${sc})`;
    });
  };

  /* ---- ds scroll transition: autoAlpha 0 + y 20 → in, scrubbed from "top 90%" to "bottom 90%", power2.out ---- */
  const REVEAL = ['.trims__top', '.trims__list', '.abt__top', '.abt__list', '.hscroll__title', '.hscroll__text',
    '.dims__top', '.dims__image', '.dims__box', '.esum__top', '.esum__image', '.esum__info', '.specs__hero', '.specs__viewport',
    '.mca__top', '.mca__cards', '.cmedia__info', '.short__title', '.short__list'];
  const reveals = REVEAL.flatMap((q) => [...document.querySelectorAll(q)]);
  reveals.forEach((el) => el.setAttribute('data-reveal', ''));
  const runReveal = () => {
    const line = vh() * 0.9;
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

  /* ---- one-shot reveals (toggle, not scrubbed): disclaimers; card contents on small screens ---- */
  const once = [...document.querySelectorAll('.rdisc__item')];
  const cards = [...document.querySelectorAll('.hcard__content')];
  const runOnce = () => {
    once.forEach((el) => { if (el.getBoundingClientRect().top < vh() * 0.9) el.classList.add('is-in'); });
    cards.forEach((el) => {
      if (desktop()) { el.classList.add('is-in'); return; }
      el.classList.toggle('is-in', el.getBoundingClientRect().top < vh() * 0.8);
    });
  };

  /* ---- Anchor navigation: CTAs once past the hero, selected link follows the section in view ---- */
  const anav = document.querySelector('.anav');
  const links = anav ? [...anav.querySelectorAll('.anav__link')] : [];
  const targets = links.map((a) => document.querySelector(a.getAttribute('href')));
  const runNav = () => {
    if (!anav) return;
    anav.classList.toggle('is-scrolled', window.scrollY > vh() * 0.9);
    let cur = 0;
    targets.forEach((t, i) => { if (t && docTop(t) <= window.scrollY + vh() * 0.5) cur = i; });
    links.forEach((a, i) => a.classList.toggle('is-selected', i === cur));
  };

  /* ---- Pins: fixed between the wrapper top and (wrapper bottom - element height), like ScrollTrigger pin ---- */
  const PINS = [['.cclite-pin', '.cclite'], ['.hscroll-pin', '.hscroll'], ['.mca', '.mca__pin']]
    .map(([w, e]) => { const wrap = document.querySelector(w); return wrap && { wrap, el: wrap.querySelector(e) }; })
    .filter((p) => p && p.el);
  const mcaPin = document.querySelector('.mca__pin');
  if (mcaPin) mcaPin.dataset.pinEndOffset = '15';
  const runPins = () => {
    PINS.forEach(({ wrap, el }) => {
      const on = desktop();
      const start = docTop(wrap);
      const end = start + wrap.offsetHeight - el.offsetHeight - (parseFloat(el.dataset.pinEndOffset) || 0);
      const y = window.scrollY;
      el.classList.toggle('is-pinned', on && y > start && y < end);
      el.classList.toggle('is-pinned-end', on && y >= end && end > start);
    });
  };

  /* ---- Hero curtain: fixed layer that leaves with the scroll (live: GSAP curtain) ---- */
  const curtain = [...document.querySelectorAll('.cwhero__bg, .cwhero__container')];
  const runCurtain = () => {
    const y = Math.min(window.scrollY, vh());
    curtain.forEach((el) => {
      el.style.transform = y ? `translateY(${-y}px)` : '';
      el.style.visibility = window.scrollY >= vh() ? 'hidden' : '';
    });
  };

  const all = () => { runCurtain(); runPins(); runScrolly(); runH(); runMca(); runReveal(); runOnce(); runNav(); };
  const relayout = () => { layoutH(); all(); };
  window.addEventListener('scroll', all, { passive: true });
  window.addEventListener('resize', relayout);
  window.addEventListener('load', relayout);
  relayout();

  /* ---- CC lite pickers: the clicked swatch becomes active, the selected label follows (live: ds-picker-item --active) ---- */
  document.querySelectorAll('.pick').forEach((block) => {
    const name = block.querySelector('.pick__sel-name');
    block.querySelectorAll('.pick__btn').forEach((btn) => btn.addEventListener('click', () => {
      block.querySelectorAll('.pick__btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (name) name.textContent = btn.getAttribute('aria-label').replace(/&quot;/g, '"');
    }));
  });

  /* ---- Specs cards: prev / next advance the centred carousel (live: swiper slide-active / prev / next) ---- */
  const specs = [...document.querySelectorAll('.spec')];
  const POS = ['spec--p3', 'spec--p2', 'spec--p1', 'spec--n1', 'spec--n2', 'spec--n3', 'spec--n4', 'spec--n5'];
  let specAt = 0;
  const placeSpecs = () => {
    specs.forEach((el, i) => {
      POS.forEach((c) => el.classList.remove(c));
      el.classList.add(POS[(i - specAt + specs.length * 2) % specs.length]);
      el.classList.toggle('mod__active', POS[(i - specAt + specs.length * 2) % specs.length] === 'spec--p1');
    });
    const dots = document.querySelectorAll('.specs__dots span');
    const active = specs.findIndex((el) => el.classList.contains('mod__active'));
    const n = Number((specs[active].getAttribute('aria-label') || '1 / 8').split('/')[0]) - 1;
    dots.forEach((d, i) => d.classList.toggle('is-active', i === n % dots.length));
  };
  document.querySelector('.specs__nav--next')?.addEventListener('click', () => { specAt = (specAt + 1) % specs.length; placeSpecs(); });
  document.querySelector('.specs__nav--prev')?.addEventListener('click', () => { specAt = (specAt - 1 + specs.length) % specs.length; placeSpecs(); });

  /* ---- Equipment cards (desktop): hovering a card plays its video (live: cmp-video-v2--video-visible on hover) ---- */
  document.querySelectorAll('.hcard').forEach((card) => {
    const v = card.querySelector('.hcard__video');
    if (!v) return;
    card.addEventListener('mouseenter', () => { if (desktop()) v.play().catch(() => {}); });
    card.addEventListener('mouseleave', () => v.pause());
  });


})();
