"use client";

import Link from "next/link";
import A2uiSurface from "@/components/A2uiSurface";
import CarArt from "@/components/CarArt";
import Icon from "@/components/Icon";
import { BatteryBar, Row } from "@/components/ui";
import { useVehicle } from "@/lib/vehicle";

export default function VehicleHome() {
  const { state: s, rangeKm, pending, command } = useVehicle();
  const busy = !!pending;
  const allClosed = s.trunkClosed && s.windowsClosed && s.lightsOff;

  return (
    <>
      <div className="vehicle-head">
        <div>
          <p className="eyebrow">Good afternoon</p>
          <h1>{s.model}</h1>
          <p className="plate">
            {s.nickname} · {s.plate}
          </p>
        </div>
        <Link href="/profile/notifications" className="icon-btn" aria-label="Notifications">
          <Icon name="bell" />
        </Link>
      </div>

      <CarArt charging={s.charging} climaOn={s.climaOn} />

      <div className="stats">
        <Link href="/charging" className="stat">
          <p className="eyebrow">Battery</p>
          <p className="big">
            {s.battery}
            <small>%</small>
          </p>
          <BatteryBar value={s.battery} limit={s.chargeLimit} />
          <p className="small muted" style={{ marginTop: 8 }}>
            {s.charging ? "Charging · 11 kW" : s.plugged ? "Plugged in" : "Not plugged in"}
          </p>
        </Link>
        <Link href="/charging" className="stat">
          <p className="eyebrow">Range</p>
          <p className="big">
            {rangeKm}
            <small>km</small>
          </p>
          <p className="small muted" style={{ marginTop: 16 }}>
            WLTP est. · {s.outsideTemp}°C outside
          </p>
        </Link>
      </div>

      <div className="quick">
        <button
          className={s.locked ? "on" : ""}
          disabled={busy}
          onClick={() =>
            command(s.locked ? "Unlocking" : "Locking", { locked: !s.locked }, s.locked ? "Vehicle unlocked" : "Vehicle locked")
          }
        >
          <Icon name={s.locked ? "lock" : "unlock"} />
          {s.locked ? "Locked" : "Unlocked"}
        </button>
        <Link href="/clima" className={s.climaOn ? "on" : ""}>
          <Icon name="fan" />
          {s.climaOn ? `Clima ${s.climaTarget}°` : "Clima"}
        </Link>
        <button disabled={busy} onClick={() => command("Horn & lights", {}, "Horn and turn signals activated")}>
          <Icon name="horn" />
          Honk & flash
        </button>
        <Link href="/charging" className={s.charging ? "on" : ""}>
          <Icon name="bolt" />
          {s.charging ? "Charging" : "Charge"}
        </Link>
      </div>

      {/* Authored in Experience Workspace with the App editor, per cohort; the controls above stay in the app. */}
      <A2uiSurface />

      <h2 className="section-title">Vehicle status</h2>
      <div className="card">
        <Row
          icon="shield"
          title={s.locked && allClosed ? "All secure" : "Check your vehicle"}
          sub={[
            s.locked ? "Doors locked" : "Doors unlocked",
            s.trunkClosed ? "trunk closed" : "trunk open",
            s.windowsClosed ? "windows closed" : "windows open",
            s.lightsOff ? "lights off" : "lights on",
          ].join(" · ")}
          right={<span className={`badge ${s.locked && allClosed ? "ok" : "warn"}`}>{s.locked && allClosed ? "OK" : "!"}</span>}
        />
        <Row icon="pin" title="Parking position" sub={s.parking.address} href="/map" />
      </div>

      <h2 className="section-title">Services</h2>
      <div className="card">
        <Row icon="key" title="Digital Key" sub="Use your phone as your key" href="/key" />
        <Row icon="wrench" title="Vehicle health" sub={`Next inspection in ${s.nextInspectionDays} days`} href="/health" />
        <Row icon="clock" title="Departure times" sub={`${s.timers.filter((t) => t.enabled).length} active timer(s)`} href="/charging/timers" />
        <Row icon="chart" title="Driving data" sub="Trips, consumption, efficiency" href="/driving" />
        <Row icon="alert" title="Alerts" sub="Speed, area and anti-theft alerts" href="/alerts" />
      </div>
    </>
  );
}
