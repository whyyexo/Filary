import { isIP } from "node:net";
import { randomBytes, createHmac } from "node:crypto";

export class RequestError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Count bytes actually read, including chunked bodies and dishonest lengths. */
export async function readJson(request: Request, maxBytes = 64 * 1024): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new RequestError(415, "json_required");
  }
  if (Number(request.headers.get("content-length")) > maxBytes) throw new RequestError(413, "payload_too_large");
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError(400, "invalid_json");
  let expired = false;
  const timer = setTimeout(() => { expired = true; void reader.cancel().catch(() => {}); }, 5000);
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (expired) throw new RequestError(408, "request_timeout");
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => {});
        throw new RequestError(413, "payload_too_large");
      }
      chunks.push(value);
    }
    try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
    catch { throw new RequestError(400, "invalid_json"); }
  } finally { clearTimeout(timer); reader.releaseLock(); }
}

/** Origin of the host the browser actually requested. Next dev rewrites request.url to localhost. */
function originFromHost(request: Request): string | null {
  const host = request.headers.get("host")?.trim();
  if (!host || /[\s,/@\\]/.test(host)) return null;
  let protocol = "http";
  try { protocol = new URL(request.url).protocol.replace(/:$/, ""); } catch { return null; }
  if (protocol !== "http" && protocol !== "https") return null;
  try { return new URL(`${protocol}://${host}`).origin; } catch { return null; }
}

export function sameOrigin(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { if (origin === new URL(request.url).origin) return true; } catch { /* request URL can be unusable */ }
  return origin === originFromHost(request);
}

// Web Request exposes no socket peer. Only opt in behind a gateway that
// overwrites this single-address header AND prevents direct origin access.
export function webClientIp(request: Request): string {
  const header = process.env.HELIOS_WEB_IP_HEADER;
  const value = header ? request.headers.get(header)?.trim() : undefined;
  return value && isIP(value) ? value : "unknown";
}

export type Incident = "unauthorized" | "forbidden_origin" | "invalid_payload" | "rate_limited" | "bot_blocked" | "challenge" | "auth_failure" | "storage_failure";
type SecurityState = {
  privacyKey: string;
  startedAt: string;
  counts: Partial<Record<Incident, number>>;
  recent: { kind: Incident; at: string }[];
};
// Next can bundle this module into multiple route entrypoints in one process.
// Keep the counters and pseudonym key shared across those entrypoints/HMR.
const globalState = globalThis as typeof globalThis & { __heliosSecurity?: SecurityState };
const state = globalState.__heliosSecurity ??= {
  privacyKey: process.env.HELIOS_HASH_SECRET || randomBytes(32).toString("hex"),
  startedAt: new Date().toISOString(), counts: {}, recent: [],
};
export function privateHash(value: string): string {
  return createHmac("sha256", state.privacyKey).update(value).digest("hex");
}

export function recordIncident(kind: Incident) {
  state.counts[kind] = (state.counts[kind] || 0) + 1;
  state.recent.push({ kind, at: new Date().toISOString() });
  if (state.recent.length > 100) state.recent.shift();
}
export function securitySnapshot() {
  return { scope: "process" as const, startedAt: state.startedAt, counts: { ...state.counts }, recent: [...state.recent] };
}

const sensitive = /password|passwd|secret|token|authorization|cookie|email|user.?id|session.?id/i;
export function scrubTelemetry(value: unknown, depth = 0): unknown {
  if (depth > 5) return undefined;
  if (typeof value === "string") {
    if (value.startsWith("/") || /^https?:\/\//i.test(value)) return value.split(/[?#]/)[0].slice(0, 2048);
    return value.slice(0, 512);
  }
  if (value === null || typeof value === "boolean" || typeof value === "number") return value;
  if (Array.isArray(value)) return value.slice(0, 40).map(v => scrubTelemetry(v, depth + 1));
  if (typeof value === "object" && value) return Object.fromEntries(
    Object.entries(value).slice(0, 40)
      .filter(([key]) => !sensitive.test(key) && !["__proto__", "constructor", "prototype"].includes(key))
      .map(([key, v]) => [key.slice(0, 64), scrubTelemetry(v, depth + 1)])
  );
  return undefined;
}
