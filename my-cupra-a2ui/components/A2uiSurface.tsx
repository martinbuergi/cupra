"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useVehicle } from "@/lib/vehicle";
import { loadRuntime, useCohort, type A2uiAction } from "@/lib/a2ui";

// The site's web pages that the app has its own screens for.
const WEB = /^https:\/\/main--cupra--martinbuergi\.(aem\.(page|live)|(preview|live)\.da\.live)/;
const ROUTES: Record<string, string> = {
  open_tribe: "/tribe",
  open_charging: "/charging",
  open_timers: "/charging/timers",
  open_clima: "/clima",
  open_key: "/key",
  open_health: "/health",
  book_service: "/health",
  open_trips: "/trips",
  open_map: "/map",
  open_alerts: "/alerts",
  enable_notifications: "/profile/notifications",
};

function appRoute(link: string): string | null {
  const path = link.replace(WEB, "");
  if (path === link && !link.startsWith("/")) return null;
  const m = path.match(/^\/[a-z-]+\/tribe(?:\/([a-z0-9-]+))?\/?$/);
  if (m) return m[1] && m[1] !== "index" ? `/tribe/${m[1]}` : "/tribe";
  return null;
}

/** The authored part of a screen: an A2UI surface built from the cohort's screen in Experience Workspace. */
export default function A2uiSurface() {
  const el = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { showToast } = useVehicle();
  const [cohort] = useCohort();
  const [status, setStatus] = useState<"loading" | "ready" | "empty" | "error">("loading");
  const [info, setInfo] = useState("");

  // the latest handlers, without re-rendering the surface when they change
  const act = useRef<(a: A2uiAction) => void>(() => {});
  useEffect(() => {
    act.current = (a) => {
      const link = typeof a.context?.link === "string" ? a.context.link : "";
      const to = link ? appRoute(link) : ROUTES[a.name];
      if (to) router.push(to);
      else if (link) window.open(link, "_blank", "noopener");
      else showToast(`The app handles: ${a.name.replace(/_/g, " ")}`);
    };
  }, [router, showToast]);

  useEffect(() => {
    let alive = true;
    let view: { dispose(): void } | null = null;
    (async () => {
      try {
        const rt = await loadRuntime();
        const s = await rt.screen(cohort);
        if (!alive || !el.current) return;
        setInfo(s.cohort.label);
        if (!s.messages) return setStatus("empty");
        const v = rt.mount(el.current, (a) => act.current(a));
        v.render(s.messages);
        view = v;
        setStatus("ready");
      } catch (e) {
        console.warn("A2UI screen failed", e);
        if (alive) setStatus("error");
      }
    })();
    return () => {
      alive = false;
      view?.dispose();
    };
  }, [cohort]);

  return (
    <section className="a2ui" aria-busy={status === "loading"}>
      <div ref={el} className="a2ui-surface" />
      {status === "loading" && <div className="a2ui-skeleton" aria-label="Loading" />}
      {status === "empty" && <p className="small muted a2ui-note">Nothing published for {info} yet.</p>}
      {status === "error" && <p className="small muted a2ui-note">Couldn’t load this part of the screen.</p>}
      {status === "ready" && <p className="a2ui-tag">A2UI · {info}</p>}
    </section>
  );
}
