export type RevenuePeriod = '1D' | '1W' | '1M' | '1Y' | 'ALL';

export const REVENUE_PERIODS: RevenuePeriod[] = ['1D', '1W', '1M', '1Y', 'ALL'];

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

/** Aligné `lib/panel/demo.ts` — cash collecté, séries non linéaires. */
export const DEMO_BY_PERIOD: Record<RevenuePeriod, DemoRevenue> = {
  '1D': {
    amount: 2200,
    previousAmount: 0,
    series: [0, 0, 0, 0, 0, 0, 0, 0, 2200, 2200, 2200, 2200, 2200, 2200],
  },
  '1W': {
    amount: 4000,
    previousAmount: 7200,
    series: [0, 1800, 4000, 4000, 4000, 4000, 4000],
  },
  '1M': {
    amount: 22600,
    previousAmount: 17000,
    series: [
      2400, 2400, 11400, 11400, 11400, 11400, 18600, 18600, 18600, 18600, 20400,
      22600,
    ],
  },
  '1Y': {
    amount: 147400,
    previousAmount: 118200,
    series: [
      9800, 21000, 35800, 51400, 69800, 83000, 107800, 124800, 147400, 147400,
      147400, 147400,
    ],
  },
  ALL: {
    amount: 242800,
    previousAmount: 190000,
    series: [
      18000, 34000, 52000, 72000, 88000, 108000, 128000, 154000, 178000, 201000,
      226000, 242800,
    ],
  },
};

export function getRevenueForPeriod(
  demoEnabled: boolean,
  period: RevenuePeriod
): DemoRevenue {
  if (!demoEnabled) return EMPTY_REVENUE;
  return DEMO_BY_PERIOD[period];
}
