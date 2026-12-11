# Dynamic features plan — cupra.com (es-es replica)

Inventory: `stardust/dynamic-features.md` (25 rows). Static first, then wire: every page ships as a working static page
before any phase below replaces a degradation. Hands-off: interim tiers ship; decisions are named, never `decided-out`.

| phase | rows | deliverables | authoring contract | verification | owner decision | effort |
|---|---|---|---|---|---|---|
| P1 interactive (self) | 3, 4, 5, 6, 7 | header popups (header contract); disclaimer/footnote + modal loader runtime; carousel block; scrollytelling block (reduced-motion fallback); colour-picker block | carousel/scrollytelling/picker = block rows (image + text per slide/step/swatch); modal = `#modal` link marker | chrome-parity / gate at 1440+360; keyboard (Esc, focus trap) | none | M |
| P2 media + snapshots (self) | 8, 9, 12 | video URLs as content; trim cards from settled DOM; `car-skeleton.json` synced to code bus | video = link row; trim card = block rows | visual gate; asset 200 | none | S |
| P3 lead form (interim) | 1, 2 | `widgets/forms/request-an-offer` from `snapshot-forms.mjs` definition (`data/forms/request-an-offer.json`); dealer step from `data/dealers/es-es.json`; reCAPTCHA test key; local capture + "no backend connected" copy; endpoint slot in `scripts/site-config.js` (empty) | widget mount link `/widgets/forms/request-an-offer.html?definition=/data/forms/request-an-offer.json` | `form-flow`: empty submit refused with live wording, filled submit captured, success copy says captured locally | lead endpoint, reCAPTCHA key, Maps key | L |
| P4 origin-bound snapshots (interim) | 10, 11 | stock-search card + finance card as settled-DOM content, CTAs to source | block rows (verbatim copy + disclaimers) | content-presence vs capture | stock API, finance source | S |
| P5 martech (scaffolded, off) | 13–24 | `scripts/martech.js` + hooks via `martech-scaffold.mjs` (all parts disabled); assistant/EqualWeb embeds disabled in `scripts/site-config.js`; data-layer globals | none (contract-driven) | `dynamics-check` martech: `/` requests no route/CMP host | enable CMP + routes, Launch rule rewrite, tagging plan, CNAME, Target, EqualWeb, assistant URL | S (scaffold) |
| P6 locale | 25 | hreflang alternates + switcher; es-es tree (+ /en/) | metadata | link check | locale scope | S |

Owner decisions recorded by name: "keep source analytics/tags/consent, every contract part disabled" (given) ·
lead-intake endpoint · reCAPTCHA key · Maps key · stock API · finance source · assistant URL · EqualWeb licence ·
tag enablement + Launch rewrite + tagging plan · smetrics CNAME · Target move · locale scope.
