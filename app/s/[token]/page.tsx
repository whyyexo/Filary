import type { Metadata } from "next";

import { ShareViewer } from "@/components/public/share-viewer";
import {
  createPublicDownloadUrl,
  getFileByShareToken,
  listShareChildren,
} from "@/lib/files/public-host";
import { serviceSupabase } from "@/lib/supabase/service";

type Props = {
  params: Promise<{ token: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const node = await getFileByShareToken(token);
  return {
    title: node ? node.name : "Shared",
    robots: { index: false, follow: false },
  };
}

export default async function ShareTokenPage({ params }: Props) {
  const { token } = await params;
  const node = await getFileByShareToken(token);

  let ownerLabel: string | null = null;
  if (node) {
    const db = serviceSupabase();
    if (db) {
      const { data: ws } = await db
        .from("workspaces")
        .select("owner_id, name")
        .eq("id", node.workspaceId)
        .maybeSingle();
      const ownerId = (ws as { owner_id?: string; name?: string } | null)?.owner_id;
      const wsName = (ws as { name?: string } | null)?.name;
      if (ownerId) {
        const { data: profile } = await db
          .from("profiles")
          .select("display_name, full_name, username")
          .eq("id", ownerId)
          .maybeSingle();
        const p = profile as {
          display_name?: string | null;
          full_name?: string | null;
          username?: string | null;
        } | null;
        ownerLabel =
          p?.display_name ||
          p?.full_name ||
          wsName ||
          (p?.username ? `@${p.username}` : null);
      }
    }
  }

  const downloadUrl =
    node?.kind === "file" ? await createPublicDownloadUrl(node) : null;
  const children =
    node?.kind === "folder" ? await listShareChildren(token, node.id) : [];

  return (
    <ShareViewer
      token={token}
      initial={node}
      initialDownloadUrl={downloadUrl}
      initialChildren={children}
      ownerLabel={ownerLabel}
    />
  );
}
