/**
 * Invoice PDF byte generation — proprietary layout omitted.
 * See SOURCE_AVAILABLE.md.
 */
import type { InvoiceLineItem } from "@/lib/panel/invoice-model";
import { PROPRIETARY_OMITTED } from "@/lib/proprietary";

export type InvoicePdfBytesInput = {
  number: string;
  businessName: string;
  fromEmail?: string;
  clientName: string;
  clientEmail?: string;
  clientCompany?: string;
  lines: InvoiceLineItem[];
  discountPercent?: number;
  taxPercent?: number;
  taxLines?: { label: string; percent: number }[];
  currency?: string;
  locale?: string;
  issuedLabel?: string;
  dueLabel?: string;
  poNumber?: string;
  paymentTerms?: string;
  advanceApplied?: number;
  lateFeeAmount?: number;
  lang?: "en" | "fr";
};

export async function buildInvoicePdfBytes(
  _input: InvoicePdfBytesInput,
): Promise<Uint8Array> {
  throw new Error(PROPRIETARY_OMITTED);
}

export function invoicePdfFileName(number: string, lang: "en" | "fr" = "en") {
  const safe = number.replace(/[^\w.-]+/g, "_") || "invoice";
  return lang === "fr" ? `facture-${safe}.pdf` : `invoice-${safe}.pdf`;
}
