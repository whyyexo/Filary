/**
 * Whop connected-account payments — proprietary core omitted.
 * See SOURCE_AVAILABLE.md.
 */
import type { BillingActor } from "@/lib/stripe/billing";
import { PROPRIETARY_OMITTED } from "@/lib/proprietary";

export function whopConfigured() {
  return false;
}

export async function whopAccountId(_workspaceId: string) {
  return null as string | null;
}

export async function createWhopConnectLink(
  _actor: BillingActor,
  _origin: string,
) {
  return { error: PROPRIETARY_OMITTED as string, url: null as string | null };
}

export async function syncWhopAccount(_actor: BillingActor) {
  return { error: PROPRIETARY_OMITTED as string };
}

export async function createWhopChargeCheckout(_id: string, _origin: string) {
  return { error: PROPRIETARY_OMITTED as string, url: null as string | null };
}

export async function chargePayableOnWhop(_workspaceId: string) {
  return false;
}

export async function recordWhopPayment(_payment: unknown) {
  return { error: PROPRIETARY_OMITTED as string };
}
