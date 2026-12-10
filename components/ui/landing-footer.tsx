"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { LandingStatus } from "@/components/ui/landing-status";
import { COMPETITORS } from "@/lib/compare/competitors";
import { LEGAL_DOCUMENTS } from "@/lib/legal/documents";
import { usePanelLocale } from "@/lib/panel/panel-locale";

/** Short footer labels (full titles stay on /legal). */
const LEGAL_FOOTER_LABELS: Record<
  (typeof LEGAL_DOCUMENTS)[number]["slug"],
  { en: string; fr: string }
> = {
  terms: { en: "Terms", fr: "Conditions" },
  privacy: { en: "Privacy", fr: "Confidentialité" },
  refunds: { en: "Refunds", fr: "Remboursements" },
  billing: { en: "Billing", fr: "Facturation" },
  "seller-terms": { en: "Seller terms", fr: "Conditions vendeur" },
  "acceptable-use": { en: "Acceptable use", fr: "Utilisation acceptable" },
  cookies: { en: "Cookies", fr: "Témoins" },
  "intellectual-property": {
    en: "Intellectual property",
    fr: "Propriété intellectuelle",
  },
  dpa: { en: "DPA", fr: "Entente de données" },
  "ai-terms": { en: "AI terms", fr: "Conditions IA" },
  "ai-data": { en: "AI data", fr: "Données IA" },
  subprocessors: { en: "Subprocessors", fr: "Sous-traitants" },
  security: { en: "Security", fr: "Sécurité" },
};

const LEGAL_LINKS = [
  { href: "/legal", en: "Overview", fr: "Aperçu" },
  ...LEGAL_DOCUMENTS.map((doc) => ({
    href: `/legal/${doc.slug}`,
    en: LEGAL_FOOTER_LABELS[doc.slug].en,
    fr: LEGAL_FOOTER_LABELS[doc.slug].fr,
  })),
];

const COLUMNS = [
  {
    title: { en: "Product", fr: "Produit" },
    links: [
      { href: "/#explore-clients", en: "Clients", fr: "Clients" },
      { href: "/#explore-work", en: "Work", fr: "Projets" },
      { href: "/#explore-invoices", en: "Invoices", fr: "Factures" },
      { href: "/#explore-payments", en: "Payments", fr: "Paiements" },
      { href: "/#explore-storefront", en: "Storefront", fr: "Vitrine" },
      { href: "/#explore-stats", en: "Stats", fr: "Stats" },
      {
        href: "/#explore-ai",
        en: "Filary Intelligence",
        fr: "Filary Intelligence",
      },
    ],
  },
  {
    title: { en: "Resources", fr: "Ressources" },
    links: [
      { href: "/docs/introduction", en: "Docs", fr: "Docs" },
      { href: "/docs/transparency", en: "Transparency", fr: "Transparence" },
      { href: "/docs/fees", en: "Fees", fr: "Frais" },
      { href: "/docs/security", en: "Security", fr: "Sécurité" },
      { href: "/pricing", en: "Pricing", fr: "Tarifs" },
      { href: "/r/TEST-DEMO", en: "Demo", fr: "Demo" },
    ],
  },
  {
    title: { en: "Compare", fr: "Comparer" },
    links: [
      { href: "/compare", en: "All comparisons", fr: "Toutes les comparaisons" },
      ...COMPETITORS.map((c) => ({
        href: `/compare/${c.slug}`,
        en: `vs ${c.shortName}`,
        fr: `vs ${c.shortName}`,
      })),
    ],
  },
  {
    title: { en: "Company", fr: "Société" },
    links: [
      { href: "/about", en: "About", fr: "À propos" },
      { href: "/contact", en: "Contact", fr: "Contact" },
      { href: "/sales", en: "Sales", fr: "Commercial" },
      {
        href: "/careers",
        en: "Careers",
        fr: "Carrières",
      },
    ],
  },
  {
    title: { en: "Legal", fr: "Légal" },
    links: LEGAL_LINKS,
  },
] as const;

function SocialIcon({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      {children}
    </svg>
  );
}

