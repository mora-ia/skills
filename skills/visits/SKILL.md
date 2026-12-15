---
name: visits
description: >
  Lists, schedules, reschedules, completes, and cancels property visits in Mora
  via Mora MCP. Use when the user mentions visita, visitas, agendar, agendadas, remarcar, cancelar
  visita, visita realizada, agenda, or visit status. Do not use for changing
  only a lead's stage or logging a call (leads), editing listings (properties),
  Meta ads (meta), or credits (profile).
license: Apache-2.0
compatibility: Requires Mora MCP (OAuth) at https://api.mora.mobi/v1/mcp over HTTPS (443). Follows mora-core rules.
metadata:
  author: mora-ia
  pack: crm
  version: "2.3.0"
---

# Mora visits

Help a broker schedule and manage property visits, tied to a real lead and listing, at an unambiguous local date and time.

## Before you start

- Needs Mora MCP at `https://api.mora.mobi/v1/mcp` (HTTPS, port 443). Tools are named `mora.core.<tool>`; your host may show `mora_core_<tool>` or `mcp__mora__<tool>`, so match on the last segment.
- If no Mora tools are available, stop and send the user to `https://app.mora.mobi/connections/claude`, `/connections/chatgpt`, `/connections/muse`, or `/connections/mcp` (Gemini and other hosts). Do not answer from memory.
- Every write needs an `idempotencyKey`: one new UUID per confirmed intent, reused only when retrying that same call.
- If the `mora-core` skill is installed, its rules apply. The essentials are repeated here.

## Tools

| Tool | Type | Use for |
| --- | --- | --- |
| `mora.core.visits_list` | read | Visits by period, status, or broker; duplicate check |
| `mora.core.visit_create` | write | Schedule a visit |
| `mora.core.visit_update` | write | Reschedule, mark done, or cancel |

Also used: `mora.core.leads_list` / `mora.core.lead_get` and `mora.core.properties_list` / `mora.core.property_get` to resolve IDs.

Parameters: [references/tools.md](references/tools.md).

## Workflow

1. **Who and where**: find the lead and the listing via MCP. If either is ambiguous, ask.
2. **When**: Mora tools return no timezone; use horário de Brasília (UTC−03:00) unless the user says otherwise, and say so in the confirmation. Turn relative dates ("amanhã às 15h") into ISO-8601 with offset (`-03:00`).
3. **Duplicates**: `visits_list` around that date with `status: "scheduled"`. If the lead already has a visit to that listing, offer to update it instead.
4. **Confirm**: "Agendar visita de **Ana Souza** ao **Apto Rua Harmonia** em **qui, 10/12 às 15h** (horário de Brasília). Confirma?"
5. **Write**: `visit_create` (`leadId`, `propertyId`, `scheduledAt`, `status: "scheduled"`) or `visit_update` (`visitId` + changed fields).
6. **Report** from the tool result. Offer a confirmation message for the lead in agency voice if useful.

## Rules

- Never create a visit without a confirmed lead, listing, and absolute local date and time.
- Prefer `visit_update` over a second `visit_create`.
- Status values are `scheduled`, `done`, `canceled`. Cancel by updating the status; confirm first.
- Visit IDs and times come only from tool results.

## Talking to the user

The user is a broker or agency staff, not a developer. Every reply is plain Brazilian Portuguese (or the user's language). This holds in every AI host (Claude, ChatGPT, Gemini, Muse, or any other) and whatever the tools return.

- Never show tool names, field names, IDs, JSON, error codes, HTTP statuses, permission codes, or idempotency keys, not even "for reference".
- Make every message easy on a phone: do the work before asking, ask everything in one numbered message (at most 5 questions, with a suggested answer), accept short answers, end confirmations with a yes/no question, and finish with the result and at most 2 next steps.
- Do not narrate tool calls ("vou chamar…", "a API retornou…"). Say what you did: "consultei", "atualizei", "não encontrei".
- Name records the way the user sees them: the lead's name, the listing's address or unit, the visit's date, the campaign's or page's name.
- Turn errors into what happened and what the user can do, e.g. "Seu usuário não tem permissão para isso. Um administrador da imobiliária pode liberar."

## Output

- Lists: local date/time, lead, listing, status. Sorted by date.
- After a write: one line with the final date/time and status from the result.

## References

- Tool parameters: [references/tools.md](references/tools.md)
- Worked examples: [references/examples.md](references/examples.md)

## Related skills

- Lead identity, stage, or logging a call → `leads`
- Listing identity → `properties`
