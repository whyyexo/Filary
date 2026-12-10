import { slugifyFileName } from "@/lib/files/slug";
import type { FileNode, PublicUserHost } from "@/lib/files/types";
import { serviceSupabase } from "@/lib/supabase/service";

type FileRow = {
  id: string;
  workspace_id: string;
  parent_id: string | null;
  name: string;
  slug: string | null;
  kind: string;
  mime_type: string | null;
  size_bytes: number | null;
  storage_path: string;
  visibility: string;
  share_token: string | null;
  icon?: string | null;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string | null;
};

function mapRow(row: FileRow): FileNode {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    parentId: row.parent_id,
    name: row.name,
    slug: row.slug || slugifyFileName(row.name),
    kind: row.kind === "folder" ? "folder" : "file",
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    storagePath: row.storage_path,
    visibility:
      row.visibility === "public" || row.visibility === "unlisted"
        ? row.visibility
        : "private",
    shareToken: row.share_token,
    icon: row.icon || null,
    uploadedBy: row.uploaded_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
  };
}

const DEMO_HOST: PublicUserHost = {
  username: "fx",
  displayName: "Alex",
  fullName: "Alex Martin",
  avatarUrl: "/u/demo-avatar.png",
  businessName: "Filary Studio",
  workspaceId: "demo-workspace",
  userId: "demo-user",
  storefront: {
    handle: "fx",
    status: "published",
    bio: "Design & product for freelancers.",
    tagline: "Filary Studio",
    location: "Montréal",
  },
};

type ProfileRow = {
  id: string;
  username: string | null;
  display_name: string | null;
  full_name: string | null;
  avatar_url: string | null;
};

type WorkspaceRow = { id: string; name: string };

const PROFILE_COLS = "id, username, display_name, full_name, avatar_url";

/** Variantes de slug : `fx-bergeron` ↔ `fx_bergeron` (anciens usernames en `_`). */
function usernameCandidates(key: string): string[] {
  const out = new Set<string>([key]);
  out.add(key.replace(/-/g, "_"));
  out.add(key.replace(/_/g, "-"));
  return [...out].filter(Boolean);
}

