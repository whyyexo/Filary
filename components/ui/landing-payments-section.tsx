"use client";

import Link from "next/link";

import { PressDepth } from "@/components/ui/press-depth";
import { usePanelLocale } from "@/lib/panel/panel-locale";

const POINTS = [
  {
    en: "Card payments through Stripe on your account",
    fr: "Paiements par carte via Stripe sur votre compte",
  },
  {
    en: "Invoices and checkout links with fees shown first",
    fr: "Factures et liens de paiement avec frais affichés d’abord",
  },
  {
    en: "Currency follows your Stripe setup and client location",
    fr: "La devise suit votre configuration Stripe et le pays du client",
  },
] as const;

export function LandingPaymentsSection() {
  const { lang } = usePanelLocale();
  const fr = lang === "fr";

  return (
    <section
      id="payments-billing"
      className="scroll-mt-24 bg-[#F7F7F5] px-5 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto grid max-w-[1100px] gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
        <div>
          <p className="text-[12px] font-kraftig tracking-[0.06em] text-[#737373] uppercase">
            {fr ? "Paiements" : "Payments"}
          </p>
          <h2 className="mt-3 font-kraftig text-[clamp(1.75rem,4vw,2.6rem)] leading-[1.1] tracking-[-0.03em] text-[#141414]">
            {fr
              ? "Facturation et encaissement, sans surprise."
              : "Invoicing and payouts, without surprises."}
          </h2>
          <p className="mt-4 max-w-[480px] text-[15px] leading-7 text-[#525252]">
            {fr
              ? "Filary n’est pas votre banque. Stripe encaisse et verse. Filary affiche 2 % sur Free, 1 % sur Plus, avant l’envoi."
              : "Filary is not your bank. Stripe charges and pays out. Filary shows 2% on Free, 1% on Plus, before you send."}
          </p>
          <ul className="mt-6 space-y-3">
            {POINTS.map((point) => (
              <li
                key={point.en}
                className="flex items-start gap-3 text-[14px] leading-5 text-[#141414]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#141414]" />
                {fr ? point.fr : point.en}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/docs/fees">
              <PressDepth tone="secondary">
                {fr ? "Voir les frais" : "See fees"}
              </PressDepth>
            </Link>
            <Link href="/onboarding/payments">
              <PressDepth tone="primary">
                {fr ? "Configurer Stripe" : "Set up Stripe"}
              </PressDepth>
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-[22px] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.06] sm:p-8">
          <div className="rounded-[14px] bg-[#F4F4F4] px-4 py-3">
            <p className="text-[12px] text-[#737373]">
              {fr ? "Exemple de frais" : "Fee example"}
            </p>
            <p className="mt-1 font-kraftig text-[22px] tracking-[-0.02em] text-[#141414]">
              $1,000
            </p>
          </div>
          <dl className="mt-5 space-y-3 text-[14px]">
            <div className="flex justify-between gap-4">
              <dt className="text-[#737373]">
                {fr ? "Frais Filary (Free 2 %)" : "Filary fee (Free 2%)"}
              </dt>
              <dd className="font-kraftig text-[#141414]">−$20</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#737373]">
                {fr ? "Frais carte (Stripe)" : "Card fee (Stripe)"}
              </dt>
              <dd className="font-kraftig text-[#141414]">
                {fr ? "selon Stripe" : "per Stripe"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-[#EBEBEB] pt-3">
              <dt className="font-kraftig text-[#141414]">
                {fr ? "Vous recevez" : "You receive"}
              </dt>
              <dd className="font-kraftig text-[#1C8A5C]">
                {fr ? "le reste sur Stripe" : "the rest on Stripe"}
              </dd>
            </div>
          </dl>
          <p className="mt-5 text-[12px] leading-4 text-[#A3A3A3]">
            {fr
              ? "Les devises et délais exacts dépendent de Stripe et de votre compte."
              : "Exact currencies and timing depend on Stripe and your account."}
          </p>
        </div>
      </div>
    </section>
  );
}
