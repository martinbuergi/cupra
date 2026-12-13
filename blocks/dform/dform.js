/*
 * dform — multi-step lead form (dynamic-forms "request-an-offer"): head, stepper, steps.
 * Two cells per row: a configuration cell (field spec) and the authored content.
 *   Heading            | pretitle h2, title h2
 *   Steps              | ordered list of step names (drives the stepper)
 *   Step               | step intro text (may be empty) — opens the next step
 *   Note               | required-fields note of the step
 *   Hidden <k=v …>     | hidden inputs (configuration only)
 *   Options <name> [hidden] [disabled] [required] [multiple] [values=a,b]
 *                      | title, [label], list of options, [error], [notes]
 *   Select <name> [required] | title, list of choices, [error]
 *   Inputs <name[:type]> …   | title, list of field labels (one per name)
 *   Consent <name> [disabled] | title, checkbox label, legal paragraphs
 *   Group [hidden] [disabled] | title only
 *   Dealers            | intro, search label, list of dealers (bold name, address lines)
 *   Buttons [back-hidden] [next-disabled] [submit] | back label, next label
 * A `disabled` fieldset is enabled once the visible fieldset before it is complete.
 * No request is ever sent: no lead-intake backend is connected (dynamic-features #1, interim);
 * the dealer list is the captured snapshot, map hidden (dynamic-features #2, interim).
 *   Confirmation | Thanks | Error | post-submit panels (headings, text, rating labels, CTAs)
 *   (an em in a panel heading is a form-field token, bound at submit time)
 * @ew-exempt configuration cells — read as the form definition, kept hidden in the DOM.
 * Decode tier: template-slotted (fields reconstructed by content).
 */

import { onScrollFrame } from '../../scripts/scroll.js';

const RECAPTCHA_TEST_KEY = '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI';
const NO_BACKEND = 'Formulario no enviado: no hay ningún servicio de recepción conectado.';
const ARROW = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" '
  + 'aria-hidden="true">'
  + '<path fill-rule="evenodd" clip-rule="evenodd" d="M14.6821 12.8839L9.21243 18.3535L8.50532 '
  + '17.6464L13.975 12.1768C14.0726 12.0791 14.0726 11.9208 13.975 11.8232L8.50533 6.35355L9.21243 '
  + '5.64644L14.6821 11.1161C15.1703 11.6043 15.1703 12.3957 14.6821 12.8839Z"/></svg>';

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

function moveInto(target, nodes) {
  nodes.forEach((n) => target.append(n));
  return target;
}

function stripInstrumentation(node) {
  [node, ...node.querySelectorAll('*')].forEach((n) => {
    ['data-prose-index', 'data-image-index', 'data-block-index', 'id'].forEach((a) => {
      n.removeAttribute(a);
    });
  });
  return node;
}

function parseSpec(text) {
  const [type = '', ...tokens] = text.trim().split(/\s+/);
  const spec = {
    type: type.toLowerCase(), names: [], flags: new Set(), values: [], pairs: [],
  };
  tokens.forEach((t) => {
    if (t.startsWith('values=')) spec.values = t.slice(7).split(',');
    else if (t.includes('=')) spec.pairs.push(t.split('='));
    else if (/[.:]/.test(t)) spec.names.push(t);
    else spec.flags.add(t.toLowerCase());
  });
  return spec;
}

function itemsOf(list) {
  return list ? [...list.children].filter((c) => c.tagName === 'LI') : [];
}

