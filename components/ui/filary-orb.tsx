"use client";

import {
  createAvatar,
  type AvatarController,
} from "@bible-strong/avatar-react";
import "@bible-strong/avatar-react/styles.css";
import { useEffect, useRef, useState } from "react";

import avatarJson from "@/components/ui/filary-orb.avatar.json";
import { cn } from "@/lib/utils";

/** All moods shipped in the Filary avatar pack (+ aliases). */
export type FilaryOrbMood =
  | "idle"
  | "listening"
  | "thinking"
  | "searching"
  | "working"
  | "excited"
  | "bored"
  | "suspicious"
  | "angry"
  | "drowsy"
  | "happy"
  | "curious"
  | "confused"
  | "surprised"
  | "proud"
  | "shy"
  | "sad"
  | "laughing"
  | "scared"
  | "playful"
  | "celebrate"
  | "sleeping"
  | "waking"
  /** Aliases used by the panel */
  | "rest"
  | "attentive";

export type FilaryOrbTone = "brand" | "white";

type StockAnim = {
  playbackMode: "once" | "loop" | "pingPong";
  steps: Array<{
    expression: string;
    holdMs: number;
    transitionMs: number;
    transition: "smooth" | "cut";
  }>;
  blink: {
    enabled: boolean;
    initialDelayMs: number;
    minIntervalMs: number;
    maxIntervalMs: number;
    durationMs: number;
  };
  metadata?: Record<string, unknown>;
};

const STOCK_KEYS = [
  "sleeping",
  "waking",
  "idle",
  "listening",
  "thinking",
  "searching",
  "working",
  "excited",
  "bored",
  "suspicious",
  "angry",
  "drowsy",
  "happy",
  "curious",
  "confused",
  "surprised",
  "proud",
  "shy",
  "sad",
  "laughing",
  "scared",
  "playful",
  "celebrate",
] as const;

type StockKey = (typeof STOCK_KEYS)[number];

/** Soft ambient pool for the rail icon — short variety, never the same twice in a row. */
const ICON_POOL: StockKey[] = [
  "idle",
  "curious",
  "playful",
  "shy",
  "surprised",
  "happy",
  "thinking",
  "bored",
  "listening",
  "waking",
  "proud",
];

/** Follow-up pools per mood — lean on the full pack. */
const FOLLOWUPS: Record<string, StockKey[]> = {
  idle: ["idle", "curious", "bored", "shy", "playful", "thinking"],
  listening: ["listening", "curious", "thinking", "surprised", "idle"],
  thinking: ["thinking", "confused", "curious", "searching", "suspicious"],
  searching: ["searching", "curious", "confused", "thinking", "surprised"],
  working: ["working", "thinking", "proud", "idle", "searching"],
  excited: ["excited", "happy", "celebrate", "laughing", "playful"],
  bored: ["bored", "drowsy", "idle", "shy", "sad"],
  suspicious: ["suspicious", "confused", "thinking", "angry", "scared"],
  angry: ["angry", "suspicious", "proud", "thinking"],
  drowsy: ["drowsy", "sleeping", "bored", "waking", "idle"],
  happy: ["happy", "laughing", "playful", "celebrate", "excited", "proud"],
  curious: ["curious", "surprised", "searching", "playful", "confused"],
  confused: ["confused", "thinking", "curious", "surprised", "suspicious"],
  surprised: ["surprised", "curious", "scared", "excited", "laughing"],
  proud: ["proud", "happy", "celebrate", "working", "idle"],
  shy: ["shy", "idle", "curious", "happy", "playful"],
  sad: ["sad", "shy", "drowsy", "bored", "idle"],
  laughing: ["laughing", "happy", "playful", "celebrate", "excited"],
  scared: ["scared", "surprised", "suspicious", "confused", "idle"],
  playful: ["playful", "laughing", "curious", "happy", "celebrate"],
  celebrate: ["celebrate", "excited", "happy", "laughing", "proud"],
  sleeping: ["sleeping", "drowsy"],
  waking: ["waking", "idle", "curious", "happy"],
  rest: ["idle", "curious", "shy", "bored", "playful"],
  attentive: ["listening", "curious", "thinking", "surprised"],
};

const MOOD_TO_ANIM: Record<FilaryOrbMood, StockKey> = {
  idle: "idle",
  listening: "listening",
  thinking: "thinking",
  searching: "searching",
  working: "working",
  excited: "excited",
  bored: "bored",
  suspicious: "suspicious",
  angry: "angry",
  drowsy: "drowsy",
  happy: "happy",
  curious: "curious",
  confused: "confused",
  surprised: "surprised",
  proud: "proud",
  shy: "shy",
  sad: "sad",
  laughing: "laughing",
  scared: "scared",
  playful: "playful",
  celebrate: "celebrate",
  sleeping: "sleeping",
  waking: "waking",
  rest: "idle",
  attentive: "listening",
};

type AvatarJson = typeof avatarJson;

