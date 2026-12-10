"use client";

import gsap from "gsap";
import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { ErrorMessage } from "@heroui/react";

import { getHelios } from "@/lib/helios/sdk";
import { AdaptiveSelect } from "@/components/ui/adaptive-select";
import { usePanelLocale, type PanelLang } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

type Role = "" | "founder" | "ops" | "finance" | "agency" | "other";
type TeamSize = "" | "2-10" | "11-50" | "51-200" | "200+";
type Industry =
  | ""
  | "studio"
  | "agency"
  | "consulting"
  | "media"
  | "tech"
  | "other";
type Interest = "" | "teams" | "volume" | "custom" | "partnership" | "other";

function salesCopy(lang: PanelLang) {
  return lang === "fr" ? COPY_FR : COPY_EN;
}

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

const COPY_EN = {
  titleBefore: "A special request?",
  titleAccent: "Talk to sales.",
  subtitle:
    "Studios, agencies, and teams that need a custom setup, volume terms, or a closer look at Filary.",
  formTitle: "Tell us about your organization",
  firstName: "First name",
  lastName: "Last name",
  email: "Work email",
  company: "Company or studio",
  role: "Role",
  rolePlaceholder: "Select a role",
  roleOptions: [
    { id: "founder" as const, label: "Founder or owner" },
    { id: "ops" as const, label: "Operations" },
    { id: "finance" as const, label: "Finance" },
    { id: "agency" as const, label: "Agency lead" },
    { id: "other" as const, label: "Other" },
  ],
  teamSize: "Team size",
  teamPlaceholder: "Select a size",
  teamOptions: [
    { id: "2-10" as const, label: "2 to 10" },
    { id: "11-50" as const, label: "11 to 50" },
    { id: "51-200" as const, label: "51 to 200" },
    { id: "200+" as const, label: "200 or more" },
  ],
  industry: "Industry",
  industryPlaceholder: "Select an industry",
  industryOptions: [
    { id: "studio" as const, label: "Creative studio" },
    { id: "agency" as const, label: "Agency" },
    { id: "consulting" as const, label: "Consulting" },
    { id: "media" as const, label: "Media" },
    { id: "tech" as const, label: "Technology" },
    { id: "other" as const, label: "Other" },
  ],
  interest: "What do you need?",
  interestPlaceholder: "Select a topic",
  interestOptions: [
    { id: "teams" as const, label: "Teams and seats" },
    { id: "volume" as const, label: "Volume invoicing" },
    { id: "custom" as const, label: "Custom terms" },
    { id: "partnership" as const, label: "Partnership" },
    { id: "other" as const, label: "Something else" },
  ],
  message: "How can we help?",
  messagePlaceholder: "Timeline, volume, or the setup you have in mind.",
  submit: "Contact sales",
  sending: "Sending...",
  thanks: "Thank you.",
  thanksBody: "A member of the team will read this and write back shortly.",
  back: "Back to the site",
  invalidName: "Add your first and last name.",
  invalidEmail: "Enter a valid work email.",
  invalidCompany: "Add your company or studio name.",
  invalidMessage: "Write a short note so we know how to prepare.",
  close: "Close",
} as const;

const COPY_FR = {
  titleBefore: "Un besoin particulier ?",
  titleAccent: "Parlez-nous.",
  subtitle:
    "Studios, agences et équipes qui ont besoin d’un cadre sur mesure, de conditions volume, ou d’un regard plus précis sur Filary.",
  formTitle: "Parlez-nous de votre organisation",
  firstName: "Prénom",
  lastName: "Nom",
  email: "Email professionnel",
  company: "Entreprise ou studio",
  role: "Fonction",
  rolePlaceholder: "Choisissez une fonction",
  roleOptions: [
    { id: "founder" as const, label: "Fondateur ou dirigeant" },
    { id: "ops" as const, label: "Opérations" },
    { id: "finance" as const, label: "Finance" },
    { id: "agency" as const, label: "Direction d’agence" },
    { id: "other" as const, label: "Autre" },
  ],
  teamSize: "Taille de l’équipe",
  teamPlaceholder: "Choisissez une taille",
  teamOptions: [
    { id: "2-10" as const, label: "2 à 10" },
    { id: "11-50" as const, label: "11 à 50" },
    { id: "51-200" as const, label: "51 à 200" },
    { id: "200+" as const, label: "200 ou plus" },
  ],
  industry: "Secteur",
  industryPlaceholder: "Choisissez un secteur",
  industryOptions: [
    { id: "studio" as const, label: "Studio créatif" },
    { id: "agency" as const, label: "Agence" },
    { id: "consulting" as const, label: "Conseil" },
    { id: "media" as const, label: "Médias" },
    { id: "tech" as const, label: "Technologie" },
    { id: "other" as const, label: "Autre" },
  ],
  interest: "De quoi avez-vous besoin ?",
  interestPlaceholder: "Choisissez un sujet",
  interestOptions: [
    { id: "teams" as const, label: "Équipes et sièges" },
    { id: "volume" as const, label: "Facturation en volume" },
    { id: "custom" as const, label: "Conditions sur mesure" },
    { id: "partnership" as const, label: "Partenariat" },
    { id: "other" as const, label: "Autre chose" },
  ],
  message: "Comment pouvons-nous aider ?",
  messagePlaceholder: "Délais, volume, ou le cadre que vous avez en tête.",
  submit: "Contacter l’équipe",
  sending: "Envoi...",
  thanks: "Merci.",
  thanksBody: "Un membre de l’équipe lira ceci et vous répondra sous peu.",
  back: "Retour au site",
  invalidName: "Ajoutez votre prénom et votre nom.",
  invalidEmail: "Entrez un email professionnel valide.",
  invalidCompany: "Ajoutez le nom de votre entreprise ou de votre studio.",
  invalidMessage: "Écrivez une courte note pour que nous puissions préparer l’échange.",
  close: "Fermer",
} as const;

