"use client";

import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { Header, Row } from "@/components/ui";
import { KM_PER_PERCENT, useVehicle } from "@/lib/vehicle";

type Destination = { name: string; km: number; chargers: { name: string; at: number }[] };

const destinations: Destination[] = [
  { name: "Sitges", km: 42, chargers: [] },
  { name: "Girona", km: 101, chargers: [{ name: "Rapid hub · Maçanet", at: 70 }] },
  {
    name: "Valencia",
    km: 349,
    chargers: [
      { name: "Rapid hub · L'Arboç", at: 60 },
      { name: "Service area · L'Ampolla", at: 170 },
      { name: "Rapid hub · Vinaròs", at: 190 },
      { name: "Service area · Orpesa", at: 250 },
      { name: "Rapid hub · Sagunt", at: 320 },
    ],
  },
  {
    name: "Madrid",
    km: 616,
    chargers: [
      { name: "Rapid hub · Igualada", at: 65 },
      { name: "Service area · Lleida", at: 160 },
      { name: "Rapid hub · Fraga", at: 190 },
      { name: "Service area · Zaragoza", at: 305 },
      { name: "Rapid hub · Calatayud", at: 390 },
      { name: "Service area · Medinaceli", at: 455 },
      { name: "Rapid hub · Guadalajara", at: 560 },
    ],
  },
];

const MIN_ARRIVAL = 10;
const CHARGE_TO = 80;

function plan(dest: Destination, startPct: number) {
  const stops: { name: string; at: number; arrive: number; minutes: number }[] = [];
  let pct = startPct;
  let pos = 0;
  while (pos + (pct - MIN_ARRIVAL) * KM_PER_PERCENT < dest.km) {
    const reach = pos + (pct - MIN_ARRIVAL) * KM_PER_PERCENT;
    const candidates = dest.chargers.filter((c) => c.at > pos && c.at <= reach);
    const next = candidates.at(-1);
    if (!next) return { stops, arrival: null as number | null };
    const arrive = Math.round(pct - (next.at - pos) / KM_PER_PERCENT);
    stops.push({ name: next.name, at: next.at, arrive, minutes: Math.round((CHARGE_TO - arrive) * 0.45) });
    pct = CHARGE_TO;
    pos = next.at;
  }
  return { stops, arrival: Math.round(pct - (dest.km - pos) / KM_PER_PERCENT) };
}

export default function TripsPage() {
  const { state: s, command, pending } = useVehicle();
  const [destName, setDestName] = useState("Valencia");
  const dest = destinations.find((d) => d.name === destName)!;
  const route = useMemo(() => plan(dest, s.battery), [dest, s.battery]);
  const driveMin = Math.round((dest.km / 95) * 60);
  const chargeMin = route.stops.reduce((a, b) => a + b.minutes, 0);
  const total = driveMin + chargeMin;

  return (
    <>
      <Header title="Electric trip planner" back={false} />
      <div className="card pad">
        <div className="field">
          <label htmlFor="from">From</label>
          <input id="from" value="Current location · Barcelona" readOnly />
        </div>
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="to">To</label>
          <select id="to" value={destName} onChange={(e) => setDestName(e.target.value)}>
            {destinations.map((d) => (
              <option key={d.name}>{d.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="stats" style={{ marginTop: 12 }}>
        <div className="stat">
          <p className="eyebrow">Distance</p>
          <p className="big">
            {dest.km}
            <small>km</small>
          </p>
        </div>
        <div className="stat">
          <p className="eyebrow">Total time</p>
          <p className="big">
            {Math.floor(total / 60)}
            <small>h</small> {total % 60}
            <small>min</small>
          </p>
          <p className="small muted">{route.stops.length} charging stop(s) · {chargeMin} min</p>
        </div>
      </div>

      <h2 className="section-title">Route</h2>
      <div className="card pad">
        <ol className="timeline">
          <li>
            <span className="dot" />
            <p>Barcelona</p>
            <p className="small muted">Depart with {s.battery}%</p>
          </li>
          {route.stops.map((st) => (
            <li key={st.name}>
              <span className="dot charge" />
              <p>{st.name}</p>
              <p className="small muted">
                km {st.at} · arrive {st.arrive}% · charge {st.minutes} min to {CHARGE_TO}%
              </p>
            </li>
          ))}
          <li>
            <span className="dot" />
            <p>{dest.name}</p>
            <p className="small muted">{route.arrival !== null ? `Arrive with ${route.arrival}%` : "Not reachable with current charge — charge first"}</p>
          </li>
        </ol>
      </div>

      <button
        className="btn btn-primary"
        style={{ marginTop: 14 }}
        disabled={!!pending || route.arrival === null}
        onClick={() => command("Sending route", { sentRoute: dest.name }, `Route to ${dest.name} sent to your CUPRA`)}
      >
        <Icon name="send" size={18} /> Send to vehicle
      </button>
      {s.sentRoute && (
        <div className="card" style={{ marginTop: 12 }}>
          <Row icon="check" title="Route in your car" sub={`Navigation to ${s.sentRoute} is ready when you start`} />
        </div>
      )}
    </>
  );
}
