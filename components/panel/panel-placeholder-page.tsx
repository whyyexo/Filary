"use client";

import { PanelShell } from "@/components/panel/panel-shell";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export function PanelPlaceholderPage({
  titleKey,
  descriptionKey,
}: {
  titleKey: string;
  descriptionKey: string;
}) {
  const { t } = usePanelLocale();
  const title = t(titleKey);
  const description = t(descriptionKey);

  return (
    <PanelShell title={title} wide>
      <div className="max-w-[520px]">
        <p className="text-[13px] leading-6 text-[var(--panel-text-muted)]">
          {description}
        </p>
        <div className="mt-8 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-5 py-8 text-center text-[13px] text-[var(--panel-text-muted)]">
          {t("common.comingSoon")}
        </div>
      </div>
    </PanelShell>
  );
}
