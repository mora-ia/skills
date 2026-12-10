// Regression: the repo stays installable as a Claude plugin marketplace, with icons for Claude and ChatGPT.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { ROOT } from "./helpers.mjs";

const market = JSON.parse(await readFile(join(ROOT, ".claude-plugin/marketplace.json"), "utf8"));
const manifest = JSON.parse(await readFile(join(ROOT, ".claude-plugin/plugin.json"), "utf8"));
const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
const entry = market.plugins.find((p) => p.name === "mora");
const skills = (await readdir(join(ROOT, "skills"), { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name);
const exists = async (p) => (await stat(p)).isFile();

test("marketplace publishes the mora plugin from the repo root", () => {
  assert.equal(market.name, "mora");
  assert.ok(entry, "plugin mora missing");
  assert.equal(entry.source, "./");
  assert.equal(manifest.name, "mora");
});

test("marketplace entry declares no component fields (plugin.json is the manifest; skills/ is auto-discovered)", () => {
  for (const key of ["skills", "commands", "agents", "hooks", "strict"]) assert.equal(entry[key], undefined, key);
});

test("marketplace, plugin entry, and plugin.json versions match package.json", () => {
  assert.equal(market.metadata.version, pkg.version);
  assert.equal(entry.version, pkg.version);
  assert.equal(manifest.version, pkg.version);
});

test("plugin ships the Mora connector over HTTPS", () => {
  assert.deepEqual(manifest.mcpServers?.mora, { type: "http", url: "https://api.mora.mobi/v1/mcp" });
});

test("Claude plugin icon exists", async () => {
  assert.match(manifest.icon, /^\.\/assets\/.+\.png$/);
  assert.ok(await exists(join(ROOT, manifest.icon)));
});

test("every skill has ChatGPT icons that exist", async () => {
  for (const name of skills) {
    const yaml = await readFile(join(ROOT, "skills", name, "agents/openai.yaml"), "utf8");
    for (const key of ["icon_small", "icon_large"]) {
      const m = yaml.match(new RegExp(`${key}: "([^"]+)"`));
      assert.ok(m, `${name}: ${key} missing`);
      assert.ok(await exists(join(ROOT, "skills", name, m[1])), `${name}: ${m[1]} missing`);
    }
  }
});
