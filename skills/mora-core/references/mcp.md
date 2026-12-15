# Mora MCP reference

## Contents

- Connection
- Connecting from each host
- Aliases
- Writes and idempotency keys
- Pagination and limits
- Errors
- Permissions
- Tools reserved for Mora apps
- Dates and timezone

## Connection

| Item | Value |
| --- | --- |
| MCP endpoint | `https://api.mora.mobi/v1/mcp` |
| Port | `443` (HTTPS/TLS only). No other port is public. |
| Transport | MCP Streamable HTTP (JSON-RPC 2.0), stateless |
| Auth | OAuth 2.1 authorization code + PKCE `S256`, dynamic client registration, scope `mcp`, bearer token in the `Authorization` header |
| OAuth discovery | `https://api.mora.mobi/.well-known/oauth-protected-resource` |
| Authorization server metadata | `https://api.mora.mobi/.well-known/oauth-authorization-server` |

The AI host runs the OAuth flow. The agent never asks for, stores, or prints a token. The token is bound to the agency (imobiliária) chosen on the consent screen; every call acts on that agency only.

- **Another agency:** the user reconnects and picks it on the consent screen. One connection never switches agency.
- **Permissions:** checked on every call against the user's current access. A permission granted or removed by an admin applies on the next call; no reconnect needed.
- **Session renewal:** the host renews the session by itself (refresh token, up to 30 days). If renewal fails, or the user left the agency or lost AI access, the user reconnects.

If tools are missing or a call fails with an auth error, stop and send the user to the webapp alias for their host (below).

## Connecting from each host

Tell the user these steps in plain words, and give the matching webapp page. The Mora login opens by itself during the setup: sign in, choose the agency, tap **Permitir**.

### What the user sees

