import type { InvoiceBranding } from "@/lib/panel/invoice-branding";
import type {
  InvoiceHistoryEvent,
  InvoiceLayoutId,
  InvoiceLineItem,
} from "@/lib/panel/invoice-model";
import { parseInvoiceDetails } from "@/lib/panel/invoice-details";
import type { LiveWorkspaceBundle } from "@/lib/panel/live-types";

export type QuoteStatus = "draft" | "sent" | "accepted" | "declined" | "expired";

export type QuoteRecord = {
  id: string;
  number: string;
  title: string;
  clientId: string;
  clientName: string;
  clientEmail?: string;
  clientCompany?: string;
  clientAddress?: string;
  projectId?: string;
  projectTitle?: string;
  amount: number;
  status: QuoteStatus;
  issuedAt: string | null;
  /** Valid until (YYYY-MM-DD). */
  expiresAt: string | null;
  sentAt?: string | null;
  acceptedAt?: string | null;
  lines?: InvoiceLineItem[];
  discountPercent?: number;
  taxPercent?: number;
  taxLabel?: string;
  /** Multi-line taxes (TPS + TVQ…) — copiées vers la facture à la conversion. */
  taxLines?: { label: string; percent: number }[];
  taxExemptNote?: string;
  currency?: string;
  countryCode?: string;
  poNumber?: string;
  paymentTerms?: string;
  notes?: string;
  layout?: InvoiceLayoutId;
  branding?: InvoiceBranding;
  history?: InvoiceHistoryEvent[];
  /** Set once a quote has been converted. */
  convertedInvoiceId?: string;
};

/** No seeded demo quotes — users create their own in the demo workspace. */
export const DEMO_QUOTES: QuoteRecord[] = [];

const QUOTES_KEY = "kivo_demo_quotes";

function isBrowser() {
  return typeof window !== "undefined";
}

export function readDemoQuotes(): QuoteRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(QUOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QuoteRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeDemoQuotes(rows: QuoteRecord[]) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(QUOTES_KEY, JSON.stringify(rows));
    window.dispatchEvent(new Event("kivo:demo-store"));
  } catch {
    // ignore quota
  }
}

export function addDemoQuote(quote: QuoteRecord) {
  writeDemoQuotes([quote, ...readDemoQuotes()]);
}

export function patchDemoQuote(id: string, patch: Partial<QuoteRecord>) {
  const rows = readDemoQuotes();
  const idx = rows.findIndex((q) => q.id === id);
  if (idx < 0) return;
  const next = [...rows];
  next[idx] = { ...next[idx]!, ...patch };
  writeDemoQuotes(next);
}

export function mergeDemoQuotes(base: QuoteRecord[] = DEMO_QUOTES): QuoteRecord[] {
  const extra = readDemoQuotes();
  const byId = new Map<string, QuoteRecord>();
  for (const row of base) byId.set(row.id, row);
  for (const row of extra) byId.set(row.id, row);
  return [...byId.values()].sort((a, b) =>
    (b.issuedAt || "").localeCompare(a.issuedAt || "")
  );
}

export function getQuotes(demoEnabled: boolean): QuoteRecord[] {
  if (!demoEnabled) return [];
  return mergeDemoQuotes(DEMO_QUOTES);
}

/** QUO-2026-0001 style. */
export function nextQuoteNumber(
  existing: string[],
  year = new Date().getFullYear()
): string {
  const re = new RegExp(`^QUO-${year}-(\\d+)$`, "i");
  let max = 0;
  for (const n of existing) {
    const m = String(n || "").trim().match(re);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `QUO-${year}-${String(max + 1).padStart(4, "0")}`;
}

function normalizeQuoteStatus(raw: string): QuoteStatus {
  if (
    raw === "draft" ||
    raw === "sent" ||
    raw === "accepted" ||
    raw === "declined" ||
    raw === "expired"
  ) {
    return raw;
  }
  return "draft";
}

export function mapLiveQuotes(bundle: LiveWorkspaceBundle): QuoteRecord[] {
  const clients = new Map(
    bundle.clients.map((c) => {
      const name = `${c.first_name} ${c.last_name}`.trim() || c.company || "Client";
      return [c.id, { name, email: c.email || undefined, company: c.company }];
    })
  );
  return bundle.quotes.map((q) => {
    const client = q.client_id ? clients.get(q.client_id) : undefined;
    const amount = (q.amount_cents || 0) / 100;
    const details = parseInvoiceDetails(q.details);
    return {
      id: q.id,
      number: q.number || q.id.slice(0, 8).toUpperCase(),
      title: q.title || "Quote",
      clientId: q.client_id || "",
      clientName: client?.name || "Client",
      clientEmail: client?.email,
      clientCompany: client?.company,
      amount,
      status: normalizeQuoteStatus(q.status),
      issuedAt: q.sent_at ? q.sent_at.slice(0, 10) : null,
      expiresAt: q.expires_at ? q.expires_at.slice(0, 10) : null,
      sentAt: q.sent_at,
      currency: details?.currency || q.currency || "CAD",
      lines: details?.lines ?? [
        {
          id: `${q.id}_line`,
          description: q.title || "Quote",
          qty: 1,
          rate: amount,
        },
      ],
      ...(details
        ? {
            discountPercent: details.discountPercent,
            taxPercent: details.taxPercent,
            taxLabel: details.taxLabel,
            taxLines: details.taxLines,
            taxExemptNote: details.taxExemptNote,
            countryCode: details.countryCode,
            poNumber: details.poNumber,
            paymentTerms: details.paymentTerms,
            notes: details.notes,
            layout: details.layout,
            branding: details.branding,
            clientAddress: details.clientAddress,
            projectTitle: details.projectTitle,
            clientEmail: details.clientEmail || client?.email,
            clientCompany: details.clientCompany || client?.company,
          }
        : {}),
    } satisfies QuoteRecord;
  });
}

export function quoteSummary(rows: QuoteRecord[]) {
  const open = rows.filter((r) => r.status === "sent");
  return {
    total: rows.length,
    openCount: open.length,
    openAmount: open.reduce((s, r) => s + r.amount, 0),
    acceptedAmount: rows
      .filter((r) => r.status === "accepted")
      .reduce((s, r) => s + r.amount, 0),
  };
}
