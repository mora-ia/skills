// Regression: the ChatGPT/Codex plugin manifest stays valid for the release workflow and OpenAI's limits.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { ROOT } from "./helpers.mjs";

const manifest = JSON.parse(await readFile(join(ROOT, ".codex-plugin/plugin.json"), "utf8"));
const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
const ui = manifest.interface;

test("identity: kebab-case name, semver version equal to the package", () => {
  assert.match(manifest.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.ok(manifest.name.length <= 64);
  assert.equal(manifest.version, pkg.version);
  assert.ok(manifest.description.length <= 4000);
  assert.ok(manifest.author?.name);
});

test("skills folder and app link match what the release workflow expects", () => {
  assert.ok(["./skills", "./skills/"].includes(manifest.skills));
  if (manifest.apps) assert.equal(manifest.apps, "./.app.json");
});

test("interface respects OpenAI listing limits", () => {
  assert.ok(ui.displayName.length <= 30);
  assert.ok(ui.shortDescription.length <= 30);
  assert.ok(ui.longDescription.length <= 4000);
  assert.ok(ui.developerName.length <= 80);
  assert.ok(Array.isArray(ui.capabilities));
  assert.ok(ui.defaultPrompt.length <= 3);
  for (const p of ui.defaultPrompt) assert.ok(p.length <= 128, p);
  assert.match(ui.brandColor, /^#[0-9A-Fa-f]{6}$/);
});

test("icons exist inside the repo with ./ paths", async () => {
  for (const key of ["logo", "composerIcon", "logoDark", "composerIconDark"]) {
    if (!ui[key]) continue;
    assert.match(ui[key], /^\.\/(?!.*\.\.)/);
    assert.ok((await stat(join(ROOT, ui[key]))).isFile(), ui[key]);
  }
});

test("release workflow pins actions by SHA and only reads the repo", async () => {
  const wf = await readFile(join(ROOT, ".github/workflows/release-mora-plugin.yml"), "utf8");
  assert.match(wf, /permissions:\n  contents: read/);
  for (const m of wf.matchAll(/uses: (\S+)/g)) assert.match(m[1], /@[0-9a-f]{40}$/, m[1]);
  // GitHub would wrap the plugin ZIP in a second ZIP, which ChatGPT rejects.
  assert.match(wf, /archive: false/);
});
