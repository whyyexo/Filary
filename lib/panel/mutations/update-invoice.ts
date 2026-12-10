import type { InvoiceRecord, InvoiceStatus } from "@/lib/panel/money-list";
import {
  addDemoCreatedPayment,
  patchDemoInvoice,
} from "@/lib/panel/mutations/demo-store";
import type {
  CreateInvoiceInput,
  MutationResult,
} from "@/lib/panel/mutations/types";
import {
  amountCentsFromDetails,
  detailsFromCreateInput,
  todayIsoDate,
} from "@/lib/panel/invoice-details";
import { validateCreateInvoiceInput } from "@/lib/panel/mutations/create-invoice";
import { trackHelios } from "@/lib/helios/track";
import { createAuthedSupabase } from "@/lib/supabase/browser";

function historyTitle(status: InvoiceStatus) {
  switch (status) {
    case "paid":
      return "Marked as paid";
    case "sent":
      return "Marked as sent";
    case "overdue":
      return "Marked overdue";
    case "cancelled":
      return "Cancelled";
    case "draft":
      return "Back to draft";
    default:
      return "Status updated";
  }
}

export function updateInvoiceStatusDemo(
  invoice: InvoiceRecord,
  status: InvoiceStatus
): MutationResult<InvoiceRecord> {
  const now = new Date().toISOString();
  const history = [
    {
      id: `h_${Date.now().toString(36)}`,
      at: now,
      kind:
        status === "paid"
          ? ("paid" as const)
          : status === "sent"
            ? ("sent" as const)
            : ("updated" as const),
      title: historyTitle(status),
    },
    ...(invoice.history || []),
  ];
  const patch = {
    status,
    paidAt: status === "paid" ? now : status === "draft" ? null : invoice.paidAt,
    issuedAt:
      status === "sent" && !invoice.issuedAt
        ? now.slice(0, 10)
        : invoice.issuedAt,
    history,
  };
  patchDemoInvoice(invoice.id, patch);
  if (status === "paid") {
    // Payment must match the invoice total exactly (never a stale preview amount).
    addDemoCreatedPayment({
      id: `pay_inv_${invoice.id}`,
      clientId: invoice.clientId,
      clientName: invoice.clientName,
      projectTitle: invoice.title,
      amount: invoice.amount,
      feeRate: 0.02,
      paidAt: now,
      method: "card",
    });
  }
  trackHelios(status === "paid" ? "invoice_paid" : `invoice_${status}`, {
    invoice_id: invoice.id,
    status,
    amount: invoice.amount,
    demo: true,
  });
  if (status === "paid") {
    trackHelios("payment_recorded", {
      invoice_id: invoice.id,
      amount: invoice.amount,
      demo: true,
    });
  }
  return { ok: true, data: { ...invoice, ...patch } };
}

export async function updateInvoiceStatusLive(opts: {
  accessToken: string;
  workspaceId?: string;
  invoiceId: string;
  status: InvoiceStatus;
  /** Major units — required when marking paid so the payment matches the invoice. */
  amountMajor?: number;
  clientId?: string;
  currency?: string;
  title?: string;
}): Promise<MutationResult<{ id: string; status: InvoiceStatus }>> {
  return { ok: false, error: "proprietary_omitted" } as never;
}

/** Full content update (edit draft / sent with warning). */
export function updateInvoiceContentDemo(
  invoiceId: string,
  input: CreateInvoiceInput,
  clientName: string,
  previous: InvoiceRecord
): MutationResult<InvoiceRecord> {
  const invalid = validateCreateInvoiceInput(input);
  if (invalid) return { ok: false, error: invalid };
  if (previous.status === "paid") {
    return { ok: false, error: "Paid invoices are locked." };
  }
  const details = detailsFromCreateInput(input);
  const { amountCents } = amountCentsFromDetails(details);
  const now = new Date().toISOString();
  const next: InvoiceRecord = {
    ...previous,
    title: input.title.trim() || previous.title,
    clientId: input.clientId.trim(),
    clientName,
    clientEmail: input.clientEmail,
    clientCompany: input.clientCompany,
    clientAddress: input.clientAddress,
    projectId: input.projectId || undefined,
    projectTitle: input.projectTitle,
    amount: amountCents / 100,
    issuedAt: input.issuedAt || previous.issuedAt || todayIsoDate(),
    dueDate: input.dueDate ?? null,
    lines: details.lines,
    discountPercent: details.discountPercent,
    taxPercent: details.taxPercent,
    taxLabel: details.taxLabel,
    taxLines: details.taxLines,
    taxExemptNote: details.taxExemptNote,
    currency: details.currency,
    countryCode: details.countryCode,
    poNumber: details.poNumber,
    paymentTerms: details.paymentTerms,
    notes: details.notes,
    layout: details.layout || "classic",
    branding: details.branding,
    advanceApplied: details.advanceApplied,
    history: [
      {
        id: `h_${Date.now().toString(36)}`,
        at: now,
        kind: "updated",
        title: "Invoice updated",
      },
      ...(previous.history || []),
    ],
  };
  patchDemoInvoice(invoiceId, next);
  return { ok: true, data: next };
}

export async function updateInvoiceContentLive(opts: {
  accessToken: string;
  invoiceId: string;
  input: CreateInvoiceInput;
  previousStatus: InvoiceStatus;
}): Promise<MutationResult<{ id: string }>> {
  return { ok: false, error: "proprietary_omitted" } as never;
}

export const DEFAULT_LATE_FEE_PERCENT = 2;

/** Late fee in major units, rounded to cents. */
export function computeLateFee(amount: number, percent: number) {
  const pct = Number.isFinite(percent) && percent > 0 ? percent : 0;
  return Math.round(amount * (pct / 100) * 100) / 100;
}

export function applyLateFeeDemo(
  invoice: InvoiceRecord,
  percent: number
): MutationResult<InvoiceRecord> {
  if (invoice.status !== "overdue") {
    return { ok: false, error: "Late fees apply to overdue invoices only." };
  }
  if ((invoice.lateFeeApplied || 0) > 0) {
    return { ok: false, error: "Late fee already applied." };
  }
  const fee = computeLateFee(invoice.amount, percent);
  if (!(fee > 0)) return { ok: false, error: "Late fee must be greater than zero." };
  const now = new Date().toISOString();
  const patch: Partial<InvoiceRecord> = {
    amount: Math.round((invoice.amount + fee) * 100) / 100,
    lateFeePercent: percent,
    lateFeeApplied: fee,
    history: [
      {
        id: `h_fee_${Date.now().toString(36)}`,
        at: now,
        kind: "updated",
        title: "Late fee applied",
        detail: `${percent}% · $${fee.toFixed(2)}`,
      },
      ...(invoice.history || []),
    ],
  };
  patchDemoInvoice(invoice.id, patch);
  trackHelios("invoice_late_fee_applied", {
    invoice_id: invoice.id,
    amount: fee,
    demo: true,
  });
  return { ok: true, data: { ...invoice, ...patch } };
}

export async function applyLateFeeLive(opts: {
  accessToken: string;
  invoice: InvoiceRecord;
  percent: number;
}): Promise<MutationResult<{ id: string; lateFeeApplied: number }>> {
  return { ok: false, error: "proprietary_omitted" } as never;
}
