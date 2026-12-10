/**
 * Filary keeps Helios power on-box: browser SDK → same-origin `/api/helios/ingest`.
 * Standalone Helios (helios.getfilary.com) stays optional for multi-product Connect.
 */

/** Remote collect URL. Empty = Filary local ingest only (default). */
export function heliosPublicEndpoint(
  raw = process.env.NEXT_PUBLIC_HELIOS_REMOTE_URL
): string {
  // Opt-in only: product telemetry stays on Filary unless explicitly remoted.
  const remote = (raw || "").trim();
  if (!remote) return "";
  try {
    const url = new URL(remote);
    if (url.hostname === "127.0.0.1" || url.hostname === "localhost") return "";
    return remote.replace(/\/$/, "");
  } catch {
    return remote.replace(/\/$/, "");
  }
}

/**
 * Helios app origin for optional Connect / health / panel deep-links.
 * Does not affect Filary ingest (see heliosPublicEndpoint).
 */
export function heliosAppUrl(
  raw = process.env.NEXT_PUBLIC_HELIOS_APP_URL ?? process.env.NEXT_PUBLIC_HELIOS_URL
): string {
  const value = (raw ?? "").trim();
  if (!value) return "https://helios.getfilary.com";
  return value.replace(/\/$/, "");
}