/* option buttons: each authored item gets an input; its content moves into the label */
function buildOptions(spec, nodes, fieldset) {
  const name = spec.names[0] || 'option';
  const list = nodes.find((n) => n.tagName === 'UL' || n.tagName === 'OL');
  const before = nodes.slice(0, nodes.indexOf(list));
  const after = nodes.slice(nodes.indexOf(list) + 1);
  const [title, ...labels] = before;
  if (title) fieldset.append(moveInto(el('div', 'dform-title'), [title]));
  const opts = el('div', 'opts');
  const required = spec.flags.has('required');
  if (labels.length) opts.append(moveInto(el('div', 'opts-label'), labels));
  else if (!spec.flags.has('hidden')) opts.append(el('div', 'opts-label'));
  const content = el('div', 'opts-content');
  const wrap = el('div', 'opts-list');
  if (list) {
    wrap.append(list);
    itemsOf(list).forEach((li, i) => {
      const id = `${name}-${i}`;
      const input = el('input', 'opt-input', {
        id, name, type: spec.flags.has('multiple') ? 'checkbox' : 'radio',
      });
      if (spec.values[i] !== undefined) input.value = spec.values[i];
      const label = moveInto(el('label', 'opt-label', { for: id }), [...li.childNodes]);
      li.append(input, label);
    });
  }
  const arrow = el('button', 'opts-arrow', { type: 'button', 'aria-label': 'Siguiente opción' });
  arrow.innerHTML = ARROW;
  content.append(wrap, arrow);
  opts.append(content);
  const rest = [...after];
  if (required && rest.length) opts.append(moveInto(el('div', 'opts-error'), [rest.shift()]));
  if (required) opts.dataset.required = 'true';
  const field = el('div', 'dform-field');
  field.append(opts);
  if (rest.length) field.append(moveInto(el('div', 'dform-text'), rest));
  if (spec.flags.has('hidden') && !labels.length) fieldset.append(opts);
  else fieldset.append(field);
}

/* select (choices.js look): the authored list is the listbox, shown while open */
function buildSelect(spec, nodes, fieldset) {
  const name = spec.names[0] || 'select';
  const list = nodes.find((n) => n.tagName === 'UL' || n.tagName === 'OL');
  const [title] = nodes.slice(0, nodes.indexOf(list));
  const errors = nodes.slice(nodes.indexOf(list) + 1);
  if (title) fieldset.append(moveInto(el('div', 'dform-title'), [title]));
  const sel = el('div', 'fselect');
  const group = el('div', 'fselect-group');
  const box = el('div', 'fselect-box');
  const input = el('input', 'fselect-input', {
    type: 'hidden', id: name, name, value: '',
  });
  const value = el('div', 'fselect-value', {
    role: 'combobox', tabindex: '0', 'aria-haspopup': 'listbox', 'aria-expanded': 'false',
  });
  const drop = el('div', 'fselect-drop');
  if (list) {
    list.setAttribute('role', 'listbox');
    drop.append(list);
    itemsOf(list).forEach((li) => li.setAttribute('role', 'option'));
  }
  box.append(input, value, drop);
  group.append(box);
  sel.append(group);
  if (errors.length) sel.append(moveInto(el('div', 'fselect-error'), errors));
  if (spec.flags.has('required')) sel.dataset.required = 'true';
  fieldset.append(moveInto(el('div', 'dform-field'), [sel]));
}

function buildInputs(spec, nodes, fieldset) {
  const list = nodes.find((n) => n.tagName === 'UL' || n.tagName === 'OL');
  const [title] = nodes.slice(0, nodes.indexOf(list));
  if (title) fieldset.append(moveInto(el('div', 'dform-title'), [title]));
  const grid = el('div', 'dform-field dform-grid');
  if (list) {
    grid.append(list);
    itemsOf(list).forEach((li, i) => {
      const [name, type = 'text'] = (spec.names[i] || `field-${i}`).split(':');
      const input = el('input', 'ftext-input', {
        id: name, name, type, placeholder: ' ', required: '',
      });
      if (type === 'tel') {
        input.setAttribute('inputmode', 'tel');
        const dial = el('span', 'ftext-dial', { title: 'Spain (España): +34' });
        dial.append(el('span', 'ftext-code'), document.createTextNode(' +34'));
        dial.firstChild.textContent = 'Code';
        li.append(dial);
      }
      const label = moveInto(el('label', 'ftext-label', { for: name }), [...li.childNodes]
        .filter((n) => !n.classList?.contains('ftext-dial')));
      li.append(input, label);
      if (type === 'tel') li.dataset.type = 'tel';
    });
  }
  fieldset.append(grid);
}

