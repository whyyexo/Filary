# Security Policy

## Supported versions

Security reports are welcome for the **public portfolio surface** of this repository
(UI, shared helpers, and non-omitted packages). Proprietary cores (schema, payments,
AI orchestration, Helios warehouse) are not published here — see
[SOURCE_AVAILABLE.md](./SOURCE_AVAILABLE.md).

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security reports.

Email **security@getfilary.com** with:

- A short description of the issue and its impact
- Steps to reproduce (or a proof of concept)
- Affected paths, endpoints, or components if known
- Your preferred contact for follow-up

We aim to acknowledge reports within a few business days. Please give us reasonable time to investigate and ship a fix before any public disclosure.

## Scope notes

- Production credentials, customer data, and live infrastructure are out of scope.
- Placeholders in `.env.example` are intentionally empty or fake — never commit real secrets.
- If you believe a secret has leaked in git history, report it so we can rotate keys.
