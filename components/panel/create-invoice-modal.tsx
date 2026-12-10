"use client";

import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { InvoiceDocumentPreview } from "@/components/panel/invoice-document";
import {
  PanelField,
  PanelModal,
  panelInputClass,
} from "@/components/ui/panel-modal";
import { ErrorMessage } from "@heroui/react";

import { AdaptiveSelect } from "@/components/ui/adaptive-select";
import { KivoButton } from "@/components/ui/kivo-button";
import { PanelDatePicker } from "@/components/ui/panel-date-picker";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  getClientDisplayName,
  type PanelClient,
  type WorkProject,
} from "@/lib/panel/demo";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { formatMoney } from "@/lib/panel/format";
import { formatLocale } from "@/lib/panel/i18n";
import { getPanelIdentity } from "@/lib/panel/identity";
import {
  fileToLogoDataUrl,
  readInvoiceBranding,
  writeInvoiceBranding,
  type InvoiceBranding,
} from "@/lib/panel/invoice-branding";
import {
  computeInvoiceTotals,
  INVOICE_LAYOUTS,
  newLineItem,
  profileForCountry,
  type InvoiceLayoutId,
  type InvoiceLineItem,
  type InvoiceTheme,
} from "@/lib/panel/invoice-model";
import {
  buildInvoiceMailto,
  openInvoicePdfPrint,
} from "@/lib/panel/invoice-pdf";
import { parseMoneyInput, parseQtyInput } from "@/lib/panel/money";
import type { CreateInvoiceInput } from "@/lib/panel/mutations";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import {
  getTaxPreset,
  taxLabelFromLines,
  taxPercentFromLines,
  TAX_PRESETS,
  type TaxPresetId,
} from "@/lib/panel/tax-presets";
import { useWorkspacePlan } from "@/lib/panel/use-workspace-plan";
import { filaryPoweredLabel } from "@/lib/panel/workspace-plan";
import { cn } from "@/lib/utils";

