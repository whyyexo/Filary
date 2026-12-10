"use client";

import { Check, Copy, ExternalLink, Radio } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { useAuth } from "@/components/auth/AuthProvider";
import { PanelShell } from "@/components/panel/panel-shell";
import { AdaptiveSelect } from "@/components/ui/adaptive-select";
import { KivoButton } from "@/components/ui/kivo-button";
import { panelInputClass } from "@/components/ui/panel-modal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { HeliosFunnelStep } from "@/lib/helios/analytics";
import {
  campaignTrackUrl,
  SOCIAL_CAMPAIGNS,
  type SocialCampaignSlug,
} from "@/lib/helios/campaigns";
import { heliosAppUrl } from "@/lib/helios/endpoint";
import { FUNNEL_STAGES } from "@/lib/helios/funnel";
import { cn } from "@/lib/utils";

type ChannelRow = {
  slug: SocialCampaignSlug;
  label: string;
  path: string;
  visitors: number;
  hits: number;
  site: number;
  auth: number;
  accounts: number;
  onboarding: number;
  dashboard: number;
  plus: number;
  invoices: number;
  paid: number;
};

type PeriodId = "7d" | "30d" | "90d";
type CohortId = "all" | "identified" | "anonymous";

type AdminPayload = {
  ok: boolean;
  version?: string;
  security?: {
    scope: string;
    startedAt: string;
    counts: Record<string, number>;
    recent: { kind: string; at: string }[];
  };
  totals?: {
    records: number;
    visitors: number;
    signups?: number;
    identified: number;
    attributed: number;
  };
  funnel?: HeliosFunnelStep[];
  topEvents?: { name: string; count: number }[];
  byChannel?: ChannelRow[];
};

function formatTime(ts: number) {
  return new Date(ts).toLocaleString();
}

const HELIOS_LINK_KEY = "filary_helios_link";

type HeliosLinkState = {
  heliosUid: string;
  panels: { id: string; slug: string; name: string; publicKey: string }[];
  linkedAt: string;
};

function periodRange(period: PeriodId) {
  const now = Date.now();
  const days = period === "7d" ? 7 : period === "90d" ? 90 : 30;
  return { from: now - days * 86400_000, to: now };
}

