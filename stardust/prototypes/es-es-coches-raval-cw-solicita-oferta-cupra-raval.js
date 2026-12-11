/* CUPRA Raval "Solicita oferta" — form archetype. Behaviour observed on the live page
   (stardust/replica/motion/es-es-coches-raval-cw-solicita-oferta-cupra-raval-live-1440.json + probes):
   - options groups that overflow get the right-edge fade + arrow (options-group script, load/resize);
   - stepper "stickyManager": once its sentinel leaves the viewport top the stepper turns fixed (16px from
     the top, blurred backdrop) and a same-height placeholder keeps its slot;
   - engine select (choices.js): click opens the dropdown, hover lightens the value (CSS);
   - "Siguiente" with nothing chosen flags the required options group (form-validation-error).
   No request is ever sent: there is no backend connected to this prototype. */
(() => {
  /* options-group overflow */
  const lists = [...document.querySelectorAll('.opts__list')];
  const syncLists = () => {
    lists.forEach((list) => {
      const arrow = list.parentElement.querySelector('.opts__arrow');
      const over = list.scrollWidth - list.clientWidth > 1;
      const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
      list.classList.toggle('is-scroll-right', over && !atEnd);
      if (arrow) arrow.classList.toggle('is-shown', over && !atEnd);
    });
  };
  lists.forEach((list) => {
    list.addEventListener('scroll', syncLists, { passive: true });
    const arrow = list.parentElement.querySelector('.opts__arrow');
    if (arrow) arrow.addEventListener('click', () => { list.scrollLeft += list.clientWidth; });
  });

  /* sticky stepper */
  const info = document.querySelector('.df-steps__info');
  const sentinel = document.querySelector('.df-steps__sentinel');
  let placeholder = null;
  const syncSticky = () => {
    if (!info || !sentinel) return;
    const stuck = sentinel.getBoundingClientRect().top < 0;
    if (stuck && !placeholder) {
      const r = info.getBoundingClientRect();
      placeholder = document.createElement('div');
      placeholder.className = 'df-steps__placeholder';
      placeholder.style.height = `${r.height}px`;
      info.after(placeholder);
      info.style.left = `${r.left}px`;
      info.style.width = `${r.width}px`;
      info.classList.add('is-stuck');
    } else if (!stuck && placeholder) {
      placeholder.remove();
      placeholder = null;
      info.classList.remove('is-stuck');
      info.style.left = '';
      info.style.width = '';
    }
  };

  /* engine select (choices.js renders its options when opened) */
  const sel = document.querySelector('.fselect');
  const input = sel && sel.querySelector('.fselect__input');
  const value = sel && sel.querySelector('.fselect__value');
  const drop = sel && sel.querySelector('.fselect__dropdown');
  const deps = [...document.querySelectorAll('[data-needs="engine"]')];
  if (sel) {
    const box = sel.querySelector('.fselect__box');
    const choose = (v) => {
      input.value = v; value.textContent = v;
      deps.forEach((d) => d.classList.toggle('is-disabled', !v));
      close();
    };
    const open = () => {
      drop.textContent = '';
      drop.dataset.choices.split(';').forEach((c, k) => {
        const item = document.createElement('div');
        item.className = `fselect__item${k === 0 ? ' is-highlighted' : ''}`;
        item.setAttribute('role', 'option');
        item.textContent = c;
        item.addEventListener('mouseenter', () => drop.querySelectorAll('.fselect__item').forEach((i) => i.classList.toggle('is-highlighted', i === item)));
        item.addEventListener('click', (e) => { e.stopPropagation(); choose(c); });
        drop.append(item);
      });
      sel.classList.add('is-open'); value.setAttribute('aria-expanded', 'true');
    };
    function close() { sel.classList.remove('is-open'); value.setAttribute('aria-expanded', 'false'); drop.textContent = ''; }
    box.addEventListener('click', () => (sel.classList.contains('is-open') ? close() : open()));
    value.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      if (e.key === 'Escape') close();
    });
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) close(); });
  }

  /* step navigation (local only) */
  const steps = [...document.querySelectorAll('.dform')];
  const host = document.querySelector('.stepper-host');
  const root = (host && host.shadowRoot) || document;
  const stepName = root.querySelector('.stepper__name');
  const stepNum = root.querySelector('.stepper__number');
  const names = [...document.querySelectorAll('.df-steps__list li')].map((li) => li.textContent);
  const bars = [...root.querySelectorAll('.stepper__step')];
  const go = (i) => {
    steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
    bars.forEach((b, k) => { b.classList.toggle('is-active', k === i); b.classList.toggle('is-done', k < i); b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    if (stepName) stepName.textContent = names[i] || '';
    if (stepNum) stepNum.textContent = `${i + 1}/${steps.length}`;
    requestAnimationFrame(syncLists);
  };
  const groupValid = (opts) => !!opts.querySelector('.opt__input:checked');
  steps.forEach((step, i) => {
    step.querySelectorAll('.dform__next').forEach((btn) => btn.addEventListener('click', (e) => {
      e.preventDefault();
      const required = [...step.querySelectorAll('.dform__fieldset:not([hidden]) .opts')].filter((o) => o.querySelector('.opts__label') && o.querySelector('.opts__label').textContent.trim());
      let ok = true;
      required.forEach((o) => { const v = groupValid(o); o.classList.toggle('is-error', !v); ok = ok && v; });
      if (sel && step.contains(sel)) ok = ok && !!input.value;
      if (ok && i < steps.length - 1) go(i + 1);
    }));
    step.querySelectorAll('.dform__back').forEach((btn) => btn.addEventListener('click', () => go(Math.max(0, i - 1))));
    if (step.tagName === 'FORM') step.addEventListener('submit', (e) => e.preventDefault());
  });
  document.querySelectorAll('.opt__input').forEach((inp) => inp.addEventListener('change', () => {
    const o = inp.closest('.opts'); if (o) o.classList.remove('is-error');
  }));

  window.addEventListener('scroll', syncSticky, { passive: true });
  window.addEventListener('resize', () => { syncLists(); syncSticky(); });
  syncLists();
  syncSticky();
})();
