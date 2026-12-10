"use client";

import { HeliosProvider } from "./react";
import { readHeliosEnv } from "./env";

/**
 * Drop-in for Next.js layouts — zero props if env is set:
 *
 *   import { Helios } from "@helios/sdk/next";
 *   <Helios />
 */
export function Helios({
  projectId,
  disabled,
}: {
  projectId?: string;
  disabled?: boolean;
} = {}) {
  const env = readHeliosEnv();
  const apiKey = env.apiKey || "local";
  if (!env.apiKey && process.env.NODE_ENV !== "production") {
    // soft warn once in dev when env is empty
  }

  return (
    <HeliosProvider
      apiKey={apiKey}
      endpoint={env.endpoint}
      projectId={projectId ?? env.projectId}
      disabled={disabled || !env.apiKey}
      autoPageviews
      flushIntervalMs={5000}
    />
  );
}
