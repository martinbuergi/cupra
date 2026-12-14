"use client";

import Icon from "@/components/Icon";
import { BatteryBar, Header, Row, Toggle } from "@/components/ui";
import { KM_PER_PERCENT, useVehicle } from "@/lib/vehicle";

export default function ChargingPage() {
  const { state: s, rangeKm, update, command, pending } = useVehicle();
  const toLimit = Math.max(0, s.chargeLimit - s.battery);
  const minutesLeft = Math.round(((toLimit / 100) * 77 * 60) / 11);

  return (
    <>
      <Header title="Battery & charging" />
      <div className="card pad">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <p className="eyebrow">State of charge</p>
            <p style={{ fontSize: 48, fontWeight: 200 }}>
              {s.battery}
              <small className="muted" style={{ fontSize: 20 }}>%</small>
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p className="eyebrow">Range</p>
            <p style={{ fontSize: 24, fontWeight: 300 }}>{rangeKm} km</p>
          </div>
        </div>
        <BatteryBar value={s.battery} limit={s.chargeLimit} />
        <p className="small muted" style={{ marginTop: 12 }}>
          {s.charging
            ? `Charging at 11 kW · ${s.chargeLimit}% in ~${Math.floor(minutesLeft / 60)}h ${minutesLeft % 60}min`
            : s.plugged
              ? s.battery >= s.chargeLimit
                ? "Charge limit reached"
                : "Plugged in · ready to charge"
              : "Cable not connected"}
        </p>
        <div className="btn-row">
          <button
            className="btn btn-primary"
            disabled={!!pending || !s.plugged || (!s.charging && s.battery >= s.chargeLimit)}
            onClick={() =>
              command(s.charging ? "Stopping charging" : "Starting charging", { charging: !s.charging }, s.charging ? "Charging stopped" : "Charging started")
            }
          >
            <Icon name="bolt" size={18} />
            {s.charging ? "Stop" : "Start"}
          </button>
          <button className="btn btn-secondary" onClick={() => update({ plugged: !s.plugged, charging: false })}>
            <Icon name="plug" size={18} />
            {s.plugged ? "Unplug" : "Plug in"}
          </button>
        </div>
      </div>

      <h2 className="section-title">Charge limit</h2>
      <div className="card pad">
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Charge up to</span>
          <strong>
            {s.chargeLimit}% · {Math.round(s.chargeLimit * KM_PER_PERCENT)} km
          </strong>
        </div>
        <input
          className="range"
          type="range"
          min={50}
          max={s.batteryCare ? 80 : 100}
          step={10}
          value={s.chargeLimit}
          onChange={(e) => update({ chargeLimit: +e.target.value })}
          aria-label="Charge limit"
          style={{ marginTop: 12 }}
        />
        <p className="small muted">{s.batteryCare ? "Battery care mode caps charging at 80%." : "80% is recommended for everyday use."}</p>
      </div>

      <h2 className="section-title">Settings</h2>
      <div className="card">
        <Row icon="plug" title="Plug & Charge" sub="Start public charging by plugging in, billed automatically" right={<Toggle label="Plug & Charge" checked={s.plugAndCharge} onChange={(v) => update({ plugAndCharge: v })} />} />
        <Row
          icon="battery"
          title="Battery care mode"
          sub="Caps charging at 80% to extend battery life"
          right={<Toggle label="Battery care mode" checked={s.batteryCare} onChange={(v) => update({ batteryCare: v, chargeLimit: v ? Math.min(80, s.chargeLimit) : s.chargeLimit })} />}
        />
        <Row icon="clock" title="Departure times & charging schedules" sub={`${s.timers.filter((t) => t.enabled).length} active`} href="/charging/timers" />
      </div>

      <h2 className="section-title">Charging history</h2>
      <div className="card">
        {s.chargeHistory.map((c) => (
          <Row
            key={c.id}
            icon={c.type === "DC" ? "bolt" : "plug"}
            title={c.location}
            sub={`${new Date(c.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · ${c.type} · ${Math.floor(c.minutes / 60)}h ${c.minutes % 60}min`}
            right={<strong>{c.kwh.toFixed(1)} kWh</strong>}
          />
        ))}
      </div>
    </>
  );
}
