import type { LiveWorkspaceBundle } from "@/lib/panel/live-types";
import { mergeDemoPayments } from "@/lib/panel/mutations/demo-store";
import type { PaymentRecord } from "@/lib/panel/metrics";
import { DEMO_PAYMENTS } from "@/lib/panel/metrics";
import { DEFAULT_INVOICE_BRANDING } from "@/lib/panel/invoice-branding";
import { parseInvoiceDetails } from "@/lib/panel/invoice-details";
import type { InvoiceRecord, InvoiceStatus } from "@/lib/panel/invoice-types";

export type { InvoiceRecord, InvoiceStatus } from "@/lib/panel/invoice-types";
export { invoiceDisplayTitle } from "@/lib/panel/invoice-types";

function cents(n: number) {
  return n / 100;
}

function clientName(c: { first_name: string; last_name: string; company: string }) {
  const name = `${c.first_name} ${c.last_name}`.trim();
  return name || c.company || "Client";
}

function normalizeInvoiceStatus(raw: string): InvoiceStatus {
  if (
    raw === "draft" ||
    raw === "sent" ||
    raw === "paid" ||
    raw === "overdue" ||
    raw === "cancelled"
  ) {
    return raw;
  }
  if (raw === "open") return "sent";
  return "sent";
}

function enrich(
  partial: InvoiceRecord,
  extras: Partial<InvoiceRecord> = {}
): InvoiceRecord {
  const hasLines = Boolean(
    (extras.lines && extras.lines.length) ||
      (partial.lines && partial.lines.length)
  );
  // Fallback synthetic line uses the stored due amount (already TTC).
  // Never re-apply tax on that blob — taxPercent must stay 0.
  const lines =
    extras.lines ||
    partial.lines ||
    [
      {
        id: `${partial.id}_line`,
        description: partial.title,
        qty: 1,
        rate: partial.amount,
      },
    ];
  const taxPercent = hasLines
    ? (extras.taxPercent ?? partial.taxPercent ?? 0)
    : (extras.taxPercent ?? partial.taxPercent ?? 0);
  return {
    ...partial,
    ...extras,
    lines,
    clientEmail: extras.clientEmail ?? partial.clientEmail,
    discountPercent: extras.discountPercent ?? partial.discountPercent ?? 0,
    taxPercent,
    taxLabel: extras.taxLabel ?? partial.taxLabel ?? "GST",
    taxLines: extras.taxLines ?? partial.taxLines,
    taxExemptNote: extras.taxExemptNote ?? partial.taxExemptNote,
    currency: extras.currency ?? partial.currency ?? "CAD",
    countryCode: extras.countryCode ?? partial.countryCode ?? "CA",
    paymentTerms: extras.paymentTerms ?? partial.paymentTerms ?? "Net 30",
    layout: extras.layout ?? partial.layout ?? "classic",
    branding: extras.branding ?? partial.branding ?? DEFAULT_INVOICE_BRANDING,
    history: extras.history ??
      partial.history ?? [
        {
          id: `${partial.id}_h1`,
          at: partial.issuedAt || partial.dueDate || new Date().toISOString(),
          kind: "created",
          title: "Invoice created",
        },
      ],
  };
}

/** Seed invoices omitted from public portfolio source. */
export const DEMO_INVOICES: InvoiceRecord[] = [];

export function mapLiveInvoices(bundle: LiveWorkspaceBundle): InvoiceRecord[] {
  const clients = new Map(
    bundle.clients.map((c) => [
      c.id,
      {
        name: clientName(c),
        email: c.email || undefined,
        company: c.company,
      },
    ])
  );
  return bundle.invoices.map((inv) => {
    const client = clients.get(inv.client_id);
    const details = parseInvoiceDetails(inv.details);
    const base: InvoiceRecord = {
      id: inv.id,
      number: inv.number || inv.id.slice(0, 8).toUpperCase(),
      title: inv.title || "Invoice",
      clientId: inv.client_id,
      clientName: client?.name || "Client",
      clientEmail: client?.email,
      clientCompany: client?.company,
      projectId: inv.project_id || undefined,
      amount: cents(inv.amount_cents),
      status: normalizeInvoiceStatus(inv.status),
      issuedAt: inv.issued_at,
      dueDate: inv.due_date,
      paidAt: inv.paid_at,
      currency: inv.currency || details?.currency || "CAD",
    };
    if (!details) {
      // Legacy rows without details: amount is final — do not invent GST.
      return enrich(base, { taxPercent: 0, taxLabel: "—" });
    }
    return enrich(base, {
      lines: details.lines,
      discountPercent: details.discountPercent,
      taxPercent: details.taxPercent,
      taxLabel: details.taxLabel,
      taxLines: details.taxLines,
      taxExemptNote: details.taxExemptNote,
      layout: details.layout,
      branding: details.branding,
      poNumber: details.poNumber,
      paymentTerms: details.paymentTerms,
      notes: details.notes,
      advanceApplied: details.advanceApplied,
      lateFeePercent: details.lateFeePercent,
      lateFeeFixed: details.lateFeeFixed,
      lateFeeApplied: details.lateFeeApplied,
      countryCode: details.countryCode,
      currency: details.currency || inv.currency || "CAD",
      clientEmail: details.clientEmail || client?.email,
      clientCompany: details.clientCompany || client?.company,
      clientAddress: details.clientAddress,
      projectTitle: details.projectTitle,
    });
  });
}

export function getInvoices(demoEnabled: boolean): InvoiceRecord[] {
  if (!demoEnabled) return [];
  return DEMO_INVOICES;
}

export function getInvoiceById(
  id: string,
  rows: InvoiceRecord[]
): InvoiceRecord | null {
  return rows.find((r) => r.id === id) || null;
}

export function getPayments(demoEnabled: boolean): PaymentRecord[] {
  return demoEnabled ? mergeDemoPayments(DEMO_PAYMENTS) : [];
}

export type InvoiceFilter = "all" | "open" | "paid" | "overdue" | "draft";

export function filterInvoices(
  rows: InvoiceRecord[],
  filter: InvoiceFilter,
  query: string
): InvoiceRecord[] {
  const q = query.trim().toLowerCase();
  return rows.filter((row) => {
    if (filter === "open" && row.status !== "sent") return false;
    if (filter === "paid" && row.status !== "paid") return false;
    if (filter === "overdue" && row.status !== "overdue") return false;
    if (filter === "draft" && row.status !== "draft") return false;
    if (!q) return true;
    return (
      row.clientName.toLowerCase().includes(q) ||
      row.title.toLowerCase().includes(q) ||
      row.number.toLowerCase().includes(q)
    );
  });
}

export function invoiceSummary(rows: InvoiceRecord[]) {
  const outstanding = rows
    .filter((r) => r.status === "sent" || r.status === "overdue")
    .reduce((s, r) => s + r.amount, 0);
  const overdue = rows
    .filter((r) => r.status === "overdue")
    .reduce((s, r) => s + r.amount, 0);
  const paid = rows
    .filter((r) => r.status === "paid")
    .reduce((s, r) => s + r.amount, 0);
  return {
    total: rows.length,
    outstanding,
    overdue,
    paid,
    overdueCount: rows.filter((r) => r.status === "overdue").length,
  };
}
