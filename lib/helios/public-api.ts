import { timingSafeEqual } from "node:crypto";

import { HELIOS_HOST } from "@/lib/helios/hosts";

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

/** Public project keys accepted by the hosted Helios API (comma-separated). */
export function heliosApiKeys(): Set<string> {
  const raw = process.env.HELIOS_API_KEYS || process.env.NEXT_PUBLIC_HELIOS_KEY || "";
  return new Set(
    raw
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean)
  );
}

export function heliosCorsOrigins(): string[] {
  const raw =
    process.env.HELIOS_CORS_ORIGINS ||
    "http://localhost:3000,http://127.0.0.1:3000,https://getfilary.com,https://www.getfilary.com";
  return raw
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);
}

export function assertHeliosApiKey(request: Request): boolean {
  const key = request.headers.get("x-helios-key") || "";
  const allowed = heliosApiKeys();
  if (!key || allowed.size === 0) return false;
  for (const candidate of allowed) {
    if (key.length === candidate.length && safeEqual(key, candidate)) return true;
  }
  return false;
}

export function corsHeaders(request: Request): HeadersInit {
  const origin = request.headers.get("origin") || "";
  const allowed = heliosCorsOrigins();
  const ok = origin && allowed.includes(origin);
  const headers: Record<string, string> = {
    "Cache-Control": "no-store",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Helios-Key, X-Helios-Client",
    "Access-Control-Max-Age": "86400",
  };
  if (ok) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers.Vary = "Origin";
  }
  return headers;
}

export function isHeliosHost(host: string | null | undefined): boolean {
  const h = host?.split(":")[0]?.toLowerCase() || "";
  return h === HELIOS_HOST || h === "helios.localhost" || h === "helios.getfilary.com";
}

export function originAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin navigations / server-to-server / sendBeacon quirks
  return heliosCorsOrigins().includes(origin.replace(/\/$/, ""));
}