const SOCIALS = [
  {
    href: "/ig",
    label: "Instagram",
    icon: (
      <SocialIcon className="size-4">
        <path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm10 1.8H7A2.2 2.2 0 0 0 4.8 7v10A2.2 2.2 0 0 0 7 19.2h10A2.2 2.2 0 0 0 19.2 17V7A2.2 2.2 0 0 0 17 4.8ZM12 8.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2Zm0 1.6A2.2 2.2 0 1 0 14.2 12 2.2 2.2 0 0 0 12 9.8Zm4.55-3.15a.95.95 0 1 1-.95.95.95.95 0 0 1 .95-.95Z" />
      </SocialIcon>
    ),
  },
  {
    href: "/x",
    label: "X",
    icon: (
      <SocialIcon className="size-4">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.833L1.254 2.25H8.08l4.253 5.622L18.244 2.25Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
      </SocialIcon>
    ),
  },
  {
    href: "/ds",
    label: "Discord",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        className="size-4"
        fill="currentColor"
        aria-hidden
      >
        <path d="M26.413,6.536c-1.971-.902-4.052-1.543-6.189-1.904-.292,.523-.557,1.061-.793,1.612-2.277-.343-4.592-.343-6.869,0-.236-.551-.5-1.089-.793-1.612-2.139,.365-4.221,1.006-6.194,1.909C1.658,12.336,.596,17.987,1.127,23.558h0c2.294,1.695,4.861,2.984,7.591,3.811,.615-.827,1.158-1.704,1.626-2.622-.888-.332-1.744-.741-2.56-1.222,.215-.156,.425-.316,.628-.472,4.806,2.26,10.37,2.26,15.177,0,.205,.168,.415,.328,.628,.472-.817,.483-1.676,.892-2.565,1.225,.467,.918,1.011,1.794,1.626,2.619,2.732-.824,5.301-2.112,7.596-3.808h0c.623-6.461-1.064-12.06-4.46-17.025Zm-15.396,13.596c-1.479,0-2.702-1.343-2.702-2.994s1.18-3.006,2.697-3.006,2.73,1.354,2.704,3.006-1.192,2.994-2.699,2.994Zm9.967,0c-1.482,0-2.699-1.343-2.699-2.994s1.18-3.006,2.699-3.006,2.723,1.354,2.697,3.006-1.189,2.994-2.697,2.994Z" />
      </svg>
    ),
  },
];

export function LandingFooter() {
  const { lang, setLang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const [langOpen, setLangOpen] = useState(false);

  return (
    <footer className="bg-white px-8 pt-16 pb-8 md:px-10 md:pt-20">
      <div className="mx-auto max-w-[1250px]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <Link href="/" className="inline-flex">
            <Image
              src="/filary-logo-black.png"
              alt="Filary"
              width={860}
              height={278}
              className="h-5 w-auto"
            />
          </Link>
          <LandingStatus
            lang={L}
            onlineLabel={L === "fr" ? "Tous les systèmes en ligne" : "All systems online"}
            degradedLabel={L === "fr" ? "Perturbation partielle" : "Partial disruption"}
          />
        </div>

        <div className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {COLUMNS.map((col) => (
            <div key={col.title.en}>
              <p className="text-[11px] font-kraftig tracking-[0.08em] text-[#8A857C] uppercase">
                {col.title[L]}
              </p>
              <ul className="mt-4 flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link.href + link.en}>
                    <Link
                      href={link.href}
                      className="text-[13px] text-[#6F6C66] transition-colors hover:text-[#141414]"
                    >
                      {link[L]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex items-center justify-between border-t border-[#E6E2D8] pt-5">
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-[12px] text-[#6F6C66] transition-colors hover:text-[#141414]"
            >
              {L.toUpperCase()}
              <ChevronDown className="size-3.5" strokeWidth={2} />
            </button>
            {langOpen ? (
              <div className="absolute bottom-full left-0 mb-2 min-w-[88px] overflow-hidden rounded-lg bg-white py-1">
                {(["en", "fr"] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setLang(id);
                      setLangOpen(false);
                    }}
                    className="block w-full px-3 py-1.5 text-left text-[12px] text-[#5C5954] hover:bg-[#F1EFEB] hover:text-[#141414]"
                  >
                    {id.toUpperCase()}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-4">
            {SOCIALS.map(({ href, label, icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="text-[#8A857C] transition-colors hover:text-[#141414]"
              >
                {icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
