---
id: hero
version: 0.1.0
lifecycle: interim
---

# Hero

## 1. Requirements

## 2. Rules and reasons

CUPRA car-range hero: one full-viewport item per model (video or image ground,
eyebrow, model name, lede, monthly price + footnote, CTAs) and a thumb rail that switches
the active item (opacity 3 s ease, underline keyframe on the active thumb link).
Decode tier: template-slotted (prototype `section.hero`), authored nodes MOVED by role.

Authoring rows — one row per model, cells classified by content, never by index:
  ground cell (before the cell holding the headings): a picture, or a link to an .mp4
  copy cell (the cell with the headings): h2 eyebrow, h2 model name, lede <p>,
    price title <p>, price <p> with a <sup> footnote index, conditions <p>,
    CTAs (<em> secondary, <strong> primary)
  thumb cell (after the copy cell): picture, the model name <p> (inactive thumb) and the
    link to the model page (active thumb)
The first row is active at rest.

@ew-exempt <a> video source link (ground cell) — read as the <video> src, never displayed
