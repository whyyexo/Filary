"use client";

import { ChevronDown } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";

import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

const FAQS = [
  {
    q: {
      en: "How much does it cost?",
      fr: "Combien ça coûte ?",
    },
    a: {
      en: "Free to start, with a 2% Filary platform fee, plus payment processor fees. No subscription. Plus ($19/month + 1%) lowers your Filary fee if you invoice more than about $1,900/month, and includes advanced market stats plus Filary Intelligence drafts.",
      fr: "Gratuit pour commencer, avec 2 % de frais Filary, plus les frais du prestataire de paiement, sans abonnement. Le forfait Plus (19 $/mois + 1 %) réduit vos frais Filary si vous facturez plus d’environ 1 900 $/mois, et inclut des stats de marché avancées ainsi que des brouillons Filary Intelligence.",
    },
  },
  {
    q: {
      en: "Do I have to use the storefront?",
      fr: "Dois-je utiliser la vitrine ?",
    },
    a: {
      en: "No. The storefront is optional. You can run clients, projects, invoices, and payments without ever turning it on.",
      fr: "Non. La vitrine est facultative. Vous pouvez gérer clients, projets, factures et paiements sans jamais l’activer.",
    },
  },
  {
    q: {
      en: "When do I get my money?",
      fr: "Quand est-ce que je reçois mon argent ?",
    },
    a: {
      en: "Standard payout in 2 to 3 business days, included. Instant Payment is optional (+1.5%) and available when your Stripe account supports it — typically about 30 minutes.",
      fr: "Versement standard en 2 à 3 jours ouvrables, inclus. Le paiement instantané est optionnel (+1,5 %) et disponible si votre compte Stripe le permet — en général environ 30 minutes.",
    },
  },
  {
    q: {
      en: "Is my banking info safe?",
      fr: "Mes informations bancaires sont-elles en sécurité ?",
    },
    a: {
      en: "Your payments go through Stripe, one of the most widely used processors in the world. Filary never has access to your bank credentials.",
      fr: "Vos paiements passent par Stripe, l’un des prestataires les plus utilisés au monde. Filary n’a jamais accès à vos identifiants bancaires.",
    },
  },
  {
    q: {
      en: "Does Filary work for my kind of business?",
      fr: "Filary convient-il à mon activité ?",
    },
    a: {
      en: "Filary is built for independents who invoice clients: designers, developers, photographers, consultants, writers, and more.",
      fr: "Filary est conçu pour les indépendants qui facturent des clients : designers, développeurs, photographes, consultants, rédacteurs, et d’autres encore.",
    },
  },
] as const;

function FaqRow({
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
            open && "rotate-180 text-[#3F3C38]"
          )}
          strokeWidth={2}
        />
      </button>
      <div ref={bodyRef} className="h-0 overflow-hidden opacity-0">
        <p className="pb-5 max-w-[640px] text-[14px] leading-6 text-[#6F6C66] sm:text-[15px] sm:leading-7">
          {answer}
        </p>
      </div>
    </div>
  );
}

export function LandingFaqSection() {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const sectionRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    if (!section) return;

    const bits = section.querySelectorAll("[data-faq-anim]");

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
        }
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
  }, []);

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="bg-white px-5 pt-14 pb-20 sm:px-6 sm:pt-16 sm:pb-24 md:pt-24 md:pb-32"
    >
      <div className="mx-auto grid max-w-[1100px] items-start gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28">
          <h2
            data-faq-anim
            className="font-leicht text-[clamp(1.7rem,6.2vw,3.25rem)] leading-[1.1] tracking-[-0.03em] text-[#141414] opacity-0"
          >
            {L === "fr" ? "Questions à propos de" : "Questions about"}{" "}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: PLUS_GRADIENT }}
            >
              Filary?
            </span>
          </h2>
          <p
            data-faq-anim
            className="mt-5 max-w-[360px] text-[14px] leading-6 text-[#6F6C66] opacity-0 sm:text-[15px] sm:leading-7"
          >
            {L === "fr" ? (
              <>
                Vous ne trouvez pas la réponse ?{" "}
                <a
                  href="/contact"
                  className="text-[#3F3C38] underline decoration-[#C8C3B6] underline-offset-[3px] transition-colors hover:text-[#141414] hover:decoration-[#141414]/40"
                >
                  Contactez-nous
                </a>
                . Pour un besoin business, écrivez à notre{" "}
                <a
                  href="/sales"
                  className="text-[#3F3C38] underline decoration-[#C8C3B6] underline-offset-[3px] transition-colors hover:text-[#141414] hover:decoration-[#141414]/40"
                >
                  équipe commerciale
                </a>
                .
              </>
            ) : (
              <>
                Can’t find the answer you need?{" "}
                <a
                  href="/contact"
                  className="text-[#3F3C38] underline decoration-[#C8C3B6] underline-offset-[3px] transition-colors hover:text-[#141414] hover:decoration-[#141414]/40"
                >
                  Contact us
                </a>
                . If it’s business, reach our{" "}
                <a
                  href="/sales"
                  className="text-[#3F3C38] underline decoration-[#C8C3B6] underline-offset-[3px] transition-colors hover:text-[#141414] hover:decoration-[#141414]/40"
                >
                  sales team
                </a>
                .
              </>
            )}
          </p>
        </div>

        <div>
          {FAQS.map((item, i) => (
            <div key={item.q.en} data-faq-anim className="opacity-0">
              <FaqRow
                question={item.q[L]}
                answer={item.a[L]}
                open={open === i}
                onToggle={() => setOpen((cur) => (cur === i ? null : i))}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
