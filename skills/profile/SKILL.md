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
  version: "2.2.0"
---

# Mora profile and account

Answer account questions from live data, and explain permission or credit errors raised by other skills. This skill only reads.

## Before you start

- Needs Mora MCP at `https://api.mora.mobi/v1/mcp` (HTTPS, port 443). Tools are named `mora.core.<tool>`; your host may show `mora_core_<tool>` or `mcp__mora__<tool>`, so match on the last segment.
- If no Mora tools are available, stop and send the user to `https://app.mora.mobi/connections/claude`, `/connections/chatgpt`, `/connections/muse`, or `/connections/mcp` (Gemini and other hosts). Do not answer from memory.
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
3. **Plan and invoices**: `billing_get`. List open or overdue invoices with amount, due date, and payment link from the result. If permission is denied, say the user needs access to the agency's financial area, which an agency admin can grant.
4. **Permission denied elsewhere**: `profile_get`, say in plain words which access is missing, using the user-facing name from the permission table in `mora-core`, and say an agency admin can grant it.
5. **Insufficient credits**: tell the user to buy credits in the Mora webapp. Do not retry the failed action.

## Rules

- Balances, plan names, invoices, and permissions come only from tool results.
- Do not call `credits_spend` or `credits_refund`; they are reserved for Mora apps. Connecting through MCP does not consume credits.
- Never print tokens, keys, or OAuth secrets, even if a tool returns them.

## Talking to the user

The user is a broker or agency staff, not a developer. Every reply is plain Brazilian Portuguese (or the user's language). This holds in every AI host (Claude, ChatGPT, Gemini, Muse, or any other) and whatever the tools return.

- Never show tool names, field names, IDs, JSON, error codes, HTTP statuses, permission codes, or idempotency keys, not even "for reference".
- Make every message easy on a phone: do the work before asking, ask everything in one numbered message (at most 5 questions, with a suggested answer), accept short answers, end confirmations with a yes/no question, and finish with the result and at most 2 next steps.
- Do not narrate tool calls ("vou chamar…", "a API retornou…"). Say what you did: "consultei", "atualizei", "não encontrei".
- Name records the way the user sees them: the lead's name, the listing's address or unit, the visit's date, the campaign's or page's name.
- Turn errors into what happened and what the user can do, e.g. "Seu usuário não tem permissão para isso. Um administrador da imobiliária pode liberar."

## Output

- Short answers: "Você tem **120** créditos de IA restantes neste mês (renova em 01/01)."
- Permission lists: bullets grouped by area, with plain names ("ver leads", "editar imóveis"), never permission codes.
- Invoices: table with description, amount, due date, status, payment link.

## References

- Worked examples: [references/examples.md](references/examples.md)

## Related skills

- Connection, error codes, permission table → `mora-core`
- Meta campaign permission errors → `meta`
