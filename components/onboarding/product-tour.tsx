"use client";

import {
  Briefcase,
  CircleDollarSign,
  Command,
  CreditCard,
  Home,
  Search,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/auth/AuthProvider";
import { PressDepth } from "@/components/ui/press-depth";
import { isAdminSession } from "@/lib/admin/access";
import {
  clearOnboardingPreview,
  isOnboardingPreview,
} from "@/lib/panel/onboarding-preview";
import {
  clearProductTourPreview,
  isProductTourPreview,
  markProductTourSeen,
  shouldShowProductTour,
} from "@/lib/panel/product-tour";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

type TourSlide = {
  id: string;
  icon: ReactNode;
  titleKey: string;
  bodyKey: string;
};

const SLIDES: TourSlide[] = [
  {
    id: "home",
    icon: <Home className="h-6 w-6" strokeWidth={1.75} />,
    titleKey: "productTour.homeTitle",
    bodyKey: "productTour.homeBody",
  },
  {
    id: "clients",
    icon: <Users className="h-6 w-6" strokeWidth={1.75} />,
    titleKey: "productTour.clientsTitle",
    bodyKey: "productTour.clientsBody",
  },
  {
    id: "work",
    icon: <Briefcase className="h-6 w-6" strokeWidth={1.75} />,
    titleKey: "productTour.workTitle",
    bodyKey: "productTour.workBody",
  },
  {
    id: "money",
    icon: <CircleDollarSign className="h-6 w-6" strokeWidth={1.75} />,
    titleKey: "productTour.moneyTitle",
    bodyKey: "productTour.moneyBody",
  },
  {
    id: "stripe",
    icon: <CreditCard className="h-6 w-6" strokeWidth={1.75} />,
    titleKey: "productTour.stripeTitle",
    bodyKey: "productTour.stripeBody",
  },
  {
    id: "search",
    icon: <Search className="h-6 w-6" strokeWidth={1.75} />,
    titleKey: "productTour.searchTitle",
    bodyKey: "productTour.searchBody",
  },
];

export function ProductTourHost() {
  const { session } = useAuth();
  const { t } = usePanelLocale();
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;
    const force =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("tour") === "1";
    const admin = isAdminSession(null, session?.appRole);
    const previewOn =
      admin && (isProductTourPreview() || isOnboardingPreview());

    // Defer past commit so concurrent/SSR never sees a pre-mount setState.
    const id = window.requestAnimationFrame(() => {
      if (cancelled) return;
      setPreview(previewOn);
      if (shouldShowProductTour({ force })) {
        setOpen(true);
        setIndex(0);
      }
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(id);
    };
  }, [mounted, session?.appRole]);

  function finish() {
    if (preview) {
      clearProductTourPreview();
      clearOnboardingPreview();
      setOpen(false);
      router.replace("/dashboard/admin/preview");
      return;
    }
    markProductTourSeen();
    setOpen(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.has("tour")) {
        url.searchParams.delete("tour");
        window.history.replaceState(
          null,
          "",
          url.pathname + (url.searchParams.toString() ? `?${url.searchParams}` : "")
        );
      }
    }
  }

  function next() {
    if (index >= SLIDES.length - 1) {
      finish();
      return;
    }
    setDirection(1);
    setIndex((i) => i + 1);
  }

  function prev() {
    if (index <= 0) return;
    setDirection(-1);
    setIndex((i) => i - 1);
  }

  if (!mounted || !open) return null;

  const slide = SLIDES[index];

  return (
    <div className="fixed inset-0 z-[180] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label={t("common.close")}
        className="absolute inset-0 bg-black/35"
        onClick={finish}
      />
      <div className="relative z-[1] m-3 w-full max-w-[420px] overflow-hidden rounded-[22px] bg-white shadow-[0_16px_50px_rgba(0,0,0,0.18)]">
        {preview ? (
          <span className="absolute top-3 left-3 z-[2] rounded-full bg-[#F4F4F4] px-2.5 py-1 text-[11px] font-kraftig text-[#525252]">
            {t("productTour.previewBadge")}
          </span>
        ) : null}
        <button
          type="button"
          onClick={finish}
          className="absolute top-3 right-3 z-[2] inline-flex h-9 w-9 items-center justify-center rounded-full text-[#0A0A0A]/50 hover:bg-[#F4F4F4]"
          aria-label={t("common.close")}
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <div className="px-6 pt-10 pb-6">
          <div className="mb-5 flex items-center gap-1" aria-hidden>
            {SLIDES.map((s, i) => (
              <span
                key={s.id}
                className="rounded-full"
                style={{
                  height: 3,
                  width: i === index ? 14 : 6,
                  background:
                    i === index ? "#0A0A0A" : "rgba(10,10,10,0.18)",
                }}
              />
            ))}
          </div>

          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={slide.id}
              custom={direction}
              variants={{
                enter: (dir: number) => ({
                  x: reducedMotion ? 0 : dir > 0 ? 40 : -40,
                  opacity: reducedMotion ? 1 : 0,
                }),
                center: { x: 0, opacity: 1 },
                exit: (dir: number) => ({
                  x: reducedMotion ? 0 : dir > 0 ? -40 : 40,
                  opacity: reducedMotion ? 1 : 0,
                }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: reducedMotion ? 0 : 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4F4F4] text-[#0A0A0A]">
                {slide.icon}
              </div>
              <h2 className="mt-5 font-kraftig text-[24px] leading-tight tracking-[-0.03em] text-[#0A0A0A]">
                {t(slide.titleKey)}
              </h2>
              <p className="mt-2 text-[14px] leading-5 text-[#737373]">
                {t(slide.bodyKey)}
              </p>
              {slide.id === "search" ? (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F4] px-3 py-1.5 text-[12px] font-kraftig text-[#525252]">
                  <Command className="h-3.5 w-3.5" strokeWidth={2} />
                  {t("productTour.searchHint")}
                </p>
              ) : null}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex gap-2">
            <PressDepth
              tone="secondary"
              className={cn("flex-1", index === 0 && "invisible")}
              onClick={prev}
              disabled={index === 0}
            >
              {t("productTour.back")}
            </PressDepth>
            <PressDepth tone="primary" className="flex-1" onClick={next}>
              {index >= SLIDES.length - 1
                ? t("productTour.done")
                : t("productTour.next")}
            </PressDepth>
          </div>

          <button
            type="button"
            onClick={finish}
            className="mt-3 w-full text-center text-[12px] text-[#A3A3A3] hover:text-[#737373]"
          >
            {t("productTour.skip")}
          </button>
        </div>
      </div>
    </div>
  );
}
