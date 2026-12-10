export type WorkspacePlanId = "free" | "plus";

const KEY = "filary_workspace_plan_v1";
const EVENT = "filary:workspace-plan";

function isBrowser() {
  return typeof window !== "undefined";
}

export function normalizeWorkspacePlan(value: unknown): WorkspacePlanId {
  return value === "plus" ? "plus" : "free";
}

export function readWorkspacePlan(): WorkspacePlanId {
  if (!isBrowser()) return "free";
  try {
    return normalizeWorkspacePlan(localStorage.getItem(KEY));
  } catch {
    return "free";
  }
}

export function writeWorkspacePlan(plan: WorkspacePlanId) {
  if (!isBrowser()) return;
  const next = normalizeWorkspacePlan(plan);
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // ignore quota
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: next }));
}

/** Free plan shows a small Filary mark on invoices / pay pages. Plus removes it. */
export function showFilaryPoweredBadge(plan: WorkspacePlanId = readWorkspacePlan()) {
  return plan !== "plus";
}

export function workspacePlanEventName() {
  return EVENT;
}

export function filaryPoweredLabel(lang: "en" | "fr") {
  return lang === "fr" ? "Propulsé par Filary" : "Powered by Filary";
}
