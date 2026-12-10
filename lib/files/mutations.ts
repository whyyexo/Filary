import {
  breadcrumbDemo,
  countDemoFiles,
  createDemoFolder,
  deleteDemoFile,
  downloadDemoBlob,
  getDemoFile,
  listDemoAllFiles,
  listDemoFiles,
  pathSlugsDemo,
  moveDemoFile,
  shareDemoFile,
  updateDemoFile,
  uploadDemoFile,
} from "@/lib/files/demo-store";
import { randomShareToken, slugifyFileName, uniqueSlug } from "@/lib/files/slug";
import {
  FILES_BUCKET,
  FREE_FILE_LIMIT,
  PLUS_FILE_LIMIT,
  type FileNode,
  type FileVisibility,
  type MutationResult,
} from "@/lib/files/types";
import type { SupabaseClient } from "@supabase/supabase-js";

import { createAuthedSupabase } from "@/lib/supabase/browser";

type Row = {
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
  icon: string | null;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string | null;
};

function mapRow(row: Row): FileNode {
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

const SELECT =
  "id, workspace_id, parent_id, name, slug, kind, mime_type, size_bytes, storage_path, visibility, share_token, icon, uploaded_by, created_at, updated_at";

async function allocateLiveSlug(
  client: SupabaseClient,
  workspaceId: string,
  parentId: string | null,
  name: string
) {
  let q = client
    .from("files")
    .select("slug")
    .eq("workspace_id", workspaceId);
  q = parentId ? q.eq("parent_id", parentId) : q.is("parent_id", null);
  const { data } = await q;
  const taken = new Set<string>(
    ((data || []) as { slug: string | null }[])
      .map((r) => r.slug || "")
      .filter(Boolean)
  );
  return uniqueSlug(slugifyFileName(name), taken);
}

export async function listFiles(opts: {
  mode: "demo" | "live";
  accessToken?: string;
  workspaceId?: string;
  parentId?: string | null;
}): Promise<MutationResult<FileNode[]>> {
  if (opts.mode === "demo") {
    return { ok: true, data: listDemoFiles(opts.parentId ?? null) };
  }
  if (!opts.accessToken || !opts.workspaceId) {
    return { ok: false, error: "Session ou workspace manquant." };
  }
  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return { ok: false, error: created.error };

  let q = created.client
    .from("files")
    .select(SELECT)
    .eq("workspace_id", opts.workspaceId)
    .order("kind", { ascending: false })
    .order("name", { ascending: true });
  q =
    opts.parentId == null || opts.parentId === ""
      ? q.is("parent_id", null)
      : q.eq("parent_id", opts.parentId);

  const { data, error } = await q;
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: (data as Row[]).map(mapRow) };
}

/** Flat list of every file in the workspace (All view — no libraries). */
export async function listAllFiles(opts: {
  mode: "demo" | "live";
  accessToken?: string;
  workspaceId?: string;
}): Promise<MutationResult<FileNode[]>> {
  if (opts.mode === "demo") {
    return { ok: true, data: listDemoAllFiles() };
  }
  if (!opts.accessToken || !opts.workspaceId) {
    return { ok: false, error: "Session ou workspace manquant." };
  }
  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return { ok: false, error: created.error };

  const { data, error } = await created.client
    .from("files")
    .select(SELECT)
    .eq("workspace_id", opts.workspaceId)
    .eq("kind", "file")
    .order("name", { ascending: true });

  if (error) return { ok: false, error: error.message };
  return { ok: true, data: (data as Row[]).map(mapRow) };
}

export async function createFolder(opts: {
  mode: "demo" | "live";
  accessToken?: string;
  workspaceId?: string;
  userId?: string;
  name: string;
  parentId?: string | null;
  icon?: string | null;
}): Promise<MutationResult<FileNode>> {
  const name = opts.name.trim() || "Untitled folder";
  const icon = opts.icon?.trim() || null;
  if (opts.mode === "demo") {
    return {
      ok: true,
      data: createDemoFolder({
        name,
        parentId: opts.parentId ?? null,
        icon,
      }),
    };
  }
  if (!opts.accessToken || !opts.workspaceId) {
    return { ok: false, error: "Session ou workspace manquant." };
  }
  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return { ok: false, error: created.error };

  const slug = await allocateLiveSlug(
    created.client,
    opts.workspaceId,
    opts.parentId ?? null,
    name
  );

  const { data, error } = await created.client
    .from("files")
    .insert({
      workspace_id: opts.workspaceId,
      parent_id: opts.parentId ?? null,
      uploaded_by: opts.userId ?? null,
      name,
      slug,
      kind: "folder",
      storage_path: "",
      visibility: "private",
      icon,
    })
    .select(SELECT)
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, data: mapRow(data as Row) };
}

