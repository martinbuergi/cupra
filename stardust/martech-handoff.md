# Martech hand-off

Everything below is scaffolded **off**. To ship it, set `enabled: true` on `consent.cmp` and on each route in `stardust/martech-contract.json`, then re-run `deploy/scripts/martech-scaffold.mjs` and `dynamics/scripts/dynamics-check.mjs` to confirm the enabled tags load. Enabled tags load on `www.cupra.com` only; preview with `?martech=on` (add `&consent=accept` to grant every category).

## Consent

- **CMP:** OneTrust · `data-domain-script` = **not found — copy it from the CMP admin into the contract**
- **Model `per-tag`:** the source loads the tag manager ungated and gates each tag inside it by consent group. Keep it: leave every route `category` null.
- **Categories:** no CMP configuration read — run `spec-martech.mjs` first, or decide categories with the owner.

## Routes

| id | vendor | src | CMP groups listing its host | enabled |
|---|---|---|---|---|
| adobe-launch | Adobe Launch | `https://assets.adobedtm.com/ee3d1dc2ceba/e2c7d39ab65c/launch-2516b4adaf89.min.js` | — | false |
| google-tag-manager | Google Tag Manager | `https://www.googletagmanager.com/gtm.js?id=GTM-58VDR2MB` | — | false |

Also seen, not routed (loaded by the tag manager or inline on the source — confirm each still fires): analytics: Google Analytics / Ads · analytics: session replay · marketing: ad / retargeting pixel.

## Rewrite before go-live

