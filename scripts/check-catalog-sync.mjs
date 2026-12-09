#!/usr/bin/env node
// Compares catalog/tools.json with the tool ids published by the MCP server.
// Usage: node scripts/check-catalog-sync.mjs <file-with-tool-ids>
//   The file can be the server's tool registry source or a saved `tools/list` response.
//   It is read locally and never committed. Run this whenever the server adds or removes tools.
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = process.argv[2] || process.env.MORA_TOOLS_SOURCE;
if (!source) { console.error("Usage: check-catalog-sync.mjs <file-with-tool-ids>"); process.exit(2); }

const server = new Set((await readFile(source, "utf8")).match(/mora\.core\.[a-z0-9_]+/g) ?? []);
const catalog = new Set(Object.keys(JSON.parse(await readFile(join(root, "catalog/tools.json"), "utf8")).tools));
const missing = [...server].filter((t) => !catalog.has(t)).sort();
const stale = [...catalog].filter((t) => !server.has(t)).sort();
for (const t of missing) console.error(`MISSING in catalog: ${t}`);
for (const t of stale) console.error(`NOT on server: ${t}`);
if (missing.length || stale.length) process.exit(1);
console.log(`Catalog in sync: ${catalog.size} tool(s)`);
