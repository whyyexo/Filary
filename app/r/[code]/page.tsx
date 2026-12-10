"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { useAuth } from "@/components/auth/AuthProvider";
import {
  inviteForcesDemo,
  redeemInviteCode,
  recordRedemption,
} from "@/lib/admin/invite-links";
import { savePendingInvite } from "@/lib/admin/pending-invite";
import { enterDemoGuestSession } from "@/lib/auth/demo-guest";
import { authPageHref } from "@/lib/auth/public-url";
import { applyInviteDemo } from "@/lib/panel/demo-mode";

export default function RedeemInvitePage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const { ready, loggedIn, session, signIn, refresh } = useAuth();
  const [message, setMessage] = useState("Opening your invite…");

  useEffect(() => {
    if (!ready) return;
    const raw = params?.code;
    const code = Array.isArray(raw) ? raw[0] : raw;
    if (!code) {
      setMessage("Missing invite code.");
      return;
    }

    const result = redeemInviteCode(decodeURIComponent(code));
    if (!result.ok) {
      setMessage(result.error);
      return;
    }

    const { link } = result;
    const forceDemo = inviteForcesDemo(link.type);

    savePendingInvite({
      code: link.code,
      type: link.type,
      label: link.label,
      forceDemo,
      savedAt: new Date().toISOString(),
    });

    if (forceDemo) {
      applyInviteDemo(link.type);
      // Beta / tester: enter Demo dashboard without Helios auth
      const guest = enterDemoGuestSession({
        code: link.code,
        type: link.type,
      });
      signIn(guest);
      refresh();
      setMessage("Opening Demo…");
      router.replace("/dashboard");
      return;
    }

    if (loggedIn) {
      recordRedemption({
        code: link.code,
        type: link.type,
        email: session?.email,
      });
      router.replace("/dashboard");
      return;
    }

    window.location.assign(
      authPageHref(`invite=${encodeURIComponent(link.code)}`)
    );
  }, [ready, loggedIn, params, router, session?.email, signIn, refresh]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[var(--panel-bg)] text-[var(--panel-text)]">
      <p className="text-[14px] text-[var(--panel-text-muted)]">{message}</p>
    </div>
  );
}
