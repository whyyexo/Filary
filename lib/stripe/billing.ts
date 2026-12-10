/**
 * Stripe Billing + Connect orchestration — proprietary core omitted.
 * Public portfolio keeps fee helpers and thin config probes only.
 * See SOURCE_AVAILABLE.md.
 */
import type Stripe from "stripe";

import { PROPRIETARY_OMITTED } from "@/lib/proprietary";
import { payOriginFromHeaders } from "@/lib/stripe/pay-origin";

export {
  applicationFeeCents,
  feeBpsForPlan,
  FREE_FEE_BPS,
  PLUS_FEE_BPS,
} from "@/lib/stripe/fees";

export type BillingCycle = "monthly" | "annual";

export type BillingActor = {
  userId: string;
  email: string;
  workspaceId: string;
};

export type PublicInvoice = {
  id: string;
  number: string;
  title: string;
  businessName: string;
  amountCents: number;
  currency: string;
  status: "open" | "paid" | "unavailable";
  /** Workspace subscription — Free shows “Powered by Filary”. */
  plan: "free" | "plus";
};

export type PublicCharge = {
  id: string;
  title: string;
  businessName: string;
  amountCents: number;
  currency: string;
  status: "open" | "paid" | "unavailable";
  /** Why pay is blocked — for UI / debugging. */
  blocker?: "no_connect" | "bad_status" | null;
  plan: "free" | "plus";
};

export function stripeClient(): Stripe | null {
  return null;
}

export function plusPriceId(_billing: BillingCycle): string | null {
  return null;
}

export function appOrigin(request: Request): string {
  return payOriginFromHeaders(request.headers);
}

export function paymentsConfigured(): boolean {
  return false;
}

export function plusConfigured(): boolean {
  return false;
}

export function billingConfigured(): boolean {
  return false;
}

export async function billingActor(_request: Request): Promise<BillingActor | null> {
  return null;
}

export async function ensureCustomer(
  _stripe: Stripe,
  _actor: BillingActor,
): Promise<string | null> {
  return null;
}

export async function createPlusCheckout(
  _stripe: Stripe,
  _actor: BillingActor,
  _billing: BillingCycle,
  _origin: string,
): Promise<string | null> {
  void PROPRIETARY_OMITTED;
  return null;
}

export async function createPortal(
  _stripe: Stripe,
  _actor: BillingActor,
  _origin: string,
): Promise<string | null> {
  return null;
}

export function billingBackUrl(
  origin: string,
  path = "/dashboard/settings/payments",
): string {
  return `${origin.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function createConnectLink(
  _stripe: Stripe,
  _actor: BillingActor,
  _origin: string,
): Promise<{ error?: string; url?: string | null } | string | null> {
  return null;
}

export async function disconnectConnectAccount(_stripe: Stripe, _actor: BillingActor) {
  return { error: PROPRIETARY_OMITTED as string };
}

export async function syncConnectAccount(_stripe: Stripe, _actor: BillingActor) {
  return { error: PROPRIETARY_OMITTED as string, account: null };
}

export async function loadPublicInvoice(_id: string): Promise<PublicInvoice | null> {
  return null;
}

export async function createInvoiceCheckout(
  _stripe: Stripe,
  _id: string,
  _origin: string,
): Promise<string | null> {
  return null;
}

export async function loadPublicCharge(_id: string): Promise<PublicCharge | null> {
  return null;
}

export async function createChargeCheckout(
  _stripe: Stripe,
  _id: string,
  _origin: string,
): Promise<string | null> {
  return null;
}

export async function applyStripeEvent(_event: Stripe.Event): Promise<void> {
  /* proprietary webhook handling omitted */
}
