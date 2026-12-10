"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, HelpCircle, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";

import { isDemoGuestToken } from "@/lib/auth/demo-guest";
import { authPageHref } from "@/lib/auth/public-url";
import { readSession } from "@/lib/auth/session";
import { usePanelLocale, type PanelLang } from "@/lib/panel/panel-locale";
import { writeWorkspacePlan } from "@/lib/panel/workspace-plan";
import { trackHelios } from "@/lib/helios/track";
import { createAuthedSupabase } from "@/lib/supabase/browser";
import { KivoButton } from "@/components/ui/kivo-button";
import { cn } from "@/lib/utils";

type BillingCycle = "monthly" | "annual";

type Plan = {
  id: string;
  name: string;
  headline: string;
  description: string;
  isFree: boolean;
  monthlyPrice: number;
  annualPrice: number;
  monthlyDetail: string;
  annualDetail: string;
  feeLabel: string;
  includes: string[];
  href: string;
};

const ANNUAL_SAVE_PERCENT = 15;

function pricingCopy(lang: PanelLang) {
  return lang === "fr" ? PRICING_FR : PRICING_EN;
}

const PRICING_EN = {
  title: "Simple pricing.",
  titleLine2: "More business.",
  subtitle: "Free to run your business. Plus when you want to grow it.",
  monthly: "Monthly",
  annual: "Annual",
  perTransaction: "Filary fees",
  alreadyUsing: "Already using",
  upgrade: "Upgrade to Plus",
  connectStripe: "Connect Stripe",
  managePlus: "Manage Plus",
  working: "One moment...",
  checkoutSuccess: "Plus is active. Connect Stripe so client payments can reach you.",
  connectReady: "Stripe is connected. Plus payouts can go to your account.",
  checkoutCancel: "Checkout was canceled.",
  connectRefresh: "Stripe still needs a few details. Continue the connection.",
  billingUnconfigured: "Plus billing is not configured yet.",
  billingError: "The payment could not start. Try again.",
  needPlus: "Do I need Plus yet?",
  close: "Close pricing",
  helpNav: "Pricing help",
  contact: "Contact",
  talkSales: "Talk to sales",
  transparency: "Transparency",
  annualHintBefore: "That’s about",
  annualHintAfter: `per month (save ${ANNUAL_SAVE_PERCENT}% vs monthly).`,
  modal: {
    close: "Close",
    closeDialog: "Close dialog",
    title: "Is Plus worth it for you?",
    titleBefore: "Is",
    titleAfter: "worth it for you?",
    kicker: "Your plan",
    lead: "Plus makes more sense as your business grows. Here’s when to consider upgrading.",
    calculatorLabel: "Monthly payments through Filary",
    calculatorEmpty: "Enter a monthly volume to see if the lower Filary fee covers Plus.",
    calculatorSaveBefore: "The 1% lower fee saves",
    calculatorSaveAfter: "a month.",
    calculatorCovers: "That offsets the $19 Plus subscription.",
    calculatorAheadBefore: "After the $19 subscription, Plus is about",
    calculatorAheadAfter: "cheaper.",
    calculatorBehindBefore: "Plus would still cost about",
    calculatorBehindAfter: "more than Free.",
    points: [
      {
        title: "You want to sell directly",
        body: "Create a personal storefront where clients can discover and purchase your services.",
      },
      {
        title: "You want deeper insights",
        body: "See advanced analytics for revenue, clients, and work.",
      },
    ],
    stillEarly:
      "Not there yet? Stay on Free. You can run your core business without a monthly subscription.",
    stayFree: "Stay on Free",
    upgrade: "Upgrade to Plus",
  },
  faq: {
    title: "A few details",
    items: [
      {
        q: "What counts as a transaction?",
        a: "Only payments processed through Filary. Payments you record as paid externally aren’t charged a Filary platform fee.",
      },
      {
        q: "Are payment processing fees included?",
        a: "The 2% and 1% are Filary’s platform fees on payments processed through Filary. Card processing is handled by Stripe, and fees are shown before you send. Instant Payment is optional and adds 1.5%.",
      },
      {
        q: "Can I use Filary without Filary Plus?",
        a: "Yes. Free includes the core tools to manage clients, projects, invoices, and payments.",
      },
      {
        q: "When does Plus make sense?",
        a: "For businesses that want a storefront, advanced tools, or process enough payments to benefit from the lower Filary fee.",
      },
    ],
  },
  free: {
    name: "Free",
    headline: "Run your business",
    description:
      "Clients, projects, invoices, and payments to operate day to day.",
    monthlyDetail: "no subscription",
    annualDetail: "no subscription",
    includes: [
      "Clients & projects",
      "Invoices & online payments",
      "Tasks & deadlines",
      "Up to 100 files",
      "Core business insights",
      "Unlimited clients & projects",
      "2% Filary fee",
    ],
  },
  plus: {
    name: "Filary Plus",
    headline: "Grow your business",
    description:
      "Sell more, understand more, and grow with a storefront and advanced tools.",
    monthlyDetail: "per month",
    annualDetail: "per year",
    includes: [
      "Everything in Free",
      "Up to 5,000 files",
      "Lower Filary fee",
      "Personal storefront",
      "Advanced business analytics",
      "Filary Intelligence",
      "Custom branding",
    ],
  },
} as const;

