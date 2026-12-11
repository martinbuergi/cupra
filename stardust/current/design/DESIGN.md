---
name: "CUPRA"
colors:
  background: "#15181e"
  text: "#fafafa"
  text-muted: "#aeaeb7"
  text-secondary: "#d3d6d9"
  primary: "#fafafa"
  on-primary: "#09090b"
  surface: "#fafafa0d"
  surface-active: "#fafafa26"
  border: "#fafafa1a"
  accent: "#b2764d"
  scrim: "#09090bb3"
typography:
  h1:
    fontFamily: "cupra-screen, sans-serif"
    fontSize: "72px"
    fontWeight: 300
    lineHeight: "88px"
    letterSpacing: "1px"
  h2:
    fontFamily: "cupra-screen, sans-serif"
    fontSize: "48px"
    fontWeight: 300
    lineHeight: "56px"
    letterSpacing: "0.5px"
  h3:
    fontFamily: "cupra-screen, sans-serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: "32px"
    letterSpacing: "0.5px"
  body:
    fontFamily: "cupra-screen, sans-serif"
    fontSize: "16px"
    fontWeight: 350
    lineHeight: "24px"
    letterSpacing: "0.5px"
rounded:
  primary: "12px"
  secondary: "6px"
  pill: "100000px"
spacing:
  "4": "4px"
  "8": "8px"
  "12": "12px"
  "16": "16px"
  "20": "20px"
  "24": "24px"
  "32": "32px"
  "40": "40px"
  "48": "48px"
  "56": "56px"
  "96": "96px"
  section: "48px"
  gap: "24px"
components:
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.secondary}"
  button-secondary:
    textColor: "{colors.text}"
    rounded: "{rounded.secondary}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.primary}"
  input:
    backgroundColor: "#c3c3cb0d"
    textColor: "{colors.text}"
---

<!-- stardust:provenance
  writtenBy:        stardust:extract
  writtenAt:        2026-12-11T09:20:00Z
  readArtifacts:
    - stardust/current/_brand-extraction.json
    - stardust/current/_computed-styles.json
    - stardust/current/pages/*.json (7 pages)
    - https://ds-assets.cupra.com/2.0.0-canary.250/styles/cupra-diagonal/theme.css
  synthesizedInputs: []
  stardustVersion:  0.10.0
-->

# CUPRA

Descriptive snapshot of www.cupra.com (es-ES + international /en/) as captured on 2026-12-11. It describes what the site is; it is not a target.

## Overview

CUPRA's "diagonal" design system: a dark, nocturnal automotive showroom. Every page sits on a near-black slate ground (`#15181e`) washed with soft purple, teal and copper radial glows (`ds-bg` SVG art), with white type and full-bleed car photography or looping video on top. The feel is cinematic and rebellious rather than corporate: big uppercase Light headlines, generous darkness, translucent glass cards, and motion everywhere (GSAP fade-up reveals, pinned scrollytelling, horizontal sliders). Voice is short, imperative and second person ("Sé testigo del poder rebelde del CUPRA Raval"), mixed with price-led offer copy carrying footnote markers (¹ ² *) resolved in dense legal disclaimers.

## Colors

- **Background `#15181e`** (moonslate-130) — the page ground on every page; sections are transparent over it, glow art supplies depth.
- **Text `#fafafa`** — headings and body; **text-muted `#aeaeb7`** for disclaimers, footer links and meta; **text-secondary `#d3d6d9`** for form and supporting copy.
- **Primary `#fafafa` with on-primary `#09090b`** — the main ds-button is a white fill with near-black label (e.g. "Configurador"); secondary buttons are white-outlined, transparent.
- **Surface `#fafafa0d` / surface-active `#fafafa26` / border `#fafafa1a`** — translucent white layers (white 5/15/10 %) for cards, chips and dividers; never an opaque grey.
- **Accent `#b2764d`** (copper-80) — the brand marker colour; it appears mainly inside the glow art and markers, rarely as a flat fill.
- **Scrim `#09090bb3`** — overlays behind media and the chatbot launcher.

## Typography

One proprietary family, **cupra-screen** (Light 300, Book 350, Regular 400, Medium 500; woff2 files in `stardust/current/assets/fonts/`). Display headlines are Light 300 UPPERCASE with positive tracking: hero model name 72/88 px, 1 px tracking; section titles 48/56 px, 0.5 px; card titles 24/32 px Regular. Body is Book 350 at 16/24 px with 0.5 px tracking; meta and footer 14/20 px; legal notes 12 px. The scale follows design-system steps (72·48·40·32·24·18·16·14), not a modular ratio. Spec pages put a 16 px SEO `h1` in the header and carry the visual title as a pretitle; many `h2`s are 14 px eyebrows — level does not map to size.

## Layout

Fluid full-bleed sections; content modules cap at 1920 px (cap-probe, `stardust/replica/sizing.json`) with a fluid shell. Spacing comes from the 4-px-based `--ds-spacing-*` scale (4–96 px); sections breathe with 48–96 px vertical padding and 24 px grid gaps. The header is a 96 px transparent bar (logo left, "Encuéntranos" + "Configurador" buttons and a burger right) over the hero; the footer is a 5-column link grid with country/language selector. Horizontal card sliders (Swiper) carry most collections; the model page is a long (26 000 px) scrollytelling sequence with pinned sections and in-page anchor navigation.

## Elevation & Depth

Depth comes from light, not shadows: the glow backgrounds, translucent white layers and photography. The one recurring shadow is `rgba(9,9,11,0.6) 0 8px 32px` under floating cards; glass cards use a faint top-to-bottom white gradient (`linear-gradient(179deg, rgba(250,250,250,.15), rgba(195,195,203,.05) 85%, …)`).

## Shapes

Cards and media tiles use a 12 px radius; buttons and inputs 6 px (`--ds-border-radius-interaction-default`); chips and badges are full pills. Car photography is cut out or full-bleed; no decorative borders beyond 1 px white-10 hairlines.

## Components

- **Site header** (all 7 pages) — logo, model mega-menu ("Modelos", "Ofertas y Stock", "Propietarios", "Universo CUPRA"…), two CTAs. The /en/ page adds a country-selector top bar.
- **Car-range hero** (home pages) — video hero with model carousel (RAVAL, TERRAMAR, BORN…) and monthly-price line.
- **Card sliders** — slide-cards-center-click (Descubre CUPRA), image-title-cards (Explora el universo), mosaic-cards (range/electrification).
- **Spec template** — header-specs, feature-icons (ASPECTOS DESTACADOS), engine-data, engine-dimensions.
- **Shortcuts band** "¿Y AHORA QUÉ?" (concesionarios, ofertas, configúralo, asistencia), **newsletter prefooter** ("¿Quieres estar informado…?" + Suscríbete), **disclaimer** footnote lists and the **site footer** recur site-wide.
- **Lead form** — multi-step offer request with step tabs and "Siguiente".
Module candidates and their slots: `stardust/migration.json` → `components/candidate-*.json`.

## Do's and Don'ts

- Do keep the dark glow ground and white type on every surface; light-mode sections do not exist.
- Do set headlines in cupra-screen Light, uppercase, tracked; keep body at Book 350.
- Do use translucent white layers and 1 px white-10 hairlines instead of grey fills or heavy borders.
- Do keep motion (video heroes, reveals, sliders) — it is part of the signature.
- Don't introduce saturated UI colours; copper is an accent inside art, not a button colour.
- Don't round buttons beyond 6 px or square off cards (12 px).
- Don't drop the footnote/disclaimer system — offer copy depends on it legally.
