import type { FileNode, FileVisibility } from "@/lib/files/types";
import { randomShareToken, slugifyFileName, uniqueSlug } from "@/lib/files/slug";

const META_KEY = "kivo_demo_files_v1";
const IDB_NAME = "kivo_demo_files";
const IDB_STORE = "blobs";
const DEMO_WS = "demo-workspace";

function isBrowser() {
  return typeof window !== "undefined";
}

function readMeta(): FileNode[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as FileNode[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((n) => ({
      ...n,
      icon: n.icon ?? null,
    }));
  } catch {
    return [];
  }
}

function writeMeta(nodes: FileNode[]) {
  if (!isBrowser()) return;
  localStorage.setItem(META_KEY, JSON.stringify(nodes));
  window.dispatchEvent(new Event("kivo:files"));
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

async function putBlob(id: string, blob: Blob) {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB put failed"));
  });
  db.close();
}

async function getBlob(id: string): Promise<Blob | null> {
  const db = await openDb();
  const blob = await new Promise<Blob | null>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const req = tx.objectStore(IDB_STORE).get(id);
    req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB get failed"));
  });
  db.close();
  return blob;
}

async function deleteBlob(id: string) {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB delete failed"));
  });
  db.close();
}

function newId() {
  return crypto.randomUUID();
}

function nowIso() {
  return new Date().toISOString();
}

function siblings(parentId: string | null) {
  return readMeta().filter((n) => n.parentId === parentId);
}

function allocateSlug(parentId: string | null, name: string) {
  const taken = new Set(siblings(parentId).map((n) => n.slug));
  return uniqueSlug(slugifyFileName(name), taken);
}

