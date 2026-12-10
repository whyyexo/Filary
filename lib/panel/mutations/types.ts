import type { ClientStatus, ProjectStatus } from "@/lib/panel/demo";
import type { InvoiceBranding } from "@/lib/panel/invoice-branding";
import type {
  InvoiceLayoutId,
  InvoiceLineItem,
} from "@/lib/panel/invoice-model";

export type AcquisitionSource =
  | "referral"
  | "instagram"
  | "linkedin"
  | "website"
  | "storefront"
  | "direct"
  | "other";

export type CreateClientInput = {
  firstName: string;
  lastName: string;
  company: string;
  email?: string;
  phone?: string;
  status?: ClientStatus;
  markerColor?: string;
  markerHint?: string;
  notes?: string;
  acquisitionSource?: AcquisitionSource;
  website?: string;
  city?: string;
  country?: string;
  preferredContact?: "email" | "phone" | "either";
};

export type CreateProjectInput = {
  clientId?: string;
  title: string;
  status?: ProjectStatus;
  amountCents?: number | null;
  dueDate?: string | null;
  waitingLabel?: string | null;
  progress?: number;
};

/** @deprecated use InvoiceLayoutId from invoice-model */
export type InvoiceTemplateId = InvoiceLayoutId;

export type PaymentCollectionMethod =
  | "payment_link"
  | "email_invoice"
  | "manual_card"
  | "on_file";

export type PaymentChargeMode = "one_time" | "recurring";

export type CreatePaymentInput = {
  clientId: string;
  title: string;
  amountCents: number;
  currency?: string;
  mode?: PaymentChargeMode;
  collectionMethod?: PaymentCollectionMethod;
  daysUntilDue?: number;
  statementDescriptor?: string;
};

export type CreateInvoiceInput = {
  clientId: string;
  title: string;
  amountCents: number;
  /** ISO date YYYY-MM-DD — always set on save (draft or sent). */
  issuedAt?: string | null;
  dueDate?: string | null;
  status?: "draft" | "sent";
  layout?: InvoiceLayoutId;
  template?: InvoiceLayoutId;
  projectId?: string | null;
  projectTitle?: string;
  notes?: string;
  lines: InvoiceLineItem[];
  discountPercent?: number;
  taxPercent?: number;
  taxLabel?: string;
  taxLines?: { label: string; percent: number }[];
  taxExemptNote?: string;
  lateFeePercent?: number;
  lateFeeFixed?: number;
  currency?: string;
  countryCode?: string;
  poNumber?: string;
  paymentTerms?: string;
  clientEmail?: string;
  clientCompany?: string;
  clientAddress?: string;
  advanceApplied?: number;
  branding?: InvoiceBranding;
  sendNow?: boolean;
  documentKind?: "invoice" | "quote";
  /** When editing an existing invoice (live/demo update). */
  invoiceId?: string;
};

export type MutationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };
