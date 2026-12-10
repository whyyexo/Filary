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

import { setVerifiedAppRole, type AppRole } from "@/lib/admin/access";
import { fetchProfileAppRole } from "@/lib/admin/fetch-profile-role";
import { isDemoGuestToken } from "@/lib/auth/demo-guest";
import {
  isAccessTokenExpired,
  refreshKivoSession,
} from "@/lib/auth/refresh-session";
import {
  clearSession,
  readSession,
  saveSession,
  updateSessionMeta,
  type KivoSession,
} from "@/lib/auth/session";

type AuthContextValue = {
  /** False until cookies are read on the client — avoid using auth UI before this */
  ready: boolean;
  loggedIn: boolean;
  session: KivoSession | null;
  /** True while syncing app_role from Supabase profiles */
  roleSyncing: boolean;
  signIn: (session: KivoSession) => void;
  signOut: () => void;
  completeOnboarding: (profile?: {
    displayName?: string;
    businessName?: string;
    country?: string;
    industry?: string;
    lang?: "en" | "fr";
  }) => void;
  refresh: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function applyAppRole(
  setSession: (updater: (prev: KivoSession | null) => KivoSession | null) => void,
  appRole: AppRole,
  email?: string | null
) {
  // Silent: avoid kivo:auth → refresh() → nested setSession during role sync.
  updateSessionMeta(
    {
      appRole,
      ...(email ? { email } : {}),
    },
    { silent: true }
  );
  setSession((prev) =>
    prev
      ? {
          ...prev,
          appRole,
          email: email ?? prev.email,
        }
      : prev
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<KivoSession | null>(null);
  const [roleSyncing, setRoleSyncing] = useState(true);

  const refresh = useCallback(() => {
    const next = readSession();
    setSession(next);
  }, []);

  const syncRoleFromSupabase = useCallback(async (accessToken: string) => {
    setRoleSyncing(true);
    try {
      const current = readSession();
      const emailFallback = current?.email;
      const result = await fetchProfileAppRole(accessToken);
      if (readSession()?.accessToken !== accessToken) return;
      if (!result.ok) {
        console.warn("[kivo] profile role:", result.error);
        setVerifiedAppRole(accessToken, "user");
        applyAppRole(setSession, "user", emailFallback);
        return;
      }
      const email = result.email ?? emailFallback;
      const appRole: AppRole = result.appRole;
      setVerifiedAppRole(accessToken, appRole);
      applyAppRole(setSession, appRole, email);
    } finally {
      setRoleSyncing(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    setReady(true);

    const onAuth = () => refresh();
    window.addEventListener("kivo:auth", onAuth);
    return () => window.removeEventListener("kivo:auth", onAuth);
  }, [refresh]);

  useEffect(() => {
    if (!ready) return;
    if (!session?.accessToken || isDemoGuestToken(session.accessToken)) {
      return;
    }
    let cancelled = false;
    void (async () => {
      let token = session.accessToken;
      if (isAccessTokenExpired(token)) {
        const refreshed = await refreshKivoSession();
        if (cancelled) return;
        if (refreshed) {
          setSession(refreshed);
          token = refreshed.accessToken;
        }
      }
      await syncRoleFromSupabase(token);
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, session?.accessToken, syncRoleFromSupabase]);

  const signIn = useCallback(
    (next: KivoSession) => {
      const withRole: KivoSession = {
        ...next,
        appRole: "user",
      };
      saveSession(withRole);
      setSession(withRole);
      if (!isDemoGuestToken(withRole.accessToken)) {
        void syncRoleFromSupabase(withRole.accessToken);
      }
    },
    [syncRoleFromSupabase]
  );

  const signOut = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const completeOnboarding = useCallback(
    (profile?: {
      displayName?: string;
      businessName?: string;
      country?: string;
      industry?: string;
      lang?: "en" | "fr";
    }) => {
      const lang = profile?.lang === "fr" || profile?.lang === "en" ? profile.lang : null;
      updateSessionMeta({
        onboardingCompleted: true,
        displayName: profile?.displayName?.trim() || null,
        businessName: profile?.businessName?.trim() || null,
        country: profile?.country?.trim() || null,
        industry: profile?.industry?.trim() || null,
        ...(lang ? { lang } : {}),
      });
      setSession((prev) =>
        prev
          ? {
              ...prev,
              onboardingCompleted: true,
              displayName: profile?.displayName?.trim() || prev.displayName,
              businessName: profile?.businessName?.trim() || prev.businessName,
              country: profile?.country?.trim() || prev.country,
              industry: profile?.industry?.trim() || prev.industry,
              ...(lang ? { lang } : {}),
            }
          : prev
      );
    },
    []
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      loggedIn: ready && Boolean(session?.accessToken),
      session,
      roleSyncing: Boolean(session?.accessToken) && !isDemoGuestToken(session?.accessToken) && roleSyncing,
      signIn,
      signOut,
      completeOnboarding,
      refresh,
    }),
    [
      ready,
      session,
      roleSyncing,
      signIn,
      signOut,
      completeOnboarding,
      refresh,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
