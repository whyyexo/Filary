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

const STORAGE_KEY = "kivo_panel_theme";

export type PanelThemePreference = "light" | "dark" | "system";
export type PanelTheme = "light" | "dark";

type ThemeContextValue = {
  /** Resolved theme actually applied */
  theme: PanelTheme;
  /** User preference including system */
  preference: PanelThemePreference;
  setPreference: (preference: PanelThemePreference) => void;
  /** @deprecated use setPreference — kept for call-site compat */
  setTheme: (theme: PanelTheme) => void;
  toggleTheme: () => void;
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): PanelTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function resolveTheme(preference: PanelThemePreference): PanelTheme {
  return preference === "system" ? getSystemTheme() : preference;
}

function applyThemeToDom(theme: PanelTheme) {
  document.documentElement.setAttribute("data-panel-theme", theme);
}

export function PanelThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] =
    useState<PanelThemePreference>("system");
  const [theme, setThemeState] = useState<PanelTheme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let nextPreference: PanelThemePreference = "system";
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === "dark" || raw === "light" || raw === "system") {
        nextPreference = raw;
      }
    } catch {
      // ignore
    }
    const resolved = resolveTheme(nextPreference);
    setPreferenceState(nextPreference);
    setThemeState(resolved);
    applyThemeToDom(resolved);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyThemeToDom(theme);
  }, [theme, ready]);

  useEffect(() => {
    if (preference !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const resolved = getSystemTheme();
      setThemeState(resolved);
      applyThemeToDom(resolved);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [preference]);

  const setPreference = useCallback((next: PanelThemePreference) => {
    const resolved = resolveTheme(next);
    setPreferenceState(next);
    setThemeState(resolved);
    applyThemeToDom(resolved);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const setTheme = useCallback(
    (next: PanelTheme) => {
      setPreference(next);
    },
    [setPreference]
  );

  const toggleTheme = useCallback(() => {
    setPreference(theme === "dark" ? "light" : "dark");
  }, [setPreference, theme]);

  const value = useMemo(
    () => ({
      theme,
      preference,
      setPreference,
      setTheme,
      toggleTheme,
      ready,
    }),
    [theme, preference, setPreference, setTheme, toggleTheme, ready]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function usePanelTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("usePanelTheme must be used within PanelThemeProvider");
  }
  return ctx;
}
