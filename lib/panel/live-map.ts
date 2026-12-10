import type {
  ActivityItem,
  AttentionItem,
  PanelClient,
  ClientStatus,
  ProjectStatus,
  RevenuePeriod,
  WorkProject,
} from "@/lib/panel/demo";
import { computeChange, formatMoney } from "@/lib/panel/format";
import {
  buildHomeExtras,
  isDueInPeriod,
  type HomeSnapshot,
  type PaymentRecord,
} from "@/lib/panel/metrics";
import {
  paymentBucketIndex,
  periodBucketCount,
} from "@/lib/panel/period-axis";
import type {
  LivePaymentRow,
  LiveWorkspaceBundle,
} from "@/lib/panel/live-types";

function cents(n: number | null | undefined) {
  return (n || 0) / 100;
}

function money(n: number) {
  return formatMoney(n);
}

function periodStart(period: RevenuePeriod, now = new Date()): Date | null {
  const d = new Date(now);
  if (period === "ALL") return null;
  if (period === "1D") {
    d.setHours(0, 0, 0, 0);
    return d;
  }
  if (period === "1W") {
    d.setDate(d.getDate() - 7);
    return d;
  }
  if (period === "1M") {
    d.setMonth(d.getMonth() - 1);
    return d;
  }
  // 1Y
  d.setFullYear(d.getFullYear() - 1);
  return d;
}

function priorWindow(period: RevenuePeriod, now = new Date()) {
  const end = periodStart(period, now) || new Date(0);
  const start = periodStart(period, end) || new Date(0);
  return { start, end };
}

function clientName(c: { first_name: string; last_name: string }) {
  return `${c.first_name} ${c.last_name}`.trim() || "Client";
}

/** Revenue events: succeeded payments + paid invoices without a linked payment row. */
export function getEffectiveLivePayments(
  bundle: LiveWorkspaceBundle
): LivePaymentRow[] {
  const linkedInvoiceIds = new Set(
    bundle.payments
      .filter((p) => p.status === "succeeded" && p.invoice_id)
      .map((p) => p.invoice_id as string)
  );

  const fromPayments = bundle.payments.filter((p) => p.status === "succeeded");

  const fromPaidInvoices: LivePaymentRow[] = bundle.invoices
    .filter((inv) => inv.status === "paid" && !linkedInvoiceIds.has(inv.id))
    .map((inv) => ({
      id: `invoice-paid:${inv.id}`,
      client_id: inv.client_id,
      invoice_id: inv.id,
      project_id: null,
      amount_cents: inv.amount_cents,
      net_cents: inv.amount_cents,
      fee_cents: 0,
      kivo_fee_cents: 0,
      processing_fee_cents: 0,
      tax_cents: 0,
      tip_cents: 0,
      refunded_cents: 0,
      currency: "CAD",
      status: "succeeded",
      source: "invoice",
      method: "manual",
      received_at:
        inv.paid_at ||
        (inv.issued_at ? `${inv.issued_at}T12:00:00Z` : null) ||
        new Date().toISOString(),
    }));

  return [...fromPayments, ...fromPaidInvoices];
}

export function mapLiveClients(bundle: LiveWorkspaceBundle): PanelClient[] {
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const paidByClient = new Map<string, { month: number; total: number }>();
  for (const p of getEffectiveLivePayments(bundle)) {
    if (!p.client_id) continue;
    const cur = paidByClient.get(p.client_id) || { month: 0, total: 0 };
    const amt = cents(p.amount_cents);
    cur.total += amt;
    if (new Date(p.received_at) >= monthStart) cur.month += amt;
    paidByClient.set(p.client_id, cur);
  }

  const outstandingByClient = new Map<string, number>();
  for (const i of bundle.invoices) {
    if (i.status !== "sent" && i.status !== "overdue") continue;
    outstandingByClient.set(
      i.client_id,
      (outstandingByClient.get(i.client_id) || 0) + cents(i.amount_cents)
    );
  }

  return bundle.clients.map((c) => {
    const paid = paidByClient.get(c.id) || { month: 0, total: 0 };
    const status = (["active", "lead", "inactive"].includes(c.status)
      ? c.status
      : "lead") as ClientStatus;
    return {
      id: c.id,
      firstName: c.first_name,
      lastName: c.last_name,
      company: c.company || "",
      status,
      monthlyRevenue: paid.month,
      totalRevenue: paid.total,
      outstanding: outstandingByClient.get(c.id) || 0,
      markerColor: c.marker_color || undefined,
      markerHint: c.marker_hint || undefined,
      email: c.email || undefined,
      phone: c.phone || undefined,
      notes: c.notes || undefined,
      acquisitionSource: c.acquisition_source || undefined,
      createdAt: c.created_at || undefined,
    };
  });
}

