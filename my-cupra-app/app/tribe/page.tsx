"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { Header } from "@/components/ui";
import { useVehicle } from "@/lib/vehicle";
import { num, str, useRecords, type ScRecord } from "@/lib/sc";

interface TribeItem {
  id: string;
  path?: string;
  kind: string;
  title: string;
  when: string;
  cost: number;
  tone: string;
  order?: number;
}

// cupra-tribe-item records (sc-setup/schemas); the list below is shown until the site has some.
function toItem(r: ScRecord): TribeItem | null {
  const d = r.data ?? {};
  if (!str(d.title)) return null;
  return {
    id: r.path,
    path: r.path,
    kind: str(d.kind) || "Event",
    title: str(d.title),
    when: str(d.when),
    cost: num(d.cost),
    tone: /^#[0-9a-f]{3,8}$/i.test(str(d.tone)) ? str(d.tone) : "#6b4a8a",
    order: num(d.order),
  };
}

const fallback: TribeItem[] = [
  { id: "e1", kind: "Event", title: "Rooftop live session", when: "Fri 16 Jan · Barcelona", cost: 400, tone: "#6b4a8a" },
  { id: "e2", kind: "Sport", title: "Tribe running club · 10K", when: "Sun 18 Jan · Montjuïc", cost: 0, tone: "#2f7f7a" },
  { id: "e3", kind: "Draw", title: "Football match tickets", when: "Draw closes 31 Jan", cost: 150, tone: "#b2764d" },
  { id: "e4", kind: "Drive", title: "Track experience day", when: "Sat 7 Feb · Circuit", cost: 1200, tone: "#8a3a3a" },
  { id: "e5", kind: "Reward", title: "Free public charging · 50 kWh", when: "Valid 3 months", cost: 900, tone: "#3a5a8a" },
];

export default function TribePage() {
  const { state: s, update, notify } = useVehicle();
  const [filter, setFilter] = useState("All");
  const items = [...useRecords("cupra-tribe-item", toItem, fallback)].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const kinds = ["All", ...new Set(items.map((i) => i.kind))];
  const level = s.tribePoints >= 2000 ? "Gold" : s.tribePoints >= 1000 ? "Silver" : "Bronze";

  return (
    <>
      <Header title="CUPRA Tribe" back={false} />
      <div className="key-card" style={{ aspectRatio: "auto", gap: 18 }}>
        <span className="brand">TRIBE MEMBER</span>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <p className="model">{level}</p>
            <p className="small muted">Member since 2024</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: 32, fontWeight: 200 }}>{s.tribePoints.toLocaleString("en-GB")}</p>
            <p className="small muted">points</p>
          </div>
        </div>
      </div>

      <div className="chips" style={{ margin: "16px 0 10px" }}>
        {kinds.map((k) => (
          <button key={k} className={`chip ${filter === k ? "on" : ""}`} aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {k}
          </button>
        ))}
      </div>

      <div className="card">
        {items
          .filter((i) => filter === "All" || i.kind === filter)
          .map((i) => {
            const redeemed = s.redeemed.includes(i.id);
            const affordable = s.tribePoints >= i.cost;
            return (
              <div className="event" key={i.id} data-content-path={i.path}>
                <div className="thumb" style={{ background: `linear-gradient(140deg, ${i.tone}, #15181e)` }}>
                  {i.kind}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <div>
                    <h3 className="event-title" data-aue-prop="title" data-aue-type="text" data-aue-label="Title">
                      {i.title}
                    </h3>
                    <p className="small muted">
                      <span data-aue-prop="when" data-aue-type="text" data-aue-label="When">
                        {i.when}
                      </span>{" "}
                      · {i.cost ? `${i.cost} pts` : "Free"}
                    </p>
                  </div>
                  <button
                    className={`chip ${redeemed ? "on" : ""}`}
                    disabled={redeemed || !affordable}
                    onClick={() => {
                      update({ tribePoints: s.tribePoints - i.cost, redeemed: [...s.redeemed, i.id] });
                      notify("CUPRA Tribe", `You're in: ${i.title}`);
                    }}
                  >
                    {redeemed ? (
                      <>
                        <Icon name="check" size={14} /> Joined
                      </>
                    ) : affordable ? (
                      "Join"
                    ) : (
                      "Locked"
                    )}
                  </button>
                </div>
              </div>
            );
          })}
      </div>
      <p className="small muted" style={{ margin: "12px 4px" }}>
        Earn points by charging, driving and taking part in Tribe events. Experiences shown here are placeholders, editable in SC Studio.
      </p>
    </>
  );
}
