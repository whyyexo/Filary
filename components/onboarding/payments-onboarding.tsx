"use client";

import {
  ArrowRight,
  Banknote,
  Building2,
  Check,
  IdCard,
  Percent,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { OnboardingBackButton } from "@/components/onboarding/onboarding-back";
import { StripeConnectCard } from "@/components/panel/stripe-connect-card";
import { LocaleMenu } from "@/components/ui/locale-menu";
import { PressDepth } from "@/components/ui/press-depth";
import { isAdminSession } from "@/lib/admin/access";
import {
  DEFAULT_INVOICE_BRANDING,
  readInvoiceBranding,
  writeInvoiceBranding,
} from "@/lib/panel/invoice-branding";
import {
  activateOnboardingPreview,
  clearOnboardingPreview,
} from "@/lib/panel/onboarding-preview";
import {
  activateProductTourPreview,
  clearProductTourSeen,
} from "@/lib/panel/product-tour";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { writeSetupChoice } from "@/lib/panel/setup";

type Step = "why" | "fees" | "needs" | "connect" | "done";

const STEPS: Step[] = ["why", "fees", "needs", "connect", "done"];
const PAY_RETURN = "/onboarding/payments?connect=return";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type RailCode = "ready" | "partial" | "idle" | "unauthorized" | "unconfigured" | "failed";

function ownEmail(value?: string | null) {
  const next = value?.trim() || "";
  if (!EMAIL.test(next)) return "";
  if (next.endsWith("@kivo.local") || next === DEFAULT_INVOICE_BRANDING.fromEmail) {
    return "";
  }
  return next;
}

function stepIndex(step: Step) {
  return STEPS.indexOf(step);
}

function StepMarks({ index, total }: { index: number; total: number }) {
  return (
    <div className="mb-6 flex items-center gap-1" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className="rounded-full"
          style={{
            height: 3,
            width: i === index ? 14 : 6,
            background: i === index ? "#0A0A0A" : "rgba(10,10,10,0.18)",
          }}
        />
      ))}
    </div>
  );
}

async function fetchStripe(
  body: Record<string, unknown>
): Promise<{ code: RailCode; charges: boolean; detail?: string }> {
  try {
    const res = await fetch("/api/billing/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as {
      url?: string;
      chargesEnabled?: boolean;
      payoutsEnabled?: boolean;
      connected?: boolean;
      detail?: string;
    } | null;
    const detail = typeof data?.detail === "string" ? data.detail : undefined;
    if (res.status === 401) return { code: "unauthorized", charges: false, detail };
    if (res.status === 503) return { code: "unconfigured", charges: false, detail };
    if (!res.ok) return { code: "failed", charges: false, detail };
    const charges = Boolean(data?.chargesEnabled);
    if (data?.url) {
      window.location.href = data.url;
      return { code: "partial", charges };
    }
    if (charges && data?.payoutsEnabled) return { code: "ready", charges: true };
    if (data?.connected || charges) return { code: "partial", charges };
    return { code: "idle", charges: false };
  } catch {
    return { code: "failed", charges: false };
  }
}

