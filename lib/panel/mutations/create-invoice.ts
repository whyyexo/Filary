import type { InvoiceRecord } from "@/lib/panel/money-list";
import { addDemoCreatedInvoice } from "@/lib/panel/mutations/demo-store";
import type {
  CreateInvoiceInput,
  MutationResult,
} from "@/lib/panel/mutations/types";
import {
  amountCentsFromDetails,
  detailsFromCreateInput,
  nextInvoiceNumber,
  todayIsoDate,
} from "@/lib/panel/invoice-details";
import { MONEY_MAX_MAJOR } from "@/lib/panel/money";
import { trackHelios } from "@/lib/helios/track";
import { createAuthedSupabase } from "@/lib/supabase/browser";

export function validateCreateInvoiceInput(
  input: CreateInvoiceInput
): string | null {
  if (!input.clientId.trim()) return "Pick a client.";
  if (!input.lines?.length) return "Add at least one line.";
  const disc = input.discountPercent ?? 0;
  if (disc < 0 || disc > 100) return "Discount must be between 0 and 100%.";
  const tax = input.taxPercent ?? 0;
  if (tax < 0 || tax > 100) return "Tax must be between 0 and 100%.";
  if (input.dueDate && input.issuedAt) {
    if (input.dueDate < input.issuedAt) {
      return "Due date must be on or after the issue date.";
    }
  }
  let hasLine = false;
  for (const l of input.lines) {
    if (!l.description.trim() && !(l.qty > 0 && l.rate > 0)) continue;
    if (!l.description.trim()) return "Each line needs a description.";
    if (!(l.qty > 0)) return "Quantity must be greater than zero.";
    if (l.rate < 0) return "Price cannot be negative. Use a discount instead.";
    if (l.rate > MONEY_MAX_MAJOR) return "Amount is too large.";
    if (l.rate > 0 && l.qty > 0) hasLine = true;
  }
  if (!hasLine) return "Add a line with description, qty and rate.";
  return null;
}

function titleFromInput(input: CreateInvoiceInput) {
  if (input.title.trim()) return input.title.trim();
  return (
    input.lines.find((l) => l.description.trim())?.description.trim() ||
    "Invoice"
  );
}

function buildRecordExtras(input: CreateInvoiceInput, details: ReturnType<typeof detailsFromCreateInput>) {
  return {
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
    advanceApplied: details.advanceApplied,
    lateFeePercent: details.lateFeePercent,
    lateFeeFixed: details.lateFeeFixed,
    lateFeeApplied: details.lateFeeApplied,
    clientEmail: details.clientEmail,
    clientCompany: details.clientCompany,
    clientAddress: details.clientAddress,
    projectTitle: details.projectTitle || input.projectTitle,
  };
}

export async function createInvoiceLive(opts: {
  accessToken: string;
  workspaceId: string;
  userId?: string;
  input: CreateInvoiceInput;
  clientName: string;
}): Promise<MutationResult<InvoiceRecord>> {
  void 0;
  return { ok: false, error: "proprietary_omitted" } as never;
}

export function createInvoiceDemo(
  input: CreateInvoiceInput,
  clientName: string,
  existingNumbers: string[] = []
): MutationResult<InvoiceRecord> {
  const invalid = validateCreateInvoiceInput(input);
  if (invalid) return { ok: false, error: invalid };

  const status = input.status ?? (input.sendNow ? "sent" : "draft");
  const details = detailsFromCreateInput(input);
  const { amountCents } = amountCentsFromDetails(details);
  const id = `demo_inv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const title = titleFromInput(input);
  const issuedAt = input.issuedAt || todayIsoDate();
  const extras = buildRecordExtras(input, details);

  const invoice: InvoiceRecord = {
    id,
    number: nextInvoiceNumber(existingNumbers),
    title,
    clientId: input.clientId.trim(),
    clientName,
    projectId: input.projectId || undefined,
    amount: amountCents / 100,
    status,
    issuedAt,
    dueDate: input.dueDate ?? null,
    paidAt: null,
    ...extras,
    history: [
      {
        id: `${id}_c`,
        at: now,
        kind: "created",
        title: "Invoice created",
        detail: input.projectTitle
          ? `Synced from project ${input.projectTitle}`
          : undefined,
      },
      ...(input.projectId
        ? [
            {
              id: `${id}_p`,
              at: now,
              kind: "synced_project" as const,
              title: "Linked to project",
              detail: input.projectTitle,
            },
          ]
        : []),
      {
        id: `${id}_cl`,
        at: now,
        kind: "synced_client",
        title: "Linked to client",
        detail: clientName,
      },
      ...((details.advanceApplied || 0) > 0
        ? [
            {
              id: `${id}_a`,
              at: now,
              kind: "advance_applied" as const,
              title: "Advance applied",
              detail: `$${(details.advanceApplied || 0).toFixed(2)}`,
            },
          ]
        : []),
      ...(status === "sent"
        ? [
            {
              id: `${id}_s`,
              at: now,
              kind: "sent" as const,
              title: "Sent via your email",
              detail: input.clientEmail,
            },
          ]
        : []),
    ],
  };
  addDemoCreatedInvoice(invoice);
  trackHelios(status === "sent" ? "invoice_sent" : "invoice_created", {
    invoice_id: invoice.id,
    amount: invoice.amount,
    status,
    demo: true,
  });
  return { ok: true, data: invoice };
}
