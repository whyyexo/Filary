---
title: Security & Privacy Overview
language: en
suggested_route: /legal/security
alternate_language: /fr/legal/security
effective_date: 1 January 2025
last_updated: 12 November 2026
status: in force
related_documents:
  - Privacy Policy (/legal/privacy)
  - Data Processing Agreement (/legal/dpa)
  - Subprocessors (/legal/subprocessors)
  - Acceptable Use Policy (/legal/acceptable-use)
---

# Security & Privacy Overview

**Effective date:** 1 January 2025  
**Last updated:** 12 November 2026

Filary handles your invoices, your clients' details and your payments. This page explains in plain language how we protect them. It is a summary; the binding commitments are in the [Privacy Policy](/legal/privacy) and the [Data Processing Agreement](/legal/dpa).

## Payments stay with Stripe

- Payments are processed by Stripe. Card numbers are entered into Stripe's secure payment forms and are not stored by Filary.
- **Filary never asks for or stores your bank login credentials.** Bank account details for payouts are given to Stripe.
- Filary receives payment status and limited metadata (amount, date, fees, card brand and last four digits) so it can show you what has been paid.

## Accounts and sessions

- Sign-in happens at https://auth.getfilary.com. Passwords are stored in hashed form, never in plain text. You can also sign in with Google, Microsoft or Discord.
- Sessions use secure cookies and expire after a period of inactivity, or when you sign out.
- Two-factor authentication is not currently offered.

## Access checks

- Every request to your workspace is checked on the server to confirm that you are allowed to see or change that data. One user cannot access another user's clients, invoices or payments.
- Public pages (your public profile such as /u/your-name, your storefront, an invoice link you send) show only what you chose to publish or send.
- Internal access to production data is limited to what is needed to operate the Service and answer support requests you make.

## Data in transit and at rest

- All traffic to Filary uses HTTPS (TLS).
- Data at rest is protected using the encryption offered by our hosting infrastructure, where that feature is enabled.
- The application is hosted by Vercel Inc. (United States). All our subprocessors are listed at [/legal/subprocessors](/legal/subprocessors).
- Backups are retained for up to 90 days, then deleted or overwritten.

## Filary Intelligence

The AI assistant only uses your data when you use it, and does not send messages or take financial actions without your approval. Filary does not use your content to train general AI models. If you connect your own AI provider, that provider's terms apply. See the [AI & Data Usage Policy](/legal/ai-data).

## Certifications

Filary does not currently hold third-party security certifications (such as SOC 2 or ISO 27001). Stripe maintains its own certifications for payment processing; see Stripe's documentation.

## If something goes wrong

If an incident affects your personal information and presents a risk of serious injury, we notify you and the Commission d'accès à l'information du Québec as required by law, and we keep a register of incidents.

## Your part

- Use a strong, unique password and keep it private.
- Check invoice amounts and recipients before sending.
- Tell us right away if you notice unusual activity on your account.

## Reporting a security issue

Email **security@getfilary.com** with the subject **"Security"**. Please include steps to reproduce and the affected URL. We will acknowledge your report within 3 business days.

When reporting a security issue, please:

- do not access, change or delete other users' data;
- do not disrupt the Service (no denial-of-service or spam);
- give us a reasonable time to fix the issue before disclosing it publicly.

We will not take legal action against good-faith research that follows these rules.
