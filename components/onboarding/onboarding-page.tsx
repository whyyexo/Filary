"use client";

import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { heliosPublicEndpoint } from "@/lib/helios/endpoint";
import { getHelios, initHelios } from "@/lib/helios/sdk";

import { useAuth } from "@/components/auth/AuthProvider";
import { authPageHref } from "@/lib/auth/public-url";
import { updateSessionMeta } from "@/lib/auth/session";
import { OnboardingBackButton } from "@/components/onboarding/onboarding-back";
import { LocaleMenu } from "@/components/ui/locale-menu";
import { AdaptiveSelect } from "@/components/ui/adaptive-select";
import { PressDepth } from "@/components/ui/press-depth";
import { saveOnboardingProfile } from "@/lib/auth/onboarding-profile";
import {
  countryFlagSrc,
  detectCountryCode,
  getCountryName,
  WORLD_COUNTRIES,
} from "@/lib/countries";
import {
  activateOnboardingPreview,
  clearOnboardingPreview,
  isOnboardingPreview,
  LEGACY_AGENCY_DRAFT_KEY,
  ONBOARDING_DRAFT_KEY,
} from "@/lib/panel/onboarding-preview";
import {
  activateProductTourPreview,
  clearProductTourSeen,
} from "@/lib/panel/product-tour";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

type AccountKind = "freelance" | "agency";
type Panel = "none" | "industry" | "country";

const INDUSTRIES = [
  { id: "design", en: "Design", fr: "Design", mark: "/onboarding/scene-design.png" },
  { id: "development", en: "Development", fr: "Développement", mark: "/onboarding/scene-laptop.png" },
  { id: "marketing", en: "Marketing", fr: "Marketing", mark: "/onboarding/scene-marketing.png" },
  { id: "photo", en: "Photo & video", fr: "Photo et vidéo", mark: "/onboarding/scene-photo.png" },
  { id: "writing", en: "Writing", fr: "Rédaction", mark: "/onboarding/scene-writing.png" },
  { id: "consulting", en: "Consulting", fr: "Conseil", mark: "/onboarding/scene-case.png" },
  { id: "architecture", en: "Architecture", fr: "Architecture", mark: "/onboarding/scene-architecture.png" },
  { id: "other", en: "Other", fr: "Autre", mark: "/onboarding/scene-other.png" },
] as const;

type IndustryId = (typeof INDUSTRIES)[number]["id"];

const CIVILITIES = [
  { id: "mr", fr: "M.", en: "Mr" },
  { id: "mme", fr: "Mme", en: "Ms" },
  { id: "mx", fr: "Mx", en: "Mx" },
  { id: "dr", fr: "Dr", en: "Dr" },
] as const;

type CivilityId = (typeof CIVILITIES)[number]["id"];

const REVENUES = [
  { id: "under-1k", fr: "Moins de 1 000 $", en: "Under $1,000" },
  { id: "1-3k", fr: "1 000 – 3 000 $", en: "$1,000 – $3,000" },
  { id: "3-8k", fr: "3 000 – 8 000 $", en: "$3,000 – $8,000" },
  { id: "8-15k", fr: "8 000 – 15 000 $", en: "$8,000 – $15,000" },
  { id: "15k-plus", fr: "Plus de 15 000 $", en: "Over $15,000" },
] as const;

const PREVIOUS_PLATFORMS = [
  { id: "none", fr: "Aucune", en: "None" },
  { id: "honeybook", fr: "HoneyBook", en: "HoneyBook" },
  { id: "bonsai", fr: "Bonsai", en: "Bonsai" },
  { id: "dubsado", fr: "Dubsado", en: "Dubsado" },
  { id: "andco", fr: "AND.CO", en: "AND.CO" },
  { id: "17hats", fr: "17hats", en: "17hats" },
  { id: "moxie", fr: "Moxie", en: "Moxie" },
  { id: "wave", fr: "Wave", en: "Wave" },
  { id: "freshbooks", fr: "FreshBooks", en: "FreshBooks" },
  { id: "quickbooks", fr: "QuickBooks", en: "QuickBooks" },
  { id: "xero", fr: "Xero", en: "Xero" },
  { id: "indy", fr: "Indy", en: "Indy" },
  { id: "freebe", fr: "Freebe", en: "Freebe" },
  { id: "henrri", fr: "Henrri", en: "Henrri" },
  { id: "abby", fr: "Abby", en: "Abby" },
  { id: "stripe", fr: "Stripe", en: "Stripe" },
  { id: "paypal", fr: "PayPal", en: "PayPal" },
  { id: "other", fr: "Autre", en: "Other" },
] as const;

