"use client";

import { Check, ChevronDown, X } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { LandingFooter } from "@/components/ui/landing-footer";
import { LandingGetStarted } from "@/components/ui/landing-get-started";
import { LandingProtect } from "@/components/ui/landing-protect";
import ResponsiveHeroBanner from "@/components/ui/responsive-hero-banner";
import { authPageHref } from "@/lib/auth/public-url";
import {
  COMPETITORS,
  type CompareCell,
  type CompetitorCompare,
} from "@/lib/compare/competitors";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

function t<T extends { en: string; fr: string }>(lang: "en" | "fr", v: T) {
  return lang === "fr" ? v.fr : v.en;
}

function CellView({
  cell,
  lang,
  emphasize,
}: {
  cell: CompareCell;
  lang: "en" | "fr";
  emphasize?: boolean;
}) {
  if (cell.kind === "yes") {
    return (
      <div className="flex items-start gap-2">
        <span
          className={cn(
            "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full",
            emphasize ? "bg-[#1C8A5C] text-white" : "bg-[#E8F5EE] text-[#1C8A5C]",
          )}
        >
          <Check className="size-3" strokeWidth={3} />
        </span>
        {cell.note ? (
          <span className="text-[14px] leading-5 text-[#3F3F46] sm:text-[15px]">
            {t(lang, cell.note)}
          </span>
        ) : null}
      </div>
    );
  }
  if (cell.kind === "no") {
    return (
      <div className="flex items-start gap-2">
        <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#F3F3F3] text-[#8A857C]">
          <X className="size-3" strokeWidth={3} />
        </span>
        {cell.note ? (
          <span className="text-[14px] leading-5 text-[#8A857C] sm:text-[15px]">
            {t(lang, cell.note)}
          </span>
        ) : null}
      </div>
    );
  }
  return (
    <span className="text-[14px] leading-5 text-[#3F3F46] sm:text-[15px]">
      {t(lang, cell.value)}
    </span>
  );
}

function CompareFaqRow({
  question,
  answer,
  open,
  onToggle,
}: {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
}) {
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    if (open) {
      gsap.to(el, {
        height: "auto",
        opacity: 1,
        duration: 0.35,
        ease: "power2.out",
        overwrite: true,
      });
    } else {
      gsap.to(el, {
        height: 0,
        opacity: 0,
        duration: 0.25,
        ease: "power2.in",
        overwrite: true,
      });
    }
  }, [open]);

  return (
    <div className="border-b border-[#E6E2D8]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <span className="font-kraftig text-[16px] tracking-[-0.02em] text-[#141414] sm:text-[17px]">
          {question}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-[#8A857C] transition-transform duration-300",
            open && "rotate-180 text-[#3F3C38]",
          )}
          strokeWidth={2}
        />
      </button>
      <div ref={bodyRef} className="h-0 overflow-hidden opacity-0">
        <p className="max-w-[640px] pb-5 text-[14px] leading-6 text-[#6F6C66] sm:text-[15px] sm:leading-7">
          {answer}
        </p>
      </div>
    </div>
  );
}

