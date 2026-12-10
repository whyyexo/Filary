"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { greetingForNow } from "@/lib/panel/format";
import { getPanelIdentity } from "@/lib/panel/identity";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export function PanelGreeting() {
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const { lang } = usePanelLocale();
  const { displayName } = getPanelIdentity(session, demoEnabled);

  return (
    <div className="mb-8">
      <p className="font-kraftig text-[15px] tracking-[-0.01em] text-[var(--panel-text-muted)]">
        {greetingForNow(undefined, lang)}
      </p>
      <h2 className="mt-0.5 font-kraftig text-[30px] leading-tight tracking-[-0.04em]">
        {displayName}
      </h2>
    </div>
  );
}
