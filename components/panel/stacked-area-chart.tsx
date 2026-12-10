"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { placeBesideCursor } from "@/lib/panel/chart-tooltip";
import type { ChartPoint, StackSeries } from "@/lib/panel/analytics";
import { cn } from "@/lib/utils";

type HoverState = {
  index: number;
  x: number;
  mouseX: number;
  mouseY: number;
} | null;

function formatDefault(n: number) {
  if (Math.abs(n) >= 1000) {
    return n.toLocaleString(undefined, {
      maximumFractionDigits: 0,
    });
  }
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function StackedAreaChart({
  points,
  stacks,
  height = 240,
  valueFormatter = formatDefault,
}: {
  points: ChartPoint[];
  stacks: StackSeries[];
  height?: number;
  valueFormatter?: (n: number) => string;
}) {
  const [hover, setHover] = useState<HoverState>(null);
  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const [tipSize, setTipSize] = useState({ w: 200, h: 140 });
  const svgRef = useRef<SVGSVGElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  const stackKeys = stacks.map((s) => s.key).join("|");

  useEffect(() => {
    setEnabled((prev) => {
      const next: Record<string, boolean> = {};
      let changed = false;
      for (const key of stackKeys.split("|").filter(Boolean)) {
        if (key in prev) next[key] = prev[key]!;
        else {
          next[key] = true;
          changed = true;
        }
      }
      for (const key of Object.keys(prev)) {
        if (!(key in next)) changed = true;
      }
      return changed ? next : prev;
    });
  }, [stackKeys]);

  const width = 640;
  const padL = 48;
  const padR = 14;
  const padT = 18;
  const padB = 30;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const len = points.length;

  const visible = useMemo(
    () => stacks.filter((s) => enabled[s.key] !== false),
    [stacks, enabled]
  );

  const { areas, maxY, yTicks, xLabels, xAt, yAt, totals, tops } = useMemo(() => {
    const totals = Array.from({ length: len }, (_, i) =>
      visible.reduce((s, st) => s + (st.values[i] || 0), 0)
    );
    const maxY = Math.max(...totals, 1) * 1.08;
    const cumulative = visible.map(() => Array(len).fill(0) as number[]);
    for (let i = 0; i < len; i++) {
      let run = 0;
      for (let s = 0; s < visible.length; s++) {
        run += visible[s].values[i] || 0;
        cumulative[s][i] = run;
      }
    }

    const xAt = (i: number) =>
      padL + (len <= 1 ? innerW / 2 : (i / (len - 1)) * innerW);
    const yAt = (v: number) => padT + innerH - (v / maxY) * innerH;

    const areas = visible.map((stack, sIdx) => {
      const top = cumulative[sIdx];
      const bottom = sIdx === 0 ? Array(len).fill(0) : cumulative[sIdx - 1];
      let d = "";
      for (let i = 0; i < len; i++) {
        d += `${i === 0 ? "M" : "L"} ${xAt(i).toFixed(2)} ${yAt(top[i]).toFixed(2)} `;
      }
      for (let i = len - 1; i >= 0; i--) {
        d += `L ${xAt(i).toFixed(2)} ${yAt(bottom[i]).toFixed(2)} `;
      }
      d += "Z";
      return { ...stack, d, top };
    });

    const tops = visible.map((_, sIdx) => cumulative[sIdx]);

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      y: yAt(maxY * t),
      label: valueFormatter(maxY * t),
    }));

    const labelCount = Math.min(6, len);
    const labelIdx =
      len <= 1
        ? [0]
        : Array.from({ length: labelCount }, (_, i) =>
            Math.round((i / (labelCount - 1)) * (len - 1))
          ).filter((v, i, a) => a.indexOf(v) === i);

    const xLabels = labelIdx.map((i) => ({
      x: xAt(i),
      label: points[i]?.label ?? "",
    }));

    return { areas, maxY, yTicks, xLabels, xAt, yAt, totals, tops };
  }, [points, visible, len, innerW, innerH, valueFormatter]);

  function indexFromClientX(clientX: number) {
    const svg = svgRef.current;
    if (!svg || len <= 1) return 0;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * width;
    const t = (x - padL) / innerW;
    return Math.max(0, Math.min(len - 1, Math.round(t * (len - 1))));
  }

  function toggleSeries(key: string) {
    setEnabled((prev) => {
      const onCount = stacks.filter((s) => prev[s.key] !== false).length;
      const isOn = prev[key] !== false;
      if (isOn && onCount <= 1) return prev;
      return { ...prev, [key]: !isOn };
    });
  }

  function soloSeries(key: string) {
    setEnabled(Object.fromEntries(stacks.map((s) => [s.key, s.key === key])));
  }

  function showAll() {
    setEnabled(Object.fromEntries(stacks.map((s) => [s.key, true])));
  }

  const allOn = stacks.every((s) => enabled[s.key] !== false);
  const hoverTotal = hover ? totals[hover.index] || 0 : 0;

  useLayoutEffect(() => {
    if (!hover || !tipRef.current) return;
    const rect = tipRef.current.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setTipSize((prev) =>
        prev.w === rect.width && prev.h === rect.height
          ? prev
          : { w: rect.width, h: rect.height }
      );
    }
  }, [hover, hoverTotal, visible.length]);

  const tipPos = hover
    ? placeBesideCursor({
        mouseX: hover.mouseX,
        mouseY: hover.mouseY,
        tipW: tipSize.w,
        tipH: tipSize.h,
        boxW: chartRef.current?.clientWidth || 640,
        boxH: chartRef.current?.clientHeight || height,
      })
    : null;

  return (
    <div ref={chartRef} className="relative w-full">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full cursor-crosshair"
        role="img"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const i = indexFromClientX(e.clientX);
          const box = chartRef.current?.getBoundingClientRect();
          if (!box) return;
          setHover({
            index: i,
            x: xAt(i),
            mouseX: e.clientX - box.left,
            mouseY: e.clientY - box.top,
          });
        }}
      >
        {yTicks.map((t) => (
          <g key={t.y}>
            <line
              x1={padL}
              x2={width - padR}
              y1={t.y}
              y2={t.y}
              stroke="var(--panel-border)"
              strokeDasharray="4 4"
            />
            <text
              x={padL - 8}
              y={t.y + 3}
              textAnchor="end"
              fill="var(--panel-text-muted)"
              fontSize="9"
            >
              {t.label}
            </text>
          </g>
        ))}

        <defs>
          {areas.map((area) => (
            <linearGradient
              key={`grad-${area.key}`}
              id={`stack-${area.key}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={area.color} stopOpacity="0.55" />
              <stop offset="70%" stopColor={area.color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={area.color} stopOpacity="0.04" />
            </linearGradient>
          ))}
        </defs>

        {areas.map((area) => (
          <path
            key={area.key}
            d={area.d}
            fill={`url(#stack-${area.key})`}
            stroke={area.color}
            strokeOpacity={0.55}
            strokeWidth={1.25}
          />
        ))}

        {hover ? (
          <>
            <line
              x1={hover.x}
              x2={hover.x}
              y1={padT}
              y2={padT + innerH}
              stroke="#E4E4E7"
              strokeWidth={1}
            />
            {visible.map((s, sIdx) => {
              const y = yAt(tops[sIdx][hover.index] || 0);
              return (
                <g key={`dot-${s.key}`}>
                  <circle cx={hover.x} cy={y} r={8} fill="#E4E4E7" />
                  <circle cx={hover.x} cy={y} r={4.5} fill="#E8C56A" />
                </g>
              );
            })}
          </>
        ) : null}

        {xLabels.map((l) => (
          <text
            key={`${l.x}-${l.label}`}
            x={l.x}
            y={height - 8}
            textAnchor="middle"
            fill="var(--panel-text-muted)"
            fontSize="9"
          >
            {l.label}
          </text>
        ))}
      </svg>

      {hover && tipPos ? (
        <div
          ref={tipRef}
          className="pointer-events-none absolute z-10 min-w-[180px] max-w-[240px] rounded-xl border border-[var(--panel-border)] bg-[var(--panel-card)] px-3 py-2.5 shadow-[var(--panel-menu-shadow)]"
          style={{
            left: tipPos.left,
            top: tipPos.top,
          }}
        >
          <p className="text-[11px] text-[var(--panel-text-muted)]">
            {points[hover.index]?.label}
          </p>
          <p className="mt-1 text-[13px] tabular-nums text-[var(--panel-text)]">
            <span className="text-[var(--panel-text-muted)]">Total </span>
            <span className="font-kraftig">{valueFormatter(hoverTotal)}</span>
          </p>
          <ul className="mt-2 space-y-1.5 border-t border-[var(--panel-border)] pt-2">
            {[...visible].reverse().map((s) => {
              const v = s.values[hover.index] || 0;
              const share = hoverTotal > 0 ? (v / hoverTotal) * 100 : 0;
              return (
                <li
                  key={s.key}
                  className="flex items-center justify-between gap-3 text-[12px]"
                >
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ background: s.color }}
                    />
                    <span className="truncate text-[var(--panel-text)]">
                      {s.label}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums text-[var(--panel-text)]">
                    <span className="font-kraftig">{valueFormatter(v)}</span>
                    <span className="ml-1.5 text-[11px] text-[var(--panel-text-muted)]">
                      {share.toFixed(0)}%
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1.5">
        {stacks.map((s) => {
          const on = enabled[s.key] !== false;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => toggleSeries(s.key)}
              onDoubleClick={(e) => {
                e.preventDefault();
                soloSeries(s.key);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[12px] transition-opacity",
                on
                  ? "text-[var(--panel-text)]"
                  : "text-[var(--panel-text-muted)] opacity-40"
              )}
            >
              <span
                className="h-2.5 w-2.5 rounded-[3px]"
                style={{
                  background: on
                    ? `linear-gradient(180deg, ${s.color} 0%, ${s.color}55 100%)`
                    : "var(--panel-elevated)",
                }}
              />
              {s.label}
            </button>
          );
        })}
        {!allOn ? (
          <button
            type="button"
            onClick={showAll}
            className="ml-1 text-[12px] text-[var(--panel-text-muted)] hover:text-[var(--panel-text)]"
          >
            Show all
          </button>
        ) : null}
      </div>
    </div>
  );
}

function polar(cx: number, cy: number, r: number, angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  start: number,
  end: number
) {
  const large = end - start > 180 ? 1 : 0;
  const o0 = polar(cx, cy, rOuter, start);
  const o1 = polar(cx, cy, rOuter, end);
  const i0 = polar(cx, cy, rInner, end);
  const i1 = polar(cx, cy, rInner, start);
  return [
    `M ${o0.x} ${o0.y}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${o1.x} ${o1.y}`,
    `L ${i0.x} ${i0.y}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${i1.x} ${i1.y}`,
    "Z",
  ].join(" ");
}

/** Round mix chart from stack totals. */
export function DonutChart({
  stacks,
  valueFormatter = formatDefault,
  height = 240,
}: {
  stacks: StackSeries[];
  valueFormatter?: (n: number) => string;
  height?: number;
}) {
  const [hoverKey, setHoverKey] = useState<string | null>(null);

  const slices = useMemo(() => {
    const rows = stacks
      .map((s) => ({
        key: s.key,
        label: s.label,
        color: s.color,
        value: s.values.reduce((a, b) => a + (b || 0), 0),
      }))
      .filter((s) => s.value > 0);
    const total = rows.reduce((a, s) => a + s.value, 0) || 1;
    let angle = 0;
    return rows.map((s) => {
      const share = s.value / total;
      const sweep = Math.max(share * 360, 0.01);
      const start = angle;
      const end = angle + sweep;
      angle = end;
      return { ...s, share, start, end, total };
    });
  }, [stacks]);

  const total = slices[0]?.total ?? 0;
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 88;
  const rInner = 54;
  const hovered = slices.find((s) => s.key === hoverKey) ?? null;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-center sm:gap-8">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="h-auto w-full max-w-[220px]"
        style={{ height }}
        role="img"
      >
        {slices.map((s) => (
          <path
            key={s.key}
            d={arcPath(cx, cy, rOuter, rInner, s.start, s.end)}
            fill={s.color}
            opacity={hoverKey && hoverKey !== s.key ? 0.35 : 0.9}
            className="cursor-pointer transition-opacity"
            onMouseEnter={() => setHoverKey(s.key)}
            onMouseLeave={() => setHoverKey(null)}
          />
        ))}
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          fill="var(--panel-text-muted)"
          fontSize="11"
        >
          {hovered ? hovered.label : "Total"}
        </text>
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          fill="var(--panel-text)"
          fontSize="15"
          fontWeight="600"
        >
          {valueFormatter(hovered ? hovered.value : total)}
        </text>
      </svg>

      <ul className="flex w-full max-w-[240px] flex-col gap-2">
        {slices.map((s) => (
          <li key={s.key}>
            <button
              type="button"
              className={cn(
                "inline-flex w-full items-center justify-between gap-3 rounded-full px-2.5 py-1.5 text-[12px] transition-colors",
                hoverKey === s.key
                  ? "bg-[var(--panel-elevated)]"
                  : "hover:bg-[var(--panel-elevated)]"
              )}
              onMouseEnter={() => setHoverKey(s.key)}
              onMouseLeave={() => setHoverKey(null)}
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: s.color }}
                />
                <span className="truncate text-[var(--panel-text)]">{s.label}</span>
              </span>
              <span className="shrink-0 tabular-nums text-[var(--panel-text-muted)]">
                {(s.share * 100).toFixed(0)}%
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RetentionHeatmap({
  cohorts,
  labels,
}: {
  cohorts: { cohort: string; size: number; rates: number[] }[];
  labels: string[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-separate border-spacing-1 text-left text-[12px]">
        <thead>
          <tr>
            <th className="pb-2 font-normal text-[var(--panel-text-muted)]">Cohort</th>
            <th className="pb-2 font-normal text-[var(--panel-text-muted)]">Size</th>
            {labels.map((l) => (
              <th key={l} className="pb-2 text-center font-normal text-[var(--panel-text-muted)]">
                {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cohorts.map((row) => (
            <tr key={row.cohort}>
              <td className="py-0.5 font-kraftig text-[13px]">{row.cohort}</td>
              <td className="py-0.5 text-[var(--panel-text-muted)]">{row.size}</td>
              {row.rates.map((rate, i) => (
                <td key={`${row.cohort}-${i}`} className="p-0.5">
                  <div
                    className={cn(
                      "flex h-9 items-center justify-center rounded-md tabular-nums",
                      rate > 0.55 ? "text-white" : "text-[var(--panel-text)]"
                    )}
                    style={{
                      background: `rgba(34, 197, 94, ${0.12 + rate * 0.88})`,
                    }}
                  >
                    {Math.round(rate * 100)}%
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
