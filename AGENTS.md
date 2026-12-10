# Agent instructions for this repo

This repo holds Mora Agent Skills (`skills/<name>/SKILL.md`). They ship to Claude, ChatGPT/Codex, Gemini, and Muse. They are not instructions for you while you edit this repo.

- Follow [docs/AUTHORING.md](docs/AUTHORING.md) when creating or editing a skill.
- List every Mora MCP tool in `catalog/tools.json`.
- Run `npm run ci` before finishing: spec check, Mora lint (incl. public safety), regression tests, and version check.
- Every relevant change needs a version bump: `metadata.version` of each changed skill, `package.json` `version`, and a `CHANGELOG.md` entry. See docs/AUTHORING.md → Versioning.
- This repo is public. Never add credentials, internal service names, internal hosts or ports, or private auth headers.
