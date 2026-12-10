"use client";

import { Check, Copy, MoreHorizontal, Plus } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ensureFreshAccessToken } from "@/lib/auth/refresh-session";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import {
  getClientDisplayName,
  getClients,
  getWorkProjects,
  type ClientStatus,
} from "@/lib/panel/demo";
import {
  AnimatedCount,
  AnimatedMoney,
} from "@/components/panel/animated-number";
import { formatDueDate, formatMoney } from "@/lib/panel/format";
import { formatLocale } from "@/lib/panel/i18n";
import { mapLiveClients, mapLiveProjects } from "@/lib/panel/live-map";
import {
  archiveClientDemo,
  archiveClientLive,
  deleteClientDemo,
  deleteClientLive,
  listPaymentChargesLive,
  mergeDemoClients,
  mergeDemoInvoices,
  mergeDemoProjects,
  readDemoPaymentCharges,
  type PaymentCharge,
} from "@/lib/panel/mutations";
import { getInvoices, type InvoiceRecord } from "@/lib/panel/money-list";
import { usePanelCreate } from "@/lib/panel/panel-create";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

type DetailTab = "overview" | "work" | "money" | "notes";

const SOURCE_KEYS: Record<string, string> = {
  direct: "clients.sourceDirect",
  referral: "clients.sourceReferral",
  instagram: "clients.sourceInstagram",
  linkedin: "clients.sourceLinkedin",
  website: "clients.sourceWebsite",
  storefront: "clients.sourceStorefront",
  other: "clients.sourceOther",
};

