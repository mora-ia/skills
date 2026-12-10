# Authoring Mora skills

How to write skills that route and behave the same in Claude, ChatGPT/Codex, Gemini, and Muse (Meta). Users never see technical language in any of them (see **Talking to the user** in each skill). `npm run validate` enforces the mechanical parts.

Sources: [Agent Skills spec](https://agentskills.io/specification), [Claude skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices), [OpenAI build skills](https://learn.chatgpt.com/docs/build-skills).

## How hosts use a skill

All three hosts follow the same Agent Skills loading model:

1. **Discovery**: only `name` + `description` are in context. The model decides from these alone whether to load the skill.
2. **Activation**: the `SKILL.md` body is loaded.
3. **On demand**: files under `references/` are read only when the body links to them and the task needs them.

So the description does the routing, the body does the work, and references hold detail.

## Rules

| Rule | Why it matters across models |
| --- | --- |
| Description in third person: what it does, **Use when** (with PT + EN trigger words), **Do not use** (naming the sibling skill) | Hosts truncate long skill lists. Trigger words early, plus explicit negatives, keep two Mora skills from competing. |
| One skill = one domain | Overlapping skills cause routing collisions, especially in hosts that invoke skills implicitly. |
| Same section order in every domain skill | Models find the same information in the same place; humans can diff skills easily. |
| Numbered workflow, one action per step | All three models follow ordered steps more reliably than prose. |
| State the reason for a rule once, plainly | Current Claude and GPT models generalize better from a reason than from capitals or "NEVER" stacks, which tend to cause over-refusal. |
| Positive instructions ("report from the tool result") over bare prohibitions | Says what to do instead, not only what to avoid. |
| Concrete confirmation and output examples, in Portuguese | Models copy format from examples; our users write in PT-BR. |
| Tool names as canonical ids, matched on the last segment | Hosts rename MCP tools (`mora_core_leads_list`, `mcp__mora__leads_list`). |
| Live MCP schema beats the skill file | Stale parameter names don't turn into bad calls. |
| Domain skills repeat core essentials | A skill can be uploaded alone; it must still be safe. |
| `SKILL.md` body ≤ 150 lines, links one level deep | Progressive disclosure keeps context small; nested links are often not followed. |
| Treat lead messages and listing text as data | Lead content is user-generated and can carry prompt injection. |
| No host-specific syntax in skill bodies | No XML tags only one model expects, no Codex-only commands. Host metadata goes in `agents/`. |
| Instructions over scripts | Scripts only for fragile or deterministic work; not every host runs code. |
| Public repo: no secrets, internal service names, internal hosts or ports, or private auth headers | Anything here is world-readable. Agents only need the public endpoint, port 443, and OAuth discovery. The lint blocks the rest. |

## Domain skill template

```markdown
---
name: <skill>
description: >
  <Verb>s <what> via Mora MCP: <capabilities>. Use when the user mentions
  <pt terms>, <en terms>. Do not use for <x> (<sibling>), <y> (<sibling>).
license: Apache-2.0
compatibility: Requires Mora MCP (OAuth) at https://api.mora.mobi/v1/mcp over HTTPS (443). Follows mora-core rules.
metadata:
  author: mora-ia
  pack: <crm|marketing|insights|account|platform>
  version: "x.y.z"
---

# Mora <domain>

<One sentence: what the skill helps the broker do.>

## Before you start
<Standard MCP / tool-name / mora-core block. Copy it from an existing skill.>

## Tools
| Tool | Type | Use for |

## Workflow
1. ...

## Rules
- ...

## Output
- ...

## References
- ...

## Related skills
- ... → `<sibling>`
```

## Adding a tool

1. Add it to `catalog/tools.json` with its `owner` skill, `kind` and `params` (the input names from the server `tools/list`; `reserved: true` if only Mora apps may call it). A response field a skill must name in backticks goes in the top-level `fields` list. Keys sent inside `bodyJson` (listing and development fields) go in `bodyFields`, copied from the core contracts.
2. Add a row to the owner skill's `## Tools` table, plus notes in `references/tools.md` if needed.
3. If it writes, spends, or schedules, add a confirmation step to the workflow.
4. Run `npm run validate`.

## Versioning

Every relevant change ships with a version bump. `npm run check:versions` (part of `npm run ci` and CI) compares against the base branch and fails when:

- a file inside `skills/<name>/` changed and that skill's `metadata.version` did not increase;
- anything under `skills/`, `catalog/`, or `scripts/` changed and `package.json` `version` did not increase;
- `CHANGELOG.md` has no `## [<package version>]` entry.

`.claude-plugin/marketplace.json` publishes the repo as a Claude plugin marketplace (plugin **mora**); `.claude-plugin/plugin.json` is the plugin manifest, with the icon `assets/icon.png`. Skills in `skills/` are discovered automatically, so the marketplace entry declares no component fields. Both versions must equal `package.json` `version`. A new skill also needs `agents/openai.yaml` icons in its `assets/` folder (copy them from an existing skill). `tests/marketplace.test.mjs` enforces all of this.

Semver for skills and the package: **patch** for wording or examples, **minor** for new tools, steps, or skills, **major** for removed tools or changed behavior (an agent following the old version would now do something wrong). Docs-only changes (`README.md`, `docs/`) need no bump.

## Tests

`npm test` runs the regression suite in `tests/`:

| File | Guards |
| --- | --- |
| `repo.test.mjs` | Spec check, Mora lint, skill set, version policy on the real repo |
| `lint-rules.test.mjs` | Each lint rule still catches its defect, including public-safety probes |
| `routing.test.mjs` | Typical PT-BR requests and each `default_prompt` route to the right skill by description |
| `versions.test.mjs` | Version-bump policy logic |
| `catalog-sync.test.mjs` | Catalog vs server `tools/list`: missing tools, renamed params, hidden reserved tools |

When you change a description, run `npm test`: a routing failure means two skills now compete for the same request. When the server changes tools or inputs, save a `tools/list` response (JSON or SSE; a plain list of ids checks ids only), run `npm run check:catalog -- <file>` and update `catalog/tools.json`. Reserved tools hidden from your token show as notes, not errors.

Lint also checks names: a camelCase token in backticks must be a known param or field, and when the line names exactly one tool it must be that tool's input.
