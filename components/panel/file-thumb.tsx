"use client";

import { useEffect, useState } from "react";

import { downloadDemoBlob } from "@/lib/files/demo-store";
import { getDownloadUrl } from "@/lib/files/mutations";
import type { FileNode } from "@/lib/files/types";
import { cn } from "@/lib/utils";

function isImageMime(mime: string | null | undefined, name: string) {
  if (mime?.startsWith("image/")) return true;
  return /\.(png|jpe?g|gif|webp|heic|avif|bmp|svg)$/i.test(name);
}

/** Classic iOS / macOS folder — blue fill, no stroke box. */
export function AppleFolderIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 52"
      className={cn("h-8 w-9", className)}
      aria-hidden
    >
      <path
        d="M6 10c0-3.3 2.7-6 6-6h12.2c1.8 0 3.5.8 4.6 2.2L32 10h26c3.3 0 6 2.7 6 6v26c0 3.3-2.7 6-6 6H12c-3.3 0-6-2.7-6-6V10z"
        fill="#5AC8FA"
      />
      <path
        d="M2 18c0-2.2 1.8-4 4-4h52c2.2 0 4 1.8 4 4v24c0 3.3-2.7 6-6 6H8c-3.3 0-6-2.7-6-6V18z"
        fill="#32ADE6"
      />
      <path
        d="M2 22h60v20c0 3.3-2.7 6-6 6H8c-3.3 0-6-2.7-6-6V22z"
        fill="#64D2FF"
        opacity="0.55"
      />
    </svg>
  );
}

function DocGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 48"
      className={cn("h-8 w-7", className)}
      aria-hidden
    >
      <path
        d="M8 2h16l12 12v28a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z"
        fill="#F2F2F2"
      />
      <path d="M24 2v10a2 2 0 0 0 2 2h10" fill="#E5E5EA" />
      <path
        d="M12 24h16M12 30h16M12 36h10"
        stroke="#AEAEB2"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function FileThumb({
  item,
  mode,
  accessToken,
}: {
  item: FileNode;
  mode: "demo" | "live";
  accessToken?: string;
}) {
  const [src, setSrc] = useState<string | null>(null);

  const showImage =
    item.kind === "file" && isImageMime(item.mimeType, item.name);

  useEffect(() => {
    if (!showImage) {
      setSrc(null);
      return;
    }
    let cancelled = false;
    let objectUrl: string | null = null;

    void (async () => {
      if (mode === "demo") {
        const blob = await downloadDemoBlob(item.id);
        if (!blob || cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        if (!cancelled) setSrc(objectUrl);
        return;
      }
      if (!accessToken) return;
      const res = await getDownloadUrl({
        mode: "live",
        accessToken,
        fileId: item.id,
      });
      if (!cancelled && res.ok) setSrc(res.data.url);
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [showImage, mode, accessToken, item.id]);

  if (item.kind === "folder") {
    return (
      <span className="inline-flex h-9 w-10 shrink-0 items-center justify-center">
        <AppleFolderIcon />
      </span>
    );
  }

  if (showImage && src) {
    return (
      <span className="inline-flex h-9 w-9 shrink-0 overflow-hidden rounded-[6px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover"
          draggable={false}
        />
      </span>
    );
  }

  if (showImage) {
    return (
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-[#F2F2F2]">
        <span className="h-3 w-3 animate-pulse rounded-full bg-[#D1D1D6]" />
      </span>
    );
  }

  return (
    <span className="inline-flex h-9 w-8 shrink-0 items-center justify-center">
      <DocGlyph />
    </span>
  );
}
