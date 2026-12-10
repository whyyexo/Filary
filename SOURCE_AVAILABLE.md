# Source-available portfolio (not a turnkey clone)

Filary’s public tree is meant to **show engineering craft** for interviews and
evaluation — layout, UI system, product surfaces, and selected helpers.

It is **not** a redistributable open-source SaaS you can fork and launch.

## Visible here

- Marketing / landing UI
- Dashboard shell and panel UI patterns
- Mobile (Expo) UI structure
- Shared utilities, i18n, security helpers (rate-limit, headers, etc.)
- Thin Helios **client** SDK packaging
- Legal policy documents for the product
- High-level architecture notes under `sql/`

## Intentionally omitted / stubbed

| Area | Why |
| --- | --- |
| Postgres / Supabase schema & RLS migrations | Full data model = full product backend |
| Stripe / Whop checkout, Connect, webhooks | Payment orchestration is proprietary |
| Public pay-link APIs | Same |
| Filary Intelligence chat + MCP bridge | Product AI stack is proprietary |
| Helios warehouse / local server ingest core | Analytics power stays private |
| Rich offline demo datasets | Prevents a zero-config “fake Filary” clone |

Stub modules and API routes return `501` / `null` / empty data and point here.

## License

See [LICENSE](./LICENSE). Viewing for evaluation is allowed; running a competitor
or redistributing this tree is not.

## Publishing note

Making a GitHub repository **public** also publishes **git history**. If older
commits still contain the full schema or billing code, scrub history (orphan
branch / new public repo) before flipping visibility. Secrets must be rotated
regardless.
