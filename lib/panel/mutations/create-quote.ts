import {
  amountCentsFromDetails,
  detailsFromCreateInput,
  todayIsoDate,
} from "@/lib/panel/invoice-details";
import { validateCreateInvoiceInput } from "@/lib/panel/mutations/create-invoice";
import type {
  CreateInvoiceInput,
  MutationResult,
} from "@/lib/panel/mutations/types";
import {
  addDemoQuote,
  nextQuoteNumber,
  type QuoteRecord,
  type QuoteStatus,
} from "@/lib/panel/quotes";
import { trackHelios } from "@/lib/helios/track";
import { createAuthedSupabase } from "@/lib/supabase/browser";

function titleFromInput(input: CreateInvoiceInput) {
  if (input.title.trim()) return input.title.trim();
  return (
    input.lines.find((l) => l.description.trim())?.description.trim() || "Quote"
  );
}

function normalizeStatus(raw: string | undefined): QuoteStatus {
  return raw === "sent" ? "sent" : "draft";
}

/** Validity defaults to 30 days when the form leaves "due date" empty. */
function expiryFromInput(input: CreateInvoiceInput) {
  if (input.dueDate) return input.dueDate;
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
}

export function createQuoteDemo(
  input: CreateInvoiceInput,
  clientName: string,
  existingNumbers: string[] = []
): MutationResult<QuoteRecord> {
  const invalid = validateCreateInvoiceInput(input);
  if (invalid) return { ok: false, error: invalid };

  const status = normalizeStatus(
    input.status ?? (input.sendNow ? "sent" : "draft")
  );
  const details = detailsFromCreateInput({ ...input, documentKind: "quote" });
  const { amountCents } = amountCentsFromDetails(details);
  const id = `demo_quo_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();

  const quote: QuoteRecord = {
    id,
    number: nextQuoteNumber(existingNumbers),
    title: titleFromInput(input),
    clientId: input.clientId.trim(),
    clientName,
    clientEmail: details.clientEmail,
    clientCompany: details.clientCompany,
    clientAddress: details.clientAddress,
    projectId: input.projectId || undefined,
    projectTitle: input.projectTitle,
    amount: amountCents / 100,
    status,
    issuedAt: input.issuedAt || todayIsoDate(),
    expiresAt: expiryFromInput(input),
    sentAt: status === "sent" ? now : null,
    acceptedAt: null,
    lines: details.lines,
    discountPercent: details.discountPercent,
    taxPercent: details.taxPercent,
    taxLabel: details.taxLabel,
    taxLines: details.taxLines,
    taxExemptNote: details.taxExemptNote,
    currency: details.currency || input.currency,
    countryCode: details.countryCode || input.countryCode,
    poNumber: details.poNumber,
    paymentTerms: details.paymentTerms,
    notes: details.notes,
    layout: details.layout || "classic",
    branding: details.branding,
    history: [
      { id: `${id}_c`, at: now, kind: "created", title: "Quote created" },
      ...(status === "sent"
        ? [
            {
              id: `${id}_s`,
              at: now,
              kind: "sent" as const,
              title: "Quote sent",
              detail: input.clientEmail,
            },
          ]
        : []),
    ],
  };
  addDemoQuote(quote);
  trackHelios(status === "sent" ? "quote_sent" : "quote_created", {
    quote_id: quote.id,
    amount: quote.amount,
    demo: true,
  });
  return { ok: true, data: quote };
}

export async function createQuoteLive(opts: {
  accessToken: string;
  workspaceId: string;
  userId?: string;
  input: CreateInvoiceInput;
  clientName: string;
}): Promise<MutationResult<QuoteRecord>> {
  void 0;
  return { ok: false, error: "proprietary_omitted" } as never;
}
