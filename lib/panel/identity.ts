import type { KivoSession } from "@/lib/auth/session";
import { PANEL_USER } from "@/lib/panel/demo";

export type PanelIdentity = {
  /** Short first name for greetings / profile pill */
  displayName: string;
  fullName: string;
  businessName: string;
  initials: string;
  email: string;
  /** Stable key for the generated profile orb. */
  avatarSeed: string;
};

function firstNameOf(value: string) {
  return value.trim().split(/\s+/).filter(Boolean)[0] || "";
}

function initialsFrom(name: string, email?: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  if (parts[0] && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  const local = email?.split("@")[0] || "K";
  return local.slice(0, 2).toUpperCase();
}

function isEmailLocalPart(name: string, email?: string) {
  if (!name || !email?.includes("@")) return false;
  return name.toLowerCase() === (email.split("@")[0] || "").toLowerCase();
}

/** Resolve display identity from session (onboarding) with demo fallback. */
export function getPanelIdentity(
  session: KivoSession | null | undefined,
  demoEnabled = false
): PanelIdentity {
  const email = session?.email || "";
  const rawName = session?.displayName?.trim() || "";
  const businessName =
    session?.businessName?.trim() ||
    (demoEnabled ? PANEL_USER.businessName : "");

  // Never treat the email local-part as a “name”
  const properName =
    rawName && !isEmailLocalPart(rawName, email) ? rawName : "";

  if (demoEnabled && !properName) {
    return {
      displayName: PANEL_USER.displayName,
      fullName: PANEL_USER.fullName,
      businessName: businessName || PANEL_USER.businessName,
      initials: PANEL_USER.initials,
      email,
      avatarSeed: session?.userId || email || "demo",
    };
  }

  const fullName =
    properName ||
    businessName ||
    (demoEnabled ? PANEL_USER.fullName : "there");
  const displayName = firstNameOf(fullName) || fullName;

  return {
    displayName,
    fullName,
    businessName: businessName || (demoEnabled ? PANEL_USER.businessName : "Personal"),
    initials: initialsFrom(fullName, email),
    email,
    avatarSeed: session?.userId || email || fullName,
  };
}
