import {
  readSession,
  saveSession,
  type KivoSession,
} from "@/lib/auth/session";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

function jwtExpMs(accessToken: string): number | null {
  try {
    const payload = accessToken.split(".")[1];
    if (!payload) return null;
    const json = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    ) as { exp?: number };
    return typeof json.exp === "number" ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isAccessTokenExpired(accessToken?: string | null, skewMs = 60_000) {
  if (!accessToken || accessToken === "dev_token" || accessToken === "demo_guest") {
    return false;
  }
  const exp = jwtExpMs(accessToken);
  if (exp == null) return false;
  return Date.now() >= exp - skewMs;
}

export function looksLikeJwtError(message?: string | null) {
  if (!message) return false;
  return /jwt|expired|invalid claim|token/i.test(message);
}

/**
 * Refresh Supabase access token using the stored refresh_token.
 * Updates Filary session cookies on success.
 */
let refreshInFlight: Promise<KivoSession | null> | null = null;

export function refreshKivoSession(): Promise<KivoSession | null> {
  // All readers and mutations share one refresh-token rotation.
  if (!refreshInFlight) {
    refreshInFlight = performRefresh().finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
}

async function performRefresh(): Promise<KivoSession | null> {
  const current = readSession();
  if (!current?.refreshToken) return null;
  if (current.accessToken === "dev_token" || current.accessToken === "demo_guest") {
    return current;
  }

  const sb = getSupabaseBrowserClient();
  if (!sb) return null;

  try {
    const { data, error } = await sb.auth.refreshSession({
      refresh_token: current.refreshToken,
    });

    if (error || !data.session) {
      console.warn("[kivo] token refresh failed:", error?.message);
      return null;
    }

    const next: KivoSession = {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token ?? current.refreshToken,
      userId: data.session.user.id,
      email: data.session.user.email ?? current.email,
      onboardingCompleted: current.onboardingCompleted,
      displayName: current.displayName,
      businessName: current.businessName,
      industry: current.industry,
      appRole: current.appRole,
      country: current.country,
      lang: current.lang,
    };
    saveSession(next);
    return next;
  } catch (err) {
    console.warn("[kivo] token refresh error:", err);
    return null;
  }
}

/** Refresh if near expiry; returns a usable access token or null. */
export async function ensureFreshAccessToken(): Promise<string | null> {
  const current = readSession();
  if (!current?.accessToken) return null;
  if (!isAccessTokenExpired(current.accessToken)) {
    return current.accessToken;
  }
  const refreshed = await refreshKivoSession();
  return refreshed?.accessToken ?? null;
}