function defaultDueDate(days = 30) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function formatDisplayDate(value: string, locale: string) {
  if (!value) return "";
  const d = new Date(`${value}T12:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function previewNumberLabel(lang: "en" | "fr") {
  return lang === "fr"
    ? "Numéro attribué à l'enregistrement"
    : "Number assigned on save";
}

const ACCENTS = ["#0A0A0A", "#1C8A5C", "#E8C56A", "#C1443A", "#3D3A8C", "#F2896B"];
const BGS_LIGHT = ["#FFFFFF", "#FAFAFA", "#F8F7F4"];
const BGS_DARK = ["#0A0A0A", "#141414", "#18181B"];

export function CreateInvoiceModal({
  open,
  onClose,
  onSubmit,
  clients,
  projects = [],
  busy,
  error,
  defaults,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (
    input: CreateInvoiceInput,
    clientName: string
  ) => Promise<void> | void;
  clients: PanelClient[];
  projects?: WorkProject[];
  busy?: boolean;
  error?: string | null;
  defaults?: {
    clientId?: string;
    layout?: InvoiceLayoutId;
    projectId?: string;
    lines?: InvoiceLineItem[];
    discountPercent?: number;
    taxPercent?: number;
    taxLabel?: string;
    taxLines?: { label: string; percent: number }[];
    taxExemptNote?: string;
    lateFeePercent?: number;
    paymentTerms?: string;
    poNumber?: string;
    notes?: string;
    dueDate?: string | null;
    issuedAt?: string | null;
    advanceApplied?: number;
    branding?: InvoiceBranding;
    currency?: string;
    countryCode?: string;
    editInvoiceId?: string;
    editStatus?: string;
    mode?: "create" | "duplicate" | "edit";
    documentKind?: "invoice" | "quote";
  };
}) {
  const { t, lang } = usePanelLocale();
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const { showPoweredBy } = useWorkspacePlan();
  const identity = getPanelIdentity(session, demoEnabled);
  const locale = formatLocale(lang);
  const poweredBy = showPoweredBy ? filaryPoweredLabel(lang) : null;

  const [layout, setLayout] = useState<InvoiceLayoutId>("classic");
  const [clientId, setClientId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [lines, setLines] = useState<InvoiceLineItem[]>([
    newLineItem({ description: "", qty: 1, rate: 0 }),
  ]);
  const [discountPercent, setDiscountPercent] = useState("0");
  const [taxPercent, setTaxPercent] = useState("5");
  const [taxLabel, setTaxLabel] = useState("GST");
  const [taxLines, setTaxLines] = useState<{ label: string; percent: number }[]>([
    { label: "GST", percent: 5 },
  ]);
  const [taxExemptNote, setTaxExemptNote] = useState("");
  const [lateFeePercent, setLateFeePercent] = useState("0");
  const [dueDate, setDueDate] = useState("");
  const [poNumber, setPoNumber] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("Net 30");
  const [advance, setAdvance] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [issuedAt, setIssuedAt] = useState(todayIso());
  const [branding, setBranding] = useState<InvoiceBranding>(() =>
    readInvoiceBranding({
      businessName: identity.businessName,
      fromEmail: identity.email || undefined,
    })
  );
  const [brandOpen, setBrandOpen] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  /** Raw rate strings while typing so "0.005" is not mangled mid-keystroke. */
  const [rateDrafts, setRateDrafts] = useState<Record<string, string>>({});
  const wasOpen = useRef(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const isEdit = Boolean(defaults?.editInvoiceId);
  const isDuplicate = defaults?.mode === "duplicate";
  const isQuote = defaults?.documentKind === "quote";

  const sortedClients = useMemo(
    () =>
      [...clients].sort((a, b) =>
        getClientDisplayName(a).localeCompare(getClientDisplayName(b))
      ),
    [clients]
  );

  const selected = sortedClients.find((c) => c.id === clientId);
  const clientProjects = projects.filter(
    (p) => !clientId || p.clientId === clientId || !p.clientId
  );
  const selectedProject = projects.find((p) => p.id === projectId);
  const clientName = selected
    ? getClientDisplayName(selected) || selected.company || t("modals.client")
    : "";
  const clientEmail = selected?.email?.trim() || "";
  const disc = Number(discountPercent) || 0;
  const tax = taxPercentFromLines(taxLines) || Number(taxPercent) || 0;
  const adv = Number(String(advance).replace(",", ".")) || 0;
  const totals = computeInvoiceTotals(lines, disc, tax, { taxLines });
  const dueNow = Math.max(0, totals.total - adv);
  const profile = profileForCountry(branding.countryCode);

  const labels = {
    invoice: isQuote ? t("money.quotesDoc") : t("invoice.docInvoice"),
    billTo: t("invoice.docBillTo"),
    date: t("invoice.docDate"),
    dueDate: t("invoice.docDueDate"),
    poNumber: t("invoice.docPo"),
    paymentTerms: t("invoice.docTerms"),
    description: t("invoice.docDescription"),
    qty: t("invoice.docQty"),
    rate: t("invoice.docRate"),
    amount: t("invoice.docAmount"),
    subtotal: t("invoice.docSubtotal"),
    discount: t("invoice.docDiscount"),
    preTax: t("invoice.docPreTax"),
    tax: t("invoice.docTax"),
    total: t("invoice.docTotal"),
    taxId: t("invoice.docTaxId"),
    page: t("invoice.docPage"),
    advance: t("invoice.docAdvance"),
  };

  useEffect(() => {
    if (!open) {
      wasOpen.current = false;
      return;
    }
    if (wasOpen.current) return;
    wasOpen.current = true;

    const nextBrand =
      defaults?.branding ||
      readInvoiceBranding({
        businessName: identity.businessName,
        fromEmail: identity.email || undefined,
      });
    const country = profileForCountry(
      defaults?.countryCode || nextBrand.countryCode
    );
    setBranding(nextBrand);
    setLayout(defaults?.layout || "classic");
    setInvoiceNo(previewNumberLabel(lang));
    // Never auto-pick the first client — force an explicit choice.
    setClientId(defaults?.clientId || "");
    setProjectId(defaults?.projectId || "");
    if (defaults?.lines?.length) {
      setLines(
        defaults.lines.map((l) =>
          newLineItem({
            description: l.description,
            qty: l.qty,
            rate: l.rate,
          })
        )
      );
    } else {
      setLines([newLineItem({ description: "", qty: 1, rate: 0 })]);
    }
    setDiscountPercent(String(defaults?.discountPercent ?? 0));
    const preset = getTaxPreset(nextBrand.taxPreset);
    const nextLines =
      defaults?.taxLines?.length
        ? defaults.taxLines
        : defaults?.taxPercent != null
          ? [
              {
                label: defaults.taxLabel || country.taxLabel,
                percent: defaults.taxPercent,
              },
            ]
          : preset.lines.length
            ? preset.lines
            : [{ label: country.taxLabel, percent: country.taxPercent }];
    setTaxLines(nextLines);
    setTaxPercent(String(taxPercentFromLines(nextLines) || country.taxPercent));
    setTaxLabel(taxLabelFromLines(nextLines) || country.taxLabel);
    setTaxExemptNote(defaults?.taxExemptNote || preset.exemptNote || "");
    setLateFeePercent(String(defaults?.lateFeePercent ?? 0));
    setPaymentTerms(
      defaults?.paymentTerms || country.paymentTermsDefault
    );
    const issue = defaults?.issuedAt || todayIso();
    setIssuedAt(isDuplicate ? todayIso() : issue);
    if (isDuplicate) {
      // Recalculate due from same Net delay when possible
      setDueDate(defaultDueDate(30));
    } else {
      setDueDate(defaults?.dueDate || defaultDueDate(30));
    }
    setPoNumber(defaults?.poNumber || "");
    setAdvance(
      defaults?.advanceApplied ? String(defaults.advanceApplied) : ""
    );
    setLocalError(null);
    setFieldErrors({});
    setRateDrafts({});
    setBrandOpen(false);
  }, [
    open,
    defaults,
    sortedClients,
    identity.businessName,
    identity.email,
    lang,
    isDuplicate,
  ]);

  function persistBranding(next: InvoiceBranding) {
    setBranding(next);
    writeInvoiceBranding(next);
  }

  function applyCountry(code: string) {
    const p = profileForCountry(code);
    const presetId: TaxPresetId =
      code === "FR" ? "fr_tva20" : code === "CA" ? branding.taxPreset || "ca_gst" : "ca_gst";
    const preset = getTaxPreset(code === "FR" ? "fr_tva20" : branding.taxPreset || "ca_gst");
    persistBranding({ ...branding, countryCode: code, taxPreset: presetId });
    setTaxLines(preset.lines.length ? preset.lines : [{ label: p.taxLabel, percent: p.taxPercent }]);
    setTaxPercent(String(taxPercentFromLines(preset.lines) || p.taxPercent));
    setTaxLabel(taxLabelFromLines(preset.lines) || p.taxLabel);
    setTaxExemptNote(preset.exemptNote || "");
    setPaymentTerms(p.paymentTermsDefault);
  }

  function applyTaxPreset(id: TaxPresetId) {
    const preset = getTaxPreset(id);
    persistBranding({
      ...branding,
      taxPreset: id,
      countryCode: preset.countryCode || branding.countryCode,
    });
    setTaxLines(preset.lines);
    setTaxPercent(String(taxPercentFromLines(preset.lines)));
    setTaxLabel(taxLabelFromLines(preset.lines));
    setTaxExemptNote(preset.exemptNote || "");
  }

  function setTheme(theme: InvoiceTheme) {
    persistBranding({
      ...branding,
      theme,
      background: theme === "dark" ? "#0A0A0A" : "#FFFFFF",
      accent: theme === "dark" ? "#F5F5F5" : branding.accent === "#F5F5F5" ? "#0A0A0A" : branding.accent,
    });
  }

  function updateLine(id: string, patch: Partial<InvoiceLineItem>) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function commitRateDrafts(): InvoiceLineItem[] {
    return lines.map((line) => {
      const draft = rateDrafts[line.id];
      if (draft === undefined) return line;
      const parsed = parseMoneyInput(draft);
      if (parsed.ok) return { ...line, rate: parsed.value };
      return line;
    });
  }

  function validateForm(): boolean {
    const committed = commitRateDrafts();
    if (committed !== lines) setLines(committed);
    const errors: Record<string, string> = {};
    if (!clientId.trim()) {
      errors.clientId =
        lang === "fr" ? "Choisis un client." : "Pick a client.";
    }
    if (disc < 0 || disc > 100) {
      errors.discount = t("invoice.fieldDiscountInvalid");
    }
    if (dueDate && issuedAt && dueDate < issuedAt) {
      errors.dueDate = t("invoice.fieldDueBeforeIssued");
    }
    for (const line of committed) {
      if (!line.description.trim() && line.rate <= 0) continue;
      if (line.rate < 0) {
        errors.rate = t("invoice.fieldPriceNegative");
      }
      if (line.qty <= 0) {
        errors.qty = t("invoice.fieldQtyInvalid");
      }
    }
    if (
      !committed.some((l) => l.description.trim() && l.qty > 0 && l.rate > 0)
    ) {
      errors.lines =
        lang === "fr"
          ? "Ajoute au moins une ligne valide."
          : "Add at least one valid line.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      setLocalError(Object.values(errors)[0] || null);
      return false;
    }
    setLocalError(null);
    return true;
  }

  function buildInput(sendNow: boolean): CreateInvoiceInput {
    const title =
      lines.find((l) => l.description.trim())?.description.trim() ||
      (isQuote ? t("money.quotesDoc") : t("invoice.docInvoice"));
    return {
      documentKind: isQuote ? "quote" : "invoice",
      clientId: clientId.trim(),
      title,
      amountCents: Math.round(dueNow * 100),
      issuedAt: issuedAt || todayIso(),
      dueDate: dueDate || null,
      status: sendNow ? "sent" : "draft",
      sendNow,
      layout,
      lines: lines.filter((l) => l.description.trim() || l.rate > 0),
      discountPercent: disc,
      taxPercent: tax,
      taxLabel: taxLabelFromLines(taxLines) || taxLabel,
      taxLines,
      taxExemptNote: taxExemptNote || undefined,
      lateFeePercent: Number(lateFeePercent) || undefined,
      currency: profile.currency,
      countryCode: branding.countryCode,
      poNumber: poNumber.trim() || undefined,
      paymentTerms,
      clientEmail: clientEmail || undefined,
      clientCompany: selected?.company,
      projectId: projectId || null,
      projectTitle: selectedProject?.title,
      advanceApplied: adv || undefined,
      branding,
      invoiceId: defaults?.editInvoiceId,
    };
  }

  function pdfDoc() {
    return {
      branding,
      layout,
      number: invoiceNo,
      lines,
      discountPercent: disc,
      taxPercent: tax,
      taxLabel: taxLabelFromLines(taxLines) || taxLabel,
      taxLines,
      taxExemptNote: taxExemptNote || undefined,
      currency: profile.currency,
      issuedLabel: formatDisplayDate(issuedAt || todayIso(), locale),
      dueLabel: formatDisplayDate(dueDate, locale),
      poNumber,
      paymentTerms,
      clientName,
      clientEmail,
      clientCompany: selected?.company,
      advanceApplied: adv || undefined,
      labels,
      locale,
      poweredBy,
    };
  }

  async function handlePrimarySend(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!validateForm()) return;
    if (isQuote) {
      const quoteInput = buildInput(true);
      writeInvoiceBranding(branding);
      if (clientEmail) {
        const subject = t("money.quotesMailSubject", {
          business: branding.businessName || "Filary",
          title: quoteInput.title,
        });
        const body = t("money.quotesMailBody", {
          name: clientName || t("modals.client"),
          title: quoteInput.title,
          amount: formatMoney(dueNow, locale, profile.currency),
          business: branding.businessName || "Filary",
        });
        window.setTimeout(() => {
          window.location.href = `mailto:${encodeURIComponent(clientEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        }, 500);
      }
      await onSubmit(quoteInput, clientName || t("modals.client"));
      return;
    }
    if (!branding.fromEmail.trim()) {
      setLocalError(t("invoice.fromEmailRequired"));
      setBrandOpen(true);
      return;
    }
    if (!clientEmail) {
      setLocalError(t("invoice.clientEmailRequired"));
      return;
    }
    const input = buildInput(true);
    writeInvoiceBranding(branding);
    openInvoicePdfPrint(pdfDoc());
    const href = buildInvoiceMailto({
      to: clientEmail,
      fromEmail: branding.fromEmail.trim(),
      businessName: branding.businessName,
      invoiceNumber: invoiceNo,
      title: input.title,
      amountLabel: formatMoney(dueNow, locale, profile.currency),
      lang,
      dueLabel: formatDisplayDate(dueDate, locale) || undefined,
    });
    window.setTimeout(() => {
      window.location.href = href;
    }, 500);
    await onSubmit(input, clientName || t("modals.client"));
  }

  async function handleSaveDraft() {
    if (busy) return;
    if (!validateForm()) return;
    writeInvoiceBranding(branding);
    await onSubmit(buildInput(false), clientName || t("modals.client"));
  }

  const canSend =
    Boolean(clientId.trim()) &&
    (isQuote || Boolean(clientEmail)) &&
    (isQuote || Boolean(branding.fromEmail.trim())) &&
    lines.some((l) => l.description.trim() && l.qty > 0 && l.rate > 0) &&
    !busy;

  const themes: { id: InvoiceTheme; label: string }[] = [
    { id: "light", label: t("invoice.themeLight") },
    { id: "dark", label: t("invoice.themeDark") },
  ];

  const moneyFmt = (n: number) => {
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: profile.currency,
      }).format(n);
    } catch {
      return formatMoney(n);
    }
  };

  return (
    <PanelModal
      open={open}
      onClose={() => !busy && onClose()}
      title={isQuote ? t("money.quotesNewTitle") : t("invoice.newTitle")}
      description={isQuote ? t("money.quotesNewDesc") : t("invoice.newDesc")}
      extraWide
    >
      <form onSubmit={handlePrimarySend} className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,340px)]">
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-[12px] text-[var(--panel-text-muted)]">
                {t("invoice.layouts")}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {INVOICE_LAYOUTS.map((item) => {
                  const active = layout === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLayout(item.id)}
                      className={cn(
                        "rounded-[12px] border px-3 py-2.5 text-left transition-colors",
                        active
                          ? "border-[var(--panel-text)] bg-[var(--panel-card)]"
                          : "border-[var(--panel-border)] hover:bg-[var(--panel-hover)]"
                      )}
                    >
                      <span className="block text-[13px] font-kraftig">
                        {t(item.labelKey)}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-[var(--panel-text-muted)]">
                        {t(item.hintKey)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[14px] bg-[var(--panel-card)] p-3.5">
              <button
                type="button"
                onClick={() => setBrandOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-2 text-left"
              >
                <div>
                  <p className="text-[13px] font-kraftig">{t("invoice.branding")}</p>
                  <p className="mt-0.5 text-[12px] text-[var(--panel-text-muted)]">
                    {branding.businessName} · {branding.fromEmail} · {branding.countryCode}
                  </p>
                </div>
                <span className="text-[12px] text-[var(--panel-accent)]">
                  {brandOpen ? t("modals.hide") : t("modals.edit")}
                </span>
              </button>

              {brandOpen ? (
                <div className="mt-3 space-y-3 border-t border-[var(--panel-border)] pt-3">
                  <p className="text-[12px] leading-5 text-[var(--panel-text-muted)]">
                    {t("invoice.sendPrimaryHint")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try {
                          persistBranding({
                            ...branding,
                            logoDataUrl: await fileToLogoDataUrl(f),
                          });
                        } catch {
                          setLocalError(t("invoice.logoError"));
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--panel-border)] bg-[var(--panel-card)] px-3 text-[12px]"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      {branding.logoDataUrl ? t("invoice.changeLogo") : t("invoice.addLogo")}
                    </button>
                    {branding.logoDataUrl ? (
                      <button
                        type="button"
                        onClick={() => persistBranding({ ...branding, logoDataUrl: "" })}
                        className="inline-flex h-9 items-center gap-1 text-[12px] text-[var(--panel-text-muted)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t("invoice.removeLogo")}
                      </button>
                    ) : null}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <PanelField label={t("invoice.businessName")} required>
                      <input
                        className={panelInputClass}
                        value={branding.businessName}
                        onChange={(e) =>
                          persistBranding({ ...branding, businessName: e.target.value })
                        }
                      />
                    </PanelField>
                    <PanelField label={t("invoice.fromEmail")} required>
                      <input
                        type="email"
                        className={panelInputClass}
                        value={branding.fromEmail}
                        onChange={(e) =>
                          persistBranding({ ...branding, fromEmail: e.target.value })
                        }
                        placeholder="you@gmail.com"
                      />
                    </PanelField>
                    <PanelField label={t("modals.phone")}>
                      <input
                        className={panelInputClass}
                        value={branding.phone}
                        onChange={(e) =>
                          persistBranding({ ...branding, phone: e.target.value })
                        }
                      />
                    </PanelField>
                    <PanelField label={t("invoice.website")}>
                      <input
                        className={panelInputClass}
                        value={branding.website}
                        onChange={(e) =>
                          persistBranding({ ...branding, website: e.target.value })
                        }
                      />
                    </PanelField>
                    <PanelField label={t("invoice.pdfAddress")}>
                      <input
                        className={panelInputClass}
                        value={branding.address}
                        onChange={(e) =>
                          persistBranding({ ...branding, address: e.target.value })
                        }
                      />
                    </PanelField>
                    <PanelField label={t("invoice.taxId")}>
                      <input
                        className={panelInputClass}
                        value={branding.taxId}
                        onChange={(e) =>
                          persistBranding({ ...branding, taxId: e.target.value })
                        }
                      />
                    </PanelField>
                    <PanelField label={t("invoice.country")}>
                      <AdaptiveSelect
                        variant="panel"
                        value={branding.countryCode}
                        onChange={(v) => applyCountry(v)}
                        options={["CA", "US", "FR", "GB", "BE", "CH", "AU"].map(
                          (code) => ({ id: code, label: code }),
                        )}
                      />
                    </PanelField>
                    <PanelField label={t("invoice.theme")}>
                      <SegmentedControl
                        options={themes}
                        value={branding.theme}
                        onChange={setTheme}
                        layoutId="invoice-theme"
                      />
                    </PanelField>
                  </div>

                  <div>
                    <p className="mb-1.5 text-[12px] text-[var(--panel-text-muted)]">
                      {t("invoice.accent")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {ACCENTS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => persistBranding({ ...branding, accent: color })}
                          className={cn(
                            "h-7 w-7 rounded-full border-2",
                            branding.accent === color
                              ? "border-[var(--panel-text)]"
                              : "border-transparent"
                          )}
                          style={{ background: color }}
                          aria-label={color}
                        />
                      ))}
                      <input
                        type="color"
                        value={branding.accent}
                        onChange={(e) =>
                          persistBranding({ ...branding, accent: e.target.value })
                        }
                        className="h-7 w-7 cursor-pointer rounded-full border-0 bg-transparent p-0"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-[12px] text-[var(--panel-text-muted)]">
                      {t("invoice.background")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(branding.theme === "dark" ? BGS_DARK : BGS_LIGHT).map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() =>
                            persistBranding({ ...branding, background: color })
                          }
                          className={cn(
                            "h-7 w-7 rounded-full border-2",
                            branding.background === color
                              ? "border-[var(--panel-text)]"
                              : "border-[var(--panel-border)]"
                          )}
                          style={{ background: color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <PanelField label={t("modals.client")} required>
                <AdaptiveSelect
                  variant="panel"
                  value={clientId}
                  onChange={(v) => {
                    setClientId(v);
                    setProjectId("");
                  }}
                  placeholder={t("modals.selectClient")}
                  options={sortedClients.map((c) => ({
                    id: c.id,
                    label: getClientDisplayName(c) || c.company || t("modals.client"),
                  }))}
                />
              </PanelField>
              <PanelField label={t("invoice.projectOptional")}>
                <AdaptiveSelect
                  variant="panel"
                  value={projectId}
                  onChange={(id) => {
                    setProjectId(id);
                    const p = projects.find((x) => x.id === id);
                    if (p && !lines[0]?.description) {
                      updateLine(lines[0]!.id, {
                        description: p.title,
                        rate: p.amount || 0,
                      });
                    }
                  }}
                  options={[
                    { id: "" as const, label: t("invoice.noProject") },
                    ...clientProjects.map((p) => ({
                      id: p.id,
                      label: p.title,
                    })),
                  ]}
                />
              </PanelField>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[12px] text-[var(--panel-text-muted)]">
                  {t("invoice.lines")}
                </p>
                <button
                  type="button"
                  onClick={() => setLines((prev) => [...prev, newLineItem()])}
                  className="inline-flex items-center gap-1 text-[12px] text-[var(--panel-accent)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t("invoice.addLine")}
                </button>
              </div>
              <div className="space-y-2">
                {lines.map((line) => (
                  <div
                    key={line.id}
                    className="grid grid-cols-[1fr_56px_88px_28px] gap-2"
                  >
                    <input
                      className={panelInputClass}
                      placeholder={t("invoice.linePlaceholder")}
                      value={line.description}
                      onChange={(e) =>
                        updateLine(line.id, { description: e.target.value })
                      }
                    />
                    <input
                      className={panelInputClass}
                      inputMode="decimal"
                      value={line.qty || ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === "" || raw === "." || raw === ",") {
                          updateLine(line.id, { qty: 0 });
                          return;
                        }
                        const parsed = parseQtyInput(raw);
                        if (parsed.ok) updateLine(line.id, { qty: parsed.value });
                      }}
                      onBlur={(e) => {
                        const parsed = parseQtyInput(e.target.value || "0");
                        if (!parsed.ok) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            qty: t("invoice.fieldQtyInvalid"),
                          }));
                          return;
                        }
                        updateLine(line.id, { qty: parsed.value });
                      }}
                      aria-label={t("invoice.docQty")}
                      aria-invalid={Boolean(fieldErrors.qty)}
                    />
                    <input
                      className={panelInputClass}
                      inputMode="decimal"
                      value={
                        rateDrafts[line.id] ??
                        (line.rate === 0 ? "" : String(line.rate))
                      }
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw.includes("-")) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            rate: t("invoice.fieldPriceNegative"),
                          }));
                          return;
                        }
                        setRateDrafts((prev) => ({ ...prev, [line.id]: raw }));
                        // Live preview: apply as soon as the draft parses
                        // (including integers like "10"), never invent a fallback.
                        const parsed = parseMoneyInput(raw);
                        if (parsed.ok) {
                          setFieldErrors((prev) => {
                            const next = { ...prev };
                            delete next.rate;
                            return next;
                          });
                          updateLine(line.id, { rate: parsed.value });
                        } else if (raw.trim() === "") {
                          updateLine(line.id, { rate: 0 });
                        } else if (parsed.error === "too_large") {
                          setFieldErrors((prev) => ({
                            ...prev,
                            rate: t("invoice.fieldPriceTooLarge"),
                          }));
                        }
                      }}
                      onBlur={(e) => {
                        const raw = e.target.value.trim();
                        setRateDrafts((prev) => {
                          const next = { ...prev };
                          delete next[line.id];
                          return next;
                        });
                        if (!raw) {
                          updateLine(line.id, { rate: 0 });
                          return;
                        }
                        const parsed = parseMoneyInput(raw);
                        if (parsed.ok) {
                          setFieldErrors((prev) => {
                            const next = { ...prev };
                            delete next.rate;
                            return next;
                          });
                          updateLine(line.id, { rate: parsed.value });
                          return;
                        }
                        if (parsed.error === "negative") {
                          setFieldErrors((prev) => ({
                            ...prev,
                            rate: t("invoice.fieldPriceNegative"),
                          }));
                          updateLine(line.id, { rate: 0 });
                        } else if (parsed.error === "too_large") {
                          setFieldErrors((prev) => ({
                            ...prev,
                            rate: t("invoice.fieldPriceTooLarge"),
                          }));
                        }
                      }}
                      placeholder="0.00"
                      aria-invalid={Boolean(fieldErrors.rate)}
                      aria-label={t("invoice.docRate")}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setLines((prev) =>
                          prev.length <= 1 ? prev : prev.filter((l) => l.id !== line.id)
                        )
                      }
                      className="inline-flex h-10 items-center justify-center text-[var(--panel-text-muted)] hover:text-[var(--panel-danger)]"
                      aria-label={t("invoice.removeLine")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              {fieldErrors.rate || fieldErrors.qty || fieldErrors.lines ? (
                <p role="alert" className="text-[12px] text-[var(--panel-danger)]">
                  {fieldErrors.rate || fieldErrors.qty || fieldErrors.lines}
                </p>
              ) : null}
            </div>

            <PanelField label={t("invoice.taxPreset")}>
              <AdaptiveSelect
                variant="panel"
                value={(branding.taxPreset || "ca_gst") as TaxPresetId}
                onChange={(v) => applyTaxPreset(v)}
                options={TAX_PRESETS.map((p) => ({
                  id: p.id,
                  label: t(p.labelKey),
                }))}
              />
            </PanelField>

            <div className="grid gap-3 sm:grid-cols-2">
              {taxLines.map((line, idx) => (
                <PanelField key={`${line.label}-${idx}`} label={`${line.label} %`}>
                  <input
                    className={panelInputClass}
                    inputMode="decimal"
                    value={String(line.percent)}
                    onChange={(e) => {
                      const pct = Number(String(e.target.value).replace(",", ".")) || 0;
                      setTaxLines((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, percent: pct } : row
                        )
                      );
                      setTaxPercent(
                        String(
                          taxPercentFromLines(
                            taxLines.map((row, i) =>
                              i === idx ? { ...row, percent: pct } : row
                            )
                          )
                        )
                      );
                    }}
                  />
                </PanelField>
              ))}
              {!taxLines.length ? (
                <p className="text-[12px] text-[var(--panel-text-muted)] sm:col-span-2">
                  {taxExemptNote || t("invoice.noTax")}
                </p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <PanelField label={t("invoice.discountPct")}>
                <input
                  className={panelInputClass}
                  inputMode="decimal"
                  value={discountPercent}
                  onChange={(e) => {
                    setDiscountPercent(e.target.value);
                    setFieldErrors((prev) => {
                      const next = { ...prev };
                      delete next.discount;
                      return next;
                    });
                  }}
                  aria-invalid={Boolean(fieldErrors.discount)}
                />
                {fieldErrors.discount ? (
                  <p role="alert" className="mt-1 text-[12px] text-[var(--panel-danger)]">
                    {fieldErrors.discount}
                  </p>
                ) : null}
              </PanelField>
              <PanelField label={t("invoice.lateFeePct")}>
                <input
                  className={panelInputClass}
                  inputMode="decimal"
                  value={lateFeePercent}
                  onChange={(e) => setLateFeePercent(e.target.value)}
                  placeholder="0"
                />
              </PanelField>
              <PanelField label={t("invoice.advance")}>
                <input
                  className={panelInputClass}
                  inputMode="decimal"
                  value={advance}
                  onChange={(e) => setAdvance(e.target.value)}
                  placeholder="0.00"
                />
              </PanelField>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <PanelDatePicker
                  label={t("modals.dueDate")}
                  value={dueDate}
                  onChange={(v) => {
                    setDueDate(v);
                    setFieldErrors((prev) => {
                      const next = { ...prev };
                      delete next.dueDate;
                      return next;
                    });
                  }}
                />
                {fieldErrors.dueDate ? (
                  <p role="alert" className="mt-1 text-[12px] text-[var(--panel-danger)]">
                    {fieldErrors.dueDate}
                  </p>
                ) : null}
              </div>
              <PanelField label={t("invoice.docPo")}>
                <input
                  className={panelInputClass}
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                />
              </PanelField>
              <PanelField label={t("invoice.docTerms")}>
                <input
                  className={panelInputClass}
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                />
              </PanelField>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[12px] text-[var(--panel-text-muted)]">
              {t("invoice.preview")}
            </p>
            <InvoiceDocumentPreview
              branding={branding}
              layout={layout}
              number={invoiceNo}
              lines={lines}
              discountPercent={disc}
              taxPercent={tax}
              taxLabel={taxLabelFromLines(taxLines) || taxLabel}
              taxLines={taxLines}
              taxExemptNote={taxExemptNote || undefined}
              currency={profile.currency}
              issuedLabel={formatDisplayDate(todayIso(), locale)}
              dueLabel={formatDisplayDate(dueDate, locale)}
              poNumber={poNumber}
              paymentTerms={paymentTerms}
              clientName={clientName}
              clientEmail={clientEmail}
              clientCompany={selected?.company}
              advanceApplied={adv || undefined}
              labels={labels}
              formatMoney={moneyFmt}
              poweredBy={poweredBy}
            />
            <p className="text-[12px] font-kraftig tabular-nums">
              {t("invoice.docTotal")}: {moneyFmt(dueNow)}
            </p>
          </div>
        </div>

        {localError || error ? (
          <ErrorMessage>{localError || error}</ErrorMessage>
        ) : (
          <p className="text-[12px] leading-5 text-[var(--panel-text-muted)]">
            {t("invoice.sendPrimaryHint")}
          </p>
        )}

        <div className="flex flex-col gap-2 border-t border-[var(--panel-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <KivoButton
            type="button"
            variant="secondary"
            onClick={handleSaveDraft}
            disabled={busy || !clientId}
          >
            {busy ? t("modals.creating") : t("invoice.saveDraft")}
          </KivoButton>
          <div className="flex flex-wrap gap-2 sm:justify-end">
            <KivoButton type="button" variant="secondary" onClick={onClose} disabled={busy}>
              {t("modals.cancel")}
            </KivoButton>
            <KivoButton type="submit" disabled={!canSend}>
              {busy
                ? t("modals.creating")
                : isQuote
                  ? t("money.quotesSaveSend")
                  : t("invoice.sendPrimary")}
            </KivoButton>
          </div>
        </div>
      </form>
    </PanelModal>
  );
}