export async function uploadFile(opts: {
  mode: "demo" | "live";
  accessToken?: string;
  workspaceId?: string;
  userId?: string;
  file: File;
  parentId?: string | null;
  plan?: "free" | "plus";
}): Promise<MutationResult<FileNode>> {
  const limit = opts.plan === "plus" ? PLUS_FILE_LIMIT : FREE_FILE_LIMIT;

  if (opts.mode === "demo") {
    if (countDemoFiles() >= limit) {
      return {
        ok: false,
        error: `Limite atteinte (${limit} fichiers). Passe à Plus pour en ajouter.`,
      };
    }
    return {
      ok: true,
      data: await uploadDemoFile({
        file: opts.file,
        parentId: opts.parentId ?? null,
      }),
    };
  }

  if (!opts.accessToken || !opts.workspaceId) {
    return { ok: false, error: "Session ou workspace manquant." };
  }
  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return { ok: false, error: created.error };

  const { count, error: countErr } = await created.client
    .from("files")
    .select("id", { count: "exact", head: true })
    .eq("workspace_id", opts.workspaceId)
    .eq("kind", "file");
  if (countErr) return { ok: false, error: countErr.message };
  if ((count ?? 0) >= limit) {
    return {
      ok: false,
      error: `Limite atteinte (${limit} fichiers). Passe à Plus pour en ajouter.`,
    };
  }

  const slug = await allocateLiveSlug(
    created.client,
    opts.workspaceId,
    opts.parentId ?? null,
    opts.file.name
  );

  const { data: row, error: insertErr } = await created.client
    .from("files")
    .insert({
      workspace_id: opts.workspaceId,
      parent_id: opts.parentId ?? null,
      uploaded_by: opts.userId ?? null,
      name: opts.file.name,
      slug,
      kind: "file",
      mime_type: opts.file.type || "application/octet-stream",
      size_bytes: opts.file.size,
      storage_path: "pending",
      visibility: "private",
    })
    .select(SELECT)
    .single();

  if (insertErr || !row) {
    return { ok: false, error: insertErr?.message || "Insert failed" };
  }

  const storagePath = `${opts.workspaceId}/${(row as Row).id}/${opts.file.name}`;
  const { error: upErr } = await created.client.storage
    .from(FILES_BUCKET)
    .upload(storagePath, opts.file, {
      contentType: opts.file.type || "application/octet-stream",
      upsert: false,
    });

  if (upErr) {
    await created.client.from("files").delete().eq("id", (row as Row).id);
    return { ok: false, error: upErr.message };
  }

  const { data: updated, error: updErr } = await created.client
    .from("files")
    .update({ storage_path: storagePath })
    .eq("id", (row as Row).id)
    .select(SELECT)
    .single();

  if (updErr || !updated) {
    return { ok: false, error: updErr?.message || "Update path failed" };
  }

  return { ok: true, data: mapRow(updated as Row) };
}

export async function shareFile(opts: {
  mode: "demo" | "live";
  accessToken?: string;
  workspaceId?: string;
  fileId: string;
  visibility?: FileVisibility;
}): Promise<MutationResult<FileNode>> {
  const visibility = opts.visibility ?? "unlisted";
  if (opts.mode === "demo") {
    const node = shareDemoFile(opts.fileId, visibility);
    if (!node) return { ok: false, error: "Fichier introuvable." };
    return { ok: true, data: node };
  }
  if (!opts.accessToken || !opts.workspaceId) {
    return { ok: false, error: "Session ou workspace manquant." };
  }
  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return { ok: false, error: created.error };

  const { data: existing } = await created.client
    .from("files")
    .select("share_token")
    .eq("id", opts.fileId)
    .eq("workspace_id", opts.workspaceId)
    .maybeSingle();

  const token =
    (existing as { share_token?: string | null } | null)?.share_token ||
    randomShareToken();

  const { data, error } = await created.client
    .from("files")
    .update({ visibility, share_token: token })
    .eq("id", opts.fileId)
    .eq("workspace_id", opts.workspaceId)
    .select(SELECT)
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, data: mapRow(data as Row) };
}

export async function stopSharing(opts: {
  mode: "demo" | "live";
  accessToken?: string;
  workspaceId?: string;
  fileId: string;
}): Promise<MutationResult<FileNode>> {
  if (opts.mode === "demo") {
    const cleared = updateDemoFile(opts.fileId, {
      visibility: "private",
      shareToken: null,
    });
    if (!cleared) return { ok: false, error: "Fichier introuvable." };
    return { ok: true, data: cleared };
  }
  if (!opts.accessToken || !opts.workspaceId) {
    return { ok: false, error: "Session ou workspace manquant." };
  }
  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return { ok: false, error: created.error };

  const { data, error } = await created.client
    .from("files")
    .update({ visibility: "private", share_token: null })
    .eq("id", opts.fileId)
    .eq("workspace_id", opts.workspaceId)
    .select(SELECT)
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, data: mapRow(data as Row) };
}

