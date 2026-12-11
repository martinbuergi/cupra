# EDS conversion log — cupra.com replica (7 planned pages)

## Publish decision (2026-12-11)

- Decision: **publish** (made by the run owner up front, hands-off). Every delivered page, the redirects
  sheet and the chrome documents (nav, footer and their locale variants) go live on the aem.live origin:
  `deploy-batch.mjs` without `--no-publish`, or `POST https://admin.hlx.page/live/…` for hand-driven docs.
- Martech: the source's analytics, tags and consent are carried over via `scripts/martech.js` with every
  contract part disabled (`stardust/martech-contract.json`); enabling a part stays with the owner.

## C0 foundation (2026-12-11)

- **Foundation lift (template-slotted, clean re-authoring):** canon.css global layer → `styles/styles.css`
  (structural EDS layer kept: body gate now `body.appear { display: grid }` for canon's auto/1fr/auto
  rows, header reservation, `main > .section` scaffold). Overlay chrome: `header { height: --nav-height }`
  + `main { margin-top: -header-h }` (canon `.container-body`). `main` capped at `--max-width` 1920px
  (sizing.json container cap); sections and block wrappers unpadded (blocks own their `.shell`),
  `.default-content-wrapper` gets the `--margin` gutter. Class names kebab-cased from canon BEM
  (`site-header__bar` → `site-header-bar`, `btn--primary` → `btn-primary`, `mod__active` → `mod-active`).
- **Tokens:** the lifted `:root` (17 canon custom properties + `--nav-height`, `--max-width`, boilerplate
  compat `--background-color`) → `design-tokens.mjs from-css` → `design/tokens/` (`--force`, the
  promoted capture tokens replaced, a copy kept in `.work`) → `styles/tokens.css` (generated, linked from
  `head.html` and `404.html` before `styles.css`); `lint:tokens` wired into `npm run lint`. No `:root` in
  `styles.css`. No `target` breakpoints in sizing.json → `lint:breakpoints` not wired.
- **Fonts:** CUPRA Screen 300/350/400/500 self-hosted (`fonts/cupra-screen-{light,book,regular,medium}.woff2`,
  `styles/fonts.css`, `font-display: fallback` as canon). Proprietary → licensing banner in `styles.css` +
  `fonts/LICENSING.md`. Metric fallback `cupra-screen-fallback` (local Arial / Liberation Sans / Arimo,
  size-adjust 103 %, ascent 90.3 %, descent 21.4 %, computed from the woff2 vs Liberation Sans widths).
- **Assets:** body diagonal grounds → `styles/bg/default-{xs,s,m,l,xl,xxl}.svg`; mask icons → `/icons/`
  (+ facebook / vimeo / x(twitter) / globe for the en footer, from ds-assets.cupra.com icons/cupra-diagonal,
  pure vector); favicon = captured cupra.com icon.
- **Header block (template-slotted):** canon DOM `.site-chrome > .site-header + nav.gnav`, authored nodes
  MOVED by role: brand (logo picture + home link, text kept as sr-only name), tools (em/strong CTAs, plain
  paragraph = OneTrust cookie trigger), menu (nested list: label + sub-list drills; image items = model
  cards; text-only = title; text + sub-list = third-level group; link = link), utility links, filter chips.
  Sections are recognised by content, not position. Drawer state machine = canon.js (open/close, scroll
  lock, Escape + focus return, drill to level 1 with a stripped clone (EW4), back, third-level toggle,
  desktop shows levels 0+1). Drawer CTAs are stripped clones of the bar CTAs. Nav doc path: `nav` metadata,
  else `/<locale>/nav`, else `/nav`. Decode tier: template-slotted.
- **Footer block (template-slotted):** lang row, link-group accordions (toggle button over the heading,
  default expanded like the source; desktop always open), social (network from href, text kept sr-only),
  legal, copyright. Wrappers carry the classes; authored lists keep none (CSS `.ft-legal ul`, …).
- **Chrome documents** (DA, `Robots | noindex`): `/nav`, `/footer` (= es-es), `/es-es/nav`, `/es-es/footer`,
  `/en/nav`, `/en/footer` — generated from the captured source chrome (`stardust/current/pages/{es-es,en}.html`)
  plus the canon's Cookies trigger on es-es. en differs from es-es: no bar CTAs/cookies, interleaved
  direct links, 5 social networks, globe country trigger, italic copyright. Model images rehosted to DA
  `media/chrome/` (es-es) and `media/chrome-en/` (en, fetched from the captured src).
- `scripts/scripts.js`: `<html lang>` from the locale segment (was hard-coded `en`).
  `.eslintignore` gains `stardust/` and `content/` (pipeline tooling, not served runtime);
  `.hlxignore` gains `content/`.
