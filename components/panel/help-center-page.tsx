"use client";

import { useEffect } from "react";

import { GlassEmptyState } from "@/components/panel/glass-icon";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { useBetaGate } from "@/lib/panel/beta-gate";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export default function HelpCenterPage() {
  const { t } = usePanelLocale();
  const { show, isGated } = useBetaGate();

  useEffect(() => {
    if (isGated("help_center")) {
      show("help_center");
    }
  }, [show, isGated]);

  return (
    <PanelShell title={t("menus.helpCenter")} wide>
      <p className="mb-6 text-[13px] text-[var(--panel-text-muted)]">
        {t("menus.helpCenterDetail")}
      </p>

      <GlassEmptyState
        iconSrc="/icons/help-book.png?v=2"
        title={t("betaGate.title")}
        hint={t("betaGate.pageHint")}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <KivoButton type="button" onClick={() => show("help_center")}>
              {t("betaGate.gotIt")}
            </KivoButton>
            <KivoButton
              type="button"
              variant="secondary"
              onClick={() => {
                window.location.href = "mailto:security@getfilary.com?subject=Support";
              }}
            >
              {t("betaGate.contactSupport")}
            </KivoButton>
          </div>
        }
      />
    </PanelShell>
  );
}
