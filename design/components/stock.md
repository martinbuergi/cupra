---
id: stock
version: 0.1.0
lifecycle: interim
---

# Stock

## 1. Requirements

## 2. Rules and reasons

CUPRA car stock search card: head, cover car, filter selects (model / engine / car
type), stock count and the "Ver" CTA to the stock locator.
Decode tier: template-slotted (prototype `section.stock`), authored nodes MOVED by role.
The filters and the count are a settled snapshot of the source's stock API (dynamic-features
row 10, interim until the owner exposes the API to this host); the CTA opens the locator.

Authoring (rows or one flat cell, classified by content):
  h2 title, lede <p> (the first plain paragraph after the title)
  picture — the cover car
  filters: a label <p> directly followed by a <ul> of options (first option shown)
  CTA <p> with a link (<strong> = primary)
  any other plain <p> — the stock count line
