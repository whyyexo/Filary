import {
  recordRedemption,
  type InviteLinkType,
} from "@/lib/admin/invite-links";
import { clearPendingInvite } from "@/lib/admin/pending-invite";
import { applyInviteDemo } from "@/lib/panel/demo-mode";
import { saveSession, type KivoSession } from "@/lib/auth/session";

/** Local guest session — no Helios/Supabase. Dashboard runs in Demo data mode. */
export const DEMO_GUEST_TOKEN = "demo_guest";

export function isDemoGuestToken(token?: string | null) {
  return token === DEMO_GUEST_TOKEN || token === "dev_token";
}

export function buildDemoGuestSession(opts?: {
  email?: string;
  displayName?: string;
}): KivoSession {
  return {
    accessToken: DEMO_GUEST_TOKEN,
    userId: "demo-guest",
    email: opts?.email ?? "demo@getfilary.local",
    displayName: opts?.displayName ?? "Alex",
    businessName: "Alex Studio",
    onboardingCompleted: true,
    appRole: "user",
  };
}

/** Enter dashboard as Demo guest (invite beta/tester). */
export function enterDemoGuestSession(opts: {
  code: string;
  type: InviteLinkType;
  email?: string;
}) {
  applyInviteDemo(opts.type);
  recordRedemption({
    code: opts.code,
    type: opts.type,
    email: opts.email ?? "demo@getfilary.local",
  });
  clearPendingInvite();
  const session = buildDemoGuestSession({
    email: opts.email,
    displayName: "Alex",
  });
  saveSession(session);
  return session;
}
