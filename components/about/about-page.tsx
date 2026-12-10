"use client";

import Link from "next/link";

import { LandingFooter } from "@/components/ui/landing-footer";
import { LandingSiteHeader } from "@/components/ui/landing-site-header";
import { PressDepth } from "@/components/ui/press-depth";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export default function AboutPageClient() {
  const { lang } = usePanelLocale();
  const fr = lang === "fr";

  return (
    <main className="min-h-dvh bg-white text-[#141414]">
      <LandingSiteHeader />
      <article className="mx-auto max-w-[720px] px-5 pt-16 pb-24 sm:pt-24">
        <p className="text-[13px] tracking-[0.04em] text-[#737373] uppercase">
          {fr ? "À propos" : "About"}
        </p>
        <h1 className="mt-3 font-kraftig text-[36px] leading-[1.05] tracking-[-0.04em] sm:text-[44px]">
          {fr
            ? "Filary aide les indépendants à facturer et se faire payer."
            : "Filary helps freelancers invoice and get paid."}
        </h1>
        <div className="mt-8 space-y-5 text-[16px] leading-7 text-[#3F3F46]">
          <p>
            {fr
              ? "Filary est un espace de travail pour freelances, studios solo et petites équipes de services. Clients, projets, factures et paiements restent liés — sans empiler cinq outils."
              : "Filary is a workspace for freelancers, solo studios, and small service teams. Clients, projects, invoices, and payments stay linked — without stacking five tools."}
          </p>
          <p>
            {fr
              ? "Les encaissements passent par Stripe sur votre compte. Filary affiche ses frais avant l’envoi : 2 % sur Free, 1 % sur Plus, plus les frais carte du processeur."
              : "Charges go through Stripe on your account. Filary shows its fees before you send: 2% on Free, 1% on Plus, plus card processor fees."}
          </p>
          <p>
            {fr
              ? "Le produit est en bêta. On publie ce qui est vrai aujourd’hui — plans, frais, délais de versement — sur la page Transparence."
              : "The product is in beta. We publish what is true today — plans, fees, payout timing — on the Transparency page."}
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/docs/transparency">
            <PressDepth tone="secondary">{fr ? "Transparence" : "Transparency"}</PressDepth>
          </Link>
          <Link href="/pricing">
            <PressDepth tone="primary">{fr ? "Tarifs" : "Pricing"}</PressDepth>
          </Link>
          <Link href="/contact">
            <PressDepth tone="secondary">{fr ? "Contact" : "Contact"}</PressDepth>
          </Link>
        </div>
      </article>
      <LandingFooter />
    </main>
  );
}
