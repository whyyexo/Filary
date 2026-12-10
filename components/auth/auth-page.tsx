"use client";

import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { heliosPublicEndpoint } from "@/lib/helios/endpoint";
import { getHelios, initHelios } from "@/lib/helios/sdk";

import { ErrorMessage } from "@heroui/react";

import { useAuth } from "@/components/auth/AuthProvider";
import { DitheringShader } from "@/components/ui/dithering-shader";
import { LocaleMenu } from "@/components/ui/locale-menu";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import {
  findInviteByCode,
  inviteForcesDemo,
  recordRedemption,
} from "@/lib/admin/invite-links";
import {
  clearPendingInvite,
  readPendingInvite,
  savePendingInvite,
} from "@/lib/admin/pending-invite";
import { enterDemoGuestSession } from "@/lib/auth/demo-guest";
import { loadOnboardingProfile } from "@/lib/auth/onboarding-profile";
import {
  appHomeOrigin,
  authCallbackHref,
  authResetHref,
  navigateAfterAuth,
} from "@/lib/auth/public-url";
import { readSession } from "@/lib/auth/session";
import {
  signInWithGooglePopup,
  signInWithMicrosoftPopup,
} from "@/lib/firebase/client";
import { applyInviteDemo } from "@/lib/panel/demo-mode";
import { startDiscordOAuth } from "@/lib/supabase/oauth-browser";
import { cn } from "@/lib/utils";

type OAuthProvider = "google" | "discord" | "microsoft";

const COPY = {
  fr: {
    title: "Bienvenue",
    email: "E-mail",
    password: "Mot de passe",
    confirmPassword: "Confirmer le mot de passe",
    continue: "Continuer",
    login: "Se connecter",
    signup: "Créer mon mot de passe",
    back: "Changer d’email",
    loginHint: "Compte trouvé — entrez votre mot de passe.",
    signupHint:
      "Nouveau ici — choisissez un mot de passe (8 caractères min., lettres et chiffres).",
    passwordRules: "Au moins 8 caractères.",
    passwordMismatch: "Les mots de passe ne correspondent pas.",
    switchToSignup: "Pas de compte ? Créer un mot de passe",
    switchToLogin: "Déjà un compte ? Se connecter",
    or: "ou",
    forgot: "Mot de passe oublié ?",
    signupClosed: "La création de compte est fermée pour l’instant.",
    badLogin: "Connexion impossible. Réessayez.",
    badEmail: "Entrez une adresse e-mail valide.",
    checkEmailTitle: "Vérifie ta boîte mail",
    checkEmailBody:
      "On t’a envoyé un lien de confirmation. Ouvre-le, puis reviens te connecter pour envoyer des factures et recevoir des paiements.",
    checkEmailResend: "Renvoyer le lien",
    checkEmailResent: "Lien renvoyé.",
    checkEmailBack: "Retour à la connexion",
    google: "Google",
    discord: "Discord",
    microsoft: "Microsoft",
    waiting: "Connexion…",
  },
  en: {
    title: "Welcome",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm password",
    continue: "Continue",
    login: "Log in",
    signup: "Create password",
    back: "Use a different email",
    loginHint: "Account found — enter your password.",
    signupHint:
      "New here — choose a password (8+ characters, letters and numbers).",
    passwordRules: "At least 8 characters.",
    passwordMismatch: "Passwords don’t match.",
    switchToSignup: "No account? Create a password",
    switchToLogin: "Already have an account? Log in",
    or: "or",
    forgot: "Forgot password?",
    signupClosed: "Account creation is closed for now.",
    badLogin: "Couldn’t sign in. Try again.",
    badEmail: "Enter a valid email address.",
    checkEmailTitle: "Check your email",
    checkEmailBody:
      "We sent a confirmation link. Open it, then come back to log in before sending invoices or taking payments.",
    checkEmailResend: "Resend link",
    checkEmailResent: "Link sent again.",
    checkEmailBack: "Back to log in",
    google: "Google",
    discord: "Discord",
    microsoft: "Microsoft",
    waiting: "Signing in…",
  },
} as const;

function ensureHelios() {
  const existing = getHelios();
  if (existing) return existing;
  const apiKey = process.env.NEXT_PUBLIC_HELIOS_KEY || "hk_filary_local";
  return initHelios({
    apiKey,
    endpoint: heliosPublicEndpoint(),
    autoPageviews: false,
  });
}

