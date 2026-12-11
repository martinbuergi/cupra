<!-- stardust provenance: skill=stardust:dynamics · phase=plan draft · 2026-12-11T13:30:25.590Z · input stardust/current/_dynamics.json (4 pages, 58 findings) · target probe https://main--8535ca2b--aemcoder.aem.live · reconciled against stardust/migrated -->
# Dynamic features — draft inventory (curate into `stardust/dynamic-features.md`)

One row per detected finding. Merge duplicates, drop noise, keep every axis honest. Columns: disposition = what we do · target = the delivery form (widget where no authored rows remain) · reproducibility = what it needs · status = where it stands (reference/triage.md).

| # | id | class | feature | pages | disposition | target | reproducibility | status | pattern | decision needed | notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | a-unknown-third-party-host-cdn-equalweb-com | A | unknown third-party host cdn.equalweb.com | 4/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 2 | a-unknown-third-party-host-www-google-com | A | unknown third-party host www.google.com | 4/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 3 | a-experimentation-adobe-target | A | experimentation: Adobe Target | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which experiments move to the new host |  |
| 4 | a-unknown-third-party-host-c-amazon-adsystem-com | A | unknown third-party host c.amazon-adsystem.com | 4/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 5 | a-unknown-third-party-host-alb-reddit-com | A | unknown third-party host alb.reddit.com | 4/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 6 | a-unknown-third-party-host-pixels-spotify-com | A | unknown third-party host pixels.spotify.com | 4/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 7 | a-cms-app-settings-object-datalayer | A | CMS / app settings object dataLayer | 4/4 | static-snapshot | content | self | pending | read-settings | — (keys name endpoints, ids, vendors) |  |
| 8 | a-unknown-third-party-host-cm-teads-tv | A | unknown third-party host cm.teads.tv | 3/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 9 | a-unknown-third-party-host-aax-eu-amazon-adsystem-com | A | unknown third-party host aax-eu.amazon-adsystem.com | 2/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 10 | a-unknown-third-party-host-mpc2-prod-23-is5qnl632q-ue-a-run- | A | unknown third-party host mpc2-prod-23-is5qnl632q-ue.a.run.app | 2/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 11 | a-unknown-third-party-host-events-newsroom-bi | A | unknown third-party host events.newsroom.bi | 2/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 12 | a-unknown-third-party-host-vtpapi-seat-com | A | unknown third-party host vtpapi.seat.com | 1/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 13 | a-unknown-third-party-host-p-teads-tv | A | unknown third-party host p.teads.tv | 1/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 14 | a-unknown-third-party-host-t-teads-tv | A | unknown third-party host t.teads.tv | 1/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 15 | a-unknown-third-party-host-px-ads-linkedin-com | A | unknown third-party host px.ads.linkedin.com | 1/4 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 16 | cr-client-rendered-slot-js-height-wrapper | CR | client-rendered slot js-height-wrapper | 1/4 | static-snapshot | content | self | pending | settled-dom-snapshot | inspect the consumer |  |
| 17 | d-first-party-data-file-get-animations-cupra-diagonal-car-sk | D | first-party data file GET /animations/cupra-diagonal/car-skeleton.json | 1/4 (reach 1/7) | data-fed | content | self | pending | sheet-sync | none (sync from the source origin) | **dead on target (404)** |
| 18 | f-form-cmp-df-form-no-action-js-wired-11-fields | F | form "cmp-df-form" → no action (JS-wired) (11 fields) | 1/4 | client-only | widget | self | pending | client-compute | none |  |
| 19 | f-form-cmp-df-form-no-action-js-wired-15-fields | F | form "cmp-df-form" → no action (JS-wired) (15 fields) | 1/4 | client-only | widget | self | pending | client-compute | none |  |
| 20 | i18n-locale-variants-x-default-es-es-de-de-it-it-fr-fr-en-gb | I18N | locale variants x-default,es-ES,de-DE,it-IT,fr-FR,en-GB,en-AU,en-EG,et-EE,fr-MA,fr-RE,fr-TN,ca-AD,en-CY,da-DK,fi-FI,el-GR,en-IE,lv-LV,lt-LT,fr-LU,en-MT,es-MX,nl-NL,en-NZ,no-NO,en-PS,pl-PL,sv-SE,de-CH,fr-CH,it-CH | 1/4 | rebuild-native | runtime | needs-business-decision | pending | locale-tree | scope of the locale trees |  |
| 21 | i18n-locale-variants-x-default-en-ie-es-es-fr-fr-de-de-pl-pl | I18N | locale variants x-default,en-IE,es-ES,fr-FR,de-DE,pl-PL,en-GB,it-IT,nl-NL,de-CH,it-CH,fr-CH | 1/4 | rebuild-native | runtime | needs-business-decision | pending | locale-tree | scope of the locale trees |  |
| 22 | i18n-locale-variants-x-default-en-ie-es-es-fr-fr-de-de-pl-pl | I18N | locale variants x-default,en-IE,es-ES,fr-FR,de-DE,pl-PL,en-GB | 1/4 | rebuild-native | runtime | needs-business-decision | pending | locale-tree | scope of the locale trees |  |
| 23 | i18n-locale-variants-en-us-en-us-en-us-en-us | I18N | locale variants en-us,en-US,en-US,en-us | 1/4 | rebuild-native | runtime | needs-business-decision | pending | locale-tree | scope of the locale trees |  |
| 24 | m-modal-trigger-aria-haspopup-chrome-only-button-content | M | modal trigger aria-haspopup (chrome only) → button:content | 4/4 (reach 7/7) | rebuild-native | runtime | self | delivered-by-capture | chrome-interaction | none (the header contract is the spec) | output already carries "Accesibilidad" |
| 25 | t-tag-manager-adobe-launch | T | tag manager: Adobe Launch | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 26 | t-consent-onetrust | T | consent: OneTrust | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | CMP domain script reuse on the new host |  |
| 27 | t-tag-manager-google-tag-manager | T | tag manager: Google Tag Manager | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 28 | t-marketing-ad-retargeting-pixel | T | marketing: ad / retargeting pixel | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 29 | t-analytics-google-analytics-ads | T | analytics: Google Analytics / Ads | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 30 | t-analytics-adobe-analytics-experience-cloud-id | T | analytics: Adobe Analytics / Experience Cloud ID | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 31 | t-analytics-session-replay | T | analytics: session replay | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 32 | t-analytics-adobe-analytics-experience-cloud-id-first-party- | T | analytics: Adobe Analytics / Experience Cloud ID (first-party subdomain — needs a CNAME on the new host) | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 33 | t-unknown-third-party-host-sdk-mrf-io | T | unknown third-party host sdk.mrf.io | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 34 | t-unknown-third-party-host-js-tag-zemanta-com | T | unknown third-party host js-tag.zemanta.com | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 35 | t-unknown-third-party-host-www-redditstatic-com | T | unknown third-party host www.redditstatic.com | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 36 | t-unknown-third-party-host-pixel-byspotify-com | T | unknown third-party host pixel.byspotify.com | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 37 | t-unknown-third-party-host-www-facebook-com | T | unknown third-party host www.facebook.com | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 38 | t-unknown-third-party-host-www-linkedin-com | T | unknown third-party host www.linkedin.com | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 39 | t-unknown-third-party-host-analytics-ipv6-tiktokw-us | T | unknown third-party host analytics-ipv6.tiktokw.us | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 40 | t-unknown-third-party-host-px4-ads-linkedin-com | T | unknown third-party host px4.ads.linkedin.com | 4/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 41 | t-unknown-third-party-host-p-teads-tv | T | unknown third-party host p.teads.tv | 3/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 42 | t-unknown-third-party-host-px-ads-linkedin-com | T | unknown third-party host px.ads.linkedin.com | 3/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 43 | t-unknown-third-party-host-t-teads-tv | T | unknown third-party host t.teads.tv | 3/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 44 | t-unknown-third-party-host-simage2-pubmatic-com | T | unknown third-party host simage2.pubmatic.com | 3/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 45 | t-unknown-third-party-host-events-newsroom-bi | T | unknown third-party host events.newsroom.bi | 2/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 46 | t-unknown-third-party-host-mpc2-prod-23-is5qnl632q-ue-a-run- | T | unknown third-party host mpc2-prod-23-is5qnl632q-ue.a.run.app | 2/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 47 | t-unknown-third-party-host-aax-eu-amazon-adsystem-com | T | unknown third-party host aax-eu.amazon-adsystem.com | 2/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 48 | t-unknown-third-party-host-adservice-google-com | T | unknown third-party host adservice.google.com | 2/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 49 | t-unknown-third-party-host-app-sea-vx3-cupravirtualassist-es | T | unknown third-party host app-sea-vx3-cupravirtualassist-esp-test.azurewebsites.net | 1/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 50 | t-unknown-third-party-host-cm-teads-tv | T | unknown third-party host cm.teads.tv | 1/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 51 | t-unknown-third-party-host-dsum-sec-casalemedia-com | T | unknown third-party host dsum-sec.casalemedia.com | 1/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 52 | t-unknown-third-party-host-data-streamlit-io | T | unknown third-party host data.streamlit.io | 1/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 53 | t-unknown-third-party-host-webhooks-fivetran-com | T | unknown third-party host webhooks.fivetran.com | 1/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 54 | t-unknown-third-party-host-mambo-be-prod-pcc-seat-cloud-vwgr | T | unknown third-party host mambo-be.prod.pcc.seat.cloud.vwgroup.com | 1/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 55 | t-unknown-third-party-host-x-bidswitch-net | T | unknown third-party host x.bidswitch.net | 1/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 56 | t-unknown-third-party-host-www-gstatic-com | T | unknown third-party host www.gstatic.com | 1/4 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 57 | v-iframe-without-src-runtime-injected-embed | V | iframe without src (runtime-injected embed) | 4/4 | embed-passthrough | embed | needs-human-capture | pending | embed-passthrough | resolve the runtime src from a rendered capture |  |
| 58 | v-maps-embedded-map-service | V | maps: embedded map service | 1/4 | embed-passthrough | content | self | pending | media-as-url | none (player ids are public) |  |

## Triage

- **Ships autonomously (reproducibility `self`):** 6 row(s) — read-settings, settled-dom-snapshot, sheet-sync, client-compute, media-as-url.
- **One owner decision batch:** 51 row(s) — inspect the XHR, add a vendor row · which experiments move to the new host · scope of the locale trees · which tags run on the new host; property ids · CMP domain script reuse on the new host · resolve the runtime src from a rendered capture.
- **Already delivered by the capture pipeline:** 1 row(s) — no work.
- **Host-bound on the target:** 1 of 1 probed API paths — the off-origin data work.
- **Martech:** OneTrust · 0/2 route(s) enabled by the owner — `stardust/martech-handoff.md`.

## Phases

- **tags** — 33
- **detect** — 14
- **locale wave** — 4
- **client tools** — 2
- **capture** — 1
- **data** — 1
- **interactive** — 1
- **embeds** — 1
- **media** — 1
