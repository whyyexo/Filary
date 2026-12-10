"use client";

import { ErrorMessage } from "@heroui/react";
import {
  CalendarDays,
  CreditCard,
  DollarSign,
  FileText,
  Heart,
  Laptop,
  Sparkles,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";
import { FormEvent, useEffect, useId, useState } from "react";

import { LandingFooter } from "@/components/ui/landing-footer";
import { LandingSiteHeader } from "@/components/ui/landing-site-header";
import PortalFieldCollection from "@/components/ui/portal-field";
import { usePanelLocale, type PanelLang } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

function copy(lang: PanelLang) {
  return lang === "fr" ? FR : EN;
}

const EN = {
  heroBrand: "Filary",
  heroTitle: "Work on Filary.",
  heroBody:
    "We’re a small team building a workspace for freelancers: clients, invoices, and Stripe payouts. If that product interests you, write to us.",
  heroCta: "Get in touch",
  valuesTitle: "How we work",
  values: [
    {
      title: "Ship what freelancers can use",
      body: "We prioritize features that show up in a real week of work — not slide decks.",
    },
    {
      title: "Say the fee clearly",
      body: "Same rule as the product: fees are visible. We write plainly and correct mistakes in public docs.",
    },
    {
      title: "Own a surface end to end",
      body: "Design, code, and copy for a feature often stay with the same person. Handoffs are rare.",
    },
    {
      title: "Protect focus time",
      body: "Fewer meetings, longer blocks. We move carefully without filling the calendar.",
    },
  ],
  benefitsTitle: "Benefits",
  benefitsBody: "What we offer today — concrete, not decorative.",
  benefits: [
    {
      title: "Competitive salary",
      body: "Same band wherever you sit. No geo penalty.",
      icon: DollarSign,
      color: "#1C8A5C",
    },
    {
      title: "Equity",
      body: "Real options. You’re building the company, not renting a seat.",
      icon: FileText,
      color: "#E8C56A",
    },
    {
      title: "Year-end bonus",
      body: "When the year lands well, the team shares it.",
      icon: Sparkles,
      color: "#F2896B",
    },
    {
      title: "Parental leave",
      body: "3 months paid. Full stop.",
      icon: CalendarDays,
      color: "#3D3A8C",
    },
    {
      title: "Flexible time off",
      body: "Take the days. We aim for 25+ — no guilt theater.",
      icon: Sun,
      color: "#E07A3A",
    },
    {
      title: "Your setup",
      body: "Laptop, screen, chair — pick what you need to onboard.",
      icon: Laptop,
      color: "#2A2A2E",
    },
    {
      title: "Work card",
      body: "Tools, books, travel that make you better at the job.",
      icon: CreditCard,
      color: "#C6A03A",
    },
    {
      title: "Health",
      body: "Insurance support + room for gym / mental health.",
      icon: Heart,
      color: "#C1443A",
    },
  ],
  processTitle: "Hiring process",
  processBody: "Four steps. Paid when we ask for real work. No mystery ladder.",
  process: [
    {
      step: "01",
      title: "Write us",
      body: "A short note + one link that shows how you think. Skip the novel.",
    },
    {
      step: "02",
      title: "Talk",
      body: "30 minutes. Product, craft, and whether we’d enjoy building together.",
    },
    {
      step: "03",
      title: "Paid sample",
      body: "A focused exercise close to Filary work. We pay for your time.",
    },
    {
      step: "04",
      title: "Offer",
      body: "Clear role, clear pay, clear start. We don’t drag decisions.",
    },
  ],
  positionsTitle: "Open positions",
  positionsBody: "Nothing open right now. Still want in? Tell us who you are.",
  openForm: "Open application",
  formTitle: "Open application",
  formBody: "No role listed doesn’t mean no fit. Send a short note — a person reads it.",
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  link: "Portfolio / LinkedIn / GitHub",
  message: "What do you want to work on?",
  submit: "Send",
  sending: "Sending…",
  thanks: "Got it.",
  thanksBody: "We’ll read this and write back if there’s a fit.",
  close: "Close",
  invalid: "Fill name, email, and a short message.",
} as const;

const FR = {
  heroBrand: "Filary",
  heroTitle: "Travailler sur Filary.",
  heroBody:
    "Petite équipe. On construit un espace pour freelances : clients, factures et versements Stripe. Si ce produit vous intéresse, écrivez-nous.",
  heroCta: "Nous écrire",
  valuesTitle: "Comment on travaille",
  values: [
    {
      title: "Livrer du vrai",
      body: "On priorise ce qu’un freelance peut utiliser dans sa semaine — pas les démos.",
    },
    {
      title: "Dire les frais clairement",
      body: "Même règle que le produit : les frais sont visibles. On écrit simplement et on corrige les docs en public.",
    },
    {
      title: "Posséder une surface de bout en bout",
      body: "Design, code et texte d’une fonctionnalité restent souvent avec la même personne. Les passations sont rares.",
    },
    {
      title: "Protéger le temps concentré",
      body: "Moins de réunions, des blocs plus longs. On avance sans remplir le calendrier.",
    },
  ],
  benefitsTitle: "Avantages",
  benefitsBody: "Ce que nous offrons aujourd’hui — concret, pas décoratif.",
  benefits: [
    {
      title: "Salaire compétitif",
      body: "Même grille où que vous soyez. Pas de pénalité géographique.",
      icon: DollarSign,
      color: "#1C8A5C",
    },
    {
      title: "Participation",
      body: "De vraies options. Vous construisez l’entreprise, vous n’y louez pas une chaise.",
      icon: FileText,
      color: "#E8C56A",
    },
    {
      title: "Bonus de fin d’année",
      body: "Quand l’année tient la route, l’équipe en profite.",
      icon: Sparkles,
      color: "#F2896B",
    },
    {
      title: "Congé parental",
      body: "3 mois payés.",
      icon: CalendarDays,
      color: "#3D3A8C",
    },
    {
      title: "Congés flexibles",
      body: "Prenez les jours. On vise 25 jours et plus.",
      icon: Sun,
      color: "#E07A3A",
    },
    {
      title: "Votre matériel",
      body: "Ordinateur, écran, chaise — ce qu’il faut pour démarrer.",
      icon: Laptop,
      color: "#2A2A2E",
    },
    {
      title: "Carte pro",
      body: "Outils, livres, déplacements liés au travail.",
      icon: CreditCard,
      color: "#C6A03A",
    },
    {
      title: "Santé",
      body: "Soutien assurance et budget bien-être.",
      icon: Heart,
      color: "#C1443A",
    },
  ],
  processTitle: "Le processus",
  processBody:
    "Quatre étapes. Exercice payé quand on demande du vrai travail.",
  process: [
    {
      step: "01",
      title: "Écrivez-nous",
      body: "Un court message et un lien qui montre votre travail.",
    },
    {
      step: "02",
      title: "On parle",
      body: "30 minutes sur le produit, le métier, et si ça a du sens de continuer.",
    },
    {
      step: "03",
      title: "Exercice payé",
      body: "Un exercice proche du travail Filary. On paie votre temps.",
    },
    {
      step: "04",
      title: "Offre",
      body: "Rôle, rémunération et date clairs. On ne fait pas traîner.",
    },
  ],
  positionsTitle: "Postes ouverts",
  positionsBody:
    "Rien d’ouvert pour l’instant. Envie de rejoindre ? Dites-nous qui vous êtes.",
  openForm: "Candidature spontanée",
  formTitle: "Candidature spontanée",
  formBody:
    "Aucun poste listé ne veut pas dire aucune place. Envoyez un court message — une personne le lit.",
  firstName: "Prénom",
  lastName: "Nom",
  email: "E-mail",
  link: "Portfolio / LinkedIn / GitHub",
  message: "Sur quoi voulez-vous travailler ?",
  submit: "Envoyer",
  sending: "Envoi…",
  thanks: "Bien reçu.",
  thanksBody: "On lit ça et on répond s’il y a une correspondance.",
  close: "Fermer",
  invalid: "Remplissez nom, e-mail et un court message.",
} as const;

function BenefitIcon({
  icon: Icon,
  color,
}: {
  icon: LucideIcon;
  color: string;
}) {
  return (
    <span
      className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
      style={{ backgroundColor: color }}
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={2.25} />
    </span>
  );
}

function ApplicationForm({
  open,
  onClose,
  labels,
}: {
  open: boolean;
  onClose: () => void;
  labels: ReturnType<typeof copy>;
}) {
  const titleId = useId();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [link, setLink] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setError("");
      setSending(false);
      setDone(false);
    }
  }, [open]);

  if (!open) return null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.includes("@") || message.trim().length < 8) {
      setError(labels.invalid);
      return;
    }
    setError("");
    setSending(true);
    const subject = encodeURIComponent("Careers — open application");
    const body = encodeURIComponent(
      [
        `${firstName.trim()} ${lastName.trim()}`,
        email.trim(),
        link.trim() ? `Link: ${link.trim()}` : "",
        "",
        message.trim(),
      ]
        .filter(Boolean)
        .join("\n")
    );
    window.location.href = `mailto:security@getfilary.com?subject=${subject}&body=${body}`;
    setSending(false);
    setDone(true);
  }

  return (
    <div className="fixed inset-0 z-[300] flex items-end justify-center sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        aria-label={labels.close}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-t-[22px] bg-[#141416] ring-1 ring-white/10 sm:rounded-[22px]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="font-kraftig text-[18px] tracking-[-0.02em] text-white"
            >
              {done ? labels.thanks : labels.formTitle}
            </h2>
            <p className="mt-1 text-[13px] leading-5 text-white/45">
              {done ? labels.thanksBody : labels.formBody}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/45 hover:bg-white/[0.06] hover:text-white"
            aria-label={labels.close}
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {done ? (
          <div className="px-5 py-8 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="hero-cta hero-cta--primary"
            >
              {labels.close}
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-3 px-5 py-5 sm:px-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-kraftig text-white/50">
                  {labels.firstName}
                </span>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="h-11 w-full rounded-[12px] bg-white/[0.06] px-3 text-[14px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/25 focus:ring-white/25"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-kraftig text-white/50">
                  {labels.lastName}
                </span>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="h-11 w-full rounded-[12px] bg-white/[0.06] px-3 text-[14px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/25 focus:ring-white/25"
                />
              </label>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-kraftig text-white/50">
                {labels.email}
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-[12px] bg-white/[0.06] px-3 text-[14px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/25 focus:ring-white/25"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-kraftig text-white/50">
                {labels.link}
              </span>
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                className="h-11 w-full rounded-[12px] bg-white/[0.06] px-3 text-[14px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/25 focus:ring-white/25"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-kraftig text-white/50">
                {labels.message}
              </span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="w-full resize-none rounded-[12px] bg-white/[0.06] px-3 py-2.5 text-[14px] text-white outline-none ring-1 ring-white/10 placeholder:text-white/25 focus:ring-white/25"
              />
            </label>
            {error ? <ErrorMessage>{error}</ErrorMessage> : null}
            <button
              type="submit"
              disabled={sending}
              className={cn("hero-cta hero-cta--primary mt-1", sending && "opacity-70")}
            >
              {sending ? labels.sending : labels.submit}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function CareersPageClient() {
  const { lang } = usePanelLocale();
  const c = copy(lang);
  const [formOpen, setFormOpen] = useState(false);

  return (
    <main className="bg-[#050507] text-white">
      <LandingSiteHeader />

      {/* Hero — portal field in Filary colors */}
      <section className="relative isolate min-h-[min(100dvh,920px)] overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <PortalFieldCollection
            mode="dark"
            speed={0.85}
            size={1.05}
            length={1.1}
            opacity={0.9}
            coreColor="#FFFFFF"
            fringeColor="#3D3A8C"
            className="h-full w-full"
            style={{
              filter: "saturate(1.15) brightness(1.05)",
            }}
          />
          {/* Warm coral wash using brand coral without recoloring the whole shader */}
          <div
            className="absolute inset-0 opacity-40 mix-blend-screen"
            style={{
              background:
                "radial-gradient(ellipse 70% 55% at 78% 72%, rgba(242,137,107,0.55) 0%, transparent 65%)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#050507]/35 via-transparent to-[#050507]" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[min(100dvh,920px)] w-full max-w-[1250px] flex-col justify-center px-8 pt-28 pb-24 md:px-10 md:pt-32 md:pb-28">
          <p className="font-kraftig text-[13px] tracking-[0.08em] text-white/55 uppercase">
            {c.heroBrand}
          </p>
          <h1 className="mt-5 max-w-[14ch] font-kraftig text-[clamp(2.75rem,8vw,5.25rem)] leading-[0.98] tracking-[-0.045em]">
            {c.heroTitle}
          </h1>
          <p className="mt-6 max-w-[34rem] text-[17px] leading-7 text-white/70 md:text-[18px] md:leading-8">
            {c.heroBody}
          </p>
          <div className="mt-10">
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="hero-cta hero-cta--primary"
            >
              {c.heroCta}
            </button>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="px-8 py-28 md:px-10 md:py-36">
        <div className="mx-auto max-w-[1250px]">
          <h2 className="max-w-xl font-kraftig text-[clamp(2.1rem,4.8vw,3.5rem)] leading-[1.05] tracking-[-0.04em]">
            {c.valuesTitle}
          </h2>
          <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {c.values.map((v) => (
              <div key={v.title} className="min-w-0">
                <h3 className="font-kraftig text-[20px] tracking-[-0.025em] text-white md:text-[22px]">
                  {v.title}
                </h3>
                <p className="mt-3 text-[15px] leading-6 text-white/50 md:text-[16px] md:leading-7">
                  {v.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="px-8 py-28 md:px-10 md:py-32">
        <div className="mx-auto max-w-[1250px]">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-kraftig text-[clamp(2.1rem,4.8vw,3.5rem)] leading-[1.05] tracking-[-0.04em]">
              {c.benefitsTitle}
            </h2>
            <p className="mt-4 text-[16px] leading-7 text-white/50">
              {c.benefitsBody}
            </p>
          </div>
          <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {c.benefits.map((b) => (
              <div
                key={b.title}
                className="flex flex-col items-center rounded-[16px] bg-[#141416] px-5 py-9 text-center ring-1 ring-white/[0.07]"
              >
                <BenefitIcon icon={b.icon} color={b.color} />
                <h3 className="mt-5 font-kraftig text-[16px] tracking-[-0.02em] text-white">
                  {b.title}
                </h3>
                <p className="mt-2 max-w-[220px] text-[13px] leading-5 text-white/45">
                  {b.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process — vertical timeline */}
      <section className="px-8 py-28 md:px-10 md:py-32">
        <div className="mx-auto max-w-[1250px]">
          <div className="max-w-2xl">
            <h2 className="font-kraftig text-[clamp(2.1rem,4.8vw,3.5rem)] leading-[1.05] tracking-[-0.04em]">
              {c.processTitle}
            </h2>
            <p className="mt-4 text-[16px] leading-7 text-white/50">
              {c.processBody}
            </p>
          </div>

          <ol className="relative mx-auto mt-16 max-w-xl">
            <div
              className="absolute top-2 bottom-2 left-[15px] w-px md:left-[19px]"
              style={{
                backgroundImage: PLUS_GRADIENT,
                opacity: 0.55,
              }}
              aria-hidden
            />
            {c.process.map((p, i) => (
              <li
                key={p.step}
                className={cn(
                  "relative flex gap-5 pl-0 md:gap-6",
                  i < c.process.length - 1 && "pb-12"
                )}
              >
                <span
                  className="relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-kraftig text-[11px] text-white ring-4 ring-[#050507] md:h-10 md:w-10 md:text-[12px]"
                  style={{ backgroundImage: PLUS_GRADIENT }}
                >
                  {p.step}
                </span>
                <div className="min-w-0 pt-0.5">
                  <h3 className="font-kraftig text-[20px] tracking-[-0.025em] text-white md:text-[22px]">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-6 text-white/50 md:text-[16px] md:leading-7">
                    {p.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Open positions — empty + form CTA */}
      <section
        id="open-positions"
        className="scroll-mt-28 px-8 py-28 md:px-10 md:py-32"
      >
        <div className="mx-auto max-w-[1250px]">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-kraftig text-[clamp(2.1rem,4.8vw,3.5rem)] leading-[1.05] tracking-[-0.04em]">
              {c.positionsTitle}
            </h2>
            <p className="mt-4 text-[16px] leading-7 text-white/50">
              {c.positionsBody}
            </p>
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="hero-cta hero-cta--primary mt-8"
            >
              {c.openForm}
            </button>
          </div>
        </div>
      </section>

      <LandingFooter />

      <ApplicationForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        labels={c}
      />
    </main>
  );
}
