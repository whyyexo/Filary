import {
  getClients,
  getHomeActivity,
  getHomeAttention,
  getRevenueForPeriod,
  getWorkProjects,
  type ActivityItem,
  type AttentionItem,
  type PanelClient,
  type RevenuePeriod,
  type WorkProject,
} from "@/lib/panel/demo";
import { computeChange } from "@/lib/panel/format";
import { mergeDemoPayments } from "@/lib/panel/mutations/demo-store";
import { expandSeries, periodBucketCount } from "@/lib/panel/period-axis";

export type PaymentRecord = {
  id: string;
  clientId: string;
  clientName: string;
  projectTitle: string;
  amount: number;
  feeRate: number;
  paidAt: string;
  method: "card";
};

/** Seed payments — replace with Supabase `payments` join when wired. */
/** Seed payments omitted from public portfolio source. */
export const DEMO_PAYMENTS: PaymentRecord[] = [];

export type HomeSnapshot = {
  monthRevenue: number;
  monthPrevious: number;
  monthChange: number;
  totalRevenue: number;
  outstanding: number;
  activeClients: number;
  openProjects: number;
  series: number[];
  attention: AttentionItem[];
  activity: ActivityItem[];
  activeWork: WorkProject[];
  recentPayments: PaymentRecord[];
  source: "demo" | "empty" | "live";
  cockpit: {
    cashToCollect: number;
    overdueAmount: number;
    overdueClientCount: number;
    revenueThisMonth: number;
    workAtRiskCount: number;
    workAtRiskLabel: string;
    nextBestAction: {
      title: string;
      detail: string;
      href: string;
      cta: string;
    };
  };
  collection: {
    overdueAmount: number;
    overdueClientCount: number;
    headline: string;
  };
  signals: {
    cashCollected: number;
    concentrationName: string;
    concentrationShare: number;
    repeatClientsPct: number;
    pipelineForecast: number;
    workDueThisWeek: number;
    aging: { bucket: string; amount: number; count: number }[];
    owedByClient: { name: string; amount: number; color: string }[];
  };
};

export type StatsSnapshot = {
  source: "demo" | "empty" | "live";
  monthRevenue: number;
  totalRevenue: number;
  outstanding: number;
  avgOrderValue: number;
  paymentCount: number;
  platformFeesEarned: number;
  platformFeesIfPlus: number;
  revenueByClient: { name: string; amount: number; share: number }[];
  revenueByMonth: { label: string; amount: number }[];
  outstandingAging: { bucket: string; amount: number; count: number }[];
  projectHealth: { active: number; upcoming: number; completed: number };
  concentrationTop3: number;
  seriesYear: number[];
};

function paymentsFor(demoEnabled: boolean): PaymentRecord[] {
  return demoEnabled ? mergeDemoPayments(DEMO_PAYMENTS) : [];
}

function startOfWeek(d = new Date()) {
  const x = new Date(d);
  const day = x.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  x.setDate(x.getDate() + diff);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfWeek(d = new Date()) {
  const s = startOfWeek(d);
  const e = new Date(s);
  e.setDate(e.getDate() + 7);
  return e;
}

function periodDueWindow(period: RevenuePeriod, now = new Date()) {
  if (period === "ALL") return null;
  if (period === "1W") {
    return { start: startOfWeek(now), end: endOfWeek(now), exclusiveEnd: true };
  }
  const start = new Date(now);
  const end = new Date(now);
  if (period === "1D") {
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
  } else if (period === "1M") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    end.setMonth(end.getMonth() + 1, 0);
    end.setHours(23, 59, 59, 999);
  } else {
    start.setMonth(0, 1);
    start.setHours(0, 0, 0, 0);
    end.setMonth(11, 31);
    end.setHours(23, 59, 59, 999);
  }
  return { start, end, exclusiveEnd: false };
}

