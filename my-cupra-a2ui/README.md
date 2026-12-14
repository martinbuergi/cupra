# My CUPRA App — interactive mock

A clickable Next.js mock of the **My CUPRA** companion app with simulated vehicle data.
It is a prototype for demos and design work. It is not affiliated with CUPRA / SEAT S.A. and talks to no real vehicle.

```sh
cd my-cupra-app
npm install
npm run dev        # http://localhost:3000
```

On desktop it renders inside a phone frame. On a phone it fills the screen.
State (lock, charge, timers and so on) persists in `localStorage`. **Profile → Reset demo data** restores the defaults.

## What the real app does, and where it is in the mock

Feature inventory from the public pages
[cupra.com/en/owners/my-cupra-app](https://www.cupra.com/en/owners/my-cupra-app) and the CUPRA CONNECT services list
(features vary by model, market and CONNECT plan):

| Real app feature | Mock route |
|---|---|
| Remote lock / unlock, vehicle status (doors, trunk, windows, lights) | `/` |
| Horn & turn signals | `/`, `/map` |
| Remote climatisation, seat and window heating | `/clima` |
| Battery level, range, start/stop charging, charge limit | `/charging` |
| Plug & Charge, battery care mode, charging history | `/charging` |
| Departure times (charge + climatise by a set time) | `/charging/timers` |
| Electric trip planner with charging stops, send route to car | `/trips` |
| Parking position, charging points nearby | `/map` |
| Vehicle health report, inspection due, service request, roadside call | `/health` |
| Digital key (phone as key, key sharing) | `/key` |
| Speed alert, area alert, anti-theft alert | `/alerts` |
| Driving data (distance, consumption, trips) | `/driving` |
| CUPRA Tribe loyalty (events, rewards, points) | `/tribe` |
| Tribe experience page (details, what's included, book or redeem) | `/tribe/[slug]` |
| Profile, CONNECT subscription, notifications | `/profile`, `/profile/notifications` |

To go deeper than the marketing pages: read the app store listings (Apple App Store and Google Play, search
"My CUPRA App"), the model owner's manuals (Infotainment / CONNECT chapters), and the per-market
CUPRA CONNECT service lists. The most reliable source is a test account, or a walk-through with someone who owns the car.

## Editing content in SC Studio

[SC Studio](https://github.com/AEMXSC/sc-studio) edits Experience Workspace records in place inside the app.
The **Tribe** tab is wired as the example. Its items are `cupra-tribe-item` records under
`/omnichannel/app/tribe/` in the site `martinbuergi/cupra` (override with `NEXT_PUBLIC_SC_SITE` / `NEXT_PUBLIC_SC_ROOT`).
Until the site has records, the app shows its built-in list.

Vehicle state (battery, locks, climate) is simulated, not content, so it stays local.

What is in the app:

- `app/layout.tsx`: the `sc:site` meta tag and SC Studio's `bridge.js` (inert unless Studio frames the app).
- `lib/sc.ts`: `useRecords()` reads published records (`?tier=preview` reads previewed ones). It applies Studio's live drafts.
- `app/tribe/page.tsx` and `app/tribe/[slug]/page.tsx`: `data-content-path` on each item, plus `data-aue-prop` on the fields you can type into (title and date on the list; also summary, place and notes on the item's page). The item's page is `/tribe/<record name>`.
- `lib/tribe.ts`: maps a record to an item, and the built-in items shown until the site has records.
- `sc-setup/`: the model (`schemas/`) and the starting records (`records/tribe/`).

To set it up:

1. **Sign in once:** `npx github:adobe-rnd/da-auth-helper token`. This saves `~/.aem/da-token.json`.
2. **Load the model and records:** `node scripts/seed-sc.mjs` does a dry run. Then run
   `node scripts/seed-sc.mjs --apply --build-index`. Use `--build-index` only the first time.
3. **Route records to SC Studio and add the app as a channel.** This uses SC Studio's own script and needs org-admin rights for the org config:
   ```sh
   git clone --depth 1 https://github.com/AEMXSC/sc-studio && cd sc-studio
   node scripts/setup-site.mjs --site martinbuergi/cupra --folders omnichannel/app/tribe \
     --channel "cupra-tribe-item|App · Tribe|https://<deployed-app>/tribe?tier={tier}|phone" \
     --channel "cupra-tribe-item|App · Tribe (local)|http://localhost:3000/tribe?tier={tier}|phone"
   # dry run first; then add --apply
   ```
   Channel rows live in the `channels` sheet of the site config. `{slug}` gives each record its own page (`/tribe/{slug}`).
   **Studio on da.live only shows `https://` channels**; `http://localhost` rows are ignored unless Studio itself runs locally.
   The app is deployed to Cloudflare for that (next section); a tunnel also works for quick tests:
   `cloudflared tunnel --protocol http2 --url http://localhost:3100` (`next.config.ts` allows `*.trycloudflare.com`; the URL changes on every restart).
4. **Edit:** run `npm run dev` and open
   `https://da.live/app/aemxsc/sc-studio/studio?app=http://localhost:3000/tribe`.
   The header should read `martinbuergi/cupra · 5 records on this page`. Click a title and type. **Send → Preview & Publish** makes the change live.

## Deploy (Cloudflare, free)

`next.config.ts` sets `output: "export"`, so `next build` writes plain static files to `out/`.
`wrangler.jsonc` serves them as Workers static assets, with no Worker code, which costs nothing on the free plan.

```sh
npx wrangler login        # once
npm run deploy            # next build && wrangler deploy
```

Live at https://my-cupra-app.martinbuergi.workers.dev. The SC Studio channel rows point there.
Each `/tribe/{slug}` page is generated at build time from the live index, so **redeploy after publishing a new Tribe record**; edits to existing records need no redeploy.

To make another screen editable, add a model and records in `sc-setup/` and read them with `useRecords()`.
Then mark the elements the same way.

## How it works

- `lib/vehicle.tsx` holds the simulated vehicle in a React context. `command()` mimics a round trip to the car
  (pending state, then a toast and a notification). A 3-second tick advances charging and cabin temperature.
- `components/` holds the app shell (status bar, tab bar, toasts), shared UI and an original SVG car illustration.
- Visual language follows the site's design tokens (`design/DESIGN.md`): slate ground `#15181e`,
  translucent white layers and copper `#b2764d` accents. It uses the system font, not the proprietary brand typeface.
- Map, chargers, Tribe events, people and trip data are placeholders.

The folder is excluded from the EDS site via `.hlxignore` and from root lint via `.eslintignore`.
