"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

import { ErrorMessage } from "@heroui/react";

import { useAuth } from "@/components/auth/AuthProvider";
import { getSupabaseBrowserConfig } from "@/lib/supabase/browser";
import { usePanelLocale } from "@/lib/panel/panel-locale";

const COPY = {
  fr: {
    title: "Nouveau mot de passe",
    subtitle: "Choisis le mot de passe de ce compte.",
    password: "Mot de passe",
    save: "Enregistrer",
    waiting: "Un instant...",
    missing: "Ouvre le lien reçu par email pour choisir le mot de passe.",
    short: "Le mot de passe doit faire au moins 8 caractères.",
    failed: "Impossible d'enregistrer ce mot de passe.",
  },
  en: {
    title: "New password",
    subtitle: "Choose the password for this account.",
    password: "Password",
    save: "Save",
    waiting: "Please wait...",
    missing: "Open the link from your email to choose the password.",
    short: "Password must be at least 8 characters.",
    failed: "Could not save this password.",
  },
} as const;

export default function ResetPasswordPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const { lang } = usePanelLocale();
  const t = COPY[lang];
  const [password, setPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { url, anonKey, configured } = getSupabaseBrowserConfig();
    if (!configured) return;
    const sb = createClient(url, anonKey, {
      auth: { detectSessionInUrl: true, persistSession: true, autoRefreshToken: false },
    });
    const { data } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError(t.short);
      return;
    }
    const { url, anonKey, configured } = getSupabaseBrowserConfig();
    if (!configured) {
      setError(t.failed);
      return;
    }
    setLoading(true);
    try {
      const sb = createClient(url, anonKey, {
        auth: { detectSessionInUrl: true, persistSession: true, autoRefreshToken: false },
      });
      const { error: updateError } = await sb.auth.updateUser({ password });
      if (updateError) {
        setError(t.failed);
        return;
      }
      const { data } = await sb.auth.getSession();
      const session = data.session;
      if (!session) {
        setError(t.missing);
        return;
      }
      signIn({
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
        userId: session.user.id,
        email: session.user.email ?? undefined,
        onboardingCompleted: false,
        appRole: "user",
      });
      router.push("/onboarding");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-full items-center justify-center bg-white px-6">
      <form onSubmit={onSubmit} className="w-full max-w-[360px]">
        <h1 className="font-kraftig text-[28px] leading-tight tracking-[-0.03em] text-[#0A0A0A]">{t.title}</h1>
        <p className="mt-2 text-[14px] text-[#737373]">{ready ? t.subtitle : t.missing}</p>
        {ready ? (
          <label className="mt-6 block">
            <span className="text-[12px] text-[#737373]">{t.password}</span>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              className="mt-1.5 w-full rounded-full bg-[#F4F4F4] px-4 py-2.5 text-[14px] text-[#0A0A0A] outline-none"
            />
          </label>
        ) : null}
        {error ? (
          <ErrorMessage className="mt-3">{error}</ErrorMessage>
        ) : null}
        {ready ? (
          <button
            type="submit"
            disabled={loading}
            className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#0A0A0A] font-kraftig text-[14px] text-white disabled:opacity-45"
          >
            {loading ? t.waiting : t.save}
          </button>
        ) : null}
      </form>
    </main>
  );
}
