// The app's A2UI client: reads the cohort's screen from the site, builds A2UI messages with the App editor's
// model (model.js) and draws them with the A2UI web renderer and the app's own catalog (catalog.js).
// Screens are documents in Experience Workspace, edited with the App editor (keepthebyte/a2ui-app-editor).
// Content is read from *.preview.da.live, the only host of the site that allows any origin (aem.page/aem.live don't).
import { MessageProcessor } from 'https://esm.sh/@a2ui/web_core@0.17.0';
import 'https://esm.sh/@a2ui/lit@0.17.0';
import { fromDoc, resolve, messages, pages } from './model.js';
import { catalog } from './catalog.js';

const ORG = 'martinbuergi';
const SITE = 'cupra';
const ORIGIN = `https://main--${SITE}--${ORG}.preview.da.live`;
// pictures and links keep the site's own URLs, like the editor
const WEB = `https://main--${SITE}--${ORG}.aem.page`;
const CONFIG = '/app/editor.json';

async function get(url) {
  try {
    const r = await fetch(url, { cache: 'no-store' });
    return r.ok ? await r.text() : '';
  } catch { return ''; }
}

const read = (path) => get(`${ORIGIN}${path}`);

const lower = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.trim().toLowerCase(), typeof v === 'string' ? v.trim() : v]));

export async function settings() {
  const body = await read(CONFIG);
  let j = {};
  try { j = JSON.parse(body || '{}'); } catch { /* defaults */ }
  const sheet = (n) => (j[':type'] === 'multi-sheet' ? j[n]?.data : n === 'cohorts' ? j.data : null) || [];
  const set = Object.fromEntries(sheet('settings').map(lower).filter((r) => r.key).map((r) => [r.key.toLowerCase(), r.value]));
  const folder = (set.folder || '/app/home').replace(/\/$/, '');
  const cohorts = sheet('cohorts').map(lower).filter((r) => r.key)
    .map((r) => ({ key: r.key, label: r.label || r.key, rule: r.rule || '', doc: r.doc || `${folder}/${r.key}` }));
  return {
    surface: set.surface || 'home',
    cohorts: cohorts.length ? cohorts : [{ key: 'everyone', label: 'Everyone', rule: '', doc: `${folder}/everyone` }],
  };
}

// the cohort's screen as A2UI messages; null when nothing is there
export async function screen(cohortKey) {
  const { surface, cohorts } = await settings();
  const cohort = cohorts.find((c) => c.key === cohortKey) || cohorts[0];
  const body = await read(`${cohort.doc}.plain.html`);
  const doc = body ? fromDoc(body) : { found: false };
  if (!doc.found) return { cohort, cohorts, messages: null };
  const page = pages(async (p) => {
    const html = await read(`${p}.plain.html`);
    return { html, base: `${WEB}${p}`, via: html ? 'preview' : '' };
  });
  const model = await resolve(doc.sections, page);
  return { cohort, cohorts, messages: messages(model, catalog.id, surface) };
}

// one A2UI surface in `el`; taps come back as A2UI actions
export function mount(el, onAction) {
  let processor;
  const reset = () => {
    processor?.dispose?.();
    el.innerHTML = '';
    processor = new MessageProcessor([catalog], (a) => onAction?.(a));
    processor.onSurfaceCreated((s) => {
      const surface = document.createElement('a2ui-surface');
      surface.surface = s;
      el.append(surface);
    });
  };
  reset();
  return {
    render(msgs) { reset(); processor.processMessages(msgs); },
    dispose() { processor?.dispose?.(); el.innerHTML = ''; },
  };
}
