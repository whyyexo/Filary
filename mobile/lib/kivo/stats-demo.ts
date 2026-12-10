/** Demo Stats — miroir léger de `lib/panel/analytics` Overview. */

export const CHART_COLORS = {
  blue: '#60A5FA',
  green: '#4ADE80',
  purple: '#C084FC',
  yellow: '#FACC15',
  cyan: '#22D3EE',
  rose: '#FB7185',
  orange: '#FB923C',
  apple: '#E8C56A',
} as const;

export type StatsTabId = 'overview' | 'revenue' | 'clients' | 'work';

export type StatsKpi = {
  id: string;
  label: string;
  value: number;
  format: 'money' | 'number';
  deltaPct: number;
  hint: string;
  lowerIsBetter?: boolean;
};

export type StatsInsight = {
  id: string;
  text: string;
  impact: string;
  tone: 'up' | 'down' | 'warn' | 'neutral';
};

export type StackSeries = {
  key: string;
  label: string;
  color: string;
  values: number[];
};

export type AgingRow = { bucket: string; count: string; amount: number };
export type ConcentrationRow = { name: string; share: number; amount: number };
export type Forecast = {
  next30: number;
  confirmed: number;
  likely: number;
  potential: number;
};

const LABELS_30D = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'];

export function getStatsDemo() {
  const invoices = [3200, 4100, 3800, 5200, 4900, 6100];
  const projects = [1800, 2200, 2600, 2400, 3100, 2800];
  const retainers = [1200, 1200, 1200, 1400, 1400, 1600];
  const storefront = [400, 620, 510, 780, 640, 890];
  const other = [200, 180, 240, 160, 220, 190];

  const stacks: StackSeries[] = [
    { key: 'invoices', label: 'Invoices', color: CHART_COLORS.blue, values: invoices },
    { key: 'projects', label: 'Projects', color: CHART_COLORS.purple, values: projects },
    { key: 'retainers', label: 'Retainers', color: CHART_COLORS.yellow, values: retainers },
    { key: 'storefront', label: 'Storefront', color: CHART_COLORS.green, values: storefront },
    { key: 'other', label: 'Other', color: CHART_COLORS.orange, values: other },
  ];

  const totals = LABELS_30D.map((_, i) =>
    stacks.reduce((sum, s) => sum + (s.values[i] ?? 0), 0)
  );
  const headlineAmount = totals.reduce((a, b) => a + b, 0);

  const execKpis: StatsKpi[] = [
    {
      id: 'net_collected',
      label: 'Net collected',
      value: 18420,
      format: 'money',
      deltaPct: 12.4,
      hint: 'cash in',
    },
    {
      id: 'overdue',
      label: 'Outstanding overdue',
      value: 2230,
      format: 'money',
      deltaPct: -8.2,
      hint: 'past due',
      lowerIsBetter: true,
    },
    {
      id: 'forecast',
      label: 'Forecast next 30 days',
      value: 16400,
      format: 'money',
      deltaPct: 8,
      hint: 'confirmed + likely',
    },
    {
      id: 'at_risk',
      label: 'At-risk revenue',
      value: 3180,
      format: 'money',
      deltaPct: 12,
      hint: 'overdue + stalled work',
      lowerIsBetter: true,
    },
  ];

  const whatChanged: StatsInsight[] = [
    {
      id: 'overdue',
      text: '2 invoices past due',
      impact: '$2,230 tied up — Olivia Martin & Alex Morgan',
      tone: 'down',
    },
    {
      id: 'winback',
      text: 'Emma Wilson and Folio have gone quiet',
      impact: 'Prior revenue may return with a light winback',
      tone: 'warn',
    },
    {
      id: 'rev',
      text: 'Revenue up 12.4% this period',
      impact: 'Mainly driven by higher-value projects',
      tone: 'up',
    },
  ];

  const aging: AgingRow[] = [
    { bucket: 'Current', count: '3', amount: 1840 },
    { bucket: '1–7 days', count: '2', amount: 1250 },
    { bucket: '8–30 days', count: '1', amount: 980 },
    { bucket: '31–60 days', count: '1', amount: 660 },
    { bucket: '60+ days', count: '0', amount: 0 },
  ];

  const forecast: Forecast = {
    next30: 16400,
    confirmed: 8200,
    likely: 5400,
    potential: 2800,
  };

  const concentration: ConcentrationRow[] = [
    { name: 'Olivia Martin', share: 0.28, amount: 4820 },
    { name: 'John Smith', share: 0.19, amount: 2450 },
    { name: 'Sarah Chen', share: 0.14, amount: 1890 },
  ];

  const revenueKpis: StatsKpi[] = [
    {
      id: 'gross',
      label: 'Gross revenue',
      value: headlineAmount,
      format: 'money',
      deltaPct: 14.1,
      hint: 'selected range',
    },
    {
      id: 'net',
      label: 'Net to you',
      value: Math.round(headlineAmount * 0.961),
      format: 'money',
      deltaPct: 13.2,
      hint: 'after fees',
    },
    {
      id: 'collected',
      label: 'Collected',
      value: 18420,
      format: 'money',
      deltaPct: 9.8,
      hint: 'cash in',
    },
    {
      id: 'out',
      label: 'Outstanding',
      value: 4730,
      format: 'money',
      deltaPct: -5.4,
      hint: 'unpaid',
      lowerIsBetter: true,
    },
  ];

  return {
    labels: LABELS_30D,
    stacks,
    totals,
    headlineAmount,
    deltaPct: 12.4,
    execKpis,
    revenueKpis,
    whatChanged,
    aging,
    forecast,
    concentration,
  };
}

