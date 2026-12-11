# Dynamics parity check — https://main--8535ca2b--aemcoder.aem.live — 2026-12-11T17:07:19.875Z

Replayed 7 checks over 12 features · pass 7 · fail 0. Flows, not presence.

| feature | class | status | check | result | detail | third-party requests |
|---|---|---|---|---|---|---|
| every delivered page loads without uncaught exceptions | R | done | no-page-errors | PASS | none on 7 page(s) |  |
| Lead form Solicita oferta CUPRA Raval (multi-step) | F | interim | dom-count | PASS | 8 × .dform .dform-field (min 8) |  |
| Background and inline videos | V | done | video-plays | PASS | iframe/video: false · video playing (Δt 0.81s) |  |
| Universe rail / horizontal scroll cards | M | done | dom-count | PASS | 6 × .universe .ucard (min 6) |  |
| Header menus and mobile drawer | M | done | dom-count | PASS | 69 × header nav a (min 10) |  |
| No tag request before consent (all contract parts disabled) | T | scaffolded-awaiting-owner | consent-gate | PASS | no request to 4 gated host pattern(s) before consent |  |
| martech: consent + tag routing | T | scaffolded-off | martech | PASS | no tag host requested (3 gated · 0 cross-site host(s) blocked) |  |

## Features without checks

- Dealer selection step (captured dealer snapshot, map hidden) (V) — interim · owner: dealer API or sheet feed for the live dealer list
- Home financial-calculator card (A) — interim · owner: finance quote API decision
- Home car stock search card (A) — interim · owner: stock locator API decision
- Home chat assistant iframe (T) — scaffolded-awaiting-owner · owner: production assistant endpoint (source uses a test host)
- EqualWeb accessibility overlay (T) — scaffolded-awaiting-owner · owner: EqualWeb licence for the new host
