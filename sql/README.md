# Database (architecture only)

The production Postgres / Supabase schema, RLS policies, and incremental
migrations are **omitted** from this public portfolio tree. See
[`SOURCE_AVAILABLE.md`](../SOURCE_AVAILABLE.md).

## Logical model (high level)

```
auth.users
  └── profiles
        └── workspaces ←── workspace_members
              ├── business_profiles
              ├── subscriptions / plan catalog
              ├── clients → projects → tasks
              ├── quotes / invoices / payments
              ├── storefronts (services, links, socials)
              ├── files / messages / notifications
              └── product analytics (Helios-linked)
```

## What a private deploy still needs

1. Auth (Supabase + Firebase bridge as configured in the private app).
2. Workspace membership with RLS (`is_workspace_member`-style guards).
3. Trusted backend writes for payments and financial stats (never open CRUD
   from the browser for money tables).
4. Separate hardening pass for invites, beta lock, and platform `app_role`.

Interviewers: ask about RLS, Connect fee flows, or Helios ingest — happy to
walk through the private design without dumping the migration dump here.
