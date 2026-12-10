"use client";

import {
  Briefcase,
  ChartColumn,
  CreditCard,
  FileText,
  Home,
  Link2,
  Search,
  Settings,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { usePanelDemo } from "@/lib/panel/demo-mode";
import {
  getClientDisplayName,
  getClients,
  getWorkProjects,
} from "@/lib/panel/demo";
import { formatMoney } from "@/lib/panel/format";
import { mapLiveClients, mapLivePayments, mapLiveProjects } from "@/lib/panel/live-map";
import {
  getInvoices,
  getPayments,
  mapLiveInvoices,
} from "@/lib/panel/money-list";
import { mergeDemoClients, mergeDemoProjects } from "@/lib/panel/mutations";
import { usePanelCreateOptional } from "@/lib/panel/panel-create";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

type SearchGroup =
  | "actions"
  | "clients"
  | "work"
  | "invoices"
  | "payments"
  | "goTo";

type SearchAction =
  | "create-client"
  | "create-project"
  | "create-invoice"
  | "create-payment"
  | "setup-stripe";

type SearchHit = {
  id: string;
  label: string;
  detail?: string;
  href?: string;
  action?: SearchAction;
  group: SearchGroup;
  icon: LucideIcon;
};

const GO_TO: (Omit<SearchHit, "label"> & { labelKey: string })[] = [
  {
    id: "go-home",
    labelKey: "search.go.home",
    href: "/dashboard",
    group: "goTo",
    icon: Home,
  },
  {
    id: "go-clients",
    labelKey: "search.go.clients",
    href: "/dashboard/clients",
    group: "goTo",
    icon: Users,
  },
  {
    id: "go-work",
    labelKey: "search.go.work",
    href: "/dashboard/work",
    group: "goTo",
    icon: Briefcase,
  },
  {
    id: "go-invoices",
    labelKey: "search.go.invoices",
    href: "/dashboard/invoices",
    group: "goTo",
    icon: FileText,
  },
  {
    id: "go-payments",
    labelKey: "search.go.payments",
    href: "/dashboard/payments",
    group: "goTo",
    icon: CreditCard,
  },
  {
    id: "go-overview",
    labelKey: "search.go.overview",
    href: "/dashboard/overview",
    group: "goTo",
    icon: CreditCard,
  },
  {
    id: "go-stats",
    labelKey: "search.go.stats",
    href: "/dashboard/stats",
    group: "goTo",
    icon: ChartColumn,
  },
  {
    id: "go-settings",
    labelKey: "search.go.settings",
    href: "/dashboard/settings",
    group: "goTo",
    icon: Settings,
  },
];

const ACTIONS: (Omit<SearchHit, "label"> & {
  labelKey: string;
  detailKey: string;
})[] = [
  {
    id: "action-client",
    labelKey: "search.actions.createClient",
    detailKey: "search.actions.createClientHint",
    action: "create-client",
    group: "actions",
    icon: Users,
  },
  {
    id: "action-project",
    labelKey: "search.actions.createProject",
    detailKey: "search.actions.createProjectHint",
    action: "create-project",
    group: "actions",
    icon: Briefcase,
  },
  {
    id: "action-invoice",
    labelKey: "search.actions.createInvoice",
    detailKey: "search.actions.createInvoiceHint",
    action: "create-invoice",
    group: "actions",
    icon: FileText,
  },
  {
    id: "action-payment",
    labelKey: "search.actions.createPayment",
    detailKey: "search.actions.createPaymentHint",
    action: "create-payment",
    group: "actions",
    icon: Wallet,
  },
  {
    id: "action-stripe",
    labelKey: "search.actions.setupStripe",
    detailKey: "search.actions.setupStripeHint",
    action: "setup-stripe",
    href: "/onboarding/payments",
    group: "actions",
    icon: Link2,
  },
];

const GROUP_ORDER: SearchGroup[] = [
  "actions",
  "clients",
  "work",
  "invoices",
  "payments",
  "goTo",
];

const GROUP_LABEL_KEYS: Record<SearchGroup, string> = {
  actions: "search.groups.actions",
  clients: "search.groups.clients",
  work: "search.groups.work",
  invoices: "search.groups.invoices",
  payments: "search.groups.payments",
  goTo: "search.groups.goTo",
};

function matches(query: string, ...parts: (string | undefined | null)[]) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return parts.some((p) => p?.toLowerCase().includes(q));
}