export function isDueInPeriod(
  dueDate: string | null | undefined,
  period: RevenuePeriod
) {
  if (period === "ALL") return true;
  if (!dueDate) return period === "1Y";
  const window = periodDueWindow(period);
  if (!window) return true;
  const due = new Date(`${dueDate.slice(0, 10)}T12:00:00`);
  if (window.exclusiveEnd) return due >= window.start && due < window.end;
  return due >= window.start && due <= window.end;
}

export function buildHomeExtras(
  clients: PanelClient[],
  projects: WorkProject[],
  payments: PaymentRecord[],
  monthRevenue: number,
  outstanding: number,
  period: RevenuePeriod = "1M"
): Pick<HomeSnapshot, "cockpit" | "collection" | "signals"> {
  const withDebt = clients.filter((c) => c.outstanding > 0);
  const overdueAmount = withDebt.reduce((s, c) => s + c.outstanding, 0);
  const overdueClientCount = withDebt.length;

  const dueThisWeek = projects.filter((p) => {
    if (p.status === "completed") return false;
    return isDueInPeriod(p.dueDate, period);
  });
  const atRisk = projects.filter((p) => {
    const late =
      !!p.dueDate &&
      new Date(`${p.dueDate.slice(0, 10)}T12:00:00`) < new Date() &&
      p.status !== "completed";
    const risky = p.status === "blocked" || p.status === "waiting" || late;
    return risky && isDueInPeriod(p.dueDate, period);
  });

  const paidSum = payments.reduce((s, p) => s + p.amount, 0);
  const byClient = new Map<string, number>();
  for (const p of payments) {
    byClient.set(p.clientName, (byClient.get(p.clientName) || 0) + p.amount);
  }
  const ranked = [...byClient.entries()].sort((a, b) => b[1] - a[1]);
  const top = ranked[0];
  const concentrationShare = top && paidSum ? top[1] / paidSum : 0;

  const returning = clients.filter(
    (c) => c.status === "active" && c.totalRevenue > c.monthlyRevenue
  ).length;
  const active = clients.filter((c) => c.status === "active").length;
  const repeatClientsPct = active ? (returning / active) * 100 : 0;

  const pipelineForecast = projects
    .filter(
      (p) =>
        (p.status === "active" ||
          p.status === "upcoming" ||
          p.status === "waiting") &&
        isDueInPeriod(p.dueDate, period)
    )
    .reduce((s, p) => s + (p.amount || 0), 0);

  const cashCollected = monthRevenue;

  const clientPalette = ["#1C8A5C", "#E8C56A", "#C1443A", "#F2896B", "#3D3A8C", "#8E8E93"];
  let paletteIndex = 0;
  const owedByClient = clients
    .filter((c) => c.outstanding > 0)
    .sort((a, b) => b.outstanding - a.outstanding)
    .slice(0, 6)
    .map((c) => {
      const name = `${c.firstName} ${c.lastName}`.trim() || c.company;
      const color =
        c.markerColor ||
        clientPalette[paletteIndex++ % clientPalette.length] ||
        "#8E8E93";
      return { name, amount: c.outstanding, color };
    });

  const aging = [
    {
      bucket: "0 to 7 days",
      amount: withDebt.filter((_, i) => i % 3 === 0).reduce((s, c) => s + c.outstanding, 0),
      count: Math.ceil(withDebt.length / 3) || 0,
    },
    {
      bucket: "8 to 30 days",
      amount: withDebt.filter((_, i) => i % 3 === 1).reduce((s, c) => s + c.outstanding, 0),
      count: Math.floor(withDebt.length / 3) || 0,
    },
    {
      bucket: "30+ days",
      amount: withDebt.filter((_, i) => i % 3 === 2).reduce((s, c) => s + c.outstanding, 0),
      count: Math.floor(withDebt.length / 3) || 0,
    },
  ];

  const nextBestAction =
    overdueAmount > 0
      ? {
          title: "Collect overdue invoices",
          detail: `${formatMoneyPlain(overdueAmount)} from ${overdueClientCount} client${overdueClientCount === 1 ? "" : "s"}`,
          href: "/dashboard/invoices",
          cta: "Send reminders",
        }
      : atRisk.length > 0
        ? {
            title: "Unblock work at risk",
            detail: `${atRisk.length} project${atRisk.length === 1 ? "" : "s"} waiting or overdue`,
            href: "/dashboard/work",
            cta: "Review work",
          }
        : {
            title: "Create next invoice",
            detail: "Keep cash moving while work is active",
            href: "/dashboard/clients",
            cta: "Create invoice",
          };

  return {
    cockpit: {
      cashToCollect: outstanding,
      overdueAmount,
      overdueClientCount,
      revenueThisMonth: monthRevenue,
      workAtRiskCount: atRisk.length,
      workAtRiskLabel:
        atRisk.length === 0
          ? "No work at risk"
          : `${atRisk.length} project${atRisk.length === 1 ? "" : "s"} blocked or late`,
      nextBestAction,
    },
    collection: {
      overdueAmount,
      overdueClientCount,
      headline:
        overdueAmount > 0
          ? `${formatMoneyPlain(overdueAmount)} overdue from ${overdueClientCount} client${overdueClientCount === 1 ? "" : "s"}`
          : "Nothing overdue",
    },
    signals: {
      cashCollected,
      concentrationName: top?.[0] || "—",
      concentrationShare,
      repeatClientsPct,
      pipelineForecast,
      workDueThisWeek: dueThisWeek.length,
      aging,
      owedByClient,
    },
  };
}

