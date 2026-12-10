import { isAdminSession, type AppRole } from "@/lib/admin/access";

export const ONBOARDING_PREVIEW_KEY = "kivo_onboarding_preview";
export const ONBOARDING_DRAFT_KEY = "kivo_onboarding_draft";
export const LEGACY_AGENCY_DRAFT_KEY = "kivo_agency_onboarding_draft";
export const SETUP_CHOICE_KEY = "kivo_setup_v1";

function isBrowser() {
  return typeof window !== "undefined";
}

/** Activate preview from `?preview=1` when the session is admin. */
export function activateOnboardingPreview(appRole?: AppRole | null) {
  if (!isBrowser()) return false;
  if (!isAdminSession(null, appRole)) return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get("preview") !== "1") return isOnboardingPreview();
  try {
    sessionStorage.setItem(ONBOARDING_PREVIEW_KEY, "1");
  } catch {
    // ignore
  }
  return true;
}

export function isOnboardingPreview() {
  if (!isBrowser()) return false;
  try {
    return sessionStorage.getItem(ONBOARDING_PREVIEW_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearOnboardingPreview() {
  if (!isBrowser()) return;
  try {
    sessionStorage.removeItem(ONBOARDING_PREVIEW_KEY);
  } catch {
    // ignore
  }
}

/** Soft-reset local onboarding / setup drafts. Does not touch Stripe. */
export function softResetOnboardingLocal() {
  if (!isBrowser()) return;
  try {
    sessionStorage.removeItem(ONBOARDING_DRAFT_KEY);
    sessionStorage.removeItem(LEGACY_AGENCY_DRAFT_KEY);
    sessionStorage.removeItem(ONBOARDING_PREVIEW_KEY);
    localStorage.removeItem(SETUP_CHOICE_KEY);
    localStorage.removeItem("kivo_product_tour_seen");
    sessionStorage.removeItem("kivo_product_tour_preview");
  } catch {
    // ignore
  }
}

export function previewProfileHref() {
  return "/onboarding?preview=1";
}

export function previewPaymentsHref() {
  return "/onboarding/payments?preview=1";
}