export default function ClientDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { session } = useAuth();
  const { openCreateClient, openCreateProject, openCreateInvoice, openCreatePayment } =
    usePanelCreate();
  const { t, lang } = usePanelLocale();
  const router = useRouter();
  const [demoTick, setDemoTick] = useState(0);
  const [charges, setCharges] = useState<PaymentCharge[]>([]);
  const [copied, setCopied] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);
  const [tab, setTab] = useState<DetailTab>("overview");
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const onStore = () => setDemoTick((n) => n + 1);
    window.addEventListener("kivo:demo-store", onStore);
    return () => window.removeEventListener("kivo:demo-store", onStore);
  }, []);

  const clients = useMemo(() => {
    void demoTick;
    if (!demoEnabled && live.data) return mapLiveClients(live.data);
    return mergeDemoClients(getClients(demoEnabled));
  }, [demoEnabled, live.data, demoTick]);

  const projects = useMemo(() => {
    void demoTick;
    if (!demoEnabled && live.data) return mapLiveProjects(live.data);
    return mergeDemoProjects(getWorkProjects(demoEnabled));
  }, [demoEnabled, live.data, demoTick]);

  const invoices = useMemo(() => {
    void demoTick;
    if (!demoEnabled && live.data) {
      return live.data.invoices
        .filter((invoice) => invoice.client_id === id)
        .map(
          (invoice) =>
            ({
              id: invoice.id,
              number: invoice.number || "",
              title: invoice.title,
              amount: invoice.amount_cents / 100,
              status: invoice.status,
            }) as Pick<InvoiceRecord, "id" | "number" | "title" | "amount" | "status">,
        );
    }
    return mergeDemoInvoices(getInvoices(demoEnabled))
      .filter((invoice) => invoice.clientId === id)
      .map((invoice) => ({
        id: invoice.id,
        number: invoice.number,
        title: invoice.title,
        amount: invoice.amount,
        status: invoice.status,
      }));
  }, [demoEnabled, demoTick, id, live.data]);

  const client = clients.find((item) => item.id === id) || null;

  useEffect(() => {
    if (!id || !client) return;
    if (demoEnabled) {
      setCharges(readDemoPaymentCharges().filter((charge) => charge.clientId === id));
      return;
    }
    const token = session?.accessToken;
    const workspaceId = live.data?.workspaceId;
    if (!token || !workspaceId) return;
    let cancelled = false;
    listPaymentChargesLive({
      accessToken: token,
      workspaceId,
      clientId: id,
      clientName: getClientDisplayName(client),
      businessName: session?.businessName || live.data?.workspaceName || "Filary",
    }).then((rows) => {
      if (!cancelled) setCharges(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [
    client,
    demoEnabled,
    demoTick,
    id,
    live.data,
    session?.accessToken,
    session?.businessName,
  ]);

  if (!id) {
    return (
      <PanelShell title={t("common.client")} wide>
        <p className="text-[14px] text-[var(--panel-text-muted)]">
          {t("clients.missingId")}
        </p>
      </PanelShell>
    );
  }

  if (!demoEnabled && live.status === "loading" && !client) {
    return (
      <PanelShell title={t("common.client")} wide>
        <p className="text-[14px] text-[var(--panel-text-muted)]">
          {t("common.loading")}
        </p>
      </PanelShell>
    );
  }

  if (!client) {
    return (
      <PanelShell title={t("common.client")} wide>
        <Link href="/dashboard/clients" className="link-accent text-[13px]">
          {t("clients.title")}
        </Link>
        <p className="mt-6 text-[15px] font-kraftig">{t("clients.clientNotFound")}</p>
        <p className="mt-1 text-[13px] text-[var(--panel-text-muted)]">
          {t("clients.notFoundHint")}
        </p>
      </PanelShell>
    );
  }

  const clientProjects = projects.filter((project) => project.clientId === id);
  const name = getClientDisplayName(client);
  const since = client.createdAt
    ? new Date(client.createdAt).toLocaleDateString(formatLocale(lang), {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";
  const source = client.acquisitionSource
    ? SOURCE_KEYS[client.acquisitionSource]
      ? t(SOURCE_KEYS[client.acquisitionSource])
      : client.acquisitionSource
    : "—";
  const openInvoiceCount = invoices.filter(
    (invoice) => invoice.status === "sent" || invoice.status === "overdue",
  ).length;

  async function copyText(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
    } catch {
      setCopied("");
    }
  }

  async function handleArchive() {
    if (!client || actionBusy) return;
    setActionBusy(true);
    setActionError(null);
    try {
      if (demoEnabled) {
        const result = archiveClientDemo(client);
        if (!result.ok) {
          setActionError(result.error);
          return;
        }
        setDemoTick((n) => n + 1);
        return;
      }
      const token = await ensureFreshAccessToken();
      const workspaceId = live.data?.workspaceId;
      if (!token || !workspaceId) {
        setActionError(live.error || t("common.error"));
        return;
      }
      const result = await archiveClientLive({
        accessToken: token,
        workspaceId,
        clientId: client.id,
        existing: client,
      });
      if (!result.ok) {
        setActionError(result.error);
        return;
      }
      live.refresh();
    } finally {
      setActionBusy(false);
    }
  }

  async function handleDelete() {
    if (!client || actionBusy) return;
    const hasInvoices = invoices.length > 0;
    if (hasInvoices) {
      const ok = window.confirm(t("clients.archiveConfirm"));
      if (!ok) return;
      await handleArchive();
      return;
    }
    const ok = window.confirm(t("clients.deleteConfirm"));
    if (!ok) return;
    setActionBusy(true);
    setActionError(null);
    try {
      if (demoEnabled) {
        const result = deleteClientDemo(client.id);
        if (!result.ok) {
          setActionError(result.error);
          return;
        }
        router.push("/dashboard/clients");
        return;
      }
      const token = await ensureFreshAccessToken();
      const workspaceId = live.data?.workspaceId;
      if (!token || !workspaceId) {
        setActionError(live.error || t("common.error"));
        return;
      }
      const result = await deleteClientLive({
        accessToken: token,
        workspaceId,
        clientId: client.id,
      });
      if (!result.ok) {
        if (result.error === "has_invoices") {
          setActionError(t("clients.deleteBlocked"));
          return;
        }
        setActionError(result.error);
        return;
      }
      live.refresh();
      router.push("/dashboard/clients");
    } finally {
      setActionBusy(false);
    }
  }

  return (
    <PanelShell title={name} wide hideTitle>
      <Link href="/dashboard/clients" className="link-accent text-[13px]">
        {t("clients.title")}
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-kraftig text-[28px] tracking-[-0.04em]">{name}</h1>
            <StatusPill status={client.status} />
          </div>
          {client.email ? (
            <p className="mt-1 flex items-center gap-1.5 text-[14px] text-[var(--panel-text-muted)]">
              <span className="truncate">{client.email}</span>
              <button
                type="button"
                onClick={() => copyText(client.email || "", "email")}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
                aria-label={t("modals.copyLink")}
              >
                {copied === "email" ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </button>
            </p>
          ) : (
            <p className="mt-1 text-[14px] text-[var(--panel-text-muted)]">
              {client.company || t("clients.noCompany")}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <KivoButton
            type="button"
            compact
            onClick={() => openCreateInvoice({ clientId: client.id })}
          >
            {t("clients.createInvoice")}
          </KivoButton>
          <KivoButton
            type="button"
            variant="secondary"
            compact
            onClick={() => openCreatePayment({ clientId: client.id })}
          >
            {t("clients.createPayment")}
          </KivoButton>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--panel-card)] text-[var(--panel-text)] hover:bg-[var(--panel-hover)]"
              aria-label={t("common.open")}
            >
              <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
            </button>
            {moreOpen ? (
              <div className="absolute top-11 right-0 z-20 min-w-[180px] rounded-[12px] bg-[var(--panel-card)] p-1.5 shadow-[var(--panel-menu-shadow)]">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    openCreateClient({ editClient: client });
                  }}
                  className="block w-full rounded-[9px] px-2.5 py-2 text-left text-[13px] hover:bg-[var(--panel-hover)]"
                >
                  {t("clients.edit")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    openCreateProject({ clientId: client.id });
                  }}
                  className="block w-full rounded-[9px] px-2.5 py-2 text-left text-[13px] hover:bg-[var(--panel-hover)]"
                >
                  {t("work.newProject")}
                </button>
                {client.status !== "inactive" ? (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => {
                      setMoreOpen(false);
                      void handleArchive();
                    }}
                    className="block w-full rounded-[9px] px-2.5 py-2 text-left text-[13px] hover:bg-[var(--panel-hover)] disabled:opacity-50"
                  >
                    {t("clients.archive")}
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => {
                    setMoreOpen(false);
                    void handleDelete();
                  }}
                  className="block w-full rounded-[9px] px-2.5 py-2 text-left text-[13px] text-[var(--panel-danger)] hover:bg-[var(--panel-hover)] disabled:opacity-50"
                >
                  {t("clients.delete")}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {actionError ? (
        <p className="mt-3 text-[13px] text-[var(--panel-danger)]">{actionError}</p>
      ) : null}

      <div className="mt-5">
        <SegmentedControl
          layoutId="client-detail-tabs"
          value={tab}
          onChange={setTab}
          options={[
            { id: "overview" as const, label: t("clients.tabOverview") },
            { id: "work" as const, label: t("clients.tabWork") },
            { id: "money" as const, label: t("clients.tabMoney") },
            { id: "notes" as const, label: t("clients.tabNotes") },
          ]}
        />
      </div>

      {tab === "overview" ? (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Metric
              label={t("clients.outstanding")}
              value={
                client.outstanding > 0 ? (
                  <AnimatedMoney value={client.outstanding} />
                ) : (
                  "—"
                )
              }
              danger={client.outstanding > 0}
            />
            <Metric
              label={t("clients.projects")}
              value={<AnimatedCount value={clientProjects.length} />}
            />
            <Metric
              label={t("nav.invoices")}
              value={
                <AnimatedCount value={openInvoiceCount || invoices.length} />
              }
            />
          </div>

          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-4">
              <Section
                title={t("clients.projects")}
                actionLabel={t("work.newProject")}
                onAdd={() => openCreateProject({ clientId: client.id })}
                empty={
                  clientProjects.length === 0
                    ? t("clients.noProjectsYet")
                    : undefined
                }
              >
                {clientProjects.slice(0, 4).map((project) => (
                  <Row
                    key={project.id}
                    title={project.title}
                    meta={`${project.status}${project.waitingLabel ? ` · ${project.waitingLabel}` : ""} · ${formatDueDate(project.dueDate, lang)}`}
                    trailing={
                      project.amount != null
                        ? formatMoney(project.amount)
                        : undefined
                    }
                  />
                ))}
              </Section>

              <Section
                title={t("nav.invoices")}
                actionLabel={t("clients.createInvoice")}
                onAdd={() => openCreateInvoice({ clientId: client.id })}
                empty={
                  invoices.length === 0 ? t("clients.noInvoicesYet") : undefined
                }
              >
                {invoices.slice(0, 4).map((invoice) => (
                  <Row
                    key={invoice.id}
                    href={`/dashboard/invoices/${invoice.id}`}
                    title={invoice.number || invoice.title}
                    meta={invoice.title}
                    trailing={formatMoney(invoice.amount)}
                  />
                ))}
              </Section>
            </div>

            <aside className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-5 py-5">
              <h2 className="text-[14px] font-kraftig">{t("clients.details")}</h2>
              <dl className="mt-4 space-y-3 text-[13px]">
                <Detail label={t("clients.email")} value={client.email || "—"} />
                <Detail label={t("clients.phone")} value={client.phone || "—"} />
                <Detail
                  label={t("common.company")}
                  value={client.company || "—"}
                />
                <Detail label={t("clients.customerSince")} value={since} />
                <Detail label={t("common.source")} value={source} />
              </dl>
            </aside>
          </div>
        </div>
      ) : null}

      {tab === "work" ? (
        <div className="mt-5">
          <Section
            title={t("clients.projects")}
            actionLabel={t("work.newProject")}
            onAdd={() => openCreateProject({ clientId: client.id })}
            empty={
              clientProjects.length === 0
                ? t("clients.noProjectsYet")
                : undefined
            }
          >
            {clientProjects.map((project) => (
              <Row
                key={project.id}
                title={project.title}
                meta={`${project.status}${project.waitingLabel ? ` · ${project.waitingLabel}` : ""} · ${formatDueDate(project.dueDate, lang)}`}
                trailing={
                  project.amount != null ? formatMoney(project.amount) : undefined
                }
              />
            ))}
          </Section>
        </div>
      ) : null}

      {tab === "money" ? (
        <div className="mt-5 space-y-4">
          <Section
            title={t("nav.invoices")}
            actionLabel={t("clients.createInvoice")}
            onAdd={() => openCreateInvoice({ clientId: client.id })}
            empty={
              invoices.length === 0 ? t("clients.noInvoicesYet") : undefined
            }
          >
            {invoices.map((invoice) => (
              <Row
                key={invoice.id}
                href={`/dashboard/invoices/${invoice.id}`}
                title={invoice.number || invoice.title}
                meta={invoice.title}
                trailing={formatMoney(invoice.amount)}
              />
            ))}
          </Section>

          <Section
            title={t("clients.paymentLinks")}
            actionLabel={t("clients.createPayment")}
            onAdd={() => openCreatePayment({ clientId: client.id })}
            empty={
              charges.length === 0 ? t("clients.noPaymentLinks") : undefined
            }
          >
            {charges.map((charge) => (
              <Row
                key={charge.id}
                title={charge.title || t("pay.chargeTitle")}
                meta={
                  charge.status === "paid"
                    ? t("clients.linkPaid")
                    : t("clients.linkOpen")
                }
                trailing={formatMoney(charge.amountCents / 100)}
                action={
                  charge.status === "open" ? (
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          `${window.location.origin}/pay/c/${charge.id}`,
                          charge.id,
                        )
                      }
                      className="rounded-full px-2.5 py-1 text-[12px] font-kraftig text-[var(--panel-accent)] hover:bg-[var(--panel-hover)]"
                    >
                      {copied === charge.id
                        ? t("modals.linkCopied")
                        : t("modals.copyLink")}
                    </button>
                  ) : null
                }
              />
            ))}
          </Section>
        </div>
      ) : null}

      {tab === "notes" ? (
        <div className="mt-5 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-5 py-5">
          <h2 className="text-[15px] font-kraftig">{t("clients.notes")}</h2>
          {client.notes ? (
            <p className="mt-3 whitespace-pre-wrap text-[14px] leading-6 text-[var(--panel-text)]">
              {client.notes}
            </p>
          ) : (
            <p className="mt-3 text-[13px] text-[var(--panel-text-muted)]">
              {t("clients.noNotes")}
            </p>
          )}
        </div>
      ) : null}
    </PanelShell>
  );
}

function Metric({
  label,
  value,
  danger,
}: {
  label: string;
  value: ReactNode;
  danger?: boolean;
}) {
  return (
    <div className="rounded-[14px] bg-[var(--panel-card)] px-3.5 py-3">
      <p className="text-[11px] text-[var(--panel-text-muted)]">{label}</p>
      <p
        className={cn(
          "mt-1 font-kraftig text-[18px] tracking-[-0.03em] tabular-nums",
          danger && "text-[var(--panel-danger)]",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function Section({
  title,
  onAdd,
  actionLabel,
  empty,
  children,
}: {
  title: string;
  onAdd: () => void;
  actionLabel: string;
  empty?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-4 py-4 sm:px-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-kraftig">{title}</h2>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex h-8 items-center gap-1 rounded-full bg-[var(--panel-bg)] px-3 text-[12px] font-kraftig text-[var(--panel-text)] hover:bg-[var(--panel-hover)]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
          {actionLabel}
        </button>
      </div>
      {empty ? (
        <div className="rounded-[12px] bg-[var(--panel-bg)] px-4 py-8 text-center">
          <p className="text-[13px] text-[var(--panel-text-muted)]">{empty}</p>
          <KivoButton type="button" compact className="mt-3" onClick={onAdd}>
            {actionLabel}
          </KivoButton>
        </div>
      ) : (
        <div className="divide-y divide-[var(--panel-border)]">{children}</div>
      )}
    </section>
  );
}

function Row({
  title,
  meta,
  trailing,
  href,
  action,
}: {
  title: string;
  meta?: string;
  trailing?: string;
  href?: string;
  action?: ReactNode;
}) {
  const body = (
    <>
      <div className="min-w-0">
        <p className="truncate text-[14px] font-kraftig text-[var(--panel-text)]">
          {title}
        </p>
        {meta ? (
          <p className="mt-0.5 truncate text-[12px] text-[var(--panel-text-muted)]">
            {meta}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {trailing ? (
          <span className="text-[13px] tabular-nums text-[var(--panel-text)]">
            {trailing}
          </span>
        ) : null}
        {action}
      </div>
    </>
  );
  if (href) {
    return (
      <Link
        href={href}
        className="flex items-center justify-between gap-3 py-3 hover:opacity-80"
      >
        {body}
      </Link>
    );
  }
  return (
    <div className="flex items-center justify-between gap-3 py-3">{body}</div>
  );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-3">
      <dt className="text-[var(--panel-text-muted)]">{label}</dt>
      <dd className="truncate text-[var(--panel-text)]">{value}</dd>
    </div>
  );
}

function StatusPill({ status }: { status: ClientStatus }) {
  const { t } = usePanelLocale();
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2 text-[11px] font-kraftig",
        status === "active" &&
          "bg-[color-mix(in_srgb,var(--panel-growth)_14%,transparent)] text-[var(--panel-growth)]",
        status === "lead" && "bg-[var(--panel-hover)] text-[var(--panel-text)]",
        status === "inactive" &&
          "bg-[var(--panel-hover)] text-[var(--panel-text-muted)]",
      )}
    >
      {t(`status.${status}`)}
    </span>
  );
}
