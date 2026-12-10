import type { LocaleCode } from '@/lib/i18n/translations';
import type { RevenuePeriod } from '@/lib/kivo/revenue-periods';

type PeriodCopy = {
  label: string;
  vs: string;
};

const EN: Record<RevenuePeriod, PeriodCopy> = {
  '1D': { label: 'Today', vs: 'vs yesterday' },
  '1W': { label: 'This week', vs: 'vs last week' },
  '1M': { label: 'This month', vs: 'vs last month' },
  '1Y': { label: 'This year', vs: 'vs last year' },
  ALL: { label: 'All time', vs: 'vs prior period' },
};

const FR: Record<RevenuePeriod, PeriodCopy> = {
  '1D': { label: "Aujourd'hui", vs: 'vs hier' },
  '1W': { label: 'Cette semaine', vs: 'vs semaine dernière' },
  '1M': { label: 'Ce mois-ci', vs: 'vs mois dernier' },
  '1Y': { label: 'Cette année', vs: 'vs année dernière' },
  ALL: { label: 'Depuis le début', vs: 'vs période précédente' },
};

export function getPeriodCopy(
  period: RevenuePeriod,
  locale: LocaleCode
): PeriodCopy {
  if (locale === 'fr') return FR[period];
  return EN[period];
}
