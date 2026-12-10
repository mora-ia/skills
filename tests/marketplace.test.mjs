// Regression: the repo stays installable as a Claude plugin marketplace.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT } from "./helpers.mjs";

const market = JSON.parse(await readFile(join(ROOT, ".claude-plugin/marketplace.json"), "utf8"));
const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
const plugin = market.plugins.find((p) => p.name === "mora");

test("marketplace publishes the mora plugin from the repo root", () => {
  assert.equal(market.name, "mora");
  assert.ok(plugin, "plugin mora missing");
  assert.equal(plugin.source, "./");
});

test("marketplace and plugin versions match package.json", () => {
  assert.equal(market.metadata.version, pkg.version);
  assert.equal(plugin.version, pkg.version);
});

test("plugin lists every skill folder", async () => {
  const folders = (await readdir(join(ROOT, "skills"), { withFileTypes: true }))
    .filter((e) => e.isDirectory())
    .map((e) => `./skills/${e.name}`)
    .sort();
  assert.deepEqual([...plugin.skills].sort(), folders);
});
