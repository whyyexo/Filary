"use client";

import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { AnimatedCount, AnimatedMoney } from "@/components/panel/animated-number";
import { GlassEmptyState } from "@/components/panel/glass-icon";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { formatMoney } from "@/lib/panel/format";
import { formatLocale } from "@/lib/panel/i18n";
import { DEMO_INVOICES } from "@/lib/panel/money-list";
import {
  convertQuoteToInvoiceDemo,
  convertQuoteToInvoiceLive,
  mergeDemoInvoices,
  readDemoCreatedInvoices,
  updateQuoteStatusDemo,
  updateQuoteStatusLive,
} from "@/lib/panel/mutations";
import { usePanelCreate } from "@/lib/panel/panel-create";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import {
  getQuotes,
  mapLiveQuotes,
  quoteSummary,
  type QuoteRecord,
  type QuoteStatus,
} from "@/lib/panel/quotes";
import { cn } from "@/lib/utils";

type QuoteFilter = "all" | QuoteStatus;

const FILTERS: { id: QuoteFilter; labelKey: string }[] = [
  { id: "all", labelKey: "clients.all" },
  { id: "draft", labelKey: "money.quotesStatusDraft" },
  { id: "sent", labelKey: "money.quotesStatusSent" },
  { id: "accepted", labelKey: "money.quotesStatusAccepted" },
  { id: "declined", labelKey: "money.quotesStatusDeclined" },
];

const STATUS_KEYS: Record<QuoteStatus, string> = {
  draft: "money.quotesStatusDraft",
  sent: "money.quotesStatusSent",
  accepted: "money.quotesStatusAccepted",
  declined: "money.quotesStatusDeclined",
  expired: "money.quotesStatusExpired",
};