function asOnce(anim: StockAnim): StockAnim {
  return {
    ...anim,
    playbackMode: "once",
    // Slightly snappier holds so one-shots feel alive, not stuck looping.
    steps: anim.steps.map((s) => ({
      ...s,
      holdMs: Math.min(s.holdMs, Math.round(s.holdMs * 0.72)),
    })),
  };
}

function buildDefinition(tone: FilaryOrbTone): AvatarJson {
  // avatar-core validates colors with ^#[0-9a-f]{6}$ (lowercase only)
  const colors =
    tone === "white"
      ? { body: "#ffffff", eyes: "#141414" }
      : { body: "#000000", eyes: "#ffffff" };

  const stock = avatarJson.animations as Record<string, StockAnim>;
  const onceAnims: Record<string, StockAnim> = {};
  for (const key of STOCK_KEYS) {
    const src = stock[key];
    if (src) onceAnims[key] = asOnce(src);
  }

  return {
    ...avatarJson,
    name: "Filary",
    colors,
    animations: {
      ...stock,
      ...onceAnims,
    },
    animationOrder: [...STOCK_KEYS],
  } as AvatarJson;
}

const avatars: Partial<
  Record<FilaryOrbTone, ReturnType<typeof createAvatar> | null>
> = {};

function getAvatar(tone: FilaryOrbTone) {
  if (tone in avatars) return avatars[tone] ?? null;
  try {
    avatars[tone] = createAvatar(buildDefinition(tone) as unknown);
  } catch {
    avatars[tone] = null;
  }
  return avatars[tone] ?? null;
}

function OrbFallback({
  size,
  tone,
  className,
}: {
  size: number;
  tone: FilaryOrbTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block shrink-0 rounded-full",
        tone === "white"
          ? "bg-white ring-1 ring-black/10"
          : "bg-black",
        className
      )}
      style={{ width: size, height: size }}
      aria-hidden
    />
  );
}

function pickDifferent(pool: readonly string[], exclude?: string) {
  const options = pool.filter((k) => k !== exclude);
  const list = options.length > 0 ? options : [...pool];
  return list[Math.floor(Math.random() * list.length)] ?? "idle";
}

export function FilaryOrb({
  mood = "idle",
  size = 28,
  tone = "brand",
  variant = "page",
  className,
  ariaLabel = "Filary Intelligence",
}: {
  mood?: FilaryOrbMood;
  size?: number;
  tone?: FilaryOrbTone;
  /** `icon` = rail: ambient one-shots from the full pack */
  variant?: "page" | "icon";
  className?: string;
  ariaLabel?: string;
}) {
  const OrbAvatar = getAvatar(tone);
  const ref = useRef<AvatarController>(null);
  const [failed, setFailed] = useState(!OrbAvatar);
  const lastPlayed = useRef<string>("");
  const timerRef = useRef(0);
  const moodRef = useRef(mood);
  moodRef.current = mood;

  const baseAnim: StockKey =
    variant === "icon"
      ? mood === "attentive" || mood === "listening"
        ? "listening"
        : "idle"
      : MOOD_TO_ANIM[mood] ?? "idle";

  const playSafe = (name: string) => {
    const ctrl = ref.current;
    if (!ctrl) return;
    lastPlayed.current = name;
    try {
      const result = ctrl.play(name as never);
      if (result && result.ok === false) setFailed(true);
    } catch {
      setFailed(true);
    }
  };

  useEffect(() => {
    if (!OrbAvatar || failed) return;
    window.clearTimeout(timerRef.current);
    const id = window.setTimeout(() => playSafe(baseAnim), 40);
    return () => {
      window.clearTimeout(id);
      window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [OrbAvatar, failed, baseAnim, variant, mood]);

  const scheduleNext = (finished: string) => {
    window.clearTimeout(timerRef.current);
    const currentMood = moodRef.current;
    if (currentMood === "sleeping") return;

    const delay =
      variant === "icon"
        ? 2400 + Math.random() * 4800
        : 900 + Math.random() * 2200;

    timerRef.current = window.setTimeout(() => {
      if (variant === "icon") {
        playSafe(pickDifferent(ICON_POOL, finished));
        return;
      }
      const pool = FOLLOWUPS[currentMood] ?? FOLLOWUPS.idle ?? ICON_POOL;
      playSafe(pickDifferent(pool, finished));
    }, delay);
  };

  if (failed || !OrbAvatar) {
    return <OrbFallback size={size} tone={tone} className={className} />;
  }

  const Avatar = OrbAvatar;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        tone === "white" &&
          "[&_svg]:drop-shadow-[0_0.5px_1px_rgba(0,0,0,0.22)]",
        className
      )}
      style={{ width: size, height: size }}
    >
      <Avatar
        ref={ref}
        size={size}
        defaultAnimation={baseAnim as never}
        ariaLabel={ariaLabel}
        onError={() => setFailed(true)}
        onAnimationEnd={(animation) => {
          scheduleNext(String(animation));
        }}
      />
    </span>
  );
}
