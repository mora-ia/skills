// Regression: catalog sync catches tool and input drift between catalog/tools.json and the MCP server.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { compareCatalog, parseServerTools } from "../scripts/lib/catalog-sync.mjs";
import { ROOT } from "./helpers.mjs";

const catalog = JSON.parse(await readFile(join(ROOT, "catalog/tools.json"), "utf8")).tools;

/** tools/list built from the catalog itself, minus reserved tools hidden from a user token. */
function liveList(mutate = (tools) => tools) {
  const tools = Object.entries(catalog)
    .filter(([id]) => id !== "mora.core.credits_refund")
    .map(([name, t]) => ({ name, inputSchema: { type: "object", properties: Object.fromEntries(t.params.map((p) => [p, {}])) } }));
  return JSON.stringify({ jsonrpc: "2.0", id: 1, result: { tools: mutate(tools) } });
}

test("catalog matches a tools/list built from it", () => {
  const { errors, notes } = compareCatalog(catalog, parseServerTools(liveList()));
  assert.deepEqual(errors, []);
  assert.deepEqual(notes, ["not visible in this tools/list (permission or channel): mora.core.credits_refund"]);
});

test("reads the SSE framing of a saved tools/list", () => {
  const parsed = parseServerTools(`event: message\ndata: ${liveList()}`);
  assert.equal(parsed.withParams, true);
  assert.ok(parsed.tools.has("mora.core.leads_list"));
});

test("new server tool is missing from the catalog", () => {
  const list = liveList((tools) => [...tools, { name: "mora.core.tasks_list", inputSchema: { properties: {} } }]);
  assert.deepEqual(compareCatalog(catalog, parseServerTools(list)).errors, ["MISSING in catalog: mora.core.tasks_list"]);
});

test("renamed server param is reported both ways", () => {
  const list = liveList((tools) => tools.map((t) => t.name !== "mora.core.property_photo_from_url" ? t : {
    ...t, inputSchema: { properties: { propertyId: {}, photoUrl: {}, idempotencyKey: {} } },
  }));
  const { errors } = compareCatalog(catalog, parseServerTools(list));
  assert.deepEqual(errors, [
    "mora.core.property_photo_from_url: params missing in catalog: photoUrl",
    "mora.core.property_photo_from_url: params not on server: imageUrl",
  ]);
});

test("plain text with ids checks ids only and fails on a removed tool", () => {
  const ids = Object.keys(catalog).filter((id) => id !== "mora.core.reports_get").join("\n");
  const parsed = parseServerTools(ids);
  assert.equal(parsed.withParams, false);
  assert.deepEqual(compareCatalog(catalog, parsed).errors, ["NOT on server: mora.core.reports_get"]);
});
