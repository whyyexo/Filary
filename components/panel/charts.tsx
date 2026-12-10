"use client";

import { useId, useMemo, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const CURSOR_CORE = "#E8C56A";
const CURSOR_RING = "#E4E4E7";

export function PanelSparkline({
  values,
  className,
  stroke = "var(--panel-text)",
  wash = 0.12,
  axis,
  onHoverIndex,
}: {
  values: number[];
  className?: string;
  stroke?: string;
  /** Peak opacity of the fade under the line. */
  wash?: number;
  labels?: string[];
  axis?: { index: number; label: string }[];
  valueFormatter?: (n: number) => string;
  onHoverIndex?: (index: number | null) => void;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gradId = useId();

  const geometry = useMemo(() => {
    if (values.length < 2) return null;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const w = 100;
    const h = 48;
    const step = w / (values.length - 1);
    const pts = values.map((v, i) => {
      const x = i * step;
      const y = h - ((v - min) / range) * (h - 6) - 3;
      return { x, y, v };
    });
    const path = pts
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
      .join(" ");
    return { path, pts, min, max, w, h };
  }, [values]);

  if (!geometry) {
    return (
      <div className={cn("h-12 w-full rounded-lg bg-[var(--panel-elevated)]", className)} />
    );
  }

  function indexFromClientX(clientX: number) {
    const svg = svgRef.current;
    if (!svg || values.length <= 1) return 0;
    const rect = svg.getBoundingClientRect();
    const t = (clientX - rect.left) / rect.width;
    return Math.max(0, Math.min(values.length - 1, Math.round(t * (values.length - 1))));
  }

  const active = hover ?? null;
  const activePt = active != null ? geometry.pts[active] : null;
  const cursorLeft =
    activePt != null ? `${(activePt.x / geometry.w) * 100}%` : null;
  const cursorTop =
    activePt != null ? `${(activePt.y / geometry.h) * 100}%` : null;

  const lastIndex = Math.max(1, values.length - 1);

  return (
    <div className={cn("flex w-full flex-col", className)}>
      <div className="relative min-h-0 w-full flex-1">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${geometry.w} ${geometry.h}`}
        className="h-full w-full cursor-crosshair overflow-visible"
        preserveAspectRatio="none"
        onMouseLeave={() => {
          setHover(null);
          onHoverIndex?.(null);
        }}
        onMouseMove={(e) => {
          const i = indexFromClientX(e.clientX);
          setHover(i);
          onHoverIndex?.(i);
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity={wash} />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`${geometry.path} L ${geometry.w} ${geometry.h} L 0 ${geometry.h} Z`}
          fill={`url(#${gradId})`}
          stroke="none"
        />
        <path
          d={geometry.path}
          fill="none"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {cursorLeft != null && cursorTop != null ? (
        <div className="pointer-events-none absolute inset-0">
          <div
            className="absolute top-0 bottom-0 w-px"
            style={{ left: cursorLeft, background: CURSOR_RING }}
          />
          <div
            className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full p-[3px]"
            style={{ left: cursorLeft, top: cursorTop, background: CURSOR_RING }}
          >
            <div
              className="h-full w-full rounded-full"
              style={{ background: CURSOR_CORE }}
            />
          </div>
        </div>
      ) : null}
      </div>
      {axis && axis.length > 0 ? (
        <div className="relative mt-2 h-4">
          {axis.map((tick) => {
            const atStart = tick.index <= 0;
            const atEnd = tick.index >= lastIndex;
            return (
              <span
                key={`${tick.index}-${tick.label}`}
                className="absolute top-0 whitespace-nowrap text-[11px] text-[var(--panel-text-muted)]"
                style={{
                  left: `${(tick.index / lastIndex) * 100}%`,
                  transform: atStart
                    ? "none"
                    : atEnd
                      ? "translateX(-100%)"
                      : "translateX(-50%)",
                }}
              >
                {tick.label}
              </span>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function PanelBarChart({
  rows,
  className,
}: {
  rows: { label: string; amount: number }[];
  className?: string;
}) {
  const max = Math.max(...rows.map((r) => r.amount), 1);
  return (
    <div className={cn("flex h-40 items-end gap-2", className)}>
      {rows.map((row) => (
        <div key={row.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <div className="flex h-28 w-full items-end justify-center">
            <div
              className="w-full max-w-[36px] rounded-t-md bg-[var(--panel-inverse)] transition-[height] duration-300"
              style={{ height: `${Math.max(8, (row.amount / max) * 100)}%` }}
              title={`${row.label}: ${row.amount}`}
            />
          </div>
          <span className="text-[11px] text-[var(--panel-text-muted)]">{row.label}</span>
        </div>
      ))}
    </div>
  );
}
