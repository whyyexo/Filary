"use client";

import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { AnimatedMoney } from "@/components/panel/animated-number";
import { GlassEmptyState } from "@/components/panel/glass-icon";
import { InvoiceRowActions } from "@/components/panel/invoice-row-actions";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { formatMoney } from "@/lib/panel/format";
import { formatLocale } from "@/lib/panel/i18n";
import { DEFAULT_INVOICE_BRANDING } from "@/lib/panel/invoice-branding";
import {
  buildInvoiceMailto,
  downloadInvoicePdf,
} from "@/lib/panel/invoice-pdf";
import {
  filterInvoices,
  getInvoices,
  invoiceSummary,
  mapLiveInvoices,
  type InvoiceFilter,
  type InvoiceRecord,
  type InvoiceStatus,
} from "@/lib/panel/money-list";
import {
  mergeDemoInvoices,
  updateInvoiceStatusDemo,
  updateInvoiceStatusLive,
} from "@/lib/panel/mutations";
import { usePanelCreate } from "@/lib/panel/panel-create";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { useWorkspacePlan } from "@/lib/panel/use-workspace-plan";
import { filaryPoweredLabel } from "@/lib/panel/workspace-plan";
import { cn } from "@/lib/utils";

const FILTER_KEYS: { id: InvoiceFilter; labelKey: string }[] = [
  { id: "all", labelKey: "clients.all" },
  { id: "open", labelKey: "money.filterOpen" },
  { id: "overdue", labelKey: "money.overdue" },
  { id: "paid", labelKey: "money.filterPaid" },
  { id: "draft", labelKey: "money.filterDraft" },
];

const STATUS_KEYS: Record<InvoiceStatus, string> = {
  draft: "money.statusDraft",
  sent: "money.filterOpen",
  paid: "money.statusPaid",
  overdue: "money.statusOverdue",
  cancelled: "money.statusCancelled",
};

