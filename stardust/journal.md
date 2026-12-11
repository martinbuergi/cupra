# Stardust replica run journal — cupra.com (7 planned pages)

Flow: replica — the design is kept. Hands-off; publish decision: publish (recorded in eds-conversion-log.md at handoff).

## replica: extract

- `extract --prep --dynamics --pages <7 urls>`: 7/7 live (playwright, HTTP 200), no bot wall, no headed fallback.
- Page types: landing 2 (es-es*, en) · unique 1 (es-es-coches-raval*) · program 3 (raval-plus*, endurance, vz) · form 1 (raval-cw offer*). (* = archetype)
- 11 module candidates in migration.json; one font family cupra-screen (300/350/400/500), self-hosted woff2 captured.
- Consent: OneTrust accept dismissed automatically (late banner → second pass). Project crawl.mjs copy adjusted (stepped scroll, second consent pass, reveal of fade-ins).
- Screenshots on es-es and the Raval page are suspect for pinned scroll sections (blank bands); text complete — measure those live.
- sizing.json: content cap 1920 px, fluid shell.

## dynamics: detect/classify/triage — dynamic surface gated before import (2026-12-11)

- **detect:** `dynamics-detect.mjs --from-state` on the 4 archetypes (home es-es, raval, raval-plus, solicita-oferta) with reach from extract --dynamics (7/7): 58 findings → `stardust/current/_dynamics.json`, `dynamic-features.generated.md`. No search form, no listings. No bot challenge.
- **classify:** unknown hosts classified from XHR bodies/clientlibs: ad/retargeting pixels (tag-manager injected), EqualWeb accessibility overlay, virtual-assistant iframe on a `-test` azurewebsites host, VW stock API (`vtpapi.seat.com`), reCAPTCHA + Google Maps on the lead form. `events.newsroom.bi` and `mpc2-…a.run.app` collectors stay "inspect". Added component-evidence rows the detector does not emit: carousels, scrollytelling, colour picker, videos, disclaimers/modal loader, finance card.
- **martech (owner decision: keep source analytics/tags/consent, everything disabled):** `spec-martech.mjs` → `stardust/martech/` (Launch: 181 rules, 601 data elements, at.js Target; OneTrust domain script not in server HTML; GTM container not in server HTML so not parsed). `dynamics-plan.mjs --martech` → `stardust/martech-contract.json` (OneTrust cmp + routes adobe-launch, google-tag-manager, all `enabled:false`; model per-tag) and `stardust/martech-handoff.md` (28 Launch rules to rewrite). `martech-scaffold.mjs` NOT run (martech.md step 4, after owner enablement); `--dry-run` is clean: would write scripts/martech.js and hook scripts.js, consented.js, consent-check.js — deploy must run it before first push.
- **triage:** curated 25 rows in `stardust/dynamic-features.md` + `stardust/dynamic-features-plan.md`; every row has a disposition. Corrections to the draft: lead form is rebuild-native/needs-backend (not client-only), Maps needs a credential, src-less iframes are tag artefacts. Lead form "Solicita oferta" = contact-PII lead form, not regulated-pii → UI rebuilt as widget, interim local capture with "no backend connected" copy + reCAPTCHA test key. No decided-out rows (hands-off). Decision batch recorded by name.

## replica: preserve-direction

- stardust/current/design/ promoted verbatim to design/ (root DESIGN.md/PRODUCT.md links; design-validate 0 errors).
- direction.md written (preserve mode, hands-off, 7-page roster, widths 1440,360; first-page-first not opened for a fixed pages-mode roster).
- Register: 1 entry, R-01 proprietary CUPRA Screen font licence (deferred, no visual delta).
- Dynamics detect/classify/triage: 25 rows, all dispositioned (dynamic-features.md + plan). Offer form = lead form, rebuild-native interim (local capture, no backend). Martech: contract + handoff written, every part enabled:false; martech-scaffold to run before the first deploy.

## replica: recreate — es-es

