import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type KivoPillButtonProps = {
  href: string;
  label: string;
  variant?: "primary" | "secondary";
  /** Boutons sur fond sombre (hero) — tokens dark mode de l'app */
  onDark?: boolean;
  icon?: ReactNode;
  compact?: boolean;
  className?: string;
};

export function KivoPillButton({
  href,
  label,
  variant = "secondary",
  onDark = false,
  icon,
  compact = false,
  className,
}: KivoPillButtonProps) {
  const isPrimary = variant === "primary";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full font-kraftig text-sm tracking-[-0.1px] transition-opacity hover:opacity-[0.82] active:opacity-[0.82]",
        compact ? "h-9 px-3" : "h-11 px-4",
        onDark
          ? isPrimary
            ? "bg-[#0A0A0A] text-white ring-1 ring-white/20"
            : "bg-[#F4F4F4] text-[#0A0A0A]"
          : isPrimary
            ? "bg-kivo-button-primary text-kivo-button-primary-text"
            : "bg-kivo-button-secondary text-kivo-text",
        className
      )}
    >
      {label}
      {icon}
    </Link>
  );
}
