import { getClients, getWorkProjects } from "@/lib/panel/demo";
import { DEMO_PAYMENTS } from "@/lib/panel/metrics";
import { computeChange } from "@/lib/panel/format";
import type { StatsDepth } from "@/lib/panel/stats-events";

export type StatsTab = "overview" | "revenue" | "clients" | "work" | "advanced";
export type DateRangeKey = "today" | "7d" | "30d" | "90d" | "ytd" | "12m";
export type IntervalKey = "day" | "week" | "month" | "quarter" | "year";
export type ScopeKey = "all" | "active" | "leads" | "storefront";
export type CompareKey = "none" | "previous" | "year";
export type MoneyMode = "gross" | "net";
export type RetentionBy = "users" | "clients" | "revenue" | "transactions";
export type SeriesCategory =
  | "total"
  | "invoices"
  | "storefront"
  | "projects"
  | "retainers"
  | "products"
  | "other";

export const CHART_COLORS = {
  blue: "#60A5FA",
  green: "#4ADE80",
  purple: "#C084FC",
  yellow: "#FACC15",
  cyan: "#22D3EE",
  rose: "#FB7185",
  orange: "#FB923C",
  apple: "#E8C56A",
} as const;

export type ChartPoint = { label: string; ts: number };
export type StackSeries = {
  key: string;
  label: string;
  color: string;
  values: number[];
};

export type KpiFormat = "money" | "number" | "pct" | "days";

export type Kpi = {
  id: string;
  label: string;
  value: string;
  raw: number;
  format: KpiFormat;
  deltaPct: number;
  hint?: string;
  /** When true, a decrease is good for the business (fees, refunds, outstanding…). */
  lowerIsBetter?: boolean;
};

export type InsightLine = {
  id: string;
  text: string;
  tone: "up" | "down" | "warn" | "neutral";
  impact?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
};

export type ServiceRow = {
  service: string;
  sales: number;
  revenue: number;
  aov: number;
  conversion: number;
};

export type ProjectRow = {
  id: string;
  title: string;
  client: string;
  revenue: number;
  progress: number;
  durationDays: number;
  status: string;
  atRisk?: boolean;
  riskReason?: string;
};

export type RetentionCohort = {
  cohort: string;
  size: number;
  rates: number[];
};

export type FunnelStep = { step: string; value: number; rate: number };

export type AnalyticsBundle = {
  tab: StatsTab;
  range: DateRangeKey;
  interval: IntervalKey;
  scope: ScopeKey;
  compare: CompareKey;
  moneyMode: MoneyMode;
  retentionBy: RetentionBy;
  depth: StatsDepth;
  generatedAt: string;
  whatChanged: InsightLine[];
  /** Top 4 executive KPIs for Overview */
  execKpis: Kpi[];
  overviewKpis: Kpi[];
  revenueTrend: {
    points: ChartPoint[];
    stacks: StackSeries[];
    headline: string;
    headlineAmount: number;
    deltaPct: number;
    subtitle: string;
  };
  revenueMix: {
    points: ChartPoint[];
    stacks: StackSeries[];
    headline: string;
    headlineAmount: number;
    deltaPct: number;
    subtitle: string;
  };
  cashComposition: {
    points: ChartPoint[];
    stacks: StackSeries[];
    headline: string;
    headlineAmount: number;
    deltaPct: number;
    subtitle: string;
  };
  businessHealth: {
    items: Kpi[];
    summary: string;
  };
  revenueDeep: {
    kpis: Kpi[];
    bySource: StackSeries[];
    points: ChartPoint[];
    services: ServiceRow[];
    concentration: { name: string; amount: number; share: number }[];
    concentrationNote: string;
    forecast: {
      next30: number;
      confirmed: number;
      likely: number;
      potential: number;
    };
  };
  clientsDeep: {
    kpis: Kpi[];
    newOverTime: { label: string; value: number }[];
    sources: { label: string; value: number; share: number }[];
    funnel: FunnelStep[];
    segments: InsightLine[];
    topLtv: { name: string; ltv: number; projects: number; outstanding: number }[];
  };
  retentionDeep: {
    kpis: Kpi[];
    labels: string[];
    cohorts: RetentionCohort[];
    note: string;
    winback: {
      name: string;
      daysSilent: number;
      ltv: number;
      atRiskRevenue: number;
    }[];
    bestSegment: string;
  };
  workDeep: {
    kpis: Kpi[];
    projects: ProjectRow[];
    efficiencyNote: string;
  };
  payments: {
    avgDaysToPayment: number;
    daysDelta: number;
    aging: { bucket: string; amount: number; count: number }[];
  };
  storefrontFunnel: FunnelStep[];
  businessFunnel: FunnelStep[];
  businessFunnelRevenue: number;
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function money(n: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: n % 1 === 0 ? 0 : 2,
  }).format(n);
}

