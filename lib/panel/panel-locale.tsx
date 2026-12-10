"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { detectPublicCountry } from "@/lib/locale/public-locale";
import { translate, type PanelLang } from "@/lib/panel/i18n";

export type { PanelLang };

const STORAGE_KEY = "kivo_panel_lang";
const COUNTRY_KEY = "kivo_panel_country";

type LocaleContextValue = {
  lang: PanelLang;
  setLang: (lang: PanelLang) => void;
  country: string;
  setCountry: (country: string) => void;
  ready: boolean;
  t: (key: string, vars?: Record<string, string | number>) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

function detectLang(): PanelLang {
  if (typeof navigator === "undefined") return "en";
  const tag = (navigator.language || "en").toLowerCase();
  return tag.startsWith("fr") ? "fr" : "en";
}

export function PanelLocaleProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<PanelLang>("en");
  const [country, setCountryState] = useState("CA");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let next: PanelLang = detectLang();
    let nextCountry = detectPublicCountry("CA");
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === "en" || raw === "fr") next = raw;
      const storedCountry = localStorage.getItem(COUNTRY_KEY);
      if (storedCountry) nextCountry = storedCountry;
    } catch {
      // ignore
    }
    setLangState(next);
    setCountryState(nextCountry);
    document.documentElement.lang = next;
    setReady(true);
  }, []);

  const setLang = useCallback((next: PanelLang) => {
    setLangState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const setCountry = useCallback((next: string) => {
    const code = next.trim().toUpperCase();
    if (!code) return;
    setCountryState(code);
    try {
      localStorage.setItem(COUNTRY_KEY, code);
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) =>
      translate(lang, key, vars),
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, country, setCountry, ready, t }),
    [lang, setLang, country, setCountry, ready, t]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function usePanelLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("usePanelLocale must be used within PanelLocaleProvider");
  }
  return ctx;
}
