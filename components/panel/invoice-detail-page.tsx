"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Download,
  Loader2,
  Pencil,
  Percent,
} from "lucide-react";

import { InvoiceDocumentPreview } from "@/components/panel/invoice-document";
import {
  InvoiceEmailDialog,
  type InvoiceEmailDraft,
} from "@/components/panel/invoice-email-dialog";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { formatMoney } from "@/lib/panel/format";
import { formatLocale } from "@/lib/panel/i18n";
import { DEFAULT_INVOICE_BRANDING } from "@/lib/panel/invoice-branding";
import {
  buildInvoiceMailto,
  downloadInvoicePdf,
} from "@/lib/panel/invoice-pdf";
import {
  getInvoiceById,
  getInvoices,
  mapLiveInvoices,
} from "@/lib/panel/money-list";
import {
  applyLateFeeDemo,
  applyLateFeeLive,
  computeLateFee,
  DEFAULT_LATE_FEE_PERCENT,
  mergeDemoInvoices,
} from "@/lib/panel/mutations";
import { usePanelCreate } from "@/lib/panel/panel-create";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import {
  buildReminderMailto,
  logDemoReminder,
} from "@/lib/panel/reminders";
import { ensureStripeChargesEnabled } from "@/lib/panel/stripe-connect";
import { useWorkspacePlan } from "@/lib/panel/use-workspace-plan";
import { filaryPoweredLabel } from "@/lib/panel/workspace-plan";
import { cn } from "@/lib/utils";

