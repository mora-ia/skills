#!/usr/bin/env node
// Fails when a relevant change has no version bump. Base ref: $BASE_REF or origin/main.
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { checkRepoVersions } from "./lib/versions.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = process.env.BASE_REF || "origin/main";
if (/^0+$/.test(base)) { console.log("No base commit (new branch); skipping version check"); process.exit(0); }

let result;
try {
  result = checkRepoVersions(root, base);
} catch {
  console.error(`Cannot read base ref "${base}". Fetch it (git fetch origin) or set BASE_REF.`);
  process.exit(1);
}
if (result.errors.length) {
  for (const e of result.errors) console.error(`FAIL ${e}`);
  console.error("\nBump the versions (see docs/AUTHORING.md → Versioning).");
  process.exit(1);
}
console.log(`Versions OK against ${base} (${result.changed.length} changed file(s))`);
