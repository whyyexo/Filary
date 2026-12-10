"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;
const DURATION = 2;

export type GlowHorizonVariant = "top" | "bottom" | "left" | "right";

const VARIANTS: Record<
  GlowHorizonVariant,
  {
    axis: "x" | "y";
    scaleAxis: "scaleX" | "scaleY";
    enterPct: string;
    restPct: string;
  }
> = {
  top: { axis: "y", scaleAxis: "scaleY", enterPct: "-100%", restPct: "-50%" },
  bottom: { axis: "y", scaleAxis: "scaleY", enterPct: "100%", restPct: "50%" },
  left: { axis: "x", scaleAxis: "scaleX", enterPct: "100%", restPct: "50%" },
  right: { axis: "x", scaleAxis: "scaleX", enterPct: "-100%", restPct: "50%" },
};

export interface GlowHorizonProps {
  className?: string;
  variant?: GlowHorizonVariant;
}

export default function GlowHorizonFM({
  className,
  variant = "top",
}: GlowHorizonProps) {
  const { axis, scaleAxis, enterPct, restPct } = VARIANTS[variant];
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setPlay(true));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <motion.div
      className={"absolute h-full w-full " + (className ?? "")}
      style={{ isolation: "isolate" }}
      initial={false}
      animate={
        play
          ? { [axis]: restPct, [scaleAxis]: 1, opacity: 1 }
          : { [axis]: enterPct, [scaleAxis]: 1.5, opacity: 0 }
      }
      transition={{ duration: DURATION, ease: EASE }}
    >
      <div
        className="absolute inset-0"
        style={{ isolation: "isolate", transform: "translateZ(0)" }}
      >
        <Arc
          variant={variant}
          color="#FFFFFF"
          size="132%"
          boxShadow="0px -4px 23px 0px #ffffffb5"
          delay={1.2}
        />
        <Arc
          variant={variant}
          color="#F0D090"
          size="120%"
          initialOffset="10%"
          blur={31}
          delay={0.6}
        />
        <Arc
          variant={variant}
          color="#E8C56A"
          size="124%"
          initialOffset="10%"
          blur={21}
          delay={0}
        />
        <Arc
          variant={variant}
          color="#000"
          size="120%"
          initialOffset="10%"
          blur={51}
          delay={0}
        />
      </div>
    </motion.div>
  );
}

function Arc({
  variant,
  color,
  size,
  initialOffset,
  blur,
  boxShadow,
  delay,
}: {
  variant: GlowHorizonVariant;
  color: string;
  size: string;
  initialOffset?: string;
  blur?: number;
  boxShadow?: string;
  delay: number;
}) {
  const scale = parseFloat(size) / 100;
  const { axis, enterPct } = VARIANTS[variant];
  const sign = enterPct.startsWith("-") ? -1 : 1;
  const startPct = initialOffset
    ? `${sign * Math.abs(parseFloat(initialOffset) - 50)}%`
    : undefined;

  return (
    <motion.div
      aria-hidden
      className="absolute inset-0"
      style={{ scale }}
      initial={startPct ? { [axis]: startPct } : false}
      animate={startPct ? { [axis]: 0 } : undefined}
      transition={{ duration: DURATION, ease: EASE, delay }}
    >
      {/* Blur stays on a static layer. Animating filter + transform together
          draws the GPU plus/cross during the 2s intro. */}
      <div
        className="absolute inset-0 rounded-[100%]"
        style={{
          background: color,
          transform: "translateZ(0)",
          ...(blur !== undefined && { filter: `blur(${blur}px)` }),
          ...(boxShadow && { boxShadow }),
        }}
      />
    </motion.div>
  );
}