- Prototype `stardust/prototypes/es-es-proposed.html` + `es-es.css` + `es-es.js` on the new shared layer `canon.css` (CupraScreen 300/350/400/500 @font-face, resolved DS tokens, body diagonal background SVGs, buttons, header, navigation drawer, footer) and `canon.js` (drawer state machine). Assets rehosted under `prototypes/assets/` (fonts, bg SVGs, ds icons, renditions per breakpoint, hero video).
- Measured first: `source-spec` 1440/360 (heights match exactly, 9154 / 15932); remaining spec deltas are the live marquee rail state and shadow-DOM hosts.
- Gate (prototype stage, frozen origin reference, timers held): 1440 **1.28 %**, Δh 0, 0 🔴 / 0 🟡, clipped 0, chrome crops 0.00 %/0.00 %, cap-probe PASS @2560 (3 counted rounds, iter1–2 failed only on the unrecorded header contract); 360 **2.56 %**, Δh 0, 0 🔴 / 0 🟡, clipped 0, chrome crops 0.00 %/0.03 % (2 counted rounds).
- Header contract recorded (`stardust/chrome/header-contract.json`, source explore truncated at request budget) and compared 3 rounds; closed CAPPED with 2 `instrument` classes (third-party AI-assistant launcher read as a header state / inside the drawer crop).
- Live DOM parity for content-diff: 7 hero items (6 hidden like live), car thumbs with text + link, offers 6 loop slides, Descubre CUPRA 15 loop slides, titles/aria-labels, hidden native selects; ds-* web components mirrored with declarative shadow DOM.
- Motion observed live and on the build (`stardust/replica/motion/`): implemented video autoplay + pause, car-thumb item switch (opacity 3 s, underline keyframe), pinned scroll-collapse offers, rail marquee; stickyManager classes and hover probes dead/no visible effect. Pixel numbers returned to the gated values after motion.
- Residuals (progress.json `types.es-es`): 360 offers pin chunk at eased .976 vs live settled (7.4 % band), mobile calculator snapshot styling (7.3 % band), disclaimer justified copy antialiasing (~4 %); capture states: footer accordion padding 0 vs live steady 16 px at <1024, stock count + calculator snapshots.

## replica: recreate — es-es-coches-raval

- Prototype `stardust/prototypes/es-es-coches-raval-proposed.html` + `es-es-coches-raval.css` + `es-es-coches-raval.js` on the shared `canon.css` / `canon.js` (header, drawer, footer markup copied from es-es; canon files unchanged). Raval diagonal body background (`ds-bg--raval` SVGs) is page-scoped. Assets rehosted under `prototypes/assets/raval/` (renders, posters, card + hero videos, cc-lite and My CUPRA App backgrounds).
- Measured first: `source-spec` 1440/360 (26286 / 25783), module CSS lifted from the raval clientlibs (`.work/raval-css/`) with ds tokens resolved per viewport step; pinned/scroll-driven sections calibrated against the frozen stitched origin (scrollytelling titles + highlights sampled per 900px chunk; horizontal-scroll track travels 1:1 with the scroll and keeps moving after the pin releases; My CUPRA App pin ends 15px early; ds scroll-transition reveal reproduced as autoAlpha + 20px scrubbed 90%→90%).
- Pins are toggled `position:fixed` on scroll (GSAP-style) rather than CSS sticky so stitch-shot classifies them exactly as on live (backdrop kept, chunks 15/19/25).
- Gate (prototype stage, frozen origin, timers held, `--consent #onetrust-accept-btn-handler --locale es-ES --main .container-body`): 1440 **1.89 %**, Δh 0, offsets 8px (bound 8), 0 🔴 / 0 🟡, Clipped 0, chrome crops 0.00 %/0.00 %, cap-probe PASS @2560 (2 counted rounds + 1 free confirmation). 360 **1.77 %** aligned, 0 🔴 / 0 🟡, Clipped 0, but offsets 15px / Δh −9 → closed `accept-residual` after 2 counted rounds.
- 360 residual: in the frozen live origin each closed footer accordion group after the first renders 2px taller (10px total, footer crop 2.93 %), while a fresh live chrome probe shows the live DOM footer equal to the canon build (3544px, chrome-parity quiet) — capture state, not compensated (a page-level fix broke chrome parity). Remaining ±1px line-box steps in ABT copy and justified disclaimers. (The first `rounds.mjs decide` call stored a placeholder reason; corrected in rounds.json.)
- Content-diff parity: ds-* hosts mirrored with declarative shadow DOM (anchor-nav CTAs, ds-link-button "VER MÁS", ds-button "Descargar aplicación"/"SALTAR", ds-dialog highlight headers/close/body), link/img titles carried, swiper prev/next + slide aria-labels, video fallback copy.
- Motion observed live and on the build (`stardust/replica/motion/es-es-coches-raval-*.json`): hero video plays once (no loop), scroll-indicator bounce, picker swatch swap, specs carousel step, shortcut hover colour (parity 300 ms), anchor-nav state, card video on hover; header stickyManager classes and scrollytelling controls dead/no visible effect.

