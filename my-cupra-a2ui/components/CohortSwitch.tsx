"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { loadRuntime, useCohort, type Cohort } from "@/lib/a2ui";

/** Demo only: in a real app the cohort comes from the user's profile or the edge, not a switch. */
export default function CohortSwitch() {
  const [key, setKey] = useCohort();
  const [cohorts, setCohorts] = useState<Cohort[]>([]);

  useEffect(() => {
    let alive = true;
    loadRuntime()
      .then((rt) => rt.settings())
      .then((s) => alive && setCohorts(s.cohorts))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!cohorts.length) return null;
  const active = cohorts.find((c) => c.key === key)?.key ?? cohorts[0].key;

  return (
    <>
      <h2 className="section-title">Home screen for (demo)</h2>
      <div className="card" role="radiogroup" aria-label="Cohort">
        {cohorts.map((c) => (
          <button
            key={c.key}
            className="row"
            role="radio"
            aria-checked={c.key === active}
            onClick={() => setKey(c.key)}
            style={{ width: "100%", textAlign: "left" }}
          >
            <span className="row-icon">
              <Icon name={c.key === active ? "check" : "user"} />
            </span>
            <span className="row-text">
              <span className="row-title">{c.label}</span>
              {c.rule && <span className="row-sub">{c.rule}</span>}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
