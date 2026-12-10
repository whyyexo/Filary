export type CurrencyFlagKey = 'CA' | 'US' | 'EU' | 'GB' | 'CH' | 'generic';

const CURRENCY_FLAG: Record<string, CurrencyFlagKey> = {
  CAD: 'CA',
  USD: 'US',
  EUR: 'EU',
  GBP: 'GB',
  CHF: 'CH',
};

export function getCurrencyFlagKey(currencyCode: string): CurrencyFlagKey {
  return CURRENCY_FLAG[currencyCode.toUpperCase()] ?? 'generic';
}
