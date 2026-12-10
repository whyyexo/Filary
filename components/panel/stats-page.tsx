"use client";

import { Download, Info, PieChart, ChartArea } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  AnimatedCount,
  AnimatedMoney,
  AnimatedPercent,
} from "@/components/panel/animated-number";
import { DeltaChange } from "@/components/panel/delta-change";
import { PanelShell } from "@/components/panel/panel-shell";
import {
  DonutChart,
  RetentionHeatmap,
  StackedAreaChart,
} from "@/components/panel/stacked-area-chart";
import { AdaptiveSelect } from "@/components/ui/adaptive-select";
import { KivoButton } from "@/components/ui/kivo-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  buildAnalytics,
  exportCardCsv,
  filterStacks,
  formatAnalyticsMoney,
  type CompareKey,
  type DateRangeKey,
  type InsightLine,
  type IntervalKey,
  type Kpi,
  type MoneyMode,
  type RetentionBy,
  type ScopeKey,
  type SeriesCategory,
  type StatsTab,
} from "@/lib/panel/analytics";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { buildLiveAnalytics } from "@/lib/panel/live-analytics";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { formatMoney, formatPercent } from "@/lib/panel/format";
import { formatLocale } from "@/lib/panel/i18n";
import { cn } from "@/lib/utils";

function useMoney() {
  const { lang } = usePanelLocale();
  const locale = formatLocale(lang);
  return (n: number, currency = "CAD") => formatMoney(n, locale, currency);
}

function statsTabFromPath(pathname: string | null): StatsTab {
  const section = pathname?.split("/")[3];
  if (
    section === "revenue" ||
    section === "clients" ||
    section === "work" ||
    section === "advanced"
  ) {
    return section;
  }
  return "overview";
}

const RANGE_IDS: DateRangeKey[] = ["today", "7d", "30d", "90d", "ytd", "12m"];
const RANGE_KEYS: Record<DateRangeKey, string> = {
  today: "stats.rangeToday",
  "7d": "stats.range7d",
  "30d": "stats.range30d",
  "90d": "stats.range90d",
  ytd: "stats.rangeYtd",
  "12m": "stats.range12m",
};

const SCOPE_IDS: ScopeKey[] = ["all", "active", "leads", "storefront"];
const SCOPE_KEYS: Record<ScopeKey, string> = {
  all: "stats.scopeAll",
  active: "stats.scopeActive",
  leads: "stats.scopeLeads",
  storefront: "stats.scopeStorefront",
};

const INTERVAL_IDS: IntervalKey[] = ["day", "week", "month", "quarter", "year"];
const INTERVAL_KEYS: Record<IntervalKey, string> = {
  day: "stats.intervalDay",
  week: "stats.intervalWeek",
  month: "stats.intervalMonth",
  quarter: "stats.intervalQuarter",
  year: "stats.intervalYear",
};

const COMPARE_IDS: CompareKey[] = ["none", "previous", "year"];
const COMPARE_KEYS: Record<CompareKey, string> = {
  none: "stats.compareNone",
  previous: "stats.comparePrevious",
  year: "stats.compareYear",
};

const RETENTION_BY: { id: RetentionBy; label: string }[] = [
  { id: "clients", label: "Clients" },
  { id: "revenue", label: "Revenue" },
  { id: "users", label: "Users" },
  { id: "transactions", label: "Transactions" },
];

const MIX_CATEGORIES: { id: SeriesCategory; label: string }[] = [
  { id: "total", label: "Total" },
  { id: "invoices", label: "Invoices" },
  { id: "storefront", label: "Storefront" },
  { id: "projects", label: "Projects" },
  { id: "retainers", label: "Retainers" },
  { id: "products", label: "Products" },
  { id: "other", label: "Other" },
];

/** Au-delà, on bascule sur l’état vide + retry au lieu d’un spinner infini. */
const LIVE_LOADING_TIMEOUT_MS = 12_000;

function StatsEmptyState({
  title,
  hint,
  detail,
  retryLabel,
  onRetry,
}: {
  title: string;
  hint: string;
  detail?: string | null;
  retryLabel: string;
  onRetry: () => void;
}) {
  return (
    <div className="mt-8 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-6 py-10 text-center">
      <p className="font-kraftig text-[15px] text-[var(--panel-text)]">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-[13px] text-[var(--panel-text-muted)]">
        {hint}
      </p>
      {detail ? (
        <p className="mx-auto mt-2 max-w-sm text-[12px] text-[var(--panel-text-muted)]">
          {detail}
        </p>
      ) : null}
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 text-[13px] link-accent hover:underline"
      >
        {retryLabel}
      </button>
    </div>
  );
}

