"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { Header, Row } from "@/components/ui";
import { useVehicle } from "@/lib/vehicle";

const stations = [
  { id: "s1", name: "Rapid hub · Sant Martí", x: 250, y: 90, kw: 150, free: 3, total: 6 },
  { id: "s2", name: "Car park · Glòries", x: 120, y: 210, kw: 22, free: 1, total: 4 },
  { id: "s3", name: "Supermarket · Poblenou", x: 300, y: 300, kw: 50, free: 0, total: 2 },
  { id: "s4", name: "Hotel garage · Diagonal", x: 70, y: 70, kw: 11, free: 2, total: 2 },
];

function minutesAgo(ts: number) {
  const m = Math.max(1, Math.round((Date.now() - ts) / 60000));
  return m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ${m % 60} min ago`;
}

export default function MapPage() {
  const { state: s, command, pending } = useVehicle();
  const [layer, setLayer] = useState<"car" | "charging">("car");
  const [selected, setSelected] = useState<string | null>(null);
  const station = stations.find((x) => x.id === selected);
  const [since, setSince] = useState("");
  useEffect(() => {
    const tick = () => setSince(minutesAgo(s.parking.since));
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, [s.parking.since]);

  return (
    <>
      <Header title="Map" back={false} />
      <div className="chips" style={{ marginBottom: 10 }}>
        <button className={`chip ${layer === "car" ? "on" : ""}`} aria-pressed={layer === "car"} onClick={() => setLayer("car")}>
          <Icon name="car" size={14} /> My vehicle
        </button>
        <button className={`chip ${layer === "charging" ? "on" : ""}`} aria-pressed={layer === "charging"} onClick={() => setLayer("charging")}>
          <Icon name="bolt" size={14} /> Charging points
        </button>
      </div>

      <div className="map">
        <svg viewBox="0 0 360 380" role="img" aria-label="Map around your parked vehicle">
          <rect width="360" height="380" fill="#1b1f26" />
          <path d="M0 330 L360 250 L360 380 L0 380 Z" fill="#17303a" />
          {Array.from({ length: 9 }).map((_, i) => (
            <g key={i} stroke="#2a303a" strokeWidth={i % 3 === 0 ? 7 : 3}>
              <line x1={i * 45 - 40} y1="0" x2={i * 45 + 40} y2="380" />
              <line x1="0" y1={i * 45} x2="360" y2={i * 45 - 30} />
            </g>
          ))}
          <line x1="0" y1="300" x2="360" y2="40" stroke="#3a4250" strokeWidth="9" />
          <circle cx="190" cy="190" r="70" fill="#b2764d" opacity="0.06" />
          {layer === "charging" &&
            stations.map((st) => (
              <g key={st.id} onClick={() => setSelected(st.id)} style={{ cursor: "pointer" }} role="button" aria-label={st.name}>
                <circle cx={st.x} cy={st.y} r={selected === st.id ? 16 : 13} fill={st.free ? "#7fd1c7" : "#6b6f78"} stroke="#15181e" strokeWidth="3" />
                <path d={`M${st.x + 2} ${st.y - 7} l-6 8 h5 l-2 6 6-8 h-5 z`} fill="#15181e" />
              </g>
            ))}
          <g>
            <circle cx="190" cy="190" r="20" fill="#b2764d" opacity="0.3" className="pulse" />
            <circle cx="190" cy="190" r="12" fill="#d39a72" stroke="#15181e" strokeWidth="3" />
          </g>
          <circle cx="140" cy="250" r="6" fill="#4b8cf5" stroke="#fff" strokeWidth="2" />
        </svg>
      </div>

      {layer === "car" ? (
        <>
          <div className="card" style={{ marginTop: 12 }}>
            <Row icon="pin" title="Parked" sub={since ? `${s.parking.address} · ${since}` : s.parking.address} />
            <Row icon="route" title="Walking distance" sub="450 m · about 6 min" />
          </div>
          <div className="btn-row">
            <a className="btn btn-primary" href={`https://maps.google.com/?q=${encodeURIComponent(s.parking.address)}`} target="_blank" rel="noreferrer">
              Navigate
            </a>
            <button className="btn btn-secondary" disabled={!!pending} onClick={() => command("Horn & lights", {}, "Horn and turn signals activated")}>
              <Icon name="horn" size={18} /> Honk & flash
            </button>
          </div>
        </>
      ) : (
        <div className="card" style={{ marginTop: 12 }}>
          {(station ? [station] : stations).map((st) => (
            <Row
              key={st.id}
              icon="bolt"
              title={st.name}
              sub={`${st.kw} kW · ${st.free}/${st.total} available${s.plugAndCharge && st.kw >= 50 ? " · Plug & Charge" : ""}`}
              right={<span className={`badge ${st.free ? "ok" : ""}`}>{st.free ? "Free" : "Busy"}</span>}
            />
          ))}
          {station && (
            <div style={{ padding: "0 16px 16px" }}>
              <button className="btn btn-secondary" onClick={() => setSelected(null)}>
                Show all stations
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
