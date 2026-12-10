import { proprietaryJson } from "@/lib/proprietary-route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Proprietary product core — omitted from the public portfolio source. */
export async function GET() {
  return proprietaryJson();
}

export async function POST() {
  return proprietaryJson();
}

export async function PUT() {
  return proprietaryJson();
}

export async function PATCH() {
  return proprietaryJson();
}

export async function DELETE() {
  return proprietaryJson();
}
