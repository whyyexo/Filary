import { NextResponse } from "next/server";

import { listShareChildren } from "@/lib/files/public-host";

type Ctx = { params: Promise<{ token: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const { token } = await ctx.params;
  const url = new URL(req.url);
  const folderId = url.searchParams.get("folderId");

  const data = await listShareChildren(token, folderId);
  return NextResponse.json({ ok: true, data });
}
