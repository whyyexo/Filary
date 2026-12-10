"use client";

import gsap from "gsap";
import { ArrowUpRight, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { ErrorMessage } from "@heroui/react";

import { getHelios } from "@/lib/helios/sdk";
import { AdaptiveSelect } from "@/components/ui/adaptive-select";
import { usePanelLocale, type PanelLang } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

type Topic = "invoices" | "plus" | "beta" | "bug" | "other";
type ClientsPerMonth = "" | "1-5" | "5-10" | "10-20" | "25+";
type Sector =
  | ""
  | "design"
  | "dev"
  | "photo"
  | "video"
  | "writing"
  | "consulting"
  | "marketing"
  | "audio"
  | "other";

function contactCopy(lang: PanelLang) {
  return lang === "fr" ? COPY_FR : COPY_EN;
}

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

const COPY_EN = {
  titleBefore: "Got a question?",
  titleAccent: "Write us.",
  subtitle:
    "Product, Plus, the beta, or just a note. A person reads this and writes back.",
  formTitle: "Let’s get a few more details",
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  clientsPerMonth: "Clients per month",
  clientsPlaceholder: "About how many",
  clientsOptions: [
    { id: "1-5" as const, label: "1 to 5" },
    { id: "5-10" as const, label: "5 to 10" },
    { id: "10-20" as const, label: "10 to 20" },
    { id: "25+" as const, label: "25 or more" },
  ],
  sector: "Sector",
  sectorPlaceholder: "Pick your field",
  sectorOptions: [
    { id: "design" as const, label: "Design" },
    { id: "dev" as const, label: "Development" },
    { id: "photo" as const, label: "Photography" },
    { id: "video" as const, label: "Video" },
    { id: "writing" as const, label: "Writing" },
    { id: "consulting" as const, label: "Consulting" },
    { id: "marketing" as const, label: "Marketing" },
    { id: "audio" as const, label: "Music and audio" },
    { id: "other" as const, label: "Something else" },
  ],
  topic: "What is this about?",
  topicPlaceholder: "Pick one",
  topicOptions: [
    { id: "invoices" as const, label: "Invoices and payments" },
    { id: "plus" as const, label: "Plus and the storefront" },
    { id: "beta" as const, label: "The beta" },
    { id: "bug" as const, label: "Something feels off" },
    { id: "other" as const, label: "Something else" },
  ],
  message: "What’s going on?",
  submit: "Submit",
  sending: "Sending...",
  thanks: "Thank you.",
  thanksBody: "We got your message. We’ll read it and reply.",
  back: "Back to the site",
  invalidName: "Add your first and last name.",
  invalidEmail: "Enter a valid email.",
  invalidMessage: "Write a short message so we know how to help.",
  close: "Close",
  specialNeed: "A special need?",
  specialNeedCta: "Talk to sales.",
} as const;

const COPY_FR = {
  titleBefore: "Une question ?",
  titleAccent: "Écrivez-nous.",
  subtitle:
    "Produit, Plus, la bêta, ou juste un mot. Une personne lit ceci et vous répond.",
  formTitle: "Encore quelques détails",
  firstName: "Prénom",
  lastName: "Nom",
  email: "Email",
  clientsPerMonth: "Clients par mois",
  clientsPlaceholder: "À peu près combien",
  clientsOptions: [
    { id: "1-5" as const, label: "1 à 5" },
    { id: "5-10" as const, label: "5 à 10" },
    { id: "10-20" as const, label: "10 à 20" },
    { id: "25+" as const, label: "25 ou plus" },
  ],
  sector: "Secteur",
  sectorPlaceholder: "Choisissez votre domaine",
  sectorOptions: [
    { id: "design" as const, label: "Design" },
    { id: "dev" as const, label: "Développement" },
    { id: "photo" as const, label: "Photographie" },
    { id: "video" as const, label: "Vidéo" },
    { id: "writing" as const, label: "Rédaction" },
    { id: "consulting" as const, label: "Conseil" },
    { id: "marketing" as const, label: "Marketing" },
    { id: "audio" as const, label: "Musique et son" },
    { id: "other" as const, label: "Autre chose" },
  ],
  topic: "De quoi s’agit-il ?",
  topicPlaceholder: "Choisissez",
  topicOptions: [
    { id: "invoices" as const, label: "Factures et paiements" },
    { id: "plus" as const, label: "Plus et la vitrine" },
    { id: "beta" as const, label: "La bêta" },
    { id: "bug" as const, label: "Quelque chose cloche" },
    { id: "other" as const, label: "Autre chose" },
  ],
  message: "Qu’est-ce qui se passe ?",
  submit: "Envoyer",
  sending: "Envoi...",
  thanks: "Merci.",
  thanksBody: "Nous avons votre message. Nous le lirons et nous vous répondrons.",
  back: "Retour au site",
  invalidName: "Ajoutez votre prénom et votre nom.",
  invalidEmail: "Entrez un email valide.",
  invalidMessage: "Écrivez un court message pour que nous sachions comment aider.",
  close: "Fermer",
  specialNeed: "Un besoin particulier ?",
  specialNeedCta: "Parlez à l’équipe commerciale.",
} as const;

/** Même taille / couleur que panelInputClass (h-10, fond carte, focus Apple). */
const fieldClass =
  "contact-field flex h-10 w-full rounded-[12px] border border-[#E8E8E6] bg-[#F7F7F5] px-3 text-[14px] text-[#141414] outline-none transition-colors placeholder:text-[#8A857C] focus-visible:border-[#007AFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#007AFF] focus-visible:outline-offset-0";

const textareaClass =
  "contact-field min-h-[88px] w-full resize-y rounded-[12px] border border-[#E8E8E6] bg-[#F7F7F5] px-3 py-2.5 text-[14px] text-[#141414] outline-none transition-colors placeholder:text-[#8A857C] focus-visible:border-[#007AFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#007AFF] focus-visible:outline-offset-0";

const CONTACT_CSS = `
.contact-paper{background:#f6f5f1;color:#141414;min-height:100dvh}
.contact-muted{color:#6f6c66}
.contact-label{color:#6f6c66}
.contact-ink{color:#141414}
.contact-close{color:#8a857c}
.contact-close:hover{background:#efede6;color:#141414}
.contact-link{color:#141414}
.contact-social{display:flex;align-items:center;gap:10px;width:fit-content;color:#6f6c66}
.contact-social-label{border-bottom:1px solid transparent;padding-bottom:1px}
.contact-social:hover{color:#141414}
.contact-social:hover .contact-social-label{border-bottom-color:#141414}
`;

function ContactField({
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
        className="contact-label text-[12px] font-medium leading-none"
      >
        {label}
        {required ? (
          <span className="ml-0.5 text-[#C1443A]" aria-hidden>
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

function ContactPageInner({
  returnTo: initialReturnTo = "/",
}: {
  returnTo?: string;
}) {
  const router = useRouter();
  const { lang } = usePanelLocale();
  const copy = contactCopy(lang);
  const [returnTo, setReturnTo] = useState(safeReturnPath(initialReturnTo));
  const [topic, setTopic] = useState<Topic | "">("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [clientsPerMonth, setClientsPerMonth] = useState<ClientsPerMonth>("");
  const [sector, setSector] = useState<Sector>("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const formBlockRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const leavingRef = useRef(false);

  useEffect(() => {
    document.title = "Contact · Filary";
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
    const nextMessage = message.trim();

    if (!firstName.trim() || !lastName.trim()) {
      setError(copy.invalidName);
      return;
    }
    if (!isValidEmail(nextEmail)) {
      setError(copy.invalidEmail);
      return;
    }
    if (nextMessage.length < 4) {
      setError(copy.invalidMessage);
      return;
    }

    setError(null);
    setSending(true);

    try {
      getHelios()?.track("contact_message", {
        email: nextEmail,
        topic: topic || undefined,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        sector: sector || undefined,
        clientsPerMonth: clientsPerMonth || undefined,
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
    <div className="contact-paper">
      <style>{CONTACT_CSS}</style>
      <header className="flex items-center justify-between px-6 py-5 md:px-10">
        <Link href={returnTo} className="inline-flex">
          <Image
            src="/filary-logo-black.png"
            alt="Filary"
            width={879}
            height={260}
            className="w-auto"
            style={{ height: 32 }}
            priority
          />
        </Link>
        <button
          type="button"
          onClick={goHome}
          className="contact-close inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors"
          aria-label={copy.close}
        >
          <X className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </header>

      <main className="mx-auto grid max-w-[1120px] items-start gap-12 px-6 pb-20 pt-4 md:px-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16 lg:pt-8">
        <div className="lg:pt-6">
          <h1 className="contact-ink font-leicht text-[clamp(2rem,5vw,3.75rem)] leading-[1.08] tracking-[-0.03em]">
            <span className="block">{copy.titleBefore}</span>
            <span
              className="block bg-clip-text text-transparent"
              style={{ backgroundImage: PLUS_GRADIENT }}
            >
              {copy.titleAccent}
            </span>
          </h1>
          <p className="contact-muted mt-6 max-w-[380px] text-[15px] leading-7">
            {copy.subtitle}
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <a href="/ig" className="contact-social text-[14px]">
              <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="currentColor" aria-hidden>
                <path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm10 1.8H7A2.2 2.2 0 0 0 4.8 7v10A2.2 2.2 0 0 0 7 19.2h10A2.2 2.2 0 0 0 19.2 17V7A2.2 2.2 0 0 0 17 4.8ZM12 8.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2Zm0 1.6A2.2 2.2 0 1 0 14.2 12 2.2 2.2 0 0 0 12 9.8Zm4.55-3.15a.95.95 0 1 1-.95.95.95.95 0 0 1 .95-.95Z" />
              </svg>
              <span className="contact-social-label">Instagram</span>
              <ArrowUpRight className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
            </a>
            <a href="/x" className="contact-social text-[14px]">
              <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="currentColor" aria-hidden>
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.833L1.254 2.25H8.08l4.253 5.622L18.244 2.25Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
              </svg>
              <span className="contact-social-label">X</span>
              <ArrowUpRight className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
            </a>
            <a href="/ds" className="contact-social text-[14px]">
              <svg viewBox="0 0 32 32" className="size-4 shrink-0" fill="currentColor" aria-hidden>
                <path d="M26.413,6.536c-1.971-.902-4.052-1.543-6.189-1.904-.292,.523-.557,1.061-.793,1.612-2.277-.343-4.592-.343-6.869,0-.236-.551-.5-1.089-.793-1.612-2.139,.365-4.221,1.006-6.194,1.909C1.658,12.336,.596,17.987,1.127,23.558h0c2.294,1.695,4.861,2.984,7.591,3.811,.615-.827,1.158-1.704,1.626-2.622-.888-.332-1.744-.741-2.56-1.222,.215-.156,.425-.316,.628-.472,4.806,2.26,10.37,2.26,15.177,0,.205,.168,.415,.328,.628,.472-.817,.483-1.676,.892-2.565,1.225,.467,.918,1.011,1.794,1.626,2.619,2.732-.824,5.301-2.112,7.596-3.808h0c.623-6.461-1.064-12.06-4.46-17.025Zm-15.396,13.596c-1.479,0-2.702-1.343-2.702-2.994s1.18-3.006,2.697-3.006,2.73,1.354,2.704,3.006-1.192,2.994-2.699,2.994Zm9.967,0c-1.482,0-2.699-1.343-2.699-2.994s1.18-3.006,2.699-3.006,2.723,1.354,2.697,3.006-1.189,2.994-2.697,2.994Z" />
              </svg>
              <span className="contact-social-label">Discord</span>
              <ArrowUpRight className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
            </a>
          </div>
        </div>

        <div>
          {done ? (
            <div ref={thanksRef} className="flex min-h-[420px] flex-col justify-center">
              <h2 className="contact-ink font-kraftig text-[28px] tracking-[-0.03em]">
                {copy.thanks}
              </h2>
              <p className="contact-muted mt-3 max-w-md text-[14px] leading-6">
                {copy.thanksBody}
              </p>
              <button
                type="button"
                onClick={goHome}
                className="mt-8 inline-flex h-11 items-center justify-center self-start rounded-full bg-[#141414] px-5 font-kraftig text-[14px] text-white"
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
              <h2 className="contact-ink font-kraftig text-[18px] tracking-[-0.02em]">
                {copy.formTitle}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <ContactField
                  htmlFor="contact-first-name"
                  label={copy.firstName}
                  required
                >
                  <input
                    id="contact-first-name"
                    type="text"
                    name="firstName"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={fieldClass}
                  />
                </ContactField>
                <ContactField
                  htmlFor="contact-last-name"
                  label={copy.lastName}
                  required
                >
                  <input
                    id="contact-last-name"
                    type="text"
                    name="lastName"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={fieldClass}
                  />
                </ContactField>
                <ContactField
                  htmlFor="contact-email"
                  label={copy.email}
                  required
                >
                  <input
                    id="contact-email"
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
                </ContactField>
                <ContactField
                  htmlFor="contact-clients"
                  label={copy.clientsPerMonth}
                >
                  <AdaptiveSelect
                    id="contact-clients"
                    variant="paper"
                    placeholder={copy.clientsPlaceholder}
                    value={clientsPerMonth}
                    options={copy.clientsOptions}
                    onChange={setClientsPerMonth}
                  />
                </ContactField>
              </div>

              <ContactField htmlFor="contact-sector" label={copy.sector}>
                <AdaptiveSelect
                  id="contact-sector"
                  variant="paper"
                  placeholder={copy.sectorPlaceholder}
                  value={sector}
                  options={copy.sectorOptions}
                  onChange={setSector}
                />
              </ContactField>

              <ContactField htmlFor="contact-topic" label={copy.topic}>
                <AdaptiveSelect
                  id="contact-topic"
                  variant="paper"
                  placeholder={copy.topicPlaceholder}
                  value={topic}
                  options={copy.topicOptions}
                  onChange={setTopic}
                />
              </ContactField>

              <ContactField
                htmlFor="contact-message"
                label={copy.message}
                required
              >
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError(null);
                  }}
                  className={textareaClass}
                />
              </ContactField>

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

              <div className="mt-2 flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="contact-muted text-[13px]">
                  {copy.specialNeed}{" "}
                  <Link
                    href={
                      returnTo === "/"
                        ? "/sales"
                        : `/sales?return=${encodeURIComponent(returnTo)}`
                    }
                    className="contact-link"
                  >
                    {copy.specialNeedCta}
                  </Link>
                </p>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#141414] px-5 font-kraftig text-[14px] text-white disabled:opacity-50"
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

export default function ContactPageClient(props: { returnTo?: string }) {
  return <ContactPageInner {...props} />;
}
