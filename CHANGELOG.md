# Changelog

All notable changes to the Mora skills. Versions follow [semver](https://semver.org): the package version covers the whole set; each skill also carries its own `metadata.version`. `npm run check:versions` enforces the bumps.

## [3.11.0] - 2026-12-15

### Added

- `properties` minor (2.3.0): three more tools from the core API (0.56.0): `property_photo_upload` (a file sent in the conversation, one key per file), `property_photo_remove` (the only removal allowed; always confirmed, protected by the position read before), and `address_lookup` (ZIP code check before registering). Removing a photo is a critical change. `mora-core` minor (1.12.0): permissions and the new error codes (`property_import_exists`, photo, watermark, and ZIP code errors). Catalog: 40 tools.

## [3.10.0] - 2026-12-14

### Added

- `properties` minor (2.2.0): new `references/organize-input.md` for new listings sent all at once (loose text, photos, PDF) or as a link (DWV, portals, developer sites). The agent reads everything first, organizes a listing sheet (informado / conflito / faltando) and asks once for what is missing; splits and standardizes the address and never invents a ZIP code; chooses photos (leaves out blurred, duplicate, watermarked, or third-party images), orders them with a cover, and adds them after creating; rewrites texts without other people's contacts; runs a quality check before the final review. DWV links that need a login → asks for the PDF, text, or photo links. `new-listing.md`, `SKILL.md`, and a worked example point to it. Also: private data (owner, keys, password, commission) only in internal notes; photos judged only when visible, best 15–25 proposed; each unit from a shared link gets its own reference; units of one development get distinct texts. Confirmed with the core API: imports are identified by reference, or by link when there is none; both can be sent (reference wins), and a repeat returns `property_import_exists` without overwriting, which the skill now handles by offering to update the existing listing. The first photo added is the cover. Amenities are sent by their Portuguese name, and every stated amenity is registered (up to 40, Mora's limit, instead of 8). Agencies that use DWV are pointed to the DWV integration in the Mora app. New regression test.

### Changed

- `mora-core` minor (1.10.0): new **Conversation flow with the user** in the voice reference, shared by every skill: work first and ask last, all questions in one numbered message (at most 5, blocking first, with suggested answers), short answers accepted, phone-friendly messages, one-word confirmation, one heads-up on long tasks, finish with the result and at most 2 next steps.
- Every skill minor (`leads`, `meta`, `profile`, `reports`, `site`, `visits`; `properties` in 2.2.0): the essentials of the conversation flow in its own **Talking to the user**, since some hosts load one skill alone.
- `properties`: three new Mora tools from the core API (0.55.0): `property_photos_list` (photos in site order, cover first, room label), `property_photos_reorder` (complete new order, first = cover, idempotent), and `property_amenities_catalog` (accepted items with scope and limits). The skill checks the photo order after adding photos and changes the cover on request; amenities are split into items of the unit and amenities of the condominium (up to 40 each); if a tool is not available yet, the skill works without it and never claims a step it did not do. `mora-core` minor (1.11.0): permission table lists the new tools. Catalog: 37 tools.
- `properties`: **Conversation rhythm** for listings sent all at once: two rounds from the material to the published listing (organized summary with photo plan and questions, then a compact final review), draft when the user stops halfway, shared data settled once for several units. Worked example extended to the final review and the closing message.

## [3.9.0] - 2026-12-10

### Changed

- `mora-core` minor: ChatGPT moved custom MCP servers to chatgpt.com/plugins → + → Add custom MCP server (OAuth, Create as a plugin, web only, no developer mode). The old path (Configurações → Apps → Criar app) no longer shows. On Business/Enterprise the "Create plugins with MCPs" permission is needed.

## [3.8.0] - 2026-12-10

### Changed

- `mora-core` minor: Gemini has its own page, `/connections/gemini`, with the steps (gemini.google.com → Configurações → Conectores → + Personalizado, client ID and secret blank). The **Autorizar acesso** screen shows the Gemini logo. `/connections/mcp` stays for other hosts.

## [3.7.0] - 2026-12-10

### Added

- ChatGPT/Codex plugin **MORA IA**: `.codex-plugin/plugin.json` (skills `./skills/`, app link `./.app.json`, icon `assets/mora-icon.png`, plain Portuguese listing texts, three starter prompts).
- `.github/workflows/release-mora-plugin.yml`: a `plugin-vX.Y.Z` tag validates the skills, sets that version in the manifest, and builds `MORA-IA-X.Y.Z-update.zip` (or `-package.zip` when `.app.json` is in the repo) as an Actions artifact. Actions pinned by SHA, read-only permissions. Publishing in ChatGPT stays manual.
- `tests/codex-plugin.test.mjs`: manifest limits, icons, version equal to the package, and pinned actions. `dist/` ignored.

