"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

/** Soft blur + slight vertical morph; width tracks the current word. */
export function RollingWord({
  words,
  intervalMs = 2800,
  className,
}: {
  words: readonly string[];
  intervalMs?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState<number | "auto">("auto");
  const measureRef = useRef<HTMLSpanElement>(null);
  const word = words[index] ?? "";

  useEffect(() => {
    if (words.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % words.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, words.length]);

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    setWidth(Math.ceil(el.getBoundingClientRect().width));
  }, [word, className]);

  return (
    <motion.span
      className="hero-rolling-word relative inline-flex items-baseline overflow-hidden align-baseline"
      aria-live="polite"
      aria-atomic="true"
      initial={false}
      animate={{ width }}
      transition={{
        width: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
      }}
      style={{
        verticalAlign: "baseline",
        position: "relative",
        top: 3,
        paddingBottom: 3,
      }}
    >
      <span
        ref={measureRef}
        className={cn(
          "invisible absolute left-0 top-0 whitespace-nowrap",
          className
        )}
        aria-hidden
      >
        {word}
      </span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={word}
          className={cn(
            "inline-block whitespace-nowrap will-change-[filter,opacity,transform]",
            className
          )}
          initial={{ opacity: 0, filter: "blur(10px)", y: 4 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          exit={{
            opacity: 0,
            filter: "blur(10px)",
            y: -4,
            position: "absolute",
          }}
          transition={{
            duration: 0.45,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
