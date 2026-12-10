import { NativeModules, Platform } from 'react-native';

const REGION_CURRENCY: Record<string, string> = {
  US: 'USD',
  CA: 'CAD',
  GB: 'GBP',
  FR: 'EUR',
  DE: 'EUR',
  ES: 'EUR',
  IT: 'EUR',
  PT: 'EUR',
  NL: 'EUR',
  BE: 'EUR',
  CH: 'CHF',
  JP: 'JPY',
  CN: 'CNY',
  KR: 'KRW',
  AU: 'AUD',
  NZ: 'NZD',
  MX: 'MXN',
  BR: 'BRL',
  IN: 'INR',
  AE: 'AED',
  SA: 'SAR',
  SE: 'SEK',
  NO: 'NOK',
  DK: 'DKK',
  PL: 'PLN',
  TR: 'TRY',
  RU: 'RUB',
  ZA: 'ZAR',
  SG: 'SGD',
  HK: 'HKD',
};

function readIntlLocaleTag(): string {
  return Intl.DateTimeFormat().resolvedOptions().locale ?? 'en-US';
}

function readNativeLocaleTag(): string | null {
  if (Platform.OS === 'ios') {
    const settings = NativeModules.SettingsManager?.settings as
      | { AppleLocale?: string; AppleLanguages?: string[] }
      | undefined;
    const apple = settings?.AppleLocale ?? settings?.AppleLanguages?.[0];
    if (typeof apple === 'string') return apple.replace(/_/g, '-');
  }

  if (Platform.OS === 'android') {
    const locale = NativeModules.I18nManager?.localeIdentifier as string | undefined;
    if (locale) return locale.replace(/_/g, '-');
  }

  return null;
}

export function getDeviceLocaleTag(): string {
  return readNativeLocaleTag() ?? readIntlLocaleTag();
}

export function getDeviceLanguageCode(): string {
  return getDeviceLocaleTag().split(/[-_]/)[0]?.toLowerCase() ?? 'en';
}

export function getDeviceRegionCode(): string | undefined {
  const fromTag = getDeviceLocaleTag().split(/[-_]/)[1];
  return fromTag?.toUpperCase();
}

export function getDeviceCurrencyCode(): string {
  const region = getDeviceRegionCode();
  if (region && REGION_CURRENCY[region]) return REGION_CURRENCY[region];
  return 'USD';
}
