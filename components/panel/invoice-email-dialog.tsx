"use client";

import { useEffect, useState } from "react";

import { KivoButton } from "@/components/ui/kivo-button";
import {
  PanelField,
  PanelModal,
  panelInputClass,
  panelTextareaClass,
} from "@/components/ui/panel-modal";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export type InvoiceEmailDraft = {
  to: string;
  subject: string;
  body: string;
};

export function InvoiceEmailDialog({
  open,
  onClose,
  draft,
  onSend,
}: {
  open: boolean;
  onClose: () => void;
  draft: InvoiceEmailDraft | null;
  onSend: (next: InvoiceEmailDraft) => void;
}) {
  const { t } = usePanelLocale();
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  useEffect(() => {
    if (!open || !draft) return;
    setTo(draft.to);
    setSubject(draft.subject);
    setBody(draft.body);
  }, [open, draft]);

  if (!draft) return null;

  return (
    <PanelModal
      open={open}
      onClose={onClose}
      title={t("invoice.emailDialogTitle")}
      description={t("invoice.emailDialogHint")}
      wide
    >
      <div className="space-y-4 pb-1">
        <PanelField label={t("invoice.emailTo")} required>
          <input
            type="email"
            className={panelInputClass}
            value={to}
            onChange={(e) => setTo(e.target.value)}
            required
          />
        </PanelField>
        <PanelField label={t("invoice.emailSubject")} required>
          <input
            className={panelInputClass}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
        </PanelField>
        <PanelField label={t("invoice.emailBody")} required>
          <textarea
            className={panelTextareaClass}
            rows={8}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
          />
        </PanelField>
        <p className="text-[12px] leading-5 text-[var(--panel-text-muted)]">
          {t("invoice.emailPdfNote")}
        </p>
        <div className="flex justify-end gap-2 border-t border-[var(--panel-border)] pt-4">
          <KivoButton type="button" variant="secondary" onClick={onClose}>
            {t("modals.cancel")}
          </KivoButton>
          <KivoButton
            type="button"
            disabled={!to.trim() || !subject.trim()}
            onClick={() =>
              onSend({
                to: to.trim(),
                subject: subject.trim(),
                body,
              })
            }
          >
            {t("invoice.emailOpenMail")}
          </KivoButton>
        </div>
      </div>
    </PanelModal>
  );
}