export function mapLiveProjects(bundle: LiveWorkspaceBundle): WorkProject[] {
  return bundle.projects.map((p) => {
    const raw = p.clients;
    const c = Array.isArray(raw) ? raw[0] : raw;
    const name = c
      ? clientName(c) || c.company || "Client"
      : p.client_id
        ? "Client"
        : "No client";
    const status = (
      ["active", "upcoming", "completed", "waiting", "blocked"].includes(p.status)
        ? p.status
        : "upcoming"
    ) as ProjectStatus;
    return {
      id: p.id,
      title: p.title,
      clientName: name,
      clientId: p.client_id || undefined,
      progress: Number(p.progress) || 0,
      dueDate: p.due_date,
      amount: p.amount_cents != null ? cents(p.amount_cents) : undefined,
      status,
      waitingLabel: p.waiting_label || undefined,
    };
  });
}

export function mapLivePayments(bundle: LiveWorkspaceBundle): PaymentRecord[] {
  const clients = new Map(
    bundle.clients.map((c) => [c.id, clientName(c)])
  );
  const projects = new Map(bundle.projects.map((p) => [p.id, p.title]));
  const invoices = new Map(
    bundle.invoices.map((i) => [i.id, i.title || i.number || "Invoice"])
  );

  return getEffectiveLivePayments(bundle).map((p) => ({
      id: p.id,
      clientId: p.client_id || "",
      clientName: (p.client_id && clients.get(p.client_id)) || "Client",
      projectTitle:
        (p.project_id && projects.get(p.project_id)) ||
        (p.invoice_id && invoices.get(p.invoice_id)) ||
        p.source ||
        "Payment",
      amount: cents(p.amount_cents),
      feeRate:
        p.amount_cents > 0
          ? (p.kivo_fee_cents + p.fee_cents) / p.amount_cents
          : 0,
      paidAt: p.received_at,
      method: "card" as const,
    }));
}

export function mapLiveAttention(bundle: LiveWorkspaceBundle): AttentionItem[] {
  const items: AttentionItem[] = [];
  const overdue = bundle.invoices.filter((i) => i.status === "overdue");
  for (const inv of overdue.slice(0, 4)) {
    const client = bundle.clients.find((c) => c.id === inv.client_id);
    const amount = cents(inv.amount_cents);
    const daysLate = inv.due_date
      ? Math.max(
          0,
          Math.round(
            (Date.now() - new Date(inv.due_date).getTime()) / 86400000
          )
        )
      : 0;
    const name = client ? clientName(client) : inv.title;
    items.push({
      id: `overdue-${inv.id}`,
      label: "Invoice overdue",
      impact: `${money(amount)} overdue · ${daysLate} day${daysLate === 1 ? "" : "s"} late · ${name}`,
      amount,
      daysLate,
      clientName: name,
      clientEmail: client?.email || undefined,
      invoiceId: inv.id,
      href: `/dashboard/invoices/${inv.id}`,
      primaryCta: { label: "Remind", href: `/dashboard/invoices/${inv.id}` },
      secondaryCta: {
        label: "Open invoice",
        href: `/dashboard/invoices/${inv.id}`,
      },
    });
  }

  const soon = new Date();
  soon.setDate(soon.getDate() + 3);
  const expiring = bundle.quotes.filter((q) => {
    if (q.status !== "sent" || !q.expires_at) return false;
    const exp = new Date(q.expires_at);
    return exp <= soon && exp >= new Date();
  });
  for (const q of expiring.slice(0, 2)) {
    const amount = cents(q.amount_cents);
    items.push({
      id: `quote-${q.id}`,
      label: "Quote expiring",
      impact: `${money(amount)} at risk · ${q.title || "Quote"}`,
      amount,
      href: "/dashboard/quotes",
      primaryCta: {
        label: "Follow up",
        href: q.client_id ? `/dashboard/clients/${q.client_id}` : "/dashboard/quotes",
      },
      secondaryCta: { label: "Open quote", href: "/dashboard/quotes" },
    });
  }

  const waiting = bundle.projects.filter((p) => p.status === "waiting");
  if (waiting.length) {
    items.push({
      id: "waiting",
      label: `${waiting.length} project${waiting.length > 1 ? "s" : ""} waiting`,
      impact: waiting[0].waiting_label || waiting[0].title,
      href: "/dashboard/work",
      primaryCta: { label: "Review", href: "/dashboard/work" },
      secondaryCta: { label: "Open project", href: "/dashboard/work" },
    });
  }

  return items.slice(0, 5);
}

