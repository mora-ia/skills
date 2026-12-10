// Regression: each lint rule still catches the defect it exists for.
import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "../scripts/lib/lint.mjs";
import { fixture } from "./helpers.mjs";

async function expectError(mutate, pattern) {
  const fx = await fixture();
  try {
    assert.deepEqual((await lint(fx.dir)).errors, [], "fixture must start clean");
    await mutate(fx);
    const { errors } = await lint(fx.dir);
    assert.ok(errors.some((e) => pattern.test(e)), `expected ${pattern}, got:\n${errors.join("\n")}`);
  } finally {
    await fx.cleanup();
  }
}

const S = "skills/meta/SKILL.md";

test("description without 'Use when'", () =>
  expectError((fx) => fx.edit(S, "Use when", "Useful if"), /must contain "Use when"/));

test("description without 'Do not use'", () =>
  expectError((fx) => fx.edit(S, "Do not use", "Avoid"), /must contain "Do not use"/));

test("description over 1024 chars", () =>
  expectError((fx) => fx.edit(S, "description: >\n", `description: >\n  ${"x".repeat(1100)}\n`), /description is \d+ chars/));

test("non-semver version", () =>
  expectError(async (fx) => fx.write(S, (await fx.read(S)).replace(/version: "[\d.]+"/, 'version: "2.0"')), /semver/));

test("missing public endpoint in compatibility", () =>
  expectError((fx) => fx.edit(S, "compatibility: Requires Mora MCP (OAuth) at https://api.mora.mobi/v1/mcp", "compatibility: Requires Mora MCP"), /compatibility must name/));

test("missing required section", () =>
  expectError((fx) => fx.edit(S, "## Output\n", "## Results\n"), /missing section "## Output"/));

test("Before you start without idempotencyKey", () =>
  expectError((fx) => fx.edit(S, "Every write needs an `idempotencyKey`", "Every write needs a key"), /must mention idempotencyKey/));

test("SKILL.md body too long", () =>
  expectError(async (fx) => fx.write(S, (await fx.read(S)) + "\nline".repeat(200)), /body is \d+ lines/));

test("unknown tool id", () =>
  expectError(async (fx) => fx.write(S, (await fx.read(S)) + "\nSee `mora.core.made_up_tool`.\n"), /unknown tool mora\.core\.made_up_tool/));

test("owned tool missing from Tools table", () =>
  expectError((fx) => fx.edit(S, "| `mora.core.meta_campaigns_list` | read |", "| meta list | read |"), /owned tool mora\.core\.meta_campaigns_list missing/));

test("write tool not covered in Workflow", () =>
  expectError(async (fx) => {
    const s = await fx.read(S);
    const [head, rest] = s.split("## Workflow\n");
    const [, tail] = rest.split("\n## Rules\n");
    await fx.write(S, `${head}## Workflow\n\n1. Confirm and list.\n\n## Rules\n${tail}`);
  }, /write tool mora\.core\.meta_campaign_create not covered/));

test("write workflow without confirmation", () =>
  expectError(async (fx) => fx.write(S, (await fx.read(S)).replace(/confirm/gi, "check")), /no confirmation step/));

test("reserved tool used as an instruction", () =>
  expectError(async (fx) => fx.write("skills/leads/references/examples.md",
    (await fx.read("skills/leads/references/examples.md")) + "\nThen call `mora.core.credits_spend` with 1 unit.\n"), /reserved tool mora\.core\.credits_spend used/));

test("broken relative link", () =>
  expectError((fx) => fx.edit(S, "(references/examples.md)", "(references/missing.md)"), /broken link references\/missing\.md/));

test("missing agents/openai.yaml field", () =>
  expectError((fx) => fx.write("skills/meta/agents/openai.yaml", "interface:\n  display_name: Mora Meta\n"), /missing interface\.short_description/));

test("catalog tool not documented anywhere", () =>
  expectError(async (fx) => {
    const c = JSON.parse(await fx.read("catalog/tools.json"));
    c.tools["mora.core.ghost_tool"] = { owner: "leads", kind: "read" };
    await fx.write("catalog/tools.json", JSON.stringify(c));
  }, /mora\.core\.ghost_tool/));

// Public-safety probes are assembled at runtime so this file never contains them literally.
const probes = {
  "internal project name": ["co" + "re-api", /internal term/],
  "internal host": ["http://local" + "host:3000", /internal term/],
  "internal port": ["api:" + "10000", /internal term/],
  "private auth header": ["X-Api" + "-Key: abc", /internal term/],
  "secret key": ["sk-" + "a".repeat(24), /API secret key/],
  "credential assignment": ["api_" + "key = 'abcd1234efgh'", /credential assignment/],
  "private key block": ["-----BEGIN RSA PRIV" + "ATE KEY-----", /private key/],
};
for (const [label, [text, re]] of Object.entries(probes)) {
  test(`public safety blocks ${label}`, () =>
    expectError((fx) => fx.write("NOTES.md", `${text}\n`), re));
}

// Params: skills name only inputs the live MCP schema accepts (catalog/tools.json → params).
const C = "catalog/tools.json";

test("unknown camelCase param in a skill", () =>
  expectError((fx) => fx.edit("skills/properties/references/tools.md", "`imageUrl`", "`photoUrl`"), /unknown param or field `photoUrl`/));

test("param named on the wrong tool", () =>
  expectError((fx) => fx.edit("skills/properties/references/tools.md", "| `mora.core.property_photo_from_url` | Add a photo | `propertyId`, `imageUrl`", "| `mora.core.property_photo_from_url` | Add a photo | `propertyId`, `expectedRevision`"),
    /`expectedRevision` is not an input of mora\.core\.property_photo_from_url/));

test("renamed param in key: value form", () =>
  expectError((fx) => fx.edit("skills/visits/references/examples.md", "`scheduledAt: ", "`scheduledFor: "), /unknown param or field `scheduledFor`/));

test("response field outside the fields allowlist", () =>
  expectError(async (fx) => {
    const doc = JSON.parse(await fx.read(C));
    doc.fields = doc.fields.filter((f) => f !== "targetDays");
    await fx.write(C, JSON.stringify(doc));
  }, /unknown param or field `targetDays`/));

test("catalog tool without params", () =>
  expectError(async (fx) => {
    const doc = JSON.parse(await fx.read(C));
    delete doc.tools["mora.core.lead_get"].params;
    await fx.write(C, JSON.stringify(doc));
  }, /mora\.core\.lead_get needs params/));