export default function PanelStatsPage() {
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { t } = usePanelLocale();
  const pathname = usePathname();
  const tab = statsTabFromPath(pathname);
  const [range, setRange] = useState<DateRangeKey>("30d");
  const [scope, setScope] = useState<ScopeKey>("all");
  const [interval, setInterval] = useState<IntervalKey>("day");
  const [compare, setCompare] = useState<CompareKey>("previous");
  const moneyMode: MoneyMode = "gross";
  const [retentionBy, setRetentionBy] = useState<RetentionBy>("clients");
  const [mixCategory, setMixCategory] = useState<SeriesCategory>("total");

  const filterOpts = {
    tab,
    range,
    interval,
    scope,
    compare,
    moneyMode,
    retentionBy,
  };

  const data = useMemo(() => {
    if (!demoEnabled && live.data) {
      return buildLiveAnalytics(live.data, filterOpts);
    }
    return buildAnalytics({ demoEnabled, ...filterOpts });
  }, [
    demoEnabled,
    live.data,
    tab,
    range,
    interval,
    scope,
    compare,
    moneyMode,
    retentionBy,
  ]);

  const liveWaiting =
    !demoEnabled && (live.status === "loading" || live.status === "idle");
  const [loadTimedOut, setLoadTimedOut] = useState(false);

  useEffect(() => {
    if (!liveWaiting) return;
    const timer = window.setTimeout(
      () => setLoadTimedOut(true),
      LIVE_LOADING_TIMEOUT_MS
    );
    return () => {
      window.clearTimeout(timer);
      setLoadTimedOut(false);
    };
  }, [liveWaiting]);

  const liveEmpty =
    !demoEnabled &&
    live.status === "ready" &&
    (!live.data ||
      (live.data.invoices.length === 0 &&
        live.data.payments.length === 0 &&
        live.data.clients.length === 0 &&
        live.data.projects.length === 0 &&
        live.data.quotes.length === 0));
  const showSpinner = liveWaiting && !loadTimedOut;
  const showEmpty =
    !demoEnabled && (live.status === "error" || liveEmpty || (liveWaiting && loadTimedOut));
  const showBody = demoEnabled || (live.status === "ready" && !liveEmpty);
  const retryLive = () => {
    setLoadTimedOut(false);
    live.refresh();
  };
  const ranges = RANGE_IDS.map((id) => ({ id, label: t(RANGE_KEYS[id]) }));
  const scopes = SCOPE_IDS.map((id) => ({ id, label: t(SCOPE_KEYS[id]) }));
  const intervals = INTERVAL_IDS.map((id) => ({
    id,
    label: t(INTERVAL_KEYS[id]),
  }));
  const compares = COMPARE_IDS.map((id) => ({
    id,
    label: t(COMPARE_KEYS[id]),
  }));

  return (
    <PanelShell
      title={t(
        tab === "overview"
          ? "stats.tabOverview"
          : tab === "revenue"
            ? "stats.tabRevenue"
            : tab === "clients"
              ? "stats.tabClients"
              : tab === "work"
                ? "stats.tabWork"
                : "stats.tabAdvanced"
      )}
      wide
    >

      <div className="mt-5 flex flex-wrap gap-3">
        <AdaptiveSelect
          label={t("stats.filterDate")}
          value={range}
          options={ranges}
          onChange={setRange}
        />
        <AdaptiveSelect
          label={t("stats.filterScope")}
          value={scope}
          options={scopes}
          onChange={setScope}
        />
        <AdaptiveSelect
          label={t("stats.filterInterval")}
          value={interval}
          options={intervals}
          onChange={setInterval}
        />
        <AdaptiveSelect
          label={t("stats.filterCompare")}
          value={compare}
          options={compares}
          onChange={setCompare}
        />
      </div>

      {showSpinner ? (
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-[var(--panel-radius-card)] bg-[var(--panel-card)]"
            />
          ))}
          <span className="sr-only">{t("stats.loadingLive")}</span>
        </div>
      ) : null}

      {showEmpty ? (
        <StatsEmptyState
          title={t("stats.emptyTitle")}
          hint={t("stats.emptyHint")}
          detail={live.status === "error" ? live.error : null}
          retryLabel={t("common.retry")}
          onRetry={retryLive}
        />
      ) : null}

      {showBody ? (
        <>
          {tab === "overview" ? (
            <OverviewTab
              data={data}
              mixCategory={mixCategory}
              onMixCategory={setMixCategory}
            />
          ) : null}
          {tab === "revenue" ? <RevenueTab data={data} /> : null}
          {tab === "clients" ? <ClientsTab data={data} /> : null}
          {tab === "work" ? <WorkTab data={data} /> : null}
          {tab === "advanced" ? (
            <AdvancedTab
              data={data}
              retentionBy={retentionBy}
              onRetentionBy={setRetentionBy}
            />
          ) : null}
        </>
      ) : null}
    </PanelShell>
  );
}

