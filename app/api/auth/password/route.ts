import { NextResponse } from "next/server";
import { z } from "zod";

import { rememberBetaEmail } from "@/lib/auth/beta-emails";
import { supabasePasswordAuth } from "@/lib/supabase/auth-server";
import {
  hitRateLimit,
  privateHash,
  readJson,
  recordIncident,
  RequestError,
  sameOrigin,
  webClientIp,
} from "@/lib/security";

export const runtime = "nodejs";

const headers = { "Cache-Control": "no-store" };

const bodySchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
  password: z.string().min(8).max(128),
  mode: z.enum(["login", "signup"]),
});

function reject(error: string, status: number, retryAfterMs?: number) {
  return NextResponse.json(
    { ok: false, error },
    {
      status,
      headers: {
        ...headers,
        ...(retryAfterMs
          ? { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) }
          : {}),
      },
    }
  );
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    recordIncident("forbidden_origin");
    return reject("origin_not_allowed", 403);
  }

  let raw: unknown;
  try {
    raw = await readJson(request, 16 * 1024);
  } catch (error) {
    if (error instanceof RequestError) {
      recordIncident("invalid_payload");
      return reject(error.message, error.status);
    }
    return reject("Authentication is temporarily unavailable.", 503);
  }

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) return reject("invalid_payload", 400);

  const ipRate = hitRateLimit(
    `web-auth:${privateHash(webClientIp(request))}`,
    8,
    60_000
  );
  if (!ipRate.allowed) {
    recordIncident("rate_limited");
    return reject("Too many attempts.", 429, ipRate.retryAfterMs);
  }

  const email = parsed.data.email;
  const emailRate = hitRateLimit(`web-email:${privateHash(email)}`, 5, 300_000);
  if (!emailRate.allowed) {
    recordIncident("rate_limited");
    return reject("Too many attempts.", 429, emailRate.retryAfterMs);
  }

  if (parsed.data.mode === "signup") {
    try {
      await rememberBetaEmail(email);
    } catch {
      /* non-blocking */
    }
  }

  const host = request.headers.get("host")?.split(":")[0]?.toLowerCase() || "";
  const authHost = (process.env.NEXT_PUBLIC_AUTH_HOST || "auth.getfilary.com").trim();
  const resetUrl =
    host === "localhost" || host === "127.0.0.1"
      ? `${request.headers.get("origin") || new URL(request.url).origin}/auth/reset`
      : `https://${authHost}/reset`;
  const result = await supabasePasswordAuth({
    email,
    password: parsed.data.password,
    mode: parsed.data.mode,
    redirectTo: parsed.data.mode === "signup" ? resetUrl : undefined,
  });

  if (!result.ok) {
    if (result.error === "Authentication is temporarily unavailable.") {
      return reject(result.error, 503);
    }
    if (result.error === "Account creation is closed.") {
      return reject(result.error, 403);
    }
    if (result.accountExists) {
      return NextResponse.json({ ...result }, { headers });
    }
    recordIncident("auth_failure");
    return reject(
      result.error || "Invalid email or password.",
      result.error ===
        "Unable to complete signup. Check your email or try logging in."
        ? 400
        : 401
    );
  }

  return NextResponse.json({ ...result }, { headers });
}
