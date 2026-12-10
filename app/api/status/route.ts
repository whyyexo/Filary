import { NextResponse } from "next/server";
import { runtimeEnv } from "@/lib/supabase/runtime-env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ServiceStatus = { id: string; label: string; ok: boolean; latencyMs: number };
let snapshot: { at: number; services: ServiceStatus[] } | undefined;
let inFlight: Promise<ServiceStatus[]> | undefined;

async function checkServices(): Promise<ServiceStatus[]> {
  const started = Date.now();
  let authOk = false;
  const url = runtimeEnv("NEXT_PUBLIC_SUPABASE_URL");
  const key = runtimeEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (url && key) {
    try {
      // Configured backend only: never build a fetch target from Host/request.url.
      const target = new URL("/auth/v1/health", url);
      if (target.protocol === "https:") {
        const response = await fetch(target, { headers: { apikey: key }, redirect: "error", signal: AbortSignal.timeout(3000), cache: "no-store" });
        authOk = response.ok;
        await response.body?.cancel();
      }
    } catch { /* dependency unavailable */ }
  }
  return [
    { id: "app", label: "App runtime", ok: true, latencyMs: 0 },
    { id: "auth", label: "Auth dependency", ok: authOk, latencyMs: Date.now() - started },
    { id: "api", label: "API runtime", ok: true, latencyMs: 0 },
  ];
}

export async function GET() {
  if (!snapshot || Date.now() - snapshot.at > 30_000) {
    inFlight ||= checkServices().then(services => {
      snapshot = { at: Date.now(), services };
      return services;
    }).finally(() => { inFlight = undefined; });
    await inFlight;
  }
  const { services, at } = snapshot!;
  const operational = services.every(service => service.ok);
  return NextResponse.json({ ok: operational, status: operational ? "operational" : "degraded", checkedAt: new Date(at).toISOString(),
    scope: "runtime_and_auth_dependency", services, bars: services.map(({ id, ok, latencyMs }) => ({ id, ok, latencyMs })),
  }, { headers: { "Cache-Control": "public, max-age=15, s-maxage=30" } });
}
