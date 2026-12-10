"use client";

import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

import { LandingSiteHeader } from "@/components/ui/landing-site-header";
import { RollingWord } from "@/components/ui/rolling-word";
import { authPageHref } from "@/lib/auth/public-url";
import { landingCopy } from "@/lib/landing/copy";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

export type HeroBannerContent = {
  /** First line of the H1 */
  title: string;
  /** Optional second line (no rolling word) */
  titleLine2?: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
};

export interface ResponsiveHeroBannerProps {
  logoUrl?: string;
  backgroundImageUrl?: string;
  ctaButtonHref?: string;
  loginHref?: string;
  /** Override default landing hero copy (compare pages, etc.). */
  content?: HeroBannerContent;
}

function HeroWords({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  return (
    <>
      {parts.map((word, i) => (
        <span
          key={`${word}-${i}`}
          data-hero-word
          className={className}
          style={{ display: "inline-block", opacity: 0 }}
        >
          {word}
          {i < parts.length - 1 ? "\u00A0" : null}
        </span>
      ))}
    </>
  );
}

const EXPLORE_LABELS = {
  en: {
    ai: "Explore our AI",
    clients: "Explore client management",
    work: "Explore projects",
    invoices: "Explore invoices",
    payments: "Explore payments",
    storefront: "Explore storefront",
    stats: "Explore stats",
  },
  fr: {
    ai: "Explorer notre IA",
    clients: "Explorer la gestion clients",
    work: "Explorer les projets",
    invoices: "Explorer les factures",
    payments: "Explorer les paiements",
    storefront: "Explorer la vitrine",
    stats: "Explorer les stats",
  },
} as const;

function HeroExploreMenu({
  label,
  items,
  lang,
}: {
  label: string;
  items: readonly {
    id?: string;
    label: string;
    description?: string;
    href: string;
    icon?: string;
  }[];
  lang: "en" | "fr";
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const labels = EXPLORE_LABELS[lang];

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const ordered = [...items].sort((a, b) => {
    if (a.id === "ai") return -1;
    if (b.id === "ai") return 1;
    return 0;
  });

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="hero-cta hero-cta--secondary inline-flex items-center gap-1.5"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        {label}
        <span className="inline-flex opacity-50 [perspective:28px]" aria-hidden>
          <motion.span
            className="inline-flex will-change-[transform,filter]"
            initial={false}
            animate={
              open
                ? {
                    rotateX: 180,
                    filter: ["blur(0px)", "blur(2.5px)", "blur(0px)"],
                  }
                : {
                    rotateX: 0,
                    filter: ["blur(0px)", "blur(2.5px)", "blur(0px)"],
                  }
            }
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: "preserve-3d" }}
          >
            <ChevronDown className="h-3 w-3" strokeWidth={1.75} />
          </motion.span>
        </span>
      </button>

      <div
        role="menu"
        className={cn(
          "absolute top-[calc(100%+10px)] left-0 z-40 w-max min-w-[11.5rem] max-w-[min(17.5rem,calc(100vw-2.5rem))] origin-top overflow-hidden rounded-2xl bg-[#F2F2F2] p-1.5 transition-all duration-150",
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0",
        )}
      >
        {ordered.map((item) => {
          const id = (item.id ?? "") as keyof typeof labels;
          const text = labels[id] ?? `${label} ${item.label}`;
          return (
            <a
              key={item.id ?? item.label}
              href={item.href.startsWith("#") ? `/${item.href}` : item.href}
              role="menuitem"
              className="block rounded-xl px-3 py-2 text-left text-[13px] leading-snug tracking-[-0.01em] text-[#141414] transition-colors hover:bg-[#E8E8E8]"
              onClick={() => setOpen(false)}
            >
              {text}
            </a>
          );
        })}
      </div>
    </div>
  );
}

