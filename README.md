# Mora Skills

Agent Skills for **Claude**, **ChatGPT / Codex**, **Gemini**, **Muse (Meta)**, and other Agent Skills hosts, paired with the Mora MCP server.

Open standard: [Agent Skills](https://agentskills.io/specification).

## Connection

| Item | Value |
| --- | --- |
| MCP endpoint | `https://api.mora.mobi/v1/mcp` |
| Port | `443` (HTTPS only) |
| Transport | MCP Streamable HTTP |
| Auth | OAuth 2.1 + PKCE (S256), dynamic client registration, scope `mcp` |
| OAuth discovery | `https://api.mora.mobi/.well-known/oauth-protected-resource` |
| Setup in the webapp | `https://app.mora.mobi/connections/claude` · `/connections/chatgpt` · `/connections/muse` · `/connections/gemini` · `/connections/mcp` (other hosts) |
| Authorization screen | `https://app.mora.mobi/oauth/mcp/consent`, opened by the host during OAuth (computer or phone app); returns straight to the host after **Permitir** |

Details, tool-name aliases, error codes, and permissions: [`mora-core/references/mcp.md`](skills/mora-core/references/mcp.md).

## Packs

| Skill | Pack | Use when |
| --- | --- | --- |
| [`mora-core`](skills/mora-core/SKILL.md) | platform | Connection, tool aliases, idempotency, errors, permissions, voice |
| [`leads`](skills/leads/SKILL.md) | crm | Lead funnel, stages, create/update, interactions, replies |
| [`properties`](skills/properties/SKILL.md) | crm | New listings step by step, developments and units, prices with dependent texts, SEO, public link |
| [`visits`](skills/visits/SKILL.md) | crm | Schedule, reschedule, complete, cancel visits |
| [`meta`](skills/meta/SKILL.md) | marketing | List and create (paused) Meta campaigns |
| [`site`](skills/site/SKILL.md) | marketing | Website page texts and SEO (live on save) |
| [`reports`](skills/reports/SKILL.md) | insights | Sales, funnel, site, and campaign reports |
| [`profile`](skills/profile/SKILL.md) | account | Account, permissions, credits, invoices |

Install **mora-core** with any domain skill (or the whole repo). Each domain skill also works alone.

## Install

1. Connect Mora MCP (OAuth) at `https://api.mora.mobi/v1/mcp`, following the webapp guide for your host.
2. Download a skill folder (or the whole `skills/` directory).
3. Install it in your host:

| Host | Where |
| --- | --- |
| Claude (marketplace) | Add the marketplace `mora-ia/skills` (or `https://github.com/mora-ia/skills`) and install the **mora** plugin, which brings all eight skills and the Mora connector (`https://api.mora.mobi/v1/mcp`; the Mora login opens the first time it is used). In Claude Code: `/plugin marketplace add mora-ia/skills`, then `/plugin install mora@mora` |
| Claude.ai / Claude Desktop | Settings → Capabilities → Skills → Upload (zip of the skill folder), or the marketplace above |
| Claude Code | The marketplace above, or `.claude/skills/<name>/` (project) or `~/.claude/skills/<name>/` |
| ChatGPT / Codex | Skills sidebar, `$skill-installer`, or `.agents/skills/<name>/`. UI metadata: `agents/openai.yaml` |
| Gemini | Gemini reads Agent Skills folders. Add the skill folders to the skills directory (see Google's docs for the path) and connect Mora MCP through `/connections/gemini` |
| Muse (Meta) | Muse reads Agent Skills folders. Add the skill folders to the workspace's skills directory (see Meta's docs for the path) |
| Others (Cursor, etc.) | Any host that supports the Agent Skills format |

## Layout

```text
skills/<name>/
  SKILL.md              # required: frontmatter (routing) + short workflow
  references/           # optional: tools.md, examples.md, loaded on demand
  agents/openai.yaml    # optional: ChatGPT/Codex display metadata
catalog/tools.json      # canonical MCP tool list and owning skill (lint source)
docs/AUTHORING.md       # writing rules and template
scripts/                # spec check, Mora lint, version policy, catalog sync
tests/                  # regression tests (node --test)
CHANGELOG.md            # release notes; one entry per package version
```

## Authoring

Rules, template, and the reasoning behind them: [docs/AUTHORING.md](docs/AUTHORING.md). Short version:

- The description routes: third person, **Use when** with PT + EN trigger words, **Do not use** naming the sibling skill.
- Every domain skill has the same sections: Before you start → Tools → Workflow → Rules → Output → References → Related skills.
- Read → confirm → write → report from the tool result. Never invent IDs, prices, dates, or credits.
- Canonical tool ids (`mora.core.*`), matched on the last segment because hosts rename MCP tools.
- No host-specific syntax in `SKILL.md`; host metadata lives in `agents/`.

### Validate

```bash
npm ci
npm run ci         # spec + lint + regression tests + version check
```

Relevant changes require version bumps (each changed skill, `package.json`, `CHANGELOG.md`); see [Versioning](docs/AUTHORING.md#versioning).

CI runs the same gate on every PR. The lint also blocks secrets, internal hostnames, internal ports, and private auth headers, because this repo is public.

## Security

This repo is public and contains instructions only: no credentials, no internal infrastructure. Access control lives in the Mora API (OAuth per agency, per-tool permissions, rate limits), not in these files. See [SECURITY.md](SECURITY.md).

## Spec fields we use

| Field | Purpose |
| --- | --- |
| `name` / `description` | Discovery (required) |
| `license` | Apache-2.0 |
| `compatibility` | Mora MCP requirement |
| `metadata.author` / `pack` / `version` | Mora packaging |
