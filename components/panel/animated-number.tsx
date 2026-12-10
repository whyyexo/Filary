"use client";

import NumberFlow, { useCanAnimate } from "@number-flow/react";

import { formatLocale } from "@/lib/panel/i18n";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

/** Digit roll timing — matches NumberFlow / Barvian demos (slider-06 style). */
const FLOW_TIMING = {
  transformTiming: {
    duration: 750,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  spinTiming: {
    duration: 750,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  opacityTiming: { duration: 350, easing: "ease-out" },
} as const;

function useFlowLocales(locales?: Intl.LocalesArgument) {
  const { lang } = usePanelLocale();
  return locales ?? formatLocale(lang);
}

/** Principal digit animation for panel KPIs (NumberFlow). */
export function AnimatedMoney({
  value,
  className,
  locales,
  currency = "CAD",
  maximumFractionDigits = 0,
  minimumFractionDigits,
  isolate = false,
}: {
  value: number;
  className?: string;
  locales?: Intl.LocalesArgument;
  currency?: string;
  maximumFractionDigits?: number;
  minimumFractionDigits?: number;
  /** Prefer true inside dense lists/tables. */
  isolate?: boolean;
}) {
  const loc = useFlowLocales(locales);
  const canAnimate = useCanAnimate();
  return (
    <NumberFlow
      value={value}
      locales={loc}
      format={{
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
        maximumFractionDigits,
        minimumFractionDigits:
          minimumFractionDigits ??
          (maximumFractionDigits > 0 ? Math.min(2, maximumFractionDigits) : 0),
      }}
      isolate={isolate}
      willChange
      animated={canAnimate}
      {...FLOW_TIMING}
      className={cn("tabular-nums", className)}
    />
  );
}

export function AnimatedCount({
  value,
  className,
  locales,
  suffix,
  prefix,
  maximumFractionDigits = 0,
  isolate = false,
}: {
  value: number;
  className?: string;
  locales?: Intl.LocalesArgument;
  suffix?: string;
  prefix?: string;
  maximumFractionDigits?: number;
  isolate?: boolean;
}) {
  const loc = useFlowLocales(locales);
  const canAnimate = useCanAnimate();
  return (
    <NumberFlow
      value={value}
      locales={loc}
      format={{ maximumFractionDigits }}
      prefix={prefix}
      suffix={suffix}
      isolate={isolate}
      willChange
      animated={canAnimate}
      {...FLOW_TIMING}
      className={cn("tabular-nums", className)}
    />
  );
}

export function AnimatedPercent({
  value,
  className,
  locales,
  isolate = false,
}: {
  value: number;
  className?: string;
  locales?: Intl.LocalesArgument;
  isolate?: boolean;
}) {
  const loc = useFlowLocales(locales);
  const canAnimate = useCanAnimate();
  const abs = Math.abs(value);
  const rounded = abs >= 10 ? Math.round(abs) : Math.round(abs * 10) / 10;
  return (
    <NumberFlow
      value={rounded}
      locales={loc}
      format={{
        maximumFractionDigits: rounded % 1 === 0 ? 0 : 1,
      }}
      suffix="%"
      isolate={isolate}
      willChange
      animated={canAnimate}
      {...FLOW_TIMING}
      className={cn("tabular-nums", className)}
    />
  );
}
