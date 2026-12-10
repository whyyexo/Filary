import type { InvoiceBranding } from "@/lib/panel/invoice-branding";
import type {
  InvoiceHistoryEvent,
  InvoiceLayoutId,
  InvoiceLineItem,
} from "@/lib/panel/invoice-model";

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

export type InvoiceRecord = {
  id: string;
  number: string;
  title: string;
  clientId: string;
  clientName: string;
  clientEmail?: string;
  clientCompany?: string;
  clientAddress?: string;
  projectId?: string;
  projectTitle?: string;
  amount: number;
  status: InvoiceStatus;
  issuedAt: string | null;
  dueDate: string | null;
  paidAt: string | null;
  /** Full PDF payload (demo + local). Live maps fill a minimal default. */
  lines?: InvoiceLineItem[];
  discountPercent?: number;
  taxPercent?: number;
  taxLabel?: string;
  taxLines?: { label: string; percent: number }[];
  taxExemptNote?: string;
  currency?: string;
  countryCode?: string;
  poNumber?: string;
  paymentTerms?: string;
  notes?: string;
  layout?: InvoiceLayoutId;
  branding?: InvoiceBranding;
  history?: InvoiceHistoryEvent[];
  advanceApplied?: number;
  lateFeePercent?: number;
  lateFeeFixed?: number;
  /** Fee in major units already added to the total. */
  lateFeeApplied?: number;
};

export function invoiceDisplayTitle(inv: InvoiceRecord) {
  if (inv.title?.trim()) return inv.title;
  const first = inv.lines?.[0]?.description?.trim();
  return first || inv.number;
}
