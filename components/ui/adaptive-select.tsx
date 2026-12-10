"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { IconlyArrowDown } from "@/components/icons/iconly-arrows";
import { cn } from "@/lib/utils";

export type AdaptiveOption<T extends string> = {
  id: T;
  label: string;
};

const HIGHLIGHT_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 34,
};

function useIsIosDevice() {
  const [isIos, setIsIos] = useState(false);
  useEffect(() => {
    const ua = navigator.userAgent || "";
    // Real iPhone/iPad only — do NOT treat MacBook trackpads as iOS
    // (MacIntel + maxTouchPoints>1 false-positives and remounts the select).
    const ios = /iPad|iPhone|iPod/.test(ua);
    setIsIos(ios);
  }, []);
  return isIos;
}

/** Aligné sur panelInputClass : h-10, #F7F7F5, focus Apple. */
const PAPER_SELECT_CSS = `
.paper-trigger{background:#F7F7F5;color:#141414;border:1px solid #E8E8E6;transition:border-color .15s ease,background .15s ease}
.paper-trigger:hover{background:#F2F2F0}
.paper-trigger:focus,.paper-trigger:focus-visible{border-color:#007AFF;outline:2px solid #007AFF;outline-offset:0}
.paper-trigger[data-empty="true"]{color:#8A857C}
.paper-menu{background:#fff;border:1px solid #E8E8E6;box-shadow:0 18px 50px rgba(20,20,20,.08);border-radius:12px}
.paper-menu [role="option"]:hover{background:#F7F7F5}
`;

export function AdaptiveSelect<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
  className,
  size = "md",
  variant = "panel",
  placeholder,
}: {
  id?: string;
  label?: string;
  value: T | "";
  options: readonly AdaptiveOption<T>[] | AdaptiveOption<T>[];
  onChange: (value: T) => void;
  className?: string;
  size?: "sm" | "md";
  variant?: "panel" | "landing" | "onboarding" | "paper";
  placeholder?: string;
}) {
  const isIos = useIsIosDevice();
  const selected = options.find((o) => o.id === value)?.label ?? "";
  const display = selected || placeholder || "";
  const landing = variant === "landing";
  const paper = variant === "paper";
  const onboarding = variant === "onboarding";

  return (
    <div
      className={cn(
        "flex flex-col",
        onboarding ? "w-full gap-1.5" : "gap-1",
        (landing || paper) && "w-full",
        className
      )}
    >
      {paper ? <style>{PAPER_SELECT_CSS}</style> : null}
      {label ? (
        <span
          className={cn(
            landing
              ? "text-[12px] font-medium leading-none text-white/70"
              : paper
                ? "text-[12px] font-medium leading-none text-[#6f6c66]"
              : onboarding
                ? "text-[12px] text-[#737373]"
                : "text-[11px] text-[var(--panel-text-muted)]"
          )}
        >
          {label}
        </span>
      ) : null}
      {isIos && !onboarding ? (
        <span className={cn("relative inline-flex", (landing || paper) && "w-full")}>
          <select
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value as T)}
            className={cn(
              "appearance-none outline-none",
              landing
                ? "h-10 w-full rounded-[12px] border border-white/15 bg-white/10 py-1.5 pr-10 pl-3 text-[14px] text-white focus-visible:border-[#0A84FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0A84FF] focus-visible:outline-offset-0"
                : paper
                  ? "h-10 w-full rounded-[12px] border border-[#E8E8E6] bg-[#F7F7F5] py-1.5 pr-10 pl-3 text-[14px] text-[#141414] focus-visible:border-[#007AFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#007AFF] focus-visible:outline-offset-0"
                : "rounded-[12px] border border-[var(--panel-border)] bg-[var(--panel-card)] text-[var(--panel-text)] focus-visible:border-[var(--panel-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--panel-accent)] focus-visible:outline-offset-0",
              !landing &&
                !paper &&
                (size === "sm"
                  ? "h-8 py-1 pr-8 pl-2.5 text-[12px]"
                  : "h-10 py-1.5 pr-9 pl-3 text-[14px]"),
              landing && !selected && "text-white/30",
              paper && !selected && "text-[#8A857C]"
            )}
            style={landing ? { colorScheme: "dark" } : paper ? { colorScheme: "light" } : undefined}
          >
            {placeholder ? <option value="">{placeholder}</option> : null}
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
          <IconlyArrowDown
            size={landing || paper || size !== "sm" ? 16 : 14}
            color="currentColor"
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-y-1/2",
              landing
                ? "right-3.5 text-white/40"
                : paper
                  ? "right-3.5 text-[#8A857C]"
                : "text-[var(--panel-text-muted)]",
              !landing && (size === "sm" ? "right-2" : "right-2.5")
            )}
          />
        </span>
      ) : (
        <CustomMenuSelect
          id={id}
          value={value}
          selectedLabel={display}
          placeholder={!selected}
          options={options}
          onChange={onChange}
          size={size}
          variant={variant}
        />
      )}
    </div>
  );
}

