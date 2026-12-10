"use client";

import gsap from "gsap";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";

import { ErrorMessage } from "@heroui/react";

import GlowHorizonFM from "@/components/ui/glow-horizon";
import { getHelios } from "@/lib/helios/sdk";
import { usePanelLocale, type PanelLang } from "@/lib/panel/panel-locale";

const STORAGE_KEY = "kivo_beta_waitlist";

function betaCopy(lang: PanelLang) {
  return lang === "fr" ? COPY_FR : COPY_EN;
}

const COPY_EN = {
  title: "Join the beta.",
  subtitle: "Leave your email. We’ll write you when access opens.",
  placeholder: "you@studio.com",
  submit: "Join the beta",
  sending: "Sending...",
  thanks: "Thank you.",
  thanksBody:
    "We have your email. When the beta actually opens, we’ll send one message. That’s it.",
  back: "Back to the site",
  invalid: "Enter a valid email.",
  close: "Close",
} as const;

const COPY_FR = {
  title: "Rejoindre la bêta.",
  subtitle: "Laissez votre email. On vous écrit à l’ouverture.",
  placeholder: "vous@studio.com",
  submit: "Rejoindre la bêta",
  sending: "Envoi...",
  thanks: "Merci.",
  thanksBody:
    "Nous avons votre email. Quand la bêta ouvrira vraiment, nous vous enverrons un message. C’est tout.",
  back: "Retour au site",
  invalid: "Entrez un email valide.",
  close: "Fermer",
} as const;

function safeReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function BetaPageInner({
  returnTo: initialReturnTo = "/",
}: {
  returnTo?: string;
}) {
  const router = useRouter();
  const { lang } = usePanelLocale();
  const copy = betaCopy(lang);
  const [returnTo, setReturnTo] = useState(safeReturnPath(initialReturnTo));
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const formBlockRef = useRef<HTMLDivElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const backBtnRef = useRef<HTMLButtonElement>(null);
  const leavingRef = useRef(false);

  useEffect(() => {
    document.title = lang === "fr" ? "Bêta · Filary" : "Beta · Filary";
  }, [lang]);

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
  });

  useEffect(() => {
    if (!done) return;

    const thanks = thanksRef.current;
    const back = backBtnRef.current;
    if (!thanks || !back) return;

    const ctx = gsap.context(() => {
      gsap.set(thanks, { opacity: 0, y: 18 });
      gsap.set(back, { autoAlpha: 0, y: 10 });

      gsap.to(thanks, {
        opacity: 1,
        y: 0,
        duration: 0.65,
        ease: "power3.out",
      });

      gsap.to(back, {
        autoAlpha: 1,
        y: 0,
        duration: 0.5,
        delay: 3,
        ease: "power3.out",
      });
    });

    const redirect = window.setTimeout(() => {
      goHome();
    }, 5000);

    return () => {
      window.clearTimeout(redirect);
      ctx.revert();
    };
  }, [done, returnTo, router]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (honeypot.trim() || sending || done) return;

    const next = email.trim().toLowerCase();
    if (!isValidEmail(next)) {
      setError(copy.invalid);
      return;
    }

    setError(null);
    setSending(true);

    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }

    try {
      getHelios()?.track("beta_waitlist", { email: next });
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
      y: -14,
      duration: 0.4,
      ease: "power3.inOut",
      onComplete: () => {
        setSending(false);
        setDone(true);
      },
    });
  }

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#050507] text-white">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <GlowHorizonFM variant="top" />
      </div>

      <button
        type="button"
        onClick={goHome}
        className="fixed top-4 right-4 z-[110] inline-flex h-10 w-10 items-center justify-center rounded-full text-white/45 transition-colors hover:bg-white/10 hover:text-white md:top-5 md:right-5"
        aria-label={copy.close}
      >
        <X className="h-5 w-5" strokeWidth={1.75} />
      </button>

      <div className="relative z-10 mx-auto flex min-h-full max-w-xl flex-col justify-center px-6 py-24">
        {done ? (
          <div ref={thanksRef} className="text-center">
            <h1 className="font-kraftig text-[36px] leading-[1.05] tracking-[-0.04em] text-white md:text-[48px]">
              {copy.thanks}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-[14px] leading-6 text-white/60">
              {copy.thanksBody}
            </p>
            <button
              ref={backBtnRef}
              type="button"
              onClick={goHome}
              className="hero-cta hero-cta--secondary mx-auto mt-8"
            >
              {copy.back}
            </button>
          </div>
        ) : (
          <div ref={formBlockRef}>
            <div className="text-center">
              <h1 className="font-kraftig text-[36px] leading-[1.05] tracking-[-0.04em] text-white md:text-[48px]">
                {copy.title}
              </h1>
              <p className="mx-auto mt-4 max-w-md text-[14px] leading-6 text-white/60">
                {copy.subtitle}
              </p>
            </div>

            <form
              onSubmit={onSubmit}
              className="mx-auto mt-10 flex w-full max-w-md flex-col gap-3"
              noValidate
            >
              <label className="sr-only" htmlFor="beta-email">
                Email
              </label>
              <input
                id="beta-email"
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={copy.placeholder}
                className="h-11 w-full rounded-full bg-white/10 px-4 text-[14px] text-white outline-none ring-1 ring-white/15 placeholder:text-white/35 focus-visible:ring-2 focus-visible:ring-[#E8C56A]"
              />
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="absolute left-[-9999px] h-0 w-0 opacity-0"
                aria-hidden
              />
              {error ? (
                <ErrorMessage className="text-center">{error}</ErrorMessage>
              ) : null}
              <button
                type="submit"
                disabled={sending}
                className="hero-cta hero-cta--primary w-full disabled:opacity-50"
              >
                {sending ? copy.sending : copy.submit}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BetaPageClient(props: { returnTo?: string }) {
  return <BetaPageInner {...props} />;
}
