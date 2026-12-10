import type { PanelLang } from "@/lib/panel/i18n";
import { createAuthedSupabase } from "@/lib/supabase/browser";

export type SavedOnboardingProfile = {
  completed: boolean;
  displayName?: string;
  businessName?: string;
  country?: string;
  lang?: PanelLang;
  industry?: string;
};

type Branding = Record<string, unknown>;

function asBranding(value: unknown): Branding {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Branding)
    : {};
}

function asLang(value: unknown): PanelLang | undefined {
  return value === "fr" || value === "en" ? value : undefined;
}

/** Persist the onboarding answers on the signed-in profile and workspace. */
export async function saveOnboardingProfile(input: {
  accessToken?: string | null;
  userId?: string | null;
  displayName: string;
  businessName: string;
  country: string;
  lang: PanelLang;
  industry?: string;
}): Promise<void> {
  const token = input.accessToken?.trim() || "";
  const userId = input.userId?.trim() || "";
  if (!token || !userId) return;

  const authed = createAuthedSupabase(token);
  if (!authed.ok) return;

  const client = authed.client;
  const displayName = input.displayName.trim();
  const businessName = input.businessName.trim();
  const country = input.country.trim().toUpperCase();
  const industry = input.industry?.trim() || "";

  const profileUpdate = await client
    .from("profiles")
    .update({
      display_name: displayName,
      full_name: displayName,
      locale: input.lang,
      country_code: country,
    })
    .eq("id", userId);
  if (profileUpdate.error) {
    console.warn("[kivo] onboarding profile:", profileUpdate.error.message);
  }

  const prefs = await client.from("user_preferences").upsert(
    {
      user_id: userId,
      language: input.lang,
      country_code: country,
    },
    { onConflict: "user_id" }
  );
  if (prefs.error) {
    console.warn("[kivo] onboarding preferences:", prefs.error.message);
  }

  const workspace = await client
    .from("workspaces")
    .select("id")
    .eq("owner_id", userId)
    .limit(1)
    .maybeSingle();
  if (workspace.error || !workspace.data?.id) {
    if (workspace.error) {
      console.warn("[kivo] onboarding workspace:", workspace.error.message);
    }
    return;
  }

  const workspaceId = workspace.data.id as string;
  const renamed = await client
    .from("workspaces")
    .update({ name: businessName })
    .eq("id", workspaceId);
  if (renamed.error) {
    console.warn("[kivo] onboarding workspace name:", renamed.error.message);
  }

  const existing = await client
    .from("business_profiles")
    .select("branding")
    .eq("workspace_id", workspaceId)
    .maybeSingle();
  const branding = {
    ...asBranding(existing.data?.branding),
    industry: industry || null,
    onboarding_completed: true,
  };
  const business = await client
    .from("business_profiles")
    .update({ name: businessName, branding })
    .eq("workspace_id", workspaceId);
  if (business.error) {
    console.warn("[kivo] onboarding business:", business.error.message);
  }
}

/** Read a previously saved onboarding so a later login skips the form. */
export async function loadOnboardingProfile(
  accessToken: string,
  userId: string
): Promise<SavedOnboardingProfile | null> {
  const authed = createAuthedSupabase(accessToken);
  if (!authed.ok) return null;

  const client = authed.client;
  const profile = await client
    .from("profiles")
    .select("display_name, country_code, locale")
    .eq("id", userId)
    .maybeSingle();
  if (profile.error || !profile.data) return null;

  const workspace = await client
    .from("workspaces")
    .select("id, name")
    .eq("owner_id", userId)
    .limit(1)
    .maybeSingle();

  let businessName = workspace.data?.name ? String(workspace.data.name) : undefined;
  let industry: string | undefined;
  let completed = false;

  if (workspace.data?.id) {
    const business = await client
      .from("business_profiles")
      .select("name, branding")
      .eq("workspace_id", workspace.data.id)
      .maybeSingle();
    if (business.data?.name) businessName = String(business.data.name);
    const branding = asBranding(business.data?.branding);
    completed = branding.onboarding_completed === true;
    if (typeof branding.industry === "string" && branding.industry) {
      industry = branding.industry;
    }
  }

  const displayName = profile.data.display_name
    ? String(profile.data.display_name)
    : undefined;

  return {
    completed,
    displayName,
    businessName,
    country: profile.data.country_code
      ? String(profile.data.country_code)
      : undefined,
    lang: asLang(profile.data.locale),
    industry,
  };
}
