# Filary

**Filary** is a freelance operating system: invoices, clients, files, payments, storefront, and product AI (Filary Intelligence), with Helios for first-party analytics.

**Site:** [getfilary.com](https://www.getfilary.com)

This public repository is a **source-available engineering portfolio** — so interviewers can explore structure, UI, and product taste.

It is **not** a turnkey open-source SaaS you can fork and launch as Filary. Proprietary product core stays private.

→ Read **[SOURCE_AVAILABLE.md](./SOURCE_AVAILABLE.md)** for what is visible vs intentionally omitted.

## What you can explore

- Landing / marketing UI
- Dashboard shell, panel components, design tokens
- Expo mobile UI structure (`mobile/`)
- Shared helpers (i18n, formatting, security headers / rate-limit patterns)
- Thin Helios **client** SDK (`packages/helios-sdk`)
- Legal policy docs (`content/legal/`)

## What stays private

| Omitted / stubbed | Reason |
| --- | --- |
| Postgres schema + RLS migrations | Full data model = full backend |
| Stripe / Whop checkout, Connect, webhooks | Payment orchestration |
| Pay-link APIs | Same |
| Intelligence chat + MCP bridge | Product AI stack |
| Helios warehouse / server package source | Analytics power |
| Rich offline demo seed data | Blocks a zero-config clone |
| Invoice PDF byte layout | Document engine |

Stub APIs respond with **HTTP 501** (`proprietary_omitted`).

## Stack (private product)

| Layer | Choices |
| --- | --- |
| Web | Next.js 16 (App Router), TypeScript, Tailwind CSS 4 |
| Auth | Firebase Auth + Supabase session / RLS |
| Data | Supabase (Postgres) — schema private |
| Payments | Stripe (Billing + Connect), Whop — orchestration private |
| Analytics | Helios — warehouse private |
| Mobile | Expo |
| AI | Filary Intelligence — orchestration private |

## Quick look (UI only)

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Without private credentials and the omitted backend, the marketing site and UI shell are what you can meaningfully browse. Dashboard money / AI / pay flows will not operate from this public tree.

## License

**Source Available — Filary Portfolio License** — see [LICENSE](./LICENSE).

Viewing for evaluation and interviews is allowed. Redistribution or running a competing product is not.

## Security

Report vulnerabilities privately: [SECURITY.md](./SECURITY.md) → **security@getfilary.com**.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). Product roadmap and proprietary cores stay private.