function pct(n: number) {
  const abs = Math.abs(n);
  const r = abs >= 10 ? Math.round(abs) : Math.round(abs * 10) / 10;
  return `${r}%`;
}

function scopeFactor(scope: ScopeKey) {
  if (scope === "active") return 0.86;
  if (scope === "leads") return 0.28;
  if (scope === "storefront") return 0.41;
  return 1;
}

function rangeFactor(range: DateRangeKey) {
  switch (range) {
    case "today":
      return 0.06;
    case "7d":
      return 0.28;
    case "30d":
      return 1;
    case "90d":
      return 2.6;
    case "ytd":
      return 7.2;
    case "12m":
      return 9.5;
  }
}

function bucketCount(interval: IntervalKey, range: DateRangeKey): number {
  if (interval === "day") return range === "7d" ? 7 : range === "30d" ? 30 : 24;
  if (interval === "week") return range === "90d" ? 12 : 8;
  if (interval === "month") return range === "12m" || range === "ytd" ? 12 : 6;
  if (interval === "quarter") return 4;
  return 5;
}

function buildSeries(
  seed: string,
  count: number,
  base: number,
  volatility: number,
  rnd: () => number
): number[] {
  const out: number[] = [];
  let v = base;
  for (let i = 0; i < count; i++) {
    const wave = Math.sin(i / 3.1 + hashSeed(seed) / 1e9) * volatility * 0.3;
    v = Math.max(0, v + wave + (rnd() - 0.45) * volatility);
    out.push(Number(v.toFixed(2)));
  }
  return out;
}

function makePoints(count: number, interval: IntervalKey): ChartPoint[] {
  const now = Date.now();
  const step =
    interval === "day"
      ? 86_400_000
      : interval === "week"
        ? 7 * 86_400_000
        : interval === "month"
          ? 30 * 86_400_000
          : interval === "quarter"
            ? 90 * 86_400_000
            : 365 * 86_400_000;
  return Array.from({ length: count }, (_, i) => {
    const ts = now - (count - 1 - i) * step;
    const d = new Date(ts);
    const label =
      interval === "day"
        ? d.toLocaleDateString("en-CA", { month: "short", day: "numeric" })
        : interval === "week"
          ? `W${Math.ceil(d.getDate() / 7)} ${d.toLocaleDateString("en-CA", { month: "short" })}`
          : d.toLocaleDateString("en-CA", { month: "short", year: "2-digit" });
    return { label, ts };
  });
}

function kpi(
  id: string,
  label: string,
  raw: number,
  deltaPct: number,
  format: KpiFormat = "money",
  hint?: string,
  lowerIsBetter?: boolean
): Kpi {
  const value =
    format === "money"
      ? money(raw)
      : format === "pct"
        ? pct(raw)
        : format === "days"
          ? `${raw.toFixed(1)}d`
          : String(Math.round(raw));
  return { id, label, value, raw, format, deltaPct, hint, lowerIsBetter };
}

