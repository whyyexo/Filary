"use client";

import { ChevronLeft, ChevronRight, MoreHorizontal, Plus, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { GlassEmptyState } from "@/components/panel/glass-icon";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { ensureFreshAccessToken } from "@/lib/auth/refresh-session";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import {
  filterClients,
  getClientDisplayName,
  getClients,
  getClientsSummary,
  type ClientFilter,
  type PanelClient,
} from "@/lib/panel/demo";
import { AnimatedCount, AnimatedMoney } from "@/components/panel/animated-number";
import { formatLocale } from "@/lib/panel/i18n";
import { mapLiveClients } from "@/lib/panel/live-map";
import {
  archiveClientDemo,
  archiveClientLive,
  deleteClientDemo,
  deleteClientLive,
  mergeDemoClients,
  mergeDemoInvoices,
} from "@/lib/panel/mutations";
import { getInvoices } from "@/lib/panel/money-list";
import { usePanelCreate } from "@/lib/panel/panel-create";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

const FILTER_TITLES: Record<ClientFilter, string> = {
  all: "clients.all",
  active: "clients.active",
  leads: "clients.leads",
  balances: "clients.balancesShort",
  inactive: "clients.inactive",
};

function parseClientFilter(value: string | null | undefined): ClientFilter | null {
  if (
    value === "all" ||
    value === "active" ||
    value === "leads" ||
    value === "balances" ||
    value === "inactive"
  ) {
    return value;
  }
  return null;
}

function clientFilterFromPath(pathname: string | null): ClientFilter {
  const section = pathname?.split("/")[3];
  return parseClientFilter(section) ?? "all";
}

export default function PanelClientsPage() {
  const pathname = usePathname();
  const filter = clientFilterFromPath(pathname);
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { openCreateClient, openCreateInvoice, openCreatePayment } =
    usePanelCreate();
  const { t, lang } = usePanelLocale();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [demoTick, setDemoTick] = useState(0);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [rowBusy, setRowBusy] = useState(false);

  useEffect(() => {
    const onStore = () => setDemoTick((n) => n + 1);
    window.addEventListener("kivo:demo-store", onStore);
    return () => window.removeEventListener("kivo:demo-store", onStore);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key.toLowerCase() !== "n" || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      openCreateClient();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openCreateClient]);

  const clients = useMemo(() => {
    void demoTick;
    if (!demoEnabled) return live.data ? mapLiveClients(live.data) : [];
    return mergeDemoClients(getClients(demoEnabled));
  }, [demoEnabled, live.data, demoTick]);

  const rows = useMemo(
    () => filterClients(clients, filter, query),
    [clients, filter, query],
  );
  const summary = useMemo(() => getClientsSummary(clients), [clients]);

  useEffect(() => {
    setPage(0);
    setSelected([]);
  }, [filter, query, clients.length]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const visible = rows.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);
  const from = rows.length === 0 ? 0 : safePage * PAGE_SIZE + 1;
  const to = Math.min(rows.length, (safePage + 1) * PAGE_SIZE);
  const allVisibleSelected =
    visible.length > 0 && visible.every((client) => selected.includes(client.id));
  const selectedId = selected.length === 1 ? selected[0] : null;

  function toggleAll() {
    if (allVisibleSelected) {
      const ids = new Set(visible.map((client) => client.id));
      setSelected((current) => current.filter((id) => !ids.has(id)));
      return;
    }
    setSelected((current) => [
      ...current,
      ...visible.map((client) => client.id).filter((id) => !current.includes(id)),
    ]);
  }

  function toggleOne(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  async function removeOrArchiveClient(client: PanelClient) {
    if (rowBusy) return;
    const invoiceCount = mergeDemoInvoices(getInvoices(demoEnabled)).filter(
      (inv) => inv.clientId === client.id
    ).length;
    const liveInvoiceCount =
      !demoEnabled && live.data
        ? live.data.invoices.filter((inv) => inv.client_id === client.id).length
        : 0;
    const hasInvoices = demoEnabled ? invoiceCount > 0 : liveInvoiceCount > 0;

    if (hasInvoices) {
      if (!window.confirm(t("clients.archiveConfirm"))) return;
      setRowBusy(true);
      try {
        if (demoEnabled) {
          archiveClientDemo(client);
          setDemoTick((n) => n + 1);
        } else {
          const token = await ensureFreshAccessToken();
          const workspaceId = live.data?.workspaceId;
          if (!token || !workspaceId) return;
          await archiveClientLive({
            accessToken: token,
            workspaceId,
            clientId: client.id,
            existing: client,
          });
          live.refresh();
        }
      } finally {
        setRowBusy(false);
        setMenuId(null);
      }
      return;
    }

    if (!window.confirm(t("clients.deleteConfirm"))) return;
    setRowBusy(true);
    try {
      if (demoEnabled) {
        deleteClientDemo(client.id);
        setDemoTick((n) => n + 1);
      } else {
        const token = await ensureFreshAccessToken();
        const workspaceId = live.data?.workspaceId;
        if (!token || !workspaceId) return;
        const result = await deleteClientLive({
          accessToken: token,
          workspaceId,
          clientId: client.id,
        });
        if (!result.ok && result.error === "has_invoices") {
          window.alert(t("clients.deleteBlocked"));
          return;
        }
        live.refresh();
      }
      setSelected((ids) => ids.filter((id) => id !== client.id));
    } finally {
      setRowBusy(false);
      setMenuId(null);
    }
  }

  return (
    <PanelShell
      title={t(FILTER_TITLES[filter])}
      wide
      headerActions={
        <KivoButton
          type="button"
          compact
          className="gap-1.5"
          onClick={() => openCreateClient()}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
          {t("clients.addClient")}
          <kbd className="ml-1 hidden text-[11px] font-normal opacity-60 sm:inline">
            N
          </kbd>
        </KivoButton>
      }
    >
      {!demoEnabled && live.status === "error" ? (
        <div className="mb-4 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-4 py-3 text-[13px] text-[var(--panel-text-muted)]">
          {live.error}{" "}
          <button type="button" onClick={() => live.refresh()} className="link-accent">
            {t("common.retry")}
          </button>
        </div>
      ) : null}

      {clients.length > 0 ? (
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[var(--panel-text-muted)]">
          <span>
            {t("clients.summaryActive")} ·{" "}
            <span className="font-kraftig text-[var(--panel-text)]">
              <AnimatedCount value={summary.activeCount} isolate />
            </span>
          </span>
          <span>
            {t("clients.summaryLeads")} ·{" "}
            <span className="font-kraftig text-[var(--panel-text)]">
              <AnimatedCount value={summary.leadCount} isolate />
            </span>
          </span>
          <span>
            {t("clients.summaryDue")} ·{" "}
            <span className="font-kraftig text-[var(--panel-text)]">
              <AnimatedMoney value={summary.outstandingTotal} isolate />
            </span>
          </span>
        </div>
      ) : null}

      <div className="mb-4">
        <label className="relative block max-w-xl">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--panel-text-muted)]"
            strokeWidth={1.75}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("clients.searchPlaceholder")}
            className="h-10 w-full rounded-[12px] bg-[var(--panel-card)] pr-4 pl-10 text-[14px] outline-none placeholder:text-[var(--panel-text-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--panel-accent)] focus-visible:outline-offset-0"
          />
        </label>
      </div>

      {selected.length > 0 ? (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-[14px] bg-[var(--panel-card)] px-3 py-2.5">
          <p className="mr-auto text-[13px] font-kraftig text-[var(--panel-text)]">
            {t("clients.selectedCount", { n: selected.length })}
          </p>
          <button
            type="button"
            className="h-8 rounded-full px-3 text-[12px] text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)]"
            onClick={() => setSelected([])}
          >
            {t("clients.clearSelection")}
          </button>
          <KivoButton
            type="button"
            compact
            variant="secondary"
            disabled={!selectedId}
            onClick={() => {
              if (!selectedId) return;
              void openCreatePayment({ clientId: selectedId });
            }}
          >
            {t("clients.payLinkSelected")}
          </KivoButton>
          <KivoButton
            type="button"
            compact
            disabled={!selectedId}
            onClick={() => {
              if (!selectedId) return;
              openCreateInvoice({ clientId: selectedId });
            }}
          >
            {t("clients.invoiceSelected")}
          </KivoButton>
        </div>
      ) : null}

      {clients.length === 0 ? (
        <GlassEmptyState
          iconSrc="/icons/empty-clients.png?v=2"
          title={t("clients.addFirst")}
          hint={t("clients.emptyFirstHint")}
          action={
            <KivoButton
              type="button"
              className="gap-1.5"
              onClick={() => openCreateClient()}
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              {t("clients.addClient")}
            </KivoButton>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-[var(--panel-radius-card)] bg-[var(--panel-card)]">
          {/* Desktop table */}
          <div className="hidden md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--panel-border)] text-[12px] text-[var(--panel-text-muted)]">
                  <th className="w-10 py-3 pr-1 pl-4 font-normal">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleAll}
                      aria-label={t("clients.all")}
                      className="h-4 w-4 rounded accent-[var(--panel-inverse)]"
                    />
                  </th>
                  <th className="px-3 py-3 font-normal">{t("common.client")}</th>
                  <th className="px-3 py-3 font-normal">{t("clients.status")}</th>
                  <th className="px-3 py-3 font-normal">{t("common.company")}</th>
                  <th className="px-3 py-3 text-right font-normal">
                    {t("clients.outstanding")}
                  </th>
                  <th className="px-3 py-3 font-normal">{t("clients.created")}</th>
                  <th className="w-10 px-2 py-3 pr-4 font-normal" />
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10">
                      <p className="text-center text-[13px] text-[var(--panel-text-muted)]">
                        {t("clients.noMatch")}
                      </p>
                    </td>
                  </tr>
                ) : (
                  visible.map((client) => (
                    <ClientDesktopRow
                      key={client.id}
                      client={client}
                      checked={selected.includes(client.id)}
                      onToggle={() => toggleOne(client.id)}
                      locale={formatLocale(lang)}
                      statusLabel={t(`status.${client.status}`)}
                      menuOpen={menuId === client.id}
                      onMenuToggle={() =>
                        setMenuId((id) => (id === client.id ? null : client.id))
                      }
                      onEdit={() => {
                        setMenuId(null);
                        openCreateClient({ editClient: client });
                      }}
                      onDelete={() => void removeOrArchiveClient(client)}
                      editLabel={t("clients.edit")}
                      deleteLabel={t("clients.delete")}
                      busy={rowBusy}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="divide-y divide-[var(--panel-border)] md:hidden">
            {visible.length === 0 ? (
              <p className="px-4 py-10 text-center text-[13px] text-[var(--panel-text-muted)]">
                {t("clients.noMatch")}
              </p>
            ) : (
              visible.map((client) => (
                <ClientMobileRow
                  key={client.id}
                  client={client}
                  checked={selected.includes(client.id)}
                  onToggle={() => toggleOne(client.id)}
                  statusLabel={t(`status.${client.status}`)}
                  menuOpen={menuId === client.id}
                  onMenuToggle={() =>
                    setMenuId((id) => (id === client.id ? null : client.id))
                  }
                  onEdit={() => {
                    setMenuId(null);
                    openCreateClient({ editClient: client });
                  }}
                  onDelete={() => void removeOrArchiveClient(client)}
                  editLabel={t("clients.edit")}
                  deleteLabel={t("clients.delete")}
                  busy={rowBusy}
                />
              ))
            )}
          </div>
        </div>
      )}

      {rows.length > 0 ? (
        <div className="mt-3 flex items-center justify-between text-[13px] text-[var(--panel-text-muted)]">
          <span>{t("clients.results", { from, to, total: rows.length })}</span>
          <span className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage((n) => Math.max(0, n - 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--panel-hover)] disabled:opacity-30"
              aria-label={t("clients.previous")}
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              disabled={safePage >= pageCount - 1}
              onClick={() => setPage((n) => n + 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--panel-hover)] disabled:opacity-30"
              aria-label={t("clients.next")}
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </span>
        </div>
      ) : null}
    </PanelShell>
  );
}

function StatusPill({
  status,
  label,
}: {
  status: PanelClient["status"];
  label: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2 text-[11px] font-kraftig",
        status === "active" &&
          "bg-[color-mix(in_srgb,var(--panel-growth)_14%,transparent)] text-[var(--panel-growth)]",
        status === "lead" && "bg-[var(--panel-hover)] text-[var(--panel-text)]",
        status === "inactive" &&
          "bg-[var(--panel-hover)] text-[var(--panel-text-muted)]",
      )}
    >
      {label}
    </span>
  );
}