function formatMoneyPlain(n: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function getHomeSnapshot(
  demoEnabled: boolean,
  period: RevenuePeriod = "1M"
): HomeSnapshot {
  const clients = getClients(demoEnabled);
  const projects = getWorkProjects(demoEnabled);
  const revenue = getRevenueForPeriod(demoEnabled, period);
  const payments = paymentsFor(demoEnabled);

  const totalRevenue = clients.reduce((s, c) => s + c.totalRevenue, 0);
  const outstanding = clients.reduce((s, c) => s + c.outstanding, 0);
  const activeClients = clients.filter((c) => c.status === "active").length;
  const openProjects = projects.filter(
    (p) => p.status === "active" || p.status === "waiting" || p.status === "blocked"
  ).length;

  const displayMonth = demoEnabled ? revenue.amount : 0;
  const extras = buildHomeExtras(
    demoEnabled ? clients : [],
    demoEnabled ? projects : [],
    demoEnabled ? payments : [],
    displayMonth,
    demoEnabled ? outstanding : 0,
    period
  );

  return {
    monthRevenue: displayMonth,
    monthPrevious: revenue.previousAmount,
    monthChange: computeChange(displayMonth, revenue.previousAmount),
    totalRevenue: demoEnabled ? totalRevenue : 0,
    outstanding: demoEnabled ? outstanding : 0,
    activeClients,
    openProjects,
    series: expandSeries(revenue.series, periodBucketCount(period)),
    attention: getHomeAttention(demoEnabled),
    activity: getHomeActivity(demoEnabled),
    activeWork: projects
      .filter(
        (p) =>
          (p.status === "active" ||
            p.status === "waiting" ||
            p.status === "blocked") &&
          isDueInPeriod(p.dueDate, period)
      )
      .slice(0, 4),
    recentPayments: [...payments]
      .sort((a, b) => +new Date(b.paidAt) - +new Date(a.paidAt))
      .slice(0, 5),
    source: demoEnabled ? "demo" : "empty",
    ...extras,
  };
}

export function getStatsSnapshot(demoEnabled: boolean): StatsSnapshot {
  const clients = getClients(demoEnabled);
  const projects = getWorkProjects(demoEnabled);
  const payments = paymentsFor(demoEnabled);
  const year = getRevenueForPeriod(demoEnabled, "1Y");

  const totalRevenue = clients.reduce((s, c) => s + c.totalRevenue, 0);
  const monthRevenue = clients.reduce((s, c) => s + c.monthlyRevenue, 0);
  const outstanding = clients.reduce((s, c) => s + c.outstanding, 0);
  const paymentCount = payments.length;
  const paidSum = payments.reduce((s, p) => s + p.amount, 0);
  const avgOrderValue = paymentCount ? paidSum / paymentCount : 0;
  const platformFeesEarned = payments.reduce(
    (s, p) => s + p.amount * p.feeRate,
    0
  );
  const platformFeesIfPlus = payments.reduce((s, p) => s + p.amount * 0.025, 0);

  const byClientMap = new Map<string, number>();
  for (const p of payments) {
    byClientMap.set(p.clientName, (byClientMap.get(p.clientName) || 0) + p.amount);
  }
  const revenueByClient = [...byClientMap.entries()]
    .map(([name, amount]) => ({
      name,
      amount,
      share: paidSum ? amount / paidSum : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const top3 = revenueByClient.slice(0, 3).reduce((s, r) => s + r.amount, 0);
  const concentrationTop3 = paidSum ? top3 / paidSum : 0;

  const monthBuckets = [
    { label: "Apr", amount: 15600 },
    { label: "May", amount: 18400 },
    { label: "Jun", amount: 13200 },
    { label: "Jul", amount: 24800 },
    { label: "Aug", amount: 17000 },
    { label: "Sep", amount: monthRevenue || 22600 },
  ];

  const withOutstanding = clients.filter((c) => c.outstanding > 0);
  const outstandingAging = [
    {
      bucket: "0 to 7 days",
      amount: withOutstanding
        .filter((_, i) => i % 3 === 0)
        .reduce((s, c) => s + c.outstanding, 0),
      count: Math.ceil(withOutstanding.length / 3) || 0,
    },
    {
      bucket: "8 to 30 days",
      amount: withOutstanding
        .filter((_, i) => i % 3 === 1)
        .reduce((s, c) => s + c.outstanding, 0),
      count: Math.floor(withOutstanding.length / 3) || 0,
    },
    {
      bucket: "30+ days",
      amount: withOutstanding
        .filter((_, i) => i % 3 === 2)
        .reduce((s, c) => s + c.outstanding, 0),
      count: Math.floor(withOutstanding.length / 3) || 0,
    },
  ];

  return {
    source: demoEnabled ? "demo" : "empty",
    monthRevenue: demoEnabled ? monthRevenue : 0,
    totalRevenue: demoEnabled ? totalRevenue : 0,
    outstanding: demoEnabled ? outstanding : 0,
    avgOrderValue: demoEnabled ? avgOrderValue : 0,
    paymentCount,
    platformFeesEarned: demoEnabled ? platformFeesEarned : 0,
    platformFeesIfPlus: demoEnabled ? platformFeesIfPlus : 0,
    revenueByClient: demoEnabled ? revenueByClient : [],
    revenueByMonth: demoEnabled ? monthBuckets : [],
    outstandingAging: demoEnabled ? outstandingAging : [],
    projectHealth: {
      active: projects.filter((p) => p.status === "active").length,
      upcoming: projects.filter((p) => p.status === "upcoming").length,
      completed: projects.filter((p) => p.status === "completed").length,
    },
    concentrationTop3: demoEnabled ? concentrationTop3 : 0,
    seriesYear: year.series,
  };
}

/** Placeholder until Supabase client is wired — keep call sites stable. */
export async function fetchHomeSnapshot(
  demoEnabled: boolean
): Promise<HomeSnapshot> {
  return getHomeSnapshot(demoEnabled);
}

export async function fetchStatsSnapshot(
  demoEnabled: boolean
): Promise<StatsSnapshot> {
  return getStatsSnapshot(demoEnabled);
}

export type { PanelClient, WorkProject };
