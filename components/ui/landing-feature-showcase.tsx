"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { Lottie, type LottieHandle } from "lottie-react";
import { useEffect, useRef, useState } from "react";

import MacOSMenuBar from "@/components/ui/mac-os-menu-bar";
import clientsLottie from "@/lib/lottie/dock-clients.json";
import invoiceLottie from "@/lib/lottie/dock-invoice.json";
import paymentsLottie from "@/lib/lottie/dock-payments.json";
import { landingCopy } from "@/lib/landing/copy";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

const DOCK_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 28,
};

const AUTO_MS = 5000;

export const LANDING_FEATURE_IMAGES = [
  "/landing/dashboard-invoices-light-ui.png",
  "/landing/dashboard-payments-ui.png",
  "/landing/dashboard-clients-light-ui.png",
] as const;

const FEATURES = [
  {
    id: "invoice",
    starred: false,
    image: LANDING_FEATURE_IMAGES[0],
    lottie: invoiceLottie,
  },
  {
    id: "paid",
    starred: true,
    image: LANDING_FEATURE_IMAGES[1],
    lottie: paymentsLottie,
  },
  {
    id: "all-in-one",
    starred: false,
    image: LANDING_FEATURE_IMAGES[2],
    lottie: clientsLottie,
  },
] as const;

type FeatureId = (typeof FEATURES)[number]["id"];

function DockLottieIcon({
  data,
  trigger,
  sizeClass,
}: {
  data: object;
  /** Increments to play the animation once from the start. */
  trigger: number;
  sizeClass: string;
}) {
  const lottieRef = useRef<LottieHandle>(null);
  const readyRef = useRef(false);

  const runOnce = () => {
    const handle = lottieRef.current;
    if (!handle || !readyRef.current) return;
    handle.stop();
    handle.play();
  };

  useEffect(() => {
    if (trigger > 0) runOnce();
  }, [trigger]);

  return (
    <span className={cn("block overflow-hidden", sizeClass)}>
      <Lottie
        lottieRef={lottieRef}
        src={data}
        loop={false}
        autoplay={false}
        className="size-full"
        subscriptions={{
          ready: () => {
            readyRef.current = true;
            if (trigger > 0) runOnce();
            else lottieRef.current?.seek(0);
          },
        }}
      />
    </span>
  );
}

const PRELOAD_SRCS = [...LANDING_FEATURE_IMAGES] as const;

const FEATURE_INDEX: Record<FeatureId, number> = {
  invoice: 0,
  paid: 1,
  "all-in-one": 2,
};

/** Prefetch feature screenshots + dock icons as soon as the landing page mounts. */
export function LandingFeatureImagePreload() {
  useEffect(() => {
    for (const src of PRELOAD_SRCS) {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
    }
  }, []);

  return null;
}