const ResponsiveHeroBanner: React.FC<ResponsiveHeroBannerProps> = ({
  logoUrl = "/filary-logo-black.png",
  backgroundImageUrl: _backgroundImageUrl,
  ctaButtonHref = "#waitlist",
  loginHref = authPageHref(),
  content,
}) => {
  void _backgroundImageUrl;
  void ctaButtonHref;
  const { lang } = usePanelLocale();
  const copy = landingCopy(lang);
  const startHref = authPageHref();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const restRef = useRef<HTMLDivElement>(null);
  const custom = Boolean(content);
  const titleKey = content
    ? `${content.title}|${content.titleLine2 ?? ""}`
    : `${copy.hero.title}|${copy.hero.titleLine2}`;

  useLayoutEffect(() => {
    const title = titleRef.current;
    const rest = restRef.current;
    if (!title) return;

    const words = title.querySelectorAll<HTMLElement>("[data-hero-word]");
    const restBits = rest?.querySelectorAll<HTMLElement>("[data-hero-rest]") ?? [];

    gsap.killTweensOf([...words, ...restBits]);
    gsap.set(words, { opacity: 0, y: 14 });
    if (restBits.length) gsap.set(restBits, { opacity: 0, y: 14 });

    const tl = gsap.timeline({
      defaults: { ease: "power3.out", overwrite: "auto" },
    });

    tl.to(words, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      stagger: 0.05,
    });

    if (restBits.length) {
      tl.to(
        restBits,
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.08,
        },
        "-=0.12",
      );
    }

    tl.add(() => {
      gsap.set([...words, ...restBits], { clearProps: "transform" });
    });

    return () => {
      tl.kill();
      gsap.set([...words, ...restBits], {
        opacity: 1,
        y: 0,
        clearProps: "transform",
      });
    };
  }, [lang, titleKey]);

  return (
    <>
      <LandingSiteHeader logoUrl={logoUrl} loginHref={loginHref} />

      <section className="relative z-0 w-full bg-white">
        <div className="mx-auto max-w-7xl px-5 pt-28 pb-10 sm:px-6 sm:pt-36 sm:pb-14 md:pt-40 md:pb-16 lg:pt-44 lg:pb-20">
          <div className="mx-auto max-w-5xl text-center">
            <h1
              ref={titleRef}
              className="font-kraftig text-[clamp(1.65rem,4.8vw,3.6rem)] leading-[1.12] tracking-[-0.03em] text-[#141414]"
            >
              {custom && content ? (
                <>
                  <span className="block text-balance">
                    <HeroWords text={content.title} />
                  </span>
                  {content.titleLine2 ? (
                    <span className="block text-balance">
                      <HeroWords text={content.titleLine2} />
                    </span>
                  ) : null}
                </>
              ) : (
                <>
                  <span className="block text-balance sm:whitespace-nowrap">
                    <HeroWords text={copy.hero.title} />
                  </span>
                  <span className="block text-balance sm:whitespace-nowrap">
                    {lang === "fr" ? (
                      <>
                        <HeroWords text={copy.hero.titleLine2} />
                        {"\u00A0"}
                        <span
                          data-hero-word
                          className="inline-block align-baseline"
                          style={{ opacity: 0 }}
                        >
                          <RollingWord
                            words={copy.hero.rotatingWords}
                            className="hero-rolling-word"
                          />
                        </span>
                        <span
                          data-hero-word
                          className="inline-block"
                          style={{ opacity: 0 }}
                        >
                          .
                        </span>
                      </>
                    ) : (
                      <>
                        <span
                          data-hero-word
                          className="inline-block align-baseline"
                          style={{ opacity: 0 }}
                        >
                          <RollingWord
                            words={copy.hero.rotatingWords}
                            className="hero-rolling-word"
                          />
                        </span>
                        {"\u00A0"}
                        <HeroWords text={copy.hero.titleLine2} />
                      </>
                    )}
                  </span>
                </>
              )}
            </h1>

            <div ref={restRef} className="contents">
              <p
                data-hero-rest
                className="mx-auto mt-5 max-w-2xl text-[15px] leading-7 text-[#6F6C66] sm:mt-6 sm:text-lg"
                style={{ opacity: 0 }}
              >
                {content?.description ?? copy.hero.description}
              </p>

              <div
                data-hero-rest
                className="mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:mt-10 sm:gap-3"
                style={{ opacity: 0 }}
              >
                {content ? (
                  <>
                    <a
                      href={content.primaryCta.href}
                      className="hero-cta hero-cta--ink"
                    >
                      {content.primaryCta.label}
                    </a>
                    {content.secondaryCta ? (
                      <a
                        href={content.secondaryCta.href}
                        className="hero-cta hero-cta--secondary"
                      >
                        {content.secondaryCta.label}
                      </a>
                    ) : null}
                  </>
                ) : (
                  <>
                    <a href={startHref} className="hero-cta hero-cta--ink">
                      {copy.hero.getStarted}
                    </a>
                    <HeroExploreMenu
                      label={copy.hero.seeHow}
                      items={copy.explore}
                      lang={lang === "fr" ? "fr" : "en"}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ResponsiveHeroBanner;
