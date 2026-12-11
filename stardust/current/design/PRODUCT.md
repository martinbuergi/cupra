<!-- stardust:provenance
  writtenBy:        stardust:extract
  writtenAt:        2026-12-11T09:22:00Z
  readArtifacts:
    - stardust/current/_brand-extraction.json
    - stardust/current/pages/*.json (7 pages)
  synthesizedInputs: []
  stardustVersion:  0.10.0
-->

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

_provenance: inferred — from the captured navigation, CTAs and offer copy._
Prospective car buyers in Spain (es-ES) and internationally (/en/) comparing electric and hybrid CUPRA models; existing owners looking for service, app and ownership content; fleet buyers ("Cupra for business").

## Product Purpose

The brand and sales site of CUPRA (SEAT S.A.U.): present the model range (Raval, Born, Terramar, Formentor, León, Tavascan), push current finance offers and stock, and convert visitors into leads — configurator, dealer locator, test-drive / offer requests and service appointments.

## Positioning

_provenance: inferred — from hero and meta copy._
"Una nueva generación de coches híbridos y eléctricos": electrification combined with sportiness, "creada para desafiar lo convencional" — a rebellious, design-led performance brand rather than a mainstream volume maker.

## Capabilities and Constraints

- Model pages with video heroes, scrollytelling, colour/wheel configurator previews and trim tables; per-trim specification pages.
- Finance offers with monthly prices and mandatory legal footnotes; stock search; multi-step offer-request lead form.
- Built on AEM (cmp-* components, ds-assets design system, OneTrust consent, GSAP motion); content is locale-scoped (/es-es/, /en/).

## Brand Commitments

- Register: **brand** (marketing / showroom site).
- Personality: bold, nocturnal, rebellious, cinematic; uppercase Light headlines, copper accent, glow-lit dark ground.
- Anti-references observed: no light/white pages, no saturated UI colour, no stock-corporate tone.

## Evidence on Hand

- Page records + rendered DOM + screenshots: `stardust/current/pages/`, `stardust/current/assets/screenshots/`
- Brand surface: `stardust/current/_brand-extraction.json`; census: `stardust/current/_computed-styles.json`
- Logo / favicon / fonts: `stardust/current/assets/logo.svg`, `favicon.ico`, `fonts/CupraScreen-*.woff2`
- Module candidates: `stardust/migration.json`; content caps: `stardust/replica/sizing.json`

## Product Principles

_provenance: inferred._
1. The car is the hero — imagery and video lead, copy is short.
2. Every page ends in an action (configure, find a dealer, request an offer).
3. Prices are always accompanied by their legal footnote.

## Accessibility & Inclusion

Observed: white-on-dark text with high contrast for headings/body; muted `#aeaeb7` legal text on `#15181e` is lower contrast; lead-form fields render faint; heavy motion (reveals, pinned sections) on model pages. An "Accesibilidad" link is present in the navigation.
