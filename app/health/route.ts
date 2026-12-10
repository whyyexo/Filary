import { NextResponse } from "next/server";

import { corsHeaders } from "@/lib/helios/public-api";

export const runtime = "nodejs";

export function OPTIONS(request: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(request) });
}

export function GET(request: Request) {
  return NextResponse.json(
    { ok: true, service: "helios", version: "0.1.0" },
    { headers: corsHeaders(request) }
  );
}
