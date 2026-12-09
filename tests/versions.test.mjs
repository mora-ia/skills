// Regression: version policy logic.
import { test } from "node:test";
import assert from "node:assert/strict";
import { semverGt, checkVersions } from "../scripts/lib/versions.mjs";

const skill = (v) => `---\nname: x\ndescription: d\nmetadata:\n  version: "${v}"\n---\n# x\n`;
const pkg = (v) => JSON.stringify({ version: v });

function run({ changed, base = {}, current = {} }) {
  return checkVersions({ changed, readBase: (p) => base[p] ?? null, readCurrent: (p) => current[p] ?? null });
}

test("semverGt", () => {
  assert.ok(semverGt("1.0.1", "1.0.0"));
  assert.ok(semverGt("2.0.0", "1.9.9"));
  assert.ok(semverGt("1.10.0", "1.9.0"));
  assert.ok(!semverGt("1.0.0", "1.0.0"));
  assert.ok(!semverGt("1.0", "0.9.0"));
});

const base = { "skills/leads/SKILL.md": skill("1.0.0"), "package.json": pkg("1.0.0") };

test("changed skill without bump fails", () => {
  const errors = run({ changed: ["skills/leads/SKILL.md"], base,
    current: { "skills/leads/SKILL.md": skill("1.0.0"), "package.json": pkg("1.0.1"), "CHANGELOG.md": "## [1.0.1]" } });
  assert.match(errors.join(), /skills\/leads changed/);
});

test("reference change also requires the skill bump", () => {
  const errors = run({ changed: ["skills/leads/references/tools.md"], base,
    current: { "skills/leads/SKILL.md": skill("1.0.0"), "package.json": pkg("1.0.1"), "CHANGELOG.md": "## [1.0.1]" } });
  assert.match(errors.join(), /skills\/leads changed/);
});

test("package version and changelog are required", () => {
  const errors = run({ changed: ["skills/leads/SKILL.md"], base,
    current: { "skills/leads/SKILL.md": skill("1.0.1"), "package.json": pkg("1.0.0"), "CHANGELOG.md": "" } });
  assert.match(errors.join(), /package\.json version/);
  assert.match(errors.join(), /CHANGELOG/);
});

test("fully bumped change passes", () => {
  const errors = run({ changed: ["skills/leads/SKILL.md", "catalog/tools.json"], base,
    current: { "skills/leads/SKILL.md": skill("1.1.0"), "package.json": pkg("1.1.0"), "CHANGELOG.md": "## [1.1.0] - x" } });
  assert.deepEqual(errors, []);
});

test("new skill needs no previous version", () => {
  const errors = run({ changed: ["skills/site/SKILL.md"], base,
    current: { "skills/site/SKILL.md": skill("1.0.0"), "package.json": pkg("1.1.0"), "CHANGELOG.md": "## [1.1.0]" } });
  assert.deepEqual(errors, []);
});

test("docs-only change needs no bump", () => {
  assert.deepEqual(run({ changed: ["README.md", "docs/AUTHORING.md"], base, current: {} }), []);
});