## replica: recreate — es-es-coches-raval-caracteristicas-raval-plus

- Prototype `stardust/prototypes/es-es-coches-raval-caracteristicas-raval-plus-proposed.html` + `.css` + `.js` (program template for the Raval trims; endurance/vz reuse the skeleton and both files, content only). Imports `canon.css`/`canon.js` and `es-es-coches-raval.css` unchanged (page tokens, `ds-bg--raval`, engine-dimensions, shortcuts-links); header/drawer/footer markup copied from the raval prototype. New modules: header-specs + model-stats, feature-icons (ds icons rehosted as inline SVG: wheel, seat-front, headlight, logo-light, parking, arrow-left-line), engine-data, content-fragment disclaimer. Page-scoped `.pg-specs` overrides where this page's dims/shortcuts instance differs from the model page (label body-l, box subtitle text-default, mobile data grid 20px, shortcut links text-default/300 + text-shadow below 1024, `.container-body` no bottom padding).
- Measured first: `source-spec` 1440/360 (4346 / 7808) + `measure.mjs` boxes on the scroll-revealed modules; CSS lifted from the header-specs / model-stats / feature-icons / engine-data clientlibs (`.work/plus-css/`). compare: 1440 exit 0; 360 only the footer (capture state below).
- Gate (prototype, frozen origin, timers held, `--consent #onetrust-accept-btn-handler --locale es-ES --main .container-body --marker CUPRA`): 1440 **0.34 %**, Δh 0, no offsets, 0 🔴 / 0 🟡, Clipped 0, chrome crops 0.00 %/0.00 %, cap-probe PASS @2560 (needs `--build-main .container-body`); 2 counted + 1 confirmation. 360 **1.11 %** aligned, 0 🔴 / 0 🟡, Clipped 0, offsets +3/−3 (disclaimer scrub progress) and −35 footer → `accept-residual` at the 3-round cap (iter3 toggle-reveal variant was worse and reverted; build = iter2 state).
- 360 footer residual: live footer accordion groups vary 6–16px per group between captures (chrome-parity probes 3599/3574, frozen 3579 vs canon 3544; 13 self-varying footer regions masked) — same capture-state residual as raval; canon untouched, so no chrome re-check of earlier archetypes needed.
- Note for raval (gated, not changed): live shortcuts links below 1024 are text-default/300 and the model page CSS keeps subtle/400 — overridden here only under `.pg-specs`.
- Motion (`stardust/replica/motion/es-es-coches-raval-caracteristicas-raval-plus-*.json`): shortcut hover colour and dims CTA hover in parity; scrubbed reveals implemented as on raval; back-button/feature-icons hover and stickyManager header classes dead. 1440 re-run after motion stayed 0.34 %.

## replica: recreate — es-es-coches-raval-cw-solicita-oferta-cupra-raval