function formatShortDate(value: string | null, locale: string) {
  if (!value) return "—";
  const d = new Date(value.includes("T") ? value : `${value}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(locale, { month: "short", day: "numeric" });
}

function formatLongDate(value: string | null, locale: string) {
  if (!value) return "—";
  const d = new Date(value.includes("T") ? value : `${value}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function PanelInvoicesPage() {
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { t, lang } = usePanelLocale();
  const { showPoweredBy } = useWorkspacePlan();
  const poweredBy = showPoweredBy ? filaryPoweredLabel(lang) : null;
  const { openCreateInvoice } = usePanelCreate();
  const locale = formatLocale(lang);
  const filters = FILTER_KEYS.map((f) => ({ id: f.id, label: t(f.labelKey) }));
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<InvoiceFilter>("all");
  const [demoTick, setDemoTick] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const onStore = () => setDemoTick((n) => n + 1);
    window.addEventListener("kivo:demo-store", onStore);
    return () => window.removeEventListener("kivo:demo-store", onStore);
  }, []);

  const invoices = useMemo(() => {
    void demoTick;
    if (!demoEnabled && live.data) return mapLiveInvoices(live.data);
    return mergeDemoInvoices(getInvoices(demoEnabled));
  }, [demoEnabled, live.data, demoTick]);

  const summary = invoiceSummary(invoices);
  const rows = useMemo(
    () => filterInvoices(invoices, filter, query),
    [invoices, filter, query]
  );

  function docLabels() {
    return {
      invoice: t("invoice.docInvoice"),
      billTo: t("invoice.docBillTo"),
      date: t("invoice.docDate"),
      dueDate: t("invoice.docDueDate"),
      poNumber: t("invoice.docPo"),
      paymentTerms: t("invoice.docTerms"),
      description: t("invoice.docDescription"),
      qty: t("invoice.docQty"),
      rate: t("invoice.docRate"),
      amount: t("invoice.docAmount"),
      subtotal: t("invoice.docSubtotal"),
      discount: t("invoice.docDiscount"),
      preTax: t("invoice.docPreTax"),
      tax: t("invoice.docTax"),
      total: t("invoice.docTotal"),
      taxId: t("invoice.docTaxId"),
      page: t("invoice.docPage"),
      advance: t("invoice.docAdvance"),
    };
  }

  function moneyFmt(inv: InvoiceRecord, n: number) {
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: inv.currency || "CAD",
      }).format(n);
    } catch {
      return formatMoney(n);
    }
  }

  function downloadInvoice(inv: InvoiceRecord) {
    const branding = inv.branding || DEFAULT_INVOICE_BRANDING;
    // Prefer real line items. Legacy fallback: amount is already TTC — tax 0.
    const hasLines = Boolean(inv.lines?.length);
    const lines = inv.lines?.length
      ? inv.lines
      : [{ id: "1", description: inv.title, qty: 1, rate: inv.amount }];
    const doc = {
      branding,
      layout: inv.layout || ("classic" as const),
      number: inv.number,
      lines,
      discountPercent: inv.discountPercent || 0,
      taxPercent: hasLines ? inv.taxPercent || 0 : 0,
      taxLines: inv.taxLines,
      taxExemptNote: inv.taxExemptNote,
      taxLabel: inv.taxLabel || "Tax",
      currency: inv.currency || "CAD",
      issuedLabel: formatLongDate(inv.issuedAt, locale),
      dueLabel: formatLongDate(inv.dueDate, locale),
      poNumber: inv.poNumber || "",
      paymentTerms: inv.paymentTerms || "Net 30",
      clientName: inv.clientName,
      clientEmail: inv.clientEmail || "",
      clientCompany: inv.clientCompany,
      clientAddress: inv.clientAddress,
      advanceApplied: inv.advanceApplied,
      labels: docLabels(),
      locale,
      poweredBy,
    };
    void downloadInvoicePdf(doc, lang);
  }

  function sendInvoice(inv: InvoiceRecord) {
    const branding = inv.branding || DEFAULT_INVOICE_BRANDING;
    if (!inv.clientEmail || !branding.fromEmail) return;
    downloadInvoice(inv);
    const href = buildInvoiceMailto({
      to: inv.clientEmail,
      fromEmail: branding.fromEmail,
      businessName: branding.businessName,
      invoiceNumber: inv.number,
      title: inv.title,
      amountLabel: moneyFmt(inv, inv.amount),
      lang,
    });
    window.setTimeout(() => {
      window.location.href = href;
    }, 450);
  }

  async function changeStatus(inv: InvoiceRecord, status: InvoiceStatus) {
    setBusyId(inv.id);
    try {
      if (demoEnabled) {
        updateInvoiceStatusDemo(inv, status);
        setDemoTick((n) => n + 1);
        return;
      }
      const token = session?.accessToken;
      if (!token) return;
      const result = await updateInvoiceStatusLive({
        accessToken: token,
        workspaceId: live.data?.workspaceId,
        invoiceId: inv.id,
        status,
        amountMajor: inv.amount,
        clientId: inv.clientId,
        currency: inv.currency,
        title: inv.title,
      });
      if (result.ok) live.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <PanelShell
      title={t("money.invoicesTitle")}
      wide
      headerActions={
        <KivoButton
          type="button"
          compact
          className="gap-1.5"
          onClick={() => openCreateInvoice()}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          {t("invoice.newTitle")}
        </KivoButton>
      }
    >
      {!demoEnabled && live.status === "error" ? (
        <div className="mb-6 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-4 py-3 text-[13px] text-[var(--panel-text-muted)]">
          {live.error}{" "}
          <button
            type="button"
            onClick={() => live.refresh()}
            className="text-[var(--panel-accent)] hover:underline"
          >
            {t("common.retry")}
          </button>
        </div>
      ) : null}

      <p className="mb-5 text-[13px] text-[var(--panel-text-muted)]">
        {t("money.totalSummary", {
          count: summary.total,
          amount: formatMoney(summary.outstanding),
        })}
        {summary.overdueCount > 0
          ? t("money.overdueSummary", {
              amount: formatMoney(summary.overdue),
            })
          : ""}
      </p>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard
          label={t("money.outstanding")}
          value={<AnimatedMoney value={summary.outstanding} />}
        />
        <StatCard
          label={t("money.overdue")}
          value={<AnimatedMoney value={summary.overdue} />}
          danger={summary.overdue > 0}
        />
        <StatCard
          label={t("money.filterPaid")}
          value={<AnimatedMoney value={summary.paid} />}
        />
      </div>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full lg:max-w-[360px]">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--panel-text-muted)]"
            strokeWidth={1.75}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("money.searchInvoices")}
            className="h-10 w-full rounded-[12px] bg-[var(--panel-elevated)] pr-4 pl-10 text-[14px] outline-none placeholder:text-[var(--panel-text-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--panel-accent)] focus-visible:outline-offset-0"
          />
        </label>
        <SegmentedControl
          options={filters}
          value={filter}
          onChange={setFilter}
          layoutId="invoices-filter-pill"
        />
      </div>

      <div className="overflow-hidden rounded-[var(--panel-radius-card)] bg-[var(--panel-card)]">
        {rows.length === 0 ? (
          <GlassEmptyState
            iconSrc="/icons/empty-invoices.png?v=2"
            title={
              invoices.length === 0
                ? t("money.emptyInvoices")
                : t("money.emptyMatch")
            }
            hint={
              invoices.length === 0
                ? t("money.invoiceEmptyHint")
                : t("money.emptyFilterHint")
            }
            action={
              <KivoButton
                type="button"
                className="gap-1.5"
                onClick={() => openCreateInvoice()}
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
                {t("invoice.newTitle")}
              </KivoButton>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--panel-border)] text-[11px] tracking-[0.04em] text-[var(--panel-text-muted)] uppercase">
                  <th className="px-5 py-3 font-normal">{t("common.invoice")}</th>
                  <th className="px-4 py-3 font-normal">{t("common.client")}</th>
                  <th className="px-4 py-3 font-normal">{t("clients.status")}</th>
                  <th className="hidden px-4 py-3 font-normal md:table-cell">
                    {t("common.due")}
                  </th>
                  <th className="px-4 py-3 text-right font-normal">{t("common.amount")}</th>
                  <th className="w-12 px-3 py-3 font-normal">
                    <span className="sr-only">{t("invoice.quickActions")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((inv) => (
                  <tr
                    key={inv.id}
                    className="border-b border-[var(--panel-border)] last:border-b-0 transition-colors hover:bg-[var(--panel-hover)]"
                  >
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/dashboard/invoices/${inv.id}`}
                        className="block hover:opacity-80"
                      >
                        <p className="text-[14px] font-kraftig">{inv.number}</p>
                        <p className="mt-0.5 text-[12px] text-[var(--panel-text-muted)]">
                          {inv.title}
                        </p>
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-[13px]">{inv.clientName}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-[11px] font-kraftig",
                          inv.status === "overdue"
                            ? "bg-[color-mix(in_srgb,var(--panel-danger)_14%,transparent)] text-[var(--panel-danger)]"
                            : inv.status === "paid"
                              ? "bg-[color-mix(in_srgb,var(--panel-growth)_14%,transparent)] text-[var(--panel-growth)]"
                              : "bg-[var(--panel-elevated)] text-[var(--panel-text-muted)]"
                        )}
                      >
                        {t(STATUS_KEYS[inv.status])}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3.5 text-[13px] text-[var(--panel-text-muted)] md:table-cell">
                      {formatShortDate(inv.dueDate, locale)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[14px] font-kraftig tabular-nums">
                      <AnimatedMoney value={inv.amount} isolate />
                    </td>
                    <td className="px-3 py-3.5 text-right">
                      <InvoiceRowActions
                        invoice={inv}
                        busy={busyId === inv.id}
                        onStatusChange={(status) => changeStatus(inv, status)}
                        onSend={() => sendInvoice(inv)}
                        onDownload={() => downloadInvoice(inv)}
                        onDuplicate={() =>
                          openCreateInvoice({
                            mode: "duplicate",
                            clientId: inv.clientId,
                            layout: inv.layout,
                            projectId: inv.projectId,
                            lines: inv.lines,
                            discountPercent: inv.discountPercent,
                            taxPercent: inv.taxPercent,
                            taxLabel: inv.taxLabel,
                            taxLines: inv.taxLines,
                            taxExemptNote: inv.taxExemptNote,
                            paymentTerms: inv.paymentTerms,
                            poNumber: inv.poNumber,
                            notes: inv.notes,
                            branding: inv.branding,
                            countryCode: inv.countryCode,
                            currency: inv.currency,
                            advanceApplied: inv.advanceApplied,
                          })
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PanelShell>
  );
}

function StatCard({
  label,
  value,
  danger,
}: {
  label: string;
  value: ReactNode;
  danger?: boolean;
}) {
  return (
    <div className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-4">
      <p className="text-[12px] text-[var(--panel-text-muted)]">{label}</p>
      <p
        className={cn(
          "mt-2 font-kraftig text-[22px] tracking-[-0.03em] tabular-nums",
          danger && "text-[var(--panel-danger)]"
        )}
      >
        {value}
      </p>
    </div>
  );
}