export type StatsDemo = ReturnType<typeof getStatsDemo>;

export type StatsMetricId = 'revenue' | 'clients' | 'work' | 'cash';
export type StatsRangeId = '7d' | '30d' | '90d' | '12m';

export const STATS_METRICS: { id: StatsMetricId; label: string }[] = [
  { id: 'revenue', label: 'Revenue' },
  { id: 'clients', label: 'Clients' },
  { id: 'work', label: 'Work' },
  { id: 'cash', label: 'Cash' },
];

export const STATS_RANGES: { id: StatsRangeId; label: string }[] = [
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: '90d', label: '90 days' },
  { id: '12m', label: '12 months' },
];

const RANGE_SCALE: Record<StatsRangeId, number> = {
  '7d': 0.28,
  '30d': 1,
  '90d': 2.35,
  '12m': 7.4,
};

/** 7 jours = 1 jour, 30 jours = chaque jour, 90 jours = chaque jour, 12 mois = chaque mois. */
const RANGE_POINTS: Record<StatsRangeId, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  '12m': 12,
};

function scale(values: number[], factor: number) {
  return values.map((v) => Math.round(v * factor));
}

function fit(values: number[], length: number) {
  if (values.length === length) return values;
  return Array.from({ length }, (_, i) => {
    const t = (i / Math.max(length - 1, 1)) * (values.length - 1);
    const lo = Math.floor(t);
    const hi = Math.min(values.length - 1, lo + 1);
    const f = t - lo;
    return Math.round(values[lo] * (1 - f) + values[hi] * f);
  });
}