function buildConsent(spec, nodes, fieldset) {
  const [title, label, ...legal] = nodes;
  const name = spec.names[0] || 'consent';
  if (title) fieldset.append(moveInto(el('div', 'dform-title'), [title]));
  const field = el('div', 'dform-field');
  const accept = el('div', 'faccept');
  const input = el('input', 'faccept-input', { type: 'checkbox', id: name, name });
  accept.append(input);
  if (label) accept.append(moveInto(el('label', 'faccept-label', { for: name }), [label]));
  field.append(accept);
  if (legal.length) field.append(moveInto(el('div', 'dform-legal'), legal));
  fieldset.append(field);
}

function buildDealers(nodes, fieldset) {
  const list = nodes.find((n) => n.tagName === 'UL' || n.tagName === 'OL');
  const [intro, search] = nodes.slice(0, nodes.indexOf(list));
  const dealer = el('div', 'dealer');
  if (intro) dealer.append(moveInto(el('div', 'dealer-intro'), [intro]));
  const cols = el('div', 'dealer-cols');
  const colSearch = el('div', 'dealer-col');
  const box = el('div', 'dealer-search', { role: 'search' });
  const input = el('input', 'dealer-input', {
    id: 'dealer-search', type: 'text', placeholder: ' ',
  });
  box.append(input);
  if (search) box.append(moveInto(el('label', 'dealer-label', { for: 'dealer-search' }), [search]));
  colSearch.append(box, el('div', 'dealer-no-results'));
  const colList = el('div', 'dealer-col');
  const wrap = el('div', 'dealer-list');
  if (list) {
    list.setAttribute('role', 'listbox');
    wrap.append(list);
    itemsOf(list).forEach((li) => {
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.tabIndex = 0;
    });
  }
  colList.append(wrap);
  cols.append(colSearch, colList);
  dealer.append(cols);
  fieldset.append(moveInto(el('div', 'dform-field'), [dealer]));
}

function buildButtons(spec, nodes) {
  const bottom = el('div', 'dform-bottom');
  const [back, next] = nodes.length > 1 ? nodes : [null, nodes[0]];
  const btn = (look, cls, node) => moveInto(el('div', `btn ${look} dform-btn ${cls}`, {
    role: 'button', tabindex: '0',
  }), [node]);
  if (back) {
    const b = btn('btn-secondary', 'dform-back', back);
    if (spec.flags.has('back-hidden')) b.hidden = true;
    bottom.append(b);
  }
  if (next) {
    const n = btn('btn-primary', 'dform-next', next);
    if (spec.flags.has('next-disabled')) {
      n.classList.add('is-disabled');
      n.setAttribute('aria-disabled', 'true');
    }
    if (spec.flags.has('submit')) n.dataset.submit = 'true';
    bottom.append(n);
  }
  return bottom;
}

/* post-submit panels (confirmation / thanks / error): headings, text, rating, CTAs */
function buildPanel(nodes, panel) {
  let headings = 0;
  let texts = 0;
  let ctas = null;
  let stars = null;
  nodes.forEach((n) => {
    const isHeading = /^H[1-6]$/.test(n.tagName);
    const link = n.querySelector('a[href]');
    if (isHeading) {
      headings += 1;
      texts = 0;
      panel.append(moveInto(el('div', 'dconfirm-title'), [n]));
    } else if (n.querySelector('picture, img')) {
      panel.append(moveInto(el('div', 'dconfirm-media'), [n]));
    } else if (link || ctas || (headings === 1 && texts > 0)) {
      if (!ctas) {
        ctas = el('div', 'dconfirm-ctas');
        panel.append(ctas);
      }
      const primary = !link || !link.closest('em') || !!link.closest('strong');
      if (link) link.classList.remove('button', 'primary', 'secondary', 'accent');
      const look = primary ? 'btn-primary' : 'btn-secondary';
      const attrs = link ? {} : { role: 'button', tabindex: '0' };
      ctas.append(moveInto(el('div', `btn ${look} dconfirm-cta`, attrs), [n]));
    } else if (headings > 1) {
      if (!stars) {
        stars = el('div', 'dconfirm-stars');
        const row = el('div', 'dconfirm-stars-row');
        [5, 4, 3, 2, 1].forEach((v) => {
          row.append(el('input', '', {
            type: 'radio', name: 'assessment', id: `assessment-${v}`, value: String(v),
          }), el('label', '', { for: `assessment-${v}`, 'aria-label': String(v) }));
        });
        stars.append(row);
        panel.append(stars);
      }
      stars.append(moveInto(el('div', 'dconfirm-star-text'), [n]));
    } else {
      texts += 1;
      panel.append(moveInto(el('div', 'dconfirm-text'), [n]));
    }
  });
  return panel;
}

