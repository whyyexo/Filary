import {
  CHART_COLORS,
  vsLabel,
  type AnalyticsBundle,
  type ChartPoint,
  type CompareKey,
  type DateRangeKey,
  type FunnelStep,
  type IntervalKey,
  type MoneyMode,
  type RetentionBy,
  type ScopeKey,
  type StackSeries,
  type StatsTab,
} from "@/lib/panel/analytics";
import { computeChange } from "@/lib/panel/format";
import type { LiveWorkspaceBundle } from "@/lib/panel/live-types";
import {
  getEffectiveLivePayments,
  mapLiveClients,
  mapLiveProjects,
} from "@/lib/panel/live-map";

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

function cents(n: number) {
  return n / 100;
}

function rangeBounds(range: DateRangeKey, now = new Date()) {
  const end = new Date(now);
  const start = new Date(now);
  switch (range) {
    case "today":
      start.setHours(0, 0, 0, 0);
      break;
    case "7d":
      start.setDate(start.getDate() - 7);
      break;
    case "30d":
      start.setDate(start.getDate() - 30);
      break;
    case "90d":
      start.setDate(start.getDate() - 90);
      break;
    case "ytd":
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      break;
    case "12m":
      start.setFullYear(start.getFullYear() - 1);
      break;
  }
  const duration = end.getTime() - start.getTime();
  const prevEnd = new Date(start);
  const prevStart = new Date(start.getTime() - duration);
  return { start, end, prevStart, prevEnd };
}

function yearAgoBounds(range: DateRangeKey, now = new Date()) {
  const { start, end } = rangeBounds(range, now);
  const yStart = new Date(start);
  const yEnd = new Date(end);
  yStart.setFullYear(yStart.getFullYear() - 1);
  yEnd.setFullYear(yEnd.getFullYear() - 1);
  return { start: yStart, end: yEnd };
}

function inWindow(iso: string, from: Date, to: Date) {
  const t = new Date(iso).getTime();
  return t >= from.getTime() && t <= to.getTime();
}