- Prototype `stardust/prototypes/es-es-coches-raval-cw-solicita-oferta-cupra-raval-proposed.html` + `.css` + `.js` (form archetype, dynamic-forms request-an-offer). Imports `canon.css`/`canon.js` and `es-es-coches-raval.css` unchanged (page tokens, `ds-bg--raval`); header/drawer/footer markup copied from the raval-plus prototype (same full chrome on this page; chrome-parity quiet at both widths). Canon untouched — no re-check of earlier archetypes needed.
- Modules: cw-hero curtain-disabled image hero (renditions rehosted under `prototypes/assets/form/`, live GSAP static scale 1.0167@1440 / 1.0333@360 reproduced), dynamic form shell, ds-stepper (declarative shadow DOM), choices select, options groups (overflow fade + arrow at 360), step 2 dealer list (131-card snapshot, map slot hidden) and step 3 contact/legal copy kept collapsed in the DOM as live; confirmation + dealer/dialog templates `display:none` verbatim so content parity holds. CSS lifted from the form/select/options/dynamic-forms/cw-hero clientlibs (`.work/form-css/`) + measured boxes; shadow internals and the sticky stepper probed live.
- Gate (prototype, frozen origin, timers held, `--consent #onetrust-accept-btn-handler --locale es-ES --main .container-body --marker CUPRA`): 1440 **0.00 %**, Δh 0, no offsets, 0 🔴 / 0 🟡, Clipped 0, chrome-parity quiet, cap-probe PASS @2560 (`--build-main .container-body`); 2 counted + 1 confirmation (iter1 found the stepper stickyManager: fixed + placeholder shrinks the doc 24px, hero image scale, hidden-DOM content roles). 360 **0.42 %**, 0 🔴 / 0 🟡, Clipped 0, Δh +55 → `accept-residual` after 1 counted round: the 360 reference was UNSTABLE (live footer accordion heights 5288 vs 5253) and was frozen with `reference.mjs freeze --hold-timers --force` (footer rows masked); canon footer 3544 — same capture-state residual as raval/raval-plus.
- Form behaviour: never submits; observed interactions only — select hover colour .2s, dropdown open on click, Siguiente → required options-group error, sticky stepper; local step navigation kept as the plan's interim UI (contact submit refused, no request). Motion `stardust/replica/motion/es-es-coches-raval-cw-solicita-oferta-cupra-raval-{live,proto}-1440.json`: 5 parity; remaining MISSING lines are class-name differences or dead header stickyManager classes. 1440 re-run after motion stayed 0.00 %.

## replica: source-fidelity-gate — prototype tables

- All 4 archetypes approved (hands-off): es-es (landing), es-es-coches-raval (unique), raval-plus (program), raval-cw offer (form).
- `gate-all --stage prototype` 1440: **4/4 PASS** (1.28 %, 1.89 % aligned, 0.34 %, 0.00 %; Δh 0 throughout).
- 360: es-es 2.56 % PASS, form 0.42 % PASS (Δh 55 within height tolerance); raval 1.77 % aligned / 15 px offsets and raval-plus 1.11 % aligned / 41 px offsets FAIL on offsets alone — both closed `accept-residual` at the round cap (live footer accordion groups render taller per capture; canon footer equals live DOM per chrome-parity). Carried into rollout as known 360 residuals.

## migrate: plan — 4 archetypes rendered (approved branch), 3 siblings deferred (2026-12-11)

- Plan: 7 pages in scope (site-plan). Path A (approved, tier archetype): es-es, es-es-coches-raval, raval-plus, raval-cw offer form. Path A′ (sibling): en → es-es; raval-endurance, raval-vz → raval-plus. Preconditions: `dynamic-features.md` present; all 4 archetypes gated in `stardust/replica/progress.json` (360 residuals accepted with cause).
- Render: `migrate.mjs render` refused all 4 first pass (strict 2: no `<main>`). Prototypes left untouched; staged copies in `stardust/migrate/sources/<slug>-proposed.html` swap `<div class="container-body">` → `<main class="container-body">` (no CSS/JS selector targets the tag) and were passed with `--source`. Result: rendered 4, unchanged 0, refused 0, passthrough 0 → `stardust/migrated/` (145 assets bundled, 0 missing). Broken-link counts (126–180/page) are links to pages outside the 7-page scope.
- Sidecars: fidelityTier archetype; modules[] set from the prototype's composite sections (es-es 7, raval 14, raval-plus 6, form 2).
- State: 4 archetypes approved → migrated via `state.mjs advance --skill migrate`.
- `stardust/migrate/progress.json`: `plan` done; render units `landing` [en] and `program` [raval-endurance, raval-vz] pending — they run after their template's C-deliver `C-archetype` unit. Siblings are status `extracted` (not `directed`), so they need explicit slugs + `--archetype` (recorded in the unit).

