"use client";

import { useState } from "react";
import { Header, Row } from "@/components/ui";

const periods = {
  "Since start": { km: 42.3, kwh: 15.1, min: 51, speed: 50 },
  "Since charge": { km: 186.4, kwh: 16.4, min: 214, speed: 52 },
  "Long term": { km: 12480, kwh: 16.9, min: 15020, speed: 49 },
} as const;

const week = [
  { d: "Mon", km: 38 },
  { d: "Tue", km: 41 },
  { d: "Wed", km: 12 },
  { d: "Thu", km: 44 },
  { d: "Fri", km: 63 },
  { d: "Sat", km: 128 },
  { d: "Sun", km: 22 },
];

const trips = [
  { from: "Home", to: "Office · 22@", km: 9.8, kwh: 14.2, at: "Today 08:12" },
  { from: "Office · 22@", to: "Gym", km: 4.1, kwh: 17.8, at: "Yesterday 18:40" },
  { from: "Barcelona", to: "Sitges", km: 41.6, kwh: 15.9, at: "Sat 10:05" },
];

export default function DrivingPage() {
  const [period, setPeriod] = useState<keyof typeof periods>("Since charge");
  const p = periods[period];
  const max = Math.max(...week.map((w) => w.km));

  return (
    <>
      <Header title="Driving data" />
      <div className="chips" style={{ marginBottom: 12 }}>
        {(Object.keys(periods) as (keyof typeof periods)[]).map((k) => (
          <button key={k} className={`chip ${k === period ? "on" : ""}`} aria-pressed={k === period} onClick={() => setPeriod(k)}>
            {k}
          </button>
        ))}
      </div>
      <div className="stats">
        <div className="stat">
          <p className="eyebrow">Distance</p>
          <p className="big">
            {p.km.toLocaleString("en-GB")}
            <small>km</small>
          </p>
        </div>
        <div className="stat">
          <p className="eyebrow">Consumption</p>
          <p className="big">
            {p.kwh}
            <small>kWh/100</small>
          </p>
        </div>
        <div className="stat">
          <p className="eyebrow">Driving time</p>
          <p className="big">
            {Math.floor(p.min / 60)}
            <small>h</small> {p.min % 60}
            <small>min</small>
          </p>
        </div>
        <div className="stat">
          <p className="eyebrow">Avg. speed</p>
          <p className="big">
            {p.speed}
            <small>km/h</small>
          </p>
        </div>
      </div>

      <h2 className="section-title">This week</h2>
      <div className="card pad">
        <div className="bars">
          {week.map((w) => (
            <div key={w.d}>
              <span style={{ height: `${(w.km / max) * 85}%` }} title={`${w.km} km`} />
              {w.d}
            </div>
          ))}
        </div>
      </div>

      <h2 className="section-title">Recent trips</h2>
      <div className="card">
        {trips.map((t) => (
          <Row key={t.at} icon="route" title={`${t.from} → ${t.to}`} sub={`${t.at} · ${t.kwh} kWh/100 km`} right={<strong>{t.km} km</strong>} />
        ))}
      </div>
    </>
  );
}
