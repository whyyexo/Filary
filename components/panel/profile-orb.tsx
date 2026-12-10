"use client";

import { useId } from "react";

const COLORS = [
  "#E8C56A",
  "#F2896B",
  "#3D3A8C",
  "#1C8A5C",
  "#7EB6FF",
  "#C1443A",
  "#F5A3C7",
  "#6E8BFF",
  "#F0D090",
];

function hashSeed(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let s = seed || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Stable orb portrait. The same profile always gets the same colors. */
export function ProfileOrb({
  seed,
  className,
}: {
  seed: string;
  className?: string;
}) {
  const rawId = useId().replace(/:/g, "");
  const noiseSeed = hashSeed(seed || "filary") % 1000;
  const rand = mulberry32(noiseSeed || 1);
  const palette = [...COLORS];
  for (let i = palette.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const swap = palette[i]!;
    palette[i] = palette[j]!;
    palette[j] = swap;
  }

  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      aria-hidden
      focusable="false"
    >
      <defs>
        <clipPath id={`${rawId}-clip`}>
          <circle cx="40" cy="40" r="40" />
        </clipPath>
        <filter id={`${rawId}-mix`} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.04"
            numOctaves="2"
            seed={noiseSeed}
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="32"
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
      <g clipPath={`url(#${rawId}-clip)`}>
        <g filter={`url(#${rawId}-mix)`}>
          <rect x="-10" y="-10" width="100" height="100" fill={palette[0]} />
          <rect x="-8" y="-8" width="52" height="52" fill={palette[1]} />
          <rect x="36" y="-8" width="52" height="52" fill={palette[2]} />
          <rect x="-8" y="36" width="52" height="52" fill={palette[3]} />
          <rect x="36" y="36" width="52" height="52" fill={palette[4]} />
          <circle cx="40" cy="40" r="18" fill={palette[5]} />
        </g>
      </g>
    </svg>
  );
}
