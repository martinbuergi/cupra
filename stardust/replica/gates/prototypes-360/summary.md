# Prototype gate — every crafted prototype, 360px

2026-12-11T13:25:16.690Z · **2 PASS / 2 FAIL / 0 error of 4**

Verdict: pixel criterion (aligned % ≤ 10 AND total offset ≤ the bound; alignment not used: unaligned % ≤ 10) AND |Δh| ≤ 5% of origin height AND clipped ≤ 0 (+ documented allowance)

Calibration — pixel-only verdict (criteria 1+2): **2 PASS**; full verdict (1–4): **2 PASS**. Failing by criterion: pixel 2 (2 on offsets alone), height 0, clip 0, content 0; content n/a (origin not probed) 0; **units not declared 4 of 4** (no repeated-unit family applies: the check did not run on them); pixel criterion met only thanks to alignment (unaligned % over the threshold): 0.
| page | template | tier | origin | browser | pixel % aligned (unaligned) [text] | offsets | Δh px | clipped | content | units | verdict | reasons |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/es-es-coches-raval-cw-solicita-oferta-cupra-raval-proposed.html` | - | - | stitch-live | chrome | 0.42 | - | 55 | 0 | n/a | not declared | PASS (masked 2949 rows: self-varying rows of the frozen reference (noise floor 1.94%)) | (reported) units: no family declared for this page — the repeated-unit check did not run |
| `/es-es-proposed.html` | - | - | stitch-live | chrome | 2.56 | - | 0 | 0 | n/a | not declared | PASS (masked 396 rows: self-varying rows of the frozen reference (noise floor 1.77%)) | (reported) units: no family declared for this page — the repeated-unit check did not run |
| `/es-es-coches-raval-caracteristicas-raval-plus-proposed.html` | - | - | stitch-live | chrome | 1.11 (1.36) | 3 step(s), 41px (bound 8) | 35 | 0 | n/a | not declared | FAIL (masked 2667 rows: self-varying rows of the frozen reference (noise floor 1.05%)) | offsets: 3 step(s), 41px total — +3px at y=3055, −3px at y=3597, −35px at y=7727 (bound 8px); (reported) units: no family declared for this page — the repeated-unit check did not run |
| `/es-es-coches-raval-proposed.html` | - | - | stitch-live | chrome | 1.77 (2.3) | 10 step(s), 15px (bound 8) | 9 | 0 | n/a | not declared | FAIL (masked 56 rows: self-varying rows of the frozen reference (noise floor 0%)) | offsets: 10 step(s), 15px total — −1px at y=14410, +1px at y=15407, +1px at y=20703, −1px at y=21085, +1px at y=21610, −2px at y=22824, … 4 more (bound 8px); (reported) units: no family declared for this page — the repeated-unit check did not run |
