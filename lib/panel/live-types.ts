export type LivePaymentRow = {
  id: string;
  client_id: string | null;
  invoice_id: string | null;
  project_id: string | null;
  amount_cents: number;
  net_cents: number;
  fee_cents: number;
  kivo_fee_cents: number;
  processing_fee_cents: number;
  tax_cents: number;
  tip_cents: number;
  refunded_cents: number;
  currency: string;
  status: string;
  source: string;
  method: string | null;
  received_at: string;
};

export type LiveInvoiceRow = {
  id: string;
  client_id: string;
  project_id?: string | null;
  amount_cents: number;
  tax_cents?: number;
  discount_cents?: number;
  currency?: string;
  status: string;
  issued_at: string | null;
  due_date: string | null;
  paid_at: string | null;
  title: string;
  number: string | null;
  /** Line items + tax/discount metadata. */
  details?: unknown;
};

export type LiveQuoteRow = {
  id: string;
  number?: string | null;
  currency?: string | null;
  client_id: string | null;
  amount_cents: number;
  status: string;
  expires_at: string | null;
  sent_at: string | null;
  viewed_at: string | null;
  title: string;
  /** Line items + tax metadata (sql/quotes_details.sql). */
  details?: unknown;
};

export type LiveClientRow = {
  id: string;
  first_name: string;
  last_name: string;
  company: string;
  status: string;
  marker_color: string | null;
  marker_hint: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
  acquisition_source: string | null;
  created_at: string;
  last_activity_at: string | null;
};

export type LiveProjectRow = {
  id: string;
  title: string;
  client_id: string | null;
  status: string;
  progress: number;
  amount_cents: number | null;
  due_date: string | null;
  waiting_label: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  clients:
    | { first_name: string; last_name: string; company: string }
    | { first_name: string; last_name: string; company: string }[]
    | null;
};

export type LiveActivityRow = {
  id: string;
  title: string;
  detail: string | null;
  kind: string;
  created_at: string;
};

export type LiveServiceRow = {
  id: string;
  title: string;
  category: string;
  price_cents: number;
  status: string;
};

export type WorkspaceKind = "freelance" | "agency";

export type LiveWorkspaceBundle = {
  workspaceId: string;
  workspaceName: string;
  workspaceKind: WorkspaceKind;
  clients: LiveClientRow[];
  projects: LiveProjectRow[];
  payments: LivePaymentRow[];
  invoices: LiveInvoiceRow[];
  quotes: LiveQuoteRow[];
  activities: LiveActivityRow[];
  services: LiveServiceRow[];
  fetchedAt: string;
};
