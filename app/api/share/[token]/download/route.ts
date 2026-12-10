import { NextResponse } from "next/server";

import {
  createPublicDownloadUrl,
  getFileByShareToken,
  listShareChildren,
} from "@/lib/files/public-host";
import type { FileNode } from "@/lib/files/types";
import { serviceSupabase } from "@/lib/supabase/service";

type Ctx = { params: Promise<{ token: string }> };

async function findUnderShare(
  token: string,
  fileId: string
): Promise<FileNode | null> {
  const root = await getFileByShareToken(token);
  if (!root) return null;
  if (root.id === fileId) return root;

  if (root.kind !== "folder") return null;

  // BFS under share root (bounded)
  const queue: string[] = [root.id];
  const seen = new Set<string>();
  while (queue.length && seen.size < 500) {
    const parentId = queue.shift()!;
    if (seen.has(parentId)) continue;
    seen.add(parentId);
    const kids = await listShareChildren(token, parentId);
    for (const kid of kids) {
      if (kid.id === fileId) return kid;
      if (kid.kind === "folder") queue.push(kid.id);
    }
  }
  return null;
}

export async function GET(req: Request, ctx: Ctx) {
  const { token } = await ctx.params;
  const url = new URL(req.url);
  const fileId = url.searchParams.get("fileId");
  if (!fileId) {
    return NextResponse.json({ ok: false, error: "Missing fileId" }, { status: 400 });
  }

  const node = await findUnderShare(token, fileId);
  if (!node || node.kind !== "file") {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  const signed = await createPublicDownloadUrl(node);
  if (signed) {
    return NextResponse.json({
      ok: true,
      data: { url: signed, name: node.name },
    });
  }

  // Fallback: direct storage via service client
  const db = serviceSupabase();
  if (!db || !node.storagePath || node.storagePath === "pending") {
    return NextResponse.json(
      { ok: false, error: "Download unavailable" },
      { status: 404 }
    );
  }
  const { data, error } = await db.storage
    .from("workspace-files")
    .createSignedUrl(node.storagePath, 60 * 15);
  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { ok: false, error: error?.message || "Signed URL failed" },
      { status: 500 }
    );
  }
  return NextResponse.json({
    ok: true,
    data: { url: data.signedUrl, name: node.name },
  });
}
