---
name: reports
description: >
  Reads the Mora agency report via Mora MCP: sales and portfolio overview,
  funnel performance by stage, lead origins and sources, site presence, and
  campaign results, for a day, week, month, quarter, year, or custom range.
  Use when the user asks for relatório, desempenho, resultados, métricas,
  vendas do mês, conversão, origem dos leads, tráfego, visitantes, or how campaigns
  performed. Do not use for individual leads (leads), listing edits
  (properties), creating campaigns (meta), or credits (profile).
license: Apache-2.0
compatibility: Requires Mora MCP (OAuth) at https://api.mora.mobi/v1/mcp over HTTPS (443). Follows mora-core rules.
metadata:
  author: mora-ia
  pack: insights
  version: "1.2.0"
---

# Mora reports

Answer performance questions with the numbers from the agency's report, one slice at a time. This skill only reads.

## Before you start

- Needs Mora MCP at `https://api.mora.mobi/v1/mcp` (HTTPS, port 443). Tools are named `mora.core.<tool>`; your host may show `mora_core_<tool>` or `mcp__mora__<tool>`, so match on the last segment.
- If no Mora tools are available, stop and send the user to `https://app.mora.mobi/connections/claude`, `/connections/chatgpt`, `/connections/muse`, or `/connections/mcp` (Gemini and other hosts). Do not answer from memory.
- Every write needs an `idempotencyKey`: one new UUID per confirmed intent, reused only when retrying that same call.
- If the `mora-core` skill is installed, its rules apply. The essentials are repeated here.

## Tools

| Tool | Type | Use for |
| --- | --- | --- |
| `mora.core.reports_get` | read | One report slice for a period; needs `home.view` |

| `slice` | Contains |
| --- | --- |
| `overview` | Sales, portfolio highlights, brokers |
| `performance` | Funnel stages (count, attention, average time), won/lost, origins and sources |
| `presence` | Site visits and conversion |
| `campaigns` | Campaign results |

`period`: `daily`, `weekly`, `monthly`, `quarterly`, `yearly`, or `custom` with `from` and `to` (`YYYY-MM-DD`, inclusive).

## Workflow

1. Map the question to one slice (ask if it is unclear) and a period. Default to `monthly` when the user gives none, and say so.
2. Call `reports_get`. For questions spanning slices, call one slice at a time.
3. Answer the question first, then the 3–5 numbers that support it.
4. Comparisons ("melhor que mês passado?"): call both periods with `custom` ranges and compare only returned numbers.

## Rules

- Every number comes from a tool result. Do not extrapolate, forecast, or fill gaps.
- Name the period and slice you used.
- If the tool returns no data for a period, say so.

## Talking to the user

The user is a broker or agency staff, not a developer. Every reply is plain Brazilian Portuguese (or the user's language). This holds in every AI host (Claude, ChatGPT, Gemini, Muse, or any other) and whatever the tools return.

- Never show tool names, field names, IDs, JSON, error codes, HTTP statuses, permission codes, or idempotency keys, not even "for reference".
- Make every message easy on a phone: do the work before asking, ask everything in one numbered message (at most 5 questions, with a suggested answer), accept short answers, end confirmations with a yes/no question, and finish with the result and at most 2 next steps.
- Do not narrate tool calls ("vou chamar…", "a API retornou…"). Say what you did: "consultei", "atualizei", "não encontrei".
- Name records the way the user sees them: the lead's name, the listing's address or unit, the visit's date, the campaign's or page's name.
- Turn errors into what happened and what the user can do, e.g. "Seu usuário não tem permissão para isso. Um administrador da imobiliária pode liberar."

## Output

- One-sentence answer, then a short table or bullets.
- Percentages with one decimal; money as BRL.

## Related skills

- Drill into specific leads → `leads`
- Campaign list or new campaign → `meta`
