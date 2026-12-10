import { createAuthedSupabase } from "@/lib/supabase/browser";

const DEMO_USERNAME_KEY = "kivo_demo_username";

/** Slug public : minuscules, chiffres, `-` et `_` (sans accents ni séparateur en bord). */
export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\s.]+/g, "-")
    .replace(/[^a-z0-9_-]+/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/_{2,}/g, "_")
    .replace(/^[-_]+|[-_]+$/g, "")
    .slice(0, 24)
    .replace(/[-_]+$/g, "");
}

/** Derive a personal slug from name/email (ex. "Fx Bergeron" → "fx-bergeron"). */
export function normalizeUsernameSuggestion(raw: string): string {
  const base = raw.includes("@") ? raw.split("@")[0] || raw : raw;
  let u = normalizeUsername(base);
  if (!u) u = "studio";
  if (!/^[a-z]/.test(u)) u = normalizeUsername(`u-${u}`) || "studio";
  return u;
}

export function validateUsername(raw: string): string | null {
  const u = normalizeUsername(raw);
  if (u.length < 2) return "Au moins 2 caractères.";
  if (u.length > 24) return "24 caractères max.";
  if (!/^[a-z][a-z0-9_-]*$/.test(u)) {
    return "Doit commencer par une lettre (a-z, 0-9, - ou _).";
  }
  return null;
}

export function readDemoUsername(fallback = ""): string {
  if (typeof window === "undefined") return fallback;
  try {
    const stored = localStorage.getItem(DEMO_USERNAME_KEY);
    if (stored) return normalizeUsername(stored) || fallback;
    return fallback;
  } catch {
    return fallback;
  }
}

export function writeDemoUsername(username: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(DEMO_USERNAME_KEY, normalizeUsername(username));
  window.dispatchEvent(new Event("kivo:username"));
}

export async function fetchLiveUsername(
  accessToken: string,
  userId?: string
): Promise<string | null> {
  const created = createAuthedSupabase(accessToken);
  if (!created.ok) return null;
  let q = created.client.from("profiles").select("username");
  if (userId) q = q.eq("id", userId);
  const { data } = await q.maybeSingle();
  const u = (data as { username?: string | null } | null)?.username;
  return u ? normalizeUsername(u) : null;
}

export async function saveUsername(opts: {
  mode: "demo" | "live";
  accessToken?: string;
  userId?: string;
  workspaceId?: string;
  username: string;
}): Promise<{ ok: true; username: string } | { ok: false; error: string }> {
  const invalid = validateUsername(opts.username);
  if (invalid) return { ok: false, error: invalid };
  const username = normalizeUsername(opts.username);

  if (opts.mode === "demo") {
    writeDemoUsername(username);
    return { ok: true, username };
  }

  if (!opts.accessToken || !opts.userId) {
    return { ok: false, error: "Session manquante." };
  }

  const created = createAuthedSupabase(opts.accessToken);
  if (!created.ok) return { ok: false, error: created.error };

  const { error } = await created.client
    .from("profiles")
    .update({ username })
    .eq("id", opts.userId);

  if (error) return { ok: false, error: error.message };

  if (opts.workspaceId) {
    const handle = username.replace(/_/g, "-").replace(/^-+|-+$/g, "") || username;
    await created.client.from("storefronts").upsert(
      {
        workspace_id: opts.workspaceId,
        handle,
      },
      { onConflict: "workspace_id" }
    );
  }

  return { ok: true, username };
}