## [3.6.0] - 2026-12-10

### Added

- The Claude plugin **mora** now includes the Mora connector (`mcpServers.mora`, HTTP, `https://api.mora.mobi/v1/mcp`). Installing the plugin from the marketplace `mora-ia/skills` adds the connector and the eight skills together; the Mora login opens the first time it is used. Tested with an isolated install (`plugin:mora:mora`, needs authentication).
- `mora-core` minor: the plugin is listed as a way to connect Claude.

## [3.5.0] - 2026-12-10

### Added

- Mora icon for Claude and ChatGPT. Claude: `.claude-plugin/plugin.json` (new plugin manifest) points to `assets/icon.png` (512 px), read by the plugin directory listing. ChatGPT/Codex: every skill's `agents/openai.yaml` has `icon_small` (128 px), `icon_large` (512 px), and `brand_color`, with the files in `skills/<name>/assets/`. All skills bumped (patch).
- The marketplace entry no longer lists the skills: `skills/` is discovered automatically, and `plugin.json` is the plugin manifest. `tests/marketplace.test.mjs` checks the versions, the icons, and that the entry declares no component fields.

## [3.4.0] - 2026-12-10

### Added

- Claude plugin marketplace: `.claude-plugin/marketplace.json` publishes the plugin **mora** with all eight skills. Add the marketplace `mora-ia/skills` in Claude (or `/plugin marketplace add mora-ia/skills` in Claude Code) and install `mora@mora`. Validated with `claude plugin validate` and a test install.
- `tests/marketplace.test.mjs`: the marketplace and plugin versions match the package, and the plugin lists every skill folder.

## [3.3.0] - 2026-12-10

### Added

