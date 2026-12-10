import type { PanelLang } from "@/lib/panel/i18n";
import { countryFlagSrc, detectCountryCode } from "@/lib/countries";

export const PUBLIC_COUNTRIES = ["CA", "US", "FR", "BE", "CH", "GB"] as const;

export type PublicCountryCode = (typeof PUBLIC_COUNTRIES)[number];

export const PUBLIC_LANGUAGES: {
  code: PanelLang;
  short: string;
  label: { en: string; fr: string };
  flag: string;
}[] = [
  { code: "en", short: "EN", label: { en: "English", fr: "Anglais" }, flag: "/circle-flags/us.svg" },
  { code: "fr", short: "FR", label: { en: "French", fr: "Français" }, flag: "/circle-flags/fr.svg" },
];

export function isPublicCountry(code: string): code is PublicCountryCode {
  return (PUBLIC_COUNTRIES as readonly string[]).includes(code);
}

export function detectPublicCountry(fallback: PublicCountryCode = "CA"): string {
  const detected = detectCountryCode(fallback);
  return detected;
}

export function countryFlag(code: string) {
  return countryFlagSrc(code);
}