export function listDemoFiles(parentId: string | null = null): FileNode[] {
  return siblings(parentId).sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

/** All files across libraries — excludes root libraries themselves. */
export function listDemoAllFiles(): FileNode[] {
  return readMeta()
    .filter((n) => n.kind === "file")
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getDemoFile(id: string): FileNode | null {
  return readMeta().find((n) => n.id === id) ?? null;
}

export function countDemoFiles(): number {
  return readMeta().filter((n) => n.kind === "file").length;
}

export function breadcrumbDemo(
  folderId: string | null
): { id: string | null; name: string; icon?: string | null }[] {
  const trail: { id: string | null; name: string; icon?: string | null }[] = [
    { id: null, name: "Files" },
  ];
  if (!folderId) return trail;
  const chain: FileNode[] = [];
  let cur: FileNode | null = getDemoFile(folderId);
  while (cur) {
    chain.unshift(cur);
    cur = cur.parentId ? getDemoFile(cur.parentId) : null;
  }
  for (const node of chain) {
    trail.push({
      id: node.id,
      name: node.name,
      icon: node.parentId == null ? node.icon : null,
    });
  }
  return trail;
}

export function pathSlugsDemo(fileId: string): string[] {
  const slugs: string[] = [];
  let cur = getDemoFile(fileId);
  while (cur) {
    slugs.unshift(cur.slug);
    cur = cur.parentId ? getDemoFile(cur.parentId) : null;
  }
  return slugs;
}

export function createDemoFolder(opts: {
  name: string;
  parentId?: string | null;
  visibility?: FileVisibility;
  icon?: string | null;
}): FileNode {
  const parentId = opts.parentId ?? null;
  const ts = nowIso();
  const node: FileNode = {
    id: newId(),
    workspaceId: DEMO_WS,
    parentId,
    name: opts.name.trim() || "Untitled folder",
    slug: allocateSlug(parentId, opts.name),
    kind: "folder",
    mimeType: null,
    sizeBytes: null,
    storagePath: "",
    visibility: opts.visibility ?? "private",
    shareToken: null,
    icon: opts.icon ?? null,
    uploadedBy: null,
    createdAt: ts,
    updatedAt: ts,
  };
  writeMeta([node, ...readMeta()]);
  return node;
}

export async function uploadDemoFile(opts: {
  file: File;
  parentId?: string | null;
  visibility?: FileVisibility;
}): Promise<FileNode> {
  const parentId = opts.parentId ?? null;
  const id = newId();
  await putBlob(id, opts.file);
  const ts = nowIso();
  const node: FileNode = {
    id,
    workspaceId: DEMO_WS,
    parentId,
    name: opts.file.name,
    slug: allocateSlug(parentId, opts.file.name),
    kind: "file",
    mimeType: opts.file.type || "application/octet-stream",
    sizeBytes: opts.file.size,
    storagePath: `demo/${id}`,
    visibility: opts.visibility ?? "private",
    shareToken: null,
    icon: null,
    uploadedBy: null,
    createdAt: ts,
    updatedAt: ts,
  };
  writeMeta([node, ...readMeta()]);
  return node;
}

export function updateDemoFile(
  id: string,
  patch: Partial<Pick<FileNode, "name" | "visibility" | "shareToken" | "parentId" | "slug">>
): FileNode | null {
  const all = readMeta();
  const idx = all.findIndex((n) => n.id === id);
  if (idx < 0) return null;
  const current = all[idx]!;
  const next: FileNode = {
    ...current,
    ...patch,
    name: patch.name?.trim() || current.name,
    updatedAt: nowIso(),
  };
  const parentChanged =
    patch.parentId !== undefined && patch.parentId !== current.parentId;
  if (
    !patch.slug &&
    ((patch.name && patch.name !== current.name) || parentChanged)
  ) {
    next.slug = allocateSlug(next.parentId, next.name);
  }
  all[idx] = next;
  writeMeta(all);
  return next;
}

/** Move a node into another folder (or root). Blocks cycles. */
export function moveDemoFile(
  id: string,
  newParentId: string | null
): FileNode | null {
  const current = getDemoFile(id);
  if (!current) return null;
  if (current.parentId === newParentId) return current;
  if (newParentId === id) return null;

  if (newParentId) {
    const target = getDemoFile(newParentId);
    if (!target || target.kind !== "folder") return null;
    if (current.kind === "folder") {
      let cur: FileNode | null = target;
      while (cur) {
        if (cur.id === id) return null;
        cur = cur.parentId ? getDemoFile(cur.parentId) : null;
      }
    }
  }

  return updateDemoFile(id, {
    parentId: newParentId,
    slug: allocateSlug(newParentId, current.name),
  });
}

export function shareDemoFile(id: string, visibility: FileVisibility = "unlisted"): FileNode | null {
  const current = getDemoFile(id);
  if (!current) return null;
  const token = current.shareToken || randomShareToken();
  return updateDemoFile(id, { visibility, shareToken: token });
}

export function getDemoFileByShareToken(token: string): FileNode | null {
  const key = token.trim();
  if (!key) return null;
  return (
    readMeta().find(
      (n) =>
        n.shareToken === key &&
        (n.visibility === "public" || n.visibility === "unlisted")
    ) ?? null
  );
}

export async function deleteDemoFile(id: string): Promise<boolean> {
  const all = readMeta();
  const target = all.find((n) => n.id === id);
  if (!target) return false;

  const toDelete = new Set<string>();
  const walk = (nodeId: string) => {
    toDelete.add(nodeId);
    for (const child of all.filter((n) => n.parentId === nodeId)) {
      walk(child.id);
    }
  };
  walk(id);

  for (const nodeId of toDelete) {
    const node = all.find((n) => n.id === nodeId);
    if (node?.kind === "file") {
      try {
        await deleteBlob(nodeId);
      } catch {
        // ignore
      }
    }
  }

  writeMeta(all.filter((n) => !toDelete.has(n.id)));
  return true;
}

export async function downloadDemoBlob(id: string): Promise<Blob | null> {
  return getBlob(id);
}

export function resolveDemoPath(slugs: string[]): FileNode | null {
  let parentId: string | null = null;
  let node: FileNode | null = null;
  for (const slug of slugs) {
    node = siblings(parentId).find((n) => n.slug === slug) ?? null;
    if (!node) return null;
    parentId = node.id;
  }
  return node;
}

export function listDemoPublic(parentId: string | null = null): FileNode[] {
  return listDemoFiles(parentId).filter((n) => n.visibility === "public");
}
