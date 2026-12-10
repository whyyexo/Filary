"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/components/auth/AuthProvider";
import { isAdminSession } from "@/lib/admin/access";
import { readSession } from "@/lib/auth/session";
import { BetaGateProvider } from "@/lib/panel/beta-gate";
import { PanelCreateProvider } from "@/lib/panel/panel-create";
import { PanelDemoProvider } from "@/lib/panel/demo-mode";
import { PanelLiveProvider } from "@/lib/panel/panel-live";
import { PanelThemeProvider } from "@/lib/panel/panel-theme";

export function DashboardGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { ready, loggedIn, session, roleSyncing } = useAuth();
  const hasSession = Boolean(
    loggedIn || session?.accessToken || (ready && readSession()?.accessToken)
  );

  useEffect(() => {
    if (!ready) return;
    if (!hasSession) {
      router.replace("/");
      return;
    }
    if (
      pathname?.startsWith("/dashboard/admin") &&
      !roleSyncing &&
      !isAdminSession(session?.email, session?.appRole)
    ) {
      router.replace("/dashboard");
    }
  }, [ready, hasSession, session, router, pathname, roleSyncing]);

  if (!ready || !hasSession) {
    return <div className="fixed inset-0 bg-[var(--panel-card)]" aria-busy="true" />;
  }

  if (
    pathname?.startsWith("/dashboard/admin") &&
    (roleSyncing || !isAdminSession(session?.email, session?.appRole))
  ) {
    return <div className="fixed inset-0 bg-[var(--panel-card)]" aria-busy="true" />;
  }

  return (
    <PanelThemeProvider>
      <PanelDemoProvider>
        <PanelLiveProvider>
          <BetaGateProvider>
            <PanelCreateProvider>{children}</PanelCreateProvider>
          </BetaGateProvider>
        </PanelLiveProvider>
      </PanelDemoProvider>
    </PanelThemeProvider>
  );
}
