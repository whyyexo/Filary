export const AUTH_HOST = "auth.getfilary.com";
export const APP_HOST = "getfilary.com";

export function isLocalHostname(host?: string | null): boolean {
  const h = (host || "").split(":")[0].toLowerCase();
  return (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local")
  );
}

function browserHost(): string {
  if (typeof window === "undefined") return "";
  return window.location.hostname;
}

/** Prefer env override (preview), else production auth host. */
export function authHost(): string {
  return (process.env.NEXT_PUBLIC_AUTH_HOST || AUTH_HOST).trim() || AUTH_HOST;
}

export function appHomeOrigin(): string {
  const fromEnv = (process.env.NEXT_PUBLIC_APP_URL || "").trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  if (typeof window !== "undefined" && isLocalHostname(browserHost())) {
    return window.location.origin;
  }
  return `https://www.${APP_HOST}`;
}

function useAuthSubdomain(): boolean {
  if (typeof window !== "undefined" && isLocalHostname(browserHost())) return false;
  if (process.env.NODE_ENV === "development" && !process.env.NEXT_PUBLIC_AUTH_HOST) {
    return false;
  }
  return true;
}

/** Canonical login URL — `https://auth.getfilary.com` in prod, `/auth` locally. */
export function authPageHref(search = ""): string {
  const q = !search ? "" : search.startsWith("?") ? search : `?${search}`;
  if (!useAuthSubdomain()) return `/auth${q}`;
  // https://auth.getfilary.com  or  https://auth.getfilary.com/?invite=…
  return q ? `https://${authHost()}/${q}` : `https://${authHost()}`;
}

export function authOrigin(): string {
  if (!useAuthSubdomain()) {
    return typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  }
  return `https://${authHost()}`;
}

export function authCallbackHref(): string {
  if (!useAuthSubdomain()) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/auth/callback`;
  }
  return `https://${authHost()}/callback`;
}

export function authResetHref(): string {
  if (!useAuthSubdomain()) return "/auth/reset";
  return `https://${authHost()}/reset`;
}

/** After login on auth host, send user to the main app. */
export function navigateAfterAuth(path: "/dashboard" | "/onboarding") {
  if (typeof window === "undefined") return;
  const host = browserHost();
  if (host === authHost() || host === AUTH_HOST) {
    window.location.assign(`${appHomeOrigin()}${path}`);
    return;
  }
  window.location.assign(path);
}
