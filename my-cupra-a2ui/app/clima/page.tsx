"use client";

import Icon from "@/components/Icon";
import { Header, Row, Stepper, Toggle } from "@/components/ui";
import { useVehicle } from "@/lib/vehicle";

export default function ClimaPage() {
  const { state: s, update, command, pending } = useVehicle();

  return (
    <>
      <Header title="Clima" />
      <div className="card pad" style={{ textAlign: "center" }}>
        <p className="eyebrow">Target temperature</p>
        <div style={{ margin: "12px 0" }}>
          <Stepper value={s.climaTarget} min={16} max={29.5} step={0.5} unit="°C" onChange={(v) => update({ climaTarget: v })} />
        </div>
        <p className="small muted">
          <Icon name="thermometer" size={14} /> Inside {s.insideTemp}°C · Outside {s.outsideTemp}°C
        </p>
        <button
          className="btn btn-primary"
          style={{ marginTop: 18 }}
          disabled={!!pending}
          onClick={() =>
            command(
              s.climaOn ? "Stopping climatisation" : "Starting climatisation",
              { climaOn: !s.climaOn },
              s.climaOn ? "Climatisation stopped" : `Climatisation started · ${s.climaTarget}°C`,
            )
          }
        >
          <Icon name="fan" size={18} />
          {s.climaOn ? "Stop" : "Start"}
        </button>
        {s.climaOn && <p className="small muted" style={{ marginTop: 10 }}>Running on battery power · auto-off after 30 min</p>}
      </div>

      <h2 className="section-title">Comfort</h2>
      <div className="card">
        <Row icon="seat" title="Seat heating · driver" right={<Toggle label="Driver seat heating" checked={s.seatHeatLeft} onChange={(v) => update({ seatHeatLeft: v })} />} />
        <Row icon="seat" title="Seat heating · passenger" right={<Toggle label="Passenger seat heating" checked={s.seatHeatRight} onChange={(v) => update({ seatHeatRight: v })} />} />
        <Row icon="window" title="Window heating" sub="Front and rear defrost" right={<Toggle label="Window heating" checked={s.windowHeating} onChange={(v) => update({ windowHeating: v })} />} />
      </div>

      <h2 className="section-title">Schedule</h2>
      <div className="card">
        <Row icon="clock" title="Departure times" sub="Pre-heat or cool the cabin for when you leave" href="/charging/timers" />
      </div>
    </>
  );
}
