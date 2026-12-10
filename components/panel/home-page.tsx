"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { AnimatedMoney } from "@/components/panel/animated-number";
import { PanelSparkline } from "@/components/panel/charts";
import { DeltaChange } from "@/components/panel/delta-change";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import type { RevenuePeriod } from "@/lib/panel/demo";
import { formatDueDate, formatMoney } from "@/lib/panel/format";
import { formatLocale } from "@/lib/panel/i18n";
import { buildLiveHomeSnapshot } from "@/lib/panel/live-map";
import { getHomeSnapshot } from "@/lib/panel/metrics";
import { getInvoices, mapLiveInvoices } from "@/lib/panel/money-list";
import { mergeDemoInvoices } from "@/lib/panel/mutations";
import { buildReminderMailto, logDemoReminder } from "@/lib/panel/reminders";
import type { AttentionItem } from "@/lib/panel/demo";
import { periodAxisTicks, periodPointLabels } from "@/lib/panel/period-axis";
import { periodLabel, periodVsLabel } from "@/lib/panel/period-i18n";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

const CHART_COLOR = "#E8C56A";

const PERIOD_OPTIONS: { id: RevenuePeriod; label: string }[] = [
  { id: "1D", label: "1D" },
  { id: "1W", label: "1W" },
  { id: "1M", label: "1M" },
  { id: "1Y", label: "1Y" },
  { id: "ALL", label: "ALL" },
];