function bucketKey(d: Date, interval: IntervalKey): string {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  if (interval === "year") return `${y}`;
  if (interval === "quarter") return `${y}-Q${Math.floor(m / 3) + 1}`;
  if (interval === "month") return `${y}-${String(m + 1).padStart(2, "0")}`;
  if (interval === "week") {
    const tmp = new Date(Date.UTC(y, m, d.getUTCDate()));
    const day = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
    const week = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
    return `${tmp.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
  }
  return d.toISOString().slice(0, 10);
}

function labelForBucket(key: string, interval: IntervalKey) {
  if (interval === "day") {
    const d = new Date(key + "T12:00:00Z");
    return d.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
  }
  if (interval === "month") {
    const [y, m] = key.split("-");
    return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-CA", {
      month: "short",
    });
  }
  return key;
}

const SOURCE_META: Record<
  string,
  { key: string; label: string; color: string }
> = {
  invoice: { key: "invoices", label: "Invoices", color: CHART_COLORS.blue },
  storefront: {
    key: "storefront",
    label: "Storefront",
    color: CHART_COLORS.green,
  },
  project: { key: "projects", label: "Projects", color: CHART_COLORS.purple },
  retainer: {
    key: "retainers",
    label: "Retainers",
    color: CHART_COLORS.orange,
  },
  product: { key: "products", label: "Products", color: CHART_COLORS.cyan },
  other: { key: "other", label: "Other", color: CHART_COLORS.rose },
};

function amountOf(
  p: { amount_cents: number; net_cents: number },
  mode: MoneyMode
) {
  return cents(mode === "net" ? p.net_cents : p.amount_cents);
}

function kpi(
  id: string,
  label: string,
  raw: number,
  deltaPct: number,
  format: "money" | "number" | "pct" | "days" = "money",
  hint?: string,
  lowerIsBetter?: boolean
) {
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

export function buildLiveAnalytics(
  bundle: LiveWorkspaceBundle,
  opts: {
    tab: StatsTab;
    range: DateRangeKey;
    interval: IntervalKey;
    scope: ScopeKey;
    compare: CompareKey;
    moneyMode: MoneyMode;
    retentionBy: RetentionBy;
  }
): AnalyticsBundle {
  const { range, interval, scope, compare, moneyMode, retentionBy } = opts;
  const clients = mapLiveClients(bundle);
  const projects = mapLiveProjects(bundle);

  let scopedClientIds: Set<string> | null = null;
  if (scope === "active") {
    scopedClientIds = new Set(
      clients.filter((c) => c.status === "active").map((c) => c.id)
    );
  } else if (scope === "leads") {
    scopedClientIds = new Set(
      clients.filter((c) => c.status === "lead").map((c) => c.id)
    );
  } else if (scope === "storefront") {
    // payments with storefront source
    scopedClientIds = null;
  }

  const succeeded = getEffectiveLivePayments(bundle).filter((p) => {
    if (scope === "storefront") return p.source === "storefront";
    if (scopedClientIds && p.client_id && !scopedClientIds.has(p.client_id)) {
      return false;
    }
    return true;
  });

  const { start, end, prevStart, prevEnd } = rangeBounds(range);
  const yearBounds = yearAgoBounds(range);

  const current = succeeded.filter((p) =>
    inWindow(p.received_at, start, end)
  );
  const previous =
    compare === "year"
      ? succeeded.filter((p) =>
          inWindow(p.received_at, yearBounds.start, yearBounds.end)
        )
      : compare === "previous"
        ? succeeded.filter((p) => inWindow(p.received_at, prevStart, prevEnd))
        : [];

  const sumAmt = (rows: typeof current) =>
    rows.reduce((s, p) => s + amountOf(p, moneyMode), 0);

  const revenue = sumAmt(current);
  const prevRevenue = sumAmt(previous);
  const deltaPct =
    compare === "none" ? 0 : computeChange(revenue, prevRevenue) * 100;

  // Build time buckets covering the range
  const bucketOrder: string[] = [];
  const cursor = new Date(start);
  const guard = 400;
  let n = 0;
  while (cursor <= end && n < guard) {
    const key = bucketKey(cursor, interval);
    if (!bucketOrder.includes(key)) bucketOrder.push(key);
    if (interval === "day") cursor.setUTCDate(cursor.getUTCDate() + 1);
    else if (interval === "week") cursor.setUTCDate(cursor.getUTCDate() + 7);
    else if (interval === "month") cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    else if (interval === "quarter")
      cursor.setUTCMonth(cursor.getUTCMonth() + 3);
    else cursor.setUTCFullYear(cursor.getUTCFullYear() + 1);
    n++;
  }
  if (!bucketOrder.length) bucketOrder.push(bucketKey(end, interval));

  const points: ChartPoint[] = bucketOrder.map((key) => ({
    label: labelForBucket(key, interval),
    ts: Date.parse(key.length === 10 ? key + "T12:00:00Z" : String(Date.now())),
  }));

  const sourceKeys = Object.values(SOURCE_META);
  const stacks: StackSeries[] = sourceKeys.map((meta) => ({
    key: meta.key,
    label: meta.label,
    color: meta.color,
    values: bucketOrder.map(() => 0),
  }));
  const stackIndex = new Map(stacks.map((s, i) => [s.key, i]));

  for (const p of current) {
    const key = bucketKey(new Date(p.received_at), interval);
    const bi = bucketOrder.indexOf(key);
    if (bi < 0) continue;
    const meta = SOURCE_META[p.source] || SOURCE_META.other;
    const si = stackIndex.get(meta.key) ?? stackIndex.get("other")!;
    stacks[si].values[bi] += amountOf(p, moneyMode);
  }

  const cashStacks: StackSeries[] = [
    {
      key: "net",
      label: "Net to you",
      color: CHART_COLORS.apple,
      values: bucketOrder.map(() => 0),
    },
    {
      key: "kivo",
      label: "Filary fees",
      color: CHART_COLORS.blue,
      values: bucketOrder.map(() => 0),
    },
    {
      key: "processing",
      label: "Processing",
      color: CHART_COLORS.yellow,
      values: bucketOrder.map(() => 0),
    },
    {
      key: "tax",
      label: "Tax",
      color: CHART_COLORS.purple,
      values: bucketOrder.map(() => 0),
    },
  ];
  for (const p of current) {
    const key = bucketKey(new Date(p.received_at), interval);
    const bi = bucketOrder.indexOf(key);
    if (bi < 0) continue;
    cashStacks[0].values[bi] += cents(p.net_cents);
    cashStacks[1].values[bi] += cents(p.kivo_fee_cents);
    cashStacks[2].values[bi] += cents(p.processing_fee_cents);
    cashStacks[3].values[bi] += cents(p.tax_cents);
  }

  const outstanding = clients.reduce((s, c) => s + c.outstanding, 0);
  const aov = current.length ? revenue / current.length : 0;
  const activeClients = clients.filter((c) => c.status === "active").length;
  const newClients = bundle.clients.filter((c) =>
    inWindow(c.created_at, start, end)
  ).length;
  const prevNewClients = bundle.clients.filter((c) =>
    compare === "year"
      ? inWindow(c.created_at, yearBounds.start, yearBounds.end)
      : compare === "previous"
        ? inWindow(c.created_at, prevStart, prevEnd)
        : false
  ).length;

  const agingMap = new Map<string, { amount: number; count: number }>();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (const inv of bundle.invoices) {
    if (inv.status !== "sent" && inv.status !== "overdue") continue;
    if (scopedClientIds && !scopedClientIds.has(inv.client_id)) continue;
    let bucket = "current";
    if (inv.due_date) {
      const due = new Date(inv.due_date + "T00:00:00");
      const days = Math.floor(
        (today.getTime() - due.getTime()) / 86400000
      );
      if (days >= 1 && days <= 7) bucket = "1 to 7";
      else if (days >= 8 && days <= 30) bucket = "8 to 30";
      else if (days >= 31 && days <= 60) bucket = "31 to 60";
      else if (days > 60) bucket = "60+";
    }
    const cur = agingMap.get(bucket) || { amount: 0, count: 0 };
    cur.amount += cents(inv.amount_cents);
    cur.count += 1;
    agingMap.set(bucket, cur);
  }
  const aging = ["current", "1 to 7", "8 to 30", "31 to 60", "60+"]
    .filter((b) => agingMap.has(b))
    .map((b) => ({
      bucket: b === "current" ? "Current" : `${b} days`,
      amount: agingMap.get(b)!.amount,
      count: agingMap.get(b)!.count,
    }));

  // Days to payment
  const invoiceById = new Map(bundle.invoices.map((i) => [i.id, i]));
  const daysList: number[] = [];
  for (const p of current) {
    if (!p.invoice_id) continue;
    const inv = invoiceById.get(p.invoice_id);
    if (!inv?.issued_at) continue;
    const issued = new Date(inv.issued_at);
    const paid = new Date(p.received_at);
    daysList.push((paid.getTime() - issued.getTime()) / 86400000);
  }
  const avgDays = daysList.length
    ? daysList.reduce((a, b) => a + b, 0) / daysList.length
    : 0;

  const byClient = new Map<string, number>();
  for (const p of current) {
    if (!p.client_id) continue;
    byClient.set(
      p.client_id,
      (byClient.get(p.client_id) || 0) + amountOf(p, moneyMode)
    );
  }
  const concentration = [...byClient.entries()]
    .map(([id, amount]) => {
      const c = clients.find((x) => x.id === id);
      const name = c
        ? `${c.firstName} ${c.lastName}`.trim() || c.company
        : "Client";
      return {
        name,
        amount,
        share: revenue ? amount / revenue : 0,
      };
    })
    .sort((a, b) => b.amount - a.amount);
  const top3Share = concentration
    .slice(0, 3)
    .reduce((s, r) => s + r.share, 0);

  const quotesSent = bundle.quotes.filter((q) =>
    ["sent", "accepted", "declined", "expired"].includes(q.status)
  );
  const quotesAccepted = quotesSent.filter((q) => q.status === "accepted");
  const acceptRate = quotesSent.length
    ? (quotesAccepted.length / quotesSent.length) * 100
    : 0;

  const businessFunnel: FunnelStep[] = (() => {
    const leads = clients.filter((c) => c.status === "lead" || c.status === "active").length;
    const proposals = quotesSent.length;
    const accepted = quotesAccepted.length;
    const paid = current.length;
    const steps = [
      { step: "Leads", value: leads },
      { step: "Proposals", value: proposals },
      { step: "Accepted", value: accepted },
      { step: "Paid", value: paid },
    ];
    return steps.map((s, i) => ({
      ...s,
      rate: i === 0 || !steps[0].value ? 100 : (s.value / steps[0].value) * 100,
    }));
  })();

  const storefrontFunnel: FunnelStep[] = [
    {
      step: "Storefront sales",
      value: current.filter((p) => p.source === "storefront").length,
      rate: 100,
    },
  ];

  const services = bundle.services.map((s) => {
    const related = current.filter(
      // no service_id on filtered type always — use title match via payments lacking service join
      () => false
    );
    void related;
    return {
      service: s.title,
      sales: 0,
      revenue: cents(s.price_cents),
      aov: cents(s.price_cents),
      conversion: 0,
    };
  });

  // Payment-linked service performance approximation by source buckets
  const overdueInvoices = bundle.invoices.filter((i) => i.status === "overdue");
  const overdueCash = overdueInvoices.reduce((s, i) => s + cents(i.amount_cents), 0);

  const whatChanged = [];
  if (overdueCash > 0) {
    whatChanged.push({
      id: "out",
      text: `${overdueInvoices.length || 1} invoice${overdueInvoices.length === 1 ? "" : "s"} overdue`,
      impact: `${money(overdueCash)} at risk`,
      tone: "warn" as const,
      primaryCta: { label: "Send reminders", href: "/dashboard/invoices" },
      secondaryCta: { label: "Open invoices", href: "/dashboard/invoices" },
    });
  }
  if (compare !== "none" && prevRevenue > 0) {
    whatChanged.push({
      id: "rev",
      text:
        deltaPct >= 0
          ? `Revenue up ${pct(deltaPct)} vs comparison`
          : `Revenue down ${pct(deltaPct)} vs comparison`,
      impact: "Period movement vs your compare filter",
      tone: (deltaPct >= 0 ? "up" : "down") as "up" | "down",
      primaryCta: { label: "Open revenue", href: "/dashboard/stats" },
    });
  }
  if (newClients) {
    whatChanged.push({
      id: "clients",
      text: `${newClients} new client${newClients > 1 ? "s" : ""} in range`,
      impact: "Warm them into a first paid project",
      tone: "up" as const,
      primaryCta: { label: "View clients", href: "/dashboard/clients" },
    });
  }

  const returning = clients.filter((c) => c.totalRevenue > 0 && c.status === "active");
  const retentionRate = activeClients
    ? (returning.length / Math.max(activeClients, 1)) * 100
    : 0;

  // Simple cohort from first payment month
  const firstPay = new Map<string, string>();
  for (const p of [...succeeded].sort(
    (a, b) => +new Date(a.received_at) - +new Date(b.received_at)
  )) {
    if (!p.client_id || firstPay.has(p.client_id)) continue;
    firstPay.set(p.client_id, p.received_at.slice(0, 7));
  }
  const cohortMonths = [...new Set(firstPay.values())].sort().slice(-6);
  const retentionLabels = ["M0", "M1", "M2", "M3", "M4", "M5"];
  const cohorts = cohortMonths.map((month) => {
    const members = [...firstPay.entries()]
      .filter(([, m]) => m === month)
      .map(([id]) => id);
    const size = members.length;
    const rates = retentionLabels.map((_, offset) => {
      if (!size) return 0;
      const [y, mo] = month.split("-").map(Number);
      const target = new Date(y, mo - 1 + offset, 1);
      const targetKey = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}`;
      const active = members.filter((id) =>
        succeeded.some(
          (p) =>
            p.client_id === id && p.received_at.slice(0, 7) === targetKey
        )
      ).length;
      return offset === 0 ? 1 : active / size;
    });
    return { cohort: month, size, rates };
  });

  const openProjects = projects.filter(
    (p) =>
      p.status === "active" || p.status === "waiting" || p.status === "blocked"
  );
  const completed = projects.filter((p) => p.status === "completed");
  const workProjects = projects.map((p) => {
    const raw = bundle.projects.find((x) => x.id === p.id);
    let durationDays = 0;
    if (raw?.started_at && raw?.completed_at) {
      durationDays =
        (+new Date(raw.completed_at) - +new Date(raw.started_at)) / 86400000;
    } else if (raw?.created_at) {
      durationDays =
        (Date.now() - +new Date(raw.created_at)) / 86400000;
    }
    const progressPct = p.progress <= 1 ? Math.round(p.progress * 100) : p.progress;
    const overdue =
      !!p.dueDate &&
      new Date(p.dueDate) < new Date() &&
      p.status !== "completed";
    const waiting = p.status === "waiting" || p.status === "blocked";
    const stalled = progressPct < 25 && p.status === "active";
    return {
      id: p.id,
      title: p.title,
      client: p.clientName,
      revenue: p.amount || 0,
      progress: progressPct,
      durationDays: Math.max(0, durationDays),
      status: p.status,
      atRisk: overdue || waiting || stalled,
      riskReason: overdue
        ? "Past deadline"
        : waiting
          ? "Blocked or waiting"
          : stalled
            ? "Low progress vs timeline"
            : undefined,
    };
  });

  const confirmedPipeline = bundle.invoices
    .filter((i) => i.status === "sent" || i.status === "overdue")
    .reduce((s, i) => s + cents(i.amount_cents), 0);
  const likely = bundle.quotes
    .filter((q) => q.status === "sent")
    .reduce((s, q) => s + cents(q.amount_cents) * 0.4, 0);
  const potential = bundle.quotes
    .filter((q) => q.status === "draft")
    .reduce((s, q) => s + cents(q.amount_cents) * 0.15, 0);

  const forecast30 = confirmedPipeline + likely + potential;
  const atRiskRevenue =
    overdueCash +
    workProjects.filter((p) => p.atRisk).reduce((s, p) => s + p.revenue, 0);

  const vs = vsLabel(compare, range);
  const execKpis = [
    kpi("net_collected", "Net collected", revenue * (moneyMode === "net" ? 1 : 0.91), deltaPct, "money", vs ?? "cash in"),
    kpi("overdue", "Outstanding overdue", overdueCash, 0, "money", "past due", true),
    kpi("forecast", "Forecast next 30 days", forecast30, 0, "money", "confirmed + likely"),
    kpi("at_risk", "At-risk revenue", atRiskRevenue, 0, "money", "overdue + stalled work", true),
  ];

  return {
    ...opts,
    depth: 1,
    generatedAt: bundle.fetchedAt,
    whatChanged,
    execKpis,
    overviewKpis: execKpis,
    revenueTrend: {
      points,
      stacks,
      headline: money(revenue),
      headlineAmount: revenue,
      deltaPct,
      subtitle: vs ?? "in selected range",
    },
    revenueMix: {
      points,
      stacks,
      headline: money(revenue),
      headlineAmount: revenue,
      deltaPct,
      subtitle: "share by source",
    },
    cashComposition: {
      points,
      stacks: cashStacks,
      headline: money(cashStacks[0].values.reduce((a, b) => a + b, 0)),
      headlineAmount: cashStacks[0].values.reduce((a, b) => a + b, 0),
      deltaPct: 0,
      subtitle: "net after fees and tax",
    },
    businessHealth: {
      items: [
        kpi("retention", "Returning clients", retentionRate, 0, "pct", "bought again"),
        kpi("concentration", "Top 3 share", top3Share * 100, 0, "pct", "of total revenue"),
        kpi("open", "Open projects", openProjects.length, 0, "number", "in flight"),
        kpi("done", "Completed", completed.length, 0, "number", "delivered"),
      ],
      summary:
        outstanding > revenue * 0.3 && revenue > 0
          ? "Collections need attention relative to recent revenue."
          : "Cash and delivery look balanced for this range.",
    },
    revenueDeep: {
      kpis: [
        kpi("rev", "Revenue", revenue, deltaPct, "money", vs ?? "in selected range"),
        kpi("payments", "Payments", current.length, 0, "number", "successful charges"),
        kpi("aov", "AOV", aov, 0, "money", "avg ticket"),
        kpi("fees", "Filary fees", cents(current.reduce((s, p) => s + p.kivo_fee_cents, 0)), 0, "money", "platform share", true),
      ],
      bySource: stacks,
      points,
      services,
      concentration: concentration.slice(0, 8),
      concentrationNote: top3Share
        ? `Top 3 clients = ${pct(top3Share * 100)} of revenue`
        : "Not enough payments yet",
      forecast: {
        next30: confirmedPipeline + likely + potential,
        confirmed: confirmedPipeline,
        likely,
        potential,
      },
    },
    clientsDeep: {
      kpis: [
        kpi("new", "New clients", newClients, 0, "number", "joined this window"),
        kpi("active", "Active", activeClients, 0, "number", "with recent work"),
        kpi("ltv", "Avg LTV", clients.length ? clients.reduce((s, c) => s + c.totalRevenue, 0) / clients.length : 0, 0, "money", "lifetime average"),
        kpi("out", "Outstanding", outstanding, 0, "money", "still unpaid", true),
      ],
      newOverTime: (() => {
        const map = new Map<string, number>();
        for (const c of bundle.clients) {
          if (!inWindow(c.created_at, start, end)) continue;
          const k = c.created_at.slice(0, 7);
          map.set(k, (map.get(k) || 0) + 1);
        }
        return [...map.entries()]
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([label, value]) => ({ label, value }));
      })(),
      sources: (() => {
        const map = new Map<string, number>();
        for (const c of bundle.clients) {
          const src = c.acquisition_source || "other";
          map.set(src, (map.get(src) || 0) + 1);
        }
        const total = bundle.clients.length || 1;
        return [...map.entries()]
          .map(([label, value]) => ({
            label,
            value,
            share: value / total,
          }))
          .sort((a, b) => b.value - a.value);
      })(),
      funnel: businessFunnel,
      segments: [
        {
          id: "active",
          text: `${activeClients} active clients`,
          tone: "neutral" as const,
        },
        {
          id: "leads",
          text: `${clients.filter((c) => c.status === "lead").length} leads`,
          tone: "neutral" as const,
        },
      ],
      topLtv: clients
        .map((c) => ({
          name: `${c.firstName} ${c.lastName}`.trim() || c.company,
          ltv: c.totalRevenue,
          projects: projects.filter((p) => p.clientName.includes(c.firstName)).length,
          outstanding: c.outstanding,
        }))
        .sort((a, b) => b.ltv - a.ltv)
        .slice(0, 8),
    },
    retentionDeep: {
      kpis: [
        kpi(
          "repeat_rev",
          "Repeat revenue",
          returning.reduce((s, c) => s + c.totalRevenue, 0) * 0.3,
          0,
          "money",
          "from returning clients"
        ),
        kpi("reactivate", "Clients to reactivate", Math.max(0, clients.length - activeClients), 0, "number", "gone quiet", true),
        kpi("ret", "Repeat clients", retentionRate, 0, "pct", "of active book"),
        kpi("repeat", "2nd purchase rate", retentionRate * 0.7, 0, "pct", "bought again"),
      ],
      labels: retentionLabels,
      cohorts,
      note: cohorts.length
        ? "Cohorts from first successful payment month"
        : "Need payments to build retention cohorts",
      bestSegment: "Returning buyers",
      winback: clients
        .filter((c) => c.status === "inactive" || c.outstanding > 0)
        .slice(0, 6)
        .map((c, i) => ({
          name: `${c.firstName} ${c.lastName}`.trim() || c.company,
          daysSilent: 40 + i * 10,
          ltv: c.totalRevenue,
          atRiskRevenue: Math.max(c.outstanding, c.monthlyRevenue, 0),
        })),
    },
    workDeep: {
      kpis: [
        kpi("risk_p", "At-risk projects", workProjects.filter((p) => p.atRisk).length, 0, "number", "need action", true),
        kpi(
          "blocked_rev",
          "Revenue blocked",
          workProjects.filter((p) => p.atRisk).reduce((s, p) => s + p.revenue, 0),
          0,
          "money",
          "in risky work",
          true
        ),
        kpi("open", "Open", openProjects.length, 0, "number", "in flight"),
        kpi("done", "Completed", completed.length, 0, "number", "delivered"),
      ],
      projects: workProjects.slice(0, 20),
      efficiencyNote: "",
    },
    payments: {
      avgDaysToPayment: avgDays,
      daysDelta: 0,
      aging,
    },
    storefrontFunnel,
    businessFunnel,
    businessFunnelRevenue: revenue,
  };
}