function ClientDesktopRow({
  client,
  checked,
  onToggle,
  locale,
  statusLabel,
  menuOpen,
  onMenuToggle,
  onEdit,
  onDelete,
  editLabel,
  deleteLabel,
  busy,
}: {
  client: PanelClient;
  checked: boolean;
  onToggle: () => void;
  locale: string;
  statusLabel: string;
  menuOpen: boolean;
  onMenuToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  editLabel: string;
  deleteLabel: string;
  busy: boolean;
}) {
  const name = getClientDisplayName(client);
  const created = client.createdAt
    ? new Date(client.createdAt).toLocaleDateString(locale, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

  return (
    <tr className="border-b border-[var(--panel-border)] last:border-b-0 hover:bg-[var(--panel-hover)]">
      <td className="py-3.5 pr-1 pl-4">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          aria-label={name}
          className="h-4 w-4 rounded accent-[var(--panel-inverse)]"
        />
      </td>
      <td className="px-3 py-3.5">
        <Link
          href={`/dashboard/clients/${client.id}`}
          className="block min-w-0"
        >
          <p className="truncate text-[14px] font-kraftig text-[var(--panel-text)]">
            {name}
          </p>
          <p className="mt-0.5 truncate text-[12px] text-[var(--panel-text-muted)]">
            {client.email || "—"}
          </p>
        </Link>
      </td>
      <td className="px-3 py-3.5">
        <StatusPill status={client.status} label={statusLabel} />
      </td>
      <td className="max-w-[180px] truncate px-3 py-3.5 text-[13px] text-[var(--panel-text)]">
        {client.company || "—"}
      </td>
      <td className="whitespace-nowrap px-3 py-3.5 text-right text-[13px] tabular-nums">
        {client.outstanding > 0 ? (
          <span className="font-kraftig text-[var(--panel-danger)]">
            <AnimatedMoney value={client.outstanding} isolate />
          </span>
        ) : (
          <span className="text-[var(--panel-text-muted)]">—</span>
        )}
      </td>
      <td className="whitespace-nowrap px-3 py-3.5 pr-2 text-[13px] text-[var(--panel-text-muted)]">
        {created}
      </td>
      <td className="relative px-2 py-3.5 pr-4">
        <button
          type="button"
          onClick={onMenuToggle}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--panel-hover)]"
          aria-label={editLabel}
        >
          <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
        </button>
        {menuOpen ? (
          <div className="absolute top-11 right-4 z-20 min-w-[150px] rounded-[12px] bg-[var(--panel-elevated)] p-1.5 shadow-[var(--panel-menu-shadow)]">
            <button
              type="button"
              onClick={onEdit}
              className="block w-full rounded-[9px] px-2.5 py-2 text-left text-[13px] hover:bg-[var(--panel-hover)]"
            >
              {editLabel}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onDelete}
              className="block w-full rounded-[9px] px-2.5 py-2 text-left text-[13px] text-[var(--panel-danger)] hover:bg-[var(--panel-hover)] disabled:opacity-50"
            >
              {deleteLabel}
            </button>
          </div>
        ) : null}
      </td>
    </tr>
  );
}

