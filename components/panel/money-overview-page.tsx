"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import {
  AnimatedCount,
  AnimatedMoney,
} from "@/components/panel/animated-number";
import { GlassEmptyState } from "@/components/panel/glass-icon";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { buildLiveHomeSnapshot, mapLivePayments } from "@/lib/panel/live-map";
import {
  getInvoices,
  getPayments,
  invoiceSummary,
  mapLiveInvoices,
} from "@/lib/panel/money-list";
import { mergeDemoInvoices } from "@/lib/panel/mutations";
import { getHomeSnapshot } from "@/lib/panel/metrics";
import { usePanelCreate } from "@/lib/panel/panel-create";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export default function PanelMoneyOverviewPage() {
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { t } = usePanelLocale();
  const { openCreateInvoice } = usePanelCreate();
  const [demoTick, setDemoTick] = useState(0);

  useEffect(() => {
    const onStore = () => setDemoTick((n) => n + 1);
    window.addEventListener("kivo:demo-store", onStore);
    return () => window.removeEventListener("kivo:demo-store", onStore);
  }, []);

  const snap =
    !demoEnabled && live.data
      ? buildLiveHomeSnapshot(live.data, "1M")
      : getHomeSnapshot(demoEnabled, "1M");

  const invoices = useMemo(() => {
    void demoTick;
    if (!demoEnabled && live.data) return mapLiveInvoices(live.data);
    return mergeDemoInvoices(getInvoices(demoEnabled));
  }, [demoEnabled, live.data, demoTick]);

  const payments = useMemo(() => {
    if (!demoEnabled && live.data) return mapLivePayments(live.data);
    return getPayments(demoEnabled);
  }, [demoEnabled, live.data]);

  const inv = invoiceSummary(invoices);
  const recentPayments = payments.slice(0, 5);
  const openInvoices = invoices
    .filter((i) => i.status === "sent" || i.status === "overdue")
    .slice(0, 5);

  return (
    <PanelShell
      title={t("money.overviewTitle")}
      wide
      headerActions={
        <div className="flex flex-wrap items-center gap-1.5">
          <KivoButton
            type="button"
            variant="secondary"
            compact
            onClick={() => openCreateInvoice()}
          >
            {t("home.createInvoice")}
          </KivoButton>
          <Link href="/dashboard/invoices">
            <KivoButton variant="secondary" compact>
              {t("money.invoicesTitle")}
            </KivoButton>
          </Link>
          <Link href="/dashboard/payments">
            <KivoButton compact>{t("money.paymentsTitle")}</KivoButton>
          </Link>
        </div>
      }
    >
      <p className="mb-5 text-[13px] text-[var(--panel-text-muted)]">
        {t("money.overviewDesc")}
      </p>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          label={t("home.revenueThisMonth")}
          value={<AnimatedMoney value={snap.monthRevenue} />}
        />
        <Metric
          label={t("money.outstanding")}
          value={<AnimatedMoney value={inv.outstanding} />}
        />
        <Metric
          label={t("money.overdue")}
          value={<AnimatedMoney value={inv.overdue} />}
          danger={inv.overdue > 0}
        />
        <Metric
          label={t("money.paymentsTitle")}
          value={<AnimatedCount value={payments.length} />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-kraftig text-[16px]">{t("money.openInvoices")}</h2>
            <Link
              href="/dashboard/invoices"
              className="text-[12px] text-[var(--panel-text-muted)] hover:text-[var(--panel-text)]"
            >
              {t("common.viewAll")}
            </Link>
          </div>
          {openInvoices.length === 0 ? (
            <GlassEmptyState
              iconSrc="/icons/empty-invoices.png?v=2"
              title={t("money.nothingOpen")}
              compact
              action={
                <KivoButton
                  type="button"
                  compact
                  onClick={() => openCreateInvoice()}
                >
                  {t("home.createInvoice")}
                </KivoButton>
              }
            />
          ) : (
            <ul className="divide-y divide-[var(--panel-border)]">
              {openInvoices.map((row) => (
                <li
                  key={row.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-kraftig">
                      {row.clientName}
                    </p>
                    <p className="truncate text-[12px] text-[var(--panel-text-muted)]">
                      {row.number} · {row.title}
                    </p>
                  </div>
                  <p
                    className={
                      row.status === "overdue"
                        ? "shrink-0 text-[13px] font-kraftig tabular-nums text-[var(--panel-danger)]"
                        : "shrink-0 text-[13px] font-kraftig tabular-nums"
                    }
                  >
                    <AnimatedMoney value={row.amount} isolate />
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-kraftig text-[16px]">{t("money.recentPayments")}</h2>
            <Link
              href="/dashboard/payments"
              className="text-[12px] text-[var(--panel-text-muted)] hover:text-[var(--panel-text)]"
            >
              {t("common.viewAll")}
            </Link>
          </div>
          {recentPayments.length === 0 ? (
            <GlassEmptyState
              iconSrc="/icons/empty-payments.png?v=2"
              title={t("money.emptyPayments")}
              compact
              action={
                <KivoButton
                  type="button"
                  compact
                  onClick={() => openCreateInvoice()}
                >
                  {t("home.createInvoice")}
                </KivoButton>
              }
            />
          ) : (
            <ul className="divide-y divide-[var(--panel-border)]">
              {recentPayments.map((row) => (
                <li
                  key={row.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-kraftig">
                      {row.clientName}
                    </p>
                    <p className="truncate text-[12px] text-[var(--panel-text-muted)]">
                      {row.projectTitle}
                    </p>
                  </div>
                  <p className="shrink-0 text-[13px] font-kraftig tabular-nums text-[var(--panel-growth)]">
                    <AnimatedMoney value={row.amount} isolate />
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </PanelShell>
  );
}

function Metric({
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
        className={
          danger
            ? "mt-2 font-kraftig text-[22px] tracking-[-0.03em] tabular-nums text-[var(--panel-danger)]"
            : "mt-2 font-kraftig text-[22px] tracking-[-0.03em] tabular-nums"
        }
      >
        {value}
      </p>
    </div>
  );
}
