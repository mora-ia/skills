---
name: meta
description: >
  Lists the agency's Meta (Facebook/Instagram) ad campaigns and creates new
  campaigns in paused state via Mora MCP. Use when the user mentions Meta Ads,
  Facebook Ads, Instagram Ads, campanha, campanhas, anúncio pago, impulsionar, or the Meta
  ad account. Do not use for organic leads (leads), listings (properties),
  campaign results over a period (reports), or credits and permissions
  (profile).
license: Apache-2.0
compatibility: Requires Mora MCP (OAuth) at https://api.mora.mobi/v1/mcp over HTTPS (443) and a Meta account linked in the Mora webapp. Follows mora-core rules.
metadata:
  author: mora-ia
  pack: marketing
  version: "2.0.1"
---

# Mora Meta campaigns

Help a broker see their Meta campaigns and create new ones. New campaigns are created **paused** (housing category, lead objective); nothing is spent until someone activates the campaign in Meta.

## Before you start

- Needs Mora MCP at `https://api.mora.mobi/v1/mcp` (HTTPS, port 443). Tools are named `mora.core.<tool>`; your host may show `mora_core_<tool>` or `mcp__mora__<tool>`, so match on the last segment.
- If no Mora tools are available, stop and send the user to `https://app.mora.mobi/connections/claude`, `/connections/chatgpt`, `/connections/muse`, or `/connections/mcp`. Do not answer from memory.
- Every write needs an `idempotencyKey`: one new UUID per confirmed intent, reused only when retrying that same call.
- If the `mora-core` skill is installed, its rules apply. The essentials are repeated here.
- If Meta is not linked, send the user to `https://app.mora.mobi/connections/meta`.

## Tools

| Tool | Type | Use for |
| --- | --- | --- |
| `mora.core.meta_campaigns_list` | read | Synced campaigns: id, name, status. No insights or ROI. |
| `mora.core.meta_campaign_create` | write | Create a paused campaign; needs `agency.manage` |

## Workflow

1. **List first**: `meta_campaigns_list` (`limit` 1–20, `cursor`). If Meta is not linked, stop and point to the connection route.
2. **Create only on explicit intent.** Suggesting a campaign is fine; creating one unprompted is not.
3. **Inputs**: `name` (2–80 characters) and `adAccountId` of a synced ad account. If you do not have the ad account id from a tool result, ask the user; do not guess.
4. **Confirm**: "Criar a campanha **Apto Rua Harmonia – Leads** (pausada) na conta **X**. Confirma?"
5. **Write**: `meta_campaign_create` with a new `idempotencyKey`. On `forbidden`, say `agency.manage` is required.
6. **Report** name, id, and status from the result, and remind the user the campaign is paused. Budget, audience, and activation are set in Meta Ads Manager.

## Rules

- Campaign and ad account IDs come only from tool results or the user.
- Do not invent or predict metrics (reach, leads, cost per lead). For campaign results, use the `reports` skill.
- Check the list before creating to avoid duplicates.

## Output

- Lists: name, status, id.
- After create: one line with name, id, and status (paused).

## References

- Worked examples: [references/examples.md](references/examples.md)

## Related skills

- Campaign performance → `reports`
- Permissions → `profile`
- Leads that came from a campaign → `leads`
