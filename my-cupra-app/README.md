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
| Profile, CONNECT subscription, notifications | `/profile`, `/profile/notifications` |

To go deeper than the marketing pages: read the app store listings (Apple App Store and Google Play, search
"My CUPRA App"), the model owner's manuals (Infotainment / CONNECT chapters), and the per-market
CUPRA CONNECT service lists. The most reliable source is a test account, or a walk-through with someone who owns the car.

## How it works

- `lib/vehicle.tsx` holds the simulated vehicle in a React context. `command()` mimics a round trip to the car
  (pending state, then a toast and a notification). A 3-second tick advances charging and cabin temperature.
- `components/` holds the app shell (status bar, tab bar, toasts), shared UI and an original SVG car illustration.
- Visual language follows the site's design tokens (`design/DESIGN.md`): slate ground `#15181e`,
  translucent white layers and copper `#b2764d` accents. It uses the system font, not the proprietary brand typeface.
- Map, chargers, Tribe events, people and trip data are placeholders.

The folder is excluded from the EDS site via `.hlxignore` and from root lint via `.eslintignore`.
