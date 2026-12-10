"use client";

import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { GlassIcon } from "@/components/panel/glass-icon";
import { usePanelLocale } from "@/lib/panel/panel-locale";

const VALUES = [
  {
    id: "fast",
    image: "/landing/values/ink-fast.png",
    title: { en: "Fast", fr: "Rapide" },
    body: {
      en: "Standard payout in 2–3 business days. Instant Payment in about 30 minutes when your Stripe account supports it.",
      fr: "Versement standard en 2–3 jours ouvrables. Paiement instantané en environ 30 minutes si votre compte Stripe le permet.",
    },
  },
  {
    id: "connected",
    image: "/landing/values/ink-connected.png",
    title: { en: "Connected", fr: "Connecté" },
    body: {
      en: "Clients, invoices, projects, and payments update in one workspace. No re-entering data between tools.",
      fr: "Clients, factures, projets et paiements se mettent à jour dans un seul espace. Aucune ressaisie entre vos outils.",
    },
  },
  {
    id: "secure",
    image: "/landing/values/ink-secure.png",
    title: { en: "Secure", fr: "Sécurisé" },
    body: {
      en: "Payments run through Stripe. Filary never sees your bank credentials.",
      fr: "Vos paiements passent par Stripe. Filary n’a jamais accès à vos identifiants bancaires.",
    },
  },
  {
    id: "transparent",
    image: "/landing/values/ink-eye.png",
    title: { en: "Transparent", fr: "Transparent" },
    body: {
      en: "See your fees before you send an invoice. No surprise on your payout.",
      fr: "Voyez vos frais avant d’envoyer une facture. Aucune surprise sur votre versement.",
    },
    link: {
      href: "/docs/transparency",
      en: "See our transparency page",
      fr: "Voir notre page transparence",
    },
  },
] as const;

export function LandingValuesSection() {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const items = itemRefs.current.filter(Boolean);
    const section = sectionRef.current;
    if (!items.length || !section) return;

    const playIn = () => {
      gsap.fromTo(
        items,
        { opacity: 0, y: 48 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",
          overwrite: true,
        }
      );
    };

    const reset = () => {
      gsap.set(items, { opacity: 0, y: 48 });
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
      id="values"
      ref={sectionRef}
      className="bg-white px-5 pt-20 pb-24 sm:px-6 sm:pt-28 sm:pb-32 md:pt-36 md:pb-40"
    >
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-16 sm:grid-cols-2 sm:gap-14 lg:grid-cols-4 lg:gap-10">
        {VALUES.map((item, index) => (
          <div
            key={item.id}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            className="flex flex-col items-center text-center opacity-0"
          >
            <GlassIcon src={item.image} size={168} className="mb-8 opacity-100 sm:mb-9" />
            <h3 className="font-kraftig text-[22px] tracking-[-0.02em] text-[#141414] sm:text-[24px]">
              {item.title[L]}
            </h3>
            <p className="mt-3 max-w-[280px] text-[15px] leading-6 text-[#6F6C66] sm:text-[16px] sm:leading-7">
              {item.body[L]}
            </p>
            {"link" in item && item.link ? (
              <Link
                href={item.link.href}
                className="mt-4 inline-flex items-center gap-1 text-[15px] text-[#8A857C] underline decoration-[#C8C3B6] underline-offset-[3px] transition-colors hover:text-[#141414] hover:decoration-[#141414]/40"
              >
                {item.link[L]}
                <ArrowUpRight className="size-4 shrink-0" strokeWidth={2} />
              </Link>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
