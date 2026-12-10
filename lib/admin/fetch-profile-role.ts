import type { AppRole } from "@/lib/admin/access";
import { createAuthedSupabase } from "@/lib/supabase/browser";

export type ProfileRoleResult =
  | { ok: true; appRole: AppRole; email: string | null }
  | { ok: false; error: string };

/**
 * Reads `profiles.app_role` for the signed-in user.
 * Relies on RLS `profiles_select_own` (auth.uid() = id).
 */
export async function fetchProfileAppRole(
  accessToken: string
): Promise<ProfileRoleResult> {
  try {
    const created = createAuthedSupabase(accessToken);
    if (!created.ok) {
      return { ok: false, error: created.error };
    }

    const { data, error } = await created.client
      .from("profiles")
      .select("app_role, email")
      .maybeSingle();

    if (error) {
      if (
        error.message.includes("app_role") ||
        error.code === "42703" ||
        error.message.toLowerCase().includes("column")
      ) {
        return {
          ok: false,
          error:
            "Colonne profiles.app_role absente — exécute sql/invite_links.sql dans Supabase.",
        };
      }
      return { ok: false, error: error.message };
    }

    if (!data) {
      return { ok: false, error: "Aucun profil trouvé." };
    }

    return {
      ok: true,
      appRole: data.app_role === "admin" ? "admin" : "user",
      email: data.email ?? null,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur profil",
    };
  }
}
