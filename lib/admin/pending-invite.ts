import type { InviteLinkType } from "@/lib/admin/invite-links";

const PENDING_KEY = "kivo_pending_invite";

export type PendingInvite = {
  code: string;
  type: InviteLinkType;
  label: string;
  forceDemo: boolean;
  savedAt: string;
};

function isBrowser() {
  return typeof window !== "undefined";
}

export function savePendingInvite(invite: PendingInvite) {
  if (!isBrowser()) return;
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(invite));
  } catch {
    // ignore
  }
}

export function readPendingInvite(): PendingInvite | null {
  if (!isBrowser()) return null;
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PendingInvite;
  } catch {
    return null;
  }
}

export function clearPendingInvite() {
  if (!isBrowser()) return;
  try {
    sessionStorage.removeItem(PENDING_KEY);
  } catch {
    // ignore
  }
}
