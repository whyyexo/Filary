export const PLUS_FEE_BPS = 100;
export const FREE_FEE_BPS = 200;

export function feeBpsForPlan(planId: string | null | undefined) {
  return planId === "plus" ? PLUS_FEE_BPS : FREE_FEE_BPS;
}

/** Filary's cut, in the invoice currency's minor units. Always below the charge. */
export function applicationFeeCents(amountCents: number, bps: number) {
  if (!Number.isFinite(amountCents) || amountCents <= 1 || bps <= 0) return 0;
  const fee = Math.round((amountCents * bps) / 10_000);
  return Math.max(0, Math.min(fee, amountCents - 1));
}
