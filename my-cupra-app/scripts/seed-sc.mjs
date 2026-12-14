#!/usr/bin/env node
// Puts the app's structured content into Experience Workspace (DA) so SC Studio can edit it.
//
//   node scripts/seed-sc.mjs                      dry run: lists what it would write
//   node scripts/seed-sc.mjs --apply              saves models, writes and publishes records
//   node scripts/seed-sc.mjs --apply --build-index  also builds the query indexes (once per site)
//
// Models:  sc-setup/schemas/<name>.schema.json -> /<org>/<site>/.da/forms/schemas/<name>.html
// Records: sc-setup/records/<folder>/<slug>.json -> <SC_ROOT>/<folder>/<slug> (previewed and published)
// Re-running overwrites records with the files here, so it would replace authors' edits.
//
// Token: DA_TOKEN, or ~/.aem/da-token.json from `npx github:adobe-rnd/da-auth-helper token`.
// Env: NEXT_PUBLIC_SC_SITE (default martinbuergi/cupra), NEXT_PUBLIC_SC_ROOT (default /omnichannel/app)
import { readFile, readdir } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [ORG, SITE] = (process.env.NEXT_PUBLIC_SC_SITE || "martinbuergi/cupra").split("/");
const ROOT = (process.env.NEXT_PUBLIC_SC_ROOT || "/omnichannel/app").replace(/\/+$/, "");
const SETUP = join(dirname(fileURLToPath(import.meta.url)), "../sc-setup");
const APPLY = process.argv.includes("--apply");
const BUILD_INDEX = process.argv.includes("--build-index");
let failures = 0;

async function token() {
  if (process.env.DA_TOKEN) return process.env.DA_TOKEN;
  const saved = JSON.parse(await readFile(join(homedir(), ".aem/da-token.json"), "utf8").catch(() => "{}"));
  const t = saved.access_token || saved.token;
  if (!t) throw new Error("No token. Run: npx github:adobe-rnd/da-auth-helper token");
  return t;
}

async function send(label, url, init) {
  if (!APPLY) return console.log(`would ${init.method} ${url}`);
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(30000) });
  console.log(`${res.ok ? "ok  " : "FAIL"} ${res.status} ${label}${res.ok ? "" : ` ${res.headers.get("x-error") ?? ""}`}`);
  if (res.status === 401) throw new Error("Token expired. Refresh it and run again.");
  if (!res.ok) failures += 1;
}

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function main() {
  const auth = { Authorization: `Bearer ${APPLY ? await token() : "-"}` };
  const models = [];
  for (const file of (await readdir(join(SETUP, "schemas"))).filter((f) => f.endsWith(".schema.json"))) {
    const name = basename(file, ".schema.json");
    const json = JSON.stringify(JSON.parse(await readFile(join(SETUP, "schemas", file), "utf8")), null, 2);
    const body = new FormData();
    body.append("data", new Blob([`<body><header></header><main><div><pre><code>${escape(json)}</code></pre></div></main><footer></footer></body>`], { type: "text/html" }));
    await send(`model ${name}`, `https://admin.da.live/source/${ORG}/${SITE}/.da/forms/schemas/${name}.html`, { method: "POST", headers: auth, body });
    models.push(name);
  }
  const folders = await readdir(join(SETUP, "records"), { withFileTypes: true });
  for (const folder of folders.filter((d) => d.isDirectory()).map((d) => d.name)) {
    for (const file of (await readdir(join(SETUP, "records", folder))).filter((f) => f.endsWith(".json"))) {
      const doc = JSON.parse(await readFile(join(SETUP, "records", folder, file), "utf8"));
      if (!models.includes(doc.metadata?.schemaName)) throw new Error(`${folder}/${file}: unknown model ${doc.metadata?.schemaName}`);
      const url = `https://sc-api.adobeaem.workers.dev/source/${ORG}/${SITE}${ROOT}/${folder}/${file}`;
      await send(`record ${folder}/${file}`, url, { method: "PUT", headers: { ...auth, "Content-Type": "application/json" }, body: JSON.stringify(doc) });
      await send(`publish ${folder}/${file}`, url, { method: "POST", headers: auth });
    }
  }
  if (BUILD_INDEX) {
    // Publishing takes a moment to reach the live tier; an index built right away comes back empty.
    if (APPLY) await new Promise((r) => setTimeout(r, 10000));
    for (const tier of ["preview", "live"]) {
      await send(`index ${tier}`, `https://sc-api.adobeaem.workers.dev/${tier}/${ORG}/${SITE}/query.json`, { method: "POST", headers: auth });
    }
  }
  if (!APPLY) console.log("\nDry run. Add --apply to write (and --build-index the first time).");
  if (failures) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