export default function PanelHomePage() {
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { t, lang } = usePanelLocale();
  const moneyLocale = formatLocale(lang);
  const money = (n: number, currency = "CAD") =>
    formatMoney(n, moneyLocale, currency);
  const [period, setPeriod] = useState<RevenuePeriod>("1M");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [demoTick, setDemoTick] = useState(0);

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

  function invoiceIdForItem(item: AttentionItem) {
    if (item.invoiceId) return item.invoiceId;
    const m = (item.primaryCta?.href || item.href || "").match(
      /\/dashboard\/invoices\/([^/?#]+)/
    );
    return m?.[1];
  }

  function sendReminder(item: AttentionItem) {
    const id = invoiceIdForItem(item);
    const invoice = id ? invoices.find((i) => i.id === id) : undefined;
    if (!invoice) return;
    const to = invoice.clientEmail || item.clientEmail;
    if (demoEnabled) logDemoReminder(invoice, lang);
    window.location.assign(buildReminderMailto({ invoice, lang, to }));
  }
  const snap =
    !demoEnabled && live.data
      ? buildLiveHomeSnapshot(live.data, period)
      : getHomeSnapshot(demoEnabled, period);

  const periodAmount = snap.monthRevenue;
  const series = snap.series.length ? snap.series : [0, 0];
  const seriesLabels = useMemo(
    () => periodPointLabels(period, series.length, lang),
    [series.length, period, lang]
  );
  const axisTicks = useMemo(
    () => periodAxisTicks(period, series.length, lang),
    [series.length, period, lang]
  );

  const displayAmount =
    hoverIdx != null ? series[hoverIdx] ?? periodAmount : periodAmount;
  const reminders = snap.attention.slice(0, 4);
  const focusWork = snap.activeWork.slice(0, 2);
  const periodName = periodLabel(lang, period).toLowerCase();

  return (
    <PanelShell
      title={t("nav.home")}
      wide
      headerActions={
        <SegmentedControl
          options={PERIOD_OPTIONS}
          value={period}
          onChange={(p) => {
            setPeriod(p);
            setHoverIdx(null);
          }}
          layoutId="home-dash-period"
          size="sm"
          tone="dark"
        />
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

      <div className="grid gap-3 lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch">
        <section className="panel-lip rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <div>
            <p className="text-[13px] text-[var(--panel-text-muted)]">
              {hoverIdx != null
                ? seriesLabels[hoverIdx]
                : periodLabel(lang, period)}
            </p>
            <p className="mt-0.5 font-kraftig text-[36px] tracking-[-0.04em] tabular-nums">
              <AnimatedMoney value={displayAmount} />
            </p>
            <div className="mt-1.5">
              {hoverIdx == null ? (
                <DeltaChange
                  value={snap.monthChange}
                  suffix={periodVsLabel(lang, period)}
                />
              ) : (
                <span className="text-[13px] text-[var(--panel-text-muted)]">
                  {t("home.pointInPeriod", {
                    period: periodLabel(lang, period).toLowerCase(),
                  })}
                </span>
              )}
            </div>
          </div>
          <div className="mt-5 h-44">
            <PanelSparkline
              key={period}
              values={series}
              labels={seriesLabels}
              axis={axisTicks}
              valueFormatter={money}
              onHoverIndex={setHoverIdx}
              stroke={CHART_COLOR}
              wash={0.18}
              className="h-44"
            />
          </div>
        </section>

        <section className="panel-lip flex min-h-0 flex-col rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <div>
            <h2 className="font-kraftig text-[15px] tracking-[-0.02em]">
              {t("home.remindersTitle")}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[var(--panel-text-muted)]">
              {t("home.remindersHint")}
            </p>
          </div>
          {reminders.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-4 text-center">
              <Image
                src="/panel/empty-remind.png"
                alt=""
                width={160}
                height={120}
                priority
                className="object-contain"
                style={{ height: 88, width: 120 }}
              />
              <p className="mt-2 text-[13px] text-[var(--panel-text-muted)]">
                {t("home.remindEmpty")}
              </p>
            </div>
          ) : (
            <ul className="mt-3 flex flex-1 flex-col divide-y divide-[var(--panel-border)]">
              {reminders.map((item) => {
                const name = item.clientName || item.label;
                const late = item.daysLate != null && item.daysLate > 0 && item.amount != null;
                const sentence = late
                  ? t("home.remindLate", {
                      name,
                      amount: money(item.amount || 0),
                      days: item.daysLate || 0,
                    })
                  : item.amount != null
                    ? t("home.remindFollow", {
                        name,
                        amount: money(item.amount),
                      })
                    : item.impact || item.detail || item.label;
                const href = item.primaryCta?.href || item.href || "/dashboard/invoices";
                const reminderInvoiceId = late ? invoiceIdForItem(item) : undefined;
                const canMail =
                  Boolean(reminderInvoiceId) &&
                  invoices.some((i) => i.id === reminderInvoiceId);
                return (
                  <li key={item.id} className="flex items-center gap-3 py-2.5">
                    <p className="min-w-0 flex-1 text-[13.5px] leading-5">{sentence}</p>
                    {canMail ? (
                      <KivoButton
                        type="button"
                        compact
                        className="shrink-0"
                        onClick={() => sendReminder(item)}
                      >
                        {t("home.remindSend")}
                      </KivoButton>
                    ) : (
                      <Link href={href} className="shrink-0">
                        <KivoButton compact>
                          {late ? t("home.remindSend") : t("home.remindFollowCta")}
                        </KivoButton>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <div
        className={cn(
          "mt-3 grid gap-3",
          focusWork.length > 0 && "lg:grid-cols-[1.15fr_0.85fr]"
        )}
      >
        <section className="panel-lip rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-5 py-4">
          {periodAmount === 0 ? (
            <Image
              src="/panel/empty-zero.png"
              alt=""
              width={140}
              height={100}
              className="mb-2 object-contain"
              style={{ height: 72, width: 96 }}
            />
          ) : null}
          <p className="text-[14.5px] leading-6">
            {t("home.pulseCollected", {
              amount: money(periodAmount),
              period: periodName,
            })}{" "}
            {snap.cockpit.overdueAmount > 0 &&
            snap.cockpit.overdueAmount === snap.outstanding
              ? t("home.pulseOverdueAll", { amount: money(snap.outstanding) })
              : snap.outstanding > 0
                ? t("home.pulseWaiting", { amount: money(snap.outstanding) })
                : t("home.pulseClear")}
            {snap.cockpit.overdueAmount > 0 &&
            snap.cockpit.overdueAmount < snap.outstanding
              ? ` ${t("home.pulseOverdue", { amount: money(snap.cockpit.overdueAmount) })}`
              : ""}
          </p>
        </section>

        {focusWork.length > 0 ? (
          <section className="panel-lip rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-kraftig text-[15px] tracking-[-0.02em]">
                {t("home.nowTitle")}
              </h2>
              <Link
                href="/dashboard/work"
                className="text-[12.5px] text-[var(--panel-text-muted)] hover:text-[var(--panel-text)]"
              >
                {t("home.seeWork")}
              </Link>
            </div>
            <ul className="mt-2 space-y-1.5">
              {focusWork.map((project) => {
                const due = formatDueDate(project.dueDate, lang);
                const late = due === t("common.overdue");
                return (
                  <li key={project.id} className="text-[13.5px] leading-5">
                    {late
                      ? t("home.workLate", {
                          client: project.clientName,
                          title: project.title,
                        })
                      : t("home.workDue", {
                          client: project.clientName,
                          title: project.title,
                          when: due.toLowerCase(),
                        })}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>
    </PanelShell>
  );
}
