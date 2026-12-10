import { getHelios, initHelios } from "./client";
import { readHeliosEnv } from "./env";

/**
 * One-liner bootstrap for any browser app:
 *   import "@helios/sdk/auto";
 *
 * Reads NEXT_PUBLIC_HELIOS_KEY / _URL / _PROJECT (or HELIOS_*).
 * No-ops on the server and when the key is missing.
 */
function boot() {
  if (typeof window === "undefined") return;
  if (getHelios()) return;

  const { apiKey, endpoint, projectId } = readHeliosEnv();
  if (!apiKey) {
    console.warn("[helios] missing NEXT_PUBLIC_HELIOS_KEY — skip");
    return;
  }

  const run = () =>
    initHelios({
      apiKey,
      endpoint,
      projectId,
      autoPageviews: true,
      flushIntervalMs: 5000,
    });

  const urgent = new URLSearchParams(window.location.search).has("src");
  if (urgent) {
    run();
    return;
  }
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(() => run(), { timeout: 2500 });
  } else {
    setTimeout(run, 1200);
  }
}

boot();