export async function resolveUserHost(
  username: string
): Promise<PublicUserHost | null> {
  let decoded = username;
  try {
    decoded = decodeURIComponent(username);
  } catch {
    // slug déjà décodé
  }
  const key = decoded.trim().toLowerCase();
  if (!key) return null;

  const db = serviceSupabase();
  if (!db) {
    if (key === "fx") return DEMO_HOST;
    return {
      username: key,
      displayName: key,
      fullName: key,
      avatarUrl: null,
      businessName: null,
      workspaceId: "",
      userId: "",
      storefront: null,
    };
  }

  const candidates = usernameCandidates(key);

  // `.in` = égalité exacte (ilike traitait `_` comme joker → doublons → maybeSingle null → 404).
  const { data: profileRows } = await db
    .from("profiles")
    .select(PROFILE_COLS)
    .in("username", candidates)
    .limit(1);
  let profile = ((profileRows || [])[0] as ProfileRow | undefined) ?? null;

  if (!profile) {
    // Casse mixte en base : comparaison insensible sans joker.
    for (const c of candidates) {
      const { data: rows } = await db
        .from("profiles")
        .select(PROFILE_COLS)
        .ilike("username", c.replace(/[\\%_]/g, (m) => `\\${m}`))
        .limit(1);
      const row = (rows || [])[0] as ProfileRow | undefined;
      if (row) {
        profile = row;
        break;
      }
    }
  }

  // Slug = handle de storefront (ex. `fx-bergeron`) → propriétaire du workspace.
  let handleWorkspace: WorkspaceRow | null = null;
  if (!profile) {
    const { data: sfRows } = await db
      .from("storefronts")
      .select("workspace_id")
      .in("handle", candidates)
      .limit(1);
    const wsId = (sfRows || [])[0] as { workspace_id: string } | undefined;
    if (wsId) {
      const { data: ws } = await db
        .from("workspaces")
        .select("id, name, owner_id")
        .eq("id", wsId.workspace_id)
        .maybeSingle();
      const w = ws as (WorkspaceRow & { owner_id: string | null }) | null;
      if (w?.owner_id) {
        const { data: owner } = await db
          .from("profiles")
          .select(PROFILE_COLS)
          .eq("id", w.owner_id)
          .maybeSingle();
        profile = (owner as ProfileRow | null) ?? null;
        handleWorkspace = w ? { id: w.id, name: w.name } : null;
      }
    }
  }

  if (!profile) {
    if (key === "fx") return DEMO_HOST;
    return null;
  }

  let workspace: WorkspaceRow | null = handleWorkspace;
  if (!workspace) {
    const { data: owned } = await db
      .from("workspaces")
      .select("id, name")
      .eq("owner_id", profile.id)
      .order("created_at", { ascending: true })
      .limit(1);
    workspace = ((owned || [])[0] as WorkspaceRow | undefined) ?? null;
  }
  if (!workspace) {
    const { data: member } = await db
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", profile.id)
      .limit(1);
    const wsId = (member || [])[0] as { workspace_id: string } | undefined;
    if (wsId) {
      const { data: ws } = await db
        .from("workspaces")
        .select("id, name")
        .eq("id", wsId.workspace_id)
        .maybeSingle();
      workspace = (ws as WorkspaceRow | null) ?? null;
    }
  }

  if (!workspace && key === "fx") return DEMO_HOST;

  const { data: storefront } = workspace
    ? await db
        .from("storefronts")
        .select("handle, status, bio, tagline, location")
        .eq("workspace_id", workspace.id)
        .maybeSingle()
    : { data: null };

  const p = profile;
  const sf = storefront as
    | {
        handle: string;
        status: "draft" | "published";
        bio: string;
        tagline: string;
        location: string;
      }
    | null;

  const slug = (p.username || key).toLowerCase();
  return {
    username: slug,
    displayName: p.display_name || p.full_name || slug,
    fullName: p.full_name || p.display_name || slug,
    avatarUrl: p.avatar_url,
    businessName: workspace?.name ?? null,
    workspaceId: workspace?.id ?? "",
    userId: p.id,
    storefront: sf
      ? {
          handle: sf.handle,
          status: sf.status,
          bio: sf.bio,
          tagline: sf.tagline,
          location: sf.location,
        }
      : null,
  };
}

export async function listPublicFiles(
  username: string,
  parentId: string | null = null
): Promise<FileNode[]> {
  const db = serviceSupabase();
  if (!db) return [];

  const { data, error } = await db.rpc("list_public_files", {
    p_username: username,
    p_parent_id: parentId,
  });

  if (error || !data) {
    // Fallback direct query if RPC not applied yet
    const host = await resolveUserHost(username);
    if (!host?.workspaceId) return [];
    let q = db
      .from("files")
      .select(
        "id, workspace_id, parent_id, name, slug, kind, mime_type, size_bytes, storage_path, visibility, share_token, uploaded_by, created_at, updated_at"
      )
      .eq("workspace_id", host.workspaceId)
      .eq("visibility", "public")
      .order("kind", { ascending: false })
      .order("name", { ascending: true });
    q = parentId ? q.eq("parent_id", parentId) : q.is("parent_id", null);
    const res = await q;
    return ((res.data || []) as FileRow[]).map(mapRow);
  }

  return (data as FileRow[]).map(mapRow);
}

