---
id: cwhero
version: 0.1.0
lifecycle: interim
---

# Cwhero

## 1. Requirements

## 2. Rules and reasons

model hero with a full-bleed background video (cw-hero), price box and CTAs.
Content rows (recognised by content, any order):
  video links (.mp4; first = desktop >= 1024px, second = small screens),
  h1 + intro paragraph (em in the h1 = the pretitle line),
  price: label / value (sup = footnote index) / conditions — three paragraphs,
  CTAs (em link = secondary, strong link = primary), badge image, scroll hint text.
Behaviour: video autoplays muted once (no loop); the hero layer leaves with the scroll.
@ew-exempt video source links — read for the <video> sources, kept hidden in the DOM.
Decode tier: template-slotted.