export async function moveFile(opts: {
  mode: "demo" | "live";
  accessToken?: string;
  workspaceId?: string;
  fileId: string;
  parentId: string | null;
}): Promise<MutationResult<FileNode>> {
  if (opts.mode === "demo") {
    const node = moveDemoFile(opts.fileId, opts.parentId);
    if (!node) {
      return { ok: false, error: "Impossible de déplacer ici." };
    }
    return { ok: true, data: node };
  }
  if (!opts.accessToken || !opts.workspaceId) {
    return { ok: false, error: "Session ou workspace manquant." };
  }
  if (opts.parentId === opts.fileId) {
    return { ok: false, error: "Impossible de déplacer ici." };
  }

  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return { ok: false, error: created.error };

  const { data: current, error: curErr } = await created.client
    .from("files")
    .select("id, name, kind, parent_id, workspace_id")
    .eq("id", opts.fileId)
    .eq("workspace_id", opts.workspaceId)
    .maybeSingle();

  if (curErr || !current) {
    return { ok: false, error: curErr?.message || "Fichier introuvable." };
  }

  const cur = current as {
    id: string;
    name: string;
    kind: string;
    parent_id: string | null;
  };

  if (cur.parent_id === opts.parentId) {
    const { data: same } = await created.client
      .from("files")
      .select(SELECT)
      .eq("id", opts.fileId)
      .single();
    return same
      ? { ok: true, data: mapRow(same as Row) }
      : { ok: false, error: "Fichier introuvable." };
  }

  if (opts.parentId) {
    const { data: target } = await created.client
      .from("files")
      .select("id, kind, parent_id")
      .eq("id", opts.parentId)
      .eq("workspace_id", opts.workspaceId)
      .maybeSingle();
    if (!target || (target as { kind: string }).kind !== "folder") {
      return { ok: false, error: "Dossier introuvable." };
    }
    if (cur.kind === "folder") {
      let walk: string | null = opts.parentId;
      for (let i = 0; i < 32 && walk; i++) {
        if (walk === opts.fileId) {
          return { ok: false, error: "Impossible de déplacer un dossier dans lui-même." };
        }
        const parentLookup = await created.client
          .from("files")
          .select("parent_id")
          .eq("id", walk)
          .maybeSingle();
        const parentRow = parentLookup.data as
          | { parent_id: string | null }
          | null;
        walk = parentRow?.parent_id ?? null;
      }
    }
  }

  const slug = await allocateLiveSlug(
    created.client,
    opts.workspaceId,
    opts.parentId,
    cur.name
  );

  const { data, error } = await created.client
    .from("files")
    .update({ parent_id: opts.parentId, slug })
    .eq("id", opts.fileId)
    .eq("workspace_id", opts.workspaceId)
    .select(SELECT)
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, data: mapRow(data as Row) };
}

export async function setFileVisibility(opts: {
  mode: "demo" | "live";
  accessToken?: string;
  workspaceId?: string;
  fileId: string;
  visibility: FileVisibility;
}): Promise<MutationResult<FileNode>> {
  if (opts.mode === "demo") {
    const current = getDemoFile(opts.fileId);
    if (!current) return { ok: false, error: "Fichier introuvable." };
    const patch: { visibility: FileVisibility; shareToken?: string } = {
      visibility: opts.visibility,
    };
    if (opts.visibility !== "private" && !current.shareToken) {
      patch.shareToken = randomShareToken();
    }
    const node = updateDemoFile(opts.fileId, patch);
    if (!node) return { ok: false, error: "Fichier introuvable." };
    return { ok: true, data: node };
  }
  if (!opts.accessToken || !opts.workspaceId) {
    return { ok: false, error: "Session ou workspace manquant." };
  }
  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return { ok: false, error: created.error };

  const { data: existing } = await created.client
    .from("files")
    .select("share_token")
    .eq("id", opts.fileId)
    .maybeSingle();

  const patch: Record<string, string | null> = {
    visibility: opts.visibility,
  };
  if (
    opts.visibility !== "private" &&
    !(existing as { share_token?: string | null } | null)?.share_token
  ) {
    patch.share_token = randomShareToken();
  }

  const { data, error } = await created.client
    .from("files")
    .update(patch)
    .eq("id", opts.fileId)
    .eq("workspace_id", opts.workspaceId)
    .select(SELECT)
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, data: mapRow(data as Row) };
}

