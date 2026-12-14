"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { Header, Row } from "@/components/ui";
import { useVehicle } from "@/lib/vehicle";

export default function KeyPage() {
  const { state: s, command, pending } = useVehicle();
  const [shared, setShared] = useState<string[]>(["Alex (view only)"]);
  const [invite, setInvite] = useState("");

  return (
    <>
      <Header title="Digital Key" />
      <div className="key-card">
        <span className="brand">MY CUPRA</span>
        <div>
          <p className="model">{s.model.replace("CUPRA ", "")}</p>
          <p className="small muted">Digital key · {s.plate}</p>
        </div>
      </div>
      <p className="small muted" style={{ margin: "12px 4px" }}>
        Hold your phone near the door handle to unlock, then place it on the wireless charging pad to start.
      </p>

      <div className="quick" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <button className={s.locked ? "on" : ""} disabled={!!pending} onClick={() => command(s.locked ? "Unlocking" : "Locking", { locked: !s.locked }, s.locked ? "Car unlocked" : "Car locked")}>
          <Icon name={s.locked ? "lock" : "unlock"} />
          {s.locked ? "Car locked" : "Car unlocked"}
        </button>
        <button
          className={s.trunkClosed ? "on" : ""}
          disabled={!!pending}
          onClick={() => command(s.trunkClosed ? "Opening trunk" : "Closing trunk", { trunkClosed: !s.trunkClosed }, s.trunkClosed ? "Trunk open" : "Trunk closed")}
        >
          <Icon name="car" />
          {s.trunkClosed ? "Trunk closed" : "Trunk open"}
        </button>
      </div>

      <h2 className="section-title">Shared keys</h2>
      <div className="card">
        {shared.map((name) => (
          <Row
            key={name}
            icon="user"
            title={name}
            right={
              <button className="chip" onClick={() => setShared(shared.filter((n) => n !== name))}>
                Revoke
              </button>
            }
          />
        ))}
        {shared.length === 0 && <Row title="No shared keys" sub="Invite family members to use your CUPRA" />}
      </div>
      <form
        style={{ display: "flex", gap: 8, marginTop: 10 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!invite.trim()) return;
          setShared([...shared, invite.trim()]);
          setInvite("");
        }}
      >
        <div className="field" style={{ flex: 1, margin: 0 }}>
          <input placeholder="Name or e-mail" value={invite} onChange={(e) => setInvite(e.target.value)} aria-label="Share key with" />
        </div>
        <button className="btn btn-primary" style={{ width: "auto" }} type="submit">
          Share
        </button>
      </form>
    </>
  );
}
