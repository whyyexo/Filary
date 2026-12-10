/** Shared money helpers — amounts in major units for UI, cents for storage. */

export const MONEY_MAX_MAJOR = 99_999_999.99;

export type ParseMoneyResult =
  | { ok: true; value: number }
  | { ok: false; error: "empty" | "invalid" | "negative" | "too_large" };

export type ParseQtyResult =
  | { ok: true; value: number }
  | { ok: false; error: "empty" | "invalid" | "zero_or_less" | "too_large" };

/** Accept FR/EN decimal separators; round half-up to 2 decimals. */
export function parseMoneyInput(raw: string): ParseMoneyResult {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return { ok: false, error: "empty" };
  // Allow spaces as thousands separators; comma OR dot as decimal.
  let normalized = trimmed.replace(/\s/g, "").replace(/[^\d,.\-]/g, "");
  if (!normalized || normalized === "-" || normalized === "." || normalized === ",") {
    return { ok: false, error: "invalid" };
  }
  const neg = normalized.startsWith("-");
  if (neg) normalized = normalized.slice(1);
  // If both separators: last one is decimal.
  const lastComma = normalized.lastIndexOf(",");
  const lastDot = normalized.lastIndexOf(".");
  if (lastComma >= 0 && lastDot >= 0) {
    if (lastComma > lastDot) {
      normalized = normalized.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = normalized.replace(/,/g, "");
    }
  } else if (lastComma >= 0) {
    normalized = normalized.replace(",", ".");
  }
  const n = Number(normalized);
  if (!Number.isFinite(n)) return { ok: false, error: "invalid" };
  if (neg || n < 0) return { ok: false, error: "negative" };
  const rounded = Math.round(n * 100) / 100;
  if (rounded > MONEY_MAX_MAJOR) return { ok: false, error: "too_large" };
  return { ok: true, value: rounded };
}

export function parseQtyInput(raw: string): ParseQtyResult {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return { ok: false, error: "empty" };
  let normalized = trimmed.replace(/\s/g, "").replace(",", ".");
  const n = Number(normalized);
  if (!Number.isFinite(n)) return { ok: false, error: "invalid" };
  if (n <= 0) return { ok: false, error: "zero_or_less" };
  const rounded = Math.round(n * 1000) / 1000;
  if (rounded > MONEY_MAX_MAJOR) return { ok: false, error: "too_large" };
  return { ok: true, value: rounded };
}

export function majorToCents(major: number): number {
  return Math.round(major * 100);
}

export function centsToMajor(cents: number): number {
  return (Number(cents) || 0) / 100;
}

/**
 * Single display helper. Prefer cents + currency + locale everywhere.
 * Accepts major units when `unit === "major"` (legacy callers).
 */
export function formatMoney(
  amount: number,
  currency = "CAD",
  locale = "en-CA",
  unit: "cents" | "major" = "major"
): string {
  const major = unit === "cents" ? centsToMajor(amount) : amount;
  const cur = (currency || "CAD").toUpperCase();
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: cur,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(major);
  } catch {
    return `${major.toFixed(2)} ${cur}`;
  }
}

export function formatMoneyFromCents(
  cents: number,
  currency = "CAD",
  locale = "en-CA"
): string {
  return formatMoney(cents, currency, locale, "cents");
}
