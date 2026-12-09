---
name: profile
description: >
  Reads the Mora account via Mora MCP: agency and signed-in user, effective
  permissions, AI credit balance, subscription and open invoices, registered
  GPT plugins, and external MCP servers. Use when the user asks who is signed
  in, which agency or plan, permissões, créditos de IA, saldo, assinatura,
  fatura, boleto, or why an action was denied. Do not use for lead, listing,
  or visit changes (leads, properties, visits), Meta campaigns (meta), or
  sales and funnel reports (reports).
license: Apache-2.0
compatibility: Requires Mora MCP (OAuth) at https://api.mora.mobi/v1/mcp over HTTPS (443). Follows mora-core rules.
metadata:
  author: mora-ia
  pack: account
  version: "2.0.1"
---

# Mora profile and account

Answer account questions from live data, and explain permission or credit errors raised by other skills. This skill only reads.

## Before you start

- Needs Mora MCP at `https://api.mora.mobi/v1/mcp` (HTTPS, port 443). Tools are named `mora.core.<tool>`; your host may show `mora_core_<tool>` or `mcp__mora__<tool>`, so match on the last segment.
- If no Mora tools are available, stop and send the user to `https://app.mora.mobi/connections/claude`, `/connections/chatgpt`, `/connections/muse`, or `/connections/mcp`. Do not answer from memory.
- Every write needs an `idempotencyKey`: one new UUID per confirmed intent, reused only when retrying that same call.
- If the `mora-core` skill is installed, its rules apply. The essentials are repeated here.

## Tools

| Tool | Type | Use for |
| --- | --- | --- |
| `mora.core.profile_get` | read | Agency, user and role, effective permissions, billing access, quota, connected MCP count |
| `mora.core.quota_get` | read | AI credits: granted, used, remaining (daily, monthly, pack) |
| `mora.core.billing_get` | read | Subscription and open invoices with payment link; needs `finance.view` |
| `mora.core.plugins_list` | read | GPT plugins registered for the agency |
| `mora.core.mcps_list` | read | Enabled external MCP servers (URL and metadata only) |

## Workflow

1. **Who / which agency / permissions**: `profile_get`; answer only what was asked.
2. **Credits**: `quota_get`; report remaining daily, monthly, and pack credits and when the month ends, exactly as returned.
3. **Plan and invoices**: `billing_get`. List open or overdue invoices with amount, due date, and payment link from the result. On `forbidden`, say `finance.view` is required.
4. **Permission denied elsewhere**: `profile_get`, name the missing permission (see the table in `mora-core`), and say an agency admin can grant it.
5. **Insufficient credits**: tell the user to buy credits in the Mora webapp. Do not retry the failed action.

## Rules

- Balances, plan names, invoices, and permissions come only from tool results.
- Do not call `credits_spend` or `credits_refund`; they are reserved for Mora apps. Connecting through MCP does not consume credits.
- Never print tokens, keys, or OAuth secrets, even if a tool returns them.

## Output

- Short answers: "Você tem **120** créditos de IA restantes neste mês (renova em 01/01)."
- Permission lists: bullets grouped by area.
- Invoices: table with description, amount, due date, status, payment link.

## References

- Worked examples: [references/examples.md](references/examples.md)

## Related skills

- Connection, error codes, permission table → `mora-core`
- Meta campaign permission errors → `meta`
