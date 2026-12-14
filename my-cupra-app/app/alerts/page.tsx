"use client";

import { Header, Row, Toggle } from "@/components/ui";
import { useVehicle } from "@/lib/vehicle";

export default function AlertsPage() {
  const { state: s, update, notify } = useVehicle();

  return (
    <>
      <Header title="Alerts" />

      <h2 className="section-title">Speed alert</h2>
      <div className="card">
        <Row
          icon="alert"
          title="Notify me above a speed"
          sub="Useful when someone else is driving"
          right={<Toggle label="Speed alert" checked={s.speedAlert.enabled} onChange={(v) => update({ speedAlert: { ...s.speedAlert, enabled: v } })} />}
        />
        {s.speedAlert.enabled && (
          <div style={{ padding: "0 16px 16px" }}>
            <div className="field">
              <label htmlFor="speed">Limit: {s.speedAlert.limit} km/h</label>
              <input id="speed" className="range" type="range" min={50} max={180} step={10} value={s.speedAlert.limit} onChange={(e) => update({ speedAlert: { ...s.speedAlert, limit: +e.target.value } })} />
            </div>
          </div>
        )}
      </div>

      <h2 className="section-title">Area alert</h2>
      <div className="card">
        <Row
          icon="pin"
          title="Notify me when leaving an area"
          sub={`Around ${s.parking.address.split(",")[0]}`}
          right={<Toggle label="Area alert" checked={s.areaAlert.enabled} onChange={(v) => update({ areaAlert: { ...s.areaAlert, enabled: v } })} />}
        />
        {s.areaAlert.enabled && (
          <div style={{ padding: "0 16px 16px" }}>
            <div className="field">
              <label htmlFor="radius">Radius: {s.areaAlert.radiusKm} km</label>
              <input id="radius" className="range" type="range" min={1} max={50} value={s.areaAlert.radiusKm} onChange={(e) => update({ areaAlert: { ...s.areaAlert, radiusKm: +e.target.value } })} />
            </div>
          </div>
        )}
      </div>

      <h2 className="section-title">Security</h2>
      <div className="card">
        <Row icon="shield" title="Anti-theft alarm alert" sub="Push notification if the alarm is triggered" right={<Toggle label="Anti-theft alert" checked={s.antiTheft} onChange={(v) => update({ antiTheft: v })} />} />
      </div>

      <button
        className="btn btn-secondary"
        style={{ marginTop: 16 }}
        onClick={() => notify("Speed alert", `Your CUPRA exceeded ${s.speedAlert.limit} km/h on the B-23.`)}
      >
        Send a test alert
      </button>
    </>
  );
}
