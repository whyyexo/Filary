"use client";

import { Copy, Check, Link2, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  createInviteLink,
  deleteInviteLink,
  inviteAbsoluteUrl,
  INVITE_TYPE_LABEL,
  readInviteLinks,
  updateInviteLink,
  type InviteLink,
  type InviteLinkType,
} from "@/lib/admin/invite-links";
import { cn } from "@/lib/utils";

const TYPES: { id: InviteLinkType; label: string }[] = [
  { id: "tester", label: "Tester" },
  { id: "beta", label: "Beta" },
  { id: "referral", label: "Referral" },
];

export default function AdminInviteLinksPage() {
  const [links, setLinks] = useState<InviteLink[]>([]);
  const [label, setLabel] = useState("");
  const [note, setNote] = useState("");
  const [type, setType] = useState<InviteLinkType>("tester");
  const [maxUses, setMaxUses] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setLinks(readInviteLinks());
  }, []);

  useEffect(() => {
    refresh();
    const onChange = () => refresh();
    window.addEventListener("kivo:invites", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("kivo:invites", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [refresh]);

  const sorted = useMemo(
    () =>
      [...links].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [links]
  );

  function onCreate() {
    if (!label.trim()) return;
    createInviteLink({
      label,
      type,
      note: note || undefined,
      maxUses: maxUses.trim() ? Number(maxUses) : null,
    });
    setLabel("");
    setNote("");
    setMaxUses("");
    refresh();
  }

  async function copyLink(code: string) {
    const url = inviteAbsoluteUrl(code);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(code);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      // ignore
    }
  }

  return (
    <PanelShell title="Invite links" wide>
      <p className="mb-5 max-w-[520px] text-[13px] text-[var(--panel-text-muted)]">
        Create links for testers, beta, or referrals. Tester &amp; beta open
        the dashboard in Demo mode.
      </p>

      <div className="mb-6 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-5">
        <p className="mb-4 text-[13px] font-kraftig">New link</p>
        <div className="grid gap-3 lg:grid-cols-[1fr_1fr_auto]">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label — e.g. Press kit tester"
            className="h-10 rounded-[12px] bg-[var(--panel-elevated)] px-3 text-[14px] outline-none placeholder:text-[var(--panel-text-muted)]"
          />
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note (optional)"
            className="h-10 rounded-[12px] bg-[var(--panel-elevated)] px-3 text-[14px] outline-none placeholder:text-[var(--panel-text-muted)]"
          />
          <input
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value.replace(/\D/g, ""))}
            placeholder="Max uses"
            className="h-10 w-full rounded-[12px] bg-[var(--panel-elevated)] px-3 text-[14px] outline-none placeholder:text-[var(--panel-text-muted)] lg:w-[120px]"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <SegmentedControl
            options={TYPES}
            value={type}
            onChange={setType}
            layoutId="admin-invite-type"
          />
          <KivoButton
            type="button"
            onClick={onCreate}
            disabled={!label.trim()}
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Create link
          </KivoButton>
        </div>
      </div>

      <div className="overflow-hidden rounded-[var(--panel-radius-card)] bg-[var(--panel-card)]">
        {sorted.length === 0 ? (
          <p className="px-5 py-12 text-center text-[13px] text-[var(--panel-text-muted)]">
            No links yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--panel-border)] text-[11px] tracking-[0.04em] text-[var(--panel-text-muted)] uppercase">
                  <th className="px-5 py-3 font-normal">Link</th>
                  <th className="px-4 py-3 font-normal">Type</th>
                  <th className="px-4 py-3 font-normal">Uses</th>
                  <th className="px-4 py-3 font-normal">Status</th>
                  <th className="px-5 py-3 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((link) => (
                  <tr
                    key={link.id}
                    className="border-b border-[var(--panel-border)] last:border-b-0"
                  >
                    <td className="px-5 py-3.5">
                      <p className="text-[14px] font-kraftig">{link.label}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[var(--panel-text-muted)]">
                        <Link2 className="h-3 w-3" strokeWidth={1.75} />
                        {link.code}
                        {link.note ? ` · ${link.note}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <TypePill type={link.type} />
                    </td>
                    <td className="px-4 py-3.5 text-[13px] tabular-nums text-[var(--panel-text-muted)]">
                      {link.uses}
                      {link.maxUses != null ? ` / ${link.maxUses}` : ""}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          updateInviteLink(link.id, {
                            enabled: !link.enabled,
                          });
                          refresh();
                        }}
                        className={cn(
                          "inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-kraftig",
                          link.enabled
                            ? "bg-[var(--panel-growth)]/12 text-[var(--panel-growth)]"
                            : "bg-[var(--panel-elevated)] text-[var(--panel-text-muted)]"
                        )}
                      >
                        {link.enabled ? "Enabled" : "Disabled"}
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyLink(link.code)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-[10px] px-2.5 text-[12px] text-[var(--panel-text)] transition-colors hover:bg-[var(--panel-hover)]"
                        >
                          {copied === link.code ? (
                            <Check className="h-3.5 w-3.5 text-[var(--panel-growth)]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                          )}
                          Copy
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteInviteLink(link.id);
                            refresh();
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-[var(--panel-text-muted)] transition-colors hover:bg-[var(--panel-hover)] hover:text-[var(--panel-danger)]"
                          aria-label="Delete link"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PanelShell>
  );
}

function TypePill({ type }: { type: InviteLinkType }) {
  return (
    <span className="inline-flex h-6 items-center rounded-full bg-[var(--panel-elevated)] px-2.5 text-[11px] font-kraftig text-[var(--panel-text)]">
      {INVITE_TYPE_LABEL[type]}
    </span>
  );
}