function onboardingCopy(lang: "en" | "fr") {
  if (lang === "fr") {
    return {
      welcomeTitle: "Bienvenue sur Filary",
      welcomeBody: "Sélectionnez vos industries.",
      choose: "Choisir",
      industry: "Industrie",
      residence: "Pays de résidence",
      getStarted: "Commencer",
      nameTitle: "Parlez-nous de vous",
      nameSubtitle: "Votre nom, votre civilité, votre pays.",
      nameLabel: "Nom",
      civilityLabel: "Civilité",
      civilityPlaceholder: "Choisir",
      businessTitle: "Parlez-nous de votre activité",
      businessSubtitle: "",
      agencyNameLabel: "Nom d'agence",
      agencyNameHint: "Optionnel",
      businessPlaceholder: "Nom",
      revenueLabel: "Revenu par mois",
      emailLabel: "Email de l'entreprise",
      emailPlaceholder: "studio@exemple.com",
      platformLabel: "Ancienne plateforme",
      continue: "Continuer",
      readyTitle: (name: string) => `Tout est prêt, ${name}.`,
      jumpIn: "C’est parti",
      setupPay: "Configurer le paiement",
      opening: "Ouverture…",
      countryPanel: "Pays de résidence",
      searchCountries: "Rechercher un pays",
      close: "Fermer",
      back: "Retour",
      backBadge: "Retour",
      dismiss: "Fermer l'onboarding",
      there: "toi",
      workspace: "Votre espace",
    };
  }
  return {
    welcomeTitle: "Welcome to Filary",
      welcomeBody: "Select your industries.",
    choose: "Choose",
    industry: "Industry",
    residence: "Residence country",
    getStarted: "Get started",
    nameTitle: "Tell us about you",
    nameSubtitle: "Your name, your title, your country.",
    nameLabel: "Name",
    civilityLabel: "Title",
    civilityPlaceholder: "Choose",
    businessTitle: "Tell us about your business",
    businessSubtitle: "",
    agencyNameLabel: "Agency name",
    agencyNameHint: "Optional",
    businessPlaceholder: "Name",
    revenueLabel: "Monthly revenue",
    emailLabel: "Business email",
    emailPlaceholder: "studio@example.com",
    platformLabel: "Previous platform",
    continue: "Continue",
    readyTitle: (name: string) => `You're all set, ${name}.`,
    jumpIn: "Jump in",
    setupPay: "Setup payment now",
    opening: "Opening...",
    countryPanel: "Residence country",
    searchCountries: "Search countries",
    close: "Close",
    back: "Go back",
    backBadge: "Back",
    dismiss: "Close onboarding",
    there: "there",
    workspace: "Your workspace",
  };
}


function isIndustryId(value: unknown): value is IndustryId {
  return INDUSTRIES.some((item) => item.id === value);
}

type TeamInvite = { id: string; name: string; email: string };

type FlowStep =
  | "welcome"
  | "freelance-profile"
  | "freelance-business"
  | "freelance-done"
  | "agency-company"
  | "agency-team"
  | "agency-paywall";

const AGENCY_PRICING_HREF = "/pricing?mode=agencies&return=/onboarding";

const FLOW_STEPS: FlowStep[] = [
  "welcome",
  "freelance-profile",
  "freelance-business",
  "freelance-done",
  "agency-company",
  "agency-team",
  "agency-paywall",
];

