import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { betaAllowsEmail } from "../lib/security/beta-access";
import { readJson, RequestError, securitySnapshot, scrubTelemetry } from "../lib/security/http-security";
import { hitRateLimit } from "../lib/security/rate-limit";

const folder = mkdtempSync(join(tmpdir(), "filary-security-"));
process.env.HELIOS_WEB_LOCAL_STORE = join(folder, "events.jsonl");
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
delete process.env.HELIOS_WEB_IP_HEADER;
let admin: typeof import("../app/api/helios/admin/route").GET;
let ingest: typeof import("../app/api/helios/ingest/route").POST;
let auth: typeof import("../app/v1/auth/route").POST;
let lookup: typeof import("../app/v1/auth/lookup/route").POST;
before(async () => {
  admin = (await import("../app/api/helios/admin/route")).GET;
  ingest = (await import("../app/api/helios/ingest/route")).POST;
  auth = (await import("../app/v1/auth/route")).POST;
  lookup = (await import("../app/v1/auth/lookup/route")).POST;
});
after(() => rmSync(folder, { recursive: true, force: true }));
const payload = { visitorId: "visitor-test", sessionId: "session-test", events: [{ name: "page_view" }] };
const credentials = { ...payload, email: "person@example.test", password: "TestPasswordOnly123!", mode: "login" };
function request(path: string, body: unknown, headers: Record<string, string> = {}) {
  return new Request(`http://localhost${path}`, { method: "POST", headers: { "content-type": "application/json", "user-agent": "Mozilla/5.0", ...headers }, body: JSON.stringify(body) });
}

test("a forged admin metadata cookie cannot access visitor data", async () => {
  for (const cookie of ["", `kivo_session=${encodeURIComponent(JSON.stringify({ appRole: "admin" }))}`, "kivo_access_token=%E0%A4%A", "kivo_access_token=forged;kivo_access_token=duplicate"]) {
    const response = await admin(new Request("http://localhost/api/helios/admin", { headers: { cookie } }));
    assert.equal(response.status, 401);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.equal("journeys" in await response.json(), false);
  }
});

test("admin requires a valid Auth user AND their protected database role, including revocation", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://supabase.example.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "public-test-key";
  const original = globalThis.fetch;
  let role = "user";
  let validUser = true;
  let calls = 0;
  globalThis.fetch = async (input, init) => {
    calls++;
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer signed-test-token");
    const url = String(input);
    if (url.endsWith("/auth/v1/user")) return Response.json(validUser ? { id: "verified-user", email: "admin@example.test" } : { message: "invalid JWT" }, { status: validUser ? 200 : 401 });
    assert.match(url, /\/rest\/v1\/profiles\?/);
    assert.equal(new URL(url).searchParams.get("id"), "eq.verified-user");
    return Response.json({ app_role: role });
  };
  const req = () => new Request("http://localhost/api/helios/admin", { headers: { authorization: "Bearer signed-test-token" } });
  try {
    assert.equal((await admin(req())).status, 401);
    role = "admin";
    assert.equal((await admin(req())).status, 200);
    role = "user";
    assert.equal((await admin(req())).status, 401);
    validUser = false;
    role = "admin";
    assert.equal((await admin(req())).status, 401);
    assert.equal(calls, 7);
  } finally { globalThis.fetch = original; delete process.env.NEXT_PUBLIC_SUPABASE_URL; delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; }
});

test("collect rejects invalid events, null, oversized bodies and foreign origins", async () => {
  for (const body of [null, [], {}, { ...payload, events: [null] }, { ...payload, events: [{ name: {} }] }, { ...payload, events: Array(41).fill({ name: "x" }) }]) {
    assert.equal((await ingest(request("/api/helios/ingest", body))).status, 400);
  }
  assert.equal((await ingest(request("/api/helios/ingest", { data: "x".repeat(70_000) }))).status, 413);
  assert.equal((await ingest(request("/api/helios/ingest", payload, { origin: "https://evil.example" }))).status, 403);
  assert.equal((await ingest(request("/api/helios/ingest", payload, { origin: "http://127.0.0.1:3000", host: "127.0.0.1:3000", "sec-fetch-site": "cross-site" }))).status, 403);
  assert.equal((await ingest(request("/api/helios/ingest", payload, { "content-type": "text/plain" }))).status, 415);
});

test("body size guard counts actual bytes even with a forged Content-Length", async () => {
  const req = request("/test", { value: "x".repeat(70_000) }, { "content-length": "1" });
  await assert.rejects(
    () => readJson(req),
    (error: unknown) => error instanceof RequestError && error.status === 413
  );
});

test("collect removes claimed identity and sensitive telemetry, with atomic concurrent writes", async () => {
  const event = { name: "identify", path: "/reset?access_token=secret#fragment", properties: { email: "victim@example.test", userId: "victim", nested: { password: "secret", click: "safe" } } };
  const responses = await Promise.all(Array.from({ length: 4 }, (_, i) => ingest(request("/api/helios/ingest", { ...payload, visitorId: `visitor-${i}`, email: "victim@example.test", userId: "victim", events: [event] }))));
  assert.ok(responses.every(res => res.status === 202));
  const raw = readFileSync(process.env.HELIOS_WEB_LOCAL_STORE!, "utf8");
  assert.equal(raw.includes("secret"), false);
  assert.equal(raw.includes("victim"), false);
  const rows = raw.trim().split("\n").map(line => JSON.parse(line));
  assert.equal(rows.length, 4);
  assert.equal(rows[0].events[0].path, "/reset");
  assert.equal(rows[0].events[0].properties.nested.click, "safe");
});

