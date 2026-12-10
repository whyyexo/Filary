import { createClient } from "@supabase/supabase-js";
import { runtimeEnv } from "@/lib/supabase/runtime-env";
import { serviceSupabase } from "@/lib/supabase/service";

const unavailable = "Authentication is temporarily unavailable.";

function authUnavailable(error: { name?: string; message?: string; status?: number; code?: string } | null): boolean {
  if (!error) return false;
  const message = `${error.name ?? ""} ${error.message ?? ""}`;
  return error.status === 0 || /AuthRetryableFetchError|fetch failed|Failed to fetch|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|network/i.test(message);
}

/**
 * True when this address already has a Supabase Auth user.
 * Needs SUPABASE_SERVICE_ROLE_KEY. Returns null when lookup is unavailable
 * (so the UI can fall back instead of assuming "new account").
 */
export async function supabaseEmailExists(
  email: string
): Promise<boolean | null> {
  const url = runtimeEnv("NEXT_PUBLIC_SUPABASE_URL");
  const key = runtimeEnv("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key || key === "[SENSITIVE]") return null;
  const target = email.trim().toLowerCase();
  try {
    const res = await fetch(
      `${url}/auth/v1/admin/users?email=${encodeURIComponent(target)}`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
        },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) {
      // Fallback: profiles row (service role bypasses RLS).
      const admin = serviceSupabase();
      if (!admin) return null;
      const profile = await admin
        .from("profiles")
        .select("id")
        .eq("email", target)
        .maybeSingle();
      if (!profile.error && profile.data?.id) return true;
      if (res.status === 404) return false;
      return null;
    }
    const payload = (await res.json().catch(() => null)) as {
      users?: { id?: string; email?: string }[];
      user?: { id?: string; email?: string };
    } | null;
    const users = payload?.users ?? (payload?.user ? [payload.user] : []);
    return users.some((user) => user.email?.toLowerCase() === target);
  } catch {
    return null;
  }
}

const accountExistsMessage = "This email already has an account. We emailed a link to choose the password.";
const accountMismatchMessage = "This email already has an account, and that password does not match.";
const signupClosed = "Account creation is closed.";

export async function supabasePasswordAuth(input: {
  email: string;
  password: string;
  mode: "login" | "signup";
  redirectTo?: string;
}): Promise<{
  ok: boolean;
  user?: { id: string; email: string };
  accessToken?: string;
  refreshToken?: string;
  error?: string;
  accountExists?: boolean;
  needsEmailConfirmation?: boolean;
}> {
  const url = runtimeEnv("NEXT_PUBLIC_SUPABASE_URL");
  const anonKey = runtimeEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!url || !anonKey) {
    return { ok: false, error: unavailable };
  }

  const sb = createClient(url, anonKey, {
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8000) }) },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  let existingAccount = false;
  if (input.mode === "signup") {
    let signup: Response;
    try {
      signup = await fetch(`${url}/auth/v1/signup`, {
        method: "POST",
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: input.email, password: input.password }),
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      return { ok: false, error: unavailable };
    }
    const payload = (await signup.json().catch(() => null)) as {
      code?: string;
      msg?: string;
      message?: string;
      error_code?: string;
      access_token?: string;
      refresh_token?: string;
      user?: { id?: string; email?: string };
      id?: string;
      email?: string;
    } | null;
    const message = payload?.message || payload?.msg || "";
    if (!signup.ok) {
      if (/already registered|already exists|user_already_exists/i.test(message) || payload?.error_code === "user_already_exists") {
        existingAccount = true;
      } else if (/beta is closed/i.test(message)) {
        return { ok: false, error: signupClosed };
      } else if (signup.status >= 500) {
        return { ok: false, error: unavailable };
      } else {
        return { ok: false, error: "Unable to complete signup. Check your email or try logging in." };
      }
    } else {
      const userId = payload?.user?.id || payload?.id;
      if (!userId) return { ok: false, error: "Signup failed — no user returned." };
      if (!payload?.access_token) {
        return {
          ok: true,
          needsEmailConfirmation: true,
          user: {
            id: userId,
            email: payload.user?.email || payload.email || input.email,
          },
        };
      }
      return {
        ok: true,
        user: { id: userId, email: payload.user?.email || payload.email || input.email },
        accessToken: payload.access_token,
        refreshToken: payload.refresh_token,
      };
    }
  }

  const { data, error } = await sb.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (authUnavailable(error)) return { ok: false, error: unavailable };
  if (error?.code === "email_not_confirmed") {
    return {
      ok: true,
      needsEmailConfirmation: true,
      user: { id: data?.user?.id || "", email: input.email },
    };
  }
  if (error || !data.user || !data.session) {
    if (existingAccount) {
      if (input.redirectTo) {
        const reset = await sb.auth.resetPasswordForEmail(input.email, { redirectTo: input.redirectTo });
        if (!reset.error) return { ok: false, error: accountExistsMessage, accountExists: true };
      }
      return { ok: false, error: accountMismatchMessage, accountExists: true };
    }
    return { ok: false, error: "Invalid email or password." };
  }

  return {
    ok: true,
    user: { id: data.user.id, email: data.user.email ?? input.email },
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
  };
}