const PRICING_FR = {
  title: "Des tarifs simples.",
  titleLine2: "Plus d’activité.",
  subtitle:
    "Gratuit pour gérer votre activité. Plus quand vous voulez la faire grandir.",
  monthly: "Mensuel",
  annual: "Annuel",
  perTransaction: "frais Filary",
  alreadyUsing: "Déjà en cours",
  upgrade: "Passer à Plus",
  connectStripe: "Connecter Stripe",
  managePlus: "Gérer Plus",
  working: "Un instant…",
  checkoutSuccess: "Plus est actif. Connectez Stripe pour recevoir les paiements.",
  connectReady: "Stripe est connecté. Les versements Plus peuvent arriver sur votre compte.",
  checkoutCancel: "Paiement annulé.",
  connectRefresh: "Stripe a encore besoin de quelques informations. Reprenez la connexion.",
  billingUnconfigured: "La facturation Plus n’est pas encore configurée.",
  billingError: "Le paiement n’a pas pu démarrer. Réessayez.",
  needPlus: "Ai-je besoin de Plus ?",
  close: "Fermer les tarifs",
  helpNav: "Aide tarifs",
  contact: "Contact",
  talkSales: "Parler à l’équipe commerciale",
  transparency: "Transparence",
  annualHintBefore: "Soit environ",
  annualHintAfter: `par mois (économisez ${ANNUAL_SAVE_PERCENT} % par rapport au mensuel).`,
  modal: {
    close: "Fermer",
    closeDialog: "Fermer la fenêtre",
    title: "Plus en vaut-il la peine pour vous ?",
    titleBefore: "",
    titleAfter: "en vaut-il la peine pour vous ?",
    kicker: "Votre forfait",
    lead: "Plus a plus de sens à mesure que votre activité grandit. Voici quand envisager de passer à Plus.",
    calculatorLabel: "Paiements mensuels traités via Filary",
    calculatorEmpty: "Entrez un volume mensuel pour voir si le taux plus bas de Filary couvre Plus.",
    calculatorSaveBefore: "Le taux plus bas de 1 % économise",
    calculatorSaveAfter: "par mois.",
    calculatorCovers: "Cela compense l’abonnement Plus de 19 $.",
    calculatorAheadBefore: "Après l’abonnement de 19 $, Plus est environ",
    calculatorAheadAfter: "moins cher.",
    calculatorBehindBefore: "Plus coûterait encore environ",
    calculatorBehindAfter: "de plus que Gratuit.",
    points: [
      {
        title: "Vous voulez vendre directement",
        body: "Créez une vitrine personnelle où les clients peuvent découvrir et acheter vos services.",
      },
      {
        title: "Vous voulez des analyses plus précises",
        body: "Consultez des stats avancées sur revenus, clients et projets.",
      },
    ],
    stillEarly:
      "Pas encore là ? Restez sur Gratuit. Vous pouvez gérer votre activité essentielle sans abonnement mensuel.",
    stayFree: "Rester sur Gratuit",
    upgrade: "Passer à Plus",
  },
  faq: {
    title: "Quelques précisions",
    items: [
      {
        q: "Qu’est-ce qui compte comme une transaction ?",
        a: "Uniquement les paiements traités via Filary. Les paiements que vous enregistrez comme payés en dehors de la plateforme ne sont pas soumis aux frais Filary.",
      },
      {
        q: "Les frais de traitement des paiements sont-ils inclus ?",
        a: "Les 2 % et 1 % sont les frais de plateforme Filary sur les paiements traités via Filary. Le traitement des cartes passe par Stripe, et les frais s’affichent avant l’envoi. Le paiement instantané est facultatif et ajoute 1,5 %.",
      },
      {
        q: "Puis-je utiliser Filary sans Filary Plus ?",
        a: "Oui. Gratuit inclut les outils essentiels pour gérer clients, projets, factures et paiements.",
      },
      {
        q: "Quand Plus a-t-il du sens ?",
        a: "Pour les activités qui veulent une vitrine, des outils avancés, ou qui traitent assez de paiements pour bénéficier du taux Filary plus bas.",
      },
    ],
  },
  free: {
    name: "Gratuit",
    headline: "Gérez votre activité",
    description:
      "Clients, projets, factures et paiements pour le quotidien.",
    monthlyDetail: "sans abonnement",
    annualDetail: "sans abonnement",
    includes: [
      "Clients et projets",
      "Factures et paiements en ligne",
      "Tâches et échéances",
      "Jusqu’à 100 fichiers",
      "Indicateurs essentiels",
      "Clients et projets illimités",
      "2 % de frais Filary",
    ],
  },
  plus: {
    name: "Filary Plus",
    headline: "Développez votre activité",
    description:
      "Vendez plus, comprenez plus, et grandissez avec une vitrine et des outils avancés.",
    monthlyDetail: "par mois",
    annualDetail: "par an",
    includes: [
      "Tout ce qu’il y a dans Gratuit",
      "Jusqu’à 5 000 fichiers",
      "Frais Filary plus bas",
      "Vitrine personnelle",
      "Analyses business avancées",
      "Filary Intelligence",
      "Identité visuelle personnalisée",
    ],
  },
} as const;

