"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { Header } from "@/components/ui";
import { useVehicle } from "@/lib/vehicle";
import Link from "next/link";
import { useRecords } from "@/lib/sc";
import { fallback, toItem } from "@/lib/tribe";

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
                <Link href={`/tribe/${i.slug}`} className="thumb" style={{ background: `linear-gradient(140deg, ${i.tone}, #15181e)` }} aria-hidden tabIndex={-1}>
                  {i.kind}
                </Link>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <Link href={`/tribe/${i.slug}`} className="event-link">
                    <h3 className="event-title" data-aue-prop="title" data-aue-type="text" data-aue-label="Title">
                      {i.title}
                    </h3>
                    <p className="small muted">
                      <span data-aue-prop="when" data-aue-type="text" data-aue-label="When">
                        {i.when}
                      </span>{" "}
                      · {i.cost ? `${i.cost} pts` : "Free"}
                    </p>
                  </Link>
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
