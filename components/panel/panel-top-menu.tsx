"use client";

import { Bell, CircleHelp, Sparkles } from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import { GlassIcon } from "@/components/panel/glass-icon";
import { PanelSearchButton } from "@/components/panel/panel-search";
import { useBetaGate } from "@/lib/panel/beta-gate";
import type { BetaGateId } from "@/lib/panel/beta-gates";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

type MenuKind = "notifications" | "help" | null;

export function PanelTopMenu() {
  const [open, setOpen] = useState<MenuKind>(null);
  const close = useCallback(() => setOpen(null), []);
  const openNotifications = useCallback(() => setOpen("notifications"), []);
  const openHelp = useCallback(() => setOpen("help"), []);

  return (
    <div className="inline-flex items-center gap-1">
      <PanelSearchButton />
      <NotificationsButton
        open={open === "notifications"}
        onOpen={openNotifications}
        onClose={close}
      />
      <HelpButton
        open={open === "help"}
        onOpen={openHelp}
        onClose={close}
      />
    </div>
  );
}

function useMenuAnchor(open: boolean, onClose: () => void) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ top: 0, right: 16 });

  useLayoutEffect(() => {
    if (!open) return;
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({
      top: rect.bottom + 8,
      right: Math.max(12, window.innerWidth - rect.right),
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const onScroll = () => onClose();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open, onClose]);

  return { triggerRef, pos };
}

function NotificationsButton({
  open,
  onOpen,
  onClose,
}: {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const { demoEnabled } = usePanelDemo();
  const { t } = usePanelLocale();
  const { triggerRef, pos } = useMenuAnchor(open, onClose);
  const [hover, setHover] = useState<string | null>(null);

  const items = demoEnabled
    ? [
        {
          id: "n1",
          title: t("menus.notifInvoiceViewed", { number: "INV-2148" }),
          detail: t("menus.notifInvoiceViewedDetail", { name: "Marcus Hale" }),
          time: t("menus.hoursAgo", { n: 3 }),
        },
        {
          id: "n2",
          title: t("menus.notifPaymentReceived"),
          detail: t("menus.notifPaymentDetail", {
            amount: "$2,200",
            project: "Autumn packaging",
          }),
          time: t("menus.hoursAgo", { n: 2 }),
        },
        {
          id: "n3",
          title: t("menus.notifProjectWaiting"),
          detail: t("menus.notifProjectWaitingDetail", {
            project: "Kindred Phase 2 is blocked on clinical review",
          }),
          time: t("menus.daysAgo", { n: 1 }),
        },
      ]
    : [];

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        title={t("menus.notifications")}
        aria-label={t("menus.notifications")}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? onClose() : onOpen())}
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--panel-text-muted)] transition-colors",
          "hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]",
          open && "bg-[var(--panel-hover)] text-[var(--panel-text)]"
        )}
      >
        <Bell className="h-4 w-4" strokeWidth={1.75} />
      </button>

      {typeof document !== "undefined" && open
        ? createPortal(
            <>
              <button
                type="button"
                aria-label={t("common.close")}
                className="fixed inset-0 z-[200] cursor-default bg-transparent"
                onClick={onClose}
              />
              <div
                role="menu"
                className="panel-pop fixed z-[210] w-[300px] overflow-hidden rounded-[12px] p-1.5 shadow-[0_4px_18px_rgba(0,0,0,0.06)]"
                style={{ top: pos.top, right: pos.right }}
                onMouseLeave={() => setHover(null)}
              >
                <div className="flex items-center justify-between px-3 py-2">
                  <p className="font-kraftig text-[13px] text-[var(--panel-text)]">
                    {t("menus.notifications")}
                  </p>
                  {items.length > 0 ? (
                    <span className="text-[11px] text-[var(--panel-text-muted)]">
                      {t("menus.newCount", { n: items.length })}
                    </span>
                  ) : null}
                </div>

                {items.length === 0 ? (
                  <div className="px-3 py-8 text-center">
                    <Bell
                      className="mx-auto h-5 w-5 text-[var(--panel-text-muted)]"
                      strokeWidth={1.75}
                    />
                    <p className="mt-2 text-[13px] text-[var(--panel-text)]">
                      {t("menus.caughtUp")}
                    </p>
                    <p className="mt-1 text-[12px] text-[var(--panel-text-muted)]">
                      {t("menus.caughtUpHint")}
                    </p>
                  </div>
                ) : (
                  items.map((item) => {
                    const selected = hover === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onMouseEnter={() => setHover(item.id)}
                        onClick={onClose}
                        className={cn(
                          "flex w-full items-start gap-2.5 rounded-[8px] px-2.5 py-1.5 text-left",
                          selected && "bg-[var(--panel-hover)]"
                        )}
                      >
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[var(--panel-hover)]">
                          <Sparkles
                            className="h-3.5 w-3.5 text-[var(--panel-text-muted)]"
                            strokeWidth={1.75}
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline justify-between gap-2">
                            <span className="truncate text-[13px] font-kraftig text-[var(--panel-text)]">
                              {item.title}
                            </span>
                            <span className="shrink-0 text-[11px] text-[var(--panel-text-muted)]">
                              {item.time}
                            </span>
                          </span>
                          <span className="mt-0.5 block truncate text-[12px] text-[var(--panel-text-muted)]">
                            {item.detail}
                          </span>
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </>,
            document.body
          )
        : null}
    </>
  );
}

function HelpButton({
  open,
  onOpen,
  onClose,
}: {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const { t } = usePanelLocale();
  const betaGate = useBetaGate();
  const { triggerRef, pos } = useMenuAnchor(open, onClose);
  const [hover, setHover] = useState<string | null>(null);

  const links: {
    id: string;
    label: string;
    detail: string;
    href: string;
    iconSrc: string;
    gateId?: BetaGateId;
  }[] = [
    {
      id: "help",
      label: t("menus.helpCenter"),
      detail: t("menus.helpCenterDetail"),
      href: "/dashboard/help",
      iconSrc: "/icons/help-book.png?v=2",
      gateId: "help_center",
    },
    {
      id: "contact",
      label: t("menus.contactSupport"),
      detail: t("menus.contactSupportDetail"),
      href: "mailto:security@getfilary.com?subject=Support",
      iconSrc: "/icons/help-mail.png?v=2",
    },
    {
      id: "chat",
      label: t("menus.talkToUs"),
      detail: t("menus.talkToUsDetail"),
      href: "mailto:security@getfilary.com?subject=Talk%20to%20sales",
      iconSrc: "/icons/help-chat.png?v=2",
    },
  ];

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        title={t("menus.helpSupport")}
        aria-label={t("menus.helpSupport")}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? onClose() : onOpen())}
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--panel-text-muted)] transition-colors",
          "hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]",
          open && "bg-[var(--panel-hover)] text-[var(--panel-text)]"
        )}
      >
        <CircleHelp className="h-4 w-4" strokeWidth={1.75} />
      </button>

      {typeof document !== "undefined" && open
        ? createPortal(
            <>
              <button
                type="button"
                aria-label={t("common.close")}
                className="fixed inset-0 z-[200] cursor-default bg-transparent"
                onClick={onClose}
              />
              <div
                role="menu"
                className="panel-pop fixed z-[210] w-[280px] overflow-hidden rounded-[12px] p-1.5 shadow-[0_4px_18px_rgba(0,0,0,0.06)]"
                style={{ top: pos.top, right: pos.right }}
                onMouseLeave={() => setHover(null)}
              >
                <p className="px-3 py-2 font-kraftig text-[13px] text-[var(--panel-text)]">
                  {t("menus.helpSupport")}
                </p>
                {links.map((item) => {
                  const selected = hover === item.id;
                  const className = cn(
                    "flex w-full items-center gap-3 rounded-[8px] px-2.5 py-1.5 text-left",
                    selected && "bg-[var(--panel-hover)]"
                  );
                  const inner = (
                    <>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center">
                        <GlassIcon src={item.iconSrc} size={36} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13px] text-[var(--panel-text)]">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-[12px] text-[var(--panel-text-muted)]">
                          {item.detail}
                        </span>
                      </span>
                    </>
                  );

                  if (item.gateId && betaGate.isGated(item.gateId)) {
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onMouseEnter={() => setHover(item.id)}
                        onClick={() => {
                          onClose();
                          betaGate.show(item.gateId!);
                        }}
                        className={className}
                      >
                        {inner}
                      </button>
                    );
                  }

                  if (item.href.startsWith("mailto:")) {
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        role="menuitem"
                        onMouseEnter={() => setHover(item.id)}
                        onClick={onClose}
                        className={className}
                      >
                        {inner}
                      </a>
                    );
                  }

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      role="menuitem"
                      onMouseEnter={() => setHover(item.id)}
                      onClick={onClose}
                      className={className}
                    >
                      {inner}
                    </Link>
                  );
                })}
              </div>
            </>,
            document.body
          )
        : null}
    </>
  );
}