function plansFor(lang: PanelLang): { free: Plan; plus: Plan } {
  const copy = pricingCopy(lang);
  return {
    free: {
      id: "free",
      name: copy.free.name,
      headline: copy.free.headline,
      description: copy.free.description,
      isFree: true,
      monthlyPrice: 0,
      annualPrice: 0,
      monthlyDetail: copy.free.monthlyDetail,
      annualDetail: copy.free.annualDetail,
      feeLabel: lang === "fr" ? "2 %" : "2%",
      href: "#current-plan",
      includes: [...copy.free.includes],
    },
    plus: {
      id: "plus",
      name: copy.plus.name,
      headline: copy.plus.headline,
      description: copy.plus.description,
      isFree: false,
      monthlyPrice: 19,
      annualPrice: 190,
      monthlyDetail: copy.plus.monthlyDetail,
      annualDetail: copy.plus.annualDetail,
      feeLabel: lang === "fr" ? "1 %" : "1%",
      href: "#manage-plus",
      includes: [...copy.plus.includes],
    },
  };
}

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

const PRICE_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
};

const MENU_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 28,
};

function PlanBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      Filary
      <span
        className="rounded-md px-1.5 py-0.5 text-[11px] font-kraftig tracking-[0.04em] text-white uppercase"
        style={{ background: PLUS_GRADIENT }}
      >
        {label}
      </span>
    </span>
  );
}

function FeeBadge({ label }: { label: string }) {
  return (
    <span
      className="rounded-md px-1.5 py-0.5 text-[11px] font-kraftig tracking-[0.04em] text-white uppercase"
      style={{ background: PLUS_GRADIENT }}
    >
      {label}
    </span>
  );
}

function SaveBadge({ compact }: { compact?: boolean }) {
  return (
    <span
      className={cn(
        "rounded-md font-kraftig tracking-[0.04em] text-white uppercase",
        compact
          ? "px-1 py-px text-[9px] leading-none"
          : "px-1.5 py-0.5 text-[10px]"
      )}
      style={{ background: PLUS_GRADIENT }}
    >
      −{ANNUAL_SAVE_PERCENT}%
    </span>
  );
}