/** Short compare label from filters, used inside per-KPI hints. */
export function vsLabel(compare: CompareKey, range: DateRangeKey): string | undefined {
  if (compare === "none") return undefined;
  if (compare === "year") return "vs prior year";
  switch (range) {
    case "today":
      return "vs yesterday";
    case "7d":
      return "vs last week";
    case "30d":
      return "vs last month";
    case "90d":
      return "vs prior 90 days";
    case "ytd":
      return "vs prior YTD";
    case "12m":
      return "vs prior 12 months";
    default:
      return "vs prior period";
  }
}

export function buildAnalytics(opts: {
  demoEnabled: boolean;
  tab: StatsTab;
  range: DateRangeKey;
  interval: IntervalKey;
  scope: ScopeKey;
  compare: CompareKey;
  moneyMode: MoneyMode;
  retentionBy: RetentionBy;
}): AnalyticsBundle {
  const {
    demoEnabled,
    tab,
    range,
    interval,
    scope,
    compare,
    moneyMode,
    retentionBy,
  } = opts;

  if (!demoEnabled) return emptyBundle(opts);

  const rnd = mulberry32(
    hashSeed(`${range}|${interval}|${scope}|${compare}|${moneyMode}|${tab}`)
  );
  const sf = scopeFactor(scope);
  const rf = rangeFactor(range);
  const count = bucketCount(interval, range);
  const points = makePoints(count, interval);
  const netMul = moneyMode === "net" ? 0.91 : 1;
  const compareBias = compare === "year" ? 0.82 : compare === "previous" ? 0.9 : 1;

  const clients = getClients(true);
  const projects = getWorkProjects(true);
  const payments = DEMO_PAYMENTS;

  const monthRev = clients.reduce((s, c) => s + c.monthlyRevenue, 0) * sf * rf;
  const totalRev = clients.reduce((s, c) => s + c.totalRevenue, 0) * sf;
  const outstanding = clients.reduce((s, c) => s + c.outstanding, 0) * sf;
  const activeClients = clients.filter((c) => c.status === "active").length;
  const paymentCount = Math.max(1, Math.round(payments.length * sf * Math.min(rf, 1.4)));
  const aov = (monthRev * netMul) / paymentCount;
  const quotePaid = 28 + rnd() * 18;
  const revenueDelta = computeChange(monthRev, monthRev * compareBias * (0.88 + rnd() * 0.08));

  const invoices = buildSeries("inv", count, 380 * sf * rf * netMul, 70, rnd);
  const storefront = buildSeries("sf", count, 160 * sf * rf * netMul, 55, rnd);
  const projectPay = buildSeries("prj", count, 240 * sf * rf * netMul, 65, rnd);
  const retainers = buildSeries("ret", count, 210 * sf * rf * netMul, 40, rnd);
  const products = buildSeries("prd", count, 90 * sf * rf * netMul, 30, rnd);
  const other = buildSeries("oth", count, 45 * sf * rf * netMul, 18, rnd);

  const mixStacks: StackSeries[] = [
    { key: "invoices", label: "Invoices", color: CHART_COLORS.blue, values: invoices },
    {
      key: "storefront",
      label: "Storefront",
      color: CHART_COLORS.green,
      values: storefront,
    },
    {
      key: "projects",
      label: "Projects",
      color: CHART_COLORS.purple,
      values: projectPay,
    },
    {
      key: "retainers",
      label: "Retainers",
      color: CHART_COLORS.yellow,
      values: retainers,
    },
    {
      key: "products",
      label: "Products",
      color: CHART_COLORS.cyan,
      values: products,
    },
    { key: "other", label: "Other", color: CHART_COLORS.orange, values: other },
  ];

  const totals = points.map((_, i) =>
    mixStacks.reduce((s, st) => s + (st.values[i] || 0), 0)
  );
  const avgTotal = totals.reduce((a, b) => a + b, 0) / Math.max(1, totals.length);

  const netYou = buildSeries("net", count, 420 * sf * rf, 50, rnd);
  const kivoFees = buildSeries("fee", count, 28 * sf * rf, 8, rnd);
  const tax = buildSeries("tax", count, 52 * sf * rf, 10, rnd);
  const tips = buildSeries("tips", count, 12 * sf * rf, 5, rnd);
  const refunds = buildSeries("ref", count, 8 * sf * rf, 4, rnd);
  const adjustments = buildSeries("adj", count, 6 * sf * rf, 3, rnd);
  const processing = buildSeries("proc", count, 18 * sf * rf, 5, rnd);

  const cashStacks: StackSeries[] = [
    { key: "net", label: "Net to you", color: CHART_COLORS.apple, values: netYou },
    { key: "kivo", label: "Filary fees", color: CHART_COLORS.green, values: kivoFees },
    { key: "tax", label: "Tax", color: CHART_COLORS.purple, values: tax },
    { key: "tips", label: "Tips", color: CHART_COLORS.yellow, values: tips },
    { key: "refunds", label: "Refunds", color: CHART_COLORS.rose, values: refunds },
    {
      key: "adj",
      label: "Adjustments",
      color: CHART_COLORS.orange,
      values: adjustments,
    },
    {
      key: "processing",
      label: "Processing fees",
      color: CHART_COLORS.cyan,
      values: processing,
    },
  ];

  const clientGrowth = 8 + rnd() * 12;
  const avgProjectValueDelta = 4 + rnd() * 14;
  const outstandingDelta = computeChange(outstanding, outstanding * 1.08);
  const conversionDelta = computeChange(quotePaid, quotePaid * 0.94);
  const vs = vsLabel(compare, range);

  const overdueCash = Math.max(450, outstanding * 0.55);
  const topClientName = clients[0]
    ? `${clients[0].firstName} ${clients[0].lastName}`
    : "Top client";
  const topSharePct = 28 + rnd() * 8;
  const collected = monthRev * 0.78 * netMul;
  const forecast30 = 16400 * sf;
  const atRiskRevenue = overdueCash + 4200 * sf * 0.15;

  const whatChanged: InsightLine[] = [
    {
      id: "overdue",
      text: "2 invoices overdue · Harbor + Kindred",
      impact: `${money(overdueCash)} at risk`,
      tone: "warn",
      primaryCta: { label: "Send reminders", href: "/dashboard/invoices" },
      secondaryCta: { label: "Open invoices", href: "/dashboard/invoices" },
    },
    {
      id: "conc",
      text: `${topClientName} = ${pct(topSharePct)} revenue concentration`,
      impact: "Client risk if this relationship slows",
      tone: "neutral",
      primaryCta: { label: "View client risk", href: "/dashboard/clients" },
    },
    {
      id: "winback",
      text: "Folio Press and Solstice have gone quiet",
      impact: `${money(11600 * sf)} prior revenue — holiday or cover work may return`,
      tone: "warn",
      primaryCta: { label: "Create winback campaign", href: "/dashboard/clients" },
      secondaryCta: { label: "See clients", href: "/dashboard/clients" },
    },
    {
      id: "rev",
      text: `Revenue ${revenueDelta >= 0 ? "up" : "down"} ${pct(Math.abs(revenueDelta))} this period`,
      impact: "Mainly driven by higher-value projects",
      tone: revenueDelta >= 0 ? "up" : "down",
      primaryCta: { label: "Open revenue", href: "/dashboard/stats" },
    },
  ];

  const execKpis: Kpi[] = [
    kpi("net_collected", "Net collected", collected, revenueDelta * 0.95, "money", vs ?? "cash in"),
    kpi(
      "overdue",
      "Outstanding overdue",
      overdueCash,
      outstandingDelta,
      "money",
      "past due",
      true
    ),
    kpi("forecast", "Forecast next 30 days", forecast30, 8, "money", "confirmed + likely"),
    kpi(
      "at_risk",
      "At-risk revenue",
      atRiskRevenue,
      12,
      "money",
      "overdue + stalled work",
      true
    ),
  ];

  const overviewKpis: Kpi[] = execKpis;

  const services: ServiceRow[] = [
    { service: "Product design retainers", sales: 9, revenue: 43200 * sf, aov: 4800, conversion: 71 },
    { service: "Brand systems", sales: 4, revenue: 19200 * sf, aov: 4800, conversion: 38 },
    { service: "Websites & digital", sales: 6, revenue: 28600 * sf, aov: 4766, conversion: 44 },
    { service: "Art direction", sales: 8, revenue: 14400 * sf, aov: 1800, conversion: 62 },
  ];

  const concentration = [...clients]
    .filter((c) => c.totalRevenue > 0)
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
    .slice(0, 5)
    .map((c) => ({
      name: `${c.firstName} ${c.lastName}`,
      amount: c.totalRevenue * sf,
      share: totalRev ? (c.totalRevenue * sf) / totalRev : 0,
    }));
  const topShare = concentration[0]?.share ?? 0;

  const retentionLabels = ["W0", "W1", "W2", "W3", "W4", "W5", "W6", "W7"];
  const cohorts: RetentionCohort[] = [
    "Jul 7",
    "Jul 14",
    "Jul 21",
    "Jul 28",
    "Aug 4",
    "Aug 11",
    "Aug 18",
    "Aug 25",
  ].map((cohort, idx) => {
    const size = Math.round(
      (retentionBy === "revenue" ? 12 : 8) + rnd() * 16 + idx
    );
    let rate = 1;
    const rates = retentionLabels.map((_, w) => {
      if (w === 0) return 1;
      const decay =
        retentionBy === "revenue"
          ? 0.78
          : retentionBy === "transactions"
            ? 0.7
            : retentionBy === "users"
              ? 0.74
              : 0.72;
      rate *= decay + rnd() * 0.16 - idx * 0.006;
      return Math.max(0.08, Number(rate.toFixed(3)));
    });
    return { cohort, size, rates };
  });

  const projectRows: ProjectRow[] = projects.slice(0, 6).map((p, i) => {
    const progressPct = p.progress <= 1 ? Math.round(p.progress * 100) : p.progress;
    const overdue =
      !!p.dueDate &&
      new Date(p.dueDate) < new Date() &&
      p.status !== "completed";
    const stalled = progressPct < 25 && (p.status === "active" || p.status === "waiting");
    const waiting = p.status === "waiting" || !!p.waitingLabel;
    const atRisk = overdue || stalled || waiting;
    return {
      id: p.id,
      title: p.title,
      client: p.clientName,
      revenue: (p.amount || 0) * sf,
      progress: progressPct,
      durationDays: 8 + i * 3,
      status:
        p.status === "completed"
          ? "Done"
          : p.status === "upcoming"
            ? "Upcoming"
            : waiting
              ? "Waiting"
              : "Active",
      atRisk,
      riskReason: overdue
        ? "Past deadline"
        : waiting
          ? p.waitingLabel || "Waiting on client"
          : stalled
            ? "Low progress vs timeline"
            : undefined,
    };
  });

  const avgDays = 7.2 + rnd() * 3.5;

  return {
    tab,
    range,
    interval,
    scope,
    compare,
    moneyMode,
    retentionBy,
    depth: 1,
    generatedAt: new Date().toISOString(),
    whatChanged,
    execKpis,
    overviewKpis,
    revenueTrend: {
      points,
      stacks: mixStacks,
      headline: money(avgTotal),
      headlineAmount: avgTotal,
      deltaPct: revenueDelta,
      subtitle: vs ?? "in selected range",
    },
    revenueMix: {
      points,
      stacks: mixStacks,
      headline: money(avgTotal),
      headlineAmount: avgTotal,
      deltaPct: revenueDelta,
      subtitle: "share by source",
    },
    cashComposition: {
      points,
      stacks: cashStacks,
      headline: money(netYou.reduce((a, b) => a + b, 0) / netYou.length),
      headlineAmount: netYou.reduce((a, b) => a + b, 0) / netYou.length,
      deltaPct: computeChange(1.02, 1),
      subtitle: "net after fees and tax",
    },
    businessHealth: {
      items: [
        kpi("h_rev", "Revenue", monthRev * netMul, revenueDelta, "money", vs ?? "selected range"),
        kpi("h_growth", "Client growth", clientGrowth, clientGrowth - 4, "pct", "active client change"),
        kpi("h_apv", "Avg project value", 1240 * sf, avgProjectValueDelta, "money", "per engagement"),
        kpi("h_out", "Outstanding", outstanding, outstandingDelta, "money", "open invoices", true),
        kpi("h_conv", "Conversion", quotePaid, conversionDelta, "pct", "proposal win rate"),
      ],
      summary: `Revenue is ${revenueDelta >= 0 ? "up" : "down"} ${pct(Math.abs(revenueDelta))} this period, mainly driven by higher-value projects.`,
    },
    revenueDeep: {
      kpis: [
        kpi("gross", "Gross revenue", monthRev, revenueDelta, "money", vs ?? "before fees"),
        kpi("net", "Net revenue", monthRev * 0.91, revenueDelta * 0.95, "money", "after fees and tax"),
        kpi("collected", "Collected", monthRev * 0.78, 12, "money", "cash received"),
        kpi("out", "Outstanding", outstanding, outstandingDelta, "money", "still unpaid", true),
        kpi("refunds", "Refunds", 180 * sf, -6, "money", "returned to clients", true),
        kpi("discounts", "Discounts", 240 * sf, 3, "money", "promotions given", true),
        kpi("taxes", "Taxes", monthRev * 0.11, 5, "money", "sales tax share", true),
        kpi("tips", "Tips", 90 * sf, 8, "money", "client extras"),
        kpi("proc", "Processing fees", monthRev * 0.029, 2, "money", "card network cost", true),
        kpi("kivo", "Filary fees", monthRev * 0.049, 1, "money", "platform share", true),
        kpi("payout", "Net payout", monthRev * 0.86, revenueDelta, "money", "to your bank"),
        kpi("avg_tx", "Avg transaction", aov, 6, "money", "mean ticket"),
        kpi("med_tx", "Median transaction", aov * 0.72, 4, "money", "typical ticket"),
      ],
      bySource: mixStacks,
      points,
      services,
      concentration,
      concentrationNote: `${pct(topShare * 100)} of your revenue comes from one client.`,
      forecast: {
        next30: forecast30,
        confirmed: 4200 * sf,
        likely: 2700 * sf,
        potential: 1520 * sf,
      },
    },
    clientsDeep: {
      kpis: [
        kpi("total_c", "Total clients", clients.length, 5, "number", "all time book"),
        kpi("new_c", "New clients", Math.round(3 * rf), 18, "number", "joined this window"),
        kpi("active_c", "Active clients", activeClients, clientGrowth, "number", "with recent work"),
        kpi("return_c", "Returning", Math.round(activeClients * 0.55), 9, "number", "bought again"),
        kpi("lost_c", "Inactive", clients.filter((c) => c.status === "inactive").length, -4, "number", "gone quiet", true),
        kpi("acv", "Avg client value", totalRev / Math.max(1, clients.length), 7, "money", "lifetime average"),
        kpi("out_c", "With outstanding", clients.filter((c) => c.outstanding > 0).length, 2, "number", "owe money", true),
      ],
      newOverTime: points.map((p, i) => ({
        label: p.label,
        value: Math.max(0, Math.round(1 + Math.sin(i / 2) + rnd() * 2)),
      })),
      sources: [
        { label: "Referral", value: 28, share: 0.28 },
        { label: "Instagram", value: 18, share: 0.18 },
        { label: "LinkedIn", value: 14, share: 0.14 },
        { label: "Storefront", value: 22, share: 0.22 },
        { label: "Direct", value: 12, share: 0.12 },
        { label: "Other", value: 6, share: 0.06 },
      ],
      funnel: [
        { step: "Leads", value: 100, rate: 1 },
        { step: "Qualified", value: 42, rate: 0.42 },
        { step: "Proposal", value: 20, rate: 0.48 },
        { step: "Accepted", value: 12, rate: 0.6 },
        { step: "Project", value: 11, rate: 0.92 },
        { step: "Paid", value: 10, rate: 0.91 },
      ],
      segments: [
        {
          id: "hv",
          text: "3 high-value clients inactive 60 days",
          impact: `${money(3200 * sf)} repeat revenue at risk`,
          tone: "warn",
          primaryCta: { label: "Create winback campaign", href: "/dashboard/clients" },
        },
        {
          id: "risk",
          text: "2 active clients have overdue invoices",
          impact: `${money(overdueCash)} uncollected`,
          tone: "warn",
          primaryCta: { label: "Send reminders", href: "/dashboard/invoices" },
        },
        {
          id: "new",
          text: `${Math.round(3 * rf)} new clients joined this period`,
          impact: "Warm them into a first paid project",
          tone: "up",
          primaryCta: { label: "View clients", href: "/dashboard/clients" },
        },
      ],
      topLtv: clients
        .filter((c) => c.totalRevenue > 0)
        .sort((a, b) => b.totalRevenue - a.totalRevenue)
        .slice(0, 5)
        .map((c) => ({
          name: `${c.firstName} ${c.lastName}`,
          ltv: c.totalRevenue,
          projects: c.status === "active" ? 2 : 1,
          outstanding: c.outstanding,
        })),
    },
    retentionDeep: {
      kpis: [
        kpi("repeat_rev", "Repeat revenue", monthRev * 0.42, 6, "money", "from returning clients"),
        kpi("reactivate", "Clients to reactivate", 3, -8, "number", "silent 60+ days", true),
        kpi("segment", "Best returning segment", 58, 4, "pct", "Retainers"),
        kpi("repeat", "2nd purchase rate", 34 + rnd() * 12, 6, "pct", "bought again"),
      ],
      labels: retentionLabels,
      cohorts,
      note: "Who comes back, who went quiet, and what revenue that puts at risk.",
      bestSegment: "Retainers",
      winback: clients
        .filter((c) => c.outstanding > 0 || c.status === "inactive" || c.monthlyRevenue === 0)
        .slice(0, 5)
        .map((c, i) => ({
          name: `${c.firstName} ${c.lastName}`,
          daysSilent: 45 + i * 12,
          ltv: c.totalRevenue,
          atRiskRevenue: Math.max(c.monthlyRevenue, c.outstanding, 400 * sf),
        })),
    },
    workDeep: {
      kpis: [
        kpi("risk_p", "At-risk projects", projectRows.filter((p) => p.atRisk).length, 4, "number", "need action", true),
        kpi("blocked_rev", "Revenue blocked", projectRows.filter((p) => p.atRisk).reduce((s, p) => s + p.revenue, 0), 6, "money", "in risky work", true),
        kpi("ontime", "On-time rate", 84, 5, "pct", "hit the deadline"),
        kpi("due_week", "Due this week", 2, 0, "number", "deadlines ahead"),
      ],
      projects: projectRows,
      efficiencyNote: "",
    },
    payments: {
      avgDaysToPayment: avgDays,
      daysDelta: -2.1,
      aging: [
        { bucket: "Current", amount: outstanding * 0.35, count: 2 },
        { bucket: "1 to 7 days", amount: outstanding * 0.2, count: 1 },
        { bucket: "8 to 30 days", amount: outstanding * 0.25, count: 2 },
        { bucket: "31 to 60 days", amount: outstanding * 0.12, count: 1 },
        { bucket: "60+ days", amount: outstanding * 0.08, count: 1 },
      ],
    },
    storefrontFunnel: [
      { step: "Visitors", value: Math.round(1000 * sf * rf), rate: 1 },
      { step: "Service views", value: Math.round(320 * sf * rf), rate: 0.32 },
      { step: "Checkout", value: Math.round(80 * sf * rf), rate: 0.25 },
      { step: "Purchases", value: Math.round(25 * sf * rf), rate: 0.31 },
    ],
    businessFunnel: [
      { step: "Leads", value: 100, rate: 1 },
      { step: "Proposals", value: 42, rate: 0.42 },
      { step: "Accepted", value: 23, rate: 0.55 },
      { step: "Projects", value: 20, rate: 0.87 },
      { step: "Paid", value: 18, rate: 0.9 },
    ],
    businessFunnelRevenue: 24400 * sf,
  };
}