function loginError(
  t: (typeof COPY)["fr"] | (typeof COPY)["en"],
  error: string | undefined
) {
  if (error === "Account creation is closed.") return t.signupClosed;
  return error || t.badLogin;
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#5865F2"
        d="M20.317 4.37a19.8 19.8 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.3 18.3 0 0 0-5.487 0 12.6 12.6 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.7 19.7 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.08.08 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14 14 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.292a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .079.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.8 19.8 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"
      />
    </svg>
  );
}

function MicrosoftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path fill="#F25022" d="M3 3h8.5v8.5H3z" />
      <path fill="#7FBA00" d="M12.5 3H21v8.5h-8.5z" />
      <path fill="#00A4EF" d="M3 12.5h8.5V21H3z" />
      <path fill="#FFB900" d="M12.5 12.5H21V21h-8.5z" />
    </svg>
  );
}

export default function AuthPageClient() {
  const searchParams = useSearchParams();
  const { signIn } = useAuth();
  const { lang, country, setLang, setCountry } = usePanelLocale();
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<"email" | "password" | "check-email">(
    "email"
  );
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null);
  const [inviteBanner, setInviteBanner] = useState<string | null>(null);
  const [forceDemoInvite, setForceDemoInvite] = useState(false);

  const t = COPY[lang];

  useEffect(() => {
    const code = searchParams?.get("invite") || searchParams?.get("ref");
    if (!code) {
      const pending = readPendingInvite();
      if (pending) {
        setForceDemoInvite(pending.forceDemo);
        setInviteBanner(
          pending.forceDemo
            ? `${pending.label} — Demo access`
            : `Invite: ${pending.label}`
        );
      }
      return;
    }
    const link = findInviteByCode(code);
    if (!link) return;
    const forceDemo = inviteForcesDemo(link.type);
    savePendingInvite({
      code: link.code,
      type: link.type,
      label: link.label,
      forceDemo,
      savedAt: new Date().toISOString(),
    });
    if (forceDemo) applyInviteDemo(link.type);
    setForceDemoInvite(forceDemo);
    setInviteBanner(
      forceDemo ? `${link.label} — Demo access` : `Invite: ${link.label}`
    );
  }, [searchParams]);

  useEffect(() => {
    ensureHelios()?.track("auth_page_view", {
      path: typeof window !== "undefined" ? window.location.pathname : "/auth",
      referrer: document.referrer || null,
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        window.location.assign(appHomeOrigin());
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  async function finishSession(input: {
    provider: string;
    accessToken: string;
    refreshToken?: string;
    userId?: string;
    email: string;
    displayName?: string | null;
    created?: boolean;
  }) {
    const helios = ensureHelios();
    const prior = readSession();
    const saved = input.userId
      ? await loadOnboardingProfile(input.accessToken, input.userId)
      : null;
    const completed = Boolean(saved?.completed || prior?.onboardingCompleted);
    if (saved?.lang) setLang(saved.lang);
    if (saved?.country) setCountry(saved.country);

    const pending = readPendingInvite();
    if (pending) {
      recordRedemption({
        code: pending.code,
        type: pending.type,
        email: input.email,
      });
      if (pending.forceDemo) applyInviteDemo(pending.type);
      clearPendingInvite();
    }

    signIn({
      accessToken: input.accessToken,
      refreshToken: input.refreshToken,
      userId: input.userId,
      email: input.email,
      onboardingCompleted: completed,
      displayName:
        saved?.displayName ||
        input.displayName ||
        prior?.displayName ||
        undefined,
      businessName: saved?.businessName || prior?.businessName,
      industry: saved?.industry || prior?.industry,
      appRole: "user",
      country: saved?.country || country,
      lang: saved?.lang || lang,
    });

    helios?.identify(input.userId ?? input.email, {
      email: input.email,
      lang,
      country,
    });
    helios?.track(
      completed || !input.created ? "login_success" : "account_created",
      { provider: input.provider, lang, country }
    );

    navigateAfterAuth(completed ? "/dashboard" : "/onboarding");
  }

  async function finishFirebaseSession(
    provider: "google" | "microsoft",
    result: {
      idToken: string;
      email: string;
      displayName: string | null;
    }
  ) {
    const helios = ensureHelios();
    const res = await fetch("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: result.idToken }),
    });
    const payload = (await res.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      accessToken?: string;
      refreshToken?: string;
      user?: { id?: string; email?: string };
      displayName?: string | null;
    } | null;

    if (!res.ok || !payload?.ok || !payload.accessToken) {
      helios?.track("login_failure", {
        error: payload?.error ?? `${provider}_failed`,
        provider,
      });
      setError(loginError(t, payload?.error));
      return;
    }

    await finishSession({
      provider,
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      userId: payload.user?.id,
      email: payload.user?.email || result.email || "",
      displayName: payload.displayName || result.displayName,
    });
  }

  async function onContinueEmail() {
    setError(null);
    const nextEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
      setError(t.badEmail);
      return;
    }
    setAuthLoading(true);
    const helios = ensureHelios();
    helios?.track("auth_email_continue", { lang, country });
    try {
      const res = await fetch("/api/auth/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: nextEmail }),
      });
      const payload = (await res.json().catch(() => null)) as {
        ok?: boolean;
        exists?: boolean | null;
        unknown?: boolean;
        error?: string;
      } | null;
      if (!res.ok || !payload?.ok) {
        setError(loginError(t, payload?.error));
        return;
      }
      setEmail(nextEmail);
      // Unknown (no service role): default to login; signup still available if login fails.
      setAuthMode(payload.exists === false ? "signup" : "login");
      setPassword("");
      setStep("password");
    } catch (err) {
      setError(err instanceof Error ? err.message : t.badLogin);
    } finally {
      setAuthLoading(false);
    }
  }

  async function onPassword(mode: "login" | "signup" = authMode) {
    setError(null);
    if (password.length < 8) {
      setError(t.passwordRules);
      return;
    }
    if (mode === "signup") {
      if (password !== confirmPassword) {
        setError(t.passwordMismatch);
        return;
      }
    }
    setAuthLoading(true);
    const helios = ensureHelios();
    helios?.track(mode === "signup" ? "signup_attempt" : "login_attempt", {
      provider: "email",
      lang,
      country,
    });

    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          mode,
        }),
      });
      const payload = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        accessToken?: string;
        refreshToken?: string;
        user?: { id?: string; email?: string };
        accountExists?: boolean;
        needsEmailConfirmation?: boolean;
      } | null;

      if (payload?.ok && payload.needsEmailConfirmation) {
        setStep("check-email");
        setResendMsg(null);
        return;
      }

      if (!res.ok || !payload?.ok || !payload.accessToken) {
        helios?.track("login_failure", {
          error: payload?.error ?? "email_failed",
          provider: "email",
        });
        setError(loginError(t, payload?.error));
        return;
      }

      await finishSession({
        provider: "email",
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken,
        userId: payload.user?.id,
        email: payload.user?.email || email.trim(),
        created: mode === "signup",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.badLogin);
    } finally {
      setAuthLoading(false);
    }
  }

  async function onResendConfirm() {
    setResendMsg(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(payload?.error || t.badLogin);
        return;
      }
      setResendMsg(t.checkEmailResent);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.badLogin);
    } finally {
      setAuthLoading(false);
    }
  }

  async function onOAuth(provider: OAuthProvider) {
    setError(null);
    setOauthLoading(provider);
    const helios = ensureHelios();
    helios?.track("oauth_click", { provider, lang, country });

    try {
      if (provider === "discord") {
        const redirectTo = authCallbackHref();
        const started = await startDiscordOAuth(redirectTo);
        if (!started.ok) {
          setError(started.error);
          return;
        }
        // Browser navigates to Discord.
        return;
      }

      const result =
        provider === "google"
          ? await signInWithGooglePopup()
          : await signInWithMicrosoftPopup();

      if (!result.ok) {
        setError(result.error);
        return;
      }

      await finishFirebaseSession(provider, result);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.badLogin);
    } finally {
      setOauthLoading(null);
    }
  }

  function openDemoDashboard() {
    const pending = readPendingInvite();
    const code =
      searchParams?.get("invite") ||
      searchParams?.get("ref") ||
      pending?.code ||
      "TEST-DEMO";
    const link = findInviteByCode(code);
    const type = link?.type ?? pending?.type ?? "tester";
    const guest = enterDemoGuestSession({
      code: link?.code ?? code,
      type,
    });
    signIn(guest);
    navigateAfterAuth("/dashboard");
  }

  const busy = authLoading || oauthLoading !== null;

  return (
    <div className="fixed inset-0 z-[100] grid overflow-hidden bg-white text-[#0A0A0A] lg:grid-cols-2">
      <div className="relative hidden h-full min-h-0 w-full lg:block">
        <div
          className="absolute overflow-hidden rounded-[28px]"
          style={{
            inset: 16,
            background: "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)",
          }}
        >
          <DitheringShader
            shape="wave"
            type="8x8"
            colorBack="#3D3A8C"
            colorFront="#F2896B"
            pxSize={3}
            speed={0.6}
          />
        </div>
      </div>

      <div className="relative min-h-0 overflow-y-auto bg-white">
        <div className="absolute top-4 right-4 z-[110] flex items-center gap-2 md:top-5 md:right-5">
          <LocaleMenu theme="light" />
          <button
            type="button"
            onClick={() => window.location.assign(appHomeOrigin())}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#0A0A0A]/55 transition-colors hover:bg-[#F4F4F4] hover:text-[#0A0A0A]"
            aria-label="Close login"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mx-auto flex min-h-full w-full max-w-[360px] flex-col justify-center px-6 py-16">
          <div className="mb-8">
            <Image
              src="/filary-logo-black.png"
              alt="Filary"
              width={879}
              height={260}
              className="h-5 w-auto object-contain"
            />
            <h1 className="mt-6 font-kraftig text-[28px] leading-tight tracking-[-0.03em] text-[#0A0A0A]">
              {t.title}
            </h1>
            {inviteBanner ? (
              <p className="mt-3 rounded-[12px] bg-[#F4F4F4] px-3 py-2 text-[13px] text-[#0A0A0A]">
                {inviteBanner}
              </p>
            ) : null}
            {forceDemoInvite ? (
              <button
                type="button"
                onClick={openDemoDashboard}
                className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#0A0A0A] font-kraftig text-[14px] text-white transition-opacity hover:opacity-[0.82]"
              >
                Open Demo dashboard
              </button>
            ) : null}
          </div>

          {!forceDemoInvite ? (
            <div className="flex flex-col gap-2.5">
              <form
                className="flex flex-col gap-2.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (step === "check-email") return;
                  if (step === "email") void onContinueEmail();
                  else void onPassword(authMode);
                }}
              >
                <label className="sr-only" htmlFor="auth-email">
                  {t.email}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (step === "password") {
                      setStep("email");
                      setPassword("");
                    }
                  }}
                  placeholder={t.email}
                  disabled={busy || step === "password"}
                  className="h-11 w-full rounded-full border-0 bg-[#F2F2F2] px-4 text-[14px] text-[#0A0A0A] outline-none placeholder:text-[#A3A3A3] focus-visible:ring-2 focus-visible:ring-[#007AFF] disabled:opacity-45"
                />

                {step === "password" ? (
                  <>
                    <p className="px-1 text-[12px] text-[#737373]">
                      {authMode === "signup" ? t.signupHint : t.loginHint}
                    </p>
                    <label className="sr-only" htmlFor="auth-password">
                      {t.password}
                    </label>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={
                          authMode === "signup"
                            ? "new-password"
                            : "current-password"
                        }
                        required
                        minLength={8}
                        autoFocus
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t.password}
                        disabled={busy}
                        className="h-11 w-full rounded-full border-0 bg-[#F2F2F2] px-4 pr-16 text-[14px] text-[#0A0A0A] outline-none placeholder:text-[#A3A3A3] focus-visible:ring-2 focus-visible:ring-[#007AFF] disabled:opacity-45"
                      />
                      <button
                        type="button"
                        className="absolute top-1/2 right-3 -translate-y-1/2 text-[12px] text-[#737373]"
                        onClick={() => setShowPassword((v) => !v)}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    {authMode === "signup" ? (
                      <>
                        <label className="sr-only" htmlFor="auth-password-confirm">
                          {t.confirmPassword}
                        </label>
                        <input
                          id="auth-password-confirm"
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          required
                          minLength={8}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder={t.confirmPassword}
                          disabled={busy}
                          className="h-11 w-full rounded-full border-0 bg-[#F2F2F2] px-4 text-[14px] text-[#0A0A0A] outline-none placeholder:text-[#A3A3A3] focus-visible:ring-2 focus-visible:ring-[#007AFF] disabled:opacity-45"
                        />
                        <p className="px-1 text-[11px] text-[#A3A3A3]">
                          {t.passwordRules}
                        </p>
                      </>
                    ) : null}
                  </>
                ) : null}

                {step === "check-email" ? (
                  <div className="space-y-3 px-1 py-2 text-center">
                    <h2 className="font-kraftig text-[18px] text-[#0A0A0A]">
                      {t.checkEmailTitle}
                    </h2>
                    <p className="text-[13px] leading-5 text-[#737373]">
                      {t.checkEmailBody}
                    </p>
                    <p className="text-[13px] font-kraftig text-[#0A0A0A]">
                      {email}
                    </p>
                    {resendMsg ? (
                      <p className="text-[12px] text-[#1C8A5C]">{resendMsg}</p>
                    ) : null}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onResendConfirm()}
                      className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#0A0A0A] px-4 font-kraftig text-[14px] text-white disabled:opacity-45"
                    >
                      {t.checkEmailResend}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setStep("password");
                        setAuthMode("login");
                        setPassword("");
                        setConfirmPassword("");
                        setError(null);
                      }}
                      className="text-[12px] text-[#737373] underline-offset-2 hover:underline"
                    >
                      {t.checkEmailBack}
                    </button>
                  </div>
                ) : null}

                {step !== "check-email" ? (
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#0A0A0A] px-4 font-kraftig text-[14px] text-white transition-opacity hover:opacity-[0.88] disabled:opacity-45"
                >
                  {authLoading
                    ? t.waiting
                    : step === "email"
                      ? t.continue
                      : authMode === "signup"
                        ? t.signup
                        : t.login}
                </button>
                ) : null}

                {step === "password" ? (
                  <div className="flex flex-col gap-2 px-1 pt-0.5">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setStep("email");
                          setPassword("");
                          setError(null);
                        }}
                        className="text-[12px] text-[#737373] underline-offset-2 transition-colors hover:text-[#0A0A0A] hover:underline"
                      >
                        {t.back}
                      </button>
                      {authMode === "login" ? (
                  <Link
                    href={authResetHref()}
                    className="text-[12px] text-[#737373] underline-offset-2 transition-colors hover:text-[#0A0A0A] hover:underline"
                  >
                    {t.forgot}
                  </Link>
                      ) : (
                        <span />
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setAuthMode(authMode === "login" ? "signup" : "login");
                        setError(null);
                      }}
                      className="text-left text-[12px] text-[#737373] underline-offset-2 transition-colors hover:text-[#0A0A0A] hover:underline"
                    >
                      {authMode === "login" ? t.switchToSignup : t.switchToLogin}
                    </button>
                  </div>
                ) : null}
              </form>

              {step === "email" ? (
                <>
                  <div className="my-1 flex items-center gap-3">
                    <div className="h-px flex-1 bg-[#E8E8E8]" />
                    <span className="text-[11px] text-[#A3A3A3]">{t.or}</span>
                    <div className="h-px flex-1 bg-[#E8E8E8]" />
                  </div>

                  <button
                    type="button"
                    onClick={() => void onOAuth("google")}
                    disabled={busy}
                    className={cn(
                      "inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full bg-[#F2F2F2] px-4 text-[14px] text-[#0A0A0A] transition-opacity hover:opacity-[0.88] disabled:opacity-45"
                    )}
                  >
                    <GoogleIcon className="h-[18px] w-[18px] shrink-0" />
                    <span className="font-kraftig tracking-[-0.01em]">
                      {oauthLoading === "google" ? t.waiting : t.google}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void onOAuth("discord")}
                    disabled={busy}
                    className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full bg-[#F2F2F2] px-4 text-[14px] text-[#0A0A0A] transition-opacity hover:opacity-[0.88] disabled:opacity-45"
                  >
                    <DiscordIcon className="h-[18px] w-[18px] shrink-0" />
                    <span className="font-kraftig tracking-[-0.01em]">
                      {oauthLoading === "discord" ? t.waiting : t.discord}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void onOAuth("microsoft")}
                    disabled={busy}
                    className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full bg-[#F2F2F2] px-4 text-[14px] text-[#0A0A0A] transition-opacity hover:opacity-[0.88] disabled:opacity-45"
                  >
                    <MicrosoftIcon className="h-[18px] w-[18px] shrink-0" />
                    <span className="font-kraftig tracking-[-0.01em]">
                      {oauthLoading === "microsoft" ? t.waiting : t.microsoft}
                    </span>
                  </button>
                </>
              ) : null}

              {error ? (
                <div className="pt-1">
                  <ErrorMessage>{error}</ErrorMessage>
                </div>
              ) : null}
            </div>
          ) : null}

          <p className="mt-8 text-center text-[12px] text-[rgba(10,10,10,0.38)]">
            By continuing you agree to Filary&apos;s{" "}
            <Link
              href="/legal/terms"
              className="underline underline-offset-2 transition-opacity hover:text-[#0A0A0A] hover:opacity-80"
            >
              terms of use
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
