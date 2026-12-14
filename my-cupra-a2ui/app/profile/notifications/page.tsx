"use client";

import { Header, Row } from "@/components/ui";
import { useVehicle } from "@/lib/vehicle";

export default function NotificationsPage() {
  const { state: s, update } = useVehicle();

  return (
    <>
      <Header
        title="Notifications"
        right={
          s.notifications.length ? (
            <button className="chip" onClick={() => update({ notifications: [] })}>
              Clear
            </button>
          ) : undefined
        }
      />
      <div className="card">
        {s.notifications.length === 0 && <Row icon="bell" title="Nothing new" sub="Commands you send to your car show up here." />}
        {s.notifications.map((n) => (
          <Row
            key={n.id}
            icon="bell"
            title={n.title}
            sub={`${n.body} · ${new Date(n.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`}
          />
        ))}
      </div>
    </>
  );
}
