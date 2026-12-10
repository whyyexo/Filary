"use client";

import { Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  AnimatedCount,
  AnimatedMoney,
} from "@/components/panel/animated-number";
import { GlassEmptyState } from "@/components/panel/glass-icon";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { formatMoney } from "@/lib/panel/format";
import { mapLivePayments } from "@/lib/panel/live-map";
import { getPayments } from "@/lib/panel/money-list";
import { usePanelCreate } from "@/lib/panel/panel-create";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { formatLocale } from "@/lib/panel/i18n";

function formatPaidAt(value: string, locale: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function PanelPaymentsPage() {
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { t, lang } = usePanelLocale();
  const { openCreatePayment } = usePanelCreate();
  const locale = formatLocale(lang);
  const [query, setQuery] = useState("");
  const [demoTick, setDemoTick] = useState(0);

  useEffect(() => {
    const onStore = () => setDemoTick((n) => n + 1);
    window.addEventListener("kivo:demo-store", onStore);
    return () => window.removeEventListener("kivo:demo-store", onStore);
  }, []);

  const payments = useMemo(() => {
    void demoTick;
    if (!demoEnabled && live.data) return mapLivePayments(live.data);
    return getPayments(demoEnabled);
  }, [demoEnabled, live.data, demoTick]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter(
      (p) =>
        p.clientName.toLowerCase().includes(q) ||
        p.projectTitle.toLowerCase().includes(q)
    );
  }, [payments, query]);

  const total = payments.reduce((s, p) => s + p.amount, 0);
  const fees = payments.reduce((s, p) => s + p.amount * p.feeRate, 0);

  return (
    <PanelShell
      title={t("money.paymentsTitle")}
      wide
      headerActions={
        <KivoButton compact onClick={() => openCreatePayment()}>
          <Plus className="h-3.5 w-3.5" />
          {t("modals.createPaymentTitle")}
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
        {t("money.receivedSummary", {
          count: payments.length,
          amount: formatMoney(total, locale),
        })}
      </p>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-4">
          <p className="text-[12px] text-[var(--panel-text-muted)]">{t("common.collected")}</p>
          <p className="mt-2 font-kraftig text-[22px] tracking-[-0.03em] tabular-nums">
            <AnimatedMoney value={total} />
          </p>
        </div>
        <div className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-4">
          <p className="text-[12px] text-[var(--panel-text-muted)]">{t("common.fees")}</p>
          <p className="mt-2 font-kraftig text-[22px] tracking-[-0.03em] tabular-nums">
            <AnimatedMoney value={fees} />
          </p>
        </div>
        <div className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-4">
          <p className="text-[12px] text-[var(--panel-text-muted)]">{t("money.paymentsTitle")}</p>
          <p className="mt-2 font-kraftig text-[22px] tracking-[-0.03em] tabular-nums">
            <AnimatedCount value={payments.length} />
          </p>
        </div>
      </div>

      <label className="relative mb-4 block w-full lg:max-w-[360px]">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--panel-text-muted)]"
          strokeWidth={1.75}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("money.searchPayments")}
          className="h-10 w-full rounded-[12px] bg-[var(--panel-elevated)] pr-4 pl-10 text-[14px] outline-none placeholder:text-[var(--panel-text-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--panel-accent)] focus-visible:outline-offset-0"
        />
      </label>

      <div className="overflow-hidden rounded-[var(--panel-radius-card)] bg-[var(--panel-card)]">
        {rows.length === 0 ? (
          <GlassEmptyState
            iconSrc="/icons/empty-payments.png?v=2"
            title={
              payments.length === 0
                ? t("money.emptyPayments")
                : t("money.noMatches")
            }
            hint={
              payments.length === 0
                ? t("money.paymentsEmptyHint")
                : t("money.noMatchHint")
            }
            action={
              payments.length === 0 ? (
                <KivoButton
                  type="button"
                  className="gap-1.5"
                  onClick={() => openCreatePayment()}
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  {t("modals.createPaymentTitle")}
                </KivoButton>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--panel-border)] text-[11px] tracking-[0.04em] text-[var(--panel-text-muted)] uppercase">
                  <th className="px-5 py-3 font-normal">{t("common.client")}</th>
                  <th className="px-4 py-3 font-normal">{t("common.for")}</th>
                  <th className="hidden px-4 py-3 font-normal md:table-cell">
                    {t("common.date")}
                  </th>
                  <th className="px-5 py-3 text-right font-normal">{t("common.amount")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-[var(--panel-border)] last:border-0"
                  >
                    <td className="px-5 py-3.5 text-[14px] font-kraftig">
                      {p.clientName}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-[var(--panel-text-muted)]">
                      {p.projectTitle}
                    </td>
                    <td className="hidden px-4 py-3.5 text-[13px] text-[var(--panel-text-muted)] md:table-cell">
                      {formatPaidAt(p.paidAt, locale)}
                    </td>
                    <td className="px-5 py-3.5 text-right text-[14px] font-kraftig tabular-nums text-[var(--panel-growth)]">
                      {formatMoney(p.amount, locale)}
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
