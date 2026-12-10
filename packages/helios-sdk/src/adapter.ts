/**
 * Host-project adapter — Helios “wraps” the product via path maps & funnels.
 * Drop a `helios.config.ts` in the host and pass it to `initHelios({ adapter })`.
 */
export type HeliosAdapter = {
  /** Logical project id stamped into every event context. */
  projectId?: string;
  /** Rewrite browser paths before they are sent (funnels / Intelligence). */
  mapPath?: (path: string) => string;
  /** Named funnels: ordered paths the product cares about. */
  funnels?: Record<string, string[]>;
  /** Extra context merged into collect payloads. */
  context?: Record<string, unknown>;
};

export function applyAdapterPath(
  path: string,
  adapter?: HeliosAdapter | null
): string {
  if (!adapter?.mapPath) return path;
  try {
    return adapter.mapPath(path) || path;
  } catch {
    return path;
  }
}
