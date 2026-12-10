import type { RevenuePeriod } from "@/lib/panel/demo";
import type { PanelLang } from "@/lib/panel/i18n";

function localeOf(lang: PanelLang) {
  return lang === "fr" ? "fr-CA" : "en-CA";
}

function startOfWeek(d: Date) {
  const x = new Date(d);
  const day = x.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  x.setDate(x.getDate() + diff);
  x.setHours(0, 0, 0, 0);
  return x;
}

function daysInMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

function dayStamp(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** How many points the chart draws for this period. */
export function periodBucketCount(period: RevenuePeriod, now = new Date()) {
  if (period === "1D") return 24;
  if (period === "1W") return 7;
  if (period === "1M") return daysInMonth(now);
  return 12;
}

/**
 * Turn a cumulative series into one amount per bucket.
 * A day with no new money stays at 0, so the line can peak and fall.
 */
export function expandSeries(series: number[], count: number) {
  const n = Math.max(2, count);
  const slots = Array.from({ length: n }, () => 0);
  if (series.length === 0) return slots;
  const deltas: number[] = [];
  let previous = 0;
  for (const value of series) {
    deltas.push(Math.max(0, Math.round(value - previous)));
    previous = value;
  }
  if (deltas.length === n) return deltas;
  deltas.forEach((amount, i) => {
    const index =
      deltas.length === 1
        ? 0
        : Math.round((i / (deltas.length - 1)) * (n - 1));
    slots[index] = (slots[index] ?? 0) + amount;
  });
  return slots;
}

function formatDay(d: Date, lang: PanelLang) {
  return new Intl.DateTimeFormat(localeOf(lang), {
    day: "numeric",
    month: "short",
  }).format(d);
}

function formatMonth(d: Date, lang: PanelLang, withYear: boolean) {
  return new Intl.DateTimeFormat(localeOf(lang), {
    month: "short",
    year: withYear ? "numeric" : undefined,
  }).format(d);
}

/** Label shown while hovering a point. */
export function periodPointLabels(
  period: RevenuePeriod,
  count: number,
  lang: PanelLang,
  now = new Date()
) {
  if (period === "1D") {
    const day = formatDay(now, lang);
    return Array.from({ length: count }, (_, hour) => `${day} · ${hour} h`);
  }
  if (period === "1W") {
    const start = startOfWeek(now);
    return Array.from({ length: count }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return formatDay(d, lang);
    });
  }
  if (period === "1M") {
    return Array.from({ length: count }, (_, i) =>
      formatDay(new Date(now.getFullYear(), now.getMonth(), i + 1), lang)
    );
  }
  if (period === "1Y") {
    return Array.from({ length: count }, (_, i) =>
      formatMonth(new Date(now.getFullYear(), i, 1), lang, false)
    );
  }
  return Array.from({ length: count }, (_, i) =>
    formatMonth(
      new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1),
      lang,
      true
    )
  );
}

/** Sparse labels drawn under the line. */
export function periodAxisTicks(
  period: RevenuePeriod,
  count: number,
  lang: PanelLang,
  now = new Date()
) {
  const labels = periodPointLabels(period, count, lang, now);
  if (period === "1D") {
    return [0, 6, 12, 18, 23]
      .filter((hour) => hour < count)
      .map((hour) => ({ index: hour, label: `${hour} h` }));
  }
  if (period === "1M") {
    const last = Math.max(0, count - 1);
    const marks = [0, 7, 14, 21, last].filter(
      (index, i, all) => index < count && all.indexOf(index) === i
    );
    return marks.map((index) => ({ index, label: labels[index] ?? "" }));
  }
  return labels.map((label, index) => ({ index, label }));
}

/** Calendar slot for a payment, or null when it falls outside the chart. */
export function paymentBucketIndex(
  paidAt: Date,
  period: RevenuePeriod,
  now = new Date()
) {
  if (period === "1D") {
    if (dayStamp(paidAt) !== dayStamp(now)) return null;
    return paidAt.getHours();
  }
  if (period === "1W") {
    const start = startOfWeek(now);
    const index = Math.round((dayStamp(paidAt) - dayStamp(start)) / 86_400_000);
    return index >= 0 && index < 7 ? index : null;
  }
  if (period === "1M") {
    if (
      paidAt.getFullYear() !== now.getFullYear() ||
      paidAt.getMonth() !== now.getMonth()
    ) {
      return null;
    }
    return paidAt.getDate() - 1;
  }
  if (period === "1Y") {
    if (paidAt.getFullYear() !== now.getFullYear()) return null;
    return paidAt.getMonth();
  }
  const start = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  if (paidAt < start) return null;
  const months =
    (paidAt.getFullYear() - start.getFullYear()) * 12 +
    paidAt.getMonth() -
    start.getMonth();
  return months >= 0 && months < 12 ? months : null;
}
