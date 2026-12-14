"use client";

import CohortSwitch from "@/components/CohortSwitch";
import { Header, Row } from "@/components/ui";
import { useVehicle } from "@/lib/vehicle";

export default function ProfilePage() {
  const { state: s, reset } = useVehicle();

  return (
    <>
      <Header title="Profile" back={false} />
      <div className="card">
        <Row icon="user" title="Jordi García" sub="jordi.garcia@example.com" />
      </div>

      <h2 className="section-title">My vehicles</h2>
      <div className="card">
        <Row icon="car" title={s.model} sub={`${s.plate} · VIN ${s.vin}`} right={<span className="badge ok">Primary user</span>} />
      </div>

      <h2 className="section-title">CUPRA CONNECT</h2>
      <div className="card">
        <Row icon="shield" title="Remote access" sub="Active · renews 12 Mar 2027" />
        <Row icon="refresh" title="Online infotainment" sub="Data plan active · traffic, maps, voice" />
        <Row icon="bell" title="Notifications" sub={`${s.notifications.length} recent`} href="/profile/notifications" />
        <Row icon="alert" title="Alerts" sub="Speed, area, anti-theft" href="/alerts" />
      </div>

      <CohortSwitch />

      <h2 className="section-title">Support</h2>
      <div className="card">
        <Row icon="wrench" title="Service partner" sub="CUPRA City Garage · Barcelona" href="/health" />
        <Row icon="phone" title="Customer care" sub="Mon–Fri 9:00–19:00" />
      </div>

      <button className="btn btn-secondary" style={{ marginTop: 20 }} onClick={reset}>
        Reset demo data
      </button>
      <p className="small muted" style={{ margin: "14px 4px", textAlign: "center" }}>
        Interactive prototype with simulated data. Not affiliated with CUPRA / SEAT S.A.
      </p>
    </>
  );
}
