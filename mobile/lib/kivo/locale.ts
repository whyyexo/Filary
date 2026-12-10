import {
  getDeviceCurrencyCode,
  getDeviceLocaleTag,
  getDeviceRegionCode,
} from '@/lib/kivo/device-locale';

export { getDeviceCurrencyCode, getDeviceLocaleTag };

export function formatCurrency(amount: number, currency = getDeviceCurrencyCode()) {
  const locale = getDeviceLocaleTag();
  const currencyCode = currency.toUpperCase();
  const amountFormatted = formatMoneyAmount(amount);
  const formatted = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);

  return {
    formatted,
    currencyCode,
    display: `${currencyCode} ${amountFormatted}`,
    ...getCurrencySymbolInfo(currency),
  };
}

export type CurrencySymbolInfo = {
  symbol: string;
  position: 'prefix' | 'suffix';
};

const CURRENCY_SYMBOL_FALLBACK: Record<string, string> = {
  CAD: '$',
  USD: '$',
  EUR: '€',
  GBP: '£',
  CHF: 'CHF',
  JPY: '¥',
  AUD: '$',
  NZD: '$',
};

function parseSymbolFromFormatted(
  formatted: string,
  currency: string
): CurrencySymbolInfo {
  const code = currency.toUpperCase();
  const fallback = CURRENCY_SYMBOL_FALLBACK[code] ?? code;

  const prefix = formatted.match(/^[^\d\s]+/)?.[0]?.trim() ?? '';
  const suffix = formatted.match(/[^\d\s]+$/)?.[0]?.trim() ?? '';

  if (prefix) {
    const symbol = prefix.length > 2 ? fallback : prefix;
    return { symbol, position: 'prefix' };
  }
  if (suffix) {
    const symbol = suffix.length > 2 ? fallback : suffix;
    return { symbol, position: 'suffix' };
  }

  return {
    symbol: fallback,
    position: 'prefix',
  };
}

export function getCurrencySymbolInfo(
  currency = getDeviceCurrencyCode()
): CurrencySymbolInfo {
  const locale = getDeviceLocaleTag();
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  if (typeof formatter.formatToParts === 'function') {
    const parts = formatter.formatToParts(1234);
    const symbol = parts.find((part) => part.type === 'currency')?.value;
    const integerIndex = parts.findIndex((part) => part.type === 'integer');
    const symbolIndex = parts.findIndex((part) => part.type === 'currency');

    if (symbol && integerIndex >= 0 && symbolIndex >= 0) {
      return {
        symbol,
        position: symbolIndex < integerIndex ? 'prefix' : 'suffix',
      };
    }
  }

  return parseSymbolFromFormatted(formatter.format(1234), currency);
}

/** `40 000 $CA` — grouped amount, then `$` + device region. */
export function formatRegionMoney(amount: number) {
  const region = getDeviceRegionCode() ?? 'US';
  const negative = amount < 0;
  const rounded = Math.round(Math.abs(amount));
  const grouped = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return {
    sign: negative ? '-' : '',
    grouped,
    mark: '$',
    region,
    suffix: `$${region}`,
    label: `${negative ? '-' : ''}${grouped} $${region}`,
  };
}

export function formatMoneyAmount(amount: number) {
  const locale = getDeviceLocaleTag();
  return new Intl.NumberFormat(locale, {
    style: 'decimal',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercent(value: number) {
  const locale = getDeviceLocaleTag();
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  }).format(value / 100);
}
