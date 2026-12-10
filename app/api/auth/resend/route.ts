import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import {
  hitRateLimit,
  privateHash,
  readJson,
  recordIncident,
  RequestError,
  sameOrigin,
  webClientIp,
} from "@/lib/security";
import { runtimeEnv } from "@/lib/supabase/runtime-env";

export const runtime = "nodejs";

const headers = { "Cache-Control": "no-store" };

const bodySchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
});

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    recordIncident("forbidden_origin");
    return NextResponse.json(
      { ok: false, error: "origin_not_allowed" },
      { status: 403, headers }
    );
  }

  let raw: unknown;
  try {
    raw = await readJson(request, 8 * 1024);
  } catch (error) {
    if (error instanceof RequestError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status, headers }
      );
    }
    return NextResponse.json(
      { ok: false, error: "unavailable" },
      { status: 503, headers }
    );
  }

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "invalid_payload" },
      { status: 400, headers }
    );
  }

  const ipRate = hitRateLimit(
    `web-resend:${privateHash(webClientIp(request))}`,
    3,
    300_000
  );
  if (!ipRate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts." },
      { status: 429, headers }
    );
  }

  const url = runtimeEnv("NEXT_PUBLIC_SUPABASE_URL");
  const anonKey = runtimeEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!url || !anonKey) {
    return NextResponse.json(
      { ok: false, error: "unavailable" },
      { status: 503, headers }
    );
  }

  const sb = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await sb.auth.resend({
    type: "signup",
    email: parsed.data.email,
  });
  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 400, headers }
    );
  }
  return NextResponse.json({ ok: true }, { headers });
}