function OverviewTab({
  data,
  mixCategory,
  onMixCategory,
}: {
  data: ReturnType<typeof buildAnalytics>;
  mixCategory: SeriesCategory;
  onMixCategory: (v: SeriesCategory) => void;
}) {
  const money = useMoney();
  const mixStacks = filterStacks(data.revenueMix.stacks, mixCategory);

  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(data.execKpis.length ? data.execKpis : data.overviewKpis.slice(0, 4)).map(
          (k) => (
            <KpiCard key={k.id} kpi={k} />
          )
        )}
      </div>

      <WhatChanged lines={data.whatChanged} />

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <ChartCard
          title="Revenue over time"
          tip="Business revenue generated in the selected window."
          value={data.revenueTrend.headlineAmount}
          delta={data.revenueTrend.deltaPct}
          deltaSuffix={data.revenueTrend.subtitle}
          category={mixCategory}
          categories={MIX_CATEGORIES}
          onCategory={onMixCategory}
          points={data.revenueTrend.points}
          stacks={mixStacks}
          csvId="revenue-trend"
        />
        <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <div className="flex items-center gap-1.5">
            <h3 className="font-kraftig text-[15px]">Cash to collect</h3>
            <Tip text="Aging of unpaid invoices by urgency." />
          </div>
          <ul className="mt-4 space-y-2">
            {data.payments.aging.map((row) => (
              <li
                key={row.bucket}
                className="flex items-center justify-between rounded-xl bg-[var(--panel-elevated)] px-3.5 py-2.5 text-[13px]"
              >
                <span>
                  <span className="font-kraftig">{row.bucket}</span>
                  <span className="ml-2 text-[var(--panel-text-muted)]">{row.count}</span>
                </span>
                <span className="tabular-nums font-kraftig">
                  {money(row.amount)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <Link href="/dashboard/invoices">
              <KivoButton compact>Send reminders</KivoButton>
            </Link>
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <h3 className="font-kraftig text-[15px]">Forecast next 30 days</h3>
          <p className="mt-3 font-kraftig text-[28px] tracking-[-0.04em] tabular-nums">
            <AnimatedMoney value={data.revenueDeep.forecast.next30} />
          </p>
          <ul className="mt-4 space-y-2 text-[13px]">
            <li className="flex justify-between">
              <span className="text-[var(--panel-text-muted)]">Confirmed</span>
              <span className="font-kraftig tabular-nums">
                <AnimatedMoney value={data.revenueDeep.forecast.confirmed} />
              </span>
            </li>
            <li className="flex justify-between">
              <span className="text-[var(--panel-text-muted)]">Likely</span>
              <span className="font-kraftig tabular-nums">
                <AnimatedMoney value={data.revenueDeep.forecast.likely} />
              </span>
            </li>
            <li className="flex justify-between">
              <span className="text-[var(--panel-text-muted)]">Potential</span>
              <span className="font-kraftig tabular-nums">
                <AnimatedMoney value={data.revenueDeep.forecast.potential} />
              </span>
            </li>
          </ul>
        </section>
        <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <h3 className="font-kraftig text-[15px]">Concentration risk</h3>
          <ul className="mt-4 space-y-3">
            {data.revenueDeep.concentration.slice(0, 3).map((row) => (
              <li key={row.name}>
                <div className="flex justify-between text-[13px]">
                  <span className="font-kraftig">{row.name}</span>
                  <span className="tabular-nums text-[var(--panel-text-muted)]">
                    {formatPercent(row.share * 100)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--panel-elevated)]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(4, row.share * 100)}%`,
                      background: "linear-gradient(90deg, #F5DC8C, #C6A03A)",
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function RevenueTab({ data }: { data: ReturnType<typeof buildAnalytics> }) {
  const focusIds = new Set(["collected", "out", "rev", "payments", "aov"]);
  const skipIds = new Set(["gross", "net"]);
  const focusKpis = data.revenueDeep.kpis
    .filter((k) => focusIds.has(k.id) && !skipIds.has(k.id))
    .slice(0, 4);
  const detailKpis = data.revenueDeep.kpis.filter(
    (k) => !focusIds.has(k.id) && !skipIds.has(k.id)
  );

  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {focusKpis.map((k) => (
          <KpiCard key={k.id} kpi={k} />
        ))}
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <h3 className="font-kraftig text-[15px]">Forecast next 30 days</h3>
          <p className="mt-3 font-kraftig text-[28px] tracking-[-0.04em] tabular-nums">
            <AnimatedMoney value={data.revenueDeep.forecast.next30} />
          </p>
          <ul className="mt-4 space-y-2 text-[13px]">
            <li className="flex justify-between">
              <span className="text-[var(--panel-text-muted)]">Confirmed</span>
              <span className="font-kraftig tabular-nums">
                <AnimatedMoney value={data.revenueDeep.forecast.confirmed} />
              </span>
            </li>
            <li className="flex justify-between">
              <span className="text-[var(--panel-text-muted)]">Likely</span>
              <span className="font-kraftig tabular-nums">
                <AnimatedMoney value={data.revenueDeep.forecast.likely} />
              </span>
            </li>
            <li className="flex justify-between">
              <span className="text-[var(--panel-text-muted)]">Potential</span>
              <span className="font-kraftig tabular-nums">
                <AnimatedMoney value={data.revenueDeep.forecast.potential} />
              </span>
            </li>
          </ul>
        </section>
        <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <h3 className="font-kraftig text-[15px]">Revenue concentration</h3>
          <ul className="mt-4 space-y-3">
            {data.revenueDeep.concentration.map((row) => (
              <li key={row.name}>
                <div className="flex justify-between text-[13px]">
                  <span className="font-kraftig">{row.name}</span>
                  <span className="tabular-nums text-[var(--panel-text-muted)]">
                    {formatPercent(row.share * 100)} {formatMoney(row.amount)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--panel-elevated)]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(4, row.share * 100)}%`,
                      background: "linear-gradient(90deg, #F5DC8C, #C6A03A)",
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6 overflow-x-auto rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
        <h3 className="font-kraftig text-[15px]">Profitable services</h3>
        <table className="mt-4 w-full min-w-[640px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--panel-border)] text-[var(--panel-text-muted)]">
              <th className="pb-2 font-normal">Service</th>
              <th className="pb-2 font-normal">Sales</th>
              <th className="pb-2 font-normal">Revenue</th>
              <th className="pb-2 font-normal">AOV</th>
              <th className="pb-2 font-normal">Conversion</th>
            </tr>
          </thead>
          <tbody>
            {data.revenueDeep.services.map((row) => (
              <tr key={row.service} className="border-b border-[var(--panel-border)] last:border-0">
                <td className="py-3 font-kraftig">{row.service}</td>
                <td className="py-3 tabular-nums">{row.sales}</td>
                <td className="py-3 tabular-nums">{formatMoney(row.revenue)}</td>
                <td className="py-3 tabular-nums">{formatMoney(row.aov)}</td>
                <td className="py-3 tabular-nums">{formatPercent(row.conversion)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {detailKpis.length ? (
        <details className="mt-6 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <summary className="cursor-pointer font-kraftig text-[15px]">
            Fee and tax detail
          </summary>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {detailKpis.map((k) => (
              <KpiCard key={k.id} kpi={k} compact />
            ))}
          </div>
        </details>
      ) : null}
    </>
  );
}

function ClientsTab({ data }: { data: ReturnType<typeof buildAnalytics> }) {
  const focus = data.clientsDeep.kpis.slice(0, 4);
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {focus.map((k) => (
          <KpiCard key={k.id} kpi={k} />
        ))}
      </div>

      <WhatChanged lines={data.clientsDeep.segments} />

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <h3 className="font-kraftig text-[15px]">Clients to reactivate</h3>
          {data.retentionDeep.winback.length === 0 ? (
            <p className="mt-4 text-[13px] text-[var(--panel-text-muted)]">
              No quiet clients right now.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--panel-border)]">
              {data.retentionDeep.winback.map((c) => (
                <li key={c.name} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-kraftig text-[14px]">{c.name}</p>
                    <p className="mt-0.5 text-[12px] text-[var(--panel-text-muted)]">
                      Silent {c.daysSilent}d · LTV {formatMoney(c.ltv)} · at risk{" "}
                      {formatMoney(c.atRiskRevenue)}
                    </p>
                  </div>
                  <Link href="/dashboard/clients">
                    <KivoButton compact>Win back</KivoButton>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="overflow-x-auto rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <h3 className="font-kraftig text-[15px]">Client value (LTV)</h3>
          <table className="mt-4 w-full min-w-[480px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--panel-border)] text-[var(--panel-text-muted)]">
                <th className="pb-2 font-normal">Client</th>
                <th className="pb-2 font-normal">LTV</th>
                <th className="pb-2 font-normal">Outstanding</th>
              </tr>
            </thead>
            <tbody>
              {data.clientsDeep.topLtv.map((row) => (
                <tr key={row.name} className="border-b border-[var(--panel-border)] last:border-0">
                  <td className="py-3 font-kraftig">{row.name}</td>
                  <td className="py-3 tabular-nums">{formatMoney(row.ltv)}</td>
                  <td className="py-3 tabular-nums">{formatMoney(row.outstanding)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}

function WorkTab({ data }: { data: ReturnType<typeof buildAnalytics> }) {
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {data.workDeep.kpis.slice(0, 4).map((k) => (
          <KpiCard key={k.id} kpi={k} />
        ))}
      </div>

      <section className="mt-6 overflow-x-auto rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
        <h3 className="font-kraftig text-[15px]">Projects at risk</h3>
        <table className="mt-4 w-full min-w-[760px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--panel-border)] text-[var(--panel-text-muted)]">
              <th className="pb-2 font-normal">Project</th>
              <th className="pb-2 font-normal">Client</th>
              <th className="pb-2 font-normal">Revenue</th>
              <th className="pb-2 font-normal">Progress</th>
              <th className="pb-2 font-normal">Risk</th>
              <th className="pb-2 font-normal">Action</th>
            </tr>
          </thead>
          <tbody>
            {data.workDeep.projects.map((row) => (
              <tr
                key={row.id}
                className={cn(
                  "border-b border-[var(--panel-border)] last:border-0",
                  row.atRisk && "bg-[var(--panel-danger)]/5"
                )}
              >
                <td className="py-3 font-kraftig">{row.title}</td>
                <td className="py-3 text-[var(--panel-text-muted)]">{row.client}</td>
                <td className="py-3 tabular-nums">{formatMoney(row.revenue)}</td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-16 overflow-hidden rounded-full bg-[var(--panel-elevated)]">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          row.atRisk ? "bg-[var(--panel-danger)]" : "bg-[var(--panel-inverse)]"
                        )}
                        style={{ width: `${row.progress}%` }}
                      />
                    </div>
                    <span className="tabular-nums text-[var(--panel-text-muted)]">
                      {row.progress}%
                    </span>
                  </div>
                </td>
                <td className="py-3">
                  {row.atRisk ? (
                    <span className="text-[var(--panel-danger)]">
                      {row.riskReason || "At risk"}
                    </span>
                  ) : (
                    <span className="text-[var(--panel-text-muted)]">{row.status}</span>
                  )}
                </td>
                <td className="py-3">
                  {row.atRisk ? (
                    <div className="flex flex-wrap gap-2">
                      <Link href="/dashboard/work">
                        <KivoButton compact>Update timeline</KivoButton>
                      </Link>
                      <Link href="/dashboard/clients">
                        <KivoButton variant="secondary" compact>
                          Message client
                        </KivoButton>
                      </Link>
                    </div>
                  ) : (
                    <Link
                      href="/dashboard/work"
                      className="text-[12px] text-[var(--panel-text-muted)] hover:text-[var(--panel-text)]"
                    >
                      Open
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function AdvancedTab({
  data,
  retentionBy,
  onRetentionBy,
}: {
  data: ReturnType<typeof buildAnalytics>;
  retentionBy: RetentionBy;
  onRetentionBy: (v: RetentionBy) => void;
}) {
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {data.retentionDeep.kpis.map((k) => (
          <KpiCard key={k.id} kpi={k} />
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[var(--panel-text-muted)]">
          Best returning segment:{" "}
          <span className="font-kraftig text-[var(--panel-text)]">
            {data.retentionDeep.bestSegment || "—"}
          </span>
        </p>
        <SegmentedControl
          options={RETENTION_BY}
          value={retentionBy}
          onChange={onRetentionBy}
          layoutId="retention-by-pill"
          size="sm"
        />
      </div>

      <section className="mt-6 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
        <h3 className="font-kraftig text-[15px]">Retention cohorts</h3>
        <p className="mt-1 text-[13px] text-[var(--panel-text-muted)]">
          Advanced view for deeper analysis.
        </p>
        <div className="mt-4">
          <RetentionHeatmap
            cohorts={data.retentionDeep.cohorts}
            labels={data.retentionDeep.labels}
          />
        </div>
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <FunnelCard title="Business funnel" steps={data.businessFunnel} />
        <FunnelCard title="Storefront funnel" steps={data.storefrontFunnel} />
      </div>

      <section className="mt-6 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
        <h3 className="font-kraftig text-[15px]">Client sources</h3>
        <ul className="mt-4 space-y-3">
          {data.clientsDeep.sources.map((s) => (
            <li key={s.label}>
              <div className="flex justify-between text-[13px]">
                <span className="font-kraftig">{s.label}</span>
                <span className="text-[var(--panel-text-muted)]">
                  {s.value}
                  <span className="ml-2">{formatPercent(s.share * 100)}</span>
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--panel-elevated)]">
                <div
                  className="h-full rounded-full bg-[#60A5FA]/80"
                  style={{ width: `${s.share * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function ChartCard({
  title,
  tip,
  value,
  delta,
  deltaSuffix,
  category,
  categories,
  onCategory,
  points,
  stacks,
  csvId,
  hideCategory,
}: {
  title: string;
  tip: string;
  value: number;
  delta: number;
  deltaSuffix?: string;
  category: SeriesCategory;
  categories: { id: SeriesCategory; label: string }[];
  onCategory: (v: SeriesCategory) => void;
  points: { label: string; ts: number }[];
  stacks: { key: string; label: string; color: string; values: number[] }[];
  csvId: string;
  hideCategory?: boolean;
}) {
  const [shape, setShape] = useState<"area" | "pie">("area");

  function download() {
    const csv = exportCardCsv({ points, stacks, id: csvId });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${csvId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="font-kraftig text-[15px]">{title}</h3>
            <Tip text={tip} />
          </div>
          {!hideCategory ? (
            <div className="mt-3">
              <AdaptiveSelect
                label="Category"
                value={category}
                options={categories}
                onChange={onCategory}
                size="sm"
              />
            </div>
          ) : null}
        </div>
        <div className="inline-flex items-center gap-1 rounded-full bg-[var(--panel-elevated)] p-0.5">
          <button
            type="button"
            onClick={() => setShape(shape === "area" ? "pie" : "area")}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--panel-text-muted)] transition-colors hover:bg-[var(--panel-card)] hover:text-[var(--panel-text)]"
            aria-label={shape === "area" ? "Show pie chart" : "Show area chart"}
          >
            {shape === "area" ? (
              <PieChart className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <ChartArea className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
          <button
            type="button"
            onClick={download}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--panel-text-muted)] transition-colors hover:bg-[var(--panel-card)] hover:text-[var(--panel-text)]"
            aria-label="Download CSV"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <p className="font-kraftig text-[28px] tracking-[-0.04em] tabular-nums">
          <AnimatedMoney value={value} />
        </p>
        <DeltaChange value={delta} size="sm" suffix={deltaSuffix} />
      </div>
      <div className="mt-4">
        {shape === "area" ? (
          <StackedAreaChart
            points={points}
            stacks={stacks}
            valueFormatter={(n) => formatAnalyticsMoney(n)}
          />
        ) : (
          <DonutChart
            stacks={stacks}
            valueFormatter={(n) => formatAnalyticsMoney(n)}
          />
        )}
      </div>
    </section>
  );
}

function WhatChanged({ lines }: { lines: InsightLine[] }) {
  if (!lines.length) return null;
  return (
    <section className="mt-6 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
      <h3 className="font-kraftig text-[15px]">What changed?</h3>
      <ul className="mt-3 space-y-4">
        {lines.map((line) => (
          <li key={line.id} className="flex gap-3">
            <span
              className={cn(
                "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                line.tone === "up" && "bg-[var(--panel-growth)]",
                line.tone === "down" && "bg-[var(--panel-danger)]",
                line.tone === "warn" && "bg-[#EAB308]",
                line.tone === "neutral" && "bg-[#A3A3A3]"
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-5 text-[var(--panel-text)]">{line.text}</p>
              {line.impact ? (
                <p className="mt-0.5 text-[12px] text-[var(--panel-text-muted)]">{line.impact}</p>
              ) : null}
              {(line.primaryCta || line.secondaryCta) ? (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {line.primaryCta ? (
                    <Link href={line.primaryCta.href}>
                      <KivoButton compact>{line.primaryCta.label}</KivoButton>
                    </Link>
                  ) : null}
                  {line.secondaryCta ? (
                    <Link href={line.secondaryCta.href}>
                      <KivoButton variant="secondary" compact>
                        {line.secondaryCta.label}
                      </KivoButton>
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FunnelCard({
  title,
  steps,
  footer,
  className,
}: {
  title: string;
  steps: { step: string; value: number; rate: number }[];
  footer?: string;
  className?: string;
}) {
  const max = steps[0]?.value || 1;
  return (
    <section className={cn("rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5", className)}>
      <h3 className="font-kraftig text-[15px]">{title}</h3>
      <ul className="mt-4 space-y-3">
        {steps.map((step, i) => {
          const ratePct = step.rate <= 1 ? step.rate * 100 : step.rate;
          return (
            <li key={step.step}>
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <span className="font-kraftig">{step.step}</span>
                <span className="inline-flex items-center gap-2 tabular-nums text-[var(--panel-text-muted)]">
                  <span>{step.value.toLocaleString()}</span>
                  {i > 0 ? (
                    <span className="rounded-full bg-[var(--panel-elevated)] px-2 py-0.5 text-[11px] text-[var(--panel-accent)]">
                      {formatPercent(ratePct)}
                    </span>
                  ) : null}
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--panel-elevated)]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(6, (step.value / max) * 100)}%`,
                    background: "linear-gradient(90deg, #F5DC8C 0%, #C6A03A 100%)",
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      {footer ? (
        <p className="mt-4 text-[13px] font-kraftig text-[var(--panel-text)]">{footer}</p>
      ) : null}
    </section>
  );
}

function KpiAnimatedValue({ kpi }: { kpi: Kpi }) {
  if (kpi.format === "money") return <AnimatedMoney value={kpi.raw} />;
  if (kpi.format === "pct") return <AnimatedPercent value={kpi.raw} />;
  if (kpi.format === "days") {
    return (
      <AnimatedCount
        value={Number(kpi.raw.toFixed(1))}
        suffix="d"
        maximumFractionDigits={1}
      />
    );
  }
  return <AnimatedCount value={Math.round(kpi.raw)} />;
}

function KpiCard({ kpi, compact }: { kpi: Kpi; compact?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-[var(--panel-radius-card)] bg-[var(--panel-card)]",
        compact ? "p-3" : "p-3.5"
      )}
    >
      <p className="text-[11px] text-[var(--panel-text-muted)]">{kpi.label}</p>
      <p
        className={cn(
          "mt-1.5 font-kraftig tracking-[-0.03em] tabular-nums",
          compact ? "text-[18px]" : "text-[20px]"
        )}
      >
        <KpiAnimatedValue kpi={kpi} />
      </p>
      <div className="mt-1">
        <DeltaChange
          value={kpi.deltaPct}
          size="sm"
          suffix={kpi.hint}
          invert={kpi.lowerIsBetter}
        />
      </div>
    </div>
  );
}

function Tip({ text }: { text: string }) {
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[#A3A3A3] hover:bg-[var(--panel-elevated)] hover:text-[var(--panel-text)]"
        aria-label={text}
      >
        <Info className="h-3.5 w-3.5" strokeWidth={1.75} />
      </button>
      <span className="pointer-events-none absolute top-full left-1/2 z-20 mt-2 w-56 -translate-x-1/2 rounded-xl border border-[var(--panel-border)] bg-[var(--panel-card)] px-3 py-2 text-[12px] leading-4 text-[var(--panel-text-muted)] opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
        {text}
      </span>
    </span>
  );
}