1. The host opens a Mora window (on the phone, a browser inside the host's app).
2. Without a Mora session, the Mora login comes first: e-mail, Google, or Apple. After it, Mora returns to the authorization screen by itself.
3. **Autorizar acesso**: the AI's logo (Claude, ChatGPT, Muse, or Gemini) linked to the Mora logo, the agency, what the assistant will be able to do with the user's access, and the account the user signed in with.
4. With more than one agency, the user picks one. Only agencies where the user can use AI are listed.
5. **Permitir** sends the user straight back to the host, which finishes the connection; **Negar** goes back without connecting. There is no "continue" step.

Adding Mora is done once on a computer (below). Reconnecting can happen on the phone: the same screen opens inside the host's app.

| Host | Where the user adds Mora | Notes |
| --- | --- | --- |
| Claude (plugin) | Add the marketplace `mora-ia/skills` and install the **mora** plugin: connector and skills together | The Mora login opens the first time Mora is used. Page: `/connections/claude` |
| Claude | On a computer: claude.ai or Claude Desktop → Configurações → Conectores → Adicionar conector personalizado; paste the Mora address `https://api.mora.mobi/v1/mcp` | Afterwards it works in the mobile app too. On Team and Enterprise plans the account owner adds the connector first. Page: `/connections/claude` |
| ChatGPT | On a computer (web only): chatgpt.com/plugins → + → **Add custom MCP server**; name Mora, paste the Mora address in Server URL, choose OAuth, check "I understand and want to continue", then **Create as a plugin**; install it and pick Mora with @ in the chat. No developer mode needed anymore | The Mora login opens while creating. On Business and Enterprise an admin creates the plugin or grants "Create plugins with MCPs" first; if + or Add custom MCP server does not show, that permission is missing. A Mora app made the old way (Configurações → Apps → Criar app) should be deleted and made again as a plugin. Page: `/connections/chatgpt` |
| Muse | Meta AI with Muse Spark → connectors → add a custom connector | Page: `/connections/muse` |
| Gemini | On a computer: gemini.google.com → Configurações → Conectores → + Personalizado; name Mora, paste the Mora address, leave client ID and secret blank | Afterwards it works in the mobile app too. Page: `/connections/gemini` |
| Others | The host's MCP or connector settings | Page: `/connections/mcp` |

When something fails:

- The host says it could not connect: the login did not finish. Connect again and tap **Permitir**.
- The Mora screen says the request expired, or Mora's home page opened instead of **Autorizar acesso**: the connection request is no longer valid. Start the connection again from the host.
- The screen says the user cannot use AI in any agency: an agency admin grants AI access, then the user connects again.
- Mora stopped answering after some days: the connection expired. Reconnect Mora in the host's settings.
- "No access": the user cannot use AI in this agency, or the plan has a pending issue. An agency admin solves it.
- A tool is missing or refused: the user lacks that permission. Name the access in plain words (permission table below).

## Aliases

### Webapp routes (`https://app.mora.mobi`)

| Route | Use |
| --- | --- |
| `/connections/claude` | Connect Claude |
| `/connections/chatgpt` | Connect ChatGPT / Codex |
| `/connections/muse` | Connect Muse (Meta) |
| `/connections/gemini` | Connect Gemini (Google) |
| `/connections/mcp` | Connect any other MCP host (Cursor, …) |
| `/connections/meta` | Link the Meta ad account |
| `/oauth/mcp/consent` | Authorization screen (**Autorizar acesso**). Opened only by the host during the connection; never send the user a link to it |

### Tool names

Skills use canonical ids `mora.core.<tool>`. Hosts may expose them as:

| Host style | Example |
| --- | --- |
| Canonical | `mora.core.leads_list` |
| Dots replaced | `mora_core_leads_list` |
| Server-prefixed | `mcp__mora__leads_list`, `mora__leads_list` |

Match on the final segment. The live schema from `tools/list` is authoritative. `tools/list` only shows tools the signed-in user has permission for; a missing tool usually means a missing permission.

## Writes and idempotency keys

Every write tool requires an idempotency key, passed as the `idempotencyKey` argument when the host does not send an `Idempotency-Key` header. The one exception is the import approval step of the `properties` skill, which takes no key.

1. Generate one random key (UUID) per confirmed user intent.
2. Reuse the same key if you retry that same call after a timeout or network error.
3. Use a new key for a new intent, even if the payload looks identical.

Idempotency makes retries safe. It does not replace user confirmation for ambiguous, scheduling, publishing, or spending actions.

Confirmation format (one line, in the user's language):

> Vou mover **Ana Souza** de *Novo* para *Visita*. Confirma?

## Pagination and limits

- List tools take `limit` (1–20, default 10) and an opaque `cursor`. Pass back the cursor from the previous page; never build one.
- Rate limit: 60 requests per minute per connection. On HTTP 429, wait and retry once; do not loop.

## Errors

| Error / situation | Do |
| --- | --- |
| Auth failed / disconnected | Send the user to the webapp alias for their host. Do not guess data. |
| `unknown_tool` | The tool is not published. Re-read `tools/list`; do not invent a substitute. |
| `forbidden: … requires a permission` | Name the permission (table below); an agency admin can grant it. |
| Not found | Re-list or ask for the right record. Never substitute a similar one. |
| Validation error | Say which field failed and ask for a valid value. |
| `idempotency_key_required` | The write had no key. Retry once with a new key. |
| `idempotency_conflict` | That key was already used with a different payload. Use a new key for the new intent. |
| `trial_expired` / `billing_payment_due` (HTTP 403) | The agency's access is blocked by billing. Tell the user an admin regularizes it in the webapp. Do not retry. |
| `lead_already_exists` | A lead with that phone exists; its id is in the error details. Offer `lead_update` instead. |
| `property_revision_conflict` | The listing changed since you read it. Re-read with `property_get`, show the difference, confirm again. |
| `page_revision_conflict` | The site page changed since you read it. Re-read with `site_get`, show the difference, confirm again. |
| `places_not_configured` / `places_unavailable` | Soft-fail: nearby places were not updated. Report as not done. |
| `property_import_exists` | That listing was already imported (same reference or link); nothing was created or overwritten. Its id is in the error details. Offer `property_update` instead. |
| `photo_position_changed` | The photos changed since you read them; nothing was removed. Re-read `property_photos_list`, show the user, confirm again. |
| `photo_not_found` | The photo is no longer on the listing. Re-read the photos and tell the user. |
| `photo_busy` / `postal_code_unavailable` | Temporary. Retry once after a moment; if it fails again, report as not done. |
| `images_not_configured` | Photos cannot be saved for this agency right now. Report as not done; Mora support can check. |
| `validation_failed` on `watermark` | The agency has no watermark set, so photos cannot be saved. An admin sets it in the Mora app. |
| `postal_code_not_found` | The ZIP code does not exist. Ask the user to check it; never guess another. |
| HTTP 429 | Rate limit. Wait, retry once. |
| Insufficient credits | Tell the user to buy credits in the webapp. Do not retry. |
| Unexpected / 5xx | Report the failure plainly; retry at most once with the same idempotency key. |

## Permissions

| Permission | Say to the user | Tools |
| --- | --- | --- |
| `ai.use` | usar a Mora com assistentes de IA | Required for every MCP call; `profile_get`, `quota_get`, `plugins_list`, `mcps_list` |
| `leads.view` | ver leads e visitas | `leads_list`, `leads_summary`, `lead_get`, `pipelines_list`, `visits_list` |
| `leads.manage` | editar leads e agendar visitas | `lead_create`, `lead_update`, `attendance_create`, `visit_create`, `visit_update` |
| `properties.view` | ver imóveis | `properties_list`, `property_get`, `developments_list`, `development_get`, `property_photos_list`, `property_amenities_catalog`, `address_lookup` |
| `properties.manage` | cadastrar e editar imóveis | `property_update`, `property_photo_from_url`, `property_photo_upload`, `property_photo_remove`, `property_photos_reorder`, `property_enrich_places`, `property_import_approve`, `property_upsert`, `development_upsert` |
| `agency.view` / `agency.manage` | ver / criar campanhas de anúncios | `meta_campaigns_list` / `meta_campaign_create` |
| `home.view` | ver relatórios | `reports_get` |
| `sites.view` / `sites.manage` | ver / editar o site | `site_get` / `site_text_update` |
| `finance.view` | ver a área financeira | `billing_get` |

Never show the permission code to the user; use the "Say to the user" words.

Without `leads.all`, lead and visit lists only include the signed-in broker's own portfolio.

## Tools reserved for Mora apps

`mora.core.credits_spend`, `mora.core.credits_refund`, `mora.core.chat_session_get`, and `mora.core.chat_session_append` serve Mora's own apps. External agents do not call them, even if they appear in `tools/list`. Connecting through MCP does not consume AI credits.

## Dates and timezone

- Mora tools return no timezone. Agencies are in Brazil: propose horário de Brasília (UTC−03:00) and confirm it with the user before any scheduling write.
- Date-only fields use `YYYY-MM-DD`; date-time fields use ISO-8601 with the timezone offset.
- Resolve relative dates ("amanhã", "sexta") to an absolute date and time and repeat it back before any scheduling write.
- In replies, write dates in the user's locale (e.g. `sex, 11/12 às 10h`).
