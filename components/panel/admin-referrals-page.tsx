"use client";

import { Copy, Check, Share2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import {
  createInviteLink,
  inviteAbsoluteUrl,
  readInviteLinks,
  readRedemptions,
  referralStats,
  type InviteLink,
  type InviteRedemption,
} from "@/lib/admin/invite-links";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export default function AdminReferralsPage() {
  const { t } = usePanelLocale();
  const [links, setLinks] = useState<InviteLink[]>([]);
  const [redeems, setRedeems] = useState<InviteRedemption[]>([]);
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(() => {
    setLinks(readInviteLinks().filter((l) => l.type === "referral"));
    setRedeems(readRedemptions().filter((r) => r.type === "referral"));
  }, []);

  useEffect(() => {
    refresh();
    const onChange = () => refresh();
    window.addEventListener("kivo:invites", onChange);
    return () => window.removeEventListener("kivo:invites", onChange);
  }, [refresh]);

  const stats = useMemo(() => referralStats(), [links, redeems]);

  const primary = links[0] ?? null;

  async function copyPrimary() {
    if (!primary) return;
    try {
      await navigator.clipboard.writeText(inviteAbsoluteUrl(primary.code));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  }

  function ensureReferralLink() {
    createInviteLink({
      label: "Site referral",
      type: "referral",
      note: "Main share link",
    });
    refresh();
  }

  return (
    <PanelShell
      title={t("admin.referrals")}
      wide
      headerActions={
        <KivoButton type="button" compact onClick={ensureReferralLink} className="gap-1.5">
          <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          {t("admin.newReferralLink")}
        </KivoButton>
      }
    >
      <p className="mb-5 max-w-[520px] text-[13px] text-[var(--panel-text-muted)]">
        {t("admin.referralsHint")}
      </p>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label={t("admin.referralLinks")} value={String(stats.linkCount)} />
        <StatCard label={t("admin.linkOpens")} value={String(stats.totalClicks)} />
        <StatCard
          label={t("admin.attributedSignups")}
          value={String(stats.signups)}
        />
      </div>

      {primary ? (
        <div className="mb-6 flex flex-col gap-3 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[12px] text-[var(--panel-text-muted)]">
              {t("admin.primaryLink")}
            </p>
            <p className="mt-1 truncate font-kraftig text-[15px]">
              {inviteAbsoluteUrl(primary.code)}
            </p>
            <p className="mt-1 text-[12px] text-[var(--panel-text-muted)]">
              {t("admin.codeOpens", { code: primary.code, n: primary.uses })}
            </p>
          </div>
          <KivoButton
            type="button"
            variant="secondary"
            onClick={copyPrimary}
            className="gap-1.5"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[var(--panel-growth)]" />
            ) : (
              <Copy className="h-4 w-4" strokeWidth={1.75} />
            )}
            {copied ? t("admin.copied") : t("admin.copyLink")}
          </KivoButton>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <h2 className="text-[14px] font-kraftig">{t("admin.referralLinks")}</h2>
          {links.length === 0 ? (
            <p className="mt-4 text-[13px] text-[var(--panel-text-muted)]">
              {t("admin.noReferralLinks")}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--panel-border)]">
              {links.map((link) => (
                <li
                  key={link.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-kraftig">
                      {link.label}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[var(--panel-text-muted)]">
                      {link.code}
                      {!link.enabled ? " · disabled" : ""}
                    </p>
                  </div>
                  <span className="shrink-0 text-[13px] tabular-nums text-[var(--panel-text-muted)]">
                    {link.uses} opens
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
          <h2 className="text-[14px] font-kraftig">Recent attributed signups</h2>
          {redeems.length === 0 ? (
            <p className="mt-4 text-[13px] text-[var(--panel-text-muted)]">
              Signups via referral links will show up here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--panel-border)]">
              {redeems.slice(0, 12).map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px]">
                      {r.email || "Anonymous"}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[var(--panel-text-muted)]">
                      via {r.code}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12px] text-[var(--panel-text-muted)]">
                    {new Date(r.at).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </PanelShell>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-4 py-4">
      <p className="text-[12px] text-[var(--panel-text-muted)]">{label}</p>
      <p className="mt-1 font-kraftig text-[22px] tracking-[-0.03em] tabular-nums">
        {value}
      </p>
    </div>
  );
}
