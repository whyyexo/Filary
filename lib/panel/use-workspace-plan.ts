"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import {
  normalizeWorkspacePlan,
  readWorkspacePlan,
  showFilaryPoweredBadge,
  workspacePlanEventName,
  writeWorkspacePlan,
  type WorkspacePlanId,
} from "@/lib/panel/workspace-plan";

export function useWorkspacePlan() {
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const [plan, setPlan] = useState<WorkspacePlanId>("free");

  useEffect(() => {
    setPlan(readWorkspacePlan());
    const onLocal = (event: Event) => {
      const detail = (event as CustomEvent<WorkspacePlanId>).detail;
      setPlan(normalizeWorkspacePlan(detail ?? readWorkspacePlan()));
    };
    window.addEventListener(workspacePlanEventName(), onLocal);
    return () => window.removeEventListener(workspacePlanEventName(), onLocal);
  }, []);

  useEffect(() => {
    if (demoEnabled || !session?.accessToken) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/billing/plan", {
          headers: { Authorization: `Bearer ${session.accessToken}` },
        });
        const data = (await res.json().catch(() => null)) as {
          plan?: string;
        } | null;
        if (cancelled || !res.ok) return;
        const next = normalizeWorkspacePlan(data?.plan);
        writeWorkspacePlan(next);
        setPlan(next);
      } catch {
        // Keep cached plan.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [demoEnabled, session?.accessToken]);

  return {
    plan,
    isPlus: plan === "plus",
    showPoweredBy: showFilaryPoweredBadge(plan),
  };
}
