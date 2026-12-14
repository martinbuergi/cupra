import { SC_ROOT, SC_SITE } from "@/lib/sc-config";
import { fallback } from "@/lib/tribe";
import TribeItem from "./TribeItem";

// Static export (Cloudflare) needs every slug at build time: the fallback items plus the
// records published in the live index. Records added later need a rebuild to get a page.
export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = new Set(fallback.map((i) => i.slug));
  try {
    const [org, site] = SC_SITE.split("/");
    const res = await fetch(
      `https://sc-api.adobeaem.workers.dev/live/${org}/${site}/query.json?q=schemaName:cupra-tribe-item&limit=200`,
      { signal: AbortSignal.timeout(10000) },
    );
    const index = (await res.json()) as { data?: { path?: string }[] };
    for (const r of index.data ?? []) {
      if (r.path?.startsWith(`${SC_ROOT}/`)) slugs.add(r.path.split("/").pop()!);
    }
  } catch {
    // Offline build: fallback slugs only.
  }
  return [...slugs].map((slug) => ({ slug }));
}

export default function Page() {
  return <TribeItem />;
}
