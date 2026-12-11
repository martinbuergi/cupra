---
id: scrolly
version: 0.1.0
lifecycle: interim
---

# Scrolly

## 1. Requirements

## 2. Rules and reasons

scrollytelling over a pinned stage: chapter titles (h2 rows) and highlight cards
(h3 rows) fade in and out with the scroll position (timeline sampled from the live page,
in viewport heights from the block top).
Content: one row per layer — a heading plus its paragraph; an optional row without a heading
holds the step-control labels (counter, current name, skip), kept hidden like the source.
Decode tier: template-slotted (each row moved into its layer).
