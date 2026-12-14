"use client";

import Icon from "@/components/Icon";
import { Header, Row } from "@/components/ui";
import { useVehicle } from "@/lib/vehicle";

export default function HealthPage() {
  const { state: s, command, pending, update } = useVehicle();
  const tyreLabels = ["Front left", "Front right", "Rear left", "Rear right"];
  const lowTyre = s.tyrePressure.some((p) => p < 2.4);

  return (
    <>
      <Header title="Vehicle health" />
      <div className="stats">
        <div className="stat">
          <p className="eyebrow">Odometer</p>
          <p className="big">
            {s.mileage.toLocaleString("en-GB")}
            <small>km</small>
          </p>
        </div>
        <div className="stat">
          <p className="eyebrow">Next inspection</p>
          <p className="big">
            {s.nextInspectionDays}
            <small>days</small>
          </p>
          <p className="small muted">or {s.nextInspectionKm.toLocaleString("en-GB")} km</p>
        </div>
      </div>

      <h2 className="section-title">Health report</h2>
      <div className="card">
        <Row icon="check" title="No warning messages" sub="Last updated a few minutes ago" right={<span className="badge ok">OK</span>} />
        <Row icon="battery" title="12 V battery" sub="Voltage normal · low-voltage protection on" right={<span className="badge ok">OK</span>} />
        <Row icon="bolt" title="High-voltage battery" sub="State of health 98%" right={<span className="badge ok">OK</span>} />
        <Row icon="refresh" title="Software" sub="Up to date · over-the-air updates on" right={<span className="badge ok">OK</span>} />
        <Row
          icon="alert"
          title="Tyre pressure"
          sub={s.tyrePressure.map((p, i) => `${tyreLabels[i].split(" ").map((w) => w[0]).join("")} ${p.toFixed(1)}`).join(" · ") + " bar"}
          right={<span className={`badge ${lowTyre ? "warn" : "ok"}`}>{lowTyre ? "Low" : "OK"}</span>}
        />
      </div>
      <button
        className="btn btn-secondary"
        style={{ marginTop: 12 }}
        onClick={() => update({ tyrePressure: lowTyre ? [2.6, 2.6, 2.5, 2.7] : [2.6, 2.1, 2.5, 2.7] })}
      >
        {lowTyre ? "Clear simulated warning" : "Simulate a tyre warning"}
      </button>

      <h2 className="section-title">Service</h2>
      <div className="card">
        <Row icon="wrench" title="Preferred service partner" sub="CUPRA City Garage · Barcelona" />
      </div>
      <div className="btn-row">
        <button className="btn btn-primary" disabled={!!pending} onClick={() => command("Requesting service appointment", {}, "Request sent — your partner will contact you")}>
          Request service
        </button>
        <a className="btn btn-secondary" href="tel:+34900000000">
          <Icon name="phone" size={18} /> Roadside
        </a>
      </div>
    </>
  );
}