## rollout: A-inventory — 7 pages inventoried (2026-12-11)

- `inventory.mjs`: 7 pages in scope; 4 archetypes pending delivery, 3 siblings content-pending (render after their archetype's C-deliver unit). DA target aemcoder/8535ca2b@main, live host main--8535ca2b--aemcoder.aem.live.

## rollout: B-block — 27 distinct blocks, representative-first plan (2026-12-11)

- `blocks.mjs`: 27 module blocks, 29 instances (dims, short reused by raval-plus). `plan.mjs`: 4 representatives convert, 3 siblings reuse their archetype's blocks once rendered.

## rollout: B2-dynamic — inventory re-verified (25 rows, 0 changed), martech runtime scaffolded off (2026-12-11)

- Detect (fresh, `--from-state stardust/state.json --reach stardust/current` → `stardust/.work/rollout/b2-detect/`): same 4 archetypes, 56 findings vs 58; differences are tag-fired pixels only (newsroom.bi, mpc2 run.app, cm.teads.tv absent; alb.reddit.com A→T), all inside row 22. No new feature; no disposition changed; B2 note added to `stardust/dynamic-features.md`.
- Plan: `dynamics-plan.mjs --target-origin https://main--8535ca2b--aemcoder.aem.live --migrated stardust/migrated --martech stardust/martech` → 58 rows · self 6 · owner batch 51 · delivered 1 (chrome "Accesibilidad") · host-bound 1/1 (car-skeleton.json 404, nothing deployed yet). Martech contract + handoff regenerated byte-identical apart from provenance (OneTrust, 0/2 routes, CMP off). Listings contract: none.
- Martech: spec-martech evidence already present (`stardust/martech/`, home + 3 archetypes) — not re-run. `deploy/martech-scaffold.mjs` wrote `scripts/martech.js` and its own hooks: `loadConsent()` first in `loadEager()` (scripts/scripts.js), `loadTags()` in `scripts/consented.js`, placeholder `hasConsent()` in `scripts/consent-check.js` delegated to martech.js. Re-run: unchanged. Every part disabled; `head.html` untouched (consent model per-tag, no Consent Mode default).
- Checks: scaffold/martech/dynamics-check unit tests 3/3 pass; `node --check` on the 4 edited scripts OK; `dynamics-check --contract` gate replay on a throwaway local harness (repo code + head.html, port 3917, stopped by PID) → PASS martech gate (0 of adobedtm/cookielaw/googletagmanager requested). eslint not installed (not run).
- Post-deploy: re-run `dynamics-check.mjs --origin https://main--8535ca2b--aemcoder.aem.live` (martech gate on `/` against published code + content); preview `?martech=on&consent=accept` only meaningful once the owner enables parts; `productionHosts` is `www.cupra.com` only — owner adds the go-live host; row 12 sync + host-bound re-probe after code sync.

## rollout: C-deliver foundation — foundation built, chrome live, gated and frozen (2026-12-11)

- Built: `styles/{styles,tokens,fonts}.css`, CUPRA Screen 300/350/400/500 in `fonts/`, body grounds in
  `styles/bg/`, mask icons in `icons/`, `head.html` + `404.html` token link, html `lang` from locale,
  header + footer blocks (template-slotted canon chrome, canon.js drawer state machine, footer accordions),
  contracts `design/components/{header,footer}.json`, `stardust/runtime-contract.json`.
- Tokens: the lifted `:root` → `design/tokens` (from-css --force) → generated `styles/tokens.css`; check exit 0.
- Chrome docs live (Robots noindex): /nav, /footer, /es-es/nav, /es-es/footer, /en/nav, /en/footer.
- Gate on the published preview shell: header 0.00 %/0.00 %, footer 0.00 %/0.03 % (1440/360); chrome-parity
  icon-signature residuals only; header contract 2 instrument-classed errors (owner sign-off pending).
- Lint clean; `foundation-freeze.mjs freeze` 25 files, `check` exit 0.

## rollout: C-deliver archetypes + clusters (2026-12-11, session 4)

- Archetype units done on preview: es-es 1.37%/2.86% (content override: source pop-up + scrolling rail),
  raval 2.06%/2.5%, raval-plus 0.35%/1.08%, offer form 0.03%/0.45%.
- Migrate render landing (en) and program (endurance, vz) done; all 3 siblings live.
- Open: cluster-landing en 360 gate; cluster-program 360 gates (live reference unstable) — see
  `resume` in stardust/rollout/progress.json. Then gate-all, final.

## rollout: C-deliver end — 7/7 delivered, published table passes (2026-12-11, session 5)

- cluster-landing: en 360 accept-residual (source stitch ~400px wide from geo country top-bar; override in gates/all-360).
- cluster-program: endurance/vz 360 PASS 2.58%/2.85% with --live-origin (frozen reference unstable ±70px).
- C-final: footer `.ft-group-list` padding request applied, geo top-bar request declined; foundation refrozen.
- aem.live egress cache held pre-deploy 404s for 6 block stylesheets until ~16:57Z; re-gated after expiry: 1440 7/7, 360 7/7.
- coverage es-es path corrected to /es-es/ (served path). Wide 2560 report: 6 pages over (advisory).

## D-site — sitemap served 7 = assembled 7, redirects live (2026-12-11)

- Source root 301s to /en/, so the redirects sheet carries / and /index.html → /en/, plus /es-es and /en → trailing slash.
- Sheet PUT to DA as /redirects.json, previewed and published; all chrome documents carry Robots noindex.

## D2-dynamic — parity replay 7/7 PASS on the published origin (2026-12-11)

- stardust/dynamics/parity.json: 11 features, 7 replayable checks incl. martech gate (all parts off) — all PASS.
- Interim / owner decisions: lead-intake endpoint, dealer feed, finance + stock APIs, chat assistant, EqualWeb, tag parts.

## E-full-site — 7/7 verified on the published origin (2026-12-11)

- verify.mjs first read three archetypes at a folder-index URL (trailing slash, 404): coverage pointed at the migrated
  tree's `…/index.html`, while EDS serves them as documents. Pointer kept as `source.migratedTreeHtml`; 7/7 verified.

## E2-link-audit — internal links localized, out-of-scope targets point at the source (2026-12-11)

- /es-es/coches/raval had 4 absolute cupra.com links to the delivered trim pages: localized, re-published.
- Every other target is outside the fixed 7-page plan: kept as absolute links to www.cupra.com (scope extension).

## F-optimize — health 100, 0 open findings (2026-12-11)

- 12 source-parity findings (no JSON-LD, long titles) mirror the source; informational, not changed in a replica.

## G-aem — nothing to fix (2026-12-11)

- autofix-aem dry run: 0 candidates; no re-deploy needed.

## H-report — 7/7 verified, 27/27 blocks, health 100 (2026-12-11)

- Pages 7 (verified 7, failed 0); templates 4; blocks 27 converted; quality 100/100, 0 open findings.
- To deliver: nothing in scope. Owner decisions: tag parts, lead endpoint, dealer feed, finance/stock APIs.
- stardust/learnings.md written.

## I-dashboard — dashboard written (2026-12-11)

- stardust/rollout/dashboard/: 7 pages identified, prototyped, deployed, optimised.

## replica: handoff — 7/7 pages live and gated on the published origin (2026-12-11)

- Published table aem.live 1440 7/7, 360 7/7 (overrides documented); verify 7/7; health 100; done-check complete.
- Martech carried over with every contract part disabled; turning parts on stays with the owner.