/* dealer renderer templates (code of the data-fed list, dynamic-features #2) — never shown */
const CARD_TPL = '<li><strong>{{item.name}}</strong> {{@if(item.distance)}} {{item.distance}} km '
  + '{{/if}}<br>{{item.street}}<br>{{item.postalCode}}, {{item.city}}</li>';
const DETAIL_TPL = '<p>{{it.name}}</p><p>{{@if(it.distance)}}{{it.distance}} km{{/if}}</p>'
  + '<p>{{it.street}}, {{ it.postalCode}} {{it.city}} {{it.country}}</p>'
  + '<p><a href="https://wa.me/{{it.whatsapp}}" target="_blank" rel="nofollow">'
  + '{{it.whatsapp}}</a></p>'
  + '<p>Ahora</p><p><a href="https://{{it.url}}" target="_blank" rel="nofollow">{{it.url}}</a></p>';

function buildTemplates(holder) {
  const card = el('div', 'dealer-list dealer-tpl', { hidden: '' });
  card.innerHTML = `<ul>${CARD_TPL}</ul>`;
  const detail = el('div', 'dealer-tpl', { hidden: '' });
  detail.innerHTML = DETAIL_TPL;
  const dialog = el('div', 'dealer-dialog', { role: 'dialog', 'aria-modal': 'true', hidden: '' });
  dialog.innerHTML = DETAIL_TPL;
  holder.append(card, detail, dialog);
}

/* a field token (em) in a panel heading binds to a form value: {{name}} until submitted */
function markBindings(panel) {
  panel.querySelectorAll('.dconfirm-title em').forEach((em) => {
    const heading = em.parentElement;
    em.replaceWith('{{', ...em.childNodes, '}}');
    heading.normalize();
  });
}

function fieldComplete(fs) {
  const sel = fs.querySelector('.fselect-input');
  if (sel) return !!sel.value;
  const opts = fs.querySelector('.opts');
  if (opts) return !!opts.querySelector('.opt-input:checked');
  const texts = [...fs.querySelectorAll('.ftext-input')];
  if (texts.length) return texts.every((t) => t.value.trim() && t.checkValidity());
  return true;
}

function syncChain(step) {
  const sets = [...step.querySelectorAll('.dform-fieldset')].filter((f) => !f.hidden);
  sets.forEach((fs, i) => {
    if (!fs.dataset.chained || i === 0) return;
    fs.classList.toggle('is-disabled', !fieldComplete(sets[i - 1])
      || sets[i - 1].classList.contains('is-disabled'));
  });
}

function loadRecaptcha(slot) {
  if (slot.dataset.loaded) return;
  slot.dataset.loaded = 'true';
  window.dformCaptcha = () => window.grecaptcha.render(slot, {
    sitekey: RECAPTCHA_TEST_KEY, theme: 'dark',
  });
  const s = el('script', '', {
    src: 'https://www.google.com/recaptcha/api.js?onload=dformCaptcha&render=explicit',
    async: '',
    defer: '',
  });
  document.head.append(s);
}

