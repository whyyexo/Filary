import type { SupabaseClient } from "@supabase/supabase-js";

import { createAuthedSupabase } from "@/lib/supabase/browser";
import type {
  LiveActivityRow,
  LiveClientRow,
  LiveInvoiceRow,
  LivePaymentRow,
  LiveProjectRow,
  LiveQuoteRow,
  LiveServiceRow,
  LiveWorkspaceBundle,
  WorkspaceKind,
} from "@/lib/panel/live-types";

export type LiveFetchResult =
  | { ok: true; data: LiveWorkspaceBundle }
  | {
      ok: false;
      error: string;
      code?: "unconfigured" | "dev_token" | "no_workspace" | "query";
    };

export async function fetchLiveWorkspace(
  accessToken: string
): Promise<LiveFetchResult> {
  try {
    return await fetchLiveWorkspaceInner(accessToken);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message === "Load failed" || err.name === "TypeError"
          ? "Réseau indisponible (Supabase / connexion). Vérifiez votre connexion et réessayez."
          : err.message
        : "Erreur inconnue lors du chargement live.";
    return { ok: false, code: "query", error: message };
  }
}

async function ensureAccountWorkspace(sb: SupabaseClient) {
  const rpc = await sb.rpc("ensure_my_workspace");
  if (!rpc.error && rpc.data) return true;
  try {
    const res = await fetch("/api/workspace/ensure", { method: "POST" });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
    return Boolean(data?.ok);
  } catch {
    return false;
  }
}

async function fetchLiveWorkspaceInner(
  accessToken: string,
  ensured = false
): Promise<LiveFetchResult> {
  const created = createAuthedSupabase(accessToken);
  if (!created.ok) {
    return {
      ok: false,
      code: created.code === "dev_token" ? "dev_token" : "unconfigured",
      error: created.error,
    };
  }
  const sb = created.client;

  const { data: membership, error: memErr } = await sb
    .from("workspace_members")
    .select("workspace_id, workspaces(id, name, kind)")
    .order("invited_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (memErr) {
    return { ok: false, code: "query", error: memErr.message };
  }

  const workspaceId = membership?.workspace_id as string | undefined;
  const wsJoin = membership?.workspaces as
    | { id: string; name: string; kind?: string }
    | { id: string; name: string; kind?: string }[]
    | null
    | undefined;
  const workspaceRow = Array.isArray(wsJoin) ? wsJoin[0] : wsJoin;
  const workspaceName = workspaceRow?.name;
  const workspaceKind: WorkspaceKind =
    workspaceRow?.kind === "agency" ? "agency" : "freelance";

  if (!workspaceId) {
    if (!ensured) {
      const created = await ensureAccountWorkspace(sb);
      if (created) return fetchLiveWorkspaceInner(accessToken, true);
    }
    return {
      ok: false,
      code: "no_workspace",
      error: "Aucun workspace trouvé pour ce compte.",
    };
  }

  // `details` n’existe qu’après sql/quotes_details.sql — repli sans la colonne.
  const quotesBase =
    "id, number, currency, client_id, amount_cents, status, expires_at, sent_at, viewed_at, title";
  const loadQuotes = async (): Promise<{
    data: unknown[] | null;
    error: { message: string } | null;
  }> => {
    const full = await sb
      .from("quotes")
      .select(`${quotesBase}, details`)
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(500);
    if (!full.error) return { data: full.data, error: null };
    return sb
      .from("quotes")
      .select(quotesBase)
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(500);
  };

  const [
    clientsRes,
    projectsRes,
    paymentsRes,
    invoicesRes,
    quotesRes,
    activitiesRes,
    servicesRes,
  ] = await Promise.all([
    sb
      .from("clients")
      .select(
        "id, first_name, last_name, company, status, marker_color, marker_hint, email, phone, notes, acquisition_source, created_at, last_activity_at"
      )
      .eq("workspace_id", workspaceId)
      .order("updated_at", { ascending: false }),
    sb
      .from("projects")
      .select(
        "id, title, client_id, status, progress, amount_cents, due_date, waiting_label, started_at, completed_at, created_at, clients(first_name, last_name, company)"
      )
      .eq("workspace_id", workspaceId)
      .order("updated_at", { ascending: false }),
    sb
      .from("payments")
      .select(
        "id, client_id, invoice_id, project_id, amount_cents, net_cents, fee_cents, kivo_fee_cents, processing_fee_cents, tax_cents, tip_cents, refunded_cents, currency, status, source, method, received_at"
      )
      .eq("workspace_id", workspaceId)
      .order("received_at", { ascending: false })
      .limit(2000),
    sb
      .from("invoices")
      .select(
        "id, client_id, project_id, amount_cents, tax_cents, discount_cents, currency, status, issued_at, due_date, paid_at, title, number, details"
      )
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(1000),
    loadQuotes(),
    sb
      .from("activities")
      .select("id, title, detail, kind, created_at")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(40),
    sb
      .from("services")
      .select("id, title, category, price_cents, status")
      .eq("workspace_id", workspaceId)
      .order("sort_order", { ascending: true }),
  ]);

  const firstErr =
    clientsRes.error ||
    projectsRes.error ||
    paymentsRes.error ||
    invoicesRes.error ||
    quotesRes.error ||
    activitiesRes.error ||
    servicesRes.error;

  if (firstErr) {
    return { ok: false, code: "query", error: firstErr.message };
  }

  return {
    ok: true,
    data: {
      workspaceId,
      workspaceName: workspaceName || "Workspace",
      workspaceKind,
      clients: (clientsRes.data || []) as LiveClientRow[],
      projects: (projectsRes.data || []) as LiveProjectRow[],
      payments: (paymentsRes.data || []) as LivePaymentRow[],
      invoices: (invoicesRes.data || []) as LiveInvoiceRow[],
      quotes: (quotesRes.data || []) as LiveQuoteRow[],
      activities: (activitiesRes.data || []) as LiveActivityRow[],
      services: (servicesRes.data || []) as LiveServiceRow[],
      fetchedAt: new Date().toISOString(),
    },
  };
}
