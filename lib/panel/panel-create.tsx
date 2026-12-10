"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

import { ensureFreshAccessToken } from "@/lib/auth/refresh-session";
import { useAuth } from "@/components/auth/AuthProvider";
import { CreateClientModal } from "@/components/panel/create-client-modal";
import { CreateInvoiceModal } from "@/components/panel/create-invoice-modal";
import { CreatePaymentModal } from "@/components/panel/create-payment-modal";
import { CreateProjectModal } from "@/components/panel/create-project-modal";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import {
  getClients,
  getWorkProjects,
  type PanelClient,
  type WorkProject,
} from "@/lib/panel/demo";
import {
  createClientDemo,
  createClientLive,
  createInvoiceDemo,
  createInvoiceLive,
  createQuoteDemo,
  createQuoteLive,
  createPaymentDemo,
  createPaymentLive,
  createProjectDemo,
  createProjectLive,
  mergeDemoClients,
  mergeDemoInvoices,
  mergeDemoProjects,
  readDemoCreatedInvoices,
  updateClientDemo,
  updateClientLive,
  updateInvoiceContentDemo,
  updateInvoiceContentLive,
  type CreateClientInput,
  type CreateInvoiceInput,
  type CreatePaymentInput,
  type CreateProjectInput,
} from "@/lib/panel/mutations";
import { DEMO_INVOICES, type InvoiceRecord } from "@/lib/panel/money-list";
import { mergeDemoQuotes } from "@/lib/panel/quotes";
import type {
  InvoiceLayoutId,
  InvoiceLineItem,
} from "@/lib/panel/invoice-model";
import type { InvoiceBranding } from "@/lib/panel/invoice-branding";
import { mapLiveClients, mapLiveProjects } from "@/lib/panel/live-map";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import {
  CONNECT_PAYMENTS_EVENT,
  ensureStripeChargesEnabled,
} from "@/lib/panel/stripe-connect";
import { KivoButton } from "@/components/ui/kivo-button";

type OpenClientOpts = { company?: string; editClient?: PanelClient };
type OpenProjectOpts = { clientId?: string };
type OpenPaymentOpts = { clientId?: string };
export type OpenInvoiceOpts = {
  clientId?: string;
  layout?: InvoiceLayoutId;
  projectId?: string;
  /** @deprecated */
  template?: InvoiceLayoutId;
  /** Prefill for duplicate / edit */
  lines?: InvoiceLineItem[];
  discountPercent?: number;
  taxPercent?: number;
  taxLabel?: string;
  taxLines?: { label: string; percent: number }[];
  taxExemptNote?: string;
  paymentTerms?: string;
  poNumber?: string;
  notes?: string;
  dueDate?: string | null;
  issuedAt?: string | null;
  advanceApplied?: number;
  branding?: InvoiceBranding;
  currency?: string;
  countryCode?: string;
  /** When set, save updates this invoice instead of creating. */
  editInvoiceId?: string;
  editStatus?: InvoiceRecord["status"];
  mode?: "create" | "duplicate" | "edit";
  /** "quote" saves to the quotes store instead of invoices. */
  documentKind?: "invoice" | "quote";
};

type PanelCreateValue = {
  openCreateClient: (opts?: OpenClientOpts) => void;
  openCreateProject: (opts?: OpenProjectOpts) => void;
  openCreateInvoice: (opts?: OpenInvoiceOpts) => void;
  openCreateQuote: (opts?: OpenInvoiceOpts) => void;
  openCreatePayment: (opts?: OpenPaymentOpts) => void | Promise<void>;
};

const PanelCreateContext = createContext<PanelCreateValue | null>(null);

function workTabForStatus(status?: string) {
  if (status === "completed") return "completed";
  if (status === "upcoming") return "upcoming";
  return "active";
}