function CustomMenuSelect<T extends string>({
  id,
  value,
  selectedLabel,
  placeholder,
  options,
  onChange,
  size,
  variant,
}: {
  id?: string;
  value: T | "";
  selectedLabel: string;
  placeholder: boolean;
  options: readonly AdaptiveOption<T>[] | AdaptiveOption<T>[];
  onChange: (value: T) => void;
  size: "sm" | "md";
  variant: "panel" | "landing" | "onboarding" | "paper";
}) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({
    top: 0,
    bottom: 0,
    left: 0,
    width: 180,
    maxHeight: 320,
    upward: false,
  });
  const menuRef = useRef<HTMLDivElement>(null);
  const layoutId = useId();

  useEffect(() => {
    let alive = true;
    // Defer so we never setState while the fiber is still mounting.
    const id = window.requestAnimationFrame(() => {
      if (alive) setMounted(true);
    });
    return () => {
      alive = false;
      window.cancelAnimationFrame(id);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setOpen(false);
    };
    const onScroll = (event: Event) => {
      const target = event.target;
      if (target instanceof Node && menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open]);

  function openMenu() {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = Math.max(rect.width, 168);
    let left = rect.left;
    if (left + width > window.innerWidth - 12) {
      left = window.innerWidth - width - 12;
    }
    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const upward = spaceBelow < 220 && spaceAbove > spaceBelow;
    setPos({
      top: rect.bottom + 6,
      bottom: window.innerHeight - rect.top + 6,
      left: Math.max(12, left),
      width,
      maxHeight: Math.max(160, upward ? spaceAbove : spaceBelow),
      upward,
    });
    setHover(value);
    setOpen(true);
  }

  const menu: ReactNode =
    mounted &&
    createPortal(
      <AnimatePresence>
        {open ? (
          <>
            <motion.button
              key="backdrop"
              type="button"
              aria-label="Close menu"
              className="fixed inset-0 z-[200] cursor-default bg-transparent"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              key="menu"
              ref={menuRef}
              role="listbox"
              initial={{ opacity: 0, scale: 0.92, y: pos.upward ? 8 : -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: pos.upward ? 6 : -6 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className={cn(
                "fixed z-[210] overflow-y-auto rounded-2xl p-1.5",
                variant === "landing"
                  ? "border border-white/10 bg-[#141416] shadow-[0_18px_50px_rgba(0,0,0,0.5)]"
                  : variant === "paper"
                    ? "paper-menu overflow-hidden rounded-[12px] p-1"
                    : variant === "onboarding"
                      ? "bg-white shadow-[0_12px_40px_rgba(0,0,0,0.1)] ring-1 ring-black/[0.06]"
                  : "panel-pop border border-[var(--panel-border)] shadow-[var(--panel-menu-shadow)]"
              )}
              style={{
                top: pos.upward ? undefined : pos.top,
                bottom: pos.upward ? pos.bottom : undefined,
                left: pos.left,
                width: pos.width,
                maxHeight: pos.maxHeight,
              }}
              onMouseLeave={() => setHover(value)}
            >
              {options.map((o) => {
                const active = hover === o.id || (!hover && value === o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    role="option"
                    aria-selected={value === o.id}
                    onMouseEnter={() => setHover(o.id)}
                    onClick={() => {
                      onChange(o.id);
                      setOpen(false);
                    }}
                    className="relative flex w-full items-center rounded-xl px-3 py-2.5 text-left text-[13px]"
                  >
                    {active && variant !== "paper" ? (
                      <motion.span
                        // Onboarding selects remount across steps — shared layout
                        // updates can fire before the next trigger mounts.
                        layoutId={variant === "onboarding" ? undefined : layoutId}
                        className={cn(
                          "absolute inset-0 z-0 rounded-xl",
                          variant === "landing"
                            ? "bg-white/10"
                            : variant === "onboarding"
                              ? "bg-[#F4F4F4]"
                              : "panel-pop-on"
                        )}
                        transition={HIGHLIGHT_SPRING}
                      />
                    ) : null}
                    <span
                      className={cn(
                        "relative z-10",
                        variant === "landing"
                          ? value === o.id
                            ? "font-kraftig text-white"
                            : "text-white/80"
                          : variant === "paper"
                            ? value === o.id
                              ? "font-kraftig text-[#141414]"
                              : "text-[#3F3F46]"
                            : variant === "onboarding"
                              ? value === o.id
                                ? "font-kraftig text-[#0A0A0A]"
                                : "text-[#0A0A0A]"
                          : value === o.id
                            ? "font-kraftig text-[var(--panel-text)]"
                            : "text-[var(--panel-text)]"
                      )}
                    >
                      {o.label}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>,
      document.body
    );

  return (
    <>
      <button
        id={id}
        ref={triggerRef}
        type="button"
        data-empty={placeholder ? "true" : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={cn(
          "inline-flex items-center justify-between gap-2 text-left transition-colors",
          variant === "landing"
            ? "h-10 w-full rounded-[12px] border border-white/15 bg-white/10 px-3 text-[14px] text-white outline-none hover:bg-white/[0.14] focus-visible:border-[#0A84FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0A84FF] focus-visible:outline-offset-0"
            : variant === "paper"
              ? "paper-trigger h-10 w-full rounded-[12px] px-3 text-[14px] outline-none"
            : variant === "onboarding"
              ? "h-11 w-full rounded-full border-0 bg-[#F4F4F4] px-4 text-[14px] text-[#0A0A0A] outline-none"
              : "rounded-[12px] border border-[var(--panel-border)] bg-[var(--panel-card)] text-[var(--panel-text)] outline-none hover:bg-[var(--panel-elevated)] focus-visible:border-[var(--panel-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--panel-accent)] focus-visible:outline-offset-0",
          variant !== "landing" &&
            variant !== "onboarding" &&
            variant !== "paper" &&
            (size === "sm"
              ? "h-8 min-w-[120px] px-2.5 text-[12px]"
              : "h-10 min-w-[140px] px-3 text-[14px]"),
          (variant === "landing" && placeholder && "text-white/30") ||
            (variant === "paper" && placeholder && "text-[#8A857C]")
        )}
        style={
          variant === "onboarding" && placeholder
            ? { color: "rgba(10,10,10,0.38)" }
            : undefined
        }
      >
        <span className="truncate">{selectedLabel}</span>
        <IconlyArrowDown
          size={14}
          color="currentColor"
          className={cn(
            "shrink-0",
            variant === "landing"
              ? "text-white/40"
              : variant === "paper"
                ? "text-[#8A857C]"
                : variant === "onboarding"
                ? "text-[#0A0A0A]/40"
                : "text-[var(--panel-text-muted)]"
          )}
        />
      </button>
      {menu}
    </>
  );
}
