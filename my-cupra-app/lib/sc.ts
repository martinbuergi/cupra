"use client";

// Structured content (Experience Workspace records) for SC Studio, read in the browser.
// Records list from the sc-api query index, then each is re-read from da-sc so a fresh
// publish shows before the index catches up. Both endpoints allow any origin (CORS *).
// Never POST to query.json: that rebuilds the index (scripts/seed-sc.mjs --build-index does it once).

import { useEffect, useState } from "react";
import { SC_ROOT, SC_SITE } from "./sc-config";

const [ORG, SITE] = SC_SITE.split("/");
const SC_API = "https://sc-api.adobeaem.workers.dev";
const DA_SC = "https://da-sc.adobeaem.workers.dev";
const TIER_KEY = "my-cupra-sc-tier";

export type Tier = "live" | "preview";

export interface ScRecord {
  path: string;
  metadata?: { schemaName?: string; title?: string };
  data?: Record<string, unknown>;
}

/** SC Studio opens the app with ?tier=preview; keep it for in-app navigation, which drops the query. */
export function currentTier(): Tier {
  const q = new URLSearchParams(window.location.search).get("tier");
  if (q === "preview" || q === "live") sessionStorage.setItem(TIER_KEY, q);
  return sessionStorage.getItem(TIER_KEY) === "preview" ? "preview" : "live";
}

async function getJson<T>(url: string): Promise<T | null> {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
  return res.ok ? ((await res.json()) as T) : null;
}

export async function listRecords(schema: string, tier: Tier): Promise<ScRecord[]> {
  const url = new URL(`${SC_API}/${tier}/${ORG}/${SITE}/query.json`);
  url.searchParams.set("q", `schemaName:${schema}`);
  url.searchParams.set("limit", "200");
  const index = await getJson<{ data?: ScRecord[] }>(url.href);
  const hits = (index?.data ?? []).filter(
    (r) => r.metadata?.schemaName === schema && typeof r.path === "string" && r.path.startsWith(`${SC_ROOT}/`),
  );
  const fresh = await Promise.all(
    hits.map(async (r) => {
      const doc = await getJson<Omit<ScRecord, "path">>(
        `${DA_SC}/${tier}/${ORG}/${SITE}${r.path.split("/").map(encodeURIComponent).join("/")}`,
      ).catch(() => r);
      return doc ? { ...doc, path: r.path } : null; // 404 from da-sc: not published on this tier
    }),
  );
  return fresh.filter((r): r is ScRecord => r !== null);
}

const STUDIO_ORIGIN = /^https:\/\/[a-z0-9-]+--sc-studio--aemxsc\.(preview\.da\.live|aem\.(page|live))$/;

/**
 * Records of one schema mapped to view items, or `fallback` when the site has none
 * (or is unreachable). Applies SC Studio's live drafts: the visual editor's bridge
 * ("sc:draft" window event) and SC Editor's channel preview ("structured-content" message).
 */
export function useRecords<T extends { path?: string }>(
  schema: string,
  toItem: (r: ScRecord) => T | null,
  fallback: T[],
): T[] {
  const [records, setRecords] = useState<ScRecord[] | null>(null);

  useEffect(() => {
    let alive = true;
    listRecords(schema, currentTier())
      .then((r) => alive && setRecords(r))
      .catch(() => alive && setRecords([]));

    const applyDraft = (path: unknown, data: unknown) => {
      if (typeof path !== "string" || !data || typeof data !== "object") return;
      setRecords((rs) => rs?.map((r) => (r.path === path ? { ...r, data: data as Record<string, unknown> } : r)) ?? rs);
    };
    const onBridge = (e: Event) => {
      const d = (e as CustomEvent).detail;
      applyDraft(d?.path, d?.data);
    };
    const onMessage = (e: MessageEvent) => {
      const m = e.data;
      if (e.source !== window.parent || !STUDIO_ORIGIN.test(e.origin)) return;
      if (m?.type !== "structured-content" || m.org !== ORG || m.site !== SITE) return;
      applyDraft(m.path, m.data);
    };
    window.addEventListener("sc:draft", onBridge);
    window.addEventListener("message", onMessage);
    if (window.parent !== window) window.parent.postMessage({ type: "structured-content-ready" }, "*");
    return () => {
      alive = false;
      window.removeEventListener("sc:draft", onBridge);
      window.removeEventListener("message", onMessage);
    };
  }, [schema]);

  const items = (records ?? []).map(toItem).filter((i): i is T => i !== null);
  return items.length ? items : fallback;
}

export const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
export const num = (v: unknown): number => (typeof v === "number" ? v : Number(v) || 0);
