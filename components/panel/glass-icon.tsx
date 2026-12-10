"use client";

import Image from "next/image";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

function markKind(src: string) {
  if (src.includes("client")) return "clients";
  if (src.includes("invoice")) return "invoices";
  if (src.includes("payment")) return "payments";
  if (src.includes("work")) return "work";
  if (src.includes("file") || src.includes("folder") || src.includes("dossier"))
    return "files";
  if (src.includes("help-book") || src.includes("help")) return "help";
  return null;
}

const SCENE: Record<string, string> = {
  clients: "/panel/empty-clients.png",
  work: "/panel/empty-work.png",
  files: "/panel/empty-files.png",
};

function LineMark({ kind, size }: { kind: string; size: number }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className: "text-[var(--panel-text)]",
  };

  if (kind === "invoices") {
    return (
      <svg {...props}>
        <path d="M22 12h16l8 8v30a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4Z" />
        <path d="M38 12v8h8" />
        <path d="M24 32h16M24 38h12M24 44h8" />
      </svg>
    );
  }
  if (kind === "payments") {
    return (
      <svg {...props}>
        <rect x="12" y="18" width="40" height="28" rx="6" />
        <path d="M12 26h40" />
        <path d="M18 38h10" />
        <circle cx="44" cy="38" r="2" />
      </svg>
    );
  }
  if (kind === "files") {
    return (
      <svg {...props}>
        <path d="M14 22h16l4 4h16a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V26a4 4 0 0 1 4-4Z" />
        <path d="M22 34h20M22 40h14" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M18 16h20a6 6 0 0 1 6 6v22a4 4 0 0 1-4 4H22l-8 6V22a6 6 0 0 1 4-6Z" />
      <path d="M24 28h12M24 34h8" />
    </svg>
  );
}

export function GlassIcon({
  src,
  size = 36,
  className,
}: {
  src: string;
  size?: number;
  className?: string;
}) {
  const kind = markKind(src);
  if (kind && SCENE[kind]) {
    const width = Math.round(size * 2.15);
    const height = Math.round(size * 1.55);
    return (
      <Image
        src={SCENE[kind]}
        alt=""
        width={width}
        height={height}
        unoptimized
        className={cn("object-contain", className)}
        style={{ width, height, background: "transparent" }}
      />
    );
  }
  if (kind) {
    return (
      <span className={cn("inline-flex", className)} style={{ width: size, height: size }}>
        <LineMark kind={kind} size={size} />
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      unoptimized
      className={cn("object-contain", className)}
      style={{ width: size, height: size, background: "transparent" }}
    />
  );
}

export function GlassEmptyState({
  iconSrc,
  title,
  hint,
  action,
  compact,
}: {
  iconSrc: string;
  title: string;
  hint?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? "flex flex-col items-center px-3 py-8 text-center"
          : "flex flex-col items-center px-4 py-14 text-center"
      }
    >
      <GlassIcon
        src={iconSrc}
        size={compact ? 48 : 72}
        className={compact ? "mb-3 opacity-90" : "mb-4 opacity-90"}
      />
      <p
        className={
          compact
            ? "text-[13px] text-[var(--panel-text-muted)]"
            : "font-kraftig text-[15px] text-[var(--panel-text)]"
        }
      >
        {title}
      </p>
      {hint ? (
        <p className="mt-1.5 max-w-[280px] text-[13px] leading-5 text-[var(--panel-text-muted)]">
          {hint}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
