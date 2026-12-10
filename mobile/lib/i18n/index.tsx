import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type PropsWithChildren,
} from 'react';

import { getDeviceLanguageCode } from '@/lib/kivo/device-locale';

import {
  translations,
  type LocaleCode,
  type TranslationKeys,
} from './translations';

const SUPPORTED = Object.keys(translations) as LocaleCode[];

function resolveLocale(code: string | undefined): LocaleCode {
  if (!code) return 'en';
  const base = code.split('-')[0]?.toLowerCase() as LocaleCode;
  if (SUPPORTED.includes(base)) return base;
  if (base === 'zh') return 'zh';
  return 'en';
}

function getDeviceLocale(): LocaleCode {
  return resolveLocale(getDeviceLanguageCode());
}

type I18nContextValue = {
  locale: LocaleCode;
  t: TranslationKeys;
  greeting: string;
};

const I18nContext = createContext<I18nContextValue>({
  locale: 'en',
  t: translations.en,
  greeting: translations.en.greeting.afternoon,
});

export function getGreetingForHour(
  hour: number,
  t: TranslationKeys['greeting']
): string {
  if (hour >= 5 && hour < 12) return t.morning;
  if (hour >= 12 && hour < 18) return t.afternoon;
  if (hour >= 18 && hour < 22) return t.evening;
  return t.night;
}

export function I18nProvider({ children }: PropsWithChildren) {
  const locale = getDeviceLocale();
  const t = translations[locale];

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    return getGreetingForHour(hour, t.greeting);
  }, [t]);

  const value = useMemo(
    () => ({ locale, t, greeting }),
    [locale, t, greeting]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

export function useGreeting() {
  const { greeting } = useI18n();
  const refresh = useCallback(() => {
    const hour = new Date().getHours();
    return getGreetingForHour(hour, translations[getDeviceLocale()].greeting);
  }, []);
  return { greeting, refresh };
}
