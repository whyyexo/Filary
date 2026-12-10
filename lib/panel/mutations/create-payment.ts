import { trackHelios } from "@/lib/helios/track";
import {
  addDemoPaymentCharge,
  type DemoPaymentCharge,
} from "@/lib/panel/mutations/demo-store";
import type {
  CreatePaymentInput,
  MutationResult,
  PaymentCollectionMethod,
} from "@/lib/panel/mutations/types";
import { createAuthedSupabase } from "@/lib/supabase/browser";

export type PaymentCharge = DemoPaymentCharge & {
  collectionMethod?: PaymentCollectionMethod;
  daysUntilDue?: number | null;
  statementDescriptor?: string | null;
  invoiceId?: string | null;
  payPath?: string;
};

export function validateCreatePaymentInput(input: CreatePaymentInput) {
  if (!input.clientId.trim()) return "Choose a customer.";
  if (!Number.isFinite(input.amountCents) || input.amountCents <= 0) {
    return "Enter an amount greater than zero.";
  }
  const desc = input.statementDescriptor?.trim();
  if (desc && (desc.length < 2 || desc.length > 22)) {
    return "Statement descriptor must be 2–22 characters.";
  }
  return null;
}

function normalizeCurrency(raw?: string) {
  const c = (raw || "CAD").trim().toUpperCase();
  return /^[A-Z]{3}$/.test(c) ? c : "CAD";
}

function sanitizeDescriptor(raw?: string) {
  const cleaned = (raw || "")
    .trim()
    .replace(/[^a-zA-Z0-9 .]/g, "")
    .slice(0, 22);
  return cleaned || null;
}

export function createPaymentDemo(
  input: CreatePaymentInput,
  clientName: string,
  businessName: string
): MutationResult<PaymentCharge> {
  const invalid = validateCreatePaymentInput(input);
  if (invalid) return { ok: false, error: invalid };

  const currency = normalizeCurrency(input.currency);
  const charge: PaymentCharge = {
    id: `demo_c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    clientId: input.clientId,
    clientName,
    title: input.title.trim(),
    amountCents: input.amountCents,
    currency,
    status: "open",
    createdAt: new Date().toISOString(),
    businessName: businessName || "Filary",
    collectionMethod: "payment_link",
    daysUntilDue: null,
    statementDescriptor: sanitizeDescriptor(input.statementDescriptor),
    invoiceId: null,
    payPath: "",
  };
  charge.payPath = `/pay/c/${charge.id}`;
  addDemoPaymentCharge(charge);
  trackHelios("payment_link_created", {
    payment_request_id: charge.id,
    demo: true,
    collection_method: "payment_link",
  });
  return { ok: true, data: charge };
}

export async function createPaymentLive(opts: {
  accessToken: string;
  workspaceId: string;
  input: CreatePaymentInput;
  clientName: string;
  businessName: string;
}): Promise<MutationResult<PaymentCharge>> {
  return { ok: false, error: "proprietary_omitted" } as never;
}

export async function listPaymentChargesLive(opts: {
  accessToken: string;
  workspaceId: string;
  clientId: string;
  clientName: string;
  businessName: string;
}): Promise<PaymentCharge[]> {
  return { ok: false, error: "proprietary_omitted" } as never;
}
