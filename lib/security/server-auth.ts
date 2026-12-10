import { createClient } from "@supabase/supabase-js";
import { runtimeEnv } from "@/lib/supabase/runtime-env";

export function accessToken(request: Request): string | null {
  const bearer = request.headers.get("authorization");
  if (bearer) return /^Bearer ([^\s]{1,8192})$/i.exec(bearer)?.[1] || null;
  const cookies = (request.headers.get("cookie") || "").split(";").map(v => v.trim());
  const matches = cookies.filter(v => v.startsWith("kivo_access_token="));
  if (matches.length !== 1) return null;
  try {
    const token = decodeURIComponent(matches[0].slice("kivo_access_token=".length));
    return token && token.length <= 8192 && !/\s/.test(token) ? token : null;
  } catch { return null; }
}

/** Validate identity with Auth, then read the protected role through user RLS. */
export async function isVerifiedAdmin(request: Request): Promise<boolean> {
  const token = accessToken(request);
  const url = runtimeEnv("NEXT_PUBLIC_SUPABASE_URL");
  const key = runtimeEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!token || !url || !key) return false;
  try {
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        headers: { Authorization: `Bearer ${token}` },
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(5000) }),
      },
    });
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user) return false;
    const profile = await client.from("profiles").select("app_role").eq("id", data.user.id).single();
    return !profile.error && profile.data?.app_role === "admin";
  } catch { return false; }
}
