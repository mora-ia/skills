# Leads tools

Canonical ids. The live MCP schema is authoritative; when it differs from this file, follow the schema. Lists take `limit` (1–20, default 10) and an opaque `cursor`. Without the `leads.all` permission, lists only show the signed-in broker's portfolio.

## `mora.core.leads_summary` (read)

Aggregated totals for the agency (or the broker's scope).

## `mora.core.leads_list` (read)

| Param | Values |
| --- | --- |
| `q` | Name, email, phone, listing, code, development, origin, source, campaign, or broker |
| `stage` | Stage slug (default pipeline: `new`, `visit`, `proposal`, `closed`) |
| `origin` | `portal`, `google`, `meta`, `instagram`, `whatsapp` |
| `source` | `internal`, `meta`, `sites`, `canalpro`, `chavesnamao`, `openapi` |
| `brokerUserId`, `unassigned`, `propertyId`, `campaign` | Filters |
| `from`, `to` | `YYYY-MM-DD` (entry date) |
| `overdue` | Only leads with an overdue follow-up |
| `sort` | `oldest` (default) or `newest` |

## `mora.core.lead_get` (read)

`leadId` → compact lead with recent activity and linked listing.

## `mora.core.pipelines_list` (read)

Pipelines and stages: `id` (slug used in `stage`), `name`, `color`, `outcome` (`none`/`won`/`lost`), `targetDays` (idle alert).

## `mora.core.lead_create` (write)

Required: `name` (≤120), `phone` (with DDD). Optional: `email`, `stage` (default `new`), `origin`, `campaign`, `propertyId` **or** `developmentId`, `brokerUserId` (omit for automatic distribution), `value` (BRL), `score` (0–100), `note` (≤2000), `birthDate`, `returnAt`, `allowDuplicate`, `idempotencyKey`.

Checks for a visible lead with the same phone first; if found, returns `lead_already_exists` with the existing id. `allowDuplicate: true` only after explicit user confirmation.

## `mora.core.lead_update` (write)

`leadId` plus only the fields to change: `name`, `phone`, `email`, `stage` (slug), `origin`, `campaign`, `propertyId`, `brokerUserId`, `value`, `score`, `note` (internal note, ≤2000), `birthDate`, `returnAt` (`YYYY-MM-DD`; empty clears), `idempotencyKey`.

## `mora.core.attendance_create` (write)

`leadId`, `channel` (`whatsapp` | `call` | `note`), `body`, optional `at` (ISO-8601; default now), `brokerUserId`, `idempotencyKey`. Adds to the lead's interaction history.
