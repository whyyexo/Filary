"use client";

import {
  ChevronRight,
  Download,
  FolderPlus,
  Layers,
  MoreHorizontal,
  Plus,
  Share2,
  Trash2,
  Upload,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type ReactNode,
} from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { CreateLibraryModal } from "@/components/panel/create-library-modal";
import { FileThumb } from "@/components/panel/file-thumb";
import { GlassEmptyState } from "@/components/panel/glass-icon";
import { LibraryIcon } from "@/components/panel/library-icon";
import { PanelShell } from "@/components/panel/panel-shell";
import { ShareFileModal } from "@/components/panel/share-file-modal";
import { KivoButton } from "@/components/ui/kivo-button";
import { getDemoFile } from "@/lib/files/demo-store";
import {
  createFolder,
  deleteFile,
  getDemoBreadcrumb,
  getDownloadUrl,
  getLiveBreadcrumb,
  listAllFiles,
  listFiles,
  moveFile,
  uploadFile,
  type FilesBreadcrumbCrumb,
} from "@/lib/files/mutations";
import type { FileNode } from "@/lib/files/types";
import { createAuthedSupabase } from "@/lib/supabase/browser";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

const DND_TYPE = "application/x-filary-file-id";

export default function PanelFilesPage() {
  const { t } = usePanelLocale();
  const router = useRouter();
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const inputRef = useRef<HTMLInputElement>(null);

  const searchParams = useSearchParams();
  const libraryId = searchParams?.get("lib") ?? null;

  const mode: "demo" | "live" =
    demoEnabled || !live.data?.workspaceId ? "demo" : "live";

  const [parentId, setParentId] = useState<string | null>(libraryId);
  const [items, setItems] = useState<FileNode[]>([]);
  const [crumbs, setCrumbs] = useState<FilesBreadcrumbCrumb[]>([
    { id: null, name: "Files" },
  ]);
  const [libraryMeta, setLibraryMeta] = useState<{
    name: string;
    icon: string | null;
  } | null>(null);
  const atAllRoot = !libraryId && parentId == null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [shareNode, setShareNode] = useState<FileNode | null>(null);
  const [createMode, setCreateMode] = useState<"library" | "folder" | null>(
    null
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null | undefined>(
    undefined
  );
  const [externalOver, setExternalOver] = useState(false);
  const dragDepth = useRef(0);
  const skipClickRef = useRef(false);

  useEffect(() => {
    setParentId(libraryId);
  }, [libraryId]);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const refresh = useCallback(async () => {
    setError(null);

    let meta: { name: string; icon: string | null } | null = null;
    if (libraryId) {
      if (mode === "demo") {
        const node = getDemoFile(libraryId);
        meta = {
          name: node?.name ?? t("files.libraries"),
          icon: node?.icon ?? null,
        };
      } else if (session?.accessToken) {
        const created = createAuthedSupabase(session.accessToken);
        if (created.ok) {
          const { data } = await created.client
            .from("files")
            .select("name, icon")
            .eq("id", libraryId)
            .maybeSingle();
          const row = data as { name?: string; icon?: string | null } | null;
          meta = {
            name: row?.name ?? t("files.libraries"),
            icon: row?.icon ?? null,
          };
        }
      }
    }
    setLibraryMeta(meta);

    const res = atAllRoot
      ? await listAllFiles({
          mode,
          accessToken: session?.accessToken,
          workspaceId: live.data?.workspaceId,
        })
      : await listFiles({
          mode,
          accessToken: session?.accessToken,
          workspaceId: live.data?.workspaceId,
          parentId,
        });
    if (!res.ok) {
      setError(res.error);
      setItems([]);
      return;
    }
    setItems(res.data);

    if (atAllRoot) {
      setCrumbs([{ id: null, name: t("files.allLibraries") }]);
      return;
    }

    if (mode === "demo") {
      const full = getDemoBreadcrumb(parentId);
      if (libraryId) {
        const idx = full.findIndex((c) => c.id === libraryId);
        const slice = idx >= 0 ? full.slice(idx) : full.slice(1);
        setCrumbs(
          slice.length
            ? slice.map((c, i) =>
                i === 0
                  ? {
                      ...c,
                      icon: c.icon ?? meta?.icon ?? null,
                      name: c.name || meta?.name || t("files.libraries"),
                    }
                  : c
              )
            : [
                {
                  id: libraryId,
                  name: meta?.name || t("files.libraries"),
                  icon: meta?.icon ?? null,
                },
              ]
        );
      } else {
        setCrumbs(full);
      }
    } else if (session?.accessToken && live.data?.workspaceId) {
      const full = await getLiveBreadcrumb({
        accessToken: session.accessToken,
        workspaceId: live.data.workspaceId,
        folderId: parentId,
      });
      if (libraryId) {
        const idx = full.findIndex((c) => c.id === libraryId);
        const slice = idx >= 0 ? full.slice(idx) : full.slice(1);
        setCrumbs(
          slice.length
            ? slice.map((c, i) =>
                i === 0
                  ? {
                      ...c,
                      icon: c.icon ?? meta?.icon ?? null,
                      name: c.name || meta?.name || t("files.libraries"),
                    }
                  : c
              )
            : [
                {
                  id: libraryId,
                  name: meta?.name || t("files.libraries"),
                  icon: meta?.icon ?? null,
                },
              ]
        );
      } else {
        setCrumbs(full);
      }
    }
  }, [
    mode,
    session?.accessToken,
    live.data?.workspaceId,
    parentId,
    libraryId,
    atAllRoot,
    t,
  ]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const onFiles = () => void refresh();
    window.addEventListener("kivo:files", onFiles);
    return () => window.removeEventListener("kivo:files", onFiles);
  }, [refresh]);

  useEffect(() => {
    if (!menuId) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-file-menu]")) return;
      setMenuId(null);
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [menuId]);

  async function addFiles(list: FileList | null) {
    if (!list?.length || atAllRoot) return;
    setBusy(true);
    setError(null);
    for (const file of Array.from(list)) {
      const res = await uploadFile({
        mode,
        accessToken: session?.accessToken,
        workspaceId: live.data?.workspaceId,
        userId: session?.userId,
        file,
        parentId,
      });
      if (!res.ok) {
        setError(res.error);
        break;
      }
    }
    setBusy(false);
    await refresh();
  }

  function openCreate() {
    setCreateMode(atAllRoot ? "library" : "folder");
  }

  async function submitCreate(input: { name: string; icon: string | null }) {
    const atLibraryRoot = createMode === "library";
    setBusy(true);
    setError(null);
    const res = await createFolder({
      mode,
      accessToken: session?.accessToken,
      workspaceId: live.data?.workspaceId,
      userId: session?.userId,
      name: input.name,
      parentId: atLibraryRoot ? null : parentId,
      icon: atLibraryRoot ? input.icon : null,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setCreateMode(null);
    await refresh();
    if (atLibraryRoot && res.data.kind === "folder") {
      router.push(`/dashboard/files?lib=${encodeURIComponent(res.data.id)}`);
    }
  }

  function goCrumb(id: string | null) {
    if (libraryId) {
      setParentId(id ?? libraryId);
      return;
    }
    setParentId(id);
  }

  async function onMove(fileId: string, targetParentId: string | null) {
    if (fileId === targetParentId) return;
    const node = items.find((n) => n.id === fileId);
    if (node && node.parentId === targetParentId) return;

    setBusy(true);
    setError(null);
    const res = await moveFile({
      mode,
      accessToken: session?.accessToken,
      workspaceId: live.data?.workspaceId,
      fileId,
      parentId: targetParentId,
    });
    setBusy(false);
    setDraggingId(null);
    setDropTargetId(undefined);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    flash(t("files.moved"));
    await refresh();
  }

  async function onDownload(node: FileNode) {
    setBusy(true);
    const res = await getDownloadUrl({
      mode,
      accessToken: session?.accessToken,
      fileId: node.id,
    });
    setBusy(false);
    setMenuId(null);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    const a = document.createElement("a");
    a.href = res.data.url;
    a.download = res.data.name;
    a.rel = "noopener";
    a.target = "_blank";
    a.click();
    if (mode === "demo") {
      window.setTimeout(() => URL.revokeObjectURL(res.data.url), 30_000);
    }
  }

  function openItem(item: FileNode) {
    if (item.kind !== "folder") {
      void onDownload(item);
      return;
    }
    if (atAllRoot) {
      router.push(`/dashboard/files?lib=${encodeURIComponent(item.id)}`);
      return;
    }
    setParentId(item.id);
  }

  async function onDelete(node: FileNode) {
    if (!window.confirm(t("files.deleteConfirm", { name: node.name }))) return;
    setBusy(true);
    const res = await deleteFile({
      mode,
      accessToken: session?.accessToken,
      workspaceId: live.data?.workspaceId,
      fileId: node.id,
    });
    setBusy(false);
    setMenuId(null);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    await refresh();
  }

  function openShare(node: FileNode) {
    setMenuId(null);
    setShareNode(node);
  }

  function hasExternalFiles(e: ReactDragEvent) {
    return Array.from(e.dataTransfer.types).includes("Files");
  }

  function readDraggedId(e: ReactDragEvent) {
    return (
      e.dataTransfer.getData(DND_TYPE) ||
      e.dataTransfer.getData("text/plain") ||
      draggingId ||
      ""
    );
  }

  function onDragStartItem(e: ReactDragEvent, item: FileNode) {
    e.dataTransfer.setData(DND_TYPE, item.id);
    e.dataTransfer.setData("text/plain", item.id);
    e.dataTransfer.effectAllowed = "move";
    setDraggingId(item.id);
    setMenuId(null);
  }

  function onDragEndItem() {
    setDraggingId(null);
    setDropTargetId(undefined);
    skipClickRef.current = true;
    window.setTimeout(() => {
      skipClickRef.current = false;
    }, 0);
  }

  function onDragOverFolder(e: ReactDragEvent, folderId: string) {
    if (!draggingId || draggingId === folderId) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
    setDropTargetId(folderId);
  }

  function onDragOverCrumb(e: ReactDragEvent, crumbId: string | null) {
    if (!draggingId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDropTargetId(crumbId);
  }

  function onDropOnFolder(e: ReactDragEvent, folderId: string) {
    e.preventDefault();
    e.stopPropagation();
    const id = readDraggedId(e);
    setDropTargetId(undefined);
    if (!id || id === folderId) return;
    void onMove(id, folderId);
  }

  function onDropOnCrumb(e: ReactDragEvent, crumbId: string | null) {
    e.preventDefault();
    e.stopPropagation();
    const id = readDraggedId(e);
    setDropTargetId(undefined);
    if (!id) return;
    void onMove(id, crumbId);
  }

  function onSurfaceDragEnter(e: ReactDragEvent) {
    if (atAllRoot || draggingId || !hasExternalFiles(e)) return;
    e.preventDefault();
    dragDepth.current += 1;
    setExternalOver(true);
  }

  function onSurfaceDragLeave() {
    if (draggingId) return;
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setExternalOver(false);
  }

  function onSurfaceDragOver(e: ReactDragEvent) {
    if (draggingId || !hasExternalFiles(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  }

  function onSurfaceDrop(e: ReactDragEvent) {
    e.preventDefault();
    dragDepth.current = 0;
    setExternalOver(false);
    if (draggingId) return;
    if (e.dataTransfer.files?.length) {
      void addFiles(e.dataTransfer.files);
    }
  }

  return (
    <PanelShell
      title={t("nav.files")}
      wide
      headerActions={
        <div className="flex items-center gap-1.5">
          {atAllRoot ? (
            <KivoButton
              type="button"
              variant="secondary"
              compact
              className="gap-1.5"
              disabled={busy}
              onClick={openCreate}
            >
              <FolderPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
              {t("files.newLibrary")}
            </KivoButton>
          ) : (
            <>
              <KivoButton
                type="button"
                variant="secondary"
                compact
                className="gap-1.5"
                disabled={busy}
                onClick={openCreate}
              >
                <FolderPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t("files.newFolder")}
              </KivoButton>
              <KivoButton
                type="button"
                compact
                className="gap-1.5"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                {t("files.addFile")}
              </KivoButton>
            </>
          )}
        </div>
      }
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          void addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1 rounded-[14px] bg-[var(--panel-card)] px-3 py-2.5"
      >
        {atAllRoot ? (
          <span className="inline-flex items-center gap-2 px-1 text-[13.5px] font-kraftig text-[var(--panel-text)]">
            <Layers className="h-4 w-4 shrink-0 text-[var(--panel-text-muted)]" strokeWidth={1.75} />
            {t("files.allLibraries")}
          </span>
        ) : (
          crumbs.map((c, i) => {
            const isLast = i === crumbs.length - 1;
            const isDrop =
              draggingId != null &&
              dropTargetId === c.id &&
              c.id !== parentId;
            const label =
              i === 0
                ? libraryMeta?.name || c.name
                : c.name;
            return (
              <span
                key={`${c.id ?? "root"}-${i}`}
                className="inline-flex min-w-0 items-center gap-1"
              >
                {i > 0 ? (
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-[var(--panel-text-muted)]"
                    strokeWidth={1.75}
                  />
                ) : null}
                <button
                  type="button"
                  disabled={isLast && !isDrop}
                  className={cn(
                    "inline-flex max-w-[220px] items-center gap-2 rounded-[10px] px-2 py-1 text-[13.5px] transition-colors",
                    isLast
                      ? "font-kraftig text-[var(--panel-text)]"
                      : "text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]",
                    isDrop &&
                      "bg-[var(--panel-accent)]/10 text-[var(--panel-accent)] ring-1 ring-[var(--panel-accent)]/30"
                  )}
                  onClick={() => {
                    if (!isLast) goCrumb(c.id);
                  }}
                  onDragOver={(e) => onDragOverCrumb(e, c.id)}
                  onDragLeave={() => {
                    setDropTargetId((cur) => (cur === c.id ? undefined : cur));
                  }}
                  onDrop={(e) => onDropOnCrumb(e, c.id)}
                >
                  {i === 0 ? (
                    <LibraryIcon
                      icon={c.icon ?? libraryMeta?.icon}
                      className="h-4 w-4"
                    />
                  ) : null}
                  <span className="truncate">{label}</span>
                </button>
              </span>
            );
          })
        )}
      </nav>

      {error ? (
        <p className="mb-3 rounded-[10px] bg-[var(--panel-card)] px-3 py-2 text-[13px] text-[var(--panel-danger)]">
          {error}
        </p>
      ) : null}

      {toast ? (
        <p className="mb-3 rounded-[10px] bg-[var(--panel-card)] px-3 py-2 text-[13px] text-[var(--panel-growth)]">
          {toast}
        </p>
      ) : null}

      <div
        onDragEnter={onSurfaceDragEnter}
        onDragLeave={onSurfaceDragLeave}
        onDragOver={onSurfaceDragOver}
        onDrop={onSurfaceDrop}
        className={cn(
          "relative rounded-[var(--panel-radius-card)]",
          externalOver && "ring-2 ring-[var(--panel-accent)]/40 ring-offset-2 ring-offset-[var(--panel-bg)]"
        )}
      >
        {externalOver ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[var(--panel-radius-card)] bg-[var(--panel-bg)]/70">
            <p className="rounded-full bg-[var(--panel-card)] px-4 py-2 text-[13px] font-kraftig text-[var(--panel-text)] shadow-[0_4px_18px_rgba(0,0,0,0.06)]">
              {t("files.dropToUpload")}
            </p>
          </div>
        ) : null}

        {items.length === 0 ? (
          <div className="flex min-h-[min(62vh,560px)] items-center justify-center rounded-[var(--panel-radius-card)] bg-[var(--panel-card)]">
            <GlassEmptyState
              iconSrc="/icons/empty-files.png"
              title={
                atAllRoot
                  ? t("files.allEmptyTitle")
                  : libraryId
                    ? t("files.libraryEmptyTitle")
                    : t("files.emptyTitle")
              }
              hint={
                atAllRoot
                  ? t("files.allEmptyHint")
                  : libraryId
                    ? t("files.libraryEmptyHint")
                    : t("files.emptyHint")
              }
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {atAllRoot ? (
                    <KivoButton
                      type="button"
                      className="gap-1.5"
                      disabled={busy}
                      onClick={openCreate}
                    >
                      <FolderPlus className="h-4 w-4" strokeWidth={1.75} />
                      {t("files.newLibrary")}
                    </KivoButton>
                  ) : (
                    <>
                      <KivoButton
                        type="button"
                        className="gap-1.5"
                        disabled={busy}
                        onClick={() => inputRef.current?.click()}
                      >
                        <Upload className="h-4 w-4" strokeWidth={1.75} />
                        {t("files.addFile")}
                      </KivoButton>
                      <KivoButton
                        type="button"
                        variant="secondary"
                        className="gap-1.5"
                        disabled={busy}
                        onClick={openCreate}
                      >
                        <FolderPlus className="h-4 w-4" strokeWidth={1.75} />
                        {t("files.newFolder")}
                      </KivoButton>
                    </>
                  )}
                </div>
              }
            />
          </div>
        ) : (
          <ul className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-1 py-1">
            {items.map((item) => {
              const isDragging = draggingId === item.id;
              const isFolderTarget =
                item.kind === "folder" &&
                dropTargetId === item.id &&
                draggingId !== item.id;

              return (
                <li
                  key={item.id}
                  draggable={!busy}
                  onDragStart={(e) => onDragStartItem(e, item)}
                  onDragEnd={onDragEndItem}
                  onDragOver={
                    item.kind === "folder"
                      ? (e) => onDragOverFolder(e, item.id)
                      : undefined
                  }
                  onDragLeave={
                    item.kind === "folder"
                      ? () => {
                          setDropTargetId((cur) =>
                            cur === item.id ? undefined : cur
                          );
                        }
                      : undefined
                  }
                  onDrop={
                    item.kind === "folder"
                      ? (e) => onDropOnFolder(e, item.id)
                      : undefined
                  }
                  className={cn(
                    "relative flex cursor-grab items-center gap-3 rounded-[10px] px-2.5 py-2 text-[13.5px] text-[var(--panel-text)] active:cursor-grabbing",
                    "hover:bg-[var(--panel-hover)]",
                    isDragging && "opacity-40",
                    isFolderTarget &&
                      "bg-[var(--panel-accent)]/10 ring-1 ring-inset ring-[var(--panel-accent)]/35"
                  )}
                >
                  <button
                    type="button"
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    onClick={() => {
                      if (skipClickRef.current) return;
                      openItem(item);
                    }}
                  >
                    <FileThumb
                      item={item}
                      mode={mode}
                      accessToken={session?.accessToken}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-kraftig">
                        {item.name}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-[var(--panel-text-muted)]">
                        {isFolderTarget
                          ? t("files.dropToMove")
                          : shareStatusLabel(item, t)}
                        {!isFolderTarget && item.sizeBytes != null
                          ? ` · ${formatBytes(item.sizeBytes)}`
                          : ""}
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--panel-text-muted)] hover:bg-white/80"
                    aria-label={t("files.share")}
                    onClick={() => openShare(item)}
                  >
                    <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    data-file-menu
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--panel-text-muted)] hover:bg-white/80"
                    aria-label={t("files.actions")}
                    onClick={() => setMenuId(menuId === item.id ? null : item.id)}
                  >
                    <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
                  </button>

                  {menuId === item.id ? (
                    <div
                      data-file-menu
                      className="panel-pop absolute right-2 top-11 z-20 min-w-[200px] rounded-[12px] p-1.5 shadow-[0_4px_18px_rgba(0,0,0,0.06)]"
                    >
                      <MenuItem
                        icon={<Share2 className="h-3.5 w-3.5" />}
                        label={t("files.share")}
                        onClick={() => openShare(item)}
                      />
                      {item.kind === "file" ? (
                        <MenuItem
                          icon={<Download className="h-3.5 w-3.5" />}
                          label={t("files.download")}
                          onClick={() => void onDownload(item)}
                        />
                      ) : null}
                      <MenuItem
                        icon={<Trash2 className="h-3.5 w-3.5" />}
                        label={t("files.delete")}
                        danger
                        onClick={() => void onDelete(item)}
                      />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ShareFileModal
        open={!!shareNode}
        node={shareNode}
        mode={mode}
        accessToken={session?.accessToken}
        workspaceId={live.data?.workspaceId}
        onClose={() => setShareNode(null)}
        onUpdated={(node) => {
          setShareNode(node);
          setItems((prev) => prev.map((n) => (n.id === node.id ? node : n)));
          flash(
            node.shareToken && node.visibility !== "private"
              ? t("files.shareReady")
              : t("files.shareStopped")
          );
        }}
      />

      <CreateLibraryModal
        open={createMode != null}
        mode={createMode ?? "folder"}
        busy={busy}
        onClose={() => setCreateMode(null)}
        onSubmit={submitCreate}
      />
    </PanelShell>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-[13px] text-[var(--panel-text)] hover:bg-[#F2F2F2]",
        danger && "text-[var(--panel-danger)]"
      )}
      onClick={onClick}
    >
      <span className="text-[var(--panel-text-muted)]">{icon}</span>
      {label}
    </button>
  );
}

function shareStatusLabel(
  node: FileNode,
  t: (key: string) => string
) {
  if (node.shareToken && node.visibility !== "private") {
    return t("files.visibilityShared");
  }
  return t("files.visibilityPrivate");
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