function wire(block, shell, info, sentinel) {
  const steps = [...block.querySelectorAll('.dform-step')];
  const names = itemsOf(info.querySelector('.dform-names ol'));
  const stepName = info.querySelector('.stepper-name');
  const stepNum = info.querySelector('.stepper-number');
  const bars = [...info.querySelectorAll('.stepper-step')];
  const lists = [...block.querySelectorAll('.opts-list')];

  const syncLists = () => {
    lists.forEach((wrap) => {
      const list = wrap.firstElementChild;
      if (!list) return;
      const arrow = wrap.parentElement.querySelector('.opts-arrow');
      const over = list.scrollWidth - list.clientWidth > 1;
      const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
      wrap.classList.toggle('is-scroll-right', over && !atEnd);
      if (arrow) arrow.classList.toggle('is-shown', over && !atEnd);
    });
  };
  lists.forEach((wrap) => {
    const list = wrap.firstElementChild;
    if (!list) return;
    list.addEventListener('scroll', syncLists, { passive: true });
    const arrow = wrap.parentElement.querySelector('.opts-arrow');
    if (arrow) {
      arrow.addEventListener('click', () => {
        list.scrollLeft += list.clientWidth;
      });
    }
  });

  let placeholder = null;
  // sticky info box: measured and applied in the shared scroll frame (read phase, then write phase)
  const measureSticky = () => {
    const stuck = sentinel.getBoundingClientRect().top < 0;
    return { stuck, r: stuck && !placeholder ? info.getBoundingClientRect() : null };
  };
  const applySticky = ({ stuck, r }) => {
    if (stuck && !placeholder && r) {
      placeholder = el('div', 'dform-placeholder');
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

  const go = (i) => {
    steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
    bars.forEach((b, k) => {
      b.classList.toggle('is-active', k === i);
      b.classList.toggle('is-done', k < i);
      b.setAttribute('aria-current', k === i ? 'step' : 'false');
    });
    if (stepName) {
      stepName.textContent = '';
      if (names[i]) {
        stepName.append(...[...stripInstrumentation(names[i].cloneNode(true)).childNodes]);
      }
    }
    if (stepNum) stepNum.textContent = `${i + 1}/${steps.length}`;
    const captcha = steps[i].querySelector('.dform-captcha');
    if (captcha) loadRecaptcha(captcha);
    requestAnimationFrame(syncLists);
  };

  /* engine select */
  block.querySelectorAll('.fselect').forEach((sel) => {
    const box = sel.querySelector('.fselect-box');
    const input = sel.querySelector('.fselect-input');
    const value = sel.querySelector('.fselect-value');
    const options = itemsOf(sel.querySelector('.fselect-drop ul, .fselect-drop ol'));
    const close = () => {
      sel.classList.remove('is-open');
      value.setAttribute('aria-expanded', 'false');
    };
    const open = () => {
      options.forEach((o, k) => o.setAttribute('aria-selected', k === 0 ? 'true' : 'false'));
      sel.classList.add('is-open');
      value.setAttribute('aria-expanded', 'true');
    };
    options.forEach((o) => {
      o.addEventListener('mouseenter', () => options.forEach((x) => {
        x.setAttribute('aria-selected', x === o ? 'true' : 'false');
      }));
      o.addEventListener('click', (e) => {
        e.stopPropagation();
        input.value = o.textContent.trim();
        value.textContent = '';
        value.append(...[...stripInstrumentation(o.cloneNode(true)).childNodes]);
        sel.classList.remove('is-error');
        close();
        syncChain(sel.closest('.dform-step'));
      });
    });
    box.addEventListener('click', () => (sel.classList.contains('is-open') ? close() : open()));
    value.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
      if (e.key === 'Escape') close();
    });
    document.addEventListener('click', (e) => {
      if (!box.contains(e.target)) close();
    });
  });

  /* dealer list: search filter + selection enables the step's next button */
  block.querySelectorAll('.dealer').forEach((dealer) => {
    const input = dealer.querySelector('.dealer-input');
    const items = itemsOf(dealer.querySelector('.dealer-list ul, .dealer-list ol'));
    const next = dealer.closest('.dform-step').querySelector('.dform-next');
    const pick = (li) => {
      items.forEach((x) => x.setAttribute('aria-selected', x === li ? 'true' : 'false'));
      if (next) {
        next.classList.remove('is-disabled');
        next.removeAttribute('aria-disabled');
      }
    };
    items.forEach((li) => {
      li.addEventListener('click', () => pick(li));
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pick(li);
        }
      });
    });
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      items.forEach((li) => {
        li.hidden = !!q && !li.textContent.toLowerCase().includes(q);
      });
    });
  });

  const press = (node, fn) => {
    node.addEventListener('click', fn);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fn(e);
      }
    });
  };

  steps.forEach((step, i) => {
    step.querySelectorAll('.dform-next').forEach((btn) => press(btn, () => {
      if (btn.classList.contains('is-disabled')) return;
      const visible = [...step.querySelectorAll('.dform-fieldset')].filter((f) => !f.hidden);
      let ok = true;
      visible.forEach((fs) => {
        const opts = fs.querySelector('.opts[data-required]');
        if (opts) {
          const v = !!opts.querySelector('.opt-input:checked');
          opts.classList.toggle('is-error', !v);
          ok = ok && v;
        }
        const sel = fs.querySelector('.fselect[data-required]');
        if (sel) ok = ok && !!sel.querySelector('.fselect-input').value;
        fs.querySelectorAll('.ftext-input').forEach((t) => {
          const v = !!t.value.trim() && t.checkValidity();
          t.closest('li').classList.toggle('is-error', !v);
          ok = ok && v;
        });
      });
      if (!ok) return;
      if (btn.dataset.submit) {
        /* no lead-intake backend connected (dynamic-features #1): nothing is sent */
        const status = step.querySelector('.dform-status');
        if (status) status.textContent = NO_BACKEND;
        return;
      }
      if (i < steps.length - 1) go(i + 1);
    }));
    step.querySelectorAll('.dform-back').forEach((btn) => press(btn, () => go(Math.max(0, i - 1))));
    step.addEventListener('submit', (e) => e.preventDefault());
    step.addEventListener('input', () => syncChain(step));
    step.addEventListener('change', (e) => {
      const opts = e.target.closest('.opts');
      if (opts) opts.classList.remove('is-error');
      syncChain(step);
    });
  });

  onScrollFrame({ measure: measureSticky, mutate: applySticky });
  window.addEventListener('resize', syncLists);
  syncLists();
  go(0);
}