export async function resolvePublicFilePath(
  username: string,
  slugs: string[]
): Promise<FileNode | null> {
  if (!slugs.length) return null;
  const db = serviceSupabase();
  if (!db) return null;

  const { data, error } = await db.rpc("resolve_public_file_path", {
    p_username: username,
    p_slugs: slugs,
  });

  if (!error && data) return mapRow(data as FileRow);

  const host = await resolveUserHost(username);
  if (!host?.workspaceId) return null;

  let parentId: string | null = null;
  let node: FileRow | null = null;
  for (const slug of slugs) {
    let q = db
      .from("files")
      .select(
        "id, workspace_id, parent_id, name, slug, kind, mime_type, size_bytes, storage_path, visibility, share_token, uploaded_by, created_at, updated_at"
      )
      .eq("workspace_id", host.workspaceId)
      .eq("slug", slug)
      .in("visibility", ["public", "unlisted"]);
    q = parentId ? q.eq("parent_id", parentId) : q.is("parent_id", null);
    const { data: row } = await q.maybeSingle();
    if (!row) return null;
    node = row as FileRow;
    parentId = node.id;
  }
  return node ? mapRow(node) : null;
}

export async function getFileByShareToken(
  token: string
): Promise<FileNode | null> {
  const db = serviceSupabase();
  if (!db) return null;

  const { data, error } = await db.rpc("get_file_by_share_token", {
    p_token: token,
  });
  if (!error && data) return mapRow(data as FileRow);

  const { data: row } = await db
    .from("files")
    .select(
      "id, workspace_id, parent_id, name, slug, kind, mime_type, size_bytes, storage_path, visibility, share_token, uploaded_by, created_at, updated_at"
    )
    .eq("share_token", token)
    .in("visibility", ["public", "unlisted"])
    .maybeSingle();

  return row ? mapRow(row as FileRow) : null;
}

/** Direct children under a shared folder (any visibility — access via token). */
export async function listShareChildren(
  token: string,
  folderId?: string | null
): Promise<FileNode[]> {
  const db = serviceSupabase();
  if (!db) return [];

  const { data, error } = await db.rpc("list_share_children", {
    p_token: token,
    p_folder_id: folderId ?? null,
  });

  if (!error && data) return (data as FileRow[]).map(mapRow);

  const root = await getFileByShareToken(token);
  if (!root || root.kind !== "folder") return [];

  const parentId = folderId || root.id;
  if (folderId && folderId !== root.id) {
    let cur: string | null = folderId;
    let under = false;
    for (let i = 0; i < 32 && cur; i++) {
      if (cur === root.id) {
        under = true;
        break;
      }
      const parentLookup = await db
        .from("files")
        .select("parent_id")
        .eq("id", cur)
        .maybeSingle();
      const parentRow = parentLookup.data as
        | { parent_id: string | null }
        | null;
      cur = parentRow?.parent_id ?? null;
    }
    if (!under) return [];
  }

  const { data: rows } = await db
    .from("files")
    .select(
      "id, workspace_id, parent_id, name, slug, kind, mime_type, size_bytes, storage_path, visibility, share_token, uploaded_by, created_at, updated_at"
    )
    .eq("parent_id", parentId)
    .order("kind", { ascending: false })
    .order("name", { ascending: true });

  return ((rows || []) as FileRow[]).map(mapRow);
}

export async function createPublicDownloadUrl(
  node: FileNode
): Promise<string | null> {
  if (node.kind !== "file" || !node.storagePath || node.storagePath === "pending") {
    return null;
  }
  const db = serviceSupabase();
  if (!db) return null;
  const { data, error } = await db.storage
    .from("workspace-files")
    .createSignedUrl(node.storagePath, 60 * 15);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export async function listStorefrontServices(workspaceId: string) {
  const db = serviceSupabase();
  if (!db || !workspaceId) return [];
  const { data } = await db
    .from("storefront_services")
    .select("id, title, description, price_cents, price_suffix, badge, sort_order")
    .eq("workspace_id", workspaceId)
    .order("sort_order", { ascending: true });
  return data || [];
}

export async function listStorefrontLinks(workspaceId: string) {
  const db = serviceSupabase();
  if (!db || !workspaceId) return [];
  const { data } = await db
    .from("storefront_links")
    .select("id, label, subtitle, url, sort_order")
    .eq("workspace_id", workspaceId)
    .order("sort_order", { ascending: true });
  return data || [];
}
