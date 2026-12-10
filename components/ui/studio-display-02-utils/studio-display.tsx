import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type StudioDisplaySize = "sm" | "md" | "lg" | "xl";
export type StudioDisplayColor = "light" | "dark";

type StudioDisplayProps = {
  children: ReactNode;
  className?: string;
  size?: StudioDisplaySize;
  color?: StudioDisplayColor;
};

const FRAMES: Record<StudioDisplayColor, string> = {
  dark: "/landing/studio-display/dark.png",
  light: "/landing/studio-display/light.png",
};

/** Frame is 5400×4160. The glass starts at (140, 140) and is 5120×2880. */
const SCREEN = {
  left: "2.5926%",
  right: "2.5926%",
  top: "3.3654%",
  bottom: "27.4038%",
} as const;

const sizeClasses: Record<StudioDisplaySize, string> = {
  sm: "max-w-[20.77rem]",
  md: "max-w-[31.15rem]",
  lg: "max-w-[41.54rem]",
  xl: "max-w-[62.31rem]",
};

export function StudioDisplay({
  children,
  className,
  size = "md",
  color = "light",
}: StudioDisplayProps) {
  return (
    <div
      className={cn(
        "relative aspect-[5400/4160] w-full",
        sizeClasses[size],
        className,
      )}
    >
      {/* Native img keeps the PNG alpha. next/image fills the glass with white. */}
      <img
        src={FRAMES[color]}
        alt=""
        className="pointer-events-none absolute inset-0 z-10 h-full w-full select-none object-contain"
      />
      <div
        className="absolute z-0 overflow-hidden rounded-[10px] bg-[#F4F4F2]"
        style={SCREEN}
      >
        <div className="relative h-full w-full">{children}</div>
      </div>
    </div>
  );
}
