# Learnings — cupra.com replica (7 pages)

- **Egress cache can hold pre-deploy 404s for block files.** Six block stylesheets requested before their code
  was pushed stayed 404 on aem.live for 2 h through the test network's cache (admin cache purge returned 200 but
  did not clear it). Symptom: undecorated blocks, Δh −7409 px on the published gate. Gate on the preview host,
  then re-gate the live host after the cache age passes.
- **Folder-index pointers in coverage.** Pages rendered as `…/index.html` in the migrated tree but delivered as
  documents made verify.mjs fetch a trailing-slash URL (404). Keep the coverage pointer aligned with the served path.
- **Source geo top-bar at 360.** cupra.com/en/ injects a country selector for en-US sessions that widens the source
  layout to ~400 px; the 360 gate on /en/ stays an accept-residual, not a recreation target.
- **Unstable sibling references at 360.** Raval trim pages vary ±70 px between captures; `--live-origin` stitches
  gave stable verdicts (2.58 % / 2.85 %).
- **Source root redirects.** www.cupra.com/ 301s to /en/; the redirects sheet mirrors it instead of a root page.
