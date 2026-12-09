# Visits tools

Canonical ids. The live MCP schema is authoritative; when it differs from this file, follow the schema. Without the `leads.all` permission, lists only show the signed-in broker's visits.

| Tool | Params |
| --- | --- |
| `mora.core.visits_list` | `from`, `to` (`YYYY-MM-DD`), `status` (`scheduled`, `done`, `canceled`), `brokerUserId`, `cursor`, `limit` (1–20) |
| `mora.core.visit_create` | `leadId`, `propertyId`, `brokerUserId`, `status`, `scheduledAt` (ISO-8601 with offset), `note`, `idempotencyKey` |
| `mora.core.visit_update` | `visitId` plus any of `leadId`, `propertyId`, `brokerUserId`, `status`, `scheduledAt`, `note`, `idempotencyKey` |

## Date handling

- Timezone: Mora tools return none. Use horário de Brasília (UTC−03:00, `-03:00`) unless the user says otherwise, and state it in the confirmation.
- Repeat the absolute date, weekday, and time back to the user before writing.
- A past date usually means "log a visit that happened": create with `status: "done"` after confirming.