export const OPEN_PANEL_SEARCH_EVENT = "filary:open-search";

export function openPanelSearch() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_PANEL_SEARCH_EVENT));
}

export function PanelSearchButton() {
  const { t } = usePanelLocale();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PANEL_SEARCH_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PANEL_SEARCH_EVENT, onOpen);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        title={t("common.search")}
        aria-label={t("common.search")}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--panel-text-muted)] transition-colors",
          "hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
        )}
      >
        <Search className="h-4 w-4" strokeWidth={1.75} />
      </button>
      <PanelSearchDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function PanelSearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { t } = usePanelLocale();
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const create = usePanelCreateOptional();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hitsRef = useRef<SearchHit[]>([]);
  const activeRef = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    setHover(null);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  const hits = useMemo(() => {
    const clients = !demoEnabled && live.data
      ? mapLiveClients(live.data)
      : mergeDemoClients(getClients(demoEnabled));
    const projects = !demoEnabled && live.data
      ? mapLiveProjects(live.data)
      : mergeDemoProjects(getWorkProjects(demoEnabled));
    const invoices = !demoEnabled && live.data
      ? mapLiveInvoices(live.data)
      : getInvoices(demoEnabled);
    const payments = !demoEnabled && live.data
      ? mapLivePayments(live.data)
      : getPayments(demoEnabled);

    const list: SearchHit[] = [];

    for (const action of ACTIONS) {
      const label = t(action.labelKey);
      const detail = t(action.detailKey);
      if (!matches(query, label, detail)) continue;
      list.push({
        id: action.id,
        label,
        detail,
        action: action.action,
        href: action.href,
        group: "actions",
        icon: action.icon,
      });
    }

    for (const c of clients) {
      const name = getClientDisplayName(c);
      if (!matches(query, name, c.company, c.email)) continue;
      list.push({
        id: `client-${c.id}`,
        label: name,
        detail: c.company || c.status,
        href: `/dashboard/clients/${c.id}`,
        group: "clients",
        icon: Users,
      });
    }

    for (const p of projects) {
      if (!matches(query, p.title, p.clientName)) continue;
      list.push({
        id: `project-${p.id}`,
        label: p.title,
        detail: p.clientName,
        href: "/dashboard/work",
        group: "work",
        icon: Briefcase,
      });
    }

    for (const inv of invoices) {
      if (!matches(query, inv.number, inv.title, inv.clientName)) continue;
      list.push({
        id: `inv-${inv.id}`,
        label: inv.number,
        detail: `${inv.clientName} · ${formatMoney(inv.amount)}`,
        href: "/dashboard/invoices",
        group: "invoices",
        icon: FileText,
      });
    }

    for (const pay of payments) {
      if (!matches(query, pay.clientName, pay.projectTitle)) continue;
      list.push({
        id: `pay-${pay.id}`,
        label: pay.clientName,
        detail: `${pay.projectTitle} · ${formatMoney(pay.amount)}`,
        href: "/dashboard/payments",
        group: "payments",
        icon: CreditCard,
      });
    }

    for (const go of GO_TO) {
      const label = t(go.labelKey);
      if (!matches(query, label)) continue;
      list.push({ ...go, label });
    }

    return list.slice(0, 24);
  }, [demoEnabled, live.data, query, t]);

  hitsRef.current = hits;
  activeRef.current = active;

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    setActive((i) => Math.min(i, Math.max(0, hits.length - 1)));
  }, [hits.length]);

  function runHit(hit: SearchHit) {
    onClose();
    if (hit.action === "create-client") {
      create?.openCreateClient();
      return;
    }
    if (hit.action === "create-project") {
      create?.openCreateProject();
      return;
    }
    if (hit.action === "create-invoice") {
      create?.openCreateInvoice();
      return;
    }
    if (hit.action === "create-payment") {
      void create?.openCreatePayment();
      return;
    }
    if (hit.href) router.push(hit.href);
  }

  function onKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    const list = hitsRef.current;
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      e.stopPropagation();
      setHover(null);
      setActive((i) => Math.min(i + 1, Math.max(0, list.length - 1)));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();
      setHover(null);
      setActive((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      const hit = list[activeRef.current];
      if (hit) runHit(hit);
    }
  }

  const activeId = hits[active]?.id ?? null;

  const grouped = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      label: t(GROUP_LABEL_KEYS[group]),
      items: hits.filter((h) => h.group === group),
    })).filter((g) => g.items.length > 0);
  }, [hits, t]);

  useEffect(() => {
    if (!open || !activeId) return;
    try {
      const escaped =
        typeof CSS !== "undefined" && typeof CSS.escape === "function"
          ? CSS.escape(activeId)
          : activeId.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
      const el = document.querySelector<HTMLElement>(
        `[data-search-hit="${escaped}"]`
      );
      el?.scrollIntoView({ block: "nearest" });
    } catch {
      // ignore selector errors
    }
  }, [activeId, open]);

  const dialog: ReactNode =
    mounted &&
    open &&
    createPortal(
      <>
        <button
          type="button"
          aria-label={t("common.close")}
          className="fixed inset-0 z-[220] cursor-default bg-black/20"
          onClick={onClose}
        />
        <div
          role="dialog"
          aria-modal
          aria-label={t("common.search")}
          className="panel-pop fixed top-[12vh] left-1/2 z-[230] w-[min(560px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-[16px] shadow-[0_8px_40px_rgba(0,0,0,0.12)]"
        >
          <div className="flex items-center gap-2.5 px-3.5 py-3">
            <Search
              className="h-4 w-4 shrink-0 text-[var(--panel-text-muted)]"
              strokeWidth={1.75}
            />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={t("search.placeholder")}
              className="min-w-0 flex-1 bg-transparent text-[15px] text-[var(--panel-text)] outline-none placeholder:text-[var(--panel-text-muted)]"
            />
            <kbd className="hidden rounded-[6px] bg-[#F2F2F2] px-1.5 py-0.5 text-[10px] font-kraftig tracking-wide text-[var(--panel-text-muted)] sm:inline">
              ESC
            </kbd>
          </div>

          <div className="mx-3 h-px bg-[#F2F2F2]" />

          <div className="max-h-[min(420px,55vh)] overflow-y-auto p-1.5">
            {hits.length === 0 ? (
              <p className="px-3 py-10 text-center text-[13px] text-[var(--panel-text-muted)]">
                {t("search.noResultsFor", { query: query.trim() })}
              </p>
            ) : (
              grouped.map(({ group, label, items }) => (
                <div key={group} className="mb-1">
                  <p className="px-2.5 pt-2 pb-1 text-[11px] tracking-[0.06em] text-[var(--panel-text-muted)] uppercase">
                    {label}
                  </p>
                  {items.map((hit) => {
                    const Icon = hit.icon;
                    const selected =
                      hover === hit.id || (!hover && hit.id === activeId);
                    return (
                      <button
                        key={hit.id}
                        type="button"
                        data-search-hit={hit.id}
                        onMouseEnter={() => {
                          setHover(hit.id);
                          const idx = hits.findIndex((h) => h.id === hit.id);
                          if (idx >= 0) setActive(idx);
                        }}
                        onMouseLeave={() => setHover(null)}
                        onClick={() => runHit(hit)}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left",
                          selected && "bg-[#F2F2F2]"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                            hit.group === "actions"
                              ? "bg-[var(--panel-hover)] text-[var(--panel-text)]"
                              : "text-[var(--panel-text-muted)]"
                          )}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-kraftig text-[var(--panel-text)]">
                            {hit.label}
                          </span>
                          {hit.detail ? (
                            <span className="block truncate text-[12px] text-[var(--panel-text-muted)]">
                              {hit.detail}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-[11px] text-[var(--panel-text-muted)]">
            <span>{t("search.navigate")}</span>
            <span className="font-kraftig tracking-wide">⌘K</span>
          </div>
        </div>
      </>,
      document.body
    );

  return dialog;
}