- `mora-core` 1.6.0: what the user sees while connecting, aligned with the Mora webapp 0.97.1. Login by e-mail, Google, or Apple returns to the **Autorizar acesso** screen (the AI's logo linked to Mora, the agency, what the assistant can do, the signed-in account); **Permitir** goes straight back to the host with no "continue" step; reconnecting from the Claude or ChatGPT phone app opens the same screen. New fixes for an expired request and for users without AI access. Webapp route `/oauth/mcp/consent` listed as host-only.

## [3.2.0] - 2026-12-10

### Added

- `properties` 2.1.0: comparison link of listings on the agency site, `{site}/compare?imoveis={code}%2C{code}%2C…`, built from the listing codes and the domain of their public link; listings off the site are left out and named. `leads` 1.2.1 points to it. Catalog field `code`.
- `mora-core` 1.5.0: how users connect Mora in each host. The agent cannot open the Mora login and never asks for a password, code, or token; Mora is added once on a computer (Claude: Configurações → Conectores; ChatGPT: Configurações → Apps with developer mode) and then works on the phone. New "Connecting from each host" table with plan notes (Claude Team/Enterprise owner, ChatGPT admin and lookup-only plans) and plain fixes for failed or expired connections.

## [3.1.0] - 2026-12-09

### Fixed

- Technical terms reached the user in Muse (tool names, IDs, permission codes). Hosts like Muse may load one skill alone, so every domain skill now has its own **Talking to the user** section: no tool names, field names, IDs, JSON, error codes, HTTP statuses, permission codes, or idempotency keys, and no narration of tool calls.
- `mora-core` 1.4.0: the plain-language rule now opens the skill; permission errors are explained by a plain name ("editar imóveis"), never by the permission code. The permission table has a "Say to the user" column.
- `meta` 2.1.0: lists and confirmations no longer show campaign ids; permission errors in plain words.
- `profile` 2.1.0: permission lists and errors use plain names.
- `site` 1.2.0: page lists show the page link, not the internal path.
- `leads` 1.2.0, `reports` 1.1.0, `visits` (minor), `properties` 2.0.1: shared plain-language section.

- The rule holds in every AI host: Claude, ChatGPT, Gemini, Muse, and any other. Raw error text from a tool is always translated, never pasted.
- `mora-core`: when a tool error starts with a sentence for the user and ends with a `(code: …)` line (Mora core 0.38 and later), the agent uses the sentence and never repeats the code line.
- Gemini listed as a supported host (README, `mora-core` compatibility); it connects through `/connections/mcp`.

### Added

- `tests/plain-language.test.mjs`: every skill carries the rule; outputs never list IDs, paths, or permission codes; every permission has a user-facing name.

## [3.0.0] - 2026-12-09

### Breaking

- `properties` 2.0.0: `property_upsert` and `development_upsert` are for creation only; the skill never uses them on an existing record (both replace the whole record). Existing developments are changed in the Mora app until the server returns the full record.

### Added

- `properties` 2.0.0, rewritten for complete registration and changes:
  - How developments, units, and standalone listings relate, what a unit inherits, and where each change is made (`references/model.md`).
  - Every listing and development field with its plain label, limits, and whether it is critical (`references/fields.md`).
  - Price changes with every dependent value adjusted in one save: promotional price, title, description, price per m², Google texts, highlight, payment conditions; public link never touched; verification after saving; related leads, development text, and ads offered as follow-ups (`references/price-changes.md`).
  - SEO guidance for listings: Google title and text limits, description structure, keywords, units of the same development (`references/seo.md`).
  - New listing in seven confirmed steps plus a final review (`references/new-listing.md`).
  - Explicit list of critical changes, before → after confirmation table, verification step, and the public link in every reply after a change.
- `mora-core` 1.3.0: every reply to the user in plain language, with a translation table for technical terms and errors.
- Catalog `bodyFields` (listing and development keys accepted inside `bodyJson`), checked by the lint.
- `tests/properties.test.mjs` (requirement regressions) and five routing cases for listing requests.

### Known server gaps (skills fall back safely)

- The listing summary does not yet return the public link or the SEO texts; the skill says where to find the link instead.
- The server can rewrite a listing's link on save when the link equals the title; the skill checks the link after every save and alerts the user.

## [2.1.0] - 2026-12-09

### Added

- Meta AI (Muse) connection route `/connections/muse` in every "Before you start" and in `mora-core` 1.2.0.
- `mora-core` 1.2.0: one agency per connection, permissions checked on every call, session renewal; error codes `idempotency_key_required`, `idempotency_conflict`, `trial_expired` / `billing_payment_due`, `page_revision_conflict`.
- `site` 1.1.0: locked and legal pages are refused; plain text 1–2000 characters, no HTML or links, up to 50 per call; a revision conflict saves nothing.
- Catalog carries each tool's input `params` (from the live `tools/list`) and an allowlist of response `fields`; lint fails on a camelCase name that is not a known input, or that belongs to a different tool than the one on the same line.
- `npm run check:catalog` accepts a saved `tools/list` (JSON or SSE) and compares params too; new `tests/catalog-sync.test.mjs` and lint regressions for params.

### Fixed

- `visits` 2.1.0: Mora tools return no timezone; the skill proposes Brasília time (UTC−03:00) and confirms instead of reading it from `profile_get`.
- `mora-core`: the portal-import approval step takes no idempotency key (the only write without one).
- `profile` 2.0.1: `profile_get` row lists what the tool actually returns.
- Patch bumps for the Muse route: `leads` 1.1.1, `properties` 1.1.1, `meta` 2.0.1, `reports` 1.0.1.

## [2.0.0] - 2026-12-09

### Breaking

- `meta` 2.0.0: `meta_campaign_create` creates a **paused** campaign from `name` + `adAccountId`; the skill no longer asks for budget or audience (set in Meta Ads Manager).
- `profile` 2.0.0: no longer calls `credits_spend`; credit and chat-session tools are reserved for Mora apps.
- `visits` 2.0.0: `attendance_create` moved to `leads`.

### Added

- New skills: `reports` 1.0.0 (`reports_get`) and `site` 1.0.0 (`site_get`, `site_text_update`).
- Full tool catalog (34 tools) in `catalog/tools.json`, checked against the server with `npm run check:catalog`.
- `leads` 1.1.0: `lead_create` (phone dedup), `pipelines_list` (stage slugs), `attendance_create`.
- `properties` 1.1.0: conditional save with `expectedRevision`, portal import (`property_import_approve` → `property_upsert`), `development_upsert`.
- `profile`: `billing_get`, `plugins_list`, `mcps_list`.
- `mora-core` 1.1.0: public connection data (endpoint, port 443, OAuth discovery), webapp and tool-name aliases, idempotency keys, pagination, rate limit, real error codes, permission table.
- Public-safety lint (secrets, internal hosts, ports, headers), regression test suite, version-bump check, hardened CI, `SECURITY.md`, `AGENTS.md`, `docs/AUTHORING.md`.

### Changed

- Same section layout in every domain skill, tuned for Claude, ChatGPT/Codex, and Muse.
- Descriptions rewritten for routing (PT + EN triggers, explicit "Do not use").

## [1.0.0]

- Initial skills: `mora-core`, `leads`, `properties`, `visits`, `meta`, `profile`.
