"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { authPageHref } from "@/lib/auth/public-url";
import { usePanelLocale } from "@/lib/panel/panel-locale";

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

function PlusBadge({ compact }: { compact?: boolean }) {
  return (
    <span
      className={
        compact
          ? "mx-[3px] inline-flex h-[14px] translate-y-[-0.5px] items-center rounded-[4px] px-[5px] align-middle text-[8px] font-kraftig leading-none tracking-[0.06em] text-white uppercase"
          : "inline-flex h-[18px] items-center rounded-md px-1.5 text-[10px] font-kraftig leading-none tracking-[0.04em] text-white uppercase"
      }
      style={{ background: PLUS_GRADIENT }}
    >
      Plus
    </span>
  );
}

const PILLARS = [
  {
    kicker: { en: "Your business", fr: "Votre activité" },
    title: { en: "See the full picture.", fr: "Voyez l’ensemble." },
    body: {
      en: "Revenue, clients, and projects. One clear view of how your business performs.",
      fr: "Revenus, clients et projets. Une vue claire de la performance de votre activité.",
    },
  },
  {
    kicker: { en: "The market", fr: "Le marché" },
    title: { en: "Know your position.", fr: "Connaissez votre position." },
    body: {
      en: "Understand market rates, benchmark your pricing, and make decisions backed by context.",
      fr: "Comprenez les tarifs du marché, comparez vos prix, et décidez avec du contexte.",
    },
  },
  {
    kicker: { en: "The next move", fr: "La suite" },
    title: { en: "Know what comes next.", fr: "Sachez ce qui vient." },
    body: {
      en: "Identify what needs attention, where to focus, and what moves your business forward.",
      fr: "Identifiez ce qui demande de l’attention, où concentrer vos efforts, et ce qui fait avancer votre activité.",
    },
  },
] as const;

export function LandingStatsSection() {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    if (!section) return;

    const bits = section.querySelectorAll("[data-stats-anim]");

    const playIn = () => {
      gsap.fromTo(
        bits,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          overwrite: true,
        }
      );
    };

    const reset = () => {
      gsap.set(bits, { opacity: 0, y: 28 });
    };

    const ctx = gsap.context(() => {
      reset();
      ScrollTrigger.create({
        trigger: section,
        start: "top 82%",
        end: "bottom 18%",
        onEnter: playIn,
        onEnterBack: playIn,
        onLeave: reset,
        onLeaveBack: reset,
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="stats"
      ref={sectionRef}
      className="bg-white px-5 pt-14 pb-24 sm:px-6 sm:pt-16 sm:pb-32 md:pt-24 md:pb-40"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="mx-auto max-w-3xl text-center">
          <h2
            data-stats-anim
            className="font-leicht text-[clamp(1.85rem,6.5vw,3.75rem)] leading-[1.08] tracking-[-0.03em] text-[#141414] opacity-0"
          >
            {L === "fr" ? "Des stats" : "Advanced"}{" "}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: PLUS_GRADIENT }}
            >
              {L === "fr" ? "freelance avancées" : "freelance stats"}
            </span>{" "}
            {L === "fr" ? "sur Plus." : "on Plus."}
          </h2>
          <div data-stats-anim className="opacity-0">
            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-[#6F6C66] sm:text-[16px]">
              {L === "fr" ? (
                <>
                  La plupart des apps montrent ce que vous avez facturé. Filary
                  compare aussi vos tarifs et clients sur des périodes. Les stats
                  avancées sont sur{" "}
                  <span className="whitespace-nowrap">
                    <PlusBadge compact />.
                  </span>
                </>
              ) : (
                <>
                  Most apps show what you invoiced. Filary also compares your
                  rates and clients across periods. Advanced stats are on{" "}
                  <span className="whitespace-nowrap">
                    <PlusBadge compact />.
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="mt-16 grid items-center gap-12 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div className="flex flex-col gap-8">
            {PILLARS.map((item, index) => (
              <div key={item.title.en} data-stats-anim className="opacity-0">
                <p className="font-kraftig text-[18px] tracking-[-0.02em] text-[#B0ABA3] sm:text-[20px]">
                  {String(index + 1).padStart(2, "0")} — {item.kicker[L]}
                </p>
                <p className="mt-1.5 font-kraftig text-[18px] tracking-[-0.02em] text-[#141414] sm:text-[20px]">
                  {item.title[L]}
                </p>
                <p className="mt-1.5 max-w-[420px] text-[14px] leading-6 text-[#6F6C66] sm:text-[15px] sm:leading-7">
                  {item.body[L]}
                </p>
              </div>
            ))}
            <div data-stats-anim className="flex flex-wrap items-center gap-3 opacity-0">
              <Link href={authPageHref()} className="hero-cta hero-cta--ink">
                {L === "fr" ? "Commencer" : "Get started"}
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 text-[14px] text-[#6F6C66] transition-colors hover:text-[#141414]"
              >
                {L === "fr" ? "Voir" : "See"}
                <PlusBadge />
              </Link>
            </div>
          </div>

          <div
            data-stats-anim
            className="relative isolate overflow-hidden rounded-[18px] bg-[#F7F7F5] ring-1 ring-black/[0.06] opacity-0"
          >
            <Image
              src="/landing/dashboard-stats-advanced-ui.png?v=3"
              alt={L === "fr" ? "Stats avancées Filary" : "Filary advanced stats"}
              width={1400}
              height={1187}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 640px"
              unoptimized
            />
          </div>
        </div>
      </div>
    </section>
  );
}
