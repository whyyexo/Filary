"use client";

import { ChevronRight, Download, FolderOpen } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AppleFolderIcon } from "@/components/panel/file-thumb";
import {
  downloadDemoBlob,
  getDemoFileByShareToken,
  listDemoFiles,
} from "@/lib/files/demo-store";
import type { FileNode } from "@/lib/files/types";
import { FILARY_LOGO_BLACK } from "@/lib/brand/logos";
import { cn } from "@/lib/utils";

function isImage(mime: string | null | undefined, name: string) {
  if (mime?.startsWith("image/")) return true;
  return /\.(png|jpe?g|gif|webp|heic|avif|bmp|svg)$/i.test(name);
}

function isVideo(mime: string | null | undefined, name: string) {
  if (mime?.startsWith("video/")) return true;
  return /\.(mp4|webm|mov|m4v)$/i.test(name);
}

function isPdf(mime: string | null | undefined, name: string) {
  if (mime === "application/pdf") return true;
  return /\.pdf$/i.test(name);
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type Props = {
  token: string;
  initial: FileNode | null;
  initialDownloadUrl: string | null;
  initialChildren: FileNode[];
  ownerLabel: string | null;
};

export function ShareViewer({
  token,
  initial,
  initialDownloadUrl,
  initialChildren,
  ownerLabel,
}: Props) {
  const [root, setRoot] = useState<FileNode | null>(initial);
  const [folderId, setFolderId] = useState<string | null>(
    initial?.kind === "folder" ? initial.id : null
  );
  const [trail, setTrail] = useState<{ id: string; name: string }[]>(
    initial?.kind === "folder" ? [{ id: initial.id, name: initial.name }] : []
  );
  const [children, setChildren] = useState<FileNode[]>(initialChildren);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(
    initialDownloadUrl
  );
  const [demoObjectUrl, setDemoObjectUrl] = useState<string | null>(null);
  const [busyChildId, setBusyChildId] = useState<string | null>(null);

  // Demo fallback when server has no row (local-only share token).
  useEffect(() => {
    if (root) return;
    const demo = getDemoFileByShareToken(token);
    if (!demo) return;
    setRoot(demo);
    if (demo.kind === "folder") {
      setFolderId(demo.id);
      setTrail([{ id: demo.id, name: demo.name }]);
      setChildren(listDemoFiles(demo.id));
    } else {
      void (async () => {
        const blob = await downloadDemoBlob(demo.id);
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        setDemoObjectUrl(url);
        setDownloadUrl(url);
      })();
    }
  }, [root, token]);

  useEffect(() => {
    return () => {
      if (demoObjectUrl) URL.revokeObjectURL(demoObjectUrl);
    };
  }, [demoObjectUrl]);

  const previewUrl = downloadUrl;
  const showImage = !!root && root.kind === "file" && isImage(root.mimeType, root.name);
  const showVideo = !!root && root.kind === "file" && isVideo(root.mimeType, root.name);
  const showPdf = !!root && root.kind === "file" && isPdf(root.mimeType, root.name);

  const subtitle = useMemo(() => {
    if (!root) return null;
    if (root.kind === "folder") return "Folder";
    const bits: string[] = [];
    if (root.sizeBytes != null) bits.push(formatBytes(root.sizeBytes));
    return bits.join(" · ") || null;
  }, [root]);

  async function openFolder(folder: FileNode) {
    if (folder.kind !== "folder") return;
    setBusyChildId(folder.id);
    if (!initial) {
      // demo
      setFolderId(folder.id);
      setTrail((t) => [...t, { id: folder.id, name: folder.name }]);
      setChildren(listDemoFiles(folder.id));
      setBusyChildId(null);
      return;
    }
    try {
      const res = await fetch(
        `/api/share/${encodeURIComponent(token)}/children?folderId=${encodeURIComponent(folder.id)}`
      );
      const json = (await res.json()) as { ok: boolean; data?: FileNode[] };
      if (json.ok && json.data) {
        setFolderId(folder.id);
        setTrail((t) => [...t, { id: folder.id, name: folder.name }]);
        setChildren(json.data);
      }
    } finally {
      setBusyChildId(null);
    }
  }

  function goTrail(index: number) {
    const next = trail.slice(0, index + 1);
    const target = next[next.length - 1];
    if (!target) return;
    setTrail(next);
    setFolderId(target.id);
    if (!initial) {
      setChildren(listDemoFiles(target.id));
      return;
    }
    void (async () => {
      const res = await fetch(
        `/api/share/${encodeURIComponent(token)}/children?folderId=${encodeURIComponent(target.id)}`
      );
      const json = (await res.json()) as { ok: boolean; data?: FileNode[] };
      if (json.ok && json.data) setChildren(json.data);
    })();
  }

  async function downloadChild(file: FileNode) {
    if (file.kind !== "file") return;
    setBusyChildId(file.id);
    try {
      if (!initial) {
        const blob = await downloadDemoBlob(file.id);
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
        return;
      }
      const res = await fetch(
        `/api/share/${encodeURIComponent(token)}/download?fileId=${encodeURIComponent(file.id)}`
      );
      const json = (await res.json()) as {
        ok: boolean;
        data?: { url: string; name: string };
      };
      if (json.ok && json.data) {
        const a = document.createElement("a");
        a.href = json.data.url;
        a.download = json.data.name;
        a.rel = "noopener";
        a.target = "_blank";
        a.click();
      }
    } finally {
      setBusyChildId(null);
    }
  }

  if (!root) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F7F7F5] px-5 text-[14px] text-black/40">
        Link unavailable
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#F7F7F5] text-[#111]">
      <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-5 pb-10 pt-12">
        {ownerLabel ? (
          <p className="text-[12px] tracking-[-0.01em] text-black/35">
            {ownerLabel}
          </p>
        ) : null}

        {root.kind === "folder" ? (
          <>
            <nav className="mt-3 flex flex-wrap items-center gap-1 text-[13px]">
              {trail.map((c, i) => (
                <span key={c.id} className="inline-flex items-center gap-1">
                  {i > 0 ? (
                    <ChevronRight className="h-3.5 w-3.5 text-black/25" />
                  ) : null}
                  <button
                    type="button"
                    className={cn(
                      "rounded-md px-1 py-0.5",
                      i === trail.length - 1
                        ? "font-kraftig text-[#111]"
                        : "text-black/45 hover:bg-black/[0.04]"
                    )}
                    onClick={() => goTrail(i)}
                  >
                    {c.name}
                  </button>
                </span>
              ))}
            </nav>

            {children.length === 0 ? (
              <div className="mt-10 flex flex-1 flex-col items-center justify-center text-center">
                <FolderOpen className="h-8 w-8 text-black/20" strokeWidth={1.5} />
                <p className="mt-3 text-[14px] text-black/40">Empty folder</p>
              </div>
            ) : (
              <ul className="mt-6 overflow-hidden rounded-[16px] bg-white">
                {children.map((c) => (
                  <li key={c.id} className="border-b border-black/[0.04] last:border-0">
                    <button
                      type="button"
                      disabled={busyChildId === c.id}
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-black/[0.02]"
                      onClick={() => {
                        if (c.kind === "folder") void openFolder(c);
                        else void downloadChild(c);
                      }}
                    >
                      {c.kind === "folder" ? (
                        <AppleFolderIcon className="h-7 w-8" />
                      ) : (
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#F2F2F2] text-[11px] font-kraftig text-black/45">
                          {c.name.split(".").pop()?.slice(0, 4).toUpperCase() || "FILE"}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-kraftig text-[14px]">
                          {c.name}
                        </span>
                        {c.sizeBytes != null ? (
                          <span className="mt-0.5 block text-[11px] text-black/35">
                            {formatBytes(c.sizeBytes)}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <div className="mt-4 flex flex-1 flex-col">
            <h1 className="font-kraftig text-[22px] leading-tight tracking-[-0.03em]">
              {root.name}
            </h1>
            {subtitle ? (
              <p className="mt-1 text-[13px] text-black/40">{subtitle}</p>
            ) : null}

            <div className="mt-6 flex flex-1 flex-col">
              {showImage && previewUrl ? (
                <div className="overflow-hidden rounded-[16px] bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt={root.name}
                    className="mx-auto max-h-[min(70vh,640px)] w-full object-contain"
                  />
                </div>
              ) : null}

              {showVideo && previewUrl ? (
                <video
                  src={previewUrl}
                  controls
                  playsInline
                  className="w-full overflow-hidden rounded-[16px] bg-black"
                />
              ) : null}

              {showPdf && previewUrl ? (
                <iframe
                  title={root.name}
                  src={previewUrl}
                  className="min-h-[min(70vh,640px)] w-full rounded-[16px] bg-white"
                />
              ) : null}

              {!showImage && !showVideo && !showPdf ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-[16px] bg-white px-6 py-16 text-center">
                  <p className="font-kraftig text-[16px] tracking-[-0.02em]">
                    {root.name}
                  </p>
                  <p className="mt-1 text-[13px] text-black/40">
                    {subtitle || "File"}
                  </p>
                </div>
              ) : null}
            </div>

            {previewUrl ? (
              <a
                href={previewUrl}
                download={root.name}
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] font-kraftig text-[14px] text-white"
              >
                <Download className="h-4 w-4" strokeWidth={1.75} />
                Download
              </a>
            ) : (
              <p className="mt-6 text-center text-[13px] text-black/40">
                Preview unavailable
              </p>
            )}
          </div>
        )}

        <a
          href="/"
          className="mt-auto flex justify-center pt-24 pb-10 opacity-[0.28] transition-opacity hover:opacity-45"
          aria-label="Filary"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={FILARY_LOGO_BLACK}
            alt=""
            width={72}
            height={21}
            className="h-[14px] w-auto"
            draggable={false}
          />
        </a>
      </main>
    </div>
  );
}
