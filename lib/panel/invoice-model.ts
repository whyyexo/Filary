export type InvoiceLayoutId = "classic" | "modern" | "minimal" | "bold";

export type InvoiceTheme = "light" | "dark";

export type InvoiceLineItem = {
  id: string;
  description: string;
  qty: number;
  /** Unit rate in major currency units (dollars) */
  rate: number;
};

export type InvoiceHistoryKind =
  | "created"
  | "updated"
  | "sent"
  | "viewed"
  | "paid"
  | "reminder"
  | "synced_client"
  | "synced_project"
  | "advance_applied";

export type InvoiceHistoryEvent = {
  id: string;
  at: string;
  kind: InvoiceHistoryKind;
  title: string;
  detail?: string;
};

export type InvoiceCountryProfile = {
  countryCode: string;
  currency: string;
  taxLabel: string;
  taxPercent: number;
  paymentTermsDefault: string;
  dateLocale: string;
};

/** Common freelance markets. Falls back to CA. */
export const INVOICE_COUNTRY_PROFILES: Record<string, InvoiceCountryProfile> = {
  CA: {
    countryCode: "CA",
    currency: "CAD",
    taxLabel: "GST",
    taxPercent: 5,
    paymentTermsDefault: "Net 30",
    dateLocale: "en-CA",
  },
  US: {
    countryCode: "US",
    currency: "USD",
    taxLabel: "Sales Tax",
    taxPercent: 8.5,
    paymentTermsDefault: "Net 30",
    dateLocale: "en-US",
  },
  FR: {
    countryCode: "FR",
    currency: "EUR",
    taxLabel: "TVA",
    taxPercent: 20,
    paymentTermsDefault: "30 jours",
    dateLocale: "fr-FR",
  },
  GB: {
    countryCode: "GB",
    currency: "GBP",
    taxLabel: "VAT",
    taxPercent: 20,
    paymentTermsDefault: "Net 30",
    dateLocale: "en-GB",
  },
  BE: {
    countryCode: "BE",
    currency: "EUR",
    taxLabel: "TVA",
    taxPercent: 21,
    paymentTermsDefault: "30 jours",
    dateLocale: "fr-BE",
  },
  CH: {
    countryCode: "CH",
    currency: "CHF",
    taxLabel: "TVA",
    taxPercent: 8.1,
    paymentTermsDefault: "30 jours",
    dateLocale: "fr-CH",
  },
  AU: {
    countryCode: "AU",
    currency: "AUD",
    taxLabel: "GST",
    taxPercent: 10,
    paymentTermsDefault: "Net 30",
    dateLocale: "en-AU",
  },
};

export function profileForCountry(code?: string): InvoiceCountryProfile {
  const key = (code || "CA").toUpperCase();
  return INVOICE_COUNTRY_PROFILES[key] || INVOICE_COUNTRY_PROFILES.CA!;
}

export type TaxLineAmount = {
  label: string;
  percent: number;
  amount: number;
};

export type InvoiceTotals = {
  subtotal: number;
  discountAmount: number;
  preTax: number;
  taxAmount: number;
  taxLines: TaxLineAmount[];
  lateFeeAmount: number;
  total: number;
};

export function lineAmount(line: InvoiceLineItem) {
  const qty = Number.isFinite(line.qty) ? line.qty : 0;
  const rate = Number.isFinite(line.rate) ? line.rate : 0;
  return Math.round(qty * rate * 100) / 100;
}

export type ComputeTotalsOpts = {
  /** Multi-line taxes (preferred). When set, overrides taxPercent aggregation. */
  taxLines?: { label: string; percent: number }[];
  lateFeeAmount?: number;
};

/**
 * Shared totals. Tax lines are rounded **separately in integer cents**
 * then summed — never apply a combined rate (avoids ±1¢ vs split TPS+TVQ).
 */
export function computeInvoiceTotals(
  lines: InvoiceLineItem[],
  discountPercent: number,
  taxPercent: number,
  opts?: ComputeTotalsOpts
): InvoiceTotals {
  const subtotalCents = lines.reduce(
    (s, l) => s + Math.round(lineAmount(l) * 100),
    0
  );
  const disc = Math.min(100, Math.max(0, discountPercent || 0));
  const discountCents = Math.round((subtotalCents * disc) / 100);
  const preTaxCents = subtotalCents - discountCents;

  let taxLines: TaxLineAmount[] = [];
  let taxCents = 0;
  const sourceLines = (opts?.taxLines || []).filter((l) => (l.percent || 0) > 0);
  if (sourceLines.length > 0) {
    taxLines = sourceLines.map((l) => {
      const amountCents = Math.round((preTaxCents * l.percent) / 100);
      return {
        label: l.label,
        percent: l.percent,
        amount: amountCents / 100,
      };
    });
    taxCents = taxLines.reduce((s, l) => s + Math.round(l.amount * 100), 0);
  } else {
    const tax = Math.min(100, Math.max(0, taxPercent || 0));
    taxCents = Math.round((preTaxCents * tax) / 100);
    if (tax > 0) {
      taxLines = [{ label: "Tax", percent: tax, amount: taxCents / 100 }];
    }
  }

  const lateFeeCents = Math.round((opts?.lateFeeAmount || 0) * 100);
  const totalCents = preTaxCents + taxCents + Math.max(0, lateFeeCents);
  return {
    subtotal: subtotalCents / 100,
    discountAmount: discountCents / 100,
    preTax: preTaxCents / 100,
    taxAmount: taxCents / 100,
    taxLines,
    lateFeeAmount: Math.max(0, lateFeeCents) / 100,
    total: totalCents / 100,
  };
}

export const INVOICE_LAYOUTS: {
  id: InvoiceLayoutId;
  labelKey: string;
  hintKey: string;
}[] = [
  {
    id: "classic",
    labelKey: "invoice.layoutClassic",
    hintKey: "invoice.layoutClassicHint",
  },
  {
    id: "modern",
    labelKey: "invoice.layoutModern",
    hintKey: "invoice.layoutModernHint",
  },
  {
    id: "minimal",
    labelKey: "invoice.layoutMinimal",
    hintKey: "invoice.layoutMinimalHint",
  },
  {
    id: "bold",
    labelKey: "invoice.layoutBold",
    hintKey: "invoice.layoutBoldHint",
  },
];

export function newLineItem(
  partial?: Partial<InvoiceLineItem>
): InvoiceLineItem {
  return {
    id: `line_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    description: "",
    qty: 1,
    rate: 0,
    ...partial,
  };
}