function BillingSlider({
  billing,
  onChange,
  monthlyLabel,
  annualLabel,
}: {
  billing: BillingCycle;
  onChange: (billing: BillingCycle) => void;
  monthlyLabel: string;
  annualLabel: string;
}) {
  const reactId = useId();
  const pillId = `pricing-billing-pill-${reactId}`;

  return (
    <div
      className="relative isolate inline-flex overflow-hidden rounded-full bg-white p-0.5"
      onClick={(e) => e.stopPropagation()}
    >
      {(
        [
          { id: "monthly" as const, label: monthlyLabel },
          { id: "annual" as const, label: annualLabel },
        ] as const
      ).map((option) => {
        const selected = billing === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={cn(
              "relative z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition-colors",
              selected
                ? "font-kraftig text-[#141414]"
                : "text-[#8A857C] hover:text-[#141414]"
            )}
          >
            {selected ? (
              <motion.span
                layoutId={pillId}
                className="absolute inset-0 -z-10 rounded-full bg-[#F2F2F2]"
                transition={PRICE_SPRING}
              />
            ) : null}
            <span className="relative">{option.label}</span>
            {option.id === "annual" ? (
              <span className="relative">
                <SaveBadge compact />
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function AnimatedPrice({
  amount,
  detail,
  animate,
  lang,
}: {
  amount: number;
  detail: string;
  animate?: boolean;
  lang: PanelLang;
}) {
  const label = moneyLabel(lang, amount);
  const priceClass =
    "font-kraftig text-[40px] leading-none tracking-[-0.04em] text-[#141414]";

  if (!animate) {
    return (
      <div className="mt-7 flex items-baseline gap-2">
        <span className={priceClass}>{label}</span>
        <span className="text-[13px] text-[#6F6C66]">
          {detail}
        </span>
      </div>
    );
  }

  return (
    <div className="mt-7 flex items-baseline gap-2">
      <span className="relative inline-block">
        <span aria-hidden className={cn(priceClass, "invisible")}>
          {label}
        </span>
        <AnimatePresence initial={false}>
          <motion.span
            key={label}
            initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
            transition={PRICE_SPRING}
            className={cn(priceClass, "absolute top-0 left-0")}
          >
            {label}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="text-[13px] text-[#6F6C66]">{detail}</span>
    </div>
  );
}

const PLUS_MONTHLY = 19;
const FEE_DELTA = 0.01;

function formatMoney(lang: PanelLang, amount: number) {
  const rounded = Math.round(amount);
  if (lang === "fr") {
    return `${rounded.toLocaleString("fr-FR")} $`;
  }
  return `$${rounded.toLocaleString("en-US")}`;
}

function PlusWorthCalculator({ lang }: { lang: PanelLang }) {
  const ui = pricingCopy(lang).modal;
  const [digits, setDigits] = useState("1900");
  const volume = Math.max(0, Number.parseInt(digits, 10) || 0);
  const feeSave = volume * FEE_DELTA;
  const net = feeSave - PLUS_MONTHLY;
  const covers = Math.abs(net) < 0.5;

  return (
    <div className="rounded-[14px] bg-[var(--panel-elevated)] px-4 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor="plus-volume"
          className="min-w-0 font-kraftig text-[13px] text-[var(--panel-text)]"
        >
          {ui.calculatorLabel}
        </label>
        <div className="flex h-9 w-[132px] shrink-0 items-center gap-1 rounded-full bg-[var(--panel-card)] px-3">
          {lang !== "fr" ? (
            <span className="text-[12px] text-[var(--panel-text-muted)]">$</span>
          ) : null}
          <input
            id="plus-volume"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={digits}
            onChange={(event) =>
              setDigits(event.target.value.replace(/[^\d]/g, "").slice(0, 7))
            }
            className="h-full min-w-0 flex-1 bg-transparent text-right text-[14px] font-kraftig text-[var(--panel-text)] outline-none"
          />
          {lang === "fr" ? (
            <span className="text-[12px] text-[var(--panel-text-muted)]">$</span>
          ) : null}
        </div>
      </div>
      <p className="mt-2.5 text-[12px] leading-5 text-[var(--panel-text-muted)]">
        {volume <= 0 ? (
          ui.calculatorEmpty
        ) : (
          <>
            {ui.calculatorSaveBefore}{" "}
            <span className="font-kraftig text-[var(--panel-text)]">
              {formatMoney(lang, feeSave)}
            </span>{" "}
            {ui.calculatorSaveAfter}{" "}
            {covers ? (
              ui.calculatorCovers
            ) : net > 0 ? (
              <>
                {ui.calculatorAheadBefore}{" "}
                <span className="font-kraftig text-[var(--panel-text)]">
                  {formatMoney(lang, net)}
                </span>{" "}
                {ui.calculatorAheadAfter}
              </>
            ) : (
              <>
                {ui.calculatorBehindBefore}{" "}
                <span className="font-kraftig text-[var(--panel-text)]">
                  {formatMoney(lang, Math.abs(net))}
                </span>{" "}
                {ui.calculatorBehindAfter}
              </>
            )}
          </>
        )}
      </p>
    </div>
  );
}

function PricingFaq() {
  const { lang } = usePanelLocale();
  const faq = pricingCopy(lang).faq;
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mx-auto mt-10 w-full max-w-3xl">
      <h2 className="text-center text-[12px] font-kraftig tracking-[0.06em] text-[#8A857C] uppercase">
        {faq.title}
      </h2>
      <div className="mt-3">
        {faq.items.map((item, index) => {
          const isOpen = open === index;
          return (
            <div key={item.q} className="border-b border-[#EBEBEB]">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen((cur) => (cur === index ? null : index))}
                className="flex w-full items-center justify-between gap-4 py-3.5 text-left"
              >
                <span className="font-kraftig text-[13px] tracking-[-0.01em] text-[#141414]">
                  {item.q}
                </span>
                <ChevronDown
                  className={cn(
                    "size-3.5 shrink-0 text-[#8A857C] transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                  strokeWidth={1.75}
                />
              </button>
              {isOpen ? (
                <p className="pb-3.5 text-[12px] leading-5 text-[#6F6C66]">
                  {item.a}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function PlusNeedModal({
  onClose,
  onUpgrade,
}: {
  onClose: () => void;
  onUpgrade: () => void;
}) {
  const { lang } = usePanelLocale();
  const ui = pricingCopy(lang).modal;
  const titleId = useId();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div className="marketing-dark fixed inset-0 z-[320] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <motion.button
        type="button"
        aria-label={ui.close}
        className="absolute inset-0 bg-black/45"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={MENU_SPRING}
        className="relative z-10 flex max-h-[min(92dvh,720px)] w-full flex-col overflow-hidden rounded-t-[18px] bg-[var(--panel-card)] shadow-[var(--panel-menu-shadow)] sm:max-w-[520px] sm:rounded-[18px]"
      >
        <div className="relative h-[148px] shrink-0 overflow-hidden sm:h-[168px]">
          <div
            className="absolute inset-0"
            style={{ background: PLUS_GRADIENT }}
            aria-hidden
          />
          <Image
            src="/pricing/plus-scaling-banner-v3.png"
            alt=""
            fill
            priority
            className="object-cover object-center"
            sizes="520px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--panel-card)] via-transparent to-black/10" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/50"
            aria-label={ui.closeDialog}
          >
            <X className="size-3.5" strokeWidth={2} />
          </button>
        </div>

        <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-5">
          <p className="text-[11px] font-kraftig tracking-[0.08em] text-[var(--panel-text-muted)] uppercase">
            {ui.kicker}
          </p>
          <h2
            id={titleId}
            className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-kraftig text-[22px] leading-tight tracking-[-0.03em] text-[var(--panel-text)]"
          >
            {ui.titleBefore ? <span>{ui.titleBefore}</span> : null}
            <span
              className="relative top-px rounded-md px-1.5 py-0.5 text-[12px] font-kraftig tracking-[0.04em] text-white uppercase"
              style={{ background: PLUS_GRADIENT }}
            >
              Plus
            </span>
            <span>{ui.titleAfter}</span>
          </h2>
          <p className="mt-3 text-[14px] leading-6 text-[var(--panel-text-muted)]">
            {ui.lead}
          </p>

          <div className="mt-5">
            <PlusWorthCalculator lang={lang} />
          </div>

          <ul className="mt-2 divide-y divide-[var(--panel-border)]">
            {ui.points.map((item) => (
              <li key={item.title} className="py-3.5">
                <p className="font-kraftig text-[13px] text-[var(--panel-text)]">
                  {item.title}
                </p>
                <p className="mt-1 text-[12px] leading-5 text-[var(--panel-text-muted)]">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-1 text-[12px] leading-5 text-[var(--panel-text-muted)]">
            {ui.stillEarly}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <KivoButton type="button" variant="secondary" onClick={onClose} className="flex-1 sm:flex-none">
              {ui.stayFree}
            </KivoButton>
            <KivoButton
              type="button"
              className="flex-1 sm:flex-none"
              onClick={() => {
                onClose();
                onUpgrade();
              }}
            >
              {ui.upgrade}
            </KivoButton>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}

function moneyLabel(lang: PanelLang, amount: number) {
  return lang === "fr" ? `${amount} $` : `$${amount}`;
}

function PlanCard({
  plan,
  billing,
  onBillingChange,
  onOpenNeedHelp,
  actionLabel,
  busy,
  onAction,
}: {
  plan: Plan;
  billing: BillingCycle;
  onBillingChange: (billing: BillingCycle) => void;
  onOpenNeedHelp?: () => void;
  actionLabel?: string;
  busy?: boolean;
  onAction?: () => void;
}) {
  const { lang } = usePanelLocale();
  const copy = pricingCopy(lang);
  const isPlus = plan.id === "plus";
  const isAnnual = isPlus && billing === "annual";
  const amount = isPlus
    ? isAnnual
      ? plan.annualPrice
      : plan.monthlyPrice
    : plan.monthlyPrice;
  const priceDetail = isPlus
    ? isAnnual
      ? plan.annualDetail
      : plan.monthlyDetail
    : plan.monthlyDetail;

  return (
    <article className="flex flex-col rounded-[24px] bg-[#F7F7F5] p-6 md:p-7">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-kraftig text-[18px] tracking-[-0.02em] text-[#141414]">
          {isPlus ? <PlanBadge label="Plus" /> : plan.name}
        </h3>
        {isPlus ? (
          <BillingSlider
            billing={billing}
            onChange={onBillingChange}
            monthlyLabel={copy.monthly}
            annualLabel={copy.annual}
          />
        ) : null}
      </div>

      <p className="mt-5 font-kraftig text-[22px] leading-tight tracking-[-0.03em] text-[#141414] md:text-[24px]">
        {plan.headline}
      </p>
      <p className="mt-3 text-[14px] leading-5 text-[#6F6C66]">
        {plan.description}
      </p>

      <AnimatedPrice
        amount={amount}
        detail={priceDetail}
        animate={isPlus}
        lang={lang}
      />

      <AnimatePresence initial={false}>
        {isAnnual ? (
          <motion.div
            key="annual-hint"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="pt-2 text-[12px] text-[#6F6C66]">
              {copy.annualHintBefore}{" "}
              <span className="font-kraftig text-[#141414]">
                {moneyLabel(lang, Math.round(plan.annualPrice / 12))}
              </span>{" "}
              {copy.annualHintAfter}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="mt-4 flex items-center gap-2 text-[13px] text-[#6F6C66]">
        <FeeBadge label={plan.feeLabel} />
        {copy.perTransaction}
      </p>

      <ul className="mt-6 flex-1 space-y-2.5">
        {plan.includes.map((item) => (
          <li
            key={item}
            className="flex items-start gap-2.5 text-[13px] text-[#6F6C66]"
          >
            <Check
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1C8A5C]"
              strokeWidth={2}
              aria-hidden
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      {plan.isFree ? (
        <div className="mt-8 inline-flex h-10 w-full cursor-default items-center justify-center rounded-full bg-white font-kraftig text-[13px] text-[#8A857C]">
          {copy.alreadyUsing}
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center gap-3">
          <KivoButton
            type="button"
            disabled={busy}
            className="w-full"
            onClick={() => {
              trackHelios("plus_click", {
                surface: "pricing_card",
                billing,
                plan: plan.id,
              });
              onAction?.();
            }}
          >
            {busy ? copy.working : actionLabel ?? copy.upgrade}
          </KivoButton>
          {onOpenNeedHelp ? (
            <button
              type="button"
              onClick={onOpenNeedHelp}
              className="inline-flex items-center gap-1.5 text-[12px] text-[#8A857C] transition-colors hover:text-[#141414]"
            >
              <HelpCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span>{copy.needPlus}</span>
            </button>
          ) : null}
        </div>
      )}
    </article>
  );
}

function safeReturnPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

type PlusAction = "upgrade" | "connect" | "manage";

function billingMessage(copy: ReturnType<typeof pricingCopy>, code: string | undefined) {
  if (code === "billing_unconfigured") return copy.billingUnconfigured;
  return copy.billingError;
}

function PricingPageInner({
  returnTo: initialReturnTo = "/",
  checkout,
  connect,
}: {
  returnTo?: string;
  checkout?: "success" | "cancel";
  connect?: "return" | "refresh";
  whop?: "return" | "refresh";
}) {
  const router = useRouter();
  const { lang } = usePanelLocale();
  const copy = pricingCopy(lang);
  const { free, plus } = plansFor(lang);
  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const [returnTo, setReturnTo] = useState(safeReturnPath(initialReturnTo));
  const [needOpen, setNeedOpen] = useState(false);
  const [plusAction, setPlusAction] = useState<PlusAction>("upgrade");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    document.title = lang === "fr" ? "Tarifs · Filary" : "Pricing · Filary";
  }, [lang]);

  useEffect(() => {
    trackHelios("pricing_view", { return_to: returnTo, lang });
  }, [returnTo, lang]);

  useEffect(() => {
    setReturnTo(safeReturnPath(initialReturnTo));
  }, [initialReturnTo]);

  useEffect(() => {
    if (checkout === "success") setNotice(copy.checkoutSuccess);
    else if (checkout === "cancel") setNotice(copy.checkoutCancel);
    else if (connect === "refresh") setNotice(copy.connectRefresh);
  }, [checkout, connect, copy]);

  useEffect(() => {
    const session = readSession();
    if (!session?.accessToken || !session.userId || isDemoGuestToken(session.accessToken)) return;
    const authed = createAuthedSupabase(session.accessToken);
    if (!authed.ok) return;
    let cancelled = false;
    void (async () => {
      const workspace = await authed.client
        .from("workspaces")
        .select("id")
        .eq("owner_id", session.userId)
        .limit(1)
        .maybeSingle();
      if (cancelled || workspace.error || !workspace.data?.id) return;
      const sub = await authed.client
        .from("subscriptions")
        .select("plan_id, status, connect_charges_enabled")
        .eq("workspace_id", workspace.data.id)
        .maybeSingle();
      if (cancelled || sub.error || !sub.data) return;
      const plusLive = sub.data.plan_id === "plus" && sub.data.status !== "canceled";
      writeWorkspacePlan(plusLive ? "plus" : "free");
      if (!plusLive) setPlusAction("upgrade");
      else if (!sub.data.connect_charges_enabled) setPlusAction("connect");
      else setPlusAction("manage");
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (connect !== "return") return;
    let cancelled = false;
    void (async () => {
      const response = await fetch("/api/billing/connect", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sync: true }),
      });
      const data = (await response.json().catch(() => null)) as { chargesEnabled?: boolean; connected?: boolean } | null;
      if (cancelled || !data) return;
      if (data.chargesEnabled) {
        setPlusAction("manage");
        setNotice(copy.connectReady);
      } else if (data.connected) {
        setPlusAction("connect");
        setNotice(copy.connectRefresh);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [connect, copy]);

  async function startPlus() {
    if (busy) return;
    const session = readSession();
    if (!session?.accessToken || isDemoGuestToken(session.accessToken)) {
      window.location.assign(authPageHref());
      return;
    }
    setBusy(true);
    setNotice(null);
    const path = plusAction === "connect"
      ? "/api/billing/connect"
      : plusAction === "manage"
        ? "/api/billing/portal"
        : "/api/billing/checkout";
    const body = plusAction === "upgrade" ? { billing } : plusAction === "connect" ? {} : {};
    try {
      const response = await fetch(path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json().catch(() => null)) as {
        url?: string;
        error?: string;
        detail?: string;
      } | null;
      if (response.status === 401) {
        window.location.assign(authPageHref());
        return;
      }
      if (!response.ok || !data?.url) {
        setNotice(data?.detail || billingMessage(copy, data?.error));
        return;
      }
      window.location.href = data.url;
    } catch {
      setNotice(copy.billingError);
    } finally {
      setBusy(false);
    }
  }

  function closePricing() {
    if (needOpen) {
      setNeedOpen(false);
      return;
    }
    router.push(returnTo);
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (needOpen) {
          setNeedOpen(false);
          return;
        }
        router.push(returnTo);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [returnTo, router, needOpen]);

  return (
    <div className="landing-protect fixed inset-0 z-[100] overflow-y-auto bg-white text-[#141414]">
      <button
        type="button"
        onClick={closePricing}
        className="fixed top-4 right-4 z-[110] inline-flex h-10 w-10 items-center justify-center rounded-full text-[#8A857C] transition-colors hover:bg-[#F2F2F2] hover:text-[#141414] md:top-5 md:right-5"
        aria-label={copy.close}
      >
        <X className="h-5 w-5" strokeWidth={1.75} />
      </button>

      <div className="mx-auto flex min-h-full max-w-4xl flex-col px-6 pt-20 pb-16 md:pt-24">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-kraftig text-[36px] leading-[1.05] tracking-[-0.04em] text-[#141414] md:text-[48px]">
            {copy.title}
            <br />
            {copy.titleLine2}
          </h1>
          <p className="mt-4 text-[14px] text-[#6F6C66]">
            {copy.subtitle}
          </p>
        </div>

        {notice ? (
          <p className="mx-auto mt-8 max-w-xl text-center text-[13px] text-[#6F6C66]" role="status">
            {notice}
          </p>
        ) : null}

        <div className="mx-auto mt-10 grid w-full max-w-3xl gap-4 md:grid-cols-2">
          <PlanCard
            plan={free}
            billing={billing}
            onBillingChange={setBilling}
          />
          <PlanCard
            plan={plus}
            billing={billing}
            onBillingChange={setBilling}
            onOpenNeedHelp={() => setNeedOpen(true)}
            busy={busy}
            actionLabel={
              plusAction === "connect"
                ? copy.connectStripe
                : plusAction === "manage"
                  ? copy.managePlus
                  : copy.upgrade
            }
            onAction={() => void startPlus()}
          />
        </div>

        <PricingFaq />

        <nav
          aria-label={copy.helpNav}
          className="mx-auto mt-10 flex w-full max-w-3xl flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-[#8A857C]"
        >
          <Link
            href="/contact?return=/pricing"
            className="transition-colors hover:text-[#141414]"
          >
            {copy.contact}
          </Link>
          <span className="text-[#D8D4CB]" aria-hidden>
            ·
          </span>
          <Link
            href="/sales?return=/pricing"
            className="transition-colors hover:text-[#141414]"
          >
            {copy.talkSales}
          </Link>
          <span className="text-[#D8D4CB]" aria-hidden>
            ·
          </span>
          <Link
            href="/docs/transparency"
            className="transition-colors hover:text-[#141414]"
          >
            {copy.transparency}
          </Link>
        </nav>
      </div>

      <AnimatePresence>
        {needOpen ? (
          <PlusNeedModal
            key="plus-need"
            onClose={() => setNeedOpen(false)}
            onUpgrade={() => void startPlus()}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default function PricingPageClient(props: {
  returnTo?: string;
  checkout?: "success" | "cancel";
  connect?: "return" | "refresh";
  whop?: "return" | "refresh";
}) {
  return <PricingPageInner {...props} />;
}