export function CompareIndexPage() {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";

  return (
    <main className="landing-protect bg-white">
      <LandingProtect />
      <ResponsiveHeroBanner
        content={{
          title: L === "fr" ? "Filary vs tout ce que" : "Filary vs everything",
          titleLine2:
            L === "fr" ? "vous utilisiez avant." : "you used before.",
          description:
            L === "fr"
              ? "Pas des comparaisons polies. Des pages pour basculer : facturation, CRM, contrats, compta — et pourquoi Filary gagne pour les freelances qui veulent se faire payer."
              : "Not polite comparisons. Pages built to switch: invoicing, CRM, contracts, accounting — and why Filary wins for freelancers who want to get paid.",
          primaryCta: {
            label: L === "fr" ? "Essayer Filary" : "Try Filary",
            href: authPageHref(),
          },
          secondaryCta: {
            label: L === "fr" ? "Voir les tarifs" : "See pricing",
            href: "/pricing",
          },
        }}
      />

      <section className="bg-white px-5 pb-24 sm:px-6 sm:pb-32 md:pb-40">
        <div className="mx-auto max-w-[1100px]">
          <ul className="divide-y divide-[#E6E2D8] border-y border-[#E6E2D8]">
            {COMPETITORS.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/compare/${c.slug}`}
                  className="group flex items-baseline justify-between gap-4 py-7 transition-colors sm:py-8"
                >
                  <span>
                    <span className="block font-kraftig text-[22px] tracking-[-0.03em] text-[#141414] group-hover:underline group-hover:underline-offset-[4px] sm:text-[28px]">
                      Filary vs {c.name}
                    </span>
                    <span className="mt-2 block text-[15px] text-[#6F6C66]">
                      {t(L, c.alternativeLine)}
                    </span>
                  </span>
                  <span className="shrink-0 text-[15px] text-[#8A857C]">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <LandingGetStarted />
      <LandingFooter />
    </main>
  );
}

export function CompareCompetitorPage({
  competitor,
}: {
  competitor: CompetitorCompare;
}) {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const others = COMPETITORS.filter((c) => c.slug !== competitor.slug);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const tableRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = tableRef.current;
    if (!section) return;
    const bits = section.querySelectorAll("[data-compare-anim]");

    const playIn = () => {
      gsap.fromTo(
        bits,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.07,
          ease: "power3.out",
          overwrite: true,
        },
      );
    };

    const reset = () => {
      gsap.set(bits, { opacity: 0, y: 24 });
    };

    const ctx = gsap.context(() => {
      reset();
      ScrollTrigger.create({
        trigger: section,
        start: "top 82%",
        end: "bottom 12%",
        onEnter: playIn,
        onEnterBack: playIn,
        onLeave: reset,
        onLeaveBack: reset,
      });
    }, section);

    return () => ctx.revert();
  }, [competitor.slug]);

  return (
    <main className="landing-protect bg-white">
      <LandingProtect />
      <ResponsiveHeroBanner
        content={{
          title: `Filary vs ${competitor.name}`,
          titleLine2: t(L, competitor.hero.claim),
          description: t(L, competitor.hero.lead),
          primaryCta: {
            label: L === "fr" ? "Commencer gratuitement" : "Start for free",
            href: authPageHref(),
          },
          secondaryCta: {
            label: L === "fr" ? "Voir pourquoi Filary" : "See why Filary",
            href: "#comparison",
          },
        }}
      />

      {/* Why over — Fyxer-style matrix */}
      <section
        id="comparison"
        ref={tableRef}
        className="scroll-mt-24 bg-[#F7F7F5] px-5 py-20 sm:px-6 sm:py-28 md:py-32"
      >
        <div className="mx-auto max-w-[1100px]">
          <h2
            data-compare-anim
            className="max-w-[20ch] font-leicht text-[clamp(1.7rem,5.5vw,3.25rem)] leading-[1.08] tracking-[-0.03em] text-[#141414] opacity-0"
          >
            {t(L, competitor.whyOver)}
          </h2>
          <p
            data-compare-anim
            className="mt-5 max-w-[540px] text-[15px] leading-7 text-[#6F6C66] opacity-0 sm:text-[16px]"
          >
            {t(L, competitor.alternativeLine)}
          </p>

          <div
            data-compare-anim
            className="mt-12 overflow-hidden rounded-[22px] bg-white ring-1 ring-black/[0.06] opacity-0 sm:mt-14"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E6E2D8] bg-[#FAFAF8]">
                    <th className="px-5 py-4 font-kraftig text-[13px] tracking-[0.04em] text-[#8A857C] uppercase sm:px-6">
                      {L === "fr" ? "Fonctionnalité" : "Feature"}
                    </th>
                    <th className="px-5 py-4 font-kraftig text-[15px] text-[#141414] sm:px-6">
                      Filary
                    </th>
                    <th className="px-5 py-4 font-kraftig text-[15px] text-[#8A857C] sm:px-6">
                      {competitor.name}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {competitor.rows.map((row) => (
                    <tr
                      key={row.feature.en}
                      className="border-b border-[#E6E2D8] last:border-b-0"
                    >
                      <td className="px-5 py-4 font-kraftig text-[14px] tracking-[-0.01em] text-[#141414] sm:px-6 sm:text-[15px]">
                        {t(L, row.feature)}
                      </td>
                      <td className="px-5 py-4 sm:px-6">
                        <CellView cell={row.filary} lang={L} emphasize />
                      </td>
                      <td className="px-5 py-4 sm:px-6">
                        <CellView cell={row.other} lang={L} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing jab */}
      <section className="bg-white px-5 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-[1100px]">
          <h2 className="font-leicht text-[clamp(1.7rem,5.5vw,3.25rem)] leading-[1.08] tracking-[-0.03em] text-[#141414]">
            {L === "fr" ? "Le prix, sans politesse" : "Pricing, without the manners"}
          </h2>
          <p className="mt-5 max-w-[560px] text-[16px] leading-7 text-[#3F3F46]">
            {t(L, competitor.pricing.jab)}
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 sm:gap-8">
            <div className="rounded-[22px] bg-[#F7F7F5] p-6 sm:p-8">
              <p className="font-kraftig text-[20px] tracking-[-0.02em]">
                Filary
              </p>
              <p className="mt-3 text-[15px] leading-7 text-[#3F3F46]">
                {t(L, competitor.pricing.filary)}
              </p>
              <Link
                href="/pricing"
                className="hero-cta hero-cta--ink mt-6 inline-flex"
              >
                {L === "fr" ? "Tarifs Filary" : "Filary pricing"}
              </Link>
            </div>
            <div className="rounded-[22px] bg-[#F7F7F5] p-6 opacity-80 sm:p-8">
              <p className="font-kraftig text-[20px] tracking-[-0.02em] text-[#6F6C66]">
                {competitor.name}
              </p>
              <p className="mt-3 text-[15px] leading-7 text-[#6F6C66]">
                {t(L, competitor.pricing.other)}
              </p>
              <a
                href={competitor.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-block text-[13px] text-[#8A857C] underline-offset-[3px] hover:underline"
              >
                {L === "fr"
                  ? `Vérifier sur ${competitor.name} →`
                  : `Check on ${competitor.name} →`}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Why Filary + switch from */}
      <section className="bg-[#F7F7F5] px-5 py-20 sm:px-6 sm:py-28 md:py-32">
        <div className="mx-auto grid max-w-[1100px] gap-14 sm:grid-cols-2 sm:gap-16">
          <div>
            <h2 className="font-kraftig text-[clamp(1.5rem,3.5vw,2.25rem)] leading-[1.1] tracking-[-0.03em] text-[#141414]">
              {L === "fr" ? "Filary gagne si…" : "Filary wins if…"}
            </h2>
            <ul className="mt-6 space-y-4">
              {competitor.whyFilary.map((item) => (
                <li
                  key={item.en}
                  className="flex gap-3 text-[15px] leading-6 text-[#3F3F46] sm:text-[16px] sm:leading-7"
                >
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#1C8A5C] text-white">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  <span>{t(L, item)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-kraftig text-[clamp(1.5rem,3.5vw,2.25rem)] leading-[1.1] tracking-[-0.03em] text-[#141414]">
              {L === "fr"
                ? `Pourquoi quitter ${competitor.name}`
                : `Why people leave ${competitor.name}`}
            </h2>
            <ul className="mt-6 space-y-4">
              {competitor.switchFrom.map((item) => (
                <li
                  key={item.en}
                  className="flex gap-3 text-[15px] leading-6 text-[#3F3F46] sm:text-[16px] sm:leading-7"
                >
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#141414]" />
                  <span>{t(L, item)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* No.1 alternative band */}
      <section className="bg-white px-5 py-20 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-[760px] text-center">
          <h2 className="font-leicht text-[clamp(1.85rem,6vw,3.5rem)] leading-[1.08] tracking-[-0.03em] text-[#141414]">
            {L === "fr" ? (
              <>
                L’alternative n°1 à{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{ backgroundImage: PLUS_GRADIENT }}
                >
                  {competitor.name}
                </span>{" "}
                pour freelances.
              </>
            ) : (
              <>
                The #1{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{ backgroundImage: PLUS_GRADIENT }}
                >
                  {competitor.name}
                </span>{" "}
                alternative for freelancers.
              </>
            )}
          </h2>
          <p className="mx-auto mt-5 max-w-[480px] text-[15px] leading-7 text-[#6F6C66] sm:text-[16px]">
            {t(L, competitor.alternativeLine)}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={authPageHref()} className="hero-cta hero-cta--ink">
              {L === "fr" ? "Passer à Filary" : "Switch to Filary"}
            </Link>
            <Link href="/pricing" className="hero-cta hero-cta--secondary">
              {L === "fr" ? "Voir Free vs Plus" : "See Free vs Plus"}
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white px-5 pt-6 pb-20 sm:px-6 sm:pb-24 md:pt-10 md:pb-32">
        <div className="mx-auto grid max-w-[1100px] items-start gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <h2 className="font-leicht text-[clamp(1.7rem,6.2vw,3.25rem)] leading-[1.1] tracking-[-0.03em] text-[#141414]">
              {L === "fr" ? "Questions sur" : "Questions about"}{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: PLUS_GRADIENT }}
              >
                Filary vs {competitor.name}
              </span>
            </h2>
          </div>
          <div>
            {competitor.faqs.map((faq, i) => (
              <CompareFaqRow
                key={faq.q.en}
                question={t(L, faq.q)}
                answer={t(L, faq.a)}
                open={faqOpen === i}
                onToggle={() => setFaqOpen((cur) => (cur === i ? null : i))}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#E6E2D8] bg-white px-5 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[1100px]">
          <p className="text-[12px] font-kraftig tracking-[0.06em] text-[#8A857C] uppercase">
            {L === "fr" ? "Autres comparaisons" : "Other comparisons"}
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
            <li>
              <Link
                href="/compare"
                className="text-[15px] text-[#141414] underline-offset-[3px] hover:underline"
              >
                {L === "fr" ? "Toutes" : "All"}
              </Link>
            </li>
            {others.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/compare/${c.slug}`}
                  className="text-[15px] text-[#141414] underline-offset-[3px] hover:underline"
                >
                  vs {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <LandingGetStarted />
      <LandingFooter />
    </main>
  );
}