export async function deleteFile(opts: {
  mode: "demo" | "live";
  accessToken?: string;
  workspaceId?: string;
  fileId: string;
}): Promise<MutationResult<{ id: string }>> {
  if (opts.mode === "demo") {
    const ok = await deleteDemoFile(opts.fileId);
    if (!ok) return { ok: false, error: "Fichier introuvable." };
    return { ok: true, data: { id: opts.fileId } };
  }
  if (!opts.accessToken || !opts.workspaceId) {
    return { ok: false, error: "Session ou workspace manquant." };
  }
  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return { ok: false, error: created.error };

  const { data: row } = await created.client
    .from("files")
    .select("id, kind, storage_path")
    .eq("id", opts.fileId)
    .eq("workspace_id", opts.workspaceId)
    .maybeSingle();

  if (!row) return { ok: false, error: "Fichier introuvable." };

  if (
    (row as { kind: string }).kind === "file" &&
    (row as { storage_path: string }).storage_path &&
    (row as { storage_path: string }).storage_path !== "pending"
  ) {
    await created.client.storage
      .from(FILES_BUCKET)
      .remove([(row as { storage_path: string }).storage_path])
      .catch(() => undefined);
  }

  const { error } = await created.client
    .from("files")
    .delete()
    .eq("id", opts.fileId)
    .eq("workspace_id", opts.workspaceId);

  if (error) return { ok: false, error: error.message };
  return { ok: true, data: { id: opts.fileId } };
}

export async function getDownloadUrl(opts: {
  mode: "demo" | "live";
  accessToken?: string;
  fileId: string;
}): Promise<MutationResult<{ url: string; name: string }>> {
  if (opts.mode === "demo") {
    const node = getDemoFile(opts.fileId);
    if (!node || node.kind !== "file") {
      return { ok: false, error: "Fichier introuvable." };
    }
    const blob = await downloadDemoBlob(opts.fileId);
    if (!blob) return { ok: false, error: "Contenu introuvable." };
    const url = URL.createObjectURL(blob);
    return { ok: true, data: { url, name: node.name } };
  }
  if (!opts.accessToken) {
    return { ok: false, error: "Session manquante." };
  }
  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return { ok: false, error: created.error };

  const { data: row, error } = await created.client
    .from("files")
    .select("name, storage_path, kind")
    .eq("id", opts.fileId)
    .maybeSingle();

  if (error || !row) return { ok: false, error: error?.message || "Introuvable" };
  if ((row as { kind: string }).kind !== "file") {
    return { ok: false, error: "Ce n’est pas un fichier." };
  }

  const { data: signed, error: signErr } = await created.client.storage
    .from(FILES_BUCKET)
    .createSignedUrl((row as { storage_path: string }).storage_path, 60 * 10);

  if (signErr || !signed?.signedUrl) {
    return { ok: false, error: signErr?.message || "Signed URL failed" };
  }
  return {
    ok: true,
    data: { url: signed.signedUrl, name: (row as { name: string }).name },
  };
}

export function getDemoBreadcrumb(folderId: string | null) {
  return breadcrumbDemo(folderId);
}

export function getDemoPathSlugs(fileId: string) {
  return pathSlugsDemo(fileId);
}

export type FilesBreadcrumbCrumb = {
  id: string | null;
  name: string;
  icon?: string | null;
};

export async function getLiveBreadcrumb(opts: {
  accessToken: string;
  workspaceId: string;
  folderId: string | null;
}): Promise<FilesBreadcrumbCrumb[]> {
  const trail: FilesBreadcrumbCrumb[] = [{ id: null, name: "Files" }];
  if (!opts.folderId) return trail;

  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return trail;

  let currentId: string | null = opts.folderId;
  const chain: FilesBreadcrumbCrumb[] = [];
  for (let i = 0; i < 32 && currentId; i++) {
    const res = await created.client
      .from("files")
      .select("id, name, parent_id, icon")
      .eq("id", currentId)
      .eq("workspace_id", opts.workspaceId)
      .maybeSingle();
    const row = res.data as {
      id: string;
      name: string;
      parent_id: string | null;
      icon: string | null;
    } | null;
    if (!row) break;
    chain.unshift({
      id: row.id,
      name: row.name,
      icon: row.parent_id == null ? row.icon : null,
    });
    currentId = row.parent_id;
  }
  return [...trail, ...chain];
}

export async function getLivePathSlugs(opts: {
  accessToken: string;
  workspaceId: string;
  fileId: string;
}): Promise<string[]> {
  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return [];
  const slugs: string[] = [];
  let currentId: string | null = opts.fileId;
  for (let i = 0; i < 32 && currentId; i++) {
    const res = await created.client
      .from("files")
      .select("id, slug, parent_id, name")
      .eq("id", currentId)
      .eq("workspace_id", opts.workspaceId)
      .maybeSingle();
    const row = res.data as {
      id: string;
      slug: string | null;
      parent_id: string | null;
      name: string;
    } | null;
    if (!row) break;
    slugs.unshift(row.slug || slugifyFileName(row.name));
    currentId = row.parent_id;
  }
  return slugs;
}
