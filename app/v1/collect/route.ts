import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import { ingestHeliosRecord } from "@/lib/helios/store";
import {
  assertHeliosApiKey,
  corsHeaders,
  originAllowed,
} from "@/lib/helios/public-api";
import { collectSchema } from "@/lib/security";
import { hitRateLimit } from "@/lib/security";
import { assessRisk } from "@/lib/security";
import {
  privateHash,
  readJson,
  recordIncident,
  RequestError,
  scrubTelemetry,
  webClientIp,
} from "@/lib/security";

export const runtime = "nodejs";

function reply(request: Request, status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: corsHeaders(request) });
}

export function OPTIONS(request: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(request) });
}

/**
 * Public Helios collect endpoint for any allowed origin + project API key.
 * Served on getfilary.com and helios.getfilary.com as /v1/collect.
 */
export async function POST(request: Request) {
  if (!originAllowed(request)) {
    recordIncident("forbidden_origin");
    return reply(request, 403, { ok: false, error: "origin_not_allowed" });
  }
  if (!assertHeliosApiKey(request)) {
    recordIncident("unauthorized");
    return reply(request, 401, { ok: false, error: "Unauthorized" });
  }

  const ip = webClientIp(request);
  const ipHash = privateHash(ip);
  const rate = hitRateLimit(`v1-collect:${ipHash}`, 120, 60_000);
  if (!rate.allowed || !hitRateLimit("v1-collect:global", 1200, 60_000).allowed) {
    recordIncident("rate_limited");
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      {
        status: 429,
        headers: {
          ...corsHeaders(request),
          "Retry-After": String(Math.ceil(rate.retryAfterMs / 1000)),
        },
      }
    );
  }

  try {
    const raw = await readJson(request);
    const parsed = collectSchema.safeParse(raw);
    if (!parsed.success) {
      recordIncident("invalid_payload");
      return reply(request, 400, { ok: false, error: "invalid_payload" });
    }

    const risk = assessRisk({
      userAgent: request.headers.get("user-agent") || "",
      signals: parsed.data.signals,
    });
    if (risk.isBot || !risk.allow) {
      recordIncident("bot_blocked");
      return reply(request, 202, { ok: true });
    }

    const body = parsed.data;
    const now = Date.now();
    const projectKey = createHash("sha256")
      .update(`helios:${request.headers.get("x-helios-key") || ""}`)
      .digest("hex")
      .slice(0, 16);

    const saved = await ingestHeliosRecord({
      id: randomUUID(),
      receivedAt: now,
      visitorId: body.visitorId,
      sessionId: body.sessionId,
      events: body.events.map((event) => ({
        ...event,
        name: ["account_created", "login_success"].includes(event.name)
          ? `client_reported.${event.name}`
          : event.name,
        ts: event.ts && Math.abs(event.ts - now) < 86400_000 ? event.ts : now,
        path: event.path?.split(/[?#]/)[0],
        referrer: event.referrer?.split(/[?#]/)[0],
        properties: {
          ...(scrubTelemetry(event.properties) as Record<string, unknown> | undefined),
          projectKey,
        },
      })),
      context: {
        ...(scrubTelemetry(body.context) as Record<string, unknown> | undefined),
        projectKey,
      },
    });
    if (saved === "memory") recordIncident("storage_failure");

    return reply(request, 202, {
      ok: true,
      risk: { score: risk.score, isBot: risk.isBot },
    });
  } catch (error) {
    if (error instanceof RequestError) {
      recordIncident("invalid_payload");
      return reply(request, error.status, { ok: false, error: error.message });
    }
    recordIncident("storage_failure");
    return reply(request, 503, { ok: false, error: "temporarily_unavailable" });
  }
}
