import { NextResponse } from "next/server";
import { z } from "zod";

import { supabaseEmailExists } from "@/lib/supabase/auth-server";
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
const emailSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
});

/** Email-first auth: does this address already have a Filary account? */
export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    recordIncident("forbidden_origin");
    return NextResponse.json({ ok: false, error: "origin_not_allowed" }, { status: 403, headers });
  }

  const rate = hitRateLimit(
    `web-lookup:${privateHash(webClientIp(request))}`,
    30,
    60_000
  );
  if (!rate.allowed) {
    recordIncident("rate_limited");
    return NextResponse.json(
      { ok: false, error: "Too many attempts." },
      {
        status: 429,
        headers: {
          ...headers,
          "Retry-After": String(Math.ceil(rate.retryAfterMs / 1000)),
        },
      }
    );
  }

  try {
    const parsed = emailSchema.safeParse(await readJson(request, 4096));
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400, headers });
    }
    const exists = await supabaseEmailExists(parsed.data.email);
    if (exists === null) {
      return NextResponse.json(
        { ok: true, exists: null, unknown: true },
        { headers }
      );
    }
    return NextResponse.json({ ok: true, exists }, { headers });
  } catch (error) {
    if (error instanceof RequestError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status, headers }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Authentication is temporarily unavailable." },
      { status: 503, headers }
    );
  }
}
