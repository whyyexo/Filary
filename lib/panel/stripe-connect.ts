/** Browser helper: Stripe Connect must be charge-ready before payment links. */

export const CONNECT_PAYMENTS_EVENT = "filary:connect-payments";

export type StripeConnectState = {
  connected: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  unconfigured: boolean;
  unauthorized: boolean;
};

export async function syncStripeConnect(): Promise<StripeConnectState> {
  try {
    const res = await fetch("/api/billing/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sync: true }),
    });
    const data = (await res.json().catch(() => null)) as {
      connected?: boolean;
      chargesEnabled?: boolean;
      payoutsEnabled?: boolean;
    } | null;
    return {
      connected: Boolean(data?.connected || data?.chargesEnabled),
      chargesEnabled: Boolean(data?.chargesEnabled),
      payoutsEnabled: Boolean(data?.payoutsEnabled),
      unconfigured: res.status === 503,
      unauthorized: res.status === 401,
    };
  } catch {
    return {
      connected: false,
      chargesEnabled: false,
      payoutsEnabled: false,
      unconfigured: false,
      unauthorized: false,
    };
  }
}

/** Opens the setup strip on the payments / Stripe step. */
export function openConnectPaymentsSetup() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CONNECT_PAYMENTS_EVENT));
}

/**
 * Returns true when the workspace can create a live Checkout link.
 * Otherwise opens the Connect Stripe flow UI.
 */
export async function ensureStripeChargesEnabled(): Promise<boolean> {
  const state = await syncStripeConnect();
  if (state.chargesEnabled) return true;
  openConnectPaymentsSetup();
  return false;
}
