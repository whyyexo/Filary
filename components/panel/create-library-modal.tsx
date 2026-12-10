"use client";

import { ChevronDown, Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { AppleFolderIcon } from "@/components/panel/file-thumb";
import { LibraryIcon } from "@/components/panel/library-icon";
import { KivoButton } from "@/components/ui/kivo-button";
import {
  PanelField,
  PanelModal,
  panelInputClass,
} from "@/components/ui/panel-modal";
import {
  DEFAULT_LIBRARY_ICON,
  filterLucideIcons,
  loadLucideIconNames,
} from "@/lib/files/icons";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

export type CreateLibraryResult = {
  name: string;
  icon: string | null;
};

const CELL = 44;
const GAP = 8;
const COLS = 6;
const GRID_W = COLS * CELL + (COLS - 1) * GAP; // 304
const MODAL_W = GRID_W + 40; // + horizontal padding

export function CreateLibraryModal({
  open,
  onClose,
  onSubmit,
  mode = "library",
  busy,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (result: CreateLibraryResult) => void | Promise<void>;
  mode?: "library" | "folder";
  busy?: boolean;
}) {
  const { t } = usePanelLocale();
  const isLibrary = mode === "library";
  const [name, setName] = useState("");
  const [icon, setIcon] = useState(DEFAULT_LIBRARY_ICON);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName("");
    setIcon(DEFAULT_LIBRARY_ICON);
    setPickerOpen(false);
  }, [open, isLibrary]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || busy) return;
    await onSubmit({
      name: trimmed,
      icon: isLibrary ? icon : null,
    });
  }

  return (
    <>
      <PanelModal
        open={open}
        onClose={() => {
          if (pickerOpen) {
            setPickerOpen(false);
            return;
          }
          onClose();
        }}
        title={isLibrary ? t("files.newLibrary") : t("files.newFolder")}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5 pb-1">
          <PanelField
            label={
              isLibrary ? t("files.newLibraryName") : t("files.newFolderName")
            }
            required
          >
            <div className="flex items-center gap-2">
              {isLibrary ? (
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex h-10 shrink-0 items-center gap-1 rounded-[12px] bg-[var(--panel-hover)] px-2.5"
                  aria-label={t("files.libraryIcon")}
                >
                  <LibraryIcon icon={icon} className="h-5 w-5" />
                  <ChevronDown
                    className="h-3.5 w-3.5 text-[var(--panel-text-muted)]"
                    strokeWidth={2}
                  />
                </button>
              ) : (
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center">
                  <AppleFolderIcon className="h-7 w-8" />
                </span>
              )}
              <input
                className={panelInputClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  isLibrary ? t("files.newLibraryName") : t("files.newFolderName")
                }
                required
                autoFocus
                maxLength={80}
              />
            </div>
          </PanelField>

          <div className="flex justify-end gap-2">
            <KivoButton
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={onClose}
            >
              {t("common.cancel")}
            </KivoButton>
            <KivoButton type="submit" disabled={busy || !name.trim()}>
              {isLibrary ? t("files.createLibrary") : t("files.createFolder")}
            </KivoButton>
          </div>
        </form>
      </PanelModal>

      {isLibrary ? (
        <IconPickerModal
          open={pickerOpen}
          selected={icon}
          onClose={() => setPickerOpen(false)}
          onSelect={(id) => {
            setIcon(id);
            setPickerOpen(false);
          }}
        />
      ) : null}
    </>
  );
}

function IconPickerModal({
  open,
  selected,
  onClose,
  onSelect,
}: {
  open: boolean;
  selected: string;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const { t } = usePanelLocale();
  const titleId = useId();
  const [query, setQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const [all, setAll] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setError(false);
    let cancelled = false;
    setLoading(true);
    void loadLucideIconNames()
      .then((names) => {
        if (!cancelled) setAll(names);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    }
    document.addEventListener("keydown", onKey, true);
    return () => {
      cancelled = true;
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open, onClose]);

  const grid = useMemo(
    () => filterLucideIcons(all, query, 180),
    [all, query]
  );

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[320] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label={t("common.close")}
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex w-full flex-col overflow-hidden rounded-[18px] bg-white text-[#111] shadow-[0_18px_50px_rgba(10,10,10,0.18)]"
        style={{
          width: MODAL_W,
          maxWidth: "calc(100vw - 32px)",
          height: "min(420px, 70dvh)",
        }}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 px-4 pt-3.5 pb-2">
          <h2
            id={titleId}
            className="font-kraftig text-[16px] tracking-[-0.02em]"
          >
            {t("files.libraryIcon")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-8 items-center justify-center rounded-full bg-[#F2F2F2] text-[#666]"
            aria-label={t("common.close")}
          >
            <X className="size-3.5" strokeWidth={2} />
          </button>
        </div>

        <div className="shrink-0 px-4 pb-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 z-[1] h-4 w-4 -translate-y-1/2 text-[#999]"
              strokeWidth={1.75}
              color="#999999"
            />
            <input
              type="search"
              autoComplete="off"
              name="icon-search"
              className="h-10 w-full rounded-[12px] bg-[#F7F7F5] pr-3 pl-10 text-[14px] text-[#111] outline-none placeholder:text-[#999]"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("files.iconSearch")}
              autoFocus
            />
          </div>
        </div>

        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {loading ? (
            <p className="py-10 text-center text-[13px] text-[#999]">…</p>
          ) : error ? (
            <p className="py-10 text-center text-[13px] text-[#999]">
              {t("files.iconEmpty")}
            </p>
          ) : grid.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-[#999]">
              {t("files.iconEmpty")}
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${COLS}, ${CELL}px)`,
                gap: GAP,
                width: GRID_W,
                margin: "0 auto",
              }}
            >
              {grid.map((id) => (
                <button
                  key={id}
                  type="button"
                  title={id}
                  onClick={() => onSelect(id)}
                  className={cn(
                    "flex items-center justify-center rounded-[10px]",
                    selected === id
                      ? "bg-[#E8E8E8] ring-1 ring-black/15"
                      : "bg-[#F2F2F2] hover:bg-[#E8E8E8]"
                  )}
                  style={{ width: CELL, height: CELL }}
                >
                  <LibraryIcon icon={id} className="!h-[18px] !w-[18px]" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
