import { createClient } from "@supabase/supabase-js";

import { verifyFirebaseIdToken } from "@/lib/firebase/admin";
import { runtimeEnv } from "@/lib/supabase/runtime-env";
import { serviceSupabase } from "@/lib/supabase/service";

const unavailable = "Authentication is temporarily unavailable.";

async function findUserIdByEmail(
  admin: NonNullable<ReturnType<typeof serviceSupabase>>,
  email: string
): Promise<{ id: string; user_metadata: Record<string, unknown> } | null> {
  const target = email.trim().toLowerCase();
  try {
    for (let page = 1; page <= 10; page += 1) {
      const { data, error } = await admin.auth.admin.listUsers({
        page,
        perPage: 200,
      });
      if (error || !data?.users) return null;
      const hit = data.users.find((u) => u.email?.toLowerCase() === target);
      if (hit?.id) {
        return {
          id: hit.id,
          user_metadata: (hit.user_metadata || {}) as Record<string, unknown>,
        };
      }
      if (data.users.length < 200) return null;
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeProvider(raw: string | undefined) {
  if (!raw) return "google";
  if (raw.includes("microsoft") || raw === "microsoft.com") return "microsoft";
  if (raw.includes("google")) return "google";
  return raw;
}

/**
 * Firebase ID token (Google / Microsoft) → Supabase session (RLS / panel).
 * Creates the Supabase user on first OAuth login.
 */
export async function exchangeGoogleIdToken(input: {
  idToken: string;
  allowEmails?: Set<string>;
  betaLocked?: boolean;
}): Promise<{
  ok: boolean;
  user?: { id: string; email: string };
  accessToken?: string;
  refreshToken?: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  provider?: string;
  error?: string;
}> {
  const verified = await verifyFirebaseIdToken(input.idToken);
  if (!verified.ok) return { ok: false, error: verified.error };

  const provider = normalizeProvider(verified.provider);

  // When beta is locked, only allowlisted emails may sign in with OAuth.
  if (input.betaLocked) {
    const allow = input.allowEmails ?? new Set<string>();
    if (allow.size === 0 || !allow.has(verified.email)) {
      return { ok: false, error: "Account creation is closed." };
    }
  }

  const admin = serviceSupabase();
  const url = runtimeEnv("NEXT_PUBLIC_SUPABASE_URL");
  const anonKey = runtimeEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!admin || !url || !anonKey) {
    return { ok: false, error: unavailable };
  }

  const existing = await findUserIdByEmail(admin, verified.email);
  let userId: string;

  if (existing) {
    userId = existing.id;
    await admin.auth.admin.updateUserById(userId, {
      email_confirm: true,
      user_metadata: {
        ...existing.user_metadata,
        provider,
        firebase_uid: verified.uid,
        full_name: verified.name || existing.user_metadata.full_name,
        avatar_url: verified.picture || existing.user_metadata.avatar_url,
      },
    });
  } else {
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email: verified.email,
      email_confirm: true,
      user_metadata: {
        provider,
        firebase_uid: verified.uid,
        full_name: verified.name,
        avatar_url: verified.picture,
      },
    });
    if (createErr || !created.user?.id) {
      return {
        ok: false,
        error: createErr?.message || "Unable to create account.",
      };
    }
    userId = created.user.id;
  }

  const { error: profileErr } = await admin
    .from("profiles")
    .update({
      email: verified.email,
      display_name: verified.name,
      full_name: verified.name,
      avatar_url: verified.picture,
    })
    .eq("id", userId);
  if (profileErr) {
    // Profile may not exist yet (trigger lag) — non-fatal
  }

  const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email: verified.email,
  });

  if (linkErr || !linkData?.properties?.hashed_token) {
    return {
      ok: false,
      error: linkErr?.message || "Unable to create session.",
    };
  }

  const sb = createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const { data: sessionData, error: otpErr } = await sb.auth.verifyOtp({
    type: "magiclink",
    token_hash: linkData.properties.hashed_token,
  });

  if (otpErr || !sessionData.session?.access_token) {
    return {
      ok: false,
      error: otpErr?.message || unavailable,
    };
  }

  return {
    ok: true,
    user: {
      id: sessionData.user?.id || userId,
      email: verified.email,
    },
    accessToken: sessionData.session.access_token,
    refreshToken: sessionData.session.refresh_token,
    displayName: verified.name,
    avatarUrl: verified.picture,
    provider,
  };
}
