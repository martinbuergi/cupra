- archetype-es-es | footer .ft-group-list padding-bottom 16px below 1024px (expanded accordion; replica restoreAtDelivery, footer is frozen so no block override) | replica progress.json types.es-es.breakpoints.360.captureState footer entry: live 0→16px .3s transition, steady state 16px; blocks/footer/footer.css has 0 | landing
- cluster-landing (en) | /en/ chrome has no geo country-selector top-bar (.cmp-topbar-country-selector: text + select + Continue + close); on the source at 360 it pushes the page to 388-481px scrollWidth (en-US) and shifts centred main content ~60px | sec-probe.mjs 360 --locale en-US: source scrollWidth 481, eds 360; gate all-360 en origin.png; footer h source 3472 vs eds 3392 | landing

## C-final — applied once (2026-12-11)

- APPLIED archetype-es-es footer request: `.footer .ft-group-list { padding-bottom: 16px }` below 1024px, 0 at ≥ 1024px.
- DECLINED cluster-landing (en) geo country-selector top-bar: injected client-side by visitor geo (en-US session only),
  and on the source it causes horizontal overflow (scrollWidth 388–481 at 360). Recreating it would ship a layout
  defect the gate forbids (no horizontal overflow); the en 360 residual is recorded as accept-residual
  (gates/en-360/rounds.json, gates/all-360/overrides.json).
