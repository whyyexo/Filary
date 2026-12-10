"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import {
  clearPendingInvite,
  readPendingInvite,
} from "@/lib/admin/pending-invite";
import { recordRedemption } from "@/lib/admin/invite-links";
import { loadOnboardingProfile } from "@/lib/auth/onboarding-profile";
import { authPageHref, navigateAfterAuth } from "@/lib/auth/public-url";
import { readSession } from "@/lib/auth/session";
import { applyInviteDemo } from "@/lib/panel/demo-mode";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { getOAuthSupabaseClient } from "@/lib/supabase/oauth-browser";

export default function AuthCallbackPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const { lang, country, setLang, setCountry } = usePanelLocale();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function finish() {
      const client = getOAuthSupabaseClient();
      if (!client) {
        setError("Supabase n’est pas configuré.");
        return;
      }

      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");
      const oauthError =
        url.searchParams.get("error_description") ||
        url.searchParams.get("error");

      if (oauthError) {
        setError(oauthError);
        return;
      }

      if (code) {
        const { data, error: exchangeError } =
          await client.auth.exchangeCodeForSession(code);
        if (exchangeError || !data.session?.access_token) {
          if (!cancelled) {
            setError(exchangeError?.message || "Impossible de finaliser Discord.");
          }
          return;
        }

        if (cancelled) return;

        const session = data.session;
        const emailValue = session.user.email || "";
        const prior = readSession();
        const saved = session.user.id
          ? await loadOnboardingProfile(session.access_token, session.user.id)
          : null;
        const completed = Boolean(saved?.completed || prior?.onboardingCompleted);
        if (saved?.lang) setLang(saved.lang);
        if (saved?.country) setCountry(saved.country);

        const pending = readPendingInvite();
        if (pending) {
          recordRedemption({
            code: pending.code,
            type: pending.type,
            email: emailValue,
          });
          if (pending.forceDemo) applyInviteDemo(pending.type);
          clearPendingInvite();
        }

        const meta = session.user.user_metadata || {};
        signIn({
          accessToken: session.access_token,
          refreshToken: session.refresh_token,
          userId: session.user.id,
          email: emailValue,
          onboardingCompleted: completed,
          displayName:
            saved?.displayName ||
            (typeof meta.full_name === "string" ? meta.full_name : null) ||
            (typeof meta.name === "string" ? meta.name : null) ||
            prior?.displayName ||
            undefined,
          businessName: saved?.businessName || prior?.businessName,
          industry: saved?.industry || prior?.industry,
          appRole: "user",
          country: saved?.country || country,
          lang: saved?.lang || lang,
        });

        navigateAfterAuth(completed ? "/dashboard" : "/onboarding");
        return;
      }

      // Already have a session from detectSessionInUrl hash flow
      const { data } = await client.auth.getSession();
      if (data.session?.access_token) {
        navigateAfterAuth("/dashboard");
        return;
      }

      setError("Lien de connexion invalide ou expiré.");
    }

    void finish();
    return () => {
      cancelled = true;
    };
  }, [router, signIn, lang, country, setLang, setCountry]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-white px-6 text-[#0A0A0A]">
      <div className="max-w-sm text-center">
        <p className="font-kraftig text-[16px]">
          {error ? "Connexion impossible" : "Connexion en cours…"}
        </p>
        {error ? (
          <>
            <p className="mt-2 text-[14px] text-[#737373]">{error}</p>
            <button
              type="button"
              onClick={() => {
                window.location.assign(authPageHref());
              }}
              className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-[#0A0A0A] px-5 text-[13px] text-white"
            >
              Retour
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