- **Gate (published preview origin, shell = `/es-es/nav` with `main` hidden vs cupra.com/es-es/ with
  `.container-body`, chatbot and the `.cmp-campaigns-notifications` campaign pop-up hidden):** crop-compare
  header 0.00 % / 0.00 %, footer 0.00 % / 0.03 % (1440 / 360). chrome-parity: only ICON signature deltas
  (DA renames rehosted media to `media_<hash>`; pixels identical) + advisories. Header contract (published
  stage, round 2 of 3): 2 errors, both pre-classed `instrument` (AI-assistant widget), awaiting owner sign-off.
  Round 2 fixes: bar CTAs re-slotted as canon `span.btn > p > a`; Cookies and the a11y launcher as canon
  shadow-root hosts; social link text = the source's "<network> social media button" names.

## C-archetype es-es (landing, 2026-12-11)

- **Page:** `content/es-es/index.html` → DA `/es-es/index` (served `/es-es/`), PUT → preview → live via
  `deploy-batch.mjs` (`stardust/rollout/units/es-es.paths`, ledger `stardust/deploy/ledger-es-es.json`).
  `.plain.html` on aem.page + aem.live: 200, one `<h1>`, 0 `about:error`, 42 `<img>`, no `/img/`, 7 blocks.
  ai-readability code 100 %. Media: 42 images + the hero mp4 → DA `media/es-es/` (mp4 authored `/media/es-es/…`).
