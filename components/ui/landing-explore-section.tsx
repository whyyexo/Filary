"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { authPageHref } from "@/lib/auth/public-url";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import {
  ExploreCapabilityStage,
  type CapabilityPreviewId,
} from "@/components/ui/landing-capability-previews";
import { SegmentedControl } from "@/components/ui/segmented-control";

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

const TABS = [
  {
    id: "clients",
    label: { en: "Clients", fr: "Clients" },
    points: [
      {
        title: {
          en: "One place for every client",
          fr: "Un seul endroit pour chaque client",
        },
        body: {
          en: "Keep contacts, details, projects and business information together.",
          fr: "Gardez contacts, détails, projets et infos business au même endroit.",
        },
      },
      {
        title: {
          en: "Full history, always connected",
          fr: "Historique complet, toujours connecté",
        },
        body: {
          en: "See every project, invoice, payment and interaction in one timeline.",
          fr: "Voir chaque projet, facture, paiement et interaction dans une seule timeline.",
        },
      },
      {
        title: {
          en: "Know who matters most",
          fr: "Savoir qui compte vraiment",
        },
        body: {
          en: "Understand client value, activity and outstanding payments at a glance.",
          fr: "Comprenez la valeur, l’activité et les impayés de chaque client d’un coup d’œil.",
        },
      },
    ],
  },
  {
    id: "work",
    label: { en: "Work", fr: "Projets" },
    points: [
      {
        title: {
          en: "Projects, without the chaos",
          fr: "Des projets, sans le chaos",
        },
        body: {
          en: "Keep every project organized from kickoff to delivery.",
          fr: "Gardez chaque projet organisé, du kickoff à la livraison.",
        },
      },
      {
        title: {
          en: "Tasks & deadlines in sync",
          fr: "Tâches et échéances synchronisées",
        },
        body: {
          en: "Know what’s due, what’s done and what needs your attention.",
          fr: "Sachez ce qui est dû, ce qui est fait et ce qui demande votre attention.",
        },
      },
      {
        title: {
          en: "Know what happens next",
          fr: "Savoir ce qui arrive ensuite",
        },
        body: {
          en: "Stay focused with a clear view of your upcoming work and priorities.",
          fr: "Restez concentré avec une vue claire de votre travail à venir et de vos priorités.",
        },
      },
    ],
  },
  {
    id: "invoices",
    label: { en: "Invoices", fr: "Factures" },
    points: [
      {
        title: {
          en: "Create & send in seconds",
          fr: "Créer et envoyer en quelques secondes",
        },
        body: {
          en: "Turn your work into a professional invoice without starting from scratch.",
          fr: "Transformez votre travail en facture pro, sans repartir de zéro.",
        },
      },
      {
        title: {
          en: "Track every invoice",
          fr: "Suivre chaque facture",
        },
        body: {
          en: "See what’s been sent, viewed, paid or is still outstanding.",
          fr: "Voir ce qui a été envoyé, consulté, payé ou reste en attente.",
        },
      },
      {
        title: {
          en: "Never lose sight of unpaid work",
          fr: "Ne perdez jamais de vue le travail non payé",
        },
        body: {
          en: "Know exactly what you’re owed and when it’s due.",
          fr: "Sachez exactement ce qu’on vous doit et quand c’est dû.",
        },
      },
    ],
  },
  {
    id: "payments",
    label: { en: "Payments", fr: "Paiements" },
    points: [
      {
        title: {
          en: "Get paid online",
          fr: "Soyez payé en ligne",
        },
        body: {
          en: "Let clients pay directly through a simple, professional experience.",
          fr: "Laissez vos clients payer directement, via une expérience simple et pro.",
        },
      },
      {
        title: {
          en: "Every transaction, clearly tracked",
          fr: "Chaque transaction, clairement suivie",
        },
        body: {
          en: "Payments stay connected to the right client, invoice and project.",
          fr: "Les paiements restent liés au bon client, à la bonne facture et au bon projet.",
        },
      },
      {
        title: {
          en: "Know where every dollar goes",
          fr: "Sachez où va chaque dollar",
        },
        body: {
          en: "See fees, refunds and payouts with a clear payment breakdown.",
          fr: "Voir frais, remboursements et versements avec une répartition claire.",
        },
      },
    ],
  },
  {
    id: "storefront",
    label: { en: "Storefront", fr: "Vitrine" },
    points: [
      {
        title: {
          en: "Your services, ready to sell",
          fr: "Vos services, prêts à vendre",
        },
        body: {
          en: "Turn the services you already offer into a simple online storefront.",
          fr: "Transformez les services que vous offrez déjà en une vitrine en ligne simple.",
        },
      },
      {
        title: {
          en: "One link to share anywhere",
          fr: "Un seul lien à partager partout",
        },
        body: {
          en: "Give potential clients one place to discover and purchase your services.",
          fr: "Offrez aux prospects un seul endroit pour découvrir et acheter vos services.",
        },
      },
      {
        title: {
          en: "Turn interest into business",
          fr: "Transformer l’intérêt en business",
        },
        body: {
          en: "Move new customers directly from discovery to payment and work.",
          fr: "Passez directement de la découverte au paiement, puis au travail.",
        },
      },
    ],
  },
  {
    id: "stats",
    label: { en: "Stats", fr: "Stats" },
    points: [
      {
        title: {
          en: "See how your business performs",
          fr: "Voir la performance de votre business",
        },
        body: {
          en: "Track revenue, payments, clients and work from one clear dashboard.",
          fr: "Suivez revenus, paiements, clients et projets depuis un seul tableau de bord.",
        },
      },
      {
        title: {
          en: "Understand where revenue comes from",
          fr: "Comprendre d’où viennent vos revenus",
        },
        body: {
          en: "See which clients, services and projects are driving your business.",
          fr: "Voir quels clients, services et projets font avancer votre business.",
        },
      },
      {
        title: {
          en: "Know what’s changing — and why",
          fr: "Savoir ce qui change — et pourquoi",
        },
        body: {
          en: "See which clients and services drive revenue, period over period.",
          fr: "Voyez quels clients et services portent le chiffre d’affaires, période après période.",
        },
      },
    ],
  },
  {
    id: "ai",
    label: { en: "Filary Intelligence", fr: "Filary Intelligence" },
    points: [
      {
        title: {
          en: "Drafts from your Filary records",
          fr: "Des brouillons basés sur vos dossiers Filary",
        },
        body: {
          en: "Filary uses the clients, work, and money already in your workspace.",
          fr: "Filary s’appuie sur les clients, projets et paiements déjà dans votre espace.",
        },
      },
      {
        title: {
          en: "Spot what needs attention",
          fr: "Repérer ce qui demande votre attention",
        },
        body: {
          en: "Flags overdue payments, deadlines, and open balances.",
          fr: "Signale les impayés, les échéances et les soldes ouverts.",
        },
      },
      {
        title: {
          en: "You review before anything is sent",
          fr: "Vous relisez avant tout envoi",
        },
        body: {
          en: "Drafts explanations and follow-ups you can edit or discard in Filary.",
          fr: "Propose des explications et relances que vous pouvez modifier ou ignorer dans Filary.",
        },
      },
    ],
  },
] as const;

