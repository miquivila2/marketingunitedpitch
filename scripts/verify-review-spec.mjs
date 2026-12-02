#!/usr/bin/env node
/**
 * Fails when lib/review/spec drifts from lib/review/spec/MANIFEST.json (see lib/review/SPEC.md).
 * The spec is shared with oblivion-design: change it on purpose, then record the change with
 *   node scripts/verify-review-spec.mjs --write
 * and say why in the commit. Runs before every `npm run build`.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "lib/review/spec");
const manifestPath = path.join(dir, "MANIFEST.json");
const FILES = ["layout.ts", "ids.ts", "feedback.ts", "reviewjs.ts", "proposal.ts", "spec.test.ts", "fixtures/ops.layout.json", "../SPEC.md"];

const sha = (f) => createHash("sha256").update(readFileSync(path.join(dir, f))).digest("hex");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

if (process.argv.includes("--write")) {
  manifest.files = Object.fromEntries(FILES.map((f) => [f, sha(f)]));
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`review spec: recorded ${FILES.length} files in MANIFEST.json`);
  process.exit(0);
}

const drift = FILES.filter((f) => manifest.files?.[f] !== sha(f));
const extra = Object.keys(manifest.files ?? {}).filter((f) => !FILES.includes(f));
if (drift.length || extra.length) {
  console.error("review spec drift: lib/review/spec no longer matches its MANIFEST.json.");
  for (const f of drift) console.error(`  changed: ${f}`);
  for (const f of extra) console.error(`  listed but not checked: ${f}`);
  console.error("Change lib/review/SPEC.md first, then run `node scripts/verify-review-spec.mjs --write` and commit both.");
  process.exit(1);
}
console.log(`review spec: ${FILES.length} files match MANIFEST.json (v${manifest.version})`);
