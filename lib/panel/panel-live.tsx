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

import { useAuth } from "@/components/auth/AuthProvider";
import {
  ensureFreshAccessToken,
  looksLikeJwtError,
  refreshKivoSession,
} from "@/lib/auth/refresh-session";
import { isDemoGuestToken } from "@/lib/auth/demo-guest";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { fetchLiveWorkspace } from "@/lib/panel/live-fetch";
import type { LiveWorkspaceBundle } from "@/lib/panel/live-types";
import { getSupabaseBrowserConfig } from "@/lib/supabase/browser";

type LiveStatus = "idle" | "loading" | "ready" | "error";

type PanelLiveValue = {
  status: LiveStatus;
  data: LiveWorkspaceBundle | null;
  error: string | null;
  configured: boolean;
  refresh: () => void;
};

const PanelLiveContext = createContext<PanelLiveValue | null>(null);

export function PanelLiveProvider({ children }: { children: ReactNode }) {
  const { session, refresh: refreshAuth } = useAuth();
  const { demoEnabled, ready: demoReady } = usePanelDemo();
  const configured = getSupabaseBrowserConfig().configured;

  const [status, setStatus] = useState<LiveStatus>("idle");
  const [data, setData] = useState<LiveWorkspaceBundle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!demoReady) return;

    if (demoEnabled || isDemoGuestToken(session?.accessToken)) {
      setStatus("idle");
      setError(null);
      return;
    }

    if (!session?.accessToken) {
      setStatus("error");
      setError("Session manquante.");
      setData(null);
      return;
    }

    if (!configured) {
      setStatus("error");
      setError(
        "Ajoute NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY dans web/.env.local."
      );
      setData(null);
      return;
    }

    let cancelled = false;
    setStatus("loading");
    setError(null);

    void (async () => {
      try {
        let token = (await ensureFreshAccessToken()) || session.accessToken;
        if (cancelled) return;

        let result = await fetchLiveWorkspace(token);

        if (
          !result.ok &&
          looksLikeJwtError(result.error) &&
          session.refreshToken
        ) {
          const refreshed = await refreshKivoSession();
          if (cancelled) return;
          if (refreshed?.accessToken) {
            refreshAuth();
            token = refreshed.accessToken;
            result = await fetchLiveWorkspace(token);
          }
        }

        if (cancelled) return;
        if (!result.ok) {
          setStatus("error");
          setError(
            looksLikeJwtError(result.error)
              ? "Session expirée — reconnecte-toi."
              : result.error
          );
          setData(null);
          return;
        }
        setData(result.data);
        setStatus("ready");
      } catch (err) {
        if (cancelled) return;
        setStatus("error");
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de charger les données live."
        );
        setData(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    demoEnabled,
    demoReady,
    session?.accessToken,
    session?.refreshToken,
    configured,
    tick,
    refreshAuth,
  ]);

  useEffect(() => {
    if (demoEnabled || !session?.accessToken) return;
    const sync = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    const timer = window.setInterval(sync, 30_000);
    return () => {
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
      window.clearInterval(timer);
    };
  }, [demoEnabled, session?.accessToken, refresh]);

  const value = useMemo(
    () => ({ status, data, error, configured, refresh }),
    [status, data, error, configured, refresh]
  );

  return (
    <PanelLiveContext.Provider value={value}>{children}</PanelLiveContext.Provider>
  );
}

export function usePanelLive() {
  const ctx = useContext(PanelLiveContext);
  if (!ctx) {
    throw new Error("usePanelLive must be used within PanelLiveProvider");
  }
  return ctx;
}