function emptyBundle(opts: {
  tab: StatsTab;
  range: DateRangeKey;
  interval: IntervalKey;
  scope: ScopeKey;
  compare: CompareKey;
  moneyMode: MoneyMode;
  retentionBy: RetentionBy;
}): AnalyticsBundle {
  return {
    ...opts,
    depth: 1,
    generatedAt: new Date().toISOString(),
    whatChanged: [],
    execKpis: [],
    overviewKpis: [],
    revenueTrend: {
      points: [],
      stacks: [],
      headline: money(0),
      headlineAmount: 0,
      deltaPct: 0,
      subtitle: "",
    },
    revenueMix: {
      points: [],
      stacks: [],
      headline: money(0),
      headlineAmount: 0,
      deltaPct: 0,
      subtitle: "",
    },
    cashComposition: {
      points: [],
      stacks: [],
      headline: money(0),
      headlineAmount: 0,
      deltaPct: 0,
      subtitle: "",
    },
    businessHealth: { items: [], summary: "" },
    revenueDeep: {
      kpis: [],
      bySource: [],
      points: [],
      services: [],
      concentration: [],
      concentrationNote: "",
      forecast: { next30: 0, confirmed: 0, likely: 0, potential: 0 },
    },
    clientsDeep: {
      kpis: [],
      newOverTime: [],
      sources: [],
      funnel: [],
      segments: [],
      topLtv: [],
    },
    retentionDeep: {
      kpis: [],
      labels: [],
      cohorts: [],
      note: "",
      winback: [],
      bestSegment: "",
    },
    workDeep: { kpis: [], projects: [], efficiencyNote: "" },
    payments: { avgDaysToPayment: 0, daysDelta: 0, aging: [] },
    storefrontFunnel: [],
    businessFunnel: [],
    businessFunnelRevenue: 0,
  };
}

export function filterStacks(
  stacks: StackSeries[],
  category: SeriesCategory
): StackSeries[] {
  if (category === "total") return stacks;
  const one = stacks.find((s) => s.key === category);
  return one ? [one] : stacks;
}

export function stackTotals(stacks: StackSeries[]): number[] {
  if (!stacks.length) return [];
  const len = stacks[0].values.length;
  return Array.from({ length: len }, (_, i) =>
    stacks.reduce((sum, s) => sum + (s.values[i] || 0), 0)
  );
}

export function exportCardCsv(card: {
  points: ChartPoint[];
  stacks: StackSeries[];
  id?: string;
}): string {
  const header = ["timestamp", ...card.stacks.map((s) => s.label)].join(",");
  const lines = card.points.map((p, i) =>
    [p.label, ...card.stacks.map((s) => s.values[i] ?? 0)].join(",")
  );
  return [header, ...lines].join("\n");
}

export { money as formatAnalyticsMoney, pct as formatAnalyticsPct };
