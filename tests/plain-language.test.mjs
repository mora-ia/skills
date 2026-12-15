// Regression: users (brokers) never see technical language, in any host.
// Muse and other hosts may load a single skill, so every skill carries the rule itself.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { parseSkill, section } from "../scripts/lib/lint.mjs";
import { ROOT } from "./helpers.mjs";

const names = (await readdir(join(ROOT, "skills"), { withFileTypes: true }))
  .filter((d) => d.isDirectory())
  .map((d) => d.name);
const load = async (n) => parseSkill(await readFile(join(ROOT, "skills", n, "SKILL.md"), "utf8"));

test("mora-core states the plain-language rule before anything else", async () => {
  const { body } = await load("mora-core");
  const rule = body.indexOf("Talking to the user comes first");
  assert.ok(rule > 0, "rule missing");
  assert.ok(rule < body.indexOf("## 1. Connect"), "rule must come before the first section");
  assert.match(body, /comes first, in every AI host \(Claude, ChatGPT, Gemini, Muse, or any other\)/);
  assert.match(body, /raw error, translate it; never paste it/);
});

for (const n of names.filter((n) => n !== "mora-core")) {
  test(`${n}: has its own plain-language section`, async () => {
    const s = section((await load(n)).body, "Talking to the user");
    assert.ok(s, "missing '## Talking to the user'");
    for (const term of [/tool names/, /field names/, /IDs/, /error codes/, /permission codes/, /narrate tool calls/, /every AI host \(Claude, ChatGPT, Gemini, Muse/]) {
      assert.match(s, term);
    }
  });

  test(`${n}: output never lists IDs, paths, or permission codes`, async () => {
    const { body } = await load(n);
    const out = section(body, "Output");
    assert.ok(out, "missing Output");
    assert.doesNotMatch(out, /\bids?\b|\bpath\b/i);
    assert.doesNotMatch(body, /say `[a-z]+\.[a-z]+` is required/i);
    assert.doesNotMatch(body, /name the missing permission/i);
  });
}

test("permission table gives a user-facing name for every permission", async () => {
  const mcp = await readFile(join(ROOT, "skills/mora-core/references/mcp.md"), "utf8");
  const rows = section(mcp, "Permissions").split("\n").filter((l) => /^\| `[a-z]+\.[a-z]+`/.test(l));
  assert.ok(rows.length >= 9);
  for (const r of rows) assert.ok(r.split("|")[2].trim().length > 3, `no plain name: ${r}`);
});

test("mora-core explains connecting: no login for the user, setup on a computer, per-host steps", async () => {
  const { body } = await load("mora-core");
  assert.match(body, /cannot open the Mora login/);
  assert.match(body, /Never ask for their Mora password, a code, or a token/);
  assert.match(body, /on a computer/);
  const mcp = await readFile(join(ROOT, "skills/mora-core/references/mcp.md"), "utf8");
  const s = section(mcp, "Connecting from each host");
  for (const host of ["Claude", "ChatGPT", "Muse", "Gemini"]) assert.match(s, new RegExp(`\\| ${host}`));
  assert.match(s, /chatgpt\.com\/plugins/);
  assert.match(s, /Add custom MCP server/);
  assert.match(s, /Team and Enterprise/);
});

test("mora-core sets a phone-friendly conversation flow for every skill", async () => {
  const voice = await readFile(join(ROOT, "skills/mora-core/references/voice.md"), "utf8");
  const s = section(voice, "Conversation flow with the user");
  assert.ok(s, "missing Conversation flow with the user");
  for (const term of [/Work first, ask last/, /one message/, /At most 5 questions/, /Suggest an answer/, /Accept short answers/, /phone screen/, /Confirm in one word/, /at most 2 concrete next steps/]) {
    assert.match(s, term);
  }
});

for (const n of names.filter((n) => n !== "mora-core")) {
  test(`${n}: carries the phone-friendly conversation flow`, async () => {
    const s = section((await load(n)).body, "Talking to the user");
    assert.match(s, /one numbered message \(at most 5 questions/);
    assert.match(s, /at most 2 next steps/);
  });
}