export function LandingFeatureShowcase() {
  const { lang } = usePanelLocale();
  const copy = landingCopy(lang);
  const [active, setActive] = useState<FeatureId>("paid");
  const [displayed, setDisplayed] = useState<FeatureId>("paid");
  const [ready, setReady] = useState<Record<string, boolean>>({});
  const [progressKey, setProgressKey] = useState(0);
  const [slideDir, setSlideDir] = useState(1);
  const [lottieTriggers, setLottieTriggers] = useState<Record<FeatureId, number>>(
    () => ({ invoice: 0, paid: 1, "all-in-one": 0 })
  );

  const bumpLottie = (id: FeatureId) => {
    setLottieTriggers((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const activeFeature = FEATURES.find((f) => f.id === active) ?? FEATURES[1];
  const activeIndex = FEATURE_INDEX[active];

  const selectFeature = (id: FeatureId) => {
    if (id === active) {
      setProgressKey((k) => k + 1);
      bumpLottie(id);
      return;
    }
    const nextIndex = FEATURE_INDEX[id];
    setSlideDir(nextIndex > activeIndex ? 1 : -1);
    setActive(id);
    bumpLottie(id);
    setProgressKey((k) => k + 1);
  };

  const goNext = () => {
    const nextIndex = (activeIndex + 1) % FEATURES.length;
    const nextId = FEATURES[nextIndex].id;
    setSlideDir(1);
    setActive(nextId);
    bumpLottie(nextId);
    setProgressKey((k) => k + 1);
  };

  useEffect(() => {
    let cancelled = false;

    for (const feature of FEATURES) {
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        if (!cancelled) {
          setReady((prev) =>
            prev[feature.id] ? prev : { ...prev, [feature.id]: true }
          );
        }
      };
      img.onerror = () => {
        if (!cancelled) {
          setReady((prev) =>
            prev[feature.id] ? prev : { ...prev, [feature.id]: true }
          );
        }
      };
      img.src = feature.image;
    }

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (ready[active]) setDisplayed(active);
  }, [active, ready]);

  return (
    <section
      id="features"
      className="relative z-0 bg-white px-5 pt-20 pb-16 sm:min-h-dvh sm:px-6 sm:pt-28 sm:pb-20 md:pt-36 lg:pt-44"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-leicht text-[clamp(1.65rem,6.8vw,3.75rem)] leading-[1.12] tracking-[-0.03em] text-[#141414]">
            {copy.features.titleBefore}{" "}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)",
              }}
            >
              {copy.features.titleAccent}
            </span>
            {copy.features.titleAfter}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-7 text-[#6F6C66] sm:mt-5 md:text-[16px]">
            {copy.features.description}
          </p>
        </div>

          <div className="relative z-0 mt-8 isolate sm:mt-12 lg:mt-14">
          <div className="relative isolate mx-auto flex aspect-[4/3] max-h-[min(420px,70dvh)] w-full flex-col overflow-hidden rounded-[14px] bg-[#111113] ring-1 ring-white/10 sm:aspect-[16/10] sm:max-h-[calc(100dvh-8rem)] sm:rounded-[18px]">
            {/* Reserved macOS chrome — never overlays the screenshot */}
            <div className="relative z-[3] shrink-0 rounded-t-[18px]">
              <MacOSMenuBar appName="Filary" embedded />
            </div>

            <div className="relative z-0 min-h-0 flex-1 overflow-hidden">
              <AnimatePresence initial={false} custom={slideDir}>
                {ready[displayed] ? (
                  <motion.div
                    key={displayed}
                    custom={slideDir}
                    variants={{
                      enter: (dir: number) => ({
                        x: dir > 0 ? "100%" : "-100%",
                      }),
                      center: { x: 0 },
                      exit: (dir: number) => ({
                        x: dir > 0 ? "-100%" : "100%",
                      }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      duration: 0.45,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={
                        FEATURES.find((f) => f.id === displayed)?.image ??
                        FEATURES[1].image
                      }
                      alt={
                        copy.features.slides[FEATURE_INDEX[displayed]]
                          ?.imageAlt ?? ""
                      }
                      fill
                      priority={displayed === "paid"}
                      className="object-cover object-top"
                      sizes="(max-width: 1240px) 100vw, 1240px"
                      onLoad={() => {
                        setReady((prev) =>
                          prev[displayed]
                            ? prev
                            : { ...prev, [displayed]: true }
                        );
                      }}
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Clean dock — subtle bar, selected larger only */}
            <div className="absolute inset-x-0 bottom-0 z-[2] flex justify-center pb-3.5 sm:pb-4">
              <div className="flex items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-black/35 px-1.5 py-1.5 backdrop-blur-md sm:gap-2 sm:px-2 sm:py-2">
                {FEATURES.map((feature) => {
                  const selected = active === feature.id;

                  return (
                    <motion.button
                      key={feature.id}
                      type="button"
                      aria-label={
                        copy.features.slides[FEATURE_INDEX[feature.id]]
                          .iconLabel
                      }
                      aria-pressed={selected}
                      onClick={() => selectFeature(feature.id)}
                      onMouseEnter={() => bumpLottie(feature.id)}
                      className={cn(
                        "relative flex items-center justify-center rounded-xl transition-colors",
                        selected
                          ? "bg-white/[0.1] text-white"
                          : "bg-transparent text-white/40 hover:text-white/60"
                      )}
                      animate={{
                        width: selected ? 46 : 38,
                        height: selected ? 46 : 38,
                      }}
                      transition={DOCK_SPRING}
                    >
                      <DockLottieIcon
                        data={feature.lottie}
                        trigger={lottieTriggers[feature.id] ?? 0}
                        sizeClass={
                          selected ? "size-[26px]" : "size-[20px] opacity-70"
                        }
                      />
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Autoplay progress — gradient line L→R, then next slide */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[2px] overflow-hidden rounded-b-[18px] bg-white/[0.06]"
              aria-hidden
            >
              <motion.div
                key={progressKey}
                className="h-full w-full origin-left"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, #3D3A8C 0%, #F2896B 100%)",
                }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: AUTO_MS / 1000, ease: "linear" }}
                onAnimationComplete={goNext}
              />
            </div>
          </div>

          <div className="mx-auto mt-8 min-h-[5.5rem] max-w-xl px-4 text-center sm:mt-10 sm:min-h-[5.75rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeFeature.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <p className="font-kraftig text-[17px] leading-snug tracking-[-0.01em] text-[#141414] sm:text-[19px]">
                  {copy.features.slides[activeIndex].headline}
                  {activeFeature.starred ? (
                    <span className="ml-1.5 text-[11px] font-normal tracking-normal text-[#A39E94] sm:text-[12px]">
                      * {copy.features.instantNote}
                    </span>
                  ) : null}
                </p>
                <p className="mx-auto mt-2 max-w-md text-[14px] leading-6 text-[#6F6C66] sm:text-[15px] sm:leading-7">
                  {copy.features.slides[activeIndex].description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
