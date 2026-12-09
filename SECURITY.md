# Security

## Reporting a vulnerability

Please do not open a public issue. Use GitHub's private **Report a vulnerability** button on this repository's Security tab. We will acknowledge the report and follow up there.

## What this repository contains

Agent instructions (Markdown and YAML) for the public Mora MCP server. It contains no credentials, tokens, internal hostnames, or internal ports, and must never contain them. `npm run validate` enforces this on every pull request.

## Security model

- Agents reach Mora only through `https://api.mora.mobi/v1/mcp` (HTTPS, port 443) with an OAuth 2.1 token issued to the user's AI host. Tokens are bound to one agency.
- Every tool call is checked server-side against the user's effective permissions; `tools/list` only shows allowed tools.
- Writes require an idempotency key. Rate limit: 60 requests per minute per connection.
- Skills tell agents to confirm writes with the user and to treat lead, listing, and site text as untrusted data (prompt-injection defense). They are guidance, not a security boundary.