These read the old URLs or DOM and will not match the migrated pages:
- rule `RL019d5d235a73478e982246527cf49c7b` MC - DC - SEAT - ES - SolicitaloOnline - Click - PIXEL - GTAG — paths `/compra-tu-seat/my-renting.html` — selectors `#heroproduct_copy_primaryctalabel`
- rule `RL04dad5469a6a4b81a56b0330f63ff129` MC - DC - CASA SEAT - ES -  newForm - /es/showroom - Pixels - GTAG — selectors `body > div.container-body > div:nth-child(2) > div:nth-child(6) > div > div > div > div.container-fluid > div > div > form > div.dynamic-form-fields.newBookTestDrive > div > div > div > div > div > div > div:nth-child(2) > div > div > div.options > button`
- rule `RL0eb2132d84624ef392c87e049ba51720` MC - PLR - SEAT - ES - /contacto/pruebas-de-coches - PIXELS — paths `/contacto/pruebas-de-coches(\\.html)?$`
- rule `RL116ac2353d30470587d2604de9291168` AC - EBR - ALL - ALL - Download PDF Links - GA4 Event — selectors `a`
- rule `RL1201a100317a4dfc8ce08dfc73503fff` MC - PLR - SEAT - ES - SEAT IBIZA - Thank u Page - PIXELS — paths `/ofertas/coches-nuevos/nuevo-ibiza-5-puertas.html` — selectors `button.btn.btn-standard.btn-continue.btn-outline-orange.submit`
- rule `RL2162548eae75423897e82ef37843ceeb` MC - PLR - SEAT - ES - /coches/leon-5-puertas/modelo - PIXELS — paths `/coches/leon-5-puertas/modelo(\\.html)?$`
- rule `RL28382f7d964b498b95f25db6d9d70a8e` MC - PLR - SEAT - ES - /red-de-concesionarios-seat - PIXELS — paths `/red-de-concesionarios-seat(\\.html)?$`
- rule `RL3b98c34b3e1745b086dadeeb9f0a0f95` MC - EBR - CUPRA - ES - City Garage - Click Reservar - Pixels - GTAG — selectors `#btn-validate`
- rule `RL438076b757c64275b49bf079c8b9b67f` MC - EBR - CUPRA - ES - Brochure PDF click - pixels - GTAG — selectors `a`
- rule `RL48fd0962eee04da2b17423243d9066b7` MC - PLR - SEAT - ES -  SEAT ARONA - Thank u Page - PIXELS — paths `/ofertas/coches-nuevos/arona.html` — selectors `button.btn.btn-standard.btn-continue.btn-outline-orange.submit`
- rule `RL5379f68539bf43c1a8f2760b27a6f612` MC - DC - SEAT - ES - SetForm - KMI - Movilidad Urbana - Pixels - GTAG — paths `/formulario/kmi-movilidad-urbana.html`
- rule `RL57b6532c8a394c25962a6f8ccb935063` MC - EBR - REDCUPRA - ES  - Pide oferta 1 de 2 -  Pixels - GTAG  — selectors `a.four-features-cta.cta-primary.cta-squared.cta-dark`
- rule `RL694e23dcce8d45b1b03991eccecc0bba` MC - DC - SEAT - ES - newForm lastStep commercialOffer - /ofertas/coches-nuevos/tarraco - Pixels (will be deprecated) — paths `^/ofertas/coches-nuevos/tarraco(\\.html)?`
- rule `RL78be0333b13b4f33b03c86cc5e10bc70` MC - EBR - SEAT - ES - Download PDF Links - Pixels - GTAG — selectors `a`
- rule `RL80a636c316fa44058db110ef2b381656` MC - EBR - CUPRA - ES - Download carta City Garage Madrid - PIXEL — selectors `a`
- rule `RL81ac8d89f5584581be4f69859cc19cb4` AC - DC - ALL - ES - New Form - Last Step - Keep Me Informed - GA4 Event — paths `/formulario/kmi-movilidad-urbana.html`
- rule `RL96a6672a8e2e45ccb018ba55f4859d94` AC - EBR - SEAT - ALL - Download ZIP Links — selectors `a`
- rule `RLb3537c85ca4b41c5bf89f798c48339b5` MC - PLR - SEAT - ES - /coches/leon-sportstourer/modelo - PIXELS — paths `/coches/leon-sportstourer/modelo(\\.html)?$`
- rule `RLba41778966dd4962865d4fe71e41ad41` MC - EBR - CASA SEAT - ES - /es/showroom/cupra - click Enviar - Pixels - GTAG — selectors `body > div.container-body > div:nth-child(2) > div:nth-child(6) > div > div > div > div.container-fluid > div > div > form > div.dynamic-form-fields.newBookTestDrive > div > div > div > div > div > div > div:nth-child(2) > div > div > div.options > button`
- rule `RLc4a003a2f3474629831660d2e29b3249` MC - EBR - REDCUPRA - ES - Pide oferta 2 de 2 - Pixels - GTAG — selectors `button.btn.btn-standard.btn-continue.btn-line`
- rule `RLcd732c60e9094e8f84ab508dfb465caa` MC - DC - SEAT - ES - newForm lastStep not /formulario/kmi-movilidad-urbana.html - Pixels — paths `/formulario/kmi-movilidad-urbana.html`
- rule `RLd0c1a212b1674869ba84ca899ed853bc` MC - DC - SEAT - ES - newForm lastStep commercialOffer - /ofertas/coches-nuevos/leon - Pixels (Will be deprecated) — paths `/ofertas/coches-nuevos/leon(\\.html)?$`
- rule `RLd6d3ad77cfa947cc8599cdcf734d3fb5` AC - DC - ALL - ALL - downloadLink — selectors `a`
- rule `RLea04ad23fa3f49d898eb2083ed9714c0` MC - PLR - SEAT - ES - /ofertas/coches-nuevos/arona - PIXELS — paths `/ofertas/coches-nuevos/arona(\\.html)?$`
- rule `RLea1ef122b03f4ea192f2fc837ad7c37d` MC - DC - SEAT - ES - newForm lastStep commercialOffer - /ofertas/coches-nuevos/ateca- Pixels (Will be deprecated) — paths `/ofertas/coches-nuevos/ateca(\\.html)?$`
- rule `RLea8c48db6a194c15b467bdc8785954e0` MC - DC - SEAT - ES - newForm lastStep commercialOffer - /ofertas/coches-nuevos/arona - Pixels (Will be deprecated) — paths `/ofertas/coches-nuevos/arona(\\.html)?$`
- rule `RLf1a1611a42894de6ba50446f6a581bba` MC - PLR - CUPRA - ES - /coches/gama-cupra/leon/oferta-ehybrid - PIXEL — paths `/coches/gama-cupra/leon/oferta-ehybrid(\\.html)?$`
- rule `RLfbae5915f24d4cc197dcc38245b4d6b5` AC - EBR - ALL - ALL - externalLink — selectors `a[href]`

## Data layer

The source pages expose `dataLayer`, `gTagDataLayer`; keep the same global names.
Rules in Google Tag Manager were not parsed. Read each library listed in `martech/tags.json` and record its rules and data elements in the contract's `tagNotes`, keyed by tag manager, each citing where it was read (`from`); until then their triggers and events come from the tagging plan.
Ask the owner for the tagging plan (solution design reference): each event, its payload and the interaction that pushes it. With it, add each push in the block that owns the interaction.

## Personalization (Target)

Target runs on at.js (Launch extension `adobe-target-v2`). Launch loads late on the migrated site, so above-the-fold activities apply late or flicker. `aem-martech` renders Target only through the Web SDK: moving the activities to the Web SDK is an owner project.
`target` stays off until then.
