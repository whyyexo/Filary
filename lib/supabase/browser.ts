import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function getSupabaseBrowserConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "";
  return { url, anonKey, configured: Boolean(url && anonKey) };
}

export type AuthedClientResult =
  | { ok: true; client: SupabaseClient }
  | {
      ok: false;
      code: "unconfigured" | "dev_token" | "no_token";
      error: string;
    };

/** Shared browser client — one GoTrue instance per tab. */
let browserClient: SupabaseClient | null = null;
/** Latest JWT used by the shared client's fetch wrapper. */
let currentAccessToken = "";

function getOrCreateBrowserClient(): SupabaseClient | null {
  const { url, anonKey, configured } = getSupabaseBrowserConfig();
  if (!configured) return null;
  if (browserClient) return browserClient;

  browserClient = createClient(url, anonKey, {
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (currentAccessToken) {
          headers.set("Authorization", `Bearer ${currentAccessToken}`);
        }
        return fetch(input, { ...init, headers });
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: "kivo-sb-browser",
    },
  });
  return browserClient;
}

/** Authed client using the Filary session JWT (RLS applies as that user). */
export function createAuthedSupabase(
  accessToken: string
): AuthedClientResult {
  if (!accessToken) {
    return {
      ok: false,
      code: "no_token",
      error: "Session manquante — reconnecte-toi.",
    };
  }
  if (accessToken === "dev_token" || accessToken === "demo_guest") {
    return {
      ok: false,
      code: "dev_token",
      error:
        "Session Demo / DEV — pas d’accès Supabase live. Désactivez Demo ou reconnectez-vous avec un vrai compte.",
    };
  }

  const client = getOrCreateBrowserClient();
  if (!client) {
    return {
      ok: false,
      code: "unconfigured",
      error:
        "Supabase n’est pas configuré. Ajoute NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY, puis redémarre Next.",
    };
  }

  currentAccessToken = accessToken;
  return { ok: true, client };
}

/** Shared client for auth helpers (refresh). Same singleton as createAuthedSupabase. */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  return getOrCreateBrowserClient();
}
