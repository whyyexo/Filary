/** Account tax presets for invoices / quotes / PDF. */

export type TaxLine = {
  label: string;
  percent: number;
};

export type TaxPresetId =
  | "ca_gst"
  | "ca_qc"
  | "ca_on"
  | "ca_none"
  | "fr_tva20"
  | "fr_tva10"
  | "fr_tva55"
  | "fr_exempt"
  | "none"
  | "custom";

export type TaxPreset = {
  id: TaxPresetId;
  labelKey: string;
  countryCode: string;
  currency: string;
  lines: TaxLine[];
  /** Shown on invoice when exempt (e.g. art. 293 B) */
  exemptNote?: string;
};

export const TAX_PRESETS: TaxPreset[] = [
  {
    id: "ca_gst",
    labelKey: "settings.taxPresetGst",
    countryCode: "CA",
    currency: "CAD",
    lines: [{ label: "GST", percent: 5 }],
  },
  {
    id: "ca_qc",
    labelKey: "settings.taxPresetQc",
    countryCode: "CA",
    currency: "CAD",
    lines: [
      { label: "TPS", percent: 5 },
      { label: "TVQ", percent: 9.975 },
    ],
  },
  {
    id: "ca_on",
    labelKey: "settings.taxPresetOn",
    countryCode: "CA",
    currency: "CAD",
    lines: [{ label: "HST", percent: 13 }],
  },
  {
    id: "ca_none",
    labelKey: "settings.taxPresetCaNone",
    countryCode: "CA",
    currency: "CAD",
    lines: [],
  },
  {
    id: "fr_tva20",
    labelKey: "settings.taxPresetFr20",
    countryCode: "FR",
    currency: "EUR",
    lines: [{ label: "TVA", percent: 20 }],
  },
  {
    id: "fr_tva10",
    labelKey: "settings.taxPresetFr10",
    countryCode: "FR",
    currency: "EUR",
    lines: [{ label: "TVA", percent: 10 }],
  },
  {
    id: "fr_tva55",
    labelKey: "settings.taxPresetFr55",
    countryCode: "FR",
    currency: "EUR",
    lines: [{ label: "TVA", percent: 5.5 }],
  },
  {
    id: "fr_exempt",
    labelKey: "settings.taxPresetFrExempt",
    countryCode: "FR",
    currency: "EUR",
    lines: [],
    exemptNote: "TVA non applicable, art. 293 B du CGI",
  },
  {
    id: "none",
    labelKey: "settings.taxPresetNone",
    countryCode: "CA",
    currency: "CAD",
    lines: [],
  },
];

export function getTaxPreset(id?: string | null): TaxPreset {
  return TAX_PRESETS.find((p) => p.id === id) || TAX_PRESETS[0]!;
}

export function taxPercentFromLines(lines: TaxLine[]): number {
  return Math.round(lines.reduce((s, l) => s + (l.percent || 0), 0) * 1000) / 1000;
}

export function taxLabelFromLines(lines: TaxLine[]): string {
  if (!lines.length) return "—";
  if (lines.length === 1) return lines[0]!.label;
  return lines.map((l) => l.label).join(" + ");
}

/** Round each tax line on preTax, then sum. */
export function computeTaxLines(
  preTax: number,
  lines: TaxLine[]
): { lines: { label: string; percent: number; amount: number }[]; taxAmount: number } {
  const computed = lines
    .filter((l) => l.percent > 0)
    .map((l) => ({
      label: l.label,
      percent: l.percent,
      amount: Math.round(preTax * (l.percent / 100) * 100) / 100,
    }));
  const taxAmount =
    Math.round(computed.reduce((s, l) => s + l.amount, 0) * 100) / 100;
  return { lines: computed, taxAmount };
}
