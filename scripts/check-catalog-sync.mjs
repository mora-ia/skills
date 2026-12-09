#!/usr/bin/env node
// Compares catalog/tools.json with the tools published by the MCP server.
// Usage: node scripts/check-catalog-sync.mjs <file>
//   <file> is a saved `tools/list` JSON response (checks tool ids and input params) or any text with
//   tool ids, such as the server's tool registry source (checks ids only).
//   It is read locally and never committed. Run this whenever the server adds, removes, or changes tools.
//   A tools/list saved with a narrow permission set hides tools; those are reported, not failed.
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { compareCatalog, parseServerTools } from "./lib/catalog-sync.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = process.argv[2] || process.env.MORA_TOOLS_SOURCE;
if (!source) { console.error("Usage: check-catalog-sync.mjs <file>"); process.exit(2); }

const server = parseServerTools(await readFile(source, "utf8"));
const catalog = JSON.parse(await readFile(join(root, "catalog/tools.json"), "utf8")).tools;
const { errors, notes } = compareCatalog(catalog, server);
for (const n of notes) console.log(n);
for (const e of errors) console.error(e);
if (errors.length) process.exit(1);
console.log(`Catalog in sync: ${Object.keys(catalog).length} tool(s)${server.withParams ? ", params checked" : ""}`);