function ClientMobileRow({
  client,
  checked,
  onToggle,
  statusLabel,
  menuOpen,
  onMenuToggle,
  onEdit,
  onDelete,
  editLabel,
  deleteLabel,
  busy,
}: {
  client: PanelClient;
  checked: boolean;
  onToggle: () => void;
  statusLabel: string;
  menuOpen: boolean;
  onMenuToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  editLabel: string;
  deleteLabel: string;
  busy: boolean;
}) {
  const name = getClientDisplayName(client);
  return (
    <div className="flex items-start gap-3 px-4 py-3.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        aria-label={name}
        className="mt-1 h-4 w-4 rounded accent-[var(--panel-inverse)]"
      />
      <Link href={`/dashboard/clients/${client.id}`} className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[14px] font-kraftig text-[var(--panel-text)]">
              {name}
            </p>
            <p className="mt-0.5 truncate text-[12px] text-[var(--panel-text-muted)]">
              {client.company || client.email || "—"}
            </p>
          </div>
          <StatusPill status={client.status} label={statusLabel} />
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 text-[12px]">
          <span className="truncate text-[var(--panel-text-muted)]">
            {client.email || "—"}
          </span>
          {client.outstanding > 0 ? (
            <span className="shrink-0 font-kraftig tabular-nums text-[var(--panel-danger)]">
              <AnimatedMoney value={client.outstanding} isolate />
            </span>
          ) : null}
        </div>
      </Link>
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={onMenuToggle}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--panel-hover)]"
          aria-label={editLabel}
        >
          <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
        </button>
        {menuOpen ? (
          <div className="absolute top-9 right-0 z-20 min-w-[150px] rounded-[12px] bg-[var(--panel-elevated)] p-1.5 shadow-[var(--panel-menu-shadow)]">
            <button
              type="button"
              onClick={onEdit}
              className="block w-full rounded-[9px] px-2.5 py-2 text-left text-[13px] hover:bg-[var(--panel-hover)]"
            >
              {editLabel}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onDelete}
              className="block w-full rounded-[9px] px-2.5 py-2 text-left text-[13px] text-[var(--panel-danger)] hover:bg-[var(--panel-hover)] disabled:opacity-50"
            >
              {deleteLabel}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
