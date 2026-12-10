"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

import { PressDepth } from "@/components/ui/press-depth";

type Variant = "primary" | "secondary";

export function KivoButton({
  variant = "primary",
  compact,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <PressDepth tone={variant} compact={compact} className={className} {...rest}>
      {children}
    </PressDepth>
  );
}