export default function AdminHeliosPage() {
  const { session } = useAuth();
  const searchParams = useSearchParams();
  const [remoteHealth, setHealth] = useState({ ok: false, detail: "Checking…" });
  const endpoint = heliosAppUrl();
  const health = remoteHealth;
  const [data, setData] = useState<AdminPayload | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [heliosLink, setHeliosLink] = useState<HeliosLinkState | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [linkBusy, setLinkBusy] = useState(false);
  const [period, setPeriod] = useState<PeriodId>("30d");
  const [cohort, setCohort] = useState<CohortId>("all");
  const [channel, setChannel] = useState<string>("all");
  const [eventFilter, setEventFilter] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HELIOS_LINK_KEY);
      if (raw) setHeliosLink(JSON.parse(raw) as HeliosLinkState);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void fetch(`${endpoint}/health`, { method: "GET", cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          version?: string;
        } | null;
        setHealth(
          res.ok
            ? {
                ok: true,
                detail: json?.version
                  ? `Helios API v${json.version}`
                  : "Helios API reachable",
              }
            : { ok: false, detail: `API HTTP ${res.status}` },
        );
      })
      .catch(() => {
        setHealth({
          ok: false,
          detail: "Helios offline — local aggregates still work",
        });
      });
  }, [endpoint]);

  useEffect(() => {
    const token = searchParams?.get("helios_link_token");
    if (!token) return;
    let cancelled = false;
    setLinkBusy(true);
    void fetch("/api/helios/link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linkToken: token }),
    })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          ok?: boolean;
          error?: string;
          heliosUid?: string;
          panels?: HeliosLinkState["panels"];
        } | null;
        if (cancelled) return;
        if (!json?.ok) {
          setLinkError(String(json?.error || `link_failed (${res.status})`));
          return;
        }
        const next: HeliosLinkState = {
          heliosUid: String(json.heliosUid),
          panels: Array.isArray(json.panels) ? json.panels : [],
          linkedAt: new Date().toISOString(),
        };
        localStorage.setItem(HELIOS_LINK_KEY, JSON.stringify(next));
        setHeliosLink(next);
        setLinkError(null);
        const url = new URL(window.location.href);
        url.searchParams.delete("helios_link_token");
        url.searchParams.delete("state");
        window.history.replaceState({}, "", url.pathname + url.search);
      })
      .catch((err) => {
        if (!cancelled) {
          setLinkError(err instanceof Error ? err.message : "link_failed");
        }
      })
      .finally(() => {
        if (!cancelled) setLinkBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const query = useMemo(() => {
    const { from, to } = periodRange(period);
    const params = new URLSearchParams({
      from: String(from),
      to: String(to),
      cohort,
      channel,
    });
    if (eventFilter.trim()) params.set("event", eventFilter.trim());
    return params.toString();
  }, [period, cohort, channel, eventFilter]);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      void fetch(`/api/helios/admin?${query}`, { cache: "no-store" })
        .then(async (res) => {
          const json = (await res.json().catch(() => null)) as AdminPayload | null;
          if (!cancelled && json?.ok) setData(json);
        })
        .catch(() => {
          // keep last snapshot
        });
    };
    load();
    const timer = setInterval(load, 12_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [query]);

  function connectHelios() {
    const externalUid = session?.userId || session?.email || "unknown";
    const returnUrl = `${window.location.origin}/dashboard/admin/helios`;
    const url = new URL(`${endpoint}/link`);
    url.searchParams.set("provider", "filary");
    url.searchParams.set("return_url", returnUrl);
    url.searchParams.set("external_uid", externalUid);
    url.searchParams.set("state", crypto.randomUUID());
    window.location.href = url.toString();
  }

  const channels = data?.byChannel ?? [];
  const funnel = data?.funnel ?? [];
  const topEvents = data?.topEvents ?? [];
  const maxFunnel = Math.max(1, ...funnel.map((s) => s.count));

  async function copyTrackLink(slug: SocialCampaignSlug) {
    const url = campaignTrackUrl(slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(slug);
      window.setTimeout(() => setCopied(null), 1400);
    } catch {
      setCopied(null);
    }
  }

  const channelOptions = [
    { id: "all", label: "All channels" },
    ...(Object.values(SOCIAL_CAMPAIGNS) as (typeof SOCIAL_CAMPAIGNS)[SocialCampaignSlug][]).map(
      (c) => ({ id: c.slug, label: c.label }),
    ),
  ];

  return (
    <PanelShell title="Helios" wide>
      <section className="mb-6 rounded-[14px] bg-[var(--panel-card)] p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <p className="mb-1.5 text-[12px] text-[var(--panel-text-muted)]">Period</p>
            <SegmentedControl
              size="sm"
              options={[
                { id: "7d", label: "7d" },
                { id: "30d", label: "30d" },
                { id: "90d", label: "90d" },
              ]}
              value={period}
              onChange={setPeriod}
            />
          </div>
          <div>
            <p className="mb-1.5 text-[12px] text-[var(--panel-text-muted)]">Cohort</p>
            <SegmentedControl
              size="sm"
              options={[
                { id: "all", label: "All" },
                { id: "identified", label: "Identified" },
                { id: "anonymous", label: "Anon" },
              ]}
              value={cohort}
              onChange={setCohort}
            />
          </div>
          <AdaptiveSelect
            variant="panel"
            label="Channel"
            className="w-[180px]"
            value={channel}
            onChange={setChannel}
            options={channelOptions}
          />
          <label className="block text-[12px] text-[var(--panel-text-muted)]">
            Event
            <input
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              placeholder="e.g. account_created"
              className={cn(panelInputClass, "mt-1.5 w-[220px]")}
            />
          </label>
        </div>
      </section>

      <section className="mb-8 rounded-[14px] bg-[var(--panel-card)] p-5">
        <h2 className="font-kraftig text-[15px]">Connect Helios (optionnel)</h2>
        <p className="mt-1 text-[13px] text-[var(--panel-text-muted)]">
          Liez ce compte admin Filary à Helios standalone pour panels multi-produits.
        </p>
        {heliosLink ? (
          <div className="mt-4 space-y-2 text-[13px]">
            <p>
              Linked as <code className="font-kraftig">{heliosLink.heliosUid}</code>
            </p>
            <ul className="space-y-1 text-[var(--panel-text-muted)]">
              {heliosLink.panels.map((p) => (
                <li key={p.id}>
                  <a
                    href={`${endpoint}/p/${p.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--panel-accent)] hover:underline"
                  >
                    {p.name} <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              ))}
              {heliosLink.panels.length === 0 ? (
                <li>No panels yet — create one on Helios.</li>
              ) : null}
            </ul>
            <KivoButton
              type="button"
              variant="secondary"
              className="mt-2"
              onClick={connectHelios}
            >
              Reconnect
            </KivoButton>
          </div>
        ) : (
          <KivoButton
            type="button"
            className="mt-4"
            disabled={linkBusy}
            onClick={connectHelios}
          >
            {linkBusy ? "Linking…" : "Connect Helios"}
          </KivoButton>
        )}
        {linkError ? (
          <p className="mt-2 text-[13px] text-[var(--panel-danger)]">{linkError}</p>
        ) : null}
      </section>

      {data?.security && (
        <section className="mb-6 border-y border-[var(--panel-border)] py-4">
          <h2 className="text-[14px] font-kraftig">Security signals</h2>
          <p className="mt-1 text-[12px] text-[var(--panel-text-muted)]">
            Process since {formatTime(Date.parse(data.security.startedAt))}.
          </p>
          <div className="mt-3 flex flex-wrap gap-5 text-[13px]">
            {Object.entries(data.security.counts).map(([kind, count]) => (
              <span key={kind}>
                {kind.replaceAll("_", " ")}: <strong>{count}</strong>
              </span>
            ))}
            {Object.keys(data.security.counts).length === 0 && (
              <span>No rejected requests recorded in this process.</span>
            )}
          </div>
        </section>
      )}

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-kraftig",
            health.ok
              ? "bg-[color-mix(in_srgb,var(--panel-growth)_14%,transparent)] text-[var(--panel-text)]"
              : "bg-[var(--panel-elevated)] text-[var(--panel-text-muted)]",
          )}
        >
          <Radio
            className={cn(
              "h-3.5 w-3.5",
              health.ok
                ? "text-[var(--panel-growth)]"
                : "text-[var(--panel-text-muted)]",
            )}
            strokeWidth={2}
          />
          {health.ok ? "Online" : "Local ingest"}
        </span>
        <span className="text-[13px] text-[var(--panel-text-muted)]">
          {health.detail}
          {data?.version ? ` · studio ${data.version}` : ""}
        </span>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Events", value: data?.totals?.records ?? 0 },
          { label: "Visitors", value: data?.totals?.visitors ?? 0 },
          { label: "Signups", value: data?.totals?.signups ?? 0 },
          { label: "Identified", value: data?.totals?.identified ?? 0 },
          { label: "Attributed", value: data?.totals?.attributed ?? 0 },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[14px] bg-[var(--panel-card)] p-4"
          >
            <p className="text-[12px] text-[var(--panel-text-muted)]">{stat.label}</p>
            <p className="mt-3 font-kraftig text-[28px] tracking-[-0.04em] tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <section className="mb-6 rounded-[14px] bg-[var(--panel-card)] p-5">
        <h2 className="font-kraftig text-[16px] tracking-[-0.02em]">
          Conversion funnel
        </h2>
        <p className="mt-1 text-[13px] text-[var(--panel-text-muted)]">
          Step → step % and share of first stage. Filtered by period / channel /
          cohort.
        </p>
        <div className="mt-5 space-y-3">
          {funnel.length === 0
            ? FUNNEL_STAGES.map((stage) => (
                <div key={stage.id} className="text-[13px] text-[var(--panel-text-muted)]">
                  {stage.label}: 0
                </div>
              ))
            : funnel.map((step) => (
                <div key={step.id}>
                  <div className="mb-1 flex items-baseline justify-between gap-3 text-[13px]">
                    <span className="font-kraftig text-[var(--panel-text)]">
                      {step.label}
                    </span>
                    <span className="tabular-nums text-[var(--panel-text-muted)]">
                      {step.count}
                      {step.conversionFromPrev != null
                        ? ` · ${step.conversionFromPrev}% from prev`
                        : ""}
                      {step.conversionFromFirst != null
                        ? ` · ${step.conversionFromFirst}% of first`
                        : ""}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--panel-hover)]">
                    <div
                      className="h-full rounded-full bg-[var(--panel-text)]"
                      style={{
                        width: `${Math.max(2, (step.count / maxFunnel) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
        </div>
      </section>

      <section className="mb-6 rounded-[14px] bg-[var(--panel-card)] p-5">
        <h2 className="font-kraftig text-[16px] tracking-[-0.02em]">
          Top events
        </h2>
        <ul className="mt-4 divide-y divide-[var(--panel-border)]">
          {topEvents.length === 0 ? (
            <li className="py-4 text-[13px] text-[var(--panel-text-muted)]">
              No events in this filter window.
            </li>
          ) : (
            topEvents.map((row) => (
              <li
                key={row.name}
                className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
              >
                <button
                  type="button"
                  className="font-kraftig text-[var(--panel-text)] hover:underline"
                  onClick={() => setEventFilter(row.name)}
                >
                  {row.name}
                </button>
                <span className="tabular-nums text-[var(--panel-text-muted)]">
                  {row.count}
                </span>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="mb-6">
        <h2 className="mb-3 font-kraftig text-[16px] tracking-[-0.02em]">
          Tracking links
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {(
            Object.values(SOCIAL_CAMPAIGNS) as (typeof SOCIAL_CAMPAIGNS)[SocialCampaignSlug][]
          ).map((campaign) => {
            const stats = channels.find((row) => row.slug === campaign.slug);
            const url = campaignTrackUrl(campaign.slug);
            return (
              <div
                key={campaign.slug}
                className="rounded-[14px] bg-[var(--panel-card)] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-kraftig text-[15px]">{campaign.label}</p>
                  <span className="text-[12px] text-[var(--panel-text-muted)]">
                    {stats?.visitors ?? 0} visitors
                  </span>
                </div>
                <p className="mt-2 truncate text-[13px] text-[var(--panel-text-muted)]">
                  {url}
                </p>
                <button
                  type="button"
                  onClick={() => void copyTrackLink(campaign.slug)}
                  className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--panel-elevated)] px-3 text-[12px] font-kraftig text-[var(--panel-text)]"
                >
                  {copied === campaign.slug ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  ) : (
                    <Copy className="h-3.5 w-3.5" strokeWidth={2} />
                  )}
                  {copied === campaign.slug ? "Copied" : "Copy track link"}
                </button>
                <div className="mt-4 grid grid-cols-3 gap-2 text-[11px] text-[var(--panel-text-muted)]">
                  <p>Hits {stats?.hits ?? 0}</p>
                  <p>Accounts {stats?.accounts ?? 0}</p>
                  <p>Paid {stats?.paid ?? 0}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-6 rounded-[14px] bg-[var(--panel-card)] p-5">
        <h2 className="font-kraftig text-[16px] tracking-[-0.02em]">
          Channel matrix
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="text-[12px] text-[var(--panel-text-muted)]">
              <tr>
                <th className="pb-2 font-normal">Channel</th>
                {FUNNEL_STAGES.map((stage) => (
                  <th key={stage.id} className="pb-2 font-normal">
                    {stage.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {channels.map((row) => (
                <tr
                  key={row.slug}
                  className="border-t border-[var(--panel-border)]"
                >
                  <td className="py-2.5 font-kraftig">{row.label}</td>
                  <td className="py-2.5 tabular-nums">{row.hits}</td>
                  <td className="py-2.5 tabular-nums">{row.site}</td>
                  <td className="py-2.5 tabular-nums">{row.auth}</td>
                  <td className="py-2.5 tabular-nums">{row.accounts}</td>
                  <td className="py-2.5 tabular-nums">{row.onboarding}</td>
                  <td className="py-2.5 tabular-nums">{row.dashboard}</td>
                  <td className="py-2.5 tabular-nums">{row.plus}</td>
                  <td className="py-2.5 tabular-nums">{row.invoices}</td>
                  <td className="py-2.5 tabular-nums">{row.paid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </PanelShell>
  );
}