export function PanelCreateProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();

  const [clientOpen, setClientOpen] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentDefaults, setPaymentDefaults] = useState<OpenPaymentOpts>({});
  const [clientDefaults, setClientDefaults] = useState<OpenClientOpts>({});
  const [projectDefaults, setProjectDefaults] = useState<OpenProjectOpts>({});
  const [invoiceDefaults, setInvoiceDefaults] = useState<OpenInvoiceOpts>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoTick, setDemoTick] = useState(0);
  const [stripeRequiredOpen, setStripeRequiredOpen] = useState(false);

  useEffect(() => {
    const onStore = () => setDemoTick((t) => t + 1);
    window.addEventListener("kivo:demo-store", onStore);
    return () => window.removeEventListener("kivo:demo-store", onStore);
  }, []);

  useEffect(() => {
    const onConnect = () => setStripeRequiredOpen(true);
    window.addEventListener(CONNECT_PAYMENTS_EVENT, onConnect);
    return () => window.removeEventListener(CONNECT_PAYMENTS_EVENT, onConnect);
  }, []);

  const clients: PanelClient[] = useMemo(() => {
    void demoTick;
    if (demoEnabled) return mergeDemoClients(getClients(true));
    if (live.data) return mapLiveClients(live.data);
    return [];
  }, [demoEnabled, live.data, demoTick]);

  const projects: WorkProject[] = useMemo(() => {
    void demoTick;
    if (demoEnabled) return mergeDemoProjects(getWorkProjects(true));
    if (live.data) return mapLiveProjects(live.data);
    return [];
  }, [demoEnabled, live.data, demoTick]);

  const openCreateClient = useCallback((opts?: OpenClientOpts) => {
    setError(null);
    setClientDefaults(opts || {});
    setClientOpen(true);
  }, []);

  const openCreateProject = useCallback((opts?: OpenProjectOpts) => {
    setError(null);
    setProjectDefaults(opts || {});
    setProjectOpen(true);
  }, []);

  const openCreateInvoice = useCallback((opts?: OpenInvoiceOpts) => {
    setError(null);
    setInvoiceDefaults({ ...(opts || {}) });
    setInvoiceOpen(true);
  }, []);

  const openCreateQuote = useCallback((opts?: OpenInvoiceOpts) => {
    setError(null);
    setInvoiceDefaults({ ...(opts || {}), documentKind: "quote" });
    setInvoiceOpen(true);
  }, []);

  const openCreatePayment = useCallback(async (opts?: OpenPaymentOpts) => {
    setError(null);
    setPaymentDefaults(opts || {});
    if (!demoEnabled) {
      const ready = await ensureStripeChargesEnabled();
      if (!ready) {
        setStripeRequiredOpen(true);
        return;
      }
    }
    setPaymentOpen(true);
  }, [demoEnabled]);

  const value = useMemo(
    () => ({
      openCreateClient,
      openCreateProject,
      openCreateInvoice,
      openCreateQuote,
      openCreatePayment,
    }),
    [
      openCreateClient,
      openCreateProject,
      openCreateInvoice,
      openCreateQuote,
      openCreatePayment,
    ]
  );

  async function submitClient(
    input: CreateClientInput,
    _opts?: { allowDuplicateEmail?: boolean }
  ) {
    setBusy(true);
    setError(null);
    try {
      const editing = clientDefaults.editClient;

      if (demoEnabled) {
        const result = editing
          ? updateClientDemo(editing, input)
          : createClientDemo(input);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setClientOpen(false);
        setDemoTick((t) => t + 1);
        router.push(`/dashboard/clients/${result.data.id}`);
        return;
      }

      const workspaceId = live.data?.workspaceId;
      const token = await ensureFreshAccessToken();
      if (!workspaceId || !token) {
        setError(
          live.error ||
            "Live workspace unavailable. Reconnect and try again."
        );
        return;
      }

      const result = editing
        ? await updateClientLive({
            accessToken: token,
            workspaceId,
            clientId: editing.id,
            existing: editing,
            input,
          })
        : await createClientLive({
            accessToken: token,
            workspaceId,
            userId: session?.userId,
            input,
          });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setClientOpen(false);
      live.refresh();
      router.push(`/dashboard/clients/${result.data.id}`);
    } finally {
      setBusy(false);
    }
  }

  async function submitProject(input: CreateProjectInput, clientName: string) {
    setBusy(true);
    setError(null);
    try {
      if (demoEnabled) {
        const result = createProjectDemo(input, clientName);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setProjectOpen(false);
        setDemoTick((t) => t + 1);
        {
          const workTab = workTabForStatus(input.status);
          router.push(
            workTab === "active" ? "/dashboard/work" : `/dashboard/work/${workTab}`
          );
        }
        return;
      }

      const workspaceId = live.data?.workspaceId;
      const token = await ensureFreshAccessToken();
      if (!workspaceId || !token) {
        setError(
          live.error ||
            "Live workspace unavailable. Reconnect and try again."
        );
        return;
      }

      const result = await createProjectLive({
        accessToken: token,
        workspaceId,
        userId: session?.userId,
        input,
        clientName,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setProjectOpen(false);
      live.refresh();
      {
        const workTab = workTabForStatus(input.status);
        router.push(
          workTab === "active" ? "/dashboard/work" : `/dashboard/work/${workTab}`
        );
      }
    } finally {
      setBusy(false);
    }
  }

  async function submitInvoice(input: CreateInvoiceInput, clientName: string) {
    setBusy(true);
    setError(null);
    try {
      if (invoiceDefaults.documentKind === "quote") {
        if (demoEnabled) {
          const result = createQuoteDemo(
            input,
            clientName,
            mergeDemoQuotes().map((q) => q.number)
          );
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setInvoiceOpen(false);
          setDemoTick((t) => t + 1);
          router.push("/dashboard/quotes");
          return;
        }
        const workspaceId = live.data?.workspaceId;
        const token = await ensureFreshAccessToken();
        if (!workspaceId || !token) {
          setError(
            live.error ||
              "Live workspace unavailable. Reconnect and try again."
          );
          return;
        }
        const result = await createQuoteLive({
          accessToken: token,
          workspaceId,
          userId: session?.userId,
          input,
          clientName,
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setInvoiceOpen(false);
        live.refresh();
        router.push("/dashboard/quotes");
        return;
      }

      const editId = invoiceDefaults.editInvoiceId;
      if (editId) {
        if (demoEnabled) {
          const rows = mergeDemoInvoices(DEMO_INVOICES);
          const previous = rows.find((r) => r.id === editId);
          if (!previous) {
            setError("Invoice not found.");
            return;
          }
          const result = updateInvoiceContentDemo(
            editId,
            input,
            clientName,
            previous
          );
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setInvoiceOpen(false);
          setDemoTick((t) => t + 1);
          router.push(`/dashboard/invoices/${editId}`);
          return;
        }
        const token = await ensureFreshAccessToken();
        if (!token) {
          setError("Live workspace unavailable. Reconnect and try again.");
          return;
        }
        const result = await updateInvoiceContentLive({
          accessToken: token,
          invoiceId: editId,
          input,
          previousStatus: invoiceDefaults.editStatus || "draft",
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setInvoiceOpen(false);
        live.refresh();
        router.push(`/dashboard/invoices/${editId}`);
        return;
      }

      if (demoEnabled) {
        const existing = mergeDemoInvoices(DEMO_INVOICES).map((i) => i.number);
        const result = createInvoiceDemo(input, clientName, [
          ...existing,
          ...readDemoCreatedInvoices().map((i) => i.number),
        ]);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setInvoiceOpen(false);
        setDemoTick((t) => t + 1);
        router.push(`/dashboard/invoices/${result.data.id}`);
        return;
      }

      const workspaceId = live.data?.workspaceId;
      const token = await ensureFreshAccessToken();
      if (!workspaceId || !token) {
        setError(
          live.error ||
            "Live workspace unavailable. Reconnect and try again."
        );
        return;
      }

      const result = await createInvoiceLive({
        accessToken: token,
        workspaceId,
        userId: session?.userId,
        input,
        clientName,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setInvoiceOpen(false);
      live.refresh();
      router.push(`/dashboard/invoices/${result.data.id}`);
    } finally {
      setBusy(false);
    }
  }

  async function submitPayment(input: CreatePaymentInput, clientName: string) {
    setBusy(true);
    setError(null);
    const businessName = session?.businessName || live.data?.workspaceName || "Filary";
    try {
      if (demoEnabled) {
        const result = createPaymentDemo(input, clientName, businessName);
        if (!result.ok) {
          setError(result.error);
          return null;
        }
        setDemoTick((t) => t + 1);
        return {
          id: result.data.id,
          payPath: result.data.payPath || `/pay/c/${result.data.id}`,
        };
      }

      const workspaceId = live.data?.workspaceId;
      const token = await ensureFreshAccessToken();
      if (!workspaceId || !token) {
        setError(
          live.error ||
            "Live workspace unavailable. Reconnect and try again."
        );
        return null;
      }

      const stripeReady = await ensureStripeChargesEnabled();
      if (!stripeReady) {
        setPaymentOpen(false);
        setStripeRequiredOpen(true);
        return null;
      }

      const result = await createPaymentLive({
        accessToken: token,
        workspaceId,
        input,
        clientName,
        businessName,
      });
      if (!result.ok) {
        setError(result.error);
        return null;
      }
      live.refresh();
      return {
        id: result.data.id,
        payPath: result.data.payPath || `/pay/c/${result.data.id}`,
      };
    } finally {
      setBusy(false);
    }
  }

  return (
    <PanelCreateContext.Provider value={value}>
      {children}
      <CreateClientModal
        open={clientOpen}
        onClose={() => !busy && setClientOpen(false)}
        onSubmit={submitClient}
        busy={busy}
        error={clientOpen ? error : null}
        defaults={clientDefaults}
        existingClients={clients}
      />
      <CreateProjectModal
        open={projectOpen}
        onClose={() => !busy && setProjectOpen(false)}
        onSubmit={submitProject}
        clients={clients}
        busy={busy}
        error={projectOpen ? error : null}
        defaults={projectDefaults}
      />
      <CreateInvoiceModal
        open={invoiceOpen}
        onClose={() => !busy && setInvoiceOpen(false)}
        onSubmit={submitInvoice}
        clients={clients}
        projects={projects}
        busy={busy}
        error={invoiceOpen ? error : null}
        defaults={invoiceDefaults}
      />
      <CreatePaymentModal
        key={paymentOpen ? paymentDefaults.clientId || "new-payment" : "payment-closed"}
        open={paymentOpen}
        onClose={() => !busy && setPaymentOpen(false)}
        onSubmit={submitPayment}
        clients={clients}
        busy={busy}
        error={paymentOpen ? error : null}
        defaults={paymentDefaults}
      />
      <StripeConnectRequiredModal
        open={stripeRequiredOpen}
        onClose={() => setStripeRequiredOpen(false)}
        onConnect={() => {
          setStripeRequiredOpen(false);
          router.push("/dashboard/settings/payments");
        }}
      />
    </PanelCreateContext.Provider>
  );
}

function StripeConnectRequiredModal({
  open,
  onClose,
  onConnect,
}: {
  open: boolean;
  onClose: () => void;
  onConnect: () => void;
}) {
  const { t } = usePanelLocale();
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stripe-required-title"
    >
      <div className="w-full max-w-md rounded-[14px] bg-[var(--panel-bg)] p-6 shadow-xl">
        <h2
          id="stripe-required-title"
          className="text-[17px] font-kraftig text-[var(--panel-text)]"
        >
          {t("settings.stripeRequiredTitle")}
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--panel-text-muted)]">
          {t("settings.stripeRequiredBody")}
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <KivoButton type="button" variant="secondary" onClick={onClose}>
            {t("modals.cancel")}
          </KivoButton>
          <KivoButton type="button" onClick={onConnect}>
            {t("settings.stripeRequiredCta")}
          </KivoButton>
        </div>
      </div>
    </div>
  );
}

export function usePanelCreate() {
  const ctx = useContext(PanelCreateContext);
  if (!ctx) {
    throw new Error("usePanelCreate must be used within PanelCreateProvider");
  }
  return ctx;
}

/** Safe for places that may render outside provider (should not). */
export function usePanelCreateOptional() {
  return useContext(PanelCreateContext);
}
