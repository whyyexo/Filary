/**
 * Panel demo types + helpers.
 * Seed datasets are omitted from the public portfolio tree (SOURCE_AVAILABLE.md).
 */

export type RevenuePeriod = "1D" | "1W" | "1M" | "1Y" | "ALL";

export const REVENUE_PERIODS: RevenuePeriod[] = ["1D", "1W", "1M", "1Y", "ALL"];

export type DemoRevenue = {
  amount: number;
  previousAmount: number;
  series: number[];
};

export const EMPTY_REVENUE: DemoRevenue = {
  amount: 0,
  previousAmount: 0,
  series: [],
};

/** Seed revenue series omitted from public source. */
export const DEMO_BY_PERIOD: Record<RevenuePeriod, DemoRevenue> = {
  "1D": EMPTY_REVENUE,
  "1W": EMPTY_REVENUE,
  "1M": EMPTY_REVENUE,
  "1Y": EMPTY_REVENUE,
  ALL: EMPTY_REVENUE,
};

export function getRevenueForPeriod(
  demoEnabled: boolean,
  period: RevenuePeriod,
): DemoRevenue {
  if (!demoEnabled) return EMPTY_REVENUE;
  return DEMO_BY_PERIOD[period];
}

export type AttentionItem = {
  id: string;
  label: string;
  detail?: string;
  impact?: string;
  amount?: number;
  daysLate?: number;
  clientName?: string;
  clientEmail?: string;
  invoiceId?: string;
  href?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
};

export type ActivityItem = {
  id: string;
  title: string;
  subtitle?: string;
};

/** Seed attention / activity omitted from public source. */
export const DEMO_ATTENTION: AttentionItem[] = [];
export const DEMO_ACTIVITY: ActivityItem[] = [];

export function getHomeAttention(demoEnabled: boolean): AttentionItem[] {
  return demoEnabled ? DEMO_ATTENTION : [];
}

export function getHomeActivity(demoEnabled: boolean): ActivityItem[] {
  return demoEnabled ? DEMO_ACTIVITY : [];
}

export type ClientStatus = "active" | "lead" | "inactive";

export type PanelClient = {
  id: string;
  firstName: string;
  lastName: string;
  company: string;
  status: ClientStatus;
  monthlyRevenue: number;
  totalRevenue: number;
  outstanding: number;
  markerColor?: string;
  markerHint?: string;
  email?: string;
  phone?: string;
  notes?: string;
  acquisitionSource?: string;
  createdAt?: string;
};

/** Seed clients omitted from public source. */
export const DEMO_CLIENTS: PanelClient[] = [];

export function getClients(demoEnabled: boolean): PanelClient[] {
  if (!demoEnabled) return [];
  return DEMO_CLIENTS;
}

export function getClientInitials(client: PanelClient): string {
  const a = client.firstName[0] ?? "";
  const b = client.lastName[0] ?? "";
  const initials = `${a}${b}`.toUpperCase();
  if (initials) return initials;
  return (client.company[0] ?? "C").toUpperCase();
}

export function getClientDisplayName(client: PanelClient): string {
  const name = `${client.firstName} ${client.lastName}`.trim();
  return name || client.company || "Client";
}

export function getClientsSummary(clients: PanelClient[]) {
  const active = clients.filter((c) => c.status === "active");
  const leads = clients.filter((c) => c.status === "lead");
  const inactive = clients.filter((c) => c.status === "inactive");
  const withOutstanding = clients.filter((c) => c.outstanding > 0);
  return {
    totalCount: clients.length,
    activeCount: active.length,
    leadCount: leads.length,
    inactiveCount: inactive.length,
    monthlyTotal: active.reduce((sum, c) => sum + c.monthlyRevenue, 0),
    outstandingTotal: clients.reduce((sum, c) => sum + c.outstanding, 0),
    outstandingCount: withOutstanding.length,
  };
}

export type ClientFilter = "all" | "balances" | "active" | "leads" | "inactive";

function foldAccents(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function filterClients(
  clients: PanelClient[],
  filter: ClientFilter,
  query: string,
): PanelClient[] {
  let result = clients;
  if (filter === "active") result = result.filter((c) => c.status === "active");
  else if (filter === "leads") result = result.filter((c) => c.status === "lead");
  else if (filter === "inactive")
    result = result.filter((c) => c.status === "inactive");
  else if (filter === "balances")
    result = result.filter((c) => c.outstanding > 0);

  const q = foldAccents(query.trim());
  if (q) {
    result = result.filter((c) =>
      foldAccents(
        `${c.firstName} ${c.lastName} ${c.company} ${c.email || ""}`,
      ).includes(q),
    );
  }
  return result;
}

export type WorkTab = "active" | "upcoming" | "completed";
export type ProjectStatus =
  | "active"
  | "upcoming"
  | "completed"
  | "waiting"
  | "blocked";

export type WorkProject = {
  id: string;
  title: string;
  clientName: string;
  clientId?: string;
  progress: number;
  dueDate: string | null;
  amount?: number;
  status: ProjectStatus;
  waitingLabel?: string;
};

/** Seed projects omitted from public source. */
export const DEMO_PROJECTS: WorkProject[] = [];

export function getWorkProjects(demoEnabled: boolean): WorkProject[] {
  return demoEnabled ? DEMO_PROJECTS : [];
}

export function filterProjectsByTab(
  projects: WorkProject[],
  tab: WorkTab,
): WorkProject[] {
  if (tab === "active") {
    return projects.filter(
      (p) =>
        p.status === "active" || p.status === "waiting" || p.status === "blocked",
    );
  }
  if (tab === "upcoming") {
    return projects.filter((p) => p.status === "upcoming");
  }
  return projects.filter((p) => p.status === "completed");
}

export function filterProjectsByQuery(
  projects: WorkProject[],
  query: string,
): WorkProject[] {
  const q = query.trim().toLowerCase();
  if (!q) return projects;
  return projects.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.clientName.toLowerCase().includes(q),
  );
}

export const PANEL_USER = {
  displayName: "Alex",
  fullName: "Alex Martin",
  businessName: "Alex Studio",
  initials: "AB",
};

export function getPeriodLabel(period: RevenuePeriod): string {
  switch (period) {
    case "1D":
      return "Today";
    case "1W":
      return "This week";
    case "1M":
      return "This month";
    case "1Y":
      return "This year";
    case "ALL":
      return "All time";
  }
}

export function getPeriodVsLabel(period: RevenuePeriod): string {
  switch (period) {
    case "1D":
      return "vs yesterday";
    case "1W":
      return "vs last week";
    case "1M":
      return "vs last month";
    case "1Y":
      return "vs last year";
    case "ALL":
      return "vs prior period";
  }
}
