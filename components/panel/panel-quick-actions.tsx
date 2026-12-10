"use client";

import { Banknote, ChevronDown, FileText, Users } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { PressDepth } from "@/components/ui/press-depth";
import { usePanelCreate } from "@/lib/panel/panel-create";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

type Action = {
  id: string;
  labelKey: string;
  icon: typeof Users;
  kind: "create-client" | "create-invoice" | "create-payment";
};

const ACTIONS: Action[] = [
  {
    id: "customer",
    labelKey: "menus.customers",
    icon: Users,
    kind: "create-client",
  },
  {
    id: "invoice",
    labelKey: "menus.invoices",
    icon: FileText,
    kind: "create-invoice",
  },
  {
    id: "payment",
    labelKey: "menus.payments",
    icon: Banknote,
    kind: "create-payment",
  },
];

export function PanelQuickActions() {
  const { t } = usePanelLocale();
  const { openCreateClient, openCreateInvoice, openCreatePayment } =
    usePanelCreate();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, right: 16 });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onScroll = () => setOpen(false);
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
      top: rect.bottom + 8,
      right: Math.max(12, window.innerWidth - rect.right),
    });
    setHover(null);
    setOpen(true);
  }

  const close = () => setOpen(false);

  const menu: ReactNode =
    mounted &&
    open &&
    createPortal(
      <>
        <button
          type="button"
          aria-label={t("common.closeMenu")}
          className="fixed inset-0 z-[200] cursor-default bg-transparent"
          onClick={close}
        />
        <div
          role="menu"
          className="panel-pop fixed z-[210] w-[220px] overflow-hidden rounded-[12px] p-1.5 shadow-[0_4px_18px_rgba(0,0,0,0.06)]"
          style={{ top: pos.top, right: pos.right }}
          onMouseLeave={() => setHover(null)}
        >
          {ACTIONS.map((action) => {
            const Icon = action.icon;
            const active = hover === action.id;
            return (
              <button
                key={action.id}
                type="button"
                role="menuitem"
                onMouseEnter={() => setHover(action.id)}
                onClick={() => {
                  close();
                  if (action.kind === "create-client") openCreateClient();
                  else if (action.kind === "create-invoice") openCreateInvoice();
                  else openCreatePayment();
                }}
                className={cn(
                  "relative flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-left text-[13px] text-[var(--panel-text)]",
                  active && "bg-[var(--panel-hover)]"
                )}
              >
                <Icon
                  className="h-4 w-4 shrink-0 text-[var(--panel-text-muted)]"
                  strokeWidth={1.75}
                />
                <span>{t(action.labelKey)}</span>
              </button>
            );
          })}
        </div>
      </>,
      document.body
    );

  return (
    <>
      <div ref={triggerRef}>
        <PressDepth
          type="button"
          tone="action"
          compact
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => (open ? close() : openMenu())}
          className={cn("!w-auto h-8 gap-1 px-3 text-[12px]", open && "opacity-90")}
        >
          <span>{t("nav.new")}</span>
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 opacity-90"
            strokeWidth={2}
          />
        </PressDepth>
      </div>
      {menu}
    </>
  );
}
