"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { isAdminSession } from "@/lib/admin/access";
import {
  previewPaymentsHref,
  previewProfileHref,
  softResetOnboardingLocal,
} from "@/lib/panel/onboarding-preview";
import {
  activateProductTourPreview,
  previewTourHref,
} from "@/lib/panel/product-tour";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export default function AdminPreviewPage() {
  const { session } = useAuth();
  const { t } = usePanelLocale();
  const [note, setNote] = useState<string | null>(null);
  const isAdmin = isAdminSession(session?.email, session?.appRole);

  if (!isAdmin) {
    return (
      <PanelShell title={t("admin.previewTitle")}>
        <p className="text-[14px] text-[var(--panel-text-muted)]">
          {t("admin.previewHint")}
        </p>
      </PanelShell>
    );
  }

  return (
    <PanelShell title={t("admin.previewTitle")}>
      <div className="mx-auto max-w-xl space-y-5">
        <p className="text-[14px] leading-6 text-[var(--panel-text-muted)]">
          {t("admin.previewHint")}
        </p>

        <div className="space-y-3 rounded-[14px] bg-[var(--panel-card)] p-5">
          <p className="text-[15px] font-kraftig text-[var(--panel-text)]">
            {t("admin.preview")}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Link href={previewProfileHref()}>
              <KivoButton className="w-full sm:w-auto">
                {t("admin.previewProfile")}
              </KivoButton>
            </Link>
            <Link href={previewPaymentsHref()}>
              <KivoButton className="w-full sm:w-auto" variant="secondary">
                {t("admin.previewPayments")}
              </KivoButton>
            </Link>
            <Link
              href={previewTourHref()}
              onClick={() => activateProductTourPreview()}
            >
              <KivoButton className="w-full sm:w-auto" variant="secondary">
                {t("admin.previewTour")}
              </KivoButton>
            </Link>
          </div>
        </div>

        <div className="space-y-3 rounded-[14px] bg-[var(--panel-card)] p-5">
          <p className="text-[13px] leading-5 text-[var(--panel-text-muted)]">
            {t("admin.previewNote")}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <KivoButton
              variant="secondary"
              onClick={() => {
                softResetOnboardingLocal();
                setNote(t("admin.previewSoftResetDone"));
              }}
            >
              <span className="inline-flex items-center gap-2">
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
                {t("admin.previewSoftReset")}
              </span>
            </KivoButton>
            <Link href="/dashboard/settings/payments">
              <KivoButton variant="secondary" className="w-full sm:w-auto">
                {t("admin.previewRealPayments")}
              </KivoButton>
            </Link>
          </div>
          {note ? (
            <p className="text-[13px] text-[var(--panel-growth)]">{note}</p>
          ) : null}
        </div>
      </div>
    </PanelShell>
  );
}
