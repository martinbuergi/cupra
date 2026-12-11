---
id: offers
version: 0.1.0
lifecycle: interim
---

# Offers

## 1. Requirements

## 2. Rules and reasons

CUPRA scroll-collapse cards: a section head, a looped card slider pinned for one
viewport while the active card's image collapses from full-bleed into the card
(GSAP ScrollTrigger on the source: pin start "center center", end "+=100%"; image tween
scale m→1, x/y→0 over .5 of a .6 timeline, power2.out; content shows at progress ≥ .3,
the pinned title clone once the pin is active, can-slide at ≥ .6). Vanilla, no scrub smoothing.
Decode tier: template-slotted head + reconstructive card group (one card per <h3>).

Authoring rows, classified by content:
  head row: h2 title + lede <p>
  card rows: image cell (desktop image, optional mobile image second) | h3 + <p> + CTA
  CTA row: a lone link (<em> = secondary) — the "all offers" button under the slider
