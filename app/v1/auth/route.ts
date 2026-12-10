import { NextResponse } from "next/server";
import { rememberBetaEmail } from "@/lib/auth/beta-emails";
import { supabasePasswordAuth } from "@/lib/supabase/auth-server";
import { authSchema } from "@/lib/security";
import { assessRisk } from "@/lib/security";
import { hitRateLimit } from "@/lib/security";
import { readBetaAllowlist } from "@/lib/security";
import { privateHash, readJson, recordIncident, RequestError, sameOrigin, webClientIp } from "@/lib/security";

export const runtime = "nodejs";
const headers = { "Cache-Control": "no-store" };
const denyRisk = { score: 100, isBot: false, reasons: [], allow: false };
function reject(error: string, status: number, retryAfterMs?: number) {
  return NextResponse.json({ ok: false, error, risk: denyRisk, ...(retryAfterMs ? { retryAfterMs } : {}) }, {
    status, headers: { ...headers, ...(retryAfterMs ? { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } : {}) },
  });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) { recordIncident("forbidden_origin"); return reject("origin_not_allowed", 403); }
  let raw: unknown;
  try {
    raw = await readJson(request, 16 * 1024);
  } catch (error) {
    if (error instanceof RequestError) { recordIncident("invalid_payload"); return reject(error.message, error.status); }
    return reject("Authentication is temporarily unavailable.", 503);
  }
  const parsed = authSchema.safeParse(raw);
  const rate = hitRateLimit(`web-auth:${privateHash(webClientIp(request))}`, 8, 60_000);
  if (!rate.allowed) { recordIncident("rate_limited"); return reject("Too many attempts.", 429, rate.retryAfterMs); }
  try {
    const input = parsed.success ? { ...parsed.data, email: parsed.data.email.trim().toLowerCase() } : null;
    if (!input) return reject("invalid_payload", 400);
    const accountRate = hitRateLimit(`web-email:${privateHash(input.email)}`, 5, 300_000);
    if (!accountRate.allowed) { recordIncident("rate_limited"); return reject("Too many attempts.", 429, accountRate.retryAfterMs); }
    const risk = assessRisk({ userAgent: request.headers.get("user-agent") || "", signals: input.signals, email: input.email });
    if (!risk.allow || risk.isBot) { recordIncident("bot_blocked"); return reject("Unable to sign in right now.", 403); }
    if (risk.challenge && !readBetaAllowlist().has(input.email)) { recordIncident("challenge"); return reject("Additional verification required.", 401); }
    if (input.mode === "signup") {
      try { await rememberBetaEmail(input.email); } catch { /* the address list must not block account creation */ }
    }
    const origin = request.headers.get("origin") || new URL(request.url).origin;
    const result = await supabasePasswordAuth({
      ...input,
      redirectTo: input.mode === "signup" ? `${origin}/auth/reset` : undefined,
    });
    if (!result.ok) {
      if (result.error === "Authentication is temporarily unavailable.") return reject(result.error, 503);
      if (result.error === "Account creation is closed.") return reject(result.error, 403);
      if (result.accountExists) return NextResponse.json({ ...result, risk }, { headers });
      recordIncident("auth_failure");
      return reject(result.error || "Invalid email or password.", result.error === "Unable to complete signup. Check your email or try logging in." ? 400 : 401);
    }
    return NextResponse.json({ ...result, risk }, { headers });
  } catch (error) {
    if (error instanceof RequestError) { recordIncident("invalid_payload"); return reject(error.message, error.status); }
    return reject("Authentication is temporarily unavailable.", 503);
  }
}
