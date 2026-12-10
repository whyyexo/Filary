export type PaymentRail = "stripe" | "whop";

export type ServiceType =
  | "design"
  | "development"
  | "marketing"
  | "photo"
  | "writing"
  | "consulting"
  | "architecture"
  | "other";

export const SERVICE_TYPES: ServiceType[] = [
  "design",
  "development",
  "marketing",
  "photo",
  "writing",
  "consulting",
  "architecture",
  "other",
];

const KEY = "kivo_setup_v1";

export type SetupChoice = {
  rail: PaymentRail | null;
  /** True only after Stripe or Whop confirms charges can go through. */
  connected: boolean;
};

const EMPTY: SetupChoice = { rail: null, connected: false };

export function readSetupChoice(): SetupChoice {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as { rail?: unknown; connected?: unknown };
    const rail = parsed.rail === "stripe" || parsed.rail === "whop" ? parsed.rail : null;
    return { rail, connected: Boolean(rail && parsed.connected) };
  } catch {
    return EMPTY;
  }
}

export function writeSetupChoice(next: SetupChoice) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function isServiceType(value: string | null | undefined): value is ServiceType {
  return SERVICE_TYPES.includes(value as ServiceType);
}

/** A real studio name, not the empty fallback. */
export function hasBusinessName(name: string | null | undefined) {
  const value = name?.trim() || "";
  if (value.length < 2) return false;
  return value.toLowerCase() !== "personal";
}
