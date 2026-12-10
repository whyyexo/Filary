export type FileVisibility = "private" | "unlisted" | "public";
export type FileKind = "file" | "folder";

export type FileNode = {
  id: string;
  workspaceId: string;
  parentId: string | null;
  name: string;
  slug: string;
  kind: FileKind;
  mimeType: string | null;
  sizeBytes: number | null;
  storagePath: string;
  visibility: FileVisibility;
  shareToken: string | null;
  /** Iconify id e.g. `lucide:image` — libraries / folders only. */
  icon: string | null;
  uploadedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

export type FileBreadcrumb = {
  id: string | null;
  name: string;
  slug: string | null;
};

export type PublicUserHost = {
  username: string;
  displayName: string;
  fullName: string;
  avatarUrl: string | null;
  businessName: string | null;
  workspaceId: string;
  userId: string;
  storefront: {
    handle: string;
    status: "draft" | "published";
    bio: string;
    tagline: string;
    location: string;
  } | null;
};

export const FILES_BUCKET = "workspace-files";
export const FREE_FILE_LIMIT = 100;
export const PLUS_FILE_LIMIT = 5000;

export type MutationOk<T> = { ok: true; data: T };
export type MutationErr = { ok: false; error: string };
export type MutationResult<T> = MutationOk<T> | MutationErr;