type TabId = (typeof TABS)[number]["id"];

function tabFromHash(hash: string): TabId | null {
  const raw = hash.replace(/^#/, "");
  if (!raw.startsWith("explore")) return null;
  if (raw === "explore") return "clients";
  const id = raw.replace(/^explore-/, "") as TabId;
  return TABS.some((t) => t.id === id) ? id : null;
}

export function LandingExploreSection() {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const [active, setActive] = useState<TabId>("clients");
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const pendingId = useRef<TabId | null>(null);
  const tab = TABS.find((t) => t.id === active) ?? TABS[0];

  useEffect(() => {
    const applyHash = () => {
      const next = tabFromHash(window.location.hash);
      if (next) setActive(next);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  const nodes = () => {
    const root = contentRef.current;
    if (!root) {
      return {
        points: [] as Element[],
        image: null as Element | null,
        cta: null as Element | null,
      };
    }
    return {
      points: Array.from(root.querySelectorAll("[data-explore-point]")),
      image: root.querySelector("[data-explore-image]"),
      cta: root.querySelector("[data-explore-cta]"),
    };
  };

  const playContentIn = () => {
    const { points, image, cta } = nodes();
    if (points.length) {
      gsap.fromTo(
        points,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.08,
          ease: "power3.out",
          overwrite: true,
        }
      );
    }
    if (cta) {
      gsap.fromTo(
        cta,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: "power3.out",
          delay: 0.28,
          overwrite: true,
        }
      );
    }
    if (image) {
      gsap.fromTo(
        image,
        { opacity: 0, y: 18, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          ease: "power3.out",
          delay: 0.05,
          overwrite: true,
        }
      );
    }
  };

  const playSectionIn = () => {
    const title = sectionRef.current?.querySelector("[data-explore-title]");
    const tabs = sectionRef.current?.querySelector("[data-explore-tabs]");
    if (title) {
      gsap.fromTo(
        title,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power3.out", overwrite: true }
      );
    }
    if (tabs) {
      gsap.fromTo(
        tabs,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.65,
          delay: 0.1,
          ease: "power3.out",
          overwrite: true,
          onComplete: () => gsap.set(tabs, { clearProps: "transform" }),
        }
      );
    }
    playContentIn();
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const title = section.querySelector("[data-explore-title]");
      const tabs = section.querySelector("[data-explore-tabs]");
      const { points, image, cta } = nodes();
      if (title) gsap.set(title, { opacity: 0, y: 24 });
      if (tabs) gsap.set(tabs, { opacity: 0 });
      if (points.length) gsap.set(points, { opacity: 0, y: 16 });
      if (cta) gsap.set(cta, { opacity: 0, y: 12 });
      if (image) gsap.set(image, { opacity: 0, y: 18, scale: 0.985 });

      ScrollTrigger.create({
        trigger: section,
        start: "top 85%",
        once: true,
        onEnter: playSectionIn,
      });
    }, section);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!pendingId.current) return;
    pendingId.current = null;
    playContentIn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const selectTab = (id: TabId) => {
    if (id === active) return;
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#explore-${id}`);
    }
    const { points, image, cta } = nodes();
    pendingId.current = id;
    if (points.length) {
      gsap.to(points, {
        opacity: 0,
        y: -10,
        duration: 0.2,
        stagger: 0.04,
        ease: "power2.in",
      });
    }
    if (cta) {
      gsap.to(cta, { opacity: 0, y: -8, duration: 0.18, ease: "power2.in" });
    }
    if (image) {
      gsap.to(image, {
        opacity: 0,
        y: -12,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => setActive(id),
      });
    } else {
      setActive(id);
    }
  };

  return (
    <section
      id="explore"
      ref={sectionRef}
      className="relative scroll-mt-24 bg-white px-5 pt-14 pb-24 sm:px-6 sm:pt-16 sm:pb-32 md:pt-20 md:pb-40"
    >
      {TABS.map((item) => (
        <span
          key={item.id}
          id={item.id === "ai" ? "explore-ai-tab" : `explore-${item.id}`}
          className="pointer-events-none absolute top-0 left-0 h-0 w-0 scroll-mt-24"
          aria-hidden
        />
      ))}
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col items-center text-center">
          <h2
            data-explore-title
            className="font-leicht text-[clamp(1.85rem,6.8vw,4rem)] leading-[1.08] tracking-[-0.03em] text-[#141414] opacity-0"
          >
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: PLUS_GRADIENT }}
            >
              {L === "fr" ? "Explorer" : "Explore"}
            </span>{" "}
            Filary
          </h2>

          <div
            data-explore-tabs
            className="relative mt-6 w-full max-w-full opacity-0 sm:mt-8 sm:w-auto"
          >
            <SegmentedControl
              className="landing-tabs"
              size="sm"
              options={TABS.map((item) => ({
                id: item.id,
                label: item.label[L],
              }))}
              value={active}
              onChange={selectTab}
            />
          </div>
        </div>

        <div
          ref={contentRef}
          className="mt-16 grid items-center gap-12 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16"
        >
          <div>
            <ul className="flex flex-col gap-9">
              {tab.points.map((point, i) => (
                <li
                  key={`${tab.id}-${i}`}
                  data-explore-point
                  className="flex gap-4 text-left"
                >
                  <span
                    aria-hidden
                    className="mt-1.5 size-5 shrink-0 rounded-full border border-[#C8C3B6] bg-transparent"
                  />
                  <div>
                    <p className="font-kraftig text-[17px] tracking-[-0.02em] text-[#141414] sm:text-[19px]">
                      {point.title[L]}
                    </p>
                    <p className="mt-1.5 max-w-[380px] text-[14px] leading-6 text-[#6F6C66] sm:text-[15px] sm:leading-7">
                      {point.body[L]}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <span data-explore-cta className="mt-8 inline-flex opacity-0">
              <Link
                href={authPageHref()}
                className="inline-flex items-center gap-1 text-[15px] text-[#141414] underline decoration-[#C8C3B6] underline-offset-[3px] transition-colors hover:decoration-[#141414]"
              >
                {L === "fr" ? "Commencer" : "Get started"}
                <ArrowUpRight className="size-4 shrink-0" strokeWidth={2} />
              </Link>
            </span>
          </div>

          <div data-explore-image className="relative isolate w-full">
            <ExploreCapabilityStage
              key={active}
              id={active as CapabilityPreviewId}
              lang={L}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
