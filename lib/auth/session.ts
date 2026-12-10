import { getVerifiedAppRole, setVerifiedAppRole } from "@/lib/admin/access";
import { AUTH_HOST, isLocalHostname } from "@/lib/auth/public-url";

const ACCESS_COOKIE = "kivo_access_token";
const REFRESH_COOKIE = "kivo_refresh_token";
const SESSION_COOKIE = "kivo_session";
const MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30 days

export type KivoSession = {
  accessToken: string;
  refreshToken?: string;
  userId?: string;
  email?: string;
  onboardingCompleted?: boolean;
  /** First name / display from onboarding */
  displayName?: string;
  businessName?: string;
  /** Industry chosen during onboarding. */
  industry?: string;
  /** Platform role — admin sees Admin nav (referrals, invite links). */
  appRole?: "admin" | "user";
  country?: string;
  lang?: "en" | "fr";
};

type SessionMeta = {
  userId?: string | null;
  email?: string | null;
  onboardingCompleted?: boolean;
  displayName?: string | null;
  businessName?: string | null;
  industry?: string | null;
  appRole?: "admin" | "user" | null;
  country?: string | null;
  lang?: "en" | "fr" | null;
};

function isBrowser() {
  return typeof document !== "undefined";
}

/** Share session across auth.getfilary.com ↔ getfilary.com. */
function cookieDomainAttr(): string {
  if (!isBrowser()) return "";
  const host = window.location.hostname.toLowerCase();
  if (isLocalHostname(host)) return "";
  if (host === AUTH_HOST || host.endsWith(".getfilary.com") || host === "getfilary.com") {
    return "; Domain=.getfilary.com";
  }
  return "";
}

function setCookie(name: string, value: string, maxAge = MAX_AGE_SEC) {
  if (!isBrowser()) return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${cookieDomainAttr()}${secure}`;
}

function getCookie(name: string): string | null {
  if (!isBrowser()) return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  if (!match) return null;
  try {
    return decodeURIComponent(match.slice(name.length + 1));
  } catch {
    return null;
  }
}

function deleteCookie(name: string) {
  if (!isBrowser()) return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  // Clear host-only + shared domain variants.
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax; Domain=.getfilary.com${secure}`;
}

function readMeta(): SessionMeta {
  const raw = getCookie(SESSION_COOKIE);
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as SessionMeta)
      : {};
  } catch {
    return {};
  }
}

function writeMeta(meta: SessionMeta) {
  setCookie(SESSION_COOKIE, JSON.stringify(meta));
}

function emitAuth() {
  if (isBrowser()) window.dispatchEvent(new Event("kivo:auth"));
}

export function saveSession(session: KivoSession) {
  const appRole = getVerifiedAppRole(session.accessToken);
  setCookie(ACCESS_COOKIE, session.accessToken);
  if (session.refreshToken) setCookie(REFRESH_COOKIE, session.refreshToken);
  else deleteCookie(REFRESH_COOKIE);
  writeMeta({
    userId: session.userId ?? null,
    email: session.email ?? null,
    onboardingCompleted: Boolean(session.onboardingCompleted),
    displayName: session.displayName ?? null,
    businessName: session.businessName ?? null,
    industry: session.industry ?? null,
    appRole,
    country: session.country ?? null,
    lang: session.lang ?? null,
  });
  emitAuth();
}

export function updateSessionMeta(
  patch: Partial<SessionMeta>,
  opts?: { silent?: boolean }
) {
  const current = readMeta();
  writeMeta({ ...current, ...patch });
  if (!opts?.silent) emitAuth();
}

export function clearSession() {
  setVerifiedAppRole("", "user");
  deleteCookie(ACCESS_COOKIE);
  deleteCookie(REFRESH_COOKIE);
  deleteCookie(SESSION_COOKIE);
  emitAuth();
}

export function readSession(): KivoSession | null {
  const accessToken = getCookie(ACCESS_COOKIE);
  if (!accessToken) return null;
  const meta = readMeta();
  const email = meta.email ?? undefined;
  const appRole = getVerifiedAppRole(accessToken);
  return {
    accessToken,
    refreshToken: getCookie(REFRESH_COOKIE) ?? undefined,
    userId: meta.userId ?? undefined,
    email,
    onboardingCompleted: Boolean(meta.onboardingCompleted),
    displayName: meta.displayName ?? undefined,
    businessName: meta.businessName ?? undefined,
    industry: meta.industry ?? undefined,
    appRole,
    country: meta.country ?? undefined,
    lang: meta.lang === "fr" || meta.lang === "en" ? meta.lang : undefined,
  };
}

export function isLoggedIn(): boolean {
  return Boolean(readSession()?.accessToken);
}
