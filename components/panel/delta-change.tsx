"use client";

import { AnimatedPercent } from "@/components/panel/animated-number";
import { cn } from "@/lib/utils";

function TrendArrowUp({ className }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M4 12L12 4M12 4H6.5M12 4V9.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrendArrowDown({ className }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M4 4L12 12M12 12H6.5M12 12V6.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrendArrowFlat({ className }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M3 8H13M13 8L10 5M13 8L10 11"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Delta: arrow follows value; color follows business sense (invert when lower is better). */
export function DeltaChange({
  value,
  suffix,
  className,
  size = "md",
  invert = false,
}: {
  value: number;
  /** e.g. "vs last month", muted after the colored delta */
  suffix?: string;
  className?: string;
  size?: "sm" | "md";
  /** When true, a decrease is good (fees, refunds, outstanding, etc.). */
  invert?: boolean;
}) {
  const rising = value > 0;
  const falling = value < 0;
  const good = invert ? falling : rising;
  const bad = invert ? rising : falling;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5",
        size === "sm" ? "text-[12px]" : "text-[13px]",
        className
      )}
    >
      <span
        className={cn(
          "inline-flex items-center gap-1 tabular-nums",
          good && "text-[var(--panel-growth)]",
          bad && "text-[var(--panel-danger)]",
          !good && !bad && "text-[var(--panel-text-muted)]"
        )}
      >
        {rising ? (
          <TrendArrowUp />
        ) : falling ? (
          <TrendArrowDown />
        ) : (
          <TrendArrowFlat />
        )}
        <span className="inline-flex items-baseline gap-0">
          {rising ? "+" : falling ? "−" : ""}
          <AnimatedPercent value={Math.abs(value)} isolate />
        </span>
      </span>
      {suffix ? (
        <span className="text-[var(--panel-text-muted)]">{suffix}</span>
      ) : null}
    </span>
  );
}