function stepProgress(step: FlowStep, kind: AccountKind) {
  const order: FlowStep[] =
    kind === "agency"
      ? ["welcome", "agency-company", "agency-team", "agency-paywall"]
      : ["welcome", "freelance-profile", "freelance-business", "freelance-done"];
  const index = order.indexOf(step);
  return { index: index < 0 ? 0 : index, total: order.length };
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

function isFlowStep(value: unknown): value is FlowStep {
  return typeof value === "string" && FLOW_STEPS.includes(value as FlowStep);
}

function previousStep(step: FlowStep): FlowStep | null {
  switch (step) {
    case "freelance-profile":
    case "agency-company":
      return "welcome";
    case "freelance-business":
      return "freelance-profile";
    case "freelance-done":
      return "freelance-business";
    case "agency-team":
      return "agency-company";
    case "agency-paywall":
      return "agency-team";
    default:
      return null;
  }
}

function ensureHelios() {
  const existing = getHelios();
  if (existing) return existing;
  const apiKey = process.env.NEXT_PUBLIC_HELIOS_KEY;
  if (!apiKey) return null;
  return initHelios({
    apiKey,
    endpoint: heliosPublicEndpoint(),
    autoPageviews: true,
  });
}

function rid() {
  return `inv_${Math.random().toString(36).slice(2, 9)}`;
}

export default function OnboardingPageClient() {
  const router = useRouter();
  const { ready, loggedIn, session, completeOnboarding, signOut } = useAuth();
  const { lang, country: localeCountry, setCountry: setLocaleCountry } = usePanelLocale();
  const reducedMotion = useReducedMotion();
  const helios = useMemo(() => ensureHelios(), []);

  const [step, setStep] = useState<FlowStep>("welcome");
  const [direction, setDirection] = useState<-1 | 0 | 1>(1);
  const [panel, setPanel] = useState<Panel>("none");
  const [accountKind, setAccountKind] = useState<AccountKind>("freelance");
  const [industry, setIndustry] = useState<IndustryId | "">("");
  const [country, setCountry] = useState(session?.country || localeCountry || "CA");
  const [countryQuery, setCountryQuery] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [civility, setCivility] = useState<CivilityId | "">("");
  const [businessName, setBusinessName] = useState("");
  const [monthlyRevenue, setMonthlyRevenue] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [previousPlatform, setPreviousPlatform] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [teamSize, setTeamSize] = useState("2-5");
  const [invites, setInvites] = useState<TeamInvite[]>([
    { id: rid(), name: "", email: "" },
  ]);
  const [demoSent, setDemoSent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  const startedAt = useRef(Date.now());
  const trackedStart = useRef(false);
  const draftReady = useRef(false);
  const skipNextPersist = useRef(true);

  useEffect(() => {
    if (!ready) return;
    if (!loggedIn) {
      router.replace("/dashboard");
      return;
    }
    const on = activateOnboardingPreview(session?.appRole);
    setPreview(on);
    if (session?.onboardingCompleted && !on && !isOnboardingPreview()) {
      router.replace("/dashboard");
    }
  }, [ready, loggedIn, session?.onboardingCompleted, session?.appRole, router]);

  useEffect(() => {
    const detected = detectCountryCode("CA");
    setCountry(detected);
    try {
      const raw =
        sessionStorage.getItem(ONBOARDING_DRAFT_KEY) ||
        sessionStorage.getItem(LEGACY_AGENCY_DRAFT_KEY);
      if (!raw) {
        if (session?.country || localeCountry) {
          setCountry(session?.country || localeCountry);
        }
        if (isIndustryId(session?.industry)) setIndustry(session.industry);
        draftReady.current = true;
        skipNextPersist.current = true;
        return;
      }
      const draft = JSON.parse(raw) as {
        step?: string;
        accountKind?: AccountKind;
        industry?: string;
        country?: string;
        displayName?: string;
        civility?: string;
        businessName?: string;
        monthlyRevenue?: string;
        businessEmail?: string;
        previousPlatform?: string;
        companyName?: string;
        teamSize?: string;
        invites?: { name: string; email: string }[];
        demo_requested?: boolean;
      };
      if (draft.accountKind === "freelance" || draft.accountKind === "agency") {
        setAccountKind(draft.accountKind);
      }
      if (isIndustryId(draft.industry)) setIndustry(draft.industry);
      if (draft.country) setCountry(draft.country);
      if (typeof draft.displayName === "string") setDisplayName(draft.displayName);
      const savedCivility = CIVILITIES.find((item) => item.id === draft.civility);
      if (savedCivility) setCivility(savedCivility.id);
      if (typeof draft.businessName === "string") setBusinessName(draft.businessName);
      const savedRevenue = REVENUES.find((item) => item.id === draft.monthlyRevenue);
      if (savedRevenue) setMonthlyRevenue(savedRevenue.id);
      if (typeof draft.businessEmail === "string") setBusinessEmail(draft.businessEmail);
      const savedPlatform = PREVIOUS_PLATFORMS.find((item) => item.id === draft.previousPlatform);
      if (savedPlatform) setPreviousPlatform(savedPlatform.id);
      if (typeof draft.companyName === "string") setCompanyName(draft.companyName);
      if (typeof draft.teamSize === "string") setTeamSize(draft.teamSize);
      if (draft.invites?.length) {
        setInvites(
          draft.invites.map((i) => ({
            id: rid(),
            name: i.name,
            email: i.email,
          }))
        );
      }
      if (draft.demo_requested) setDemoSent(true);
      if (isFlowStep(draft.step)) {
        setDirection(0);
        setStep(draft.step);
      } else if (draft.accountKind === "agency") {
        setAccountKind("agency");
        setStep("welcome");
      }
    } catch {
      // ignore
    } finally {
      draftReady.current = true;
      skipNextPersist.current = true;
    }
  }, []);

  useEffect(() => {
    if (!draftReady.current) return;
    if (skipNextPersist.current) {
      skipNextPersist.current = false;
      return;
    }
    persistDraft();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- persist latest form fields only
  }, [
    step,
    accountKind,
    industry,
    country,
    displayName,
    civility,
    businessName,
    monthlyRevenue,
    businessEmail,
    previousPlatform,
    companyName,
    teamSize,
    invites,
    demoSent,
  ]);

  useEffect(() => {
    if (!ready || !loggedIn || trackedStart.current) return;
    trackedStart.current = true;
    helios?.track("onboarding_started", {
      user_id: session?.userId,
      email: session?.email,
      detected_country: detectCountryCode("CA"),
      referrer: document.referrer || null,
    });
    helios?.page("/onboarding");
    void helios?.flush();
  }, [ready, loggedIn, helios, session?.userId, session?.email]);

  useEffect(() => {
    if (!ready || !loggedIn) return;
    helios?.track("onboarding_step_view", {
      step,
      account_kind: accountKind,
      industry: industry || null,
      country,
      elapsed_ms: Date.now() - startedAt.current,
    });
  }, [step, ready, loggedIn, helios, accountKind, industry, country]);

  function track(name: string, properties?: Record<string, unknown>) {
    helios?.track(name, {
      step,
      account_kind: accountKind,
      industry: industry || null,
      country,
      elapsed_ms: Date.now() - startedAt.current,
      ...properties,
    });
  }

  function persistDraft(extra?: Record<string, unknown>) {
    const draft = {
      step,
      accountKind,
      industry,
      country,
      displayName,
      civility,
      businessName,
      monthlyRevenue,
      businessEmail,
      previousPlatform,
      companyName,
      teamSize,
      invites: invites.map((i) => ({
        name: i.name,
        email: i.email,
      })),
      demo_requested: demoSent,
      ...extra,
    };
    try {
      sessionStorage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(draft));
      sessionStorage.removeItem(LEGACY_AGENCY_DRAFT_KEY);
    } catch {
      // ignore
    }
    return draft;
  }

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return WORLD_COUNTRIES;
    return WORLD_COUNTRIES.filter(
      (c) =>
        c.nameEn.toLowerCase().includes(q) ||
        c.nameFr.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [countryQuery]);

  function goTo(next: FlowStep) {
    setDirection(1);
    setStep(next);
  }

  function startFlow() {
    track("onboarding_get_started", { account_kind: accountKind, industry: industry || null, country });
    if (accountKind === "freelance") {
      goTo("freelance-profile");
    } else {
      goTo("agency-company");
    }
  }

  function goBack() {
    const prev = previousStep(step);
    if (!prev) return;
    track("onboarding_back", { from: step, to: prev });
    setDirection(-1);
    setStep(prev);
  }

  function switchToFreelance() {
    setAccountKind("freelance");
    setDirection(-1);
    setStep("welcome");
    persistDraft({ accountKind: "freelance", step: "welcome" });
    track("onboarding_switch_to_freelance");
  }

  function openAgencyPricing(source: string) {
    setAccountKind("agency");
    setPanel("none");
    persistDraft({
      accountKind: "agency",
      pricing_source: source,
    });
    track("onboarding_agency_pricing_click", { source });
    router.push(AGENCY_PRICING_HREF);
  }

  async function finishFreelance(next: "dashboard" | "pay" = "dashboard") {
    setSaving(true);
    const inPreview = preview || isOnboardingPreview();
    track("onboarding_completed", {
      path: "freelance",
      preview: inPreview,
      display_name: displayName.trim(),
      business_name: businessName.trim(),
      country,
      industry: industry || null,
    });
    if (!inPreview && session?.userId) {
      helios?.identify(session.userId, {
        email: session.email,
        account_kind: "freelance",
        industry: industry || null,
        display_name: displayName.trim(),
        business_name: businessName.trim(),
        country,
        onboarding_completed: true,
      });
    }
    void helios?.flush();
    try {
      sessionStorage.removeItem(ONBOARDING_DRAFT_KEY);
      sessionStorage.removeItem(LEGACY_AGENCY_DRAFT_KEY);
    } catch {
      // ignore
    }
    if (!inPreview) {
      try {
        await saveOnboardingProfile({
          accessToken: session?.accessToken,
          userId: session?.userId,
          displayName: displayName.trim(),
          businessName: businessName.trim(),
          country,
          lang,
          industry: industry || undefined,
        });
      } catch (error) {
        console.warn("[kivo] onboarding save:", error);
      }
      completeOnboarding({
        displayName: displayName.trim(),
        businessName: businessName.trim(),
        country,
        industry: industry || undefined,
        lang,
      });
    }
    if (next === "pay") {
      router.replace(
        inPreview ? "/onboarding/payments?preview=1" : "/onboarding/payments"
      );
      return;
    }
    if (inPreview) {
      activateProductTourPreview();
      router.replace("/dashboard?tour=1");
      return;
    }
    clearProductTourSeen();
    router.replace("/dashboard?tour=1");
  }

  function saveAgencyDraft(extra?: Record<string, unknown>) {
    const draft = persistDraft({
      accountKind: "agency",
      invites: invites
        .filter((i) => i.email.trim() || i.name.trim())
        .map((i) => ({
          name: i.name.trim(),
          email: i.email.trim().toLowerCase(),
        })),
      ...extra,
    });
    track("onboarding_agency_draft_saved", {
      invite_count: Array.isArray(draft.invites) ? draft.invites.length : 0,
      team_size: teamSize,
      company_name_length: companyName.trim().length,
    });
    return draft;
  }

  function requestDemo() {
    const draft = saveAgencyDraft({ demo_requested: true });
    setDemoSent(true);
    const inviteRows = Array.isArray(draft.invites) ? draft.invites : [];
    track("onboarding_demo_requested", {
      company_name: companyName.trim(),
      invite_count: inviteRows.length,
      emails: inviteRows
        .map((i) => ("email" in i ? String(i.email || "") : ""))
        .filter(Boolean),
    });
    void helios?.flush();
  }
  function pickIndustry(id: IndustryId) {
    setIndustry(id);
    updateSessionMeta({ industry: id });
    track("onboarding_industry_selected", { industry: id });
  }

  const progress = stepProgress(step, accountKind);
  const text = onboardingCopy(lang);
  if (!ready || !loggedIn) {
    return <div className="fixed inset-0 bg-white" aria-busy="true" />;
  }

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-white text-[#0A0A0A]"
      style={{ overflowX: "hidden" }}
    >
      {previousStep(step) ? (
        <OnboardingBackButton label={text.backBadge} onClick={goBack} />
      ) : null}
      <div className="fixed top-4 right-4 z-[110] flex items-center gap-2 md:top-5 md:right-5">
        {preview ? (
          <span className="hidden rounded-full bg-[#F4F4F4] px-2.5 py-1 text-[11px] font-kraftig text-[#525252] sm:inline-flex">
            Admin preview
          </span>
        ) : null}
        <LocaleMenu theme="light" />
        <button
          type="button"
          onClick={() => {
            track("onboarding_dismissed", { preview });
            void helios?.flush();
            if (preview) {
              clearOnboardingPreview();
              router.replace("/dashboard/admin/preview");
              return;
            }
            router.replace("/dashboard");
          }}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#0A0A0A]/55 transition-colors hover:bg-[#F4F4F4]"
          aria-label={text.dismiss}
        >
          <X className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </div>

      <div
        className={cn(
          "mx-auto flex min-h-full w-full flex-col justify-center px-6 py-16",
          step === "welcome" ? "max-w-[760px]" : step === "freelance-profile" ? "max-w-[480px]" : "max-w-[420px]"
        )}
      >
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
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
            }
            className="w-full"
          >
        {step === "welcome" ? (
          <div className="flex flex-col items-center text-center">
            <Image
              src="/filary-mark.svg"
              alt="Filary"
              width={40}
              height={44}
              className="h-10 w-9"
              priority
            />
            <div className="mt-5">
              <StepMarks index={progress.index} total={progress.total} />
            </div>
            <h1 className="font-kraftig text-[34px] leading-[1.05] tracking-[-0.04em] md:text-[40px]">
              {text.welcomeTitle}
            </h1>
            <p className="mt-3 text-[15px] leading-6 text-[#737373]">
              {text.welcomeBody}
            </p>

            <div className="mt-8 grid w-full grid-cols-4 gap-3">
              {INDUSTRIES.map((item) => {
                const selected = industry === item.id;
                return (
                  <PressDepth
                    key={item.id}
                    tone="secondary"
                    block
                    marked={selected}
                    onClick={() => pickIndustry(item.id)}
                    aria-pressed={selected}
                    className="w-full"
                  >
                    <Image
                      src={item.mark}
                      alt=""
                      width={320}
                      height={320}
                      className="w-full object-contain"
                      style={{ height: 112 }}
                    />
                    <span className="mt-1 text-[12px] leading-4 text-[#0A0A0A]">
                      {item[lang]}
                    </span>
                  </PressDepth>
                );
              })}
            </div>

            <div className="mt-8" style={{ width: 220 }}>
              <PressDepth tone="action" onClick={startFlow} disabled={!industry} className="w-full">
                {text.continue}
              </PressDepth>
            </div>
          </div>
        ) : step === "freelance-profile" || step === "freelance-business" || step === "freelance-done" ? null : (
          <StepMarks index={progress.index} total={progress.total} />
        )}

        {step === "freelance-profile" ? (
          <div className="mx-auto flex w-full flex-col items-center text-center" style={{ maxWidth: 320 }}>
            <Image
              src="/filary-mark.svg"
              alt="Filary"
              width={40}
              height={44}
              className="h-10 w-9"
            />
            <div className="mt-5">
              <StepMarks index={progress.index} total={progress.total} />
            </div>
            <h1 className="font-kraftig text-[34px] leading-[1.05] tracking-[-0.04em]">
              {text.nameTitle}
            </h1>
            <div className="mt-8 w-full space-y-4 text-left">
              <Field
                label={text.nameLabel}
                value={displayName}
                onChange={setDisplayName}
                placeholder="Alex"
                autoFocus
              />
              <AdaptiveSelect
                label={text.civilityLabel}
                value={civility}
                placeholder={text.civilityPlaceholder}
                variant="onboarding"
                options={CIVILITIES.map((item) => ({ id: item.id, label: item[lang] }))}
                onChange={setCivility}
              />
              <div>
                <span className="text-[12px] text-[#737373]">{text.residence}</span>
                <button
                  type="button"
                  onClick={() => {
                    setCountryQuery("");
                    setPanel("country");
                  }}
                  className="mt-1.5 flex w-full items-center gap-3 rounded-full bg-[#F4F4F4] px-4 py-2.5 text-left text-[14px]"
                >
                  <img
                    src={countryFlagSrc(country)}
                    alt=""
                    width={22}
                    height={22}
                    className="h-[22px] w-[22px] rounded-full"
                  />
                  <span className="flex-1">{getCountryName(country, lang)}</span>
                  <ChevronRight className="h-4 w-4 text-[#0A0A0A]/40" strokeWidth={1.75} />
                </button>
              </div>
            </div>
            <div className="mt-8" style={{ width: 220 }}>
              <PressDepth
                tone="action"
                onClick={() => {
                  track("onboarding_freelance_profile", {
                    display_name_length: displayName.trim().length,
                    civility: civility || null,
                  });
                  goTo("freelance-business");
                }}
                disabled={displayName.trim().length < 2}
                className="w-full"
              >
                {text.continue}
              </PressDepth>
            </div>
          </div>
        ) : null}

        {step === "freelance-business" ? (
          <div className="mx-auto flex w-full flex-col items-center text-center" style={{ maxWidth: 320 }}>
            <Image
              src="/filary-mark.svg"
              alt="Filary"
              width={40}
              height={44}
              className="h-10 w-9"
            />
            <div className="mt-5">
              <StepMarks index={progress.index} total={progress.total} />
            </div>
            <h1 className="font-kraftig text-[34px] leading-[1.05] tracking-[-0.04em]">
              {text.businessTitle}
            </h1>
            <div className="mt-8 w-full space-y-4 text-left">
              <Field
                label={`${text.agencyNameLabel} (${text.agencyNameHint.toLowerCase()})`}
                value={businessName}
                onChange={setBusinessName}
                placeholder={text.businessPlaceholder}
                autoFocus
              />
              <SelectField
                label={text.revenueLabel}
                value={monthlyRevenue}
                placeholder={text.civilityPlaceholder}
                onChange={(value) => {
                  const match = REVENUES.find((item) => item.id === value);
                  setMonthlyRevenue(match ? match.id : "");
                }}
                options={REVENUES.map((item) => ({ id: item.id, label: item[lang] }))}
              />
              <Field
                label={text.emailLabel}
                value={businessEmail}
                onChange={setBusinessEmail}
                placeholder={text.emailPlaceholder}
                type="email"
              />
              <SelectField
                label={text.platformLabel}
                value={previousPlatform}
                placeholder={text.civilityPlaceholder}
                onChange={(value) => {
                  const match = PREVIOUS_PLATFORMS.find((item) => item.id === value);
                  setPreviousPlatform(match ? match.id : "");
                }}
                options={PREVIOUS_PLATFORMS.map((item) => ({ id: item.id, label: item[lang] }))}
              />
            </div>
            <div className="mt-8" style={{ width: 220 }}>
              <PressDepth
                tone="action"
                onClick={() => {
                  track("onboarding_freelance_business", {
                    business_name_length: businessName.trim().length,
                    monthly_revenue: monthlyRevenue || null,
                    previous_platform: previousPlatform || null,
                  });
                  goTo("freelance-done");
                }}
                disabled={
                  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessEmail.trim()) ||
                  !monthlyRevenue ||
                  !previousPlatform
                }
                className="w-full"
              >
                {text.continue}
              </PressDepth>
            </div>
          </div>
        ) : null}

        {step === "freelance-done" ? (
          <div className="mx-auto flex w-full flex-col items-center text-center" style={{ maxWidth: 420 }}>
            <Image
              src="/filary-mark.svg"
              alt="Filary"
              width={40}
              height={44}
              className="h-10 w-9"
            />
            <div className="mt-5">
              <StepMarks index={progress.index} total={progress.total} />
            </div>
            <h1 className="font-kraftig text-[34px] leading-[1.05] tracking-[-0.04em]">
              {text.readyTitle(displayName.trim() || text.there)}
            </h1>
            <Image
              src="/onboarding/scene-set.png"
              alt=""
              width={320}
              height={280}
              className="mt-6 object-contain"
              style={{ height: 150, width: 220 }}
            />
            <div className="mt-8 flex w-full items-end justify-center gap-3">
              <div style={{ width: 214 }}>
                <PressDepth
                  tone="secondary"
                  disabled={saving}
                  onClick={() => void finishFreelance("pay")}
                  className="w-full"
                >
                  <span style={{ whiteSpace: "nowrap" }}>{text.setupPay}</span>
                </PressDepth>
              </div>
              <div style={{ width: 148 }}>
                <PressDepth
                  tone="action"
                  disabled={saving}
                  onClick={() => void finishFreelance("dashboard")}
                  className="w-full"
                >
                  <span style={{ whiteSpace: "nowrap" }}>{saving ? text.opening : text.jumpIn}</span>
                </PressDepth>
              </div>
            </div>
          </div>
        ) : null}

        {step === "agency-company" ? (
          <StepShell
            title="Your agency"
            subtitle="Filary Entreprise is built for studios that need shared seats and lower fees."
          >
            <Field
              label="Company name"
              value={companyName}
              onChange={setCompanyName}
              placeholder="Atelier Collective"
              autoFocus
            />
            <AdaptiveSelect
              label="Team size"
              value={teamSize}
              variant="onboarding"
              className="mt-4"
              options={[
                { id: "2-5", label: "2–5 people" },
                { id: "6-15", label: "6–15 people" },
                { id: "16-40", label: "16–40 people" },
                { id: "40+", label: "40+ people" },
              ]}
              onChange={setTeamSize}
            />
            <PrimaryButton
              disabled={companyName.trim().length < 2}
              onClick={() => {
                track("onboarding_agency_company", {
                  company_name_length: companyName.trim().length,
                  team_size: teamSize,
                });
                goTo("agency-team");
              }}
            >
              Continue
            </PrimaryButton>
          </StepShell>
        ) : null}

        {step === "agency-team" ? (
          <StepShell
            title="Invite your team"
            subtitle="Add people now. We will keep these invites ready once Entreprise is active."
          >
            <div className="space-y-3">
              {invites.map((invite, index) => (
                <div
                  key={invite.id}
                  className="rounded-2xl bg-[#F4F4F4] p-3.5"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-[11px] uppercase tracking-[0.06em] text-[rgba(10,10,10,0.38)]">
                      Teammate {index + 1}
                    </p>
                    {invites.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setInvites((rows) =>
                            rows.filter((r) => r.id !== invite.id)
                          );
                          track("onboarding_agency_invite_remove");
                        }}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[rgba(10,10,10,0.38)] transition-colors hover:bg-white hover:text-[#0A0A0A]"
                        aria-label={`Remove teammate ${index + 1}`}
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    ) : null}
                  </div>
                  <input
                    value={invite.name}
                    onChange={(e) =>
                      setInvites((rows) =>
                        rows.map((r) =>
                          r.id === invite.id
                            ? { ...r, name: e.target.value }
                            : r
                        )
                      )
                    }
                    placeholder="Full name"
                    className="mb-2 w-full rounded-full bg-white px-3.5 py-2 text-[14px] outline-none"
                  />
                  <input
                    type="email"
                    value={invite.email}
                    onChange={(e) =>
                      setInvites((rows) =>
                        rows.map((r) =>
                          r.id === invite.id
                            ? { ...r, email: e.target.value }
                            : r
                        )
                      )
                    }
                    placeholder="work@agency.com"
                    className="w-full rounded-full bg-white px-3.5 py-2 text-[14px] outline-none"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setInvites((rows) => [
                  ...rows,
                  { id: rid(), name: "", email: "" },
                ]);
                track("onboarding_agency_invite_add");
              }}
              className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#F4F4F4] text-[13px] font-kraftig text-[#0A0A0A]"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Add another person
            </button>
            <PrimaryButton
              onClick={() => {
                saveAgencyDraft();
                goTo("agency-paywall");
              }}
            >
              Continue
            </PrimaryButton>
          </StepShell>
        ) : null}

        {step === "agency-paywall" ? (
          <StepShell
            title="Filary Entreprise"
            subtitle="Agency seats, shared delivery and 1.5% fees. Your company and invites are already saved."
          >
            <div className="rounded-2xl bg-[#F4F4F4] p-5">
              <p className="font-kraftig text-[18px]">Filary Entreprise</p>
              <p className="mt-1 text-[13px] text-[#737373]">
                From $29 / month · Annual available
              </p>
              <ul className="mt-4 space-y-2 text-[13px] text-[#737373]">
                <li>Shared team workspace</li>
                <li>Seats for your studio</li>
                <li>Client portals & retainers</li>
              </ul>
            </div>

            <p className="mt-4 text-[13px] leading-5 text-[#737373]">
              Everything you entered for {companyName.trim() || "your agency"}{" "}
              is stored securely so checkout and invites stay one click away.
            </p>

            <button
              type="button"
              onClick={() => openAgencyPricing("paywall")}
              className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#0A0A0A] font-kraftig text-[15px] text-white transition-opacity hover:opacity-[0.82]"
            >
              View Entreprise pricing
            </button>

            <button
              type="button"
              onClick={requestDemo}
              className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#F4F4F4] font-kraftig text-[14px] text-[#0A0A0A] transition-opacity hover:opacity-[0.82]"
            >
              {demoSent ? "Demo request saved" : "Send me a demo"}
            </button>

            <button
              type="button"
              onClick={switchToFreelance}
              className="mt-5 w-full text-center text-[13px] font-kraftig text-[#0A0A0A] underline underline-offset-2"
            >
              Continue as Freelance instead
            </button>

            <button
              type="button"
              onClick={() => {
                track("onboarding_sign_out");
                signOut();
                window.location.assign(authPageHref());
              }}
              className="mt-4 text-center text-[13px] text-[#737373] hover:text-[#0A0A0A]"
            >
              Use a different account
            </button>
          </StepShell>
        ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {panel !== "none" ? (
        <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/25 p-3 sm:items-center">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_20px_60px_rgba(10,10,10,0.18)]">
            <div className="flex items-center justify-between px-5 py-4">
              <p className="font-kraftig text-[15px]">
                {panel === "industry" ? text.industry : text.countryPanel}
              </p>
              <button
                type="button"
                onClick={() => setPanel("none")}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F4F4F4]"
                aria-label={text.close}
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {panel === "industry" ? (
              <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
                {INDUSTRIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIndustry(item.id);
                      track("onboarding_industry_selected", { industry: item.id });
                      setPanel("none");
                    }}
                    className={cn(
                      "flex w-full items-center rounded-2xl px-4 py-3.5 text-left font-kraftig text-[15px]",
                      industry === item.id ? "bg-[#F4F4F4]" : "hover:bg-[#F7F7F5]"
                    )}
                  >
                    {item[lang]}
                  </button>
                ))}
              </div>
            ) : null}

            {panel === "country" ? (
              <div className="flex max-h-[70vh] flex-col">
                <div className="px-4 pt-3 pb-2">
                  <input
                    value={countryQuery}
                    onChange={(e) => setCountryQuery(e.target.value)}
                    placeholder={text.searchCountries}
                    autoFocus
                    className="w-full rounded-full bg-[#F4F4F4] px-4 py-2.5 text-[14px] outline-none"
                  />
                </div>
                <div className="flex-1 overflow-y-auto px-2 pb-3">
                  {filteredCountries.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        setCountry(item.code);
                        setLocaleCountry(item.code);
                        track("onboarding_country_selected", {
                          country: item.code,
                        });
                        setPanel("none");
                      }}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[#F4F4F4]",
                        country === item.code && "bg-[#F4F4F4]"
                      )}
                    >
                      <img
                        src={countryFlagSrc(item.code)}
                        alt=""
                        width={28}
                        height={28}
                        className="h-7 w-7 rounded-full"
                        loading="lazy"
                      />
                      <span className="flex-1 text-[14px]">
                        {lang === "fr" ? item.nameFr : item.nameEn}
                      </span>
                      <span className="font-kraftig text-[12px] text-[#737373]">
                        {item.code}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StepShell({
  title,
  subtitle,
  onBack,
  backLabel = "Go back",
  children,
}: {
  title: string;
  subtitle: string;
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#0A0A0A]/55 transition-colors hover:bg-[#F4F4F4] hover:text-[#0A0A0A]"
            aria-label={backLabel}
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.75} />
          </button>
        ) : null}
        <Image
          src="/filary-logo-black.png"
          alt="Filary"
          width={879}
          height={260}
          className="h-5 w-auto object-contain"
          priority
        />
      </div>
      <h1 className="mt-8 font-kraftig text-[28px] leading-tight tracking-[-0.03em]">
        {title}
      </h1>
      <p className="mt-2 text-[14px] leading-5 text-[#737373]">{subtitle}</p>
      <div className="mt-7">{children}</div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  autoFocus = false,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
  type?: "text" | "email";
}) {
  return (
    <label className="block">
      <span className="text-[12px] text-[#737373]">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus={autoFocus}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-full bg-[#F4F4F4] px-4 py-2.5 text-[14px] outline-none placeholder:text-[rgba(10,10,10,0.38)]"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  placeholder,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: { id: string; label: string }[];
}) {
  return (
    <AdaptiveSelect
      label={label}
      value={value}
      placeholder={placeholder}
      variant="onboarding"
      options={options}
      onChange={onChange}
    />
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#0A0A0A] font-kraftig text-[15px] text-white transition-opacity hover:opacity-[0.82] disabled:opacity-45"
    >
      {children}
    </button>
  );
}
