#!/usr/bin/env node
// CLI for scripts/lib/lint.mjs.
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { lint } from "./lib/lint.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { errors, skills, tools } = await lint(root);
if (errors.length) {
  for (const e of errors) console.error(`FAIL ${e}`);
  console.error(`\n${errors.length} lint error(s)`);
  process.exit(1);
}
console.log(`Linted ${skills.length} skill(s), ${tools} tool(s)`);
