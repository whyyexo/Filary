import { NextResponse } from "next/server";
import { z } from "zod";

import { exchangeGoogleIdToken } from "@/lib/auth/google-bridge";
import { rememberBetaEmail } from "@/lib/auth/beta-emails";
import { isFirebaseVerifyConfigured } from "@/lib/firebase/admin";
import { readBetaAllowlist } from "@/lib/security";
import {
  privateHash,
  readJson,
  recordIncident,
  RequestError,
  sameOrigin,
  webClientIp,
} from "@/lib/security";
import { hitRateLimit } from "@/lib/security";

export const runtime = "nodejs";

const headers = { "Cache-Control": "no-store" };
const bodySchema = z.object({
  idToken: z.string().min(20).max(8_000),
});

function reject(error: string, status: number, retryAfterMs?: number) {
  return NextResponse.json(
    { ok: false, error, ...(retryAfterMs ? { retryAfterMs } : {}) },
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

  if (!isFirebaseVerifyConfigured()) {
    return reject(
      "Firebase n’est pas configuré. Ajoute NEXT_PUBLIC_FIREBASE_PROJECT_ID (et les autres NEXT_PUBLIC_FIREBASE_*).",
      503
    );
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

  const rate = hitRateLimit(
    `web-google:${privateHash(webClientIp(request))}`,
    10,
    60_000
  );
  if (!rate.allowed) {
    recordIncident("rate_limited");
    return reject("Too many attempts.", 429, rate.retryAfterMs);
  }

  const betaLocked =
    (process.env.HELIOS_BETA_LOCKED ?? "1").trim() !== "0";
  const allowEmails = readBetaAllowlist();

  const result = await exchangeGoogleIdToken({
    idToken: parsed.data.idToken,
    betaLocked,
    allowEmails,
  });

  if (!result.ok) {
    if (result.error === "Account creation is closed.") {
      return reject(result.error, 403);
    }
    recordIncident("auth_failure");
    return reject(result.error || "Unable to sign in.", 401);
  }

  try {
    if (result.user?.email) await rememberBetaEmail(result.user.email);
  } catch {
    // non-blocking
  }

  return NextResponse.json(
    {
      ok: true,
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      displayName: result.displayName,
      avatarUrl: result.avatarUrl,
    },
    { headers }
  );
}
