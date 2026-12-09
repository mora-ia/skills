// Regression: the real repo passes the spec check, the Mora lint, and the version policy.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { validate } from "skills-ref";
import { lint } from "../scripts/lib/lint.mjs";
import { checkRepoVersions } from "../scripts/lib/versions.mjs";
import { ROOT } from "./helpers.mjs";

const skills = (await readdir(join(ROOT, "skills"), { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name);

test("every skill passes the Agent Skills spec", async () => {
  for (const name of skills) {
    const problems = await validate(join(ROOT, "skills", name));
    assert.deepEqual(problems ?? [], [], `${name}: ${problems}`);
  }
});

test("repo passes the Mora lint (authoring + public safety)", async () => {
  const { errors } = await lint(ROOT);
  assert.deepEqual(errors, []);
});

test("expected skill set is present", () => {
  assert.deepEqual(skills.sort(), ["leads", "meta", "mora-core", "profile", "properties", "reports", "site", "visits"]);
});

const base = process.env.BASE_REF || "origin/main";
let hasBase = true;
try { execFileSync("git", ["rev-parse", "--verify", base], { cwd: ROOT, stdio: "ignore" }); } catch { hasBase = false; }

test("relevant changes carry version bumps", { skip: !hasBase && `base ref ${base} not available` }, () => {
  const { errors } = checkRepoVersions(ROOT, base);
  assert.deepEqual(errors, []);
});