- **Blocks (7, all new):** hero (template-slotted: one row per model — ground | copy | thumb; video from an
  `.mp4` link, `@ew-exempt` that link), offers (head template-slotted + card group; loop clones and the
  pinned title clone stripped, scroll-collapse pin ported from es-es.js), stock (template-slotted; selects =
  label `<p>` + option `<ul>`, mobile CTA a stripped clone), discover (reconstructive; 3× loop clones
  stripped, badge `<p>` beside the image), mosaic (head/chips/calculator template-slotted + image cards;
  card link drawn as the source's ds-link-button shadow host over the authored paragraph), universe
  (reconstructive; card-as-link EW6, marquee 5 s linear, rail is a scroll box), disc (one row per note).
  Art-directed slots author two images (desktop, then mobile), toggled at 768px.
- **Local asserts:** block-roundtrip `--ew` exit 0 (editable 151/152, 1 declared exempt); qa-gate 31 ok,
  1 fail = 2 broken chrome images of the nav fragment on the harness (preview.da.live 401), not this page.
- **restoreAtDelivery:** hero video autoplay muted loop playsinline + pause toggle; offers pin/collapse;
  universe marquee — implemented and probed on the served page. Stock count / savings calculator stay the
  interim snapshot (dynamic-features rows 10/11, owner decisions). Footer list padding → foundation request.
- **Gate:** code not pushed during the unit (commits are the coordinator's) — preview serves the old code,
  so the published-origin gate waits for the push. Pre-push measurement through a local code overlay
  (local blocks over the delivered preview content, not evidence): 1440 1.37 % Δh 0 clip 0; 360 2.86 %
  Δh 0 clip 0; content residue = the source's campaign pop-up h3 and the marquee phase of the rail
  (both session-variable; `presence.json` seeded in gates/all-1440 and all-360).

## C-archetype es-es-coches-raval (2026-12-11)

- **Blocks (14, decode tier):** template-slotted — anav, cwhero, scrolly, cclite, dims, esum, mca, cmedia,
  short; reconstructive (cards by content) — trims, abt, hscroll, specs, rdisc. Content
  `content/es-es/coches/raval.html` (builder `stardust/.work/rollout/probes/raval/build-content.mjs`).
  Anchors via section metadata `Anchor` (anav sets the ids); body background via metadata `Theme | bg-raval`;
  `rgrid-end` section style on the short section. anav is authored last (position:fixed; keeps the module order).
- **Reuse for raval-plus:** `dims (specs)` and `short (specs)` variants carry the pg-specs rules; the bg-raval
  body theme lives in dims/short/cwhero CSS.
- **ds-* hosts:** anav CTAs, VER MÁS links and the My CUPRA App trigger render through a shadow link/box over
  the authored label (EW6: href read, inner anchor unwrapped) for role parity with the prototype; the app
  trigger's uppercase is drawn by `::first-line`.
- **captureState:** hero video autoplay muted playsinline, no loop; card videos play on hover (desktop).
- **Media:** 38 images + 8 mp4 under DA `media/raval/` (videos authored root-relative); decorative backdrops
  (cc-lite, My CUPRA App, raval diagonal SVGs) are block CSS assets.
- **davids-model 🟡 (accepted):** D1 anav/short (bespoke modules), D3 mixed cell counts (head row + card rows,
  label | value figure rows).
- **Local asserts:** block-roundtrip --ew 0 🔴; qa-gate 1 fail = 2 broken chrome images (header logo / footer
  flag from preview.da.live in the harness; frozen chrome); the harness omits `styles/tokens.css` (cap check run
  on a copy with it linked, passes).
- **Gate:** code not yet pushed (coordinator commits), so gate-all ran with `--eds-host http://localhost:3141` =
  local code over the previewed content (`local-code-proxy.mjs`; `aem up` injects DA auth and redirects
  browsers). 1440 PASS 2.06 % Δh 1; 360 PASS 2.5 % Δh 9; content MISSING 0. Re-run on the preview host after the push.

## C-archetype es-es-coches-raval-caracteristicas-raval-plus (program, 2026-12-11)

- **Page:** `content/es-es/coches/raval/caracteristicas-raval-plus.html` → DA
  `/es-es/coches/raval/caracteristicas-raval-plus` (builder
  `stardust/.work/rollout/probes/raval-plus/build-content.mjs`), PUT → preview → live via `deploy-batch.mjs`
  (`stardust/rollout/units/es-es-coches-raval-caracteristicas-raval-plus.paths`). `.plain.html` on aem.page
  + aem.live: 200, one `<h1>`, 0 `about:error`, 2 `<img>`, no `/img/`, 6 blocks. Theme `bg-raval, pg-specs`.
- **Blocks (4 new, decode tier):** template-slotted — hspecs (back link as a ds link host: shadow link over
  the authored label, EW6; h1 text wrapped in a span for the eyebrow-sized face), pdisc; reconstructive —
  ficons (list items `:icon-name:` + label; icons `icons/{wheel,seat-front,play,headlight,logo-light,
  parking}.svg` from the captured ds icons), edata (groups segmented on h4, figures label | value).
  Figure values keep the loader's `<p>` (`display: contents`), bare text → unit span in place.
- **Reused unchanged:** `dims (specs)`, `short (specs)` — no edit to either block, raval unaffected.
  `pdisc.css` sets `body.bg-raval.pg-specs main { padding-bottom: 0 }` (page closes on the disclaimer).
- **Motion:** scroll reveal (autoAlpha + 20px, scrubbed) on edata head/list and the disclaimer, as dims/short.
  No captureState restoreAtDelivery entries for this type.
- **davids-model 🟡 (accepted):** D3 hspecs/edata/dims (head rows + label | value rows), D1 ficons/short/pdisc
  (bespoke modules).
- **Local asserts:** block-roundtrip --ew exit 0 (editable 49/49); qa-gate 1 fail = the 2 chrome images from
  preview.da.live on the harness (frozen chrome, as es-es / raval).
- **Pre-push measurement (local-code proxy on :3142, not evidence):** 1440 0.35 % Δh 0 PASS; 360 aligned
  1.08 % Δh +35 PASS (same footer/disclaimer residual as the replica gate).
- **Gate (preview host, after d3b8136):** 1440 PASS 0.35 % Δh 0 clip 0 content MISSING 0; 360 PASS aligned
  1.08 % (unaligned 2.02 %) Δh +35 clip 0 content MISSING 0. gate-evidence --unit exit 0.

## C-archetype es-es-coches-raval-cw-solicita-oferta-cupra-raval (form, 2026-12-11)

- **Page:** `content/es-es/coches/raval-cw/solicita-oferta-cupra-raval.html` (builder
  `stardust/.work/rollout/probes/form/build-content.mjs`) → DA, PUT → preview → live via `deploy-batch.mjs`
  (`stardust/rollout/units/<slug>.paths`, ledger `stardust/deploy/ledger-<slug>.json`). `.plain.html` on
  aem.page + aem.live: 200, one `<h1>`, 0 `about:error`, 5 `<img>`, no `/img/`. Theme `bg-raval`; section
  metadata `Anchor | form` (dform sets the section id for the hero's `#form` CTA).
- **Blocks (2, new):** fhero (template-slotted; four art-directed crops toggled at 1436/1016/764px, h1 em =
  pretitle; bg-raval body ground repeated from cwhero CSS since cwhero is not on this page). dform
  (template-slotted shell + fields reconstructed by content): two cells per row, a config cell
  `<Type> <name> [flags]` (@ew-exempt, kept hidden) + authored content; step names → stepper (stripped clone,
  EW4); option/select/input labels are the authored list items moved into `<label>`s; buttons are
  `role=button` wrappers around the authored `<p>` (EW7). davids-model 🟡 D1 on fhero accepted (bespoke hero).
- **Behaviour (motion `implemented` list):** options overflow fade + arrow, engine dropdown (authored list =
  listbox), chained fieldsets (dimmed until the previous one is complete), required-group validation, sticky
  stepper with placeholder, Volver/Siguiente step navigation, dealer search filter + selection (enables
  Siguiente). Probed on the preview: all pass, 0 pageerror. progress.json has no `captureState` for this type.
- **Dynamic features:** #1 interim — no request is ever sent; a valid submit shows a "no service connected"
  status line; reCAPTCHA v2 rendered with Google's test key when step 3 opens. #2 interim — dealer list = the
  131-card capture snapshot as an authored list, map slot not rendered. Post-submit panels (confirmation,
  thanks, error) authored and hidden; the heading's `{{customer.firstName}}` binding is authored as an em
  field token (D15: no bindings in content). The dealer renderer templates (`{{it.*}}`) live in dform.js.
- **Local asserts:** block-roundtrip `--ew` exit 0 (editable 88/88). qa-gate: 2 broken chrome images (known,
  harness); cap probe reads the 664px form column as the content wrapper (it holds ≥ 90 % of the text:
  dealer list + legal), main stays capped at 1920 by the foundation — page-shape artefact.
- **Pre-measure (preview host, already serving this code; not evidence):** 1440 0.07 % Δh 0; 360 2.14 %
  Δh 55 (= the prototype's recorded footer-accordion residual).

## C-deliver cluster program — raval-endurance, raval-vz (2026-12-11)

- **Variance probe** (raval-plus vs siblings, 1440, source selectors header-specs / feature-icons /
  engine-data / engine-dimensions / shortcuts): endurance 0 deltas; vz hero h 647 → 623 = its one-line
  lead (content-driven) — no variant class. JSON `stardust/.work/rollout/probes/program/variance.json`.
- **Render:** structural clone of the raval-plus migrate source with each page's slots
  (`probes/program/build-source.mjs` + `data.mjs`, verbatim from the captures); state
  extracted → directed; `migrate.mjs render` A' ×2, modules hspecs ficons edata dims short pdisc.
- **Encode:** raval-plus encoder parameterised (`probes/program/build-content.mjs`); blocks reused
  unchanged (hspecs, ficons, edata, dims specs, short specs, pdisc). New ds icons `icons/light.svg`,
  `icons/road.svg`, `icons/car-lateral.svg` (ds-assets.cupra.com cupra-diagonal, fill #fafafa like the
  rest). New media: `cupra-raval-{endurance,vz}-dimensions.png` → DA `media/raval/` (hero images were
  already uploaded). vz `Pot. máx.` keeps the source split value | unit (226 | CV¹ (166 kW)).
- **Chain:** delivery-lint 0/0/0; media-reconcile 2 hosted each; davids-model 0 🔴 (6 🟡 as raval-plus);
  block-roundtrip --ew 0 🔴 (editable 50/50, 51/51); qa-gate = archetype's 2 chrome images on the
  harness. content-diff vs the migrated render: 2 🔴 each, both inherited (Volver back-link label reads
  eyebrow; header logo chrome) — logged as contentDeviations.
- **Deploy:** `stardust/rollout/units/program.paths`, ledger `stardust/deploy/ledger-program.json`,
  2/2 live; `.plain.html` preview + live: 200, one h1, 0 about:error, 2 img, 6 blocks.
- **Open:** the three new icons 404 on preview until the code push; gate rows after the push.
  `content/es-es/coches/raval.html` now has 4 localizable links to these siblings (localize-links).

## C-deliver cluster-landing — sibling en (2026-12-11)

- **Page:** `content/en/index.html` → DA `/en/index` (served `/en/`), PUT → preview → live via
  `deploy-batch.mjs` (`stardust/rollout/units/landing.paths`, ledger
  `stardust/deploy/ledger-landing.json`). `.plain.html` page + live: 200, one `<h1>`, 28 `<img>`, 0
  `about:error`, no `/img/`.
- **Clone (A′):** `probes/landing/en-model.mjs` (capture → typed slots, renditions fetched; 7
  universe smartcrop renditions 404 → plain-width repair) → `en-proto.mjs` (es-es-proposed markup,
  en slots) → `migrate.mjs render en --archetype en=es-es` → `en-content.mjs` (the es-es encoder,
  sections en has). Media: 28 images + `cupra-raval.mp4` → DA `media/en/`.
- **Blocks reused (4):** hero (no price rows), discover (3 cards), mosaic (image cards only, variant
  `compact`), universe (6 cards). No offers/stock; the source disclaimer is empty → dropped
  (deviation).
- **Block changes (backward-compatible):** discover.js positions by loop label (s0/s1/s2 right,
  s4/s3 left = loop clones when n < 5; n = 5 unchanged); mosaic.css `.mcard-1` takes the calculator
  width, `.mosaic.compact` pads 40px below 1024px (source en: 40px; es-es with calculator: 172px).
- **Gate notes:** universe marquee phase = es-es cause → en content override (both widths). 360
  source is session-variable: geo country top-bar → 388–481px overflow (foundation request),
  unstable frozen reference (footer spacing) → `--live-origin`; hero lede clipped on the source too
  → clip-allow 1.
