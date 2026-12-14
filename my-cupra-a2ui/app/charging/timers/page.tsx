"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { Header, Toggle } from "@/components/ui";
import { useVehicle, type DepartureTimer } from "@/lib/vehicle";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function TimersPage() {
  const { state: s, update, command, pending } = useVehicle();
  const [editing, setEditing] = useState<string | null>(null);

  const patchTimer = (id: string, patch: Partial<DepartureTimer>) =>
    update({ timers: s.timers.map((t) => (t.id === id ? { ...t, ...patch } : t)) });

  const addTimer = () => {
    const id = crypto.randomUUID();
    update({ timers: [...s.timers, { id, time: "08:00", days: ["Mon"], enabled: true, climate: true, chargeTo: 80 }] });
    setEditing(id);
  };

  return (
    <>
      <Header
        title="Departure times"
        right={
          <button className="icon-btn" onClick={addTimer} aria-label="Add timer" disabled={s.timers.length >= 3}>
            <Icon name="plus" />
          </button>
        }
      />
      <p className="small muted" style={{ margin: "0 4px 14px" }}>
        Your CUPRA will be charged and at the right temperature when you leave. Up to 3 timers.
      </p>

      {s.timers.map((t) => (
        <div className="card pad" key={t.id}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button onClick={() => setEditing(editing === t.id ? null : t.id)} style={{ textAlign: "left" }} aria-expanded={editing === t.id}>
              <p style={{ fontSize: 32, fontWeight: 200 }}>{t.time}</p>
              <p className="small muted">
                {t.days.join(", ") || "One-off"} · {t.climate ? "Clima on" : "Clima off"} · charge to {t.chargeTo}%
              </p>
            </button>
            <Toggle label={`Timer ${t.time}`} checked={t.enabled} onChange={(v) => patchTimer(t.id, { enabled: v })} />
          </div>
          {editing === t.id && (
            <div style={{ marginTop: 14, borderTop: "1px solid var(--border)", paddingTop: 14 }}>
              <div className="field">
                <label htmlFor={`time-${t.id}`}>Departure</label>
                <input id={`time-${t.id}`} type="time" value={t.time} onChange={(e) => patchTimer(t.id, { time: e.target.value })} />
              </div>
              <div className="chips" style={{ marginBottom: 12 }}>
                {DAYS.map((d) => (
                  <button
                    key={d}
                    className={`chip ${t.days.includes(d) ? "on" : ""}`}
                    aria-pressed={t.days.includes(d)}
                    onClick={() =>
                      patchTimer(t.id, { days: t.days.includes(d) ? t.days.filter((x) => x !== d) : DAYS.filter((x) => x === d || t.days.includes(x)) })
                    }
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span>Climatise cabin</span>
                <Toggle label="Climatise cabin" checked={t.climate} onChange={(v) => patchTimer(t.id, { climate: v })} />
              </div>
              <div className="field">
                <label htmlFor={`charge-${t.id}`}>Charge to {t.chargeTo}%</label>
                <input id={`charge-${t.id}`} className="range" type="range" min={50} max={100} step={10} value={t.chargeTo} onChange={(e) => patchTimer(t.id, { chargeTo: +e.target.value })} />
              </div>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  update({ timers: s.timers.filter((x) => x.id !== t.id) });
                  setEditing(null);
                }}
              >
                Delete timer
              </button>
            </div>
          )}
        </div>
      ))}

      <button className="btn btn-primary" style={{ marginTop: 16 }} disabled={!!pending} onClick={() => command("Syncing timers", {}, "Timers sent to vehicle")}>
        <Icon name="send" size={18} /> Send to vehicle
      </button>
    </>
  );
}
