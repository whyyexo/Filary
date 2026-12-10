"use client";

import { useEffect } from "react";

import { getHelios, initHelios, type HeliosClientOptions } from "./client";

export type HeliosProviderProps = HeliosClientOptions & {
  /** Boot immediately when the URL has this search param (default: "src"). */
  urgentParam?: string;
  /** Idle timeout before boot when not urgent (default 2500). */
  idleTimeoutMs?: number;
};

/**
 * Mount once near the root of the app.
 * Boots Helios after idle so analytics never compete with first paint.
 */
export function HeliosProvider({
  urgentParam = "src",
  idleTimeoutMs = 2500,
  ...opts
}: HeliosProviderProps) {
  useEffect(() => {
    const boot = () => {
      initHelios(opts);
    };

    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const urgent =
      Boolean(urgentParam) &&
      new URLSearchParams(window.location.search).has(urgentParam);

    if (urgent) {
      boot();
    } else if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(boot, { timeout: idleTimeoutMs });
    } else {
      timeoutId = setTimeout(boot, Math.min(1200, idleTimeoutMs));
    }

    return () => {
      if (idleId !== undefined && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId) clearTimeout(timeoutId);
      getHelios()?.destroy();
    };
    // Re-init only when identity of the Helios project changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.apiKey, opts.endpoint, opts.projectId, opts.localIngestUrl, opts.disabled]);

  return null;
}
