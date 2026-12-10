"use client";

import { Check, Copy, ExternalLink, Link2, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { FileThumb } from "@/components/panel/file-thumb";
import { KivoButton } from "@/components/ui/kivo-button";
import { PanelModal } from "@/components/ui/panel-modal";
import { shareFile, stopSharing } from "@/lib/files/mutations";
import { publicSharePath } from "@/lib/files/slug";
import type { FileNode } from "@/lib/files/types";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export function ShareFileModal({
  open,
  node,
  mode,
  accessToken,
  workspaceId,
  onClose,
  onUpdated,
}: {
  open: boolean;
  node: FileNode | null;
  mode: "demo" | "live";
  accessToken?: string;
  workspaceId?: string;
  onClose: () => void;
  onUpdated: (node: FileNode) => void;
}) {
  const { t } = usePanelLocale();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [current, setCurrent] = useState<FileNode | null>(node);
  const autoStarted = useRef(false);

  useEffect(() => {
    if (open) {
      setCurrent(node);
      setError(null);
      setCopied(false);
      autoStarted.current = false;
    }
  }, [open, node]);

  const sharing =
    !!current?.shareToken &&
    (current.visibility === "unlisted" || current.visibility === "public");

  const shareUrl =
    typeof window !== "undefined" && current?.shareToken
      ? `${window.location.origin}${publicSharePath(current.shareToken)}`
      : current?.shareToken
        ? publicSharePath(current.shareToken)
        : "";

  const qrSrc = shareUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(shareUrl)}`
    : null;

  async function enableShare() {
    if (!current) return;
    setBusy(true);
    setError(null);
    const res = await shareFile({
      mode,
      accessToken,
      workspaceId,
      fileId: current.id,
      visibility: "unlisted",
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setCurrent(res.data);
    onUpdated(res.data);
  }

  async function disableShare() {
    if (!current) return;
    setBusy(true);
    setError(null);
    autoStarted.current = true;
    const res = await stopSharing({
      mode,
      accessToken,
      workspaceId,
      fileId: current.id,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setCurrent(res.data);
    onUpdated(res.data);
  }

  async function copy() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(t("files.copyLink"), shareUrl);
    }
  }

  async function nativeShare() {
    if (!shareUrl || !current) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: current.name,
          text: current.name,
          url: shareUrl,
        });
        return;
      } catch {
        // fall through to copy
      }
    }
    await copy();
  }

  useEffect(() => {
    if (!open || !current || sharing || autoStarted.current || busy) return;
    autoStarted.current = true;
    void enableShare();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- bootstrap once per open
  }, [open, current?.id, sharing, busy]);

  if (!current) return null;

  return (
    <PanelModal open={open} onClose={onClose} title={t("files.shareTitle")}>
      <div className="space-y-4 pb-1">
        <div className="flex items-center gap-3 rounded-[12px] bg-[var(--panel-card)] px-3 py-3">
          <FileThumb item={current} mode={mode} accessToken={accessToken} />
          <p className="min-w-0 truncate font-kraftig text-[14px] text-[var(--panel-text)]">
            {current.name}
          </p>
        </div>

        {error ? (
          <p className="text-[13px] text-[var(--panel-danger)]">{error}</p>
        ) : null}

        {sharing && shareUrl ? (
          <>
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1 truncate rounded-[10px] bg-[var(--panel-card)] px-3 py-2.5 font-mono text-[12px] text-[var(--panel-text)]">
                {shareUrl.replace(/^https?:\/\//, "")}
              </div>
              <KivoButton
                type="button"
                variant="secondary"
                compact
                className="shrink-0 gap-1.5"
                onClick={() => void copy()}
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[var(--panel-growth)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? t("files.linkCopied") : t("files.copyLink")}
              </KivoButton>
            </div>

            {qrSrc ? (
              <div className="flex justify-center rounded-[14px] bg-[var(--panel-card)] px-4 py-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrSrc}
                  alt=""
                  width={160}
                  height={160}
                  className="rounded-[10px] bg-white p-2"
                />
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <KivoButton
                type="button"
                className="gap-1.5"
                disabled={busy}
                onClick={() => void nativeShare()}
              >
                <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t("files.shareSend")}
              </KivoButton>
              <KivoButton
                type="button"
                variant="secondary"
                className="gap-1.5"
                onClick={() => window.open(shareUrl, "_blank", "noopener")}
              >
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t("files.shareOpen")}
              </KivoButton>
              <KivoButton
                type="button"
                variant="secondary"
                className="gap-1.5"
                disabled={busy}
                onClick={() => void disableShare()}
              >
                <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t("files.shareStop")}
              </KivoButton>
            </div>
          </>
        ) : (
          <div className="flex justify-center py-6">
            {busy ? (
              <p className="text-[13px] text-[var(--panel-text-muted)]">…</p>
            ) : (
              <KivoButton
                type="button"
                className="gap-1.5"
                onClick={() => {
                  autoStarted.current = true;
                  void enableShare();
                }}
              >
                <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t("files.shareCreate")}
              </KivoButton>
            )}
          </div>
        )}
      </div>
    </PanelModal>
  );
}
