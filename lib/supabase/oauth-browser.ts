"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseBrowserConfig } from "@/lib/supabase/browser";

/** Dedicated client for OAuth PKCE (Discord). Separate storage from the RLS client. */
let oauthClient: SupabaseClient | null = null;

export function getOAuthSupabaseClient(): SupabaseClient | null {
  const { url, anonKey, configured } = getSupabaseBrowserConfig();
  if (!configured) return null;
  if (oauthClient) return oauthClient;

  oauthClient = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: false,
      detectSessionInUrl: true,
      flowType: "pkce",
      storageKey: "filary-oauth",
    },
  });
  return oauthClient;
}

export async function startDiscordOAuth(redirectTo: string) {
  const client = getOAuthSupabaseClient();
  if (!client) {
    return {
      ok: false as const,
      error:
        "Supabase n’est pas configuré. Ajoute NEXT_PUBLIC_SUPABASE_URL / ANON_KEY.",
    };
  }

  const { data, error } = await client.auth.signInWithOAuth({
    provider: "discord",
    options: {
      redirectTo,
      scopes: "identify email",
      skipBrowserRedirect: false,
    },
  });

  if (error) {
    return { ok: false as const, error: error.message };
  }

  return { ok: true as const, url: data.url };
}
