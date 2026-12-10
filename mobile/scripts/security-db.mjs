#!/usr/bin/env node
/**
 * Local RLS / schema security suite.
 * Schema migrations are omitted from the public portfolio tree.
 * See SOURCE_AVAILABLE.md at the repo root.
 */
console.error(
  "security-db: proprietary SQL schema is omitted from the public portfolio source.\n" +
    "See SOURCE_AVAILABLE.md — this suite runs only against the private tree.",
);
process.exit(0);
