# Changelog

All notable changes to the Mora skills. Versions follow [semver](https://semver.org): the package version covers the whole set; each skill also carries its own `metadata.version`. `npm run check:versions` enforces the bumps.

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