export function getStatsPage(metric: StatsMetricId, range: StatsRangeId) {
  const base = getStatsDemo();
  const factor = RANGE_SCALE[range];
  const pointCount = RANGE_POINTS[range];
  const n = pointCount;
  const labels = Array.from({ length: n }, (_, index) => String(index));

  const revenueStacks: StackSeries[] = base.stacks.map((s) => ({
    ...s,
    values: scale(fit(s.values, n), factor),
  }));

  const clientBase = [18, 19, 21, 20, 23, 24, 26, 25, 28, 29, 31, 33];
  const workBase = [4, 6, 5, 8, 7, 9, 11, 8, 10, 12, 9, 13];
  const cashIn = [2100, 1800, 4200, 3100, 5600, 2400, 3900, 6100, 2800, 4500, 5200, 6800];
  const cashOut = [400, 620, 280, 900, 1100, 350, 740, 480, 860, 520, 300, 640];

  const single = (key: string, label: string, color: string, values: number[]): StackSeries[] => [
    { key, label, color, values: scale(fit(values, n), factor) },
  ];

  const stacks =
    metric === 'clients'
      ? single('clients', 'Active clients', CHART_COLORS.apple, clientBase)
      : metric === 'work'
        ? single('projects', 'Projects shipped', CHART_COLORS.purple, workBase)
        : metric === 'cash'
          ? [
              {
                key: 'collected',
                label: 'Collected',
                color: CHART_COLORS.green,
                values: scale(fit(cashIn, n), factor),
              },
              {
                key: 'outstanding',
                label: 'Outstanding',
                color: CHART_COLORS.rose,
                values: scale(fit(cashOut, n), factor),
              },
            ]
          : revenueStacks;

  const detailed =
    range === '12m'
      ? stacks
      : stacks.map((series) => ({
          ...series,
          values: series.values.map((value, index) => {
            const swing = ((index * 13) % 7) - 3;
            return Math.max(0, Math.round(value * (1 + swing * 0.02)));
          }),
        }));

  const shapeTotals = labels.map((_, i) =>
    detailed.reduce((sum, s) => sum + (s.values[i] ?? 0), 0)
  );
  const shapeSum = shapeTotals.reduce((sum, value) => sum + value, 0) || 1;
  const periodTotal = Math.round(
    base.stacks.reduce(
      (sum, series) => sum + series.values.reduce((acc, value) => acc + value, 0),
      0
    ) * factor
  );
  const share = periodTotal / shapeSum;
  const normalized = detailed.map((series) => ({
    ...series,
    values: series.values.map((value) => Math.max(0, Math.round(value * share))),
  }));
  const totals = labels.map((_, i) =>
    normalized.reduce((sum, s) => sum + (s.values[i] ?? 0), 0)
  );
  const headline =
    metric === 'clients'
      ? Math.round(33 * (range === '7d' ? 0.85 : range === '12m' ? 1.4 : 1))
      : metric === 'work'
        ? Math.round(18 * factor)
        : Math.round(totals.reduce((a, b) => a + b, 0));

  const money = metric !== 'clients' && metric !== 'work';
  const delta =
    metric === 'clients' ? 8.6 : metric === 'work' ? 11.2 : metric === 'cash' ? 9.4 : 12.4;

  const secondary = [
    {
      id: 'collected',
      title: 'Collected',
      value: Math.round(18420 * factor),
      format: 'money' as const,
      delta: 9.8,
      stacks: single('c', 'Collected', CHART_COLORS.green, cashIn),
    },
    {
      id: 'pipeline',
      title: metric === 'clients' ? 'New clients' : 'Pipeline',
      value: metric === 'clients' ? Math.round(6 * Math.max(factor, 1)) : Math.round(16400 * factor),
      format: metric === 'clients' ? ('number' as const) : ('money' as const),
      delta: 6.1,
      stacks: single('p', 'Pipeline', CHART_COLORS.cyan, [1200, 1800, 1600, 2400, 2100, 2800, 2600, 3100, 2900, 3400, 3600, 4100]),
    },
  ];

  return {
    labels,
    stacks: normalized,
    headline,
    money,
    delta,
    subtitle:
      metric === 'clients'
        ? 'active this period'
        : metric === 'work'
          ? 'projects shipped'
          : metric === 'cash'
            ? 'cash movement'
            : 'vs previous period',
    secondary,
    kpis: (metric === 'revenue' ? base.revenueKpis : base.execKpis).map((kpi) => ({
      ...kpi,
      value: kpi.format === 'money' ? Math.round(kpi.value * factor) : kpi.value,
    })),
    whatChanged: base.whatChanged,
    concentration: base.concentration.map((row) => ({
      ...row,
      amount: Math.round(row.amount * factor),
    })),
    aging: base.aging.map((row) => ({
      ...row,
      amount: Math.round(row.amount * factor),
    })),
  };
}
