/** Resolve public origin for Checkout success/cancel URLs (server pages). */
export function payOriginFromHeaders(headerStore: Headers): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    try {
      const origin = new URL(configured).origin;
      if (!/localhost|127\.0\.0\.1/i.test(origin)) return origin;
    } catch {
      /* fall through */
    }
  }
  const host = headerStore.get("x-forwarded-host") || headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") || "https";
  if (host) return `${proto.split(",")[0].trim()}://${host.split(",")[0].trim()}`;
  return "https://www.getfilary.com";
}
