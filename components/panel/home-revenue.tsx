"use client";

import { useId, useMemo, useState } from "react";

import { AnimatedMoney } from "@/components/panel/animated-number";
import { DeltaChange } from "@/components/panel/delta-change";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import {
  getRevenueForPeriod,
  REVENUE_PERIODS,
  type RevenuePeriod,
} from "@/lib/panel/demo";
import { computeChange } from "@/lib/panel/format";
import { buildLiveHomeSnapshot } from "@/lib/panel/live-map";
import { periodLabel, periodVsLabel } from "@/lib/panel/period-i18n";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";

const PERIOD_OPTIONS = REVENUE_PERIODS.map((id) => ({ id, label: id }));

function Sparkline({ values }: { values: number[] }) {
  const id = useId();
  const path = useMemo(() => {
    if (values.length < 2) return "";
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const w = 100;
    const h = 40;
    const step = w / (values.length - 1);
    return values
      .map((v, i) => {
        const x = i * step;
        const y = h - ((v - min) / range) * (h - 4) - 2;
        return `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");
  }, [values]);

  if (!path) {
    return <div className="h-10 w-full rounded-lg bg-[var(--panel-elevated)]" />;
  }

  return (
    <svg
      viewBox="0 0 100 40"
      className="h-10 w-full overflow-visible"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--panel-text)" stopOpacity="0.08" />
          <stop offset="100%" stopColor="var(--panel-text)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`${path} L 100 40 L 0 40 Z`}
        fill={`url(#${id})`}
        stroke="none"
      />
      <path
        d={path}
        fill="none"
        stroke="var(--panel-text)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function PanelRevenue() {
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { lang } = usePanelLocale();
  const [period, setPeriod] = useState<RevenuePeriod>("1M");
  const liveSnap =
    !demoEnabled && live.data ? buildLiveHomeSnapshot(live.data, period) : null;
  const demoRev = getRevenueForPeriod(demoEnabled, period);
  const amount = liveSnap ? liveSnap.monthRevenue : demoRev.amount;
  const previousAmount = liveSnap
    ? liveSnap.monthPrevious
    : demoRev.previousAmount;
  const series = liveSnap ? liveSnap.series : demoRev.series;
  const change = computeChange(amount, previousAmount);
  const chartValues =
    series.length >= 2 ? series : Array.from({ length: 8 }, () => amount || 0);

  return (
    <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-kraftig text-[28px] tracking-[-0.04em] tabular-nums">
            <AnimatedMoney value={amount} />
          </p>
          <p className="mt-1 text-[13px] text-[var(--panel-text-muted)]">
            {periodLabel(lang, period)}
          </p>
        </div>
        <SegmentedControl
          options={PERIOD_OPTIONS}
          value={period}
          onChange={setPeriod}
          layoutId="home-revenue-period"
          size="sm"
          tone="dark"
        />
      </div>

      <div className="mt-5">
        <Sparkline key={period} values={chartValues} />
      </div>

      <div className="mt-4">
        <DeltaChange value={change} suffix={periodVsLabel(lang, period)} />
      </div>
    </section>
  );
}
