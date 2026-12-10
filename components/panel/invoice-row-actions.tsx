"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  Copy,
  Download,
  Eye,
  Mail,
  MoreHorizontal,
  Pencil,
  Send,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import type { InvoiceRecord, InvoiceStatus } from "@/lib/panel/money-list";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

const MENU_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 28,
};

const HIGHLIGHT_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 34,
};

const STATUS_OPTIONS: InvoiceStatus[] = [
  "draft",
  "sent",
  "paid",
  "overdue",
  "cancelled",
];

const STATUS_KEYS: Record<InvoiceStatus, string> = {
  draft: "money.statusDraft",
  sent: "money.statusSent",
  paid: "money.statusPaid",
  overdue: "money.statusOverdue",
  cancelled: "money.statusCancelled",
};

export function InvoiceRowActions({
  invoice,
  onStatusChange,
  onSend,
  onDownload,
  onDuplicate,
  busy,
}: {
  invoice: InvoiceRecord;
  onStatusChange: (status: InvoiceStatus) => void;
  onSend: () => void;
  onDownload: () => void;
  onDuplicate: () => void;
  busy?: boolean;
}) {
  const { t } = usePanelLocale();
  const [open, setOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ top: 0, right: 16 });
  const layoutId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setStatusOpen(false);
        setOpen(false);
      }
    };
    const onScroll = () => {
      setOpen(false);
      setStatusOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open]);

  function openMenu() {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({
      top: rect.bottom + 6,
      right: Math.max(12, window.innerWidth - rect.right),
    });
    setStatusOpen(false);
    setHover(null);
    setOpen(true);
  }

  const close = () => {
    setOpen(false);
    setStatusOpen(false);
    setHover(null);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        title={t("invoice.quickActions")}
        aria-label={t("invoice.quickActions")}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={busy}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          open ? close() : openMenu();
        }}
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--panel-text-muted)] transition-colors",
          "hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]",
          open && "bg-[var(--panel-hover)] text-[var(--panel-text)]",
          busy && "opacity-50"
        )}
      >
        <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
      </button>

      {mounted
        ? createPortal(
            <AnimatePresence>
              {open ? (
                <>
                  <motion.button
                    key={`inv-backdrop-${layoutId}`}
                    type="button"
                    aria-label={t("common.close")}
                    className="fixed inset-0 z-[200] cursor-default bg-transparent"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={close}
                  />
                  <motion.div
                    key={`inv-menu-${layoutId}`}
                    role="menu"
                    initial={{ opacity: 0, scale: 0.92, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -6 }}
                    transition={MENU_SPRING}
                    className="panel-pop fixed z-[210] w-[220px] overflow-hidden rounded-2xl p-1.5 shadow-[var(--panel-menu-shadow)]"
                    style={{ top: pos.top, right: pos.right }}
                    onMouseLeave={() => setHover(null)}
                  >
                    <MenuItem
                      id="view"
                      href={`/dashboard/invoices/${invoice.id}`}
                      icon={Eye}
                      label={t("invoice.actionView")}
                      hover={hover}
                      layoutId={layoutId}
                      onHover={setHover}
                      onNavigate={close}
                    />
                    <MenuItem
                      id="edit"
                      href={`/dashboard/invoices/${invoice.id}?edit=1`}
                      icon={Pencil}
                      label={t("invoice.actionEdit")}
                      hover={hover}
                      layoutId={layoutId}
                      onHover={setHover}
                      onNavigate={close}
                    />

                    <div className="my-1 border-t border-[var(--panel-border)]" />

                    <MenuItem
                      id="status"
                      icon={CheckCircle2}
                      label={t("invoice.actionStatus")}
                      trailing={
                        <span className="text-[11px] text-[var(--panel-text-muted)]">
                          {t(STATUS_KEYS[invoice.status])}
                        </span>
                      }
                      hover={hover}
                      layoutId={layoutId}
                      onHover={setHover}
                      onClick={() => setStatusOpen((v) => !v)}
                    />

                    {statusOpen ? (
                      <div className="mb-1 ml-2 space-y-0.5 border-l border-[var(--panel-border)] pl-2">
                        {STATUS_OPTIONS.map((status) => (
                          <MenuItem
                            key={status}
                            id={`status-${status}`}
                            label={t(STATUS_KEYS[status])}
                            compact
                            active={status === invoice.status}
                            hover={hover}
                            layoutId={layoutId}
                            onHover={setHover}
                            onClick={() => {
                              onStatusChange(status);
                              close();
                            }}
                          />
                        ))}
                      </div>
                    ) : null}

                    {invoice.status !== "paid" ? (
                      <MenuItem
                        id="mark-paid"
                        icon={CheckCircle2}
                        iconClassName="text-[var(--panel-growth)]"
                        label={t("invoice.actionMarkPaid")}
                        hover={hover}
                        layoutId={layoutId}
                        onHover={setHover}
                        onClick={() => {
                          onStatusChange("paid");
                          close();
                        }}
                      />
                    ) : null}

                    {invoice.status === "draft" ? (
                      <MenuItem
                        id="mark-sent"
                        icon={Send}
                        label={t("invoice.actionMarkSent")}
                        hover={hover}
                        layoutId={layoutId}
                        onHover={setHover}
                        onClick={() => {
                          onStatusChange("sent");
                          close();
                        }}
                      />
                    ) : null}

                    <div className="my-1 border-t border-[var(--panel-border)]" />

                    <MenuItem
                      id="send"
                      icon={Mail}
                      label={t("invoice.sendPrimary")}
                      disabled={!invoice.clientEmail}
                      hover={hover}
                      layoutId={layoutId}
                      onHover={setHover}
                      onClick={() => {
                        onSend();
                        close();
                      }}
                    />
                    <MenuItem
                      id="download"
                      icon={Download}
                      label={t("invoice.downloadPdf")}
                      hover={hover}
                      layoutId={layoutId}
                      onHover={setHover}
                      onClick={() => {
                        onDownload();
                        close();
                      }}
                    />
                    <MenuItem
                      id="duplicate"
                      icon={Copy}
                      label={t("invoice.actionDuplicate")}
                      hover={hover}
                      layoutId={layoutId}
                      onHover={setHover}
                      onClick={() => {
                        onDuplicate();
                        close();
                      }}
                    />
                  </motion.div>
                </>
              ) : null}
            </AnimatePresence>,
            document.body
          )
        : null}
    </>
  );
}