/** Même taille que le panel (h-10 / 12px), adapté au fond sombre. */
const fieldClass =
  "flex h-10 w-full rounded-[12px] border border-white/15 bg-white/10 px-3 text-[14px] text-white outline-none transition-colors placeholder:text-white/30 focus-visible:border-[#0A84FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0A84FF] focus-visible:outline-offset-0";

const textareaClass =
  "min-h-[88px] w-full resize-y rounded-[12px] border border-white/15 bg-white/10 px-3 py-2.5 text-[14px] text-white outline-none transition-colors placeholder:text-white/30 focus-visible:border-[#0A84FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0A84FF] focus-visible:outline-offset-0";

function SalesField({
  htmlFor,
  label,
  required,
  children,
  className,
}: {
  htmlFor: string;
  label: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="text-[12px] font-medium leading-none text-white/70"
      >
        {label}
        {required ? (
          <span className="ml-0.5 text-[#F2896B]" aria-hidden>
            *
          </span>
        ) : null}
      </label>
      <div className="w-full">{children}</div>
    </div>
  );
}

function safeReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function SalesPageInner({
  returnTo: initialReturnTo = "/",
}: {
  returnTo?: string;
}) {
  const router = useRouter();
  const { lang } = usePanelLocale();
  const copy = salesCopy(lang);
  const [returnTo, setReturnTo] = useState(safeReturnPath(initialReturnTo));
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState<Role>("");
  const [teamSize, setTeamSize] = useState<TeamSize>("");
  const [industry, setIndustry] = useState<Industry>("");
  const [interest, setInterest] = useState<Interest>("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const formBlockRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const leavingRef = useRef(false);

  useEffect(() => {
    document.title = "Sales · Filary";
  }, []);

  useEffect(() => {
    setReturnTo(safeReturnPath(initialReturnTo));
  }, [initialReturnTo]);

  function goHome() {
    if (leavingRef.current) return;
    leavingRef.current = true;
    router.push(returnTo);
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") goHome();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- goHome uses refs + stable returnTo
  }, [returnTo]);

  useEffect(() => {
    if (!done) return;
    const thanks = thanksRef.current;
    if (!thanks) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        thanks,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }
      );
    });
    return () => ctx.revert();
  }, [done]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (honeypot.trim() || sending || done) return;

    const nextEmail = email.trim().toLowerCase();
    const nextCompany = company.trim();
    const nextMessage = message.trim();

    if (!firstName.trim() || !lastName.trim()) {
      setError(copy.invalidName);
      return;
    }
    if (!isValidEmail(nextEmail)) {
      setError(copy.invalidEmail);
      return;
    }
    if (!nextCompany) {
      setError(copy.invalidCompany);
      return;
    }
    if (nextMessage.length < 4) {
      setError(copy.invalidMessage);
      return;
    }

    setError(null);
    setSending(true);

    try {
      getHelios()?.track("sales_message", {
        email: nextEmail,
        company: nextCompany,
        role: role || undefined,
        teamSize: teamSize || undefined,
        industry: industry || undefined,
        interest: interest || undefined,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        length: nextMessage.length,
      });
    } catch {
      // ignore
    }

    const block = formBlockRef.current;
    if (!block) {
      setSending(false);
      setDone(true);
      return;
    }

    gsap.to(block, {
      opacity: 0,
      y: -12,
      duration: 0.35,
      ease: "power3.inOut",
      onComplete: () => {
        setSending(false);
        setDone(true);
      },
    });
  }

  return (
    <div className="landing-protect min-h-dvh bg-[#050507] text-white">
      <header className="flex items-center justify-between px-6 py-5 md:px-10">
        <Link href={returnTo} className="inline-flex">
          <Image
            src="/filary-logo-white.png"
            alt="Filary"
            width={879}
            height={260}
            className="h-5 w-auto"
            priority
          />
        </Link>
        <button
          type="button"
          onClick={goHome}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
          aria-label={copy.close}
        >
          <X className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </header>

      <main className="mx-auto grid max-w-[1120px] items-start gap-12 px-6 pb-20 pt-4 md:px-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16 lg:pt-8">
        <div className="lg:pt-6">
          <h1 className="font-leicht text-[clamp(2rem,5vw,3.75rem)] leading-[1.08] tracking-[-0.03em] text-white">
            <span className="block">{copy.titleBefore}</span>
            <span
              className="block bg-clip-text text-transparent"
              style={{ backgroundImage: PLUS_GRADIENT }}
            >
              {copy.titleAccent}
            </span>
          </h1>
          <p className="mt-6 max-w-[400px] text-[15px] leading-7 text-white/50">
            {copy.subtitle}
          </p>
        </div>

        <div>
          {done ? (
            <div ref={thanksRef} className="flex min-h-[420px] flex-col justify-center">
              <h2 className="font-kraftig text-[28px] tracking-[-0.03em] text-white">
                {copy.thanks}
              </h2>
              <p className="mt-3 max-w-md text-[14px] leading-6 text-white/50">
                {copy.thanksBody}
              </p>
              <button
                type="button"
                onClick={goHome}
                className="hero-cta hero-cta--primary mt-8 self-start"
              >
                {copy.back}
              </button>
            </div>
          ) : (
            <form
              ref={formBlockRef}
              onSubmit={onSubmit}
              className="flex flex-col gap-4"
              noValidate
            >
              <h2 className="font-kraftig text-[18px] tracking-[-0.02em] text-white">
                {copy.formTitle}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <SalesField
                  htmlFor="sales-first-name"
                  label={copy.firstName}
                  required
                >
                  <input
                    id="sales-first-name"
                    type="text"
                    name="firstName"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={fieldClass}
                  />
                </SalesField>
                <SalesField
                  htmlFor="sales-last-name"
                  label={copy.lastName}
                  required
                >
                  <input
                    id="sales-last-name"
                    type="text"
                    name="lastName"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={fieldClass}
                  />
                </SalesField>
                <SalesField
                  htmlFor="sales-email"
                  label={copy.email}
                  required
                >
                  <input
                    id="sales-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    className={fieldClass}
                  />
                </SalesField>
                <SalesField
                  htmlFor="sales-company"
                  label={copy.company}
                  required
                >
                  <input
                    id="sales-company"
                    type="text"
                    name="company"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => {
                      setCompany(e.target.value);
                      if (error) setError(null);
                    }}
                    className={fieldClass}
                  />
                </SalesField>
                <SalesField htmlFor="sales-role" label={copy.role}>
                  <AdaptiveSelect
                    id="sales-role"
                    variant="landing"
                    placeholder={copy.rolePlaceholder}
                    value={role}
                    options={copy.roleOptions}
                    onChange={setRole}
                  />
                </SalesField>
                <SalesField htmlFor="sales-team" label={copy.teamSize}>
                  <AdaptiveSelect
                    id="sales-team"
                    variant="landing"
                    placeholder={copy.teamPlaceholder}
                    value={teamSize}
                    options={copy.teamOptions}
                    onChange={setTeamSize}
                  />
                </SalesField>
              </div>

              <SalesField htmlFor="sales-industry" label={copy.industry}>
                <AdaptiveSelect
                  id="sales-industry"
                  variant="landing"
                  placeholder={copy.industryPlaceholder}
                  value={industry}
                  options={copy.industryOptions}
                  onChange={setIndustry}
                />
              </SalesField>

              <SalesField htmlFor="sales-interest" label={copy.interest}>
                <AdaptiveSelect
                  id="sales-interest"
                  variant="landing"
                  placeholder={copy.interestPlaceholder}
                  value={interest}
                  options={copy.interestOptions}
                  onChange={setInterest}
                />
              </SalesField>

              <SalesField
                htmlFor="sales-message"
                label={copy.message}
                required
              >
                <textarea
                  id="sales-message"
                  name="message"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={copy.messagePlaceholder}
                  className={textareaClass}
                />
              </SalesField>

              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="absolute left-[-9999px] h-0 w-0 opacity-0"
                aria-hidden
              />

              {error ? (
                <ErrorMessage>{error}</ErrorMessage>
              ) : null}

              <div className="mt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={sending}
                  className="hero-cta hero-cta--primary disabled:opacity-50"
                >
                  {sending ? copy.sending : copy.submit}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export default function SalesPageClient(props: { returnTo?: string }) {
  return <SalesPageInner {...props} />;
}