export default function PaymentsOnboardingPage() {
  const router = useRouter();
  const { ready, loggedIn, session } = useAuth();
  const { t, lang } = usePanelLocale();
  const reducedMotion = useReducedMotion();
  const [preview, setPreview] = useState(false);
  const [step, setStep] = useState<Step>("why");
  const [direction, setDirection] = useState<-1 | 0 | 1>(1);
  const [email, setEmail] = useState("");
  const [stripeCode, setStripeCode] = useState<RailCode>("idle");
  const [chargesOn, setChargesOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [simulated, setSimulated] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!loggedIn) {
      router.replace("/dashboard");
      return;
    }
    const on = activateOnboardingPreview(session?.appRole);
    setPreview(on);
    if (!on && !isAdminSession(null, session?.appRole) && !session?.onboardingCompleted) {
      // Normal users should finish profile first; admins / completed can enter.
      // Allow incomplete through if they deep-linked after profile save race.
    }
  }, [ready, loggedIn, session?.appRole, session?.onboardingCompleted, router]);

  useEffect(() => {
    const signal = { cancelled: false };
    const branding = readInvoiceBranding();
    setEmail(ownEmail(branding.fromEmail) || ownEmail(session?.email));
    const params = new URLSearchParams(window.location.search);
    if (params.get("connect") === "return") {
      setStep("connect");
      void refreshStripe(signal);
    }
    return () => {
      signal.cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.email]);

  function goTo(next: Step, dir: -1 | 1 = 1) {
    setDirection(dir);
    setStep(next);
  }

  function goBack() {
    const i = stepIndex(step);
    if (i <= 0) return;
    goTo(STEPS[i - 1], -1);
  }

  function goNext() {
    const i = stepIndex(step);
    if (i >= STEPS.length - 1) return;
    goTo(STEPS[i + 1], 1);
  }

  function saveEmail(value: string) {
    const next = ownEmail(value);
    setEmail(value);
    if (!next || preview) return;
    writeInvoiceBranding({
      ...readInvoiceBranding(),
      fromEmail: next,
    });
  }

  async function refreshStripe(signal?: { cancelled: boolean }) {
    if (preview) return;
    setBusy(true);
    const code = await fetchStripe({ sync: true, returnTo: PAY_RETURN });
    if (signal?.cancelled) return;
    setChargesOn(code.charges);
    setStripeCode(code.code);
    if (code.code === "ready" || code.charges) {
      writeSetupChoice({ rail: "stripe", connected: true });
    }
    if (code.code === "unauthorized") setNote(t("setup.liveRequired"));
    else if (code.code === "unconfigured") setNote(t("setup.unconfigured"));
    else if (code.code === "failed") setNote(code.detail || t("setup.failed"));
    else setNote(null);
    setBusy(false);
  }

  async function connectStripe() {
    if (preview) {
      setSimulated(true);
      setStripeCode("ready");
      setChargesOn(true);
      setNote(t("paymentsOnboarding.simulated"));
      goTo("done", 1);
      return;
    }
    setBusy(true);
    saveEmail(email);
    const code = await fetchStripe({ returnTo: PAY_RETURN });
    setChargesOn(code.charges);
    if (code.code === "ready" || code.charges) {
      writeSetupChoice({ rail: "stripe", connected: true });
      setStripeCode("ready");
      goTo("done", 1);
    } else {
      setStripeCode(code.code);
      if (code.code === "unauthorized") setNote(t("setup.liveRequired"));
      else if (code.code === "unconfigured") setNote(t("setup.unconfigured"));
      else if (code.code === "failed") setNote(code.detail || t("setup.failed"));
      else if (code.code === "partial") setNote(t("setup.needDetails"));
    }
    setBusy(false);
  }

  function finish() {
    if (preview) {
      activateProductTourPreview();
      router.replace("/dashboard?tour=1");
      return;
    }
    clearProductTourSeen();
    router.replace("/dashboard?tour=1");
  }

  function replay() {
    setSimulated(false);
    setStripeCode("idle");
    setChargesOn(false);
    setNote(null);
    goTo("why", -1);
  }

  function exitPreview() {
    clearOnboardingPreview();
    router.replace("/dashboard/admin/preview");
  }

  const index = Math.min(stepIndex(step), STEPS.length - 2);
  const totalMarks = STEPS.length - 1;

  if (!ready || !loggedIn) {
    return <div className="fixed inset-0 bg-white" aria-busy="true" />;
  }

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-white text-[#0A0A0A]"
      style={{ overflowX: "hidden" }}
    >
      {step !== "why" ? (
        <OnboardingBackButton
          label={t("paymentsOnboarding.back")}
          onClick={goBack}
        />
      ) : null}

      <div className="fixed top-4 right-4 z-[110] flex items-center gap-2 md:top-5 md:right-5">
        {preview ? (
          <span className="hidden rounded-full bg-[#F4F4F4] px-2.5 py-1 text-[11px] font-kraftig text-[#525252] sm:inline-flex">
            {t("paymentsOnboarding.previewBadge")}
          </span>
        ) : null}
        <LocaleMenu theme="light" />
        <button
          type="button"
          onClick={() => (preview ? exitPreview() : finish())}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#0A0A0A]/55 transition-colors hover:bg-[#F4F4F4]"
          aria-label={t("paymentsOnboarding.dismiss")}
        >
          <X className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </div>

      <div className="mx-auto flex min-h-full w-full max-w-[480px] flex-col justify-center px-6 py-16">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={step}
            custom={direction}
            variants={{
              enter: (dir: number) => ({
                x: reducedMotion || dir === 0 ? 0 : dir > 0 ? "42%" : "-42%",
                opacity: reducedMotion || dir === 0 ? 1 : 0,
              }),
              center: { x: 0, opacity: 1 },
              exit: (dir: number) => ({
                x: reducedMotion || dir === 0 ? 0 : dir > 0 ? "-42%" : "42%",
                opacity: reducedMotion || dir === 0 ? 1 : 0,
              }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === "why" ? (
              <ExplainStep
                markIndex={index}
                total={totalMarks}
                icon={<ShieldCheck className="h-6 w-6" strokeWidth={1.75} />}
                title={t("paymentsOnboarding.whyTitle")}
                body={t("paymentsOnboarding.whyBody")}
                points={[
                  t("paymentsOnboarding.whyPoint1"),
                  t("paymentsOnboarding.whyPoint2"),
                  t("paymentsOnboarding.whyPoint3"),
                ]}
                cta={t("paymentsOnboarding.continue")}
                onContinue={goNext}
              />
            ) : null}

            {step === "fees" ? (
              <ExplainStep
                markIndex={index}
                total={totalMarks}
                icon={<Percent className="h-6 w-6" strokeWidth={1.75} />}
                title={t("paymentsOnboarding.feesTitle")}
                body={t("paymentsOnboarding.feesBody")}
                points={[
                  t("paymentsOnboarding.feesPoint1"),
                  t("paymentsOnboarding.feesPoint2"),
                  t("paymentsOnboarding.feesPoint3"),
                ]}
                cta={t("paymentsOnboarding.continue")}
                onContinue={goNext}
              />
            ) : null}

            {step === "needs" ? (
              <ExplainStep
                markIndex={index}
                total={totalMarks}
                icon={<IdCard className="h-6 w-6" strokeWidth={1.75} />}
                title={t("paymentsOnboarding.needsTitle")}
                body={t("paymentsOnboarding.needsBody")}
                points={[
                  t("paymentsOnboarding.needsPoint1"),
                  t("paymentsOnboarding.needsPoint2"),
                  t("paymentsOnboarding.needsPoint3"),
                ]}
                cta={t("paymentsOnboarding.continue")}
                onContinue={goNext}
              />
            ) : null}

            {step === "connect" ? (
              <div className="mx-auto flex w-full flex-col items-center text-center">
                <Image
                  src="/filary-mark.svg"
                  alt="Filary"
                  width={40}
                  height={44}
                  className="h-10 w-9"
                />
                <div className="mt-5">
                  <StepMarks index={index} total={totalMarks} />
                </div>
                <h1 className="font-kraftig text-[28px] leading-[1.1] tracking-[-0.03em]">
                  {t("paymentsOnboarding.connectTitle")}
                </h1>
                <p className="mt-2 max-w-[360px] text-[14px] leading-5 text-[#737373]">
                  {t("paymentsOnboarding.connectBody")}
                </p>

                <label className="mt-6 w-full text-left">
                  <span className="text-[12px] text-[#737373]">
                    {t("setup.emailLabel")}
                  </span>
                  <input
                    type="email"
                    value={email}
                    autoComplete="email"
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => saveEmail(email)}
                    placeholder={t("setup.emailPlaceholder")}
                    className="mt-1.5 h-11 w-full rounded-[14px] bg-[#F4F4F4] px-3 text-[14px] text-[#0A0A0A] outline-none placeholder:text-[#A3A3A3]"
                  />
                </label>

                <div className="mt-4 w-full text-left">
                  <StripeConnectCard
                    status={
                      stripeCode === "ready"
                        ? "ready"
                        : stripeCode === "partial"
                          ? "partial"
                          : "idle"
                    }
                    chargesOn={chargesOn}
                    busy={busy}
                    note={note}
                    onConnect={() => void connectStripe()}
                  />
                </div>

                {preview ? (
                  <p className="mt-3 text-[12px] leading-4 text-[#737373]">
                    {t("paymentsOnboarding.previewConnectHint")}
                  </p>
                ) : null}

                <button
                  type="button"
                  onClick={() => goTo("done", 1)}
                  className="mt-4 text-[13px] text-[#737373] underline-offset-2 hover:underline"
                >
                  {t("paymentsOnboarding.skipForNow")}
                </button>
              </div>
            ) : null}

            {step === "done" ? (
              <div className="mx-auto flex w-full flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[color-mix(in_srgb,#1C8A5C_14%,white)] text-[#1C8A5C]">
                  <Check className="h-7 w-7" strokeWidth={2.5} />
                </div>
                <h1 className="mt-5 font-kraftig text-[28px] leading-[1.1] tracking-[-0.03em]">
                  {stripeCode === "ready" || simulated
                    ? t("paymentsOnboarding.doneReadyTitle")
                    : t("paymentsOnboarding.doneSkipTitle")}
                </h1>
                <p className="mt-2 max-w-[340px] text-[14px] leading-5 text-[#737373]">
                  {stripeCode === "ready" || simulated
                    ? t("paymentsOnboarding.doneReadyBody")
                    : t("paymentsOnboarding.doneSkipBody")}
                </p>

                <div className="mt-8 w-full max-w-[240px] space-y-3">
                  <PressDepth tone="action" className="w-full" onClick={finish}>
                    {t("paymentsOnboarding.openDashboard")}
                  </PressDepth>
                  {preview ? (
                    <PressDepth
                      tone="secondary"
                      className="w-full"
                      onClick={replay}
                    >
                      <span className="inline-flex items-center gap-2">
                        <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
                        {t("paymentsOnboarding.replay")}
                      </span>
                    </PressDepth>
                  ) : null}
                </div>
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {preview && step !== "done" ? (
        <div className="fixed bottom-5 left-1/2 z-[110] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0A0A0A] px-3 py-2 text-white shadow-lg">
          <button
            type="button"
            onClick={replay}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-kraftig hover:bg-white/10"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
            {t("paymentsOnboarding.replay")}
          </button>
          <span className="h-3 w-px bg-white/20" />
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-kraftig hover:bg-white/10"
          >
            {t("paymentsOnboarding.nextStep")}
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
          <span className="h-3 w-px bg-white/20" />
          <button
            type="button"
            onClick={exitPreview}
            className="rounded-full px-2.5 py-1 text-[12px] font-kraftig text-white/70 hover:bg-white/10 hover:text-white"
          >
            {lang === "fr" ? "Quitter" : "Exit"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ExplainStep({
  markIndex,
  total,
  icon,
  title,
  body,
  points,
  cta,
  onContinue,
}: {
  markIndex: number;
  total: number;
  icon: ReactNode;
  title: string;
  body: string;
  points: string[];
  cta: string;
  onContinue: () => void;
}) {
  const icons = [
    <Banknote key="1" className="h-4 w-4" strokeWidth={1.75} />,
    <Building2 key="2" className="h-4 w-4" strokeWidth={1.75} />,
    <ShieldCheck key="3" className="h-4 w-4" strokeWidth={1.75} />,
  ];
  return (
    <div className="mx-auto flex w-full flex-col items-center text-center">
      <Image
        src="/filary-mark.svg"
        alt="Filary"
        width={40}
        height={44}
        className="h-10 w-9"
      />
      <div className="mt-5">
        <StepMarks index={markIndex} total={total} />
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F4F4] text-[#0A0A0A]">
        {icon}
      </div>
      <h1 className="mt-5 font-kraftig text-[28px] leading-[1.1] tracking-[-0.03em]">
        {title}
      </h1>
      <p className="mt-2 max-w-[360px] text-[14px] leading-5 text-[#737373]">
        {body}
      </p>
      <ul className="mt-6 w-full space-y-2 text-left">
        {points.map((point, i) => (
          <li
            key={point}
            className="flex items-start gap-3 rounded-[14px] bg-[#F7F7F5] px-3.5 py-3"
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#0A0A0A]">
              {icons[i] ?? icons[0]}
            </span>
            <span className="text-[13px] leading-5 text-[#0A0A0A]">{point}</span>
          </li>
        ))}
      </ul>
      <div className="mt-8 w-full max-w-[220px]">
        <PressDepth tone="action" className="w-full" onClick={onContinue}>
          {cta}
        </PressDepth>
      </div>
    </div>
  );
}