export default function decorate(block) {
  if (block.querySelector(':scope > .dform-steps')) return;
  const section = block.closest('.section');
  if (section && section.dataset.anchor && !section.id) section.id = section.dataset.anchor;

  const stepsEl = el('div', 'dform-steps');
  const shell = el('div', 'dform-shell');
  const head = el('div', 'dform-top');
  const titleBox = el('div', 'dform-title-box');
  const sentinel = el('div', 'dform-sentinel');
  const info = el('div', 'dform-info');
  const content = el('div', 'dform-content');
  const config = el('div', 'dform-config', { hidden: '' });
  shell.append(head, titleBox, el('div', 'dform-ext'), sentinel, info, content);
  stepsEl.append(shell);

  let step = null;
  let group = null;
  const newStep = (asForm) => {
    step = el(asForm ? 'form' : 'div', 'dform-step', { novalidate: '' });
    step.dataset.step = String(content.children.length);
    group = el('div', 'dform-group');
    step.append(group);
    content.append(step);
  };

  const rows = [...block.children];
  rows.forEach((row) => {
    const cells = [...row.children];
    const cfgCell = cells.length > 1 ? cells[0] : null;
    const cell = cells.length > 1 ? cells[1] : cells[0];
    if (!cell) return;
    const spec = parseSpec(cfgCell ? cfgCell.textContent : '');
    if (cfgCell) config.append(moveInto(el('div'), [...cfgCell.childNodes]));
    const nodes = [...cell.children];
    const type = spec.type || (cell.querySelector('h1, h2, h3') ? 'heading' : 'text');

    if (type === 'heading') {
      const [pre, title, ...more] = nodes;
      if (pre && title) {
        head.append(pre);
        titleBox.append(title, ...more);
      } else if (pre) titleBox.append(pre);
      return;
    }
    if (type === 'steps') {
      const names = moveInto(el('div', 'dform-names'), nodes);
      const stepper = el('div', 'stepper');
      const header = el('div', 'stepper-header');
      header.append(el('span', 'stepper-name'), el('span', 'stepper-number'));
      const bar = el('div', 'stepper-row', { role: 'list', 'aria-label': 'Steps' });
      const count = itemsOf(names.querySelector('ol, ul')).length;
      for (let k = 0; k < count; k += 1) {
        bar.append(el('span', 'stepper-step', {
          role: 'listitem', 'aria-posinset': String(k + 1), 'aria-setsize': String(count),
        }));
      }
      stepper.append(header, bar);
      info.append(names, stepper);
      return;
    }
    if (type === 'step') {
      newStep(true);
      group.append(moveInto(el('div', 'dform-text'), nodes));
      return;
    }
    if (!step) newStep(true);
    if (type === 'hidden') {
      spec.pairs.forEach(([k, v]) => {
        step.prepend(el('input', '', {
          type: 'hidden', id: k, name: k, value: v || '',
        }));
      });
      return;
    }
    if (type === 'note') {
      step.insertBefore(moveInto(el('div', 'dform-required'), nodes), group);
      return;
    }
    if (type === 'buttons') {
      if (spec.flags.has('submit')) {
        step.append(el('div', 'dform-captcha'));
        step.append(el('div', 'dform-status', { role: 'status', 'aria-live': 'polite' }));
      }
      step.append(buildButtons(spec, nodes));
      return;
    }
    if (type === 'confirmation' || type === 'thanks' || type === 'error') {
      let confirm = block.querySelector(':scope > .dform-confirm');
      if (!confirm) {
        confirm = el('div', 'dform-confirm', { hidden: '' });
        confirm.append(el('div', 'dconfirm-rye'));
        block.append(confirm);
      }
      const panel = el('div', `dconfirm-panel dconfirm-${type}`);
      buildPanel(nodes, panel);
      markBindings(panel);
      if (type === 'error') confirm.append(panel);
      else confirm.firstElementChild.append(panel);
      return;
    }
    const fieldset = el('div', 'dform-fieldset');
    if (spec.flags.has('hidden')) fieldset.hidden = true;
    if (spec.flags.has('disabled')) {
      fieldset.classList.add('is-disabled');
      fieldset.dataset.chained = 'true';
    }
    if (type === 'options') buildOptions(spec, nodes, fieldset);
    else if (type === 'select') buildSelect(spec, nodes, fieldset);
    else if (type === 'inputs') buildInputs(spec, nodes, fieldset);
    else if (type === 'consent') buildConsent(spec, nodes, fieldset);
    else if (type === 'dealers') {
      buildDealers(nodes, fieldset);
      buildTemplates(fieldset.querySelector('.dealer'));
      const holder = step.tagName === 'FORM' ? el('div', 'dform-step dform-step-dealer') : step;
      if (holder !== step) {
        holder.dataset.step = step.dataset.step;
        holder.append(...step.childNodes);
        step.replaceWith(holder);
        step = holder;
      }
    } else if (type === 'group') {
      fieldset.append(moveInto(el('div', 'dform-title'), nodes));
    } else {
      group.append(moveInto(el('div', 'dform-text'), nodes));
      return;
    }
    group.append(fieldset);
  });

  rows.forEach((row) => row.remove());
  stepsEl.append(config);
  block.prepend(stepsEl);
  wire(block, shell, info, sentinel);
}
