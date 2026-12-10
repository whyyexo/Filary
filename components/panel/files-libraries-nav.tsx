"use client";

import { Layers, MoreHorizontal, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import {
  CreateLibraryModal,
  type CreateLibraryResult,
} from "@/components/panel/create-library-modal";
import { LibraryIcon } from "@/components/panel/library-icon";
import { createFolder, deleteFile, listFiles } from "@/lib/files/mutations";
import type { FileNode } from "@/lib/files/types";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

export function FilesLibrariesNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = usePanelLocale();
  const router = useRouter();
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const pathname = usePathname() ?? "";
  const searchParams = useSearchParams();
  const activeLib = searchParams?.get("lib") ?? null;

  const mode: "demo" | "live" =
    demoEnabled || !live.data?.workspaceId ? "demo" : "live";

  const [libs, setLibs] = useState<FileNode[]>([]);
  const [busy, setBusy] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [menuId, setMenuId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const res = await listFiles({
      mode,
      accessToken: session?.accessToken,
      workspaceId: live.data?.workspaceId,
      parentId: null,
    });
    if (!res.ok) {
      setLibs([]);
      return;
    }
    setLibs(res.data.filter((n) => n.kind === "folder"));
  }, [mode, session?.accessToken, live.data?.workspaceId]);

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
      if (target?.closest("[data-lib-menu]")) return;
      setMenuId(null);
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [menuId]);

  async function createLibrary(input: CreateLibraryResult) {
    setBusy(true);
    const res = await createFolder({
      mode,
      accessToken: session?.accessToken,
      workspaceId: live.data?.workspaceId,
      userId: session?.userId,
      name: input.name,
      parentId: null,
      icon: input.icon ?? undefined,
    });
    setBusy(false);
    if (!res.ok) return;
    setCreateOpen(false);
    await refresh();
    onNavigate?.();
    router.push(`/dashboard/files?lib=${encodeURIComponent(res.data.id)}`);
  }

  async function onDeleteLibrary(lib: FileNode) {
    if (!window.confirm(t("files.deleteConfirm", { name: lib.name }))) return;
    setBusy(true);
    setMenuId(null);
    const res = await deleteFile({
      mode,
      accessToken: session?.accessToken,
      workspaceId: live.data?.workspaceId,
      fileId: lib.id,
    });
    setBusy(false);
    if (!res.ok) return;
    await refresh();
    if (activeLib === lib.id) {
      onNavigate?.();
      router.push("/dashboard/files");
    }
  }

  const onFilesRoot =
    pathname.startsWith("/dashboard/files") && !activeLib;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-0.5">
      <button
        type="button"
        disabled={busy}
        onClick={() => setCreateOpen(true)}
        className="mb-2 inline-flex h-8 w-full items-center justify-between gap-1.5 rounded-full bg-[var(--panel-hover)] px-3 text-[12.5px] font-kraftig text-[var(--panel-text)] transition-colors hover:opacity-90 disabled:opacity-50"
      >
        <span className="inline-flex items-center gap-1.5">
          <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
          {t("files.newLibrary")}
        </span>
      </button>

      <Link
        href="/dashboard/files"
        onClick={onNavigate}
        className={cn(
          "inline-flex h-8 items-center gap-2 rounded-[10px] px-2.5 text-[13px] transition-colors",
          onFilesRoot
            ? "bg-[var(--panel-hover)] text-[var(--panel-text)]"
            : "text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
        )}
      >
        <Layers className="h-4 w-4 shrink-0 opacity-70" strokeWidth={1.75} />
        <span className="min-w-0 flex-1 truncate">{t("files.allLibraries")}</span>
      </Link>

      {libs.length > 0 ? (
        <p className="px-2.5 pt-3 pb-1 text-[11px] tracking-[0.06em] text-[var(--panel-text-muted)] uppercase">
          {t("files.libraries")}
        </p>
      ) : null}

      <div className="scrollbar-none flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto pb-2">
        {libs.map((lib) => {
          const active = activeLib === lib.id;
          const menuOpen = menuId === lib.id;
          return (
            <div
              key={lib.id}
              className={cn(
                "group relative inline-flex h-8 items-center gap-0.5 rounded-[10px] pr-0.5 transition-colors",
                active
                  ? "bg-[var(--panel-hover)] text-[var(--panel-text)]"
                  : "text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
              )}
            >
              <Link
                href={`/dashboard/files?lib=${encodeURIComponent(lib.id)}`}
                onClick={onNavigate}
                className="inline-flex min-w-0 flex-1 items-center gap-2 rounded-[10px] py-1.5 pr-1 pl-2.5 text-[13px]"
              >
                <LibraryIcon icon={lib.icon} className="h-4 w-4" />
                <span className="min-w-0 flex-1 truncate">{lib.name}</span>
              </Link>

              <button
                type="button"
                data-lib-menu
                disabled={busy}
                aria-label={t("files.actions")}
                aria-expanded={menuOpen}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setMenuId(menuOpen ? null : lib.id);
                }}
                className={cn(
                  "mr-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] text-[var(--panel-text-muted)] transition-opacity hover:bg-[var(--panel-bg)] hover:text-[var(--panel-text)]",
                  menuOpen
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                )}
              >
                <MoreHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>

              {menuOpen ? (
                <div
                  data-lib-menu
                  role="menu"
                  className="panel-pop absolute top-9 right-0 z-30 min-w-[160px] rounded-[12px] border border-[var(--panel-border)] p-1 shadow-[var(--panel-menu-shadow)]"
                >
                  <button
                    type="button"
                    role="menuitem"
                    disabled={busy}
                    onClick={() => void onDeleteLibrary(lib)}
                    className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-[13px] text-[var(--panel-danger)] hover:bg-[var(--panel-hover)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {t("files.delete")}
                  </button>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <CreateLibraryModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        mode="library"
        busy={busy}
        onSubmit={createLibrary}
      />
    </div>
  );
}