function formatWhen(value: string, locale: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const id = params?.id || "";
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { openCreateInvoice } = usePanelCreate();
  const { t, lang } = usePanelLocale();
  const { showPoweredBy } = useWorkspacePlan();
  const locale = formatLocale(lang);
  const poweredBy = showPoweredBy ? filaryPoweredLabel(lang) : null;
  const [demoTick, setDemoTick] = useState(0);
  const [payCopied, setPayCopied] = useState(false);
  const [editWarned, setEditWarned] = useState(false);
  const [feeBusy, setFeeBusy] = useState(false);
  const [feeError, setFeeError] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailDraft, setEmailDraft] = useState<InvoiceEmailDraft | null>(null);

  useEffect(() => {
    const onStore = () => setDemoTick((n) => n + 1);
    window.addEventListener("kivo:demo-store", onStore);
    return () => window.removeEventListener("kivo:demo-store", onStore);
  }, []);

  const invoices = useMemo(() => {
    void demoTick;
    if (!demoEnabled && live.data) return mapLiveInvoices(live.data);
    return mergeDemoInvoices(getInvoices(demoEnabled));
  }, [demoEnabled, live.data, demoTick]);

  const invoice = getInvoiceById(id, invoices);

  useEffect(() => {
    if (!invoice) return;
    if (searchParams.get("edit") !== "1") return;
    if (invoice.status === "paid") return;
    if (invoice.status === "sent" && !editWarned) {
      setEditWarned(true);
      // Sent invoices: open editor after a soft warning via confirm.
      const ok =
        typeof window === "undefined" ||
        window.confirm(
          lang === "fr"
            ? "Cette facture a déjà été envoyée. Modifier quand même ?"
            : "This invoice was already sent. Edit anyway?"
        );
      if (!ok) return;
    }
    openCreateInvoice({
      mode: "edit",
      editInvoiceId: invoice.id,
      editStatus: invoice.status,
      clientId: invoice.clientId,
      layout: invoice.layout,
      projectId: invoice.projectId,
      lines: invoice.lines,
      discountPercent: invoice.discountPercent,
      taxPercent: invoice.taxPercent,
      taxLines: invoice.taxLines,
      taxExemptNote: invoice.taxExemptNote,
      taxLabel: invoice.taxLabel,
      paymentTerms: invoice.paymentTerms,
      poNumber: invoice.poNumber,
      notes: invoice.notes,
      dueDate: invoice.dueDate,
      issuedAt: invoice.issuedAt,
      branding: invoice.branding,
      countryCode: invoice.countryCode,
      currency: invoice.currency,
      advanceApplied: invoice.advanceApplied,
    });
    // Strip ?edit=1 without remount thrash
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("edit");
      window.history.replaceState({}, "", url.pathname);
    }
  }, [invoice, searchParams, openCreateInvoice, lang, editWarned]);

  if (!invoice) {
    return (
      <PanelShell title={t("invoice.detailTitle")} wide hideTitle>
        <Link
          href="/dashboard/invoices"
          className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-[var(--panel-text-muted)] hover:text-[var(--panel-text)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("invoice.back")}
        </Link>
        <p className="text-[15px] font-kraftig">{t("invoice.notFound")}</p>
      </PanelShell>
    );
  }

  const inv = invoice;
  const branding = inv.branding || DEFAULT_INVOICE_BRANDING;
  const lines = inv.lines || [
    {
      id: "1",
      description: inv.title,
      qty: 1,
      rate: inv.amount,
    },
  ];
  const labels = {
    invoice: t("invoice.docInvoice"),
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

  const moneyFmt = (n: number) => {
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: inv.currency || "CAD",
      }).format(n);
    } catch {
      return formatMoney(n);
    }
  };

  function issuedLabel() {
    const raw = inv.issuedAt;
    if (!raw) return t("invoice.issuedUnknown");
    const d = new Date(`${raw}T12:00:00`);
    if (Number.isNaN(d.getTime())) return t("invoice.issuedUnknown");
    return d.toLocaleDateString(locale, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  function dueLabel() {
    if (!inv.dueDate) return "—";
    const d = new Date(`${inv.dueDate}T12:00:00`);
    return d.toLocaleDateString(locale, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  /** Retourne true si le téléchargement a démarré (utilisé aussi par handleSend). */
  async function runPdfDownload(): Promise<boolean> {
    try {
      return await downloadInvoicePdf(
        {
          branding,
          layout: inv.layout || "classic",
          number: inv.number,
          lines,
          discountPercent: inv.discountPercent || 0,
          taxPercent: inv.lines?.length ? inv.taxPercent || 0 : 0,
          taxLines: inv.taxLines,
          taxExemptNote: inv.taxExemptNote,
          taxLabel: inv.taxLabel || "Tax",
          currency: inv.currency || "CAD",
          issuedLabel: issuedLabel(),
          dueLabel: dueLabel(),
          poNumber: inv.poNumber || "",
          paymentTerms: inv.paymentTerms || "Net 30",
          clientName: inv.clientName,
          clientEmail: inv.clientEmail || "",
          clientCompany: inv.clientCompany,
          clientAddress: inv.clientAddress,
          advanceApplied: inv.advanceApplied,
          labels,
          locale,
          poweredBy,
        },
        lang
      );
    } catch {
      return false;
    }
  }

  async function handlePdf() {
    if (pdfBusy) return;
    setPdfBusy(true);
    setPdfError(null);
    try {
      const ok = await runPdfDownload();
      if (!ok) {
        setPdfError(t("invoice.pdfError"));
      }
    } finally {
      setPdfBusy(false);
    }
  }

  function handleEdit() {
    if (inv.status === "paid") return;
    if (inv.status === "sent") {
      const ok = window.confirm(
        lang === "fr"
          ? "Cette facture a déjà été envoyée. Modifier quand même ?"
          : "This invoice was already sent. Edit anyway?"
      );
      if (!ok) return;
    }
    openCreateInvoice({
      mode: "edit",
      editInvoiceId: inv.id,
      editStatus: inv.status,
      clientId: inv.clientId,
      layout: inv.layout,
      projectId: inv.projectId,
      lines: inv.lines,
      discountPercent: inv.discountPercent,
      taxPercent: inv.taxPercent,
      taxLines: inv.taxLines,
      taxExemptNote: inv.taxExemptNote,
      taxLabel: inv.taxLabel,
      paymentTerms: inv.paymentTerms,
      poNumber: inv.poNumber,
      notes: inv.notes,
      dueDate: inv.dueDate,
      issuedAt: inv.issuedAt,
      branding: inv.branding,
      countryCode: inv.countryCode,
      currency: inv.currency,
      advanceApplied: inv.advanceApplied,
    });
  }

  async function handleApplyLateFee() {
    if (inv.status !== "overdue" || (inv.lateFeeApplied || 0) > 0 || feeBusy) {
      return;
    }
    let percent = inv.lateFeePercent || 0;
    if (!(percent > 0)) {
      const raw = window.prompt(
        t("invoice.lateFeePrompt"),
        String(DEFAULT_LATE_FEE_PERCENT)
      );
      if (raw == null) return;
      percent = Number(raw.replace(",", ".").replace("%", "").trim());
      if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
        setFeeError(t("invoice.lateFeeInvalid"));
        return;
      }
    }
    const fee = computeLateFee(inv.amount, percent);
    const ok = window.confirm(
      t("invoice.lateFeeConfirm", {
        percent,
        fee: moneyFmt(fee),
        total: moneyFmt(inv.amount + fee),
      })
    );
    if (!ok) return;
    setFeeBusy(true);
    setFeeError(null);
    try {
      if (demoEnabled) {
        const result = applyLateFeeDemo(inv, percent);
        if (!result.ok) setFeeError(result.error);
        setDemoTick((n) => n + 1);
        return;
      }
      const token = session?.accessToken;
      if (!token) {
        setFeeError(t("invoice.lateFeeInvalid"));
        return;
      }
      const result = await applyLateFeeLive({
        accessToken: token,
        invoice: inv,
        percent,
      });
      if (!result.ok) {
        setFeeError(result.error);
        return;
      }
      live.refresh();
    } finally {
      setFeeBusy(false);
    }
  }

  async function handleSend() {
    if (!inv.clientEmail || !branding.fromEmail) return;
    let payUrl: string | undefined;
    if (!demoEnabled) {
      const ready = await ensureStripeChargesEnabled();
      if (ready) payUrl = `${window.location.origin}/pay/${inv.id}`;
    }
    const href = buildInvoiceMailto({
      to: inv.clientEmail,
      fromEmail: branding.fromEmail,
      businessName: branding.businessName,
      invoiceNumber: inv.number,
      title: inv.title,
      amountLabel: moneyFmt(inv.amount),
      lang,
      payUrl,
    });
    // Parse mailto into editable dialog fields.
    const q = href.indexOf("?");
    const params = new URLSearchParams(q >= 0 ? href.slice(q + 1) : "");
    setEmailDraft({
      to: inv.clientEmail,
      subject: params.get("subject") || "",
      body: params.get("body") || "",
    });
    setEmailOpen(true);
  }

  async function confirmEmailSend(next: InvoiceEmailDraft) {
    setEmailOpen(false);
    setPdfBusy(true);
    setPdfError(null);
    try {
      const ok = await runPdfDownload();
      if (!ok) setPdfError(t("invoice.pdfError"));
    } finally {
      setPdfBusy(false);
    }
    const params = new URLSearchParams({
      subject: next.subject,
      body: next.body,
    });
    window.setTimeout(() => {
      window.location.href = `mailto:${encodeURIComponent(next.to)}?${params.toString()}`;
    }, 450);
  }

  function handleRemindNow() {
    if (demoEnabled) logDemoReminder(inv, lang);
    window.location.assign(buildReminderMailto({ invoice: inv, lang }));
  }

  const HISTORY_KEYS: Record<string, string> = {
    "Invoice created": "invoice.historyCreated",
    "Sent via your email": "invoice.historySent",
    "Marked overdue": "invoice.historyOverdue",
    "Reminder sent": "invoice.historyReminder",
    "Payment received": "invoice.historyPayment",
    "Linked to project": "invoice.historyLinkedProject",
    "Linked to client": "invoice.historyLinkedClient",
    "Advance applied": "invoice.historyAdvance",
  };
  const historyTitle = (title: string) =>
    HISTORY_KEYS[title] ? t(HISTORY_KEYS[title]!) : title;
  const STATUS_KEYS: Record<string, string> = {
    draft: "money.statusDraft",
    sent: "money.statusSent",
    paid: "money.statusPaid",
    overdue: "money.statusOverdue",
  };
  const statusLabel = (status: string) =>
    STATUS_KEYS[status] ? t(STATUS_KEYS[status]!) : status;

  const history = [...(inv.history || [])].sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()
  );

  return (
    <PanelShell title={inv.number} wide hideTitle>
      <Link
        href="/dashboard/invoices"
        className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-[var(--panel-text-muted)] hover:text-[var(--panel-text)]"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("invoice.back")}
      </Link>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-kraftig text-[28px] tracking-[-0.04em]">
            {inv.number}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--panel-text-muted)]">
            {inv.title} · {inv.clientName} · {moneyFmt(inv.amount)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {inv.status === "overdue" && !(inv.lateFeeApplied && inv.lateFeeApplied > 0) ? (
            <KivoButton
              type="button"
              variant="secondary"
              className="gap-1.5"
              onClick={() => void handleApplyLateFee()}
              disabled={feeBusy}
            >
              <Percent className="h-4 w-4" />
              {t("invoice.applyLateFee")}
            </KivoButton>
          ) : null}
          {inv.status !== "paid" ? (
            <KivoButton
              type="button"
              variant="secondary"
              className="gap-1.5"
              onClick={handleEdit}
            >
              <Pencil className="h-4 w-4" />
              {t("invoice.actionEdit")}
            </KivoButton>
          ) : null}
          <KivoButton
            type="button"
            variant="secondary"
            className="gap-1.5"
            onClick={() => void handlePdf()}
            disabled={pdfBusy}
            aria-busy={pdfBusy}
          >
            {pdfBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {pdfBusy ? t("invoice.pdfPreparing") : t("invoice.downloadPdf")}
          </KivoButton>
          <KivoButton
            type="button"
            className="gap-1.5"
            onClick={() => void handleSend()}
            disabled={!inv.clientEmail}
          >
            <Mail className="h-4 w-4" />
            {t("invoice.sendPrimary")}
          </KivoButton>
          {inv.status === "overdue" || inv.status === "sent" ? (
            <KivoButton
              type="button"
              variant="secondary"
              className="gap-1.5"
              onClick={handleRemindNow}
              disabled={!inv.clientEmail}
            >
              {t("invoice.remindNow")}
            </KivoButton>
          ) : null}
        </div>
      </div>

      {pdfError ? (
        <p
          role="alert"
          className="mb-4 rounded-[10px] bg-[var(--panel-card)] px-3 py-2 text-[13px] text-[var(--panel-danger)]"
        >
          {pdfError}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <div className="mx-auto w-full max-w-[380px] lg:mx-0">
            <InvoiceDocumentPreview
              branding={branding}
              layout={inv.layout || "classic"}
              number={inv.number}
              lines={lines}
              discountPercent={inv.discountPercent || 0}
              taxPercent={inv.taxPercent || 0}
              taxLabel={inv.taxLabel || "Tax"}
              taxLines={inv.taxLines}
              currency={inv.currency || "CAD"}
              issuedLabel={issuedLabel()}
              dueLabel={dueLabel()}
              poNumber={inv.poNumber || ""}
              paymentTerms={inv.paymentTerms || "Net 30"}
              clientName={inv.clientName}
              clientEmail={inv.clientEmail || ""}
              clientCompany={inv.clientCompany}
              clientAddress={inv.clientAddress}
              advanceApplied={inv.advanceApplied}
              labels={labels}
              formatMoney={moneyFmt}
              poweredBy={poweredBy}
            />
          </div>
        </div>

        <div className="space-y-4">
          <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-4">
            <h2 className="font-kraftig text-[15px]">{t("invoice.history")}</h2>
            <ul className="mt-3 space-y-3">
              {history.map((event) => (
                <li
                  key={event.id}
                  className="border-b border-[var(--panel-border)] pb-3 last:border-0 last:pb-0"
                >
                  <p className="text-[13px] font-kraftig">
                    {historyTitle(event.title)}
                  </p>
                  {event.detail ? (
                    <p className="mt-0.5 text-[12px] text-[var(--panel-text-muted)]">
                      {event.detail}
                    </p>
                  ) : null}
                  <p className="mt-1 text-[11px] text-[var(--panel-text-muted)]">
                    {formatWhen(event.at, locale)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {!demoEnabled ? (
            <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-4">
              <h2 className="font-kraftig text-[15px]">{t("invoice.payLink")}</h2>
              <p className="mt-2 text-[13px] text-[var(--panel-text-muted)]">
                {t("invoice.payLinkHint")}
              </p>
              <KivoButton
                type="button"
                variant="secondary"
                className="mt-3"
                onClick={() => {
                  void (async () => {
                    const ready = await ensureStripeChargesEnabled();
                    if (!ready) return;
                    const url = `${window.location.origin}/pay/${inv.id}`;
                    try {
                      await navigator.clipboard.writeText(url);
                      setPayCopied(true);
                      window.setTimeout(() => setPayCopied(false), 2000);
                    } catch {
                      setPdfError(t("invoice.copyFailed"));
                    }
                  })();
                }}
              >
                {payCopied ? t("invoice.payLinkCopied") : t("invoice.copyPayLink")}
              </KivoButton>
              {payCopied ? (
                <p
                  role="status"
                  className="mt-2 text-[12px] text-[var(--panel-growth)]"
                >
                  {t("invoice.payLinkCopiedToast")}
                </p>
              ) : null}
            </section>
          ) : null}

          <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-4">
            <h2 className="font-kraftig text-[15px]">{t("invoice.links")}</h2>
            <div className="mt-3 space-y-2 text-[13px]">
              <Link
                href={`/dashboard/clients/${inv.clientId}`}
                className="block text-[var(--panel-accent)] hover:underline"
              >
                {t("invoice.clientHistory")}: {inv.clientName}
              </Link>
              {inv.projectTitle ? (
                <Link
                  href="/dashboard/work"
                  className="block text-[var(--panel-accent)] hover:underline"
                >
                  {t("invoice.projectHistory")}: {inv.projectTitle}
                </Link>
              ) : (
                <p className="text-[var(--panel-text-muted)]">
                  {t("invoice.noProjectLinked")}
                </p>
              )}
              {inv.advanceApplied ? (
                <p className="text-[var(--panel-text-muted)]">
                  {t("invoice.advanceSynced")}: {moneyFmt(inv.advanceApplied)}
                </p>
              ) : null}
              {inv.lateFeeApplied ? (
                <p className="text-[var(--panel-text-muted)]">
                  {t("invoice.lateFeeApplied")}: {moneyFmt(inv.lateFeeApplied)}
                  {inv.lateFeePercent ? ` (${inv.lateFeePercent}%)` : ""}
                </p>
              ) : null}
              {feeError ? (
                <p className="text-[var(--panel-danger)]">{feeError}</p>
              ) : null}
            </div>
          </section>

          <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-4">
            <h2 className="font-kraftig text-[15px]">{t("clients.status")}</h2>
            <p
              className={cn(
                "mt-2 inline-flex rounded-full px-2.5 py-1 text-[12px] font-kraftig",
                inv.status === "overdue"
                  ? "bg-[color-mix(in_srgb,var(--panel-danger)_14%,transparent)] text-[var(--panel-danger)]"
                  : inv.status === "paid"
                    ? "bg-[color-mix(in_srgb,var(--panel-growth)_14%,transparent)] text-[var(--panel-growth)]"
                    : "bg-[var(--panel-elevated)] text-[var(--panel-text-muted)]"
              )}
            >
              {statusLabel(inv.status)}
            </p>
          </section>
        </div>
      </div>

      <InvoiceEmailDialog
        open={emailOpen}
        onClose={() => setEmailOpen(false)}
        draft={emailDraft}
        onSend={(next) => void confirmEmailSend(next)}
      />
    </PanelShell>
  );
}
