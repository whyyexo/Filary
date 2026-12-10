import { todayIsoDate } from "@/lib/panel/invoice-details";
import type { InvoiceRecord } from "@/lib/panel/money-list";
import {
  createInvoiceDemo,
  createInvoiceLive,
} from "@/lib/panel/mutations/create-invoice";
import type {
  CreateInvoiceInput,
  MutationResult,
} from "@/lib/panel/mutations/types";
import {
  patchDemoQuote,
  type QuoteRecord,
  type QuoteStatus,
} from "@/lib/panel/quotes";
import { trackHelios } from "@/lib/helios/track";
import { createAuthedSupabase } from "@/lib/supabase/browser";

function historyTitle(status: QuoteStatus) {
  switch (status) {
    case "sent":
      return "Quote sent";
    case "accepted":
      return "Quote accepted";
    case "declined":
      return "Quote declined";
    case "expired":
      return "Quote expired";
    default:
      return "Back to draft";
  }
}

export function updateQuoteStatusDemo(
  quote: QuoteRecord,
  status: QuoteStatus
): MutationResult<QuoteRecord> {
  const now = new Date().toISOString();
  const patch: Partial<QuoteRecord> = {
    status,
    sentAt: status === "sent" ? now : quote.sentAt,
    acceptedAt: status === "accepted" ? now : quote.acceptedAt,
    issuedAt: status === "sent" && !quote.issuedAt ? todayIsoDate() : quote.issuedAt,
    history: [
      {
        id: `h_${Date.now().toString(36)}`,
        at: now,
        kind: status === "sent" ? "sent" : "updated",
        title: historyTitle(status),
      },
      ...(quote.history || []),
    ],
  };
  patchDemoQuote(quote.id, patch);
  trackHelios(`quote_${status}`, { quote_id: quote.id, amount: quote.amount, demo: true });
  return { ok: true, data: { ...quote, ...patch } };
}

export async function updateQuoteStatusLive(opts: {
  accessToken: string;
  quoteId: string;
  status: QuoteStatus;
}): Promise<MutationResult<{ id: string; status: QuoteStatus }>> {
  return { ok: false, error: "proprietary_omitted" } as never;
}

/** Build invoice input from a quote's lines (draft invoice, due in 14 days). */
export function quoteToInvoiceInput(quote: QuoteRecord): CreateInvoiceInput {
  const due = new Date();
  due.setDate(due.getDate() + 14);
  const lines = quote.lines?.length
    ? quote.lines
    : [{ id: `${quote.id}_line`, description: quote.title, qty: 1, rate: quote.amount }];
  return {
    documentKind: "invoice",
    clientId: quote.clientId,
    title: quote.title,
    amountCents: Math.round(quote.amount * 100),
    issuedAt: todayIsoDate(),
    dueDate: due.toISOString().slice(0, 10),
    status: "draft",
    layout: quote.layout,
    projectId: quote.projectId,
    projectTitle: quote.projectTitle,
    notes: quote.notes,
    lines,
    discountPercent: quote.discountPercent,
    taxPercent: quote.taxPercent,
    taxLabel: quote.taxLabel,
    // Copie les lignes de taxe du devis (details.taxLines) vers la facture.
    taxLines: quote.taxLines?.length
      ? quote.taxLines.map((l) => ({ label: l.label, percent: l.percent }))
      : undefined,
    taxExemptNote: quote.taxExemptNote,
    currency: quote.currency,
    countryCode: quote.countryCode,
    poNumber: quote.poNumber,
    paymentTerms: quote.paymentTerms,
    clientEmail: quote.clientEmail,
    clientCompany: quote.clientCompany,
    clientAddress: quote.clientAddress,
    branding: quote.branding,
  };
}

export function convertQuoteToInvoiceDemo(
  quote: QuoteRecord,
  existingInvoiceNumbers: string[] = []
): MutationResult<InvoiceRecord> {
  const result = createInvoiceDemo(
    quoteToInvoiceInput(quote),
    quote.clientName,
    existingInvoiceNumbers
  );
  if (!result.ok) return result;
  const now = new Date().toISOString();
  patchDemoQuote(quote.id, {
    status: "accepted",
    acceptedAt: quote.acceptedAt || now,
    convertedInvoiceId: result.data.id,
    history: [
      {
        id: `h_${Date.now().toString(36)}`,
        at: now,
        kind: "updated",
        title: "Converted to invoice",
        detail: result.data.number,
      },
      ...(quote.history || []),
    ],
  });
  trackHelios("quote_converted", { quote_id: quote.id, invoice_id: result.data.id, demo: true });
  return result;
}

export async function convertQuoteToInvoiceLive(opts: {
  accessToken: string;
  workspaceId: string;
  userId?: string;
  quote: QuoteRecord;
}): Promise<MutationResult<InvoiceRecord>> {
  return { ok: false, error: "proprietary_omitted" } as never;
}
