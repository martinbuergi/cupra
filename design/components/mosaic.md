---
id: mosaic
version: 0.1.0
lifecycle: interim
---

# Mosaic

## 1. Requirements

## 2. Rules and reasons

CUPRA mosaic cards (layout-5): section head, topic chips (mobile), a savings
calculator card and four image cards with a title and an arrow link.
Decode tier: template-slotted head/chips/calculator + reconstructive image cards.
The calculator is a settled snapshot of the source's finance card (dynamic-features row 11,
interim until the owner names the quote source); its link opens the full calculator.

Authoring rows, classified by content:
  head row: h1/h2 title + lede <p>
  chips row: a <ul> of topics (first one selected)
  calculator row: label <p>, amount <p> (<strong> value + period), desktop picture and
    optional mobile picture, selects (a label <p> directly followed by a one-item <ul>),
    CTA <p> (<em> = secondary)
  image card rows: picture | h2 title + link <p> (drawn as the source ds-link-button)
