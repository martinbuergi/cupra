"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Icon from "@/components/Icon";
import { Header } from "@/components/ui";
import { useVehicle } from "@/lib/vehicle";
import { useRecords } from "@/lib/sc";
import { actionLabel, fallback, toItem } from "@/lib/tribe";

export default function TribeItem() {
  const { slug } = useParams<{ slug: string }>();
  const { state: s, update, notify } = useVehicle();
  const items = useRecords("cupra-tribe-item", toItem, fallback);
  const i = items.find((x) => x.slug === slug);

  // The app shell scrolls inside .screen, which Next doesn't reset on navigation.
  useEffect(() => {
    document.querySelector(".screen")?.scrollTo(0, 0);
  }, [slug]);

  if (!i) {
    return (
      <>
        <Header title="CUPRA Tribe" />
        <div className="card pad">
          <p>This experience is no longer available.</p>
          <Link href="/tribe" className="btn btn-secondary" style={{ marginTop: 14 }}>
            Back to Tribe
          </Link>
        </div>
      </>
    );
  }

  const redeemed = s.redeemed.includes(i.id);
  const affordable = s.tribePoints >= i.cost;
  const label = actionLabel[i.kind] ?? "Join";

  return (
    <div data-content-path={i.path}>
      <Header title={i.kind} />

      <div className="tribe-hero" style={{ background: `linear-gradient(150deg, ${i.tone}, #15181e 85%)` }}>
        <span className="tribe-kind">{i.kind}</span>
        <h2 className="tribe-title" data-aue-prop="title" data-aue-type="text" data-aue-label="Title">
          {i.title}
        </h2>
        <p className="tribe-cost">{i.cost ? `${i.cost.toLocaleString("en-GB")} pts` : "Free"}</p>
      </div>

      {i.summary && (
        <p className="tribe-summary" data-aue-prop="summary" data-aue-type="text" data-aue-label="Summary">
          {i.summary}
        </p>
      )}

      <div className="card">
        <div className="row">
          <span className="row-icon">
            <Icon name="clock" size={20} />
          </span>
          <span className="row-text">
            <span className="row-sub">When</span>
            <span className="row-title" data-aue-prop="when" data-aue-type="text" data-aue-label="When">
              {i.when}
            </span>
          </span>
        </div>
        {i.where && (
          <div className="row">
            <span className="row-icon">
              <Icon name="pin" size={20} />
            </span>
            <span className="row-text">
              <span className="row-sub">Where</span>
              <span className="row-title" data-aue-prop="where" data-aue-type="text" data-aue-label="Where">
                {i.where}
              </span>
            </span>
          </div>
        )}
      </div>

      {i.includes.length > 0 && (
        <>
          <h3 className="section-title">What&apos;s included</h3>
          <ul className="card tribe-includes">
            {i.includes.map((x) => (
              <li key={x}>
                <Icon name="check" size={16} /> {x}
              </li>
            ))}
          </ul>
        </>
      )}

      {i.notes && (
        <>
          <h3 className="section-title">Good to know</h3>
          <p className="card pad small" data-aue-prop="notes" data-aue-type="text" data-aue-label="Good to know">
            {i.notes}
          </p>
        </>
      )}

      <div className="tribe-action">
        <p className="small muted">
          {redeemed
            ? "You're in. You'll find this in your notifications."
            : affordable
              ? `You have ${s.tribePoints.toLocaleString("en-GB")} points.`
              : `You need ${(i.cost - s.tribePoints).toLocaleString("en-GB")} more points.`}
        </p>
        <button
          className={`btn ${redeemed ? "btn-secondary" : "btn-primary"}`}
          disabled={redeemed || !affordable}
          onClick={() => {
            update({ tribePoints: s.tribePoints - i.cost, redeemed: [...s.redeemed, i.id] });
            notify("CUPRA Tribe", `You're in: ${i.title}`);
          }}
        >
          {redeemed ? (
            <>
              <Icon name="check" size={16} /> Done
            </>
          ) : (
            `${label}${i.cost ? ` · ${i.cost} pts` : ""}`
          )}
        </button>
      </div>
    </div>
  );
}
