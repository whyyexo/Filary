"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  PanelField,
  PanelModal,
  panelInputClass,
} from "@/components/ui/panel-modal";
import { ErrorMessage } from "@heroui/react";

import { AdaptiveSelect } from "@/components/ui/adaptive-select";
import { KivoButton } from "@/components/ui/kivo-button";
import { getClientDisplayName, type PanelClient } from "@/lib/panel/demo";
import type { CreatePaymentInput } from "@/lib/panel/mutations";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

const CURRENCIES = ["CAD", "USD", "EUR", "GBP"] as const;

function dollarsToCents(raw: string) {
  const n = Number(String(raw).replace(",", ".").replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.round(n * 100);
}

export function CreatePaymentModal({
  open,
  onClose,
  onSubmit,
  clients,
  busy,
  error,
  defaults,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (
    input: CreatePaymentInput,
    clientName: string
  ) => Promise<{ id: string; payPath: string } | null>;
  clients: PanelClient[];
  busy?: boolean;
  error?: string | null;
  defaults?: { clientId?: string };
}) {
  const { t } = usePanelLocale();
  const [clientId, setClientId] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("CAD");
  const [descriptor, setDescriptor] = useState("");
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const wasOpen = useRef(false);

  const sortedClients = useMemo(
    () =>
      [...clients].sort((a, b) =>
        getClientDisplayName(a).localeCompare(getClientDisplayName(b))
      ),
    [clients]
  );

  useEffect(() => {
    if (open && !wasOpen.current) {
      setClientId(defaults?.clientId || "");
      setTitle("");
      setAmount("");
      setCurrency("CAD");
      setDescriptor("");
      setLink("");
      setCopied(false);
    }
    wasOpen.current = open;
  }, [open, defaults?.clientId]);

  const selected = sortedClients.find((c) => c.id === clientId);
  const clientName = selected
    ? getClientDisplayName(selected) || selected.company || t("modals.client")
    : "";
  const cents = dollarsToCents(amount);
  const canSubmit = Boolean(clientId) && cents > 0;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <PanelModal
      open={open}
      onClose={onClose}
      title={link ? t("modals.paymentLinkReady") : t("modals.createPaymentTitle")}
      description={
        link ? t("modals.paymentLinkHint") : t("modals.createPaymentDesc")
      }
    >
      {link ? (
        <div className="space-y-4">
          <div className="rounded-[14px] bg-[var(--panel-card)] px-4 py-3.5">
            <p className="text-[11px] uppercase tracking-[0.06em] text-[var(--panel-text-muted)]">
              {t("modals.paymentLinkReady")}
            </p>
            <p className="mt-1.5 break-all font-kraftig text-[13.5px] tracking-[-0.01em] text-[var(--panel-text)]">
              {link}
            </p>
          </div>
          <div className="flex items-center justify-end gap-2">
            <KivoButton
              type="button"
              variant="secondary"
              className="gap-1.5"
              onClick={copyLink}
            >
              {copied ? (
                <Check className="h-4 w-4" strokeWidth={2} />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={2} />
              )}
              {copied ? t("modals.linkCopied") : t("modals.copyLink")}
            </KivoButton>
            <KivoButton type="button" onClick={onClose}>
              {t("modals.done")}
            </KivoButton>
          </div>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!canSubmit || !selected || busy) return;
            void onSubmit(
              {
                clientId,
                title: title.trim(),
                amountCents: cents,
                currency,
                mode: "one_time",
                collectionMethod: "payment_link",
                statementDescriptor: descriptor.trim() || undefined,
              },
              clientName
            ).then((result) => {
              if (!result || typeof window === "undefined") return;
              setLink(`${window.location.origin}${result.payPath}`);
            });
          }}
        >
          <PanelField
            label={t("menus.customers")}
            required
            hint={
              sortedClients.length === 0 ? t("modals.noClientsYet") : undefined
            }
          >
            <AdaptiveSelect
              variant="panel"
              value={clientId}
              onChange={setClientId}
              placeholder={
                sortedClients.length === 0
                  ? t("modals.noClientsYet")
                  : t("modals.selectClient")
              }
              options={sortedClients.map((c) => ({
                id: c.id,
                label: [
                  getClientDisplayName(c) || c.company || t("modals.client"),
                  c.email || null,
                ]
                  .filter(Boolean)
                  .join(" · "),
              }))}
            />
          </PanelField>

          <PanelField label={t("modals.amount")} required>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] text-[var(--panel-text-muted)]">
                  $
                </span>
                <input
                  className={cn(panelInputClass, "pl-7")}
                  value={amount}
                  onChange={(e) =>
                    setAmount(e.target.value.replace(/[^\d.,]/g, ""))
                  }
                  placeholder="0.00"
                  inputMode="decimal"
                  required
                />
              </div>
              <AdaptiveSelect
                variant="panel"
                className="w-[5.75rem] shrink-0"
                value={currency}
                onChange={(v) => setCurrency(v)}
                options={CURRENCIES.map((c) => ({ id: c, label: c }))}
              />
            </div>
          </PanelField>

          <PanelField label={t("common.for")} hint={t("modals.paymentForHint")}>
            <input
              className={panelInputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("modals.paymentForPlaceholder")}
            />
          </PanelField>

          <PanelField
            label={t("modals.statementDescriptor")}
            hint={t("modals.statementDescriptorHint")}
          >
            <input
              className={panelInputClass}
              value={descriptor}
              onChange={(e) => setDescriptor(e.target.value.slice(0, 22))}
              placeholder={t("modals.statementDescriptorPlaceholder")}
              maxLength={22}
            />
          </PanelField>

          {error ? <ErrorMessage>{error}</ErrorMessage> : null}

          <div className="flex items-center justify-end gap-2 pt-1">
            <KivoButton
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={busy}
            >
              {t("modals.cancel")}
            </KivoButton>
            <KivoButton type="submit" disabled={busy || !canSubmit}>
              {busy ? t("modals.creating") : t("modals.createPaymentLink")}
            </KivoButton>
          </div>
        </form>
      )}
    </PanelModal>
  );
}
