"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

const FACE_CSS = `
.press-face-primary{border:none;background:#000;color:#fff;border-radius:9999px;transition:background-color 120ms ease}
.press-face-primary:hover{background:#1a1a1a}
.press-face-secondary{border:none;background:#f2f2f2;color:#000;border-radius:9999px;transition:background-color 120ms ease}
.press-face-secondary:hover{background:#e8e8e8}
.press-face-action{border:none;background:#007aff;color:#fff;border-radius:9999px;transition:background-color 120ms ease}
.press-face-action:hover{background:#0062cc}
.press-face-marked{border:1px solid var(--panel-border, #e5e5e5) !important}
.press-face-block{background:#fff !important;min-height:128px;border-radius:14px !important}
html[data-panel-theme="dark"] .press-face-primary,.marketing-dark .press-face-primary{background:#fff;color:#0a0a0a}
html[data-panel-theme="dark"] .press-face-primary:hover,.marketing-dark .press-face-primary:hover{background:#f2f2f2}
html[data-panel-theme="dark"] .press-face-secondary,.marketing-dark .press-face-secondary{
  border:none;background:rgba(255,255,255,.1);color:#fff
}
html[data-panel-theme="dark"] .press-face-secondary:hover,.marketing-dark .press-face-secondary:hover{
  background:rgba(255,255,255,.16)
}
`;

export type PressDepthProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  children: ReactNode;
  /** Kept for API compat — unused (flat buttons). */
  depth?: number;
  tone?: "primary" | "secondary" | "action";
  compact?: boolean;
  block?: boolean;
  marked?: boolean;
};

/** Flat Filary control: pill radius, no lip / press / hover motion. */
export function PressDepth({
  children,
  disabled = false,
  type = "button",
  onClick,
  className = "",
  tone = "primary",
  compact = false,
  block = false,
  marked = false,
  depth: _depth,
  ...rest
}: PressDepthProps) {
  return (
    <>
      <style>{FACE_CSS}</style>
      <button
        {...rest}
        type={type}
        disabled={disabled}
        onClick={onClick}
        style={{
          borderRadius: block ? 14 : 9999,
          touchAction: "manipulation",
          WebkitTapHighlightColor: "transparent",
        }}
        className={cn(
          "relative inline-flex select-none items-center justify-center align-middle outline-none disabled:opacity-50",
          "focus-visible:ring-2 focus-visible:ring-[#007AFF]",
          block
            ? "press-face-block h-auto w-full flex-col px-2 py-3 text-[12px] font-kraftig"
            : compact
              ? "h-8 px-3 text-[12px] font-kraftig"
              : "h-9 px-4 text-[14px] font-kraftig",
          !block && "w-full",
          tone === "primary"
            ? "press-face-primary"
            : tone === "action"
              ? "press-face-action"
              : "press-face-secondary",
          marked && "press-face-marked",
          className,
        )}
      >
        {children}
      </button>
    </>
  );
}

export default PressDepth;

/** @deprecated Press interaction removed — kept so older imports compile. */
export function usePressDepth() {
  return {
    pressed: false,
    origin: null,
    ref: () => {},
    bind: {
      onPointerDown: () => {},
      onKeyDown: () => {},
      onKeyUp: () => {},
      onBlur: () => {},
    },
  };
}