function MenuItem({
  id,
  href,
  icon: Icon,
  iconClassName,
  label,
  trailing,
  compact,
  active,
  disabled,
  hover,
  layoutId,
  onHover,
  onClick,
  onNavigate,
}: {
  id: string;
  href?: string;
  icon?: LucideIcon;
  iconClassName?: string;
  label: string;
  trailing?: ReactNode;
  compact?: boolean;
  active?: boolean;
  disabled?: boolean;
  hover: string | null;
  layoutId: string;
  onHover: (id: string | null) => void;
  onClick?: () => void;
  onNavigate?: () => void;
}) {
  const selected = hover === id;
  const className = cn(
    "relative flex w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-[var(--panel-text)]",
    compact ? "py-1.5 text-[12px]" : "py-2 text-[13px]",
    active && "font-kraftig",
    disabled && "opacity-50"
  );

  const inner = (
    <>
      {selected ? (
        <motion.span
          layoutId={layoutId}
          className="panel-pop-on absolute inset-0 z-0 rounded-xl"
          transition={HIGHLIGHT_SPRING}
        />
      ) : active ? (
        <span className="panel-pop-on absolute inset-0 z-0 rounded-xl" />
      ) : null}
      {Icon ? (
        <Icon
          className={cn(
            "relative z-10 h-4 w-4 shrink-0 text-[var(--panel-text-muted)]",
            iconClassName
          )}
          strokeWidth={1.75}
        />
      ) : null}
      <span className="relative z-10 flex-1">{label}</span>
      {trailing ? <span className="relative z-10">{trailing}</span> : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        role="menuitem"
        onMouseEnter={() => onHover(id)}
        onClick={onNavigate}
        className={className}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onMouseEnter={() => onHover(id)}
      onClick={onClick}
      className={className}
    >
      {inner}
    </button>
  );
}
