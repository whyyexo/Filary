"use client";

import { X, type LucideIcon } from "lucide-react";
import { useEffect, useId, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

export function PanelModal({
  open,
  onClose,
  title,
  description,
  children,
  wide,
  extraWide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
  /** Wider sheet for visual editors (invoice PDF studio). */
  extraWide?: boolean;
  /** Drops the frame line and the header rule. */
  plain?: boolean;
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[300] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "relative z-10 flex max-h-[min(94dvh,920px)] w-full flex-col overflow-hidden rounded-t-[18px] shadow-[var(--panel-menu-shadow)] sm:rounded-[18px]",
          "bg-[var(--panel-bg)]",
          extraWide
            ? "sm:max-w-[1040px]"
            : wide
              ? "sm:max-w-[640px]"
              : "sm:max-w-[520px]"
        )}
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4">
          <div className="min-w-0 pr-2">
            <h2
              id={titleId}
              className="font-kraftig text-[18px] tracking-[-0.02em] text-[var(--panel-text)]"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-[13px] text-[var(--panel-text-muted)]">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--panel-card)] text-[var(--panel-text-muted)] transition-colors hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
            aria-label="Close dialog"
          >
            <X className="size-3.5" strokeWidth={2} />
          </button>
        </div>
        <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * Form field — v-label-13 pattern: icon+label row, then control.
 * Uses Filary panel tokens (not generic shadcn purple).
 */
export function PanelField({
  label,
  children,
  hint,
  required,
  icon: Icon,
  htmlFor,
  className,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  required?: boolean;
  icon?: LucideIcon;
  htmlFor?: string;
  className?: string;
}) {
  const autoId = useId();
  const id = htmlFor || autoId;
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className="inline-flex items-center gap-1.5 text-[12px] font-medium leading-none text-[var(--panel-text-muted)]"
      >
        {Icon ? (
          <Icon
            aria-hidden
            className="size-3.5 shrink-0 text-[var(--panel-text-muted)]"
            strokeWidth={1.75}
          />
        ) : null}
        <span>
          {label}
          {required ? (
            <span className="ml-0.5 text-[var(--panel-danger)]" aria-hidden>
              *
            </span>
          ) : null}
        </span>
      </label>
      {/* Pass id to first focusable child via clone is heavy — callers can set id;
          we set data-field-id for styling hooks. */}
      <div data-panel-field={id} className="w-full">
        {children}
      </div>
      {hint ? (
        <span className="text-[11px] leading-4 text-[var(--panel-text-muted)]">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

/** Shared input look — soft card fill, 12px radius, Apple-blue focus. */
export const panelInputClass =
  "flex h-10 w-full rounded-[12px] border border-[var(--panel-border)] bg-[var(--panel-card)] px-3 text-[14px] text-[var(--panel-text)] outline-none transition-colors placeholder:text-[var(--panel-text-muted)] file:border-0 file:bg-transparent file:text-[13px] file:font-medium focus-visible:border-[var(--panel-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--panel-accent)] focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:opacity-50";

export const panelTextareaClass =
  "flex min-h-[88px] w-full resize-y rounded-[12px] border border-[var(--panel-border)] bg-[var(--panel-card)] px-3 py-2.5 text-[14px] text-[var(--panel-text)] outline-none transition-colors placeholder:text-[var(--panel-text-muted)] focus-visible:border-[var(--panel-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--panel-accent)] focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:opacity-50";

export const panelSelectClass = panelInputClass;