function formatShortDate(value: string | null | undefined, locale: string) {
  if (!value) return "—";
  const d = new Date(value.includes("T") ? value : `${value}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(locale, { month: "short", day: "numeric" });
}

export default function PanelQuotesPage() {
  const router = useRouter();
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { t, lang } = usePanelLocale();
  const { openCreateQuote } = usePanelCreate();
  const locale = formatLocale(lang);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<QuoteFilter>("all");
  const [demoTick, setDemoTick] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onStore = () => setDemoTick((n) => n + 1);
    window.addEventListener("kivo:demo-store", onStore);
    return () => window.removeEventListener("kivo:demo-store", onStore);
  }, []);

  const quotes = useMemo(() => {
    void demoTick;
    if (!demoEnabled && live.data) return mapLiveQuotes(live.data);
    return getQuotes(demoEnabled);
  }, [demoEnabled, live.data, demoTick]);

  const summary = quoteSummary(quotes);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return quotes.filter((row) => {
      if (filter !== "all" && row.status !== filter) return false;
      if (!q) return true;
      return (
        row.clientName.toLowerCase().includes(q) ||
        row.title.toLowerCase().includes(q) ||
        row.number.toLowerCase().includes(q)
      );
    });
  }, [quotes, filter, query]);

  const filters = FILTERS.map((f) => ({ id: f.id, label: t(f.labelKey) }));

  async function changeStatus(quote: QuoteRecord, status: QuoteStatus) {
    setBusyId(quote.id);
    setError(null);
    try {
      if (status === "sent" && quote.clientEmail) {
        const subject = t("money.quotesMailSubject", {
          business: quote.branding?.businessName || "Filary",
          title: quote.title,
        });
        const body = t("money.quotesMailBody", {
          name: quote.clientName,
          title: quote.title,
          amount: formatMoney(quote.amount, locale, quote.currency || "CAD"),
          business: quote.branding?.businessName || "Filary",
        });
        window.setTimeout(() => {
          window.location.href = `mailto:${encodeURIComponent(quote.clientEmail || "")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        }, 200);
      }
      if (demoEnabled) {
        updateQuoteStatusDemo(quote, status);
        setDemoTick((n) => n + 1);
        return;
      }
      const token = session?.accessToken;
      if (!token) return;
      const result = await updateQuoteStatusLive({
        accessToken: token,
        quoteId: quote.id,
        status,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      live.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function convert(quote: QuoteRecord) {
    setBusyId(quote.id);
    setError(null);
    try {
      if (demoEnabled) {
        const existing = [
          ...mergeDemoInvoices(DEMO_INVOICES).map((i) => i.number),
          ...readDemoCreatedInvoices().map((i) => i.number),
        ];
        const result = convertQuoteToInvoiceDemo(quote, existing);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setDemoTick((n) => n + 1);
        router.push(`/dashboard/invoices/${result.data.id}`);
        return;
      }
      const token = session?.accessToken;
      const workspaceId = live.data?.workspaceId;
      if (!token || !workspaceId) {
        setError(live.error || "Live workspace unavailable.");
        return;
      }
      const result = await convertQuoteToInvoiceLive({
        accessToken: token,
        workspaceId,
        userId: session?.userId,
        quote,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      live.refresh();
      router.push(`/dashboard/invoices/${result.data.id}`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <PanelShell
      title={t("money.quotesTitle")}
      wide
      headerActions={
        <KivoButton
          type="button"
          compact
          className="gap-1.5"
          onClick={() => openCreateQuote()}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          {t("money.quotesNewTitle")}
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

      {error ? (
        <p className="mb-4 text-[13px] text-[var(--panel-danger)]">{error}</p>
      ) : null}

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard
          label={t("money.quotesPending")}
          value={<AnimatedMoney value={summary.openAmount} />}
        />
        <StatCard
          label={t("money.quotesPendingCount")}
          value={<AnimatedCount value={summary.openCount} />}
        />
        <StatCard
          label={t("money.quotesAcceptedTotal")}
          value={<AnimatedMoney value={summary.acceptedAmount} />}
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
            placeholder={t("money.quotesSearch")}
            className="h-10 w-full rounded-[12px] bg-[var(--panel-elevated)] pr-4 pl-10 text-[14px] outline-none placeholder:text-[var(--panel-text-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--panel-accent)] focus-visible:outline-offset-0"
          />
        </label>
        <SegmentedControl
          options={filters}
          value={filter}
          onChange={setFilter}
          layoutId="quotes-filter-pill"
        />
      </div>

      <div className="overflow-hidden rounded-[var(--panel-radius-card)] bg-[var(--panel-card)]">
        {rows.length === 0 ? (
          <GlassEmptyState
            iconSrc="/icons/empty-invoices.png?v=2"
            title={
              quotes.length === 0
                ? t("money.quotesEmpty")
                : t("money.emptyMatch")
            }
            hint={
              quotes.length === 0
                ? t("money.quotesEmptyHint")
                : t("money.emptyFilterHint")
            }
            action={
              <KivoButton
                type="button"
                className="gap-1.5"
                onClick={() => openCreateQuote()}
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
                {t("money.quotesNewTitle")}
              </KivoButton>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--panel-border)] text-[11px] tracking-[0.04em] text-[var(--panel-text-muted)] uppercase">
                  <th className="px-5 py-3 font-normal">{t("money.quotesColQuote")}</th>
                  <th className="px-4 py-3 font-normal">{t("common.client")}</th>
                  <th className="px-4 py-3 font-normal">{t("clients.status")}</th>
                  <th className="hidden px-4 py-3 font-normal md:table-cell">
                    {t("money.quotesValidUntil")}
                  </th>
                  <th className="px-4 py-3 text-right font-normal">{t("common.amount")}</th>
                  <th className="px-4 py-3 text-right font-normal">
                    <span className="sr-only">{t("invoice.quickActions")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((quote) => {
                  const busy = busyId === quote.id;
                  return (
                    <tr
                      key={quote.id}
                      className="border-b border-[var(--panel-border)] transition-colors last:border-b-0 hover:bg-[var(--panel-hover)]"
                    >
                      <td className="px-5 py-3.5">
                        <p className="text-[14px] font-kraftig">{quote.number}</p>
                        <p className="mt-0.5 text-[12px] text-[var(--panel-text-muted)]">
                          {quote.title}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-[13px]">{quote.clientName}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2 py-0.5 text-[11px] font-kraftig",
                            quote.status === "declined" || quote.status === "expired"
                              ? "bg-[color-mix(in_srgb,var(--panel-danger)_14%,transparent)] text-[var(--panel-danger)]"
                              : quote.status === "accepted"
                                ? "bg-[color-mix(in_srgb,var(--panel-growth)_14%,transparent)] text-[var(--panel-growth)]"
                                : "bg-[var(--panel-elevated)] text-[var(--panel-text-muted)]"
                          )}
                        >
                          {t(STATUS_KEYS[quote.status])}
                        </span>
                      </td>
                      <td className="hidden px-4 py-3.5 text-[13px] text-[var(--panel-text-muted)] md:table-cell">
                        {formatShortDate(quote.expiresAt, locale)}
                      </td>
                      <td className="px-4 py-3.5 text-right text-[14px] font-kraftig tabular-nums">
                        <AnimatedMoney
                          value={quote.amount}
                          currency={quote.currency || "CAD"}
                          isolate
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {quote.status === "draft" ? (
                            <KivoButton
                              type="button"
                              compact
                              variant="secondary"
                              disabled={busy}
                              onClick={() => void changeStatus(quote, "sent")}
                            >
                              {t("money.quotesActionSend")}
                            </KivoButton>
                          ) : null}
                          {quote.status === "sent" ? (
                            <>
                              <KivoButton
                                type="button"
                                compact
                                variant="secondary"
                                disabled={busy}
                                onClick={() => void changeStatus(quote, "accepted")}
                              >
                                {t("money.quotesActionAccept")}
                              </KivoButton>
                              <KivoButton
                                type="button"
                                compact
                                variant="secondary"
                                disabled={busy}
                                onClick={() => void changeStatus(quote, "declined")}
                              >
                                {t("money.quotesActionDecline")}
                              </KivoButton>
                            </>
                          ) : null}
                          {quote.convertedInvoiceId ? (
                            <Link
                              href={`/dashboard/invoices/${quote.convertedInvoiceId}`}
                              className="inline-flex h-9 items-center px-2 text-[13px] text-[var(--panel-accent)] hover:underline"
                            >
                              {t("money.quotesViewInvoice")}
                            </Link>
                          ) : quote.status !== "declined" && quote.status !== "expired" ? (
                            <KivoButton
                              type="button"
                              compact
                              disabled={busy}
                              onClick={() => void convert(quote)}
                            >
                              {t("money.quotesActionConvert")}
                            </KivoButton>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PanelShell>
  );
}

function StatCard({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-4">
      <p className="text-[12px] text-[var(--panel-text-muted)]">{label}</p>
      <p className="mt-2 font-kraftig text-[22px] tracking-[-0.03em] tabular-nums">
        {value}
      </p>
    </div>
  );
}