test("collect accepts the host the browser used when Next rewrites the request URL", async () => {
  assert.equal((await ingest(request("/api/helios/ingest", payload, { origin: "http://127.0.0.1:3000", host: "127.0.0.1:3000" }))).status, 202);
});

test("closed beta admits only emails listed in HELIOS_BETA_ALLOW_EMAILS", () => {
  const previous = process.env.HELIOS_BETA_ALLOW_EMAILS;
  const locked = process.env.HELIOS_BETA_LOCKED;
  delete process.env.HELIOS_BETA_LOCKED;
  process.env.HELIOS_BETA_ALLOW_EMAILS = "owner@example.test";
  try {
    assert.equal(betaAllowsEmail("person@example.test"), false);
    assert.equal(betaAllowsEmail("Owner@example.test"), true);
    process.env.HELIOS_BETA_LOCKED = "0";
    assert.equal(betaAllowsEmail("person@example.test"), true);
  } finally {
    if (previous === undefined) delete process.env.HELIOS_BETA_ALLOW_EMAILS;
    else process.env.HELIOS_BETA_ALLOW_EMAILS = previous;
    if (locked === undefined) delete process.env.HELIOS_BETA_LOCKED;
    else process.env.HELIOS_BETA_LOCKED = locked;
  }
});

test("open signup creates an account and lookup does not require a beta code", async () => {
  const previousFile = process.env.BETA_EMAILS_FILE;
  const previousUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const previousKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const previousService = process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.HELIOS_BETA_LOCKED;
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.BETA_EMAILS_FILE = join(folder, "beta-emails.jsonl");
  try {
    const lookedUp = await lookup(request("/v1/auth/lookup", { email: "person@example.test" }));
    assert.equal(lookedUp.status, 200);
    const lookedBody = await lookedUp.json();
    // Without service role, lookup must not invent "exists: false".
    assert.equal(lookedBody.exists, null);
    assert.equal(lookedBody.unknown, true);
    const saved = await auth(request("/v1/auth", { ...credentials, mode: "signup" }));
    assert.equal(saved.status, 503);
    const body = await saved.json();
    assert.equal(body.ok, false);
    assert.equal(body.accessToken, undefined);
    assert.equal(readFileSync(process.env.BETA_EMAILS_FILE, "utf8").includes("person@example.test"), true);
    assert.equal(readFileSync(process.env.BETA_EMAILS_FILE, "utf8").includes("TestPasswordOnly123!"), false);
  } finally {
    if (previousFile === undefined) delete process.env.BETA_EMAILS_FILE;
    else process.env.BETA_EMAILS_FILE = previousFile;
    if (previousUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = previousUrl;
    if (previousKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = previousKey;
    if (previousService === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previousService;
  }
});

test("open Next auth validates shapes, rejects bots/challenge bypass, and cannot use fake IPs to evade limits", async () => {
  process.env.HELIOS_BETA_LOCKED = "0";
  assert.equal((await auth(request("/v1/auth", credentials, { origin: "https://evil.example" }))).status, 403);
  for (const body of [null, { ...credentials, email: {} }, { ...credentials, password: 123 }, { ...credentials, mode: "admin" }]) {
    assert.equal((await auth(request("/v1/auth", body))).status, 400);
  }
  assert.equal((await auth(request("/v1/auth", { ...credentials, signals: { honeypot: "bot" } }))).status, 403);
  assert.equal((await auth(request("/v1/auth", { ...credentials, signals: { fillMs: 200 }, challengeToken: "fake" }))).status, 401);
  let limited = false;
  for (let i = 0; i < 12; i++) {
    const response = await auth(request("/v1/auth", credentials, { "x-forwarded-for": `192.0.2.${i}`, "x-real-ip": `198.51.100.${i}` }));
    assert.equal(response.headers.get("cache-control"), "no-store");
    if (response.status === 429) {
      assert.ok(response.headers.get("retry-after"));
      limited = true;
      break;
    }
    assert.equal(response.status, 503);
  }
  assert.equal(limited, true);
});

test("public status never fetches a caller-controlled Host and coalesces concurrent checks", async () => {
  const status = (await import("../app/api/status/route")).GET;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://supabase.example.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-public";
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async input => { calls++; assert.equal(String(input), "https://supabase.example.test/auth/v1/health"); return Response.json({ ok: true }); };
  try {
    const results = await Promise.all(Array.from({ length: 10 }, () => status()));
    assert.equal(calls, 1);
    assert.ok(results.every(r => r.status === 200));
  } finally { globalThis.fetch = original; delete process.env.NEXT_PUBLIC_SUPABASE_URL; delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; }
});

test("security monitoring records rejections without request contents", () => {
  const snapshot = securitySnapshot();
  assert.ok(snapshot.counts.unauthorized! >= 4);
  assert.ok(snapshot.counts.invalid_payload! >= 6);
  assert.ok(snapshot.counts.rate_limited! >= 1);
  assert.ok(snapshot.recent.length <= 100);
  assert.equal(JSON.stringify(snapshot).includes("Password"), false);
  assert.equal(JSON.stringify(scrubTelemetry(JSON.parse('{"__proto__":{"admin":true},"ok":1}'))), '{"ok":1}');
});

test("rate limiter fails closed when adversaries fill its bucket budget", () => {
  for (let i = 0; i < 10_000; i++) hitRateLimit(`capacity-${i}`, 1, 60_000);
  assert.equal(hitRateLimit("fresh-attacker", 100, 60_000).allowed, false);
});
