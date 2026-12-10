# Helios boundary (Filary)

Helios is Filary’s first-party analytics / product-intelligence layer.

In this **portfolio** tree:

- `@helios/sdk` remains as the thin browser collect client
- Durable warehouse, admin journeys, and standalone Helios API source are
  **omitted** — see [`SOURCE_AVAILABLE.md`](../SOURCE_AVAILABLE.md)

Private / production Filary keeps ingest on-box and may dual-write to a
standalone Helios app when explicitly configured.
