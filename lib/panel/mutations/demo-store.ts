import type { PanelClient, WorkProject } from "@/lib/panel/demo";
import type { PaymentRecord } from "@/lib/panel/metrics";
import type { InvoiceRecord } from "@/lib/panel/money-list";

const CLIENTS_KEY = "kivo_demo_created_clients";
const DELETED_CLIENTS_KEY = "kivo_demo_deleted_clients";
const PROJECTS_KEY = "kivo_demo_created_projects";
const INVOICES_KEY = "kivo_demo_created_invoices";
const PAYMENTS_KEY = "kivo_demo_created_payments";
const CHARGES_KEY = "kivo_demo_payment_charges";

function isBrowser() {
  return typeof window !== "undefined";
}

function readJson<T>(key: string): T[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJson<T>(key: string, value: T[]) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("kivo:demo-store"));
  } catch {
    // ignore
  }
}

export function readDemoCreatedClients(): PanelClient[] {
  return readJson<PanelClient>(CLIENTS_KEY);
}

export function addDemoCreatedClient(client: PanelClient) {
  writeJson(CLIENTS_KEY, [client, ...readDemoCreatedClients()]);
}

function readDemoDeletedClientIds(): string[] {
  return readJson<string>(DELETED_CLIENTS_KEY);
}

export function upsertDemoClient(client: PanelClient) {
  const all = readDemoCreatedClients().filter((c) => c.id !== client.id);
  writeJson(CLIENTS_KEY, [client, ...all]);
  const deleted = readDemoDeletedClientIds().filter((id) => id !== client.id);
  writeJson(DELETED_CLIENTS_KEY, deleted);
}

export function removeDemoClient(id: string) {
  writeJson(
    CLIENTS_KEY,
    readDemoCreatedClients().filter((c) => c.id !== id)
  );
  const deleted = readDemoDeletedClientIds();
  if (!deleted.includes(id)) {
    writeJson(DELETED_CLIENTS_KEY, [...deleted, id]);
  }
}

export function readDemoCreatedProjects(): WorkProject[] {
  return readJson<WorkProject>(PROJECTS_KEY);
}

export function addDemoCreatedProject(project: WorkProject) {
  writeJson(PROJECTS_KEY, [project, ...readDemoCreatedProjects()]);
}

export function mergeDemoClients(base: PanelClient[]): PanelClient[] {
  const deleted = new Set(readDemoDeletedClientIds());
  const overrides = new Map(
    readDemoCreatedClients().map((client) => [client.id, client])
  );
  const result: PanelClient[] = [];
  const seen = new Set<string>();

  for (const client of readDemoCreatedClients()) {
    if (deleted.has(client.id) || seen.has(client.id)) continue;
    result.push(client);
    seen.add(client.id);
  }
  for (const client of base) {
    if (deleted.has(client.id) || seen.has(client.id)) continue;
    result.push(overrides.get(client.id) || client);
    seen.add(client.id);
  }
  return result;
}

export function mergeDemoProjects(base: WorkProject[]): WorkProject[] {
  const extra = readDemoCreatedProjects();
  if (!extra.length) return base;
  const ids = new Set(base.map((p) => p.id));
  return [...extra.filter((p) => !ids.has(p.id)), ...base];
}

export function readDemoCreatedPayments(): PaymentRecord[] {
  return readJson<PaymentRecord>(PAYMENTS_KEY);
}

export function addDemoCreatedPayment(payment: PaymentRecord) {
  writeJson(PAYMENTS_KEY, [payment, ...readDemoCreatedPayments()]);
}

export type DemoPaymentCharge = {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  amountCents: number;
  currency: string;
  status: "open" | "paid";
  createdAt: string;
  businessName: string;
};

export function readDemoPaymentCharges(): DemoPaymentCharge[] {
  return readJson<DemoPaymentCharge>(CHARGES_KEY);
}

export function addDemoPaymentCharge(charge: DemoPaymentCharge) {
  writeJson(CHARGES_KEY, [charge, ...readDemoPaymentCharges()]);
}

export function markDemoPaymentChargePaid(id: string): DemoPaymentCharge | null {
  const rows = readDemoPaymentCharges();
  const idx = rows.findIndex((row) => row.id === id);
  if (idx < 0) return null;
  const current = rows[idx]!;
  if (current.status === "paid") return current;
  const next = { ...current, status: "paid" as const };
  const copy = [...rows];
  copy[idx] = next;
  writeJson(CHARGES_KEY, copy);
  addDemoCreatedPayment({
    id: `pay_${current.id}`,
    clientId: current.clientId,
    clientName: current.clientName,
    projectTitle: current.title || "Payment",
    amount: current.amountCents / 100,
    feeRate: 0.02,
    paidAt: new Date().toISOString(),
    method: "card",
  });
  return next;
}

export function mergeDemoPayments(base: PaymentRecord[]): PaymentRecord[] {
  const extra = readDemoCreatedPayments();
  if (!extra.length) return base;
  const ids = new Set(base.map((p) => p.id));
  return [...extra.filter((p) => !ids.has(p.id)), ...base];
}

export function readDemoCreatedInvoices(): InvoiceRecord[] {
  return readJson<InvoiceRecord>(INVOICES_KEY);
}

export function addDemoCreatedInvoice(invoice: InvoiceRecord) {
  writeJson(INVOICES_KEY, [invoice, ...readDemoCreatedInvoices()]);
}

export function mergeDemoInvoices(base: InvoiceRecord[]): InvoiceRecord[] {
  const extra = readDemoCreatedInvoices();
  const patches = readInvoicePatches();
  const byId = new Map<string, InvoiceRecord>();
  for (const row of base) byId.set(row.id, row);
  for (const row of extra) byId.set(row.id, row);
  return [...byId.values()].map((row) => {
    const patch = patches[row.id];
    if (!patch) return row;
    return { ...row, ...patch };
  });
}

type InvoicePatch = Partial<InvoiceRecord>;

const PATCHES_KEY = "kivo_demo_invoice_patches";

function readInvoicePatches(): Record<string, InvoicePatch> {
  if (!isBrowser()) return {};
  try {
    const raw = localStorage.getItem(PATCHES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, InvoicePatch>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeInvoicePatches(value: Record<string, InvoicePatch>) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(PATCHES_KEY, JSON.stringify(value));
    window.dispatchEvent(new Event("kivo:demo-store"));
  } catch {
    // ignore
  }
}

export function patchDemoInvoice(id: string, patch: InvoicePatch) {
  const created = readDemoCreatedInvoices();
  const idx = created.findIndex((i) => i.id === id);
  if (idx >= 0) {
    const next = [...created];
    next[idx] = { ...next[idx]!, ...patch };
    writeJson(INVOICES_KEY, next);
    return;
  }
  const patches = readInvoicePatches();
  patches[id] = { ...patches[id], ...patch };
  writeInvoicePatches(patches);
}
