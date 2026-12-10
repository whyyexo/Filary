import type { InvoiceBranding } from "@/lib/panel/invoice-branding";
import {
  computeInvoiceTotals,
  type InvoiceLayoutId,
  type InvoiceLineItem,
} from "@/lib/panel/invoice-model";
import type { CreateInvoiceInput } from "@/lib/panel/mutations/types";
import {
  taxLabelFromLines,
  taxPercentFromLines,
} from "@/lib/panel/tax-presets";

export type InvoiceDetailsPayload = {
  lines: InvoiceLineItem[];
  discountPercent: number;
  taxPercent: number;
  taxLabel?: string;
  /** Multi-line taxes (TPS + TVQ, etc.) */
  taxLines?: { label: string; percent: number }[];
  taxExemptNote?: string;
  lateFeePercent?: number;
  lateFeeFixed?: number;
  lateFeeApplied?: number;
  layout?: InvoiceLayoutId;
  branding?: InvoiceBranding;
  poNumber?: string;
  paymentTerms?: string;
  notes?: string;
  advanceApplied?: number;
  countryCode?: string;
  currency?: string;
  clientEmail?: string;
  clientCompany?: string;
  clientAddress?: string;
  projectTitle?: string;
  documentKind?: "invoice" | "quote";
};

export function detailsFromCreateInput(
  input: CreateInvoiceInput
): InvoiceDetailsPayload {
  return {
    lines: input.lines.map((l) => ({
      id: l.id,
      description: l.description.trim(),
      qty: l.qty,
      rate: l.rate,
    })),
    discountPercent: input.discountPercent || 0,
    taxPercent: input.taxLines?.length
      ? taxPercentFromLines(input.taxLines)
      : input.taxPercent || 0,
    taxLabel: input.taxLines?.length
      ? taxLabelFromLines(input.taxLines)
      : input.taxLabel,
    taxLines: input.taxLines,
    taxExemptNote: input.taxExemptNote,
    lateFeePercent: input.lateFeePercent,
    lateFeeFixed: input.lateFeeFixed,
    layout: input.layout || input.template || "classic",
    branding: input.branding,
    poNumber: input.poNumber,
    paymentTerms: input.paymentTerms,
    notes: input.notes,
    advanceApplied: input.advanceApplied,
    countryCode: input.countryCode,
    currency: input.currency,
    clientEmail: input.clientEmail,
    clientCompany: input.clientCompany,
    clientAddress: input.clientAddress,
    projectTitle: input.projectTitle,
    documentKind: input.documentKind,
  };
}

export function parseInvoiceDetails(
  raw: unknown
): InvoiceDetailsPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as Record<string, unknown>;
  const linesRaw = Array.isArray(d.lines) ? d.lines : null;
  if (!linesRaw?.length) return null;
  const lines: InvoiceLineItem[] = linesRaw
    .map((item, i) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const qty = Number(row.qty);
      const rate = Number(row.rate);
      if (!Number.isFinite(qty) || !Number.isFinite(rate)) return null;
      return {
        id: String(row.id || `line_${i}`),
        description: String(row.description || ""),
        qty,
        rate,
      };
    })
    .filter(Boolean) as InvoiceLineItem[];
  if (!lines.length) return null;
  return {
    lines,
    discountPercent: Number(d.discountPercent) || 0,
    taxPercent: Number(d.taxPercent) || 0,
    taxLabel: typeof d.taxLabel === "string" ? d.taxLabel : undefined,
    taxLines: Array.isArray(d.taxLines)
      ? (d.taxLines as { label: string; percent: number }[])
          .filter((l) => l && typeof l.label === "string")
          .map((l) => ({
            label: String(l.label),
            percent: Number(l.percent) || 0,
          }))
      : undefined,
    taxExemptNote:
      typeof d.taxExemptNote === "string" ? d.taxExemptNote : undefined,
    lateFeePercent: Number(d.lateFeePercent) || undefined,
    lateFeeFixed: Number(d.lateFeeFixed) || undefined,
    lateFeeApplied: Number(d.lateFeeApplied) || undefined,
    layout: (d.layout as InvoiceLayoutId) || "classic",
    branding: d.branding as InvoiceBranding | undefined,
    poNumber: typeof d.poNumber === "string" ? d.poNumber : undefined,
    paymentTerms:
      typeof d.paymentTerms === "string" ? d.paymentTerms : undefined,
    notes: typeof d.notes === "string" ? d.notes : undefined,
    advanceApplied: Number(d.advanceApplied) || undefined,
    countryCode: typeof d.countryCode === "string" ? d.countryCode : undefined,
    currency: typeof d.currency === "string" ? d.currency : undefined,
    clientEmail: typeof d.clientEmail === "string" ? d.clientEmail : undefined,
    clientCompany:
      typeof d.clientCompany === "string" ? d.clientCompany : undefined,
    clientAddress:
      typeof d.clientAddress === "string" ? d.clientAddress : undefined,
    projectTitle:
      typeof d.projectTitle === "string" ? d.projectTitle : undefined,
    documentKind: d.documentKind === "quote" ? "quote" : "invoice",
  };
}

/** Server/source-of-truth totals from lines (never tax a TTC blob). */
export function amountCentsFromDetails(details: InvoiceDetailsPayload): {
  totals: ReturnType<typeof computeInvoiceTotals>;
  amountCents: number;
  taxCents: number;
  discountCents: number;
} {
  const totals = computeInvoiceTotals(
    details.lines,
    details.discountPercent || 0,
    details.taxPercent || 0,
    {
      taxLines: details.taxLines,
      lateFeeAmount: details.lateFeeApplied || 0,
    }
  );
  const advance = details.advanceApplied || 0;
  const due = Math.max(0, totals.total - advance);
  return {
    totals,
    amountCents: Math.round(due * 100),
    taxCents: Math.round(totals.taxAmount * 100),
    discountCents: Math.round(totals.discountAmount * 100),
  };
}

/** INV-2026-0001 style, unique sequence per workspace year. */
export function nextInvoiceNumber(
  existing: string[],
  year = new Date().getFullYear()
): string {
  const re = new RegExp(`^INV-${year}-(\\d+)$`, "i");
  let max = 0;
  for (const n of existing) {
    const m = String(n || "").trim().match(re);
    if (m) max = Math.max(max, Number(m[1]));
  }
  // Also accept legacy INV-1041 → continue sequence in current year only
  // when no YYYY numbers exist yet, seed from highest trailing digits.
  if (max === 0) {
    for (const n of existing) {
      const m = String(n || "").match(/(\d+)\s*$/);
      if (m) max = Math.max(max, Number(m[1]));
    }
    // Don't jump to 1042 for new accounts with demo-looking leftovers
    if (max > 9000) max = 0;
  }
  return `INV-${year}-${String(max + 1).padStart(4, "0")}`;
}

export function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}