export function mapLiveActivity(bundle: LiveWorkspaceBundle): ActivityItem[] {
  if (bundle.activities.length) {
    return bundle.activities.slice(0, 10).map((a) => ({
      id: a.id,
      title: a.title,
      subtitle: a.detail || relativeTime(a.created_at),
    }));
  }

  // Fallback from recent payments
  return mapLivePayments(bundle)
    .slice(0, 8)
    .map((p) => ({
      id: p.id,
      title: "Payment received",
      subtitle: `${formatCad(p.amount)} from ${p.clientName} · ${relativeTime(p.paidAt)}`,
    }));
}

function formatCad(n: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(n);
}

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return "Just now";
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return "Yesterday";
  return `${d}d ago`;
}

function seriesFromPayments(
  payments: { amount: number; paidAt: string }[],
  period: RevenuePeriod
): number[] {
  const count = periodBucketCount(period);
  const arr = Array.from({ length: count }, () => 0);
  const now = new Date();
  for (const payment of payments) {
    const index = paymentBucketIndex(new Date(payment.paidAt), period, now);
    if (index == null) continue;
    arr[index] = (arr[index] ?? 0) + payment.amount;
  }
  return arr;
}

export function buildLiveHomeSnapshot(
  bundle: LiveWorkspaceBundle,
  period: RevenuePeriod = "1M"
): HomeSnapshot {
  const clients = mapLiveClients(bundle);
  const projects = mapLiveProjects(bundle);
  const payments = mapLivePayments(bundle);

  const start = periodStart(period);
  const { start: priorStart, end: priorEnd } = priorWindow(period);

  const inRange = (iso: string, from: Date | null, to?: Date) => {
    const t = new Date(iso);
    if (from && t < from) return false;
    if (to && t >= to) return false;
    return true;
  };

  const periodRevenue = payments
    .filter((p) => inRange(p.paidAt, start))
    .reduce((s, p) => s + p.amount, 0);
  const previousRevenue = payments
    .filter((p) => inRange(p.paidAt, priorStart, priorEnd))
    .reduce((s, p) => s + p.amount, 0);

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const monthRevenue = payments
    .filter((p) => new Date(p.paidAt) >= monthStart)
    .reduce((s, p) => s + p.amount, 0);
  const totalRevenue = payments.reduce((s, p) => s + p.amount, 0);
  const outstanding = clients.reduce((s, c) => s + c.outstanding, 0);

  const displayRevenue = period === "1M" ? monthRevenue || periodRevenue : periodRevenue;

  const extras = buildHomeExtras(
    clients,
    projects,
    payments,
    displayRevenue,
    outstanding,
    period
  );

  return {
    monthRevenue: displayRevenue,
    monthPrevious: previousRevenue,
    monthChange: computeChange(displayRevenue, previousRevenue),
    totalRevenue,
    outstanding,
    activeClients: clients.filter((c) => c.status === "active").length,
    openProjects: projects.filter(
      (p) =>
        p.status === "active" || p.status === "waiting" || p.status === "blocked"
    ).length,
    series: seriesFromPayments(payments, period),
    attention: mapLiveAttention(bundle),
    activity: mapLiveActivity(bundle),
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
    source: "live",
    ...extras,
  };
}
