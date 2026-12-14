// The My CUPRA app's A2UI catalog: the components the app ships. AEM composes screens from them; it never
// redefines them. The app draws with this module, and the App editor (keepthebyte/a2ui-app-editor) loads the
// same module through its `catalog` setting, so the editor's phone looks like the app.
// Same component contract as the editor's sample catalog: Screen, Hero, Tabs, Stack, List, Banner.
// Light DOM: every class starts with cx- to stay clear of the page's own styles.
import { Catalog } from 'https://esm.sh/@a2ui/web_core@0.17.0';
import { A2uiLitElement } from 'https://esm.sh/@a2ui/web_core@0.17.0/universal';
import { CommonSchemas, ChildListSchema } from 'https://esm.sh/@a2ui/web_core@0.17.0/v1_0';
import { z } from 'https://esm.sh/zod@3.25.76';
import { html, css, nothing } from 'https://esm.sh/lit@3.3.3';

export const CATALOG_ID = 'https://my-cupra-a2ui.martinbuergi.workers.dev/a2ui/catalog/v1';
const S = CommonSchemas.DynamicString.optional();
const V = CommonSchemas.DynamicValue.optional();

const arrow = html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>`;
const tag = (p) => (p ? html`<span class="cx-tk">${p}</span>` : nothing);

class Base extends A2uiLitElement {
  tap(name, context) { this.context?.dispatchAction?.({ event: { name, context } }); }
  section() { return this.controller?.props?.section; }
  list(p) { return Array.isArray(p.items) ? p.items : []; }
  head(p) { return p.headline || p.text ? html`<div class="cx-hd">${p.headline ? html`<h3>${p.headline}</h3>` : nothing}${p.text ? html`<p>${p.text}</p>` : nothing}</div>` : nothing; }
  // a card with a link opens it; otherwise the section's action
  open(p, d) {
    if (d.link) this.tap('open_link', { section: this.section(), item: d.title, link: d.link });
    else this.tap(p.actionName || 'open', { section: this.section(), item: d.title, price: d.price || '', label: d.label || '' });
  }
}

const shared = css`
  :is(cupra-hero, cupra-tabs, cupra-stack, cupra-list, cupra-banner) { display: block; font-family: var(--app-font, system-ui, sans-serif); color: var(--app-ink, #fafafa); letter-spacing: .01em; }
  .cx-hd { padding: 22px 4px 10px; }
  .cx-hd h3 { margin: 0; font: 600 13px/1.3 var(--app-font); letter-spacing: .08em; text-transform: uppercase; color: var(--app-soft, #aeaeb7); }
  .cx-hd p { margin: 6px 0 0; font-size: 14px; line-height: 1.45; color: var(--app-soft, #aeaeb7); }
  .cx-tk { display: inline-block; padding: 3px 9px; border-radius: 999px; background: color-mix(in srgb, var(--app-primary, #b2764d) 22%, transparent); color: var(--app-accent, #d39a72); font-weight: 600; font-size: 12px; white-space: nowrap; }
  .cx-meta { font-size: 13px; line-height: 1.4; color: var(--app-soft, #aeaeb7); }
  .cx-pill { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; padding: 0 20px; border: 0; border-radius: 999px; background: var(--app-primary, #b2764d); color: #fff; font: 600 14px var(--app-font); letter-spacing: .02em; cursor: pointer; }
  .cx-go { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: #fafafa14; color: var(--app-ink, #fafafa); }
  .cx-go svg, .cx-pill svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .cx-card { background: #fafafa0d; border: 1px solid #fafafa1a; border-radius: 16px; }
  button { font: inherit; color: inherit; }
  button:active { transform: scale(.98); }`;

// ---------- Hero: picture, headline, one action ----------
class Hero extends Base {
  static styles = [shared, css`
    .cx-h { position: relative; overflow: hidden; margin-top: 18px; border-radius: 20px; background: linear-gradient(160deg, var(--app-primary-dark, #6b4a8a), #15181e 70%); min-height: 200px; display: flex; flex-direction: column; justify-content: flex-end; }
    .cx-h img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .cx-h.cx-img::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 25%, #09090bdd 85%); }
    .cx-hb { position: relative; z-index: 1; padding: 20px; }
    .cx-h .cx-tk { margin-bottom: 10px; }
    h2 { margin: 0 0 6px; font: 300 26px/1.1 var(--app-display, var(--app-font)); letter-spacing: .02em; text-transform: uppercase; text-wrap: balance; }
    p { margin: 0 0 16px; font-size: 14px; line-height: 1.45; color: #d3d6d9; }`];
  render() {
    const p = this.controller?.props; if (!p) return nothing;
    return html`<section class="cx-h ${p.image ? 'cx-img' : ''}">${p.image ? html`<img src=${p.image} alt=${p.alt || ''}>` : nothing}<div class="cx-hb">${tag(p.price)}${p.headline ? html`<h2>${p.headline}</h2>` : nothing}${p.text ? html`<p>${p.text}</p>` : nothing}
      ${p.button ? html`<button class="cx-pill" @click=${() => this.tap(p.actionName || 'open', { section: this.section(), item: p.headline, price: p.price || '' })}>${p.button}${arrow}</button>` : nothing}</div></section>`;
  }
}

// ---------- Tabs: one item open at a time, picked by its label ----------
class Tabs extends Base {
  static properties = { sel: { state: true } };
  static styles = [shared, css`
    .cx-tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 12px; scrollbar-width: none; }
    .cx-tabs button { flex: none; padding: 8px 14px; border: 1px solid #fafafa1a; border-radius: 999px; background: transparent; font-size: 13px; font-weight: 600; cursor: pointer; }
    .cx-tabs button[aria-selected='true'] { background: var(--app-primary, #b2764d); border-color: transparent; color: #fff; }
    .cx-card { overflow: hidden; }
    img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; }
    .cx-c { padding: 14px 16px 16px; } h4 { margin: 0 0 4px; font: 600 17px/1.25 var(--app-font); }
    .cx-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 12px; }`];
  render() {
    const p = this.controller?.props; if (!p) return nothing;
    const items = this.list(p); if (!items.length) return nothing;
    const sel = Math.min(this.sel ?? 0, items.length - 1);
    const d = items[sel];
    return html`${this.head(p)}
      <div class="cx-tabs" role="tablist">${items.map((x, i) => html`<button role="tab" aria-selected=${i === sel} @click=${() => { this.sel = i; }}>${x.label || i + 1}</button>`)}</div>
      <article class="cx-card">${d.image ? html`<img src=${d.image} alt=${d.alt || d.title}>` : nothing}<div class="cx-c"><h4>${d.title}</h4><div class="cx-meta">${d.text || d.meta}</div>
        <div class="cx-row">${tag(d.price)}${p.button || d.link ? html`<button class="cx-pill" @click=${() => this.open(p, d)}>${p.button || 'Open'}${arrow}</button>` : nothing}</div></div></article>`;
  }
}

// ---------- Stack: cards one under another, picture beside the words ----------
class Stack extends Base {
  static styles = [shared, css`
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
    li > button { display: grid; grid-template-columns: 76px 1fr auto; gap: 14px; align-items: center; width: 100%; padding: 10px 12px 10px 10px; text-align: left; cursor: pointer; }
    li.cx-noimg > button { grid-template-columns: 1fr auto; padding-left: 16px; }
    img { width: 76px; height: 76px; border-radius: 10px; object-fit: cover; display: block; }
    h4 { margin: 0 0 3px; font: 600 15px/1.25 var(--app-font); } .cx-tk { margin-top: 6px; }`];
  render() {
    const p = this.controller?.props; if (!p) return nothing;
    return html`${this.head(p)}<ul>${this.list(p).map((d) => html`<li class=${d.image ? '' : 'cx-noimg'}><button class="cx-card" @click=${() => this.open(p, d)}>${d.image ? html`<img src=${d.image} alt=${d.alt || d.title}>` : nothing}<div><h4>${d.title}</h4>${d.text || d.meta ? html`<div class="cx-meta">${d.text || d.meta}</div>` : nothing}${tag(d.price)}</div><span class="cx-go">${arrow}</span></button></li>`)}</ul>`;
  }
}

// ---------- List: lines of text with a price, on one card ----------
class List extends Base {
  static styles = [shared, css`
    .cx-l { padding: 2px 16px; }
    .cx-ln { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; align-items: center; width: 100%; padding: 12px 0; border: 0; border-bottom: 1px solid #fafafa1a; background: none; text-align: left; cursor: pointer; }
    .cx-ln:last-child { border-bottom: 0; }
    h4 { margin: 0; font: 600 15px/1.3 var(--app-font); }
    .cx-pr { grid-column: 1; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .cx-was { font-size: 13px; color: var(--app-soft, #aeaeb7); text-decoration: line-through; }
    .cx-meta { grid-column: 1; } .cx-go { grid-column: 2; grid-row: 1 / span 3; }`];
  render() {
    const p = this.controller?.props; if (!p) return nothing;
    return html`${this.head(p)}<div class="cx-l cx-card">${this.list(p).map((d) => html`<button class="cx-ln" @click=${() => this.open(p, d)}><h4>${d.title}</h4>
      <div class="cx-pr">${tag(d.price)}${d.was ? html`<span class="cx-was">${d.was}</span>` : nothing}</div>${d.note || d.text ? html`<div class="cx-meta">${d.note || d.text}</div>` : nothing}<span class="cx-go">${arrow}</span></button>`)}</div>`;
  }
}

// ---------- Banner: one line and one action, with an optional progress bar ----------
class Banner extends Base {
  static styles = [shared, css`
    .cx-b { display: flex; align-items: center; gap: 14px; margin-top: 18px; padding: 16px; }
    .cx-b p { flex: 1; min-width: 0; margin: 0; font-size: 14px; line-height: 1.4; color: #d3d6d9; }
    .cx-b b { display: block; margin-bottom: 2px; font-size: 16px; font-weight: 600; color: var(--app-ink, #fafafa); }
    .cx-b .cx-pill { flex: none; min-height: 38px; padding: 0 14px; font-size: 13px; }
    .cx-b.cx-accent { background: color-mix(in srgb, var(--app-accent, #d39a72) 16%, transparent); border-color: color-mix(in srgb, var(--app-accent, #d39a72) 40%, transparent); }
    .cx-b.cx-dark { background: linear-gradient(120deg, var(--app-primary-dark, #6b4a8a), #2a2033); border-color: transparent; }
    .cx-b.cx-dark .cx-pill { background: #fafafa; color: #09090b; }
    .cx-bar { display: block; height: 6px; border-radius: 3px; background: #fafafa1f; margin-top: 10px; overflow: hidden; }
    .cx-bar i { display: block; height: 100%; background: var(--app-accent, #d39a72); border-radius: 3px; }`];
  render() {
    const p = this.controller?.props; if (!p) return nothing;
    return html`<div class="cx-b cx-card cx-${p.tone || 'plain'}"><p>${p.headline ? html`<b>${p.headline}</b>` : nothing}${p.text || ''}${p.progress ? html`<span class="cx-bar"><i style="width:${Math.round(p.progress * 100)}%"></i></span>` : nothing}</p>
      ${p.button ? html`<button class="cx-pill" @click=${() => this.tap(p.actionName || 'open', { section: this.section() })}>${p.button}</button>` : nothing}</div>`;
  }
}

// ---------- Screen: the surface's root, sections one under another ----------
class Screen extends Base {
  static styles = css`cupra-screen { display: block; padding: 0 0 8px; }`;
  render() {
    const p = this.controller?.props; if (!p) return nothing;
    return html`${(Array.isArray(p.children) ? p.children : []).map((c) => this.renderNode(c))}`;
  }
}

const base = { headline: S, text: S, button: S, section: V, actionName: S };
const API = {
  Screen: { children: ChildListSchema.describe('REF:#/$defs/ChildList|The sections, top to bottom.') },
  Hero: { ...base, image: S, alt: S, price: S },
  Tabs: { ...base, items: V },
  Stack: { ...base, items: V },
  List: { ...base, items: V },
  Banner: { ...base, tone: S, progress: V },
};
const EL = { Screen, Hero, Tabs, Stack, List, Banner };
export const catalog = new Catalog(CATALOG_ID, '1.0', Object.entries(API).map(([name, shape]) => {
  const el = EL[name];
  el.tagName = `cupra-${name.toLowerCase()}`;
  return { name, schema: z.object(shape), tagName: el.tagName, element: el };
}));
