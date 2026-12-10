"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { ProfileOrb } from "@/components/panel/profile-orb";
import { PanelShell } from "@/components/panel/panel-shell";
import { RemindersSettingsCard } from "@/components/panel/reminders-settings-card";
import { StripeConnectCard } from "@/components/panel/stripe-connect-card";
import { AdaptiveSelect } from "@/components/ui/adaptive-select";
import { KivoButton } from "@/components/ui/kivo-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { updateSessionMeta } from "@/lib/auth/session";
import { WORLD_COUNTRIES } from "@/lib/countries";
import {
  fetchLiveUsername,
  normalizeUsernameSuggestion,
  readDemoUsername,
  saveUsername,
} from "@/lib/files/username";
import { usePanelDemo, type DemoSource } from "@/lib/panel/demo-mode";
import { getPanelIdentity } from "@/lib/panel/identity";
import {
  readInvoiceBranding,
  writeInvoiceBranding,
  type InvoiceBranding,
} from "@/lib/panel/invoice-branding";
import {
  getTaxPreset,
  TAX_PRESETS,
  type TaxPresetId,
} from "@/lib/panel/tax-presets";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { usePanelTheme, type PanelThemePreference } from "@/lib/panel/panel-theme";
import {
  hasBusinessName,
  isServiceType,
  readSetupChoice,
  SERVICE_TYPES,
  writeSetupChoice,
  type ServiceType,
} from "@/lib/panel/setup";
import { cn } from "@/lib/utils";

type Tab = "profile" | "payments" | "appearance" | "workspace";

type StripeStatus = {
  connected: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
};

function rememberedStripe(): StripeStatus {
  const saved = readSetupChoice();
  const on = saved.rail === "stripe" && saved.connected;
  return { connected: on, chargesEnabled: on, payoutsEnabled: false };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SERVICE_KEY: Record<ServiceType, string> = {
  design: "setup.svcDesign",
  development: "setup.svcDevelopment",
  marketing: "setup.svcMarketing",
  photo: "setup.svcPhoto",
  writing: "setup.svcWriting",
  consulting: "setup.svcConsulting",
  architecture: "setup.svcArchitecture",
  other: "setup.svcOther",
};

function isTab(value: string | null | undefined): value is Tab {
  return value === "profile" || value === "payments" || value === "appearance" || value === "workspace";
}

function ownEmail(value?: string | null) {
  const next = value?.trim() || "";
  if (!EMAIL.test(next)) return "";
  if (next.endsWith("@kivo.local") || next === "alex@alexstudio.co") return "";
  return next;
}

function realBusiness(value?: string | null) {
  return hasBusinessName(value) ? value!.trim() : "";
}

function settingsTabFromPath(pathname: string | null): Tab {
  const section = pathname?.split("/")[3];
  if (isTab(section)) return section;
  return "profile";
}

export default function PanelSettingsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { session, signOut } = useAuth();
  const { demoEnabled, setDemoEnabled, demoSource } = usePanelDemo();
  const live = usePanelLive();
  const { t, lang, setLang, country, setCountry } = usePanelLocale();
  const { preference, setPreference } = usePanelTheme();
  const identity = getPanelIdentity(session, demoEnabled);
  const tab = settingsTabFromPath(pathname);
  const [saved, setSaved] = useState(false);
  const [stripe, setStripe] = useState<StripeStatus>(rememberedStripe);

  useEffect(() => {
    let cancel = false;
    void (async () => {
      try {
        const res = await fetch("/api/billing/connect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sync: true }),
        });
        const data = (await res.json().catch(() => null)) as StripeStatus | null;
        if (cancel || !res.ok || !data) return;
        const next = {
          connected: Boolean(data.connected),
          chargesEnabled: Boolean(data.chargesEnabled),
          payoutsEnabled: Boolean(data.payoutsEnabled),
        };
        setStripe(next);
        if (next.connected) writeSetupChoice({ rail: "stripe", connected: true });
      } catch {
        // Keep the last known status. The tab must not fall back to a loading line.
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    const legacy = searchParams?.get("tab");
    if (!isTab(legacy) || legacy === "profile") return;
    router.replace(`/dashboard/settings/${legacy}`);
  }, [searchParams, router]);

  function flashSaved() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  }

  const hint =
    tab === "profile"
      ? t("settings.profileHint")
      : tab === "payments"
        ? t("settings.paymentsHint")
        : tab === "appearance"
          ? t("settings.appearanceHint")
          : t("settings.workspaceHint");

  return (
    <PanelShell
      wide
      title={t(
        tab === "profile"
          ? "settings.tabProfile"
          : tab === "payments"
            ? "settings.tabPayments"
            : tab === "appearance"
              ? "settings.tabAppearance"
              : "settings.tabWorkspace"
      )}
      headerActions={
        saved ? (
          <p className="text-[13px] text-[var(--panel-growth)]">{t("settings.saved")}</p>
        ) : null
      }
    >
      <p className="mb-5 text-[13px] text-[var(--panel-text-muted)]">{hint}</p>

      {tab === "profile" ? (
        <ProfileTab
          seed={identity.avatarSeed}
          name={identity.displayName}
          business={realBusiness(identity.businessName)}
          email={identity.email}
          industry={isServiceType(session?.industry) ? session.industry : ""}
          country={session?.country || country || "CA"}
          lang={lang}
          demoEnabled={demoEnabled}
          accessToken={session?.accessToken}
          userId={session?.userId}
          workspaceId={live.data?.workspaceId}
          onSaved={flashSaved}
          onCountry={(code) => {
            setCountry(code);
            updateSessionMeta({ country: code });
          }}
        />
      ) : null}

      {tab === "payments" ? (
        <PaymentsTab stripe={stripe} onStripe={setStripe} onSaved={flashSaved} />
      ) : null}

      {tab === "appearance" ? (
        <AppearanceTab
          preference={preference}
          onPreference={setPreference}
          lang={lang}
          onLang={(next) => {
            setLang(next);
            updateSessionMeta({ lang: next });
            flashSaved();
          }}
        />
      ) : null}

      {tab === "workspace" ? (
        <WorkspaceTab
          demoEnabled={demoEnabled}
          demoSource={demoSource}
          liveHint={
            demoEnabled
              ? t("settings.liveOffDemo")
              : live.status === "ready"
                ? t("settings.liveConnected", { name: live.data?.workspaceName || "workspace" })
                : live.status === "loading"
                  ? t("settings.liveConnecting")
                  : live.error || t("settings.liveNotConnected")
          }
          onDemo={() => setDemoEnabled(!demoEnabled, "settings")}
          onRefresh={() => live.refresh()}
          onSignOut={() => {
            signOut();
            router.push("/");
          }}
        />
      ) : null}
    </PanelShell>
  );
}

function ProfileTab({
  seed,
  name,
  business,
  email,
  industry,
  country,
  lang,
  demoEnabled,
  accessToken,
  userId,
  workspaceId,
  onSaved,
  onCountry,
}: {
  seed: string;
  name: string;
  business: string;
  email: string;
  industry: ServiceType | "";
  country: string;
  lang: "en" | "fr";
  demoEnabled: boolean;
  accessToken?: string;
  userId?: string;
  workspaceId?: string;
  onSaved: () => void;
  onCountry: (code: string) => void;
}) {
  const { t } = usePanelLocale();
  const [displayName, setDisplayName] = useState(name);
  const [businessName, setBusinessName] = useState(business);
  const [username, setUsername] = useState("");
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [website, setWebsite] = useState("");
  const [taxId, setTaxId] = useState("");
  const [taxIdSecondary, setTaxIdSecondary] = useState("");
  const [taxPreset, setTaxPreset] = useState<TaxPresetId>("ca_gst");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const branding = readInvoiceBranding();
    setPhone(branding.phone === "+1 (514) 555-0142" ? "" : branding.phone);
    setAddress(
      branding.address.includes("Alex") || branding.address.includes("Saint-Jacques")
        ? ""
        : branding.address,
    );
    setWebsite(branding.website === "alexstudio.co" ? "" : branding.website);
    setTaxId(branding.taxId.startsWith("GST 123") ? "" : branding.taxId);
    setTaxIdSecondary(branding.taxIdSecondary || "");
    setTaxPreset(branding.taxPreset || "ca_gst");
    setBusinessName(realBusiness(business) || realBusiness(branding.businessName));
    setReady(true);
  }, [business]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (demoEnabled || !accessToken) {
        const stored = readDemoUsername("");
        if (!cancelled) {
          setUsername(
            stored ||
              normalizeUsernameSuggestion(name || business || email || "studio")
          );
        }
        return;
      }
      const u = await fetchLiveUsername(accessToken, userId);
      if (!cancelled) {
        setUsername(
          u ||
            normalizeUsernameSuggestion(name || business || email || "studio")
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [demoEnabled, accessToken, userId]);

  function patchBranding(patch: Partial<InvoiceBranding>) {
    const current = readInvoiceBranding();
    writeInvoiceBranding({ ...current, ...patch });
    onSaved();
  }

  async function commitUsername() {
    const res = await saveUsername({
      mode: demoEnabled || !accessToken ? "demo" : "live",
      accessToken,
      userId,
      workspaceId,
      username,
    });
    if (!res.ok) {
      setUsernameError(res.error);
      return;
    }
    setUsername(res.username);
    setUsernameError(null);
    onSaved();
  }

  if (!ready) return null;

  const countries = WORLD_COUNTRIES.map((item) => ({
    id: item.code,
    label: lang === "fr" ? item.nameFr : item.nameEn,
  }));
  const publicPath = `/u/${username || "…"}`;
  const headline = displayName.trim() || businessName.trim() || email;

  return (
    <div className="space-y-4">
      <section className="panel-lip rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center gap-4">
          <ProfileOrb seed={seed} className="h-16 w-16 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-kraftig text-[20px] tracking-[-0.03em] text-[var(--panel-text)]">
              {headline}
            </p>
            {email ? (
              <p className="mt-0.5 truncate text-[13px] text-[var(--panel-text-muted)]">
                {email}
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-[9px] bg-[var(--panel-bg)] px-2.5 py-1 text-[12px] text-[var(--panel-text-muted)]">
                {t("settings.publicProfile")} · getfilary.com{publicPath}
              </span>
              {username ? (
                <Link
                  href={publicPath}
                  className="text-[12px] font-kraftig text-[var(--panel-accent)]"
                >
                  {t("settings.openPublic")}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <SettingsSection
        title={t("settings.accountSection")}
        hint={t("settings.accountSectionHint")}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("settings.yourName")}>
            <TextInput
              value={displayName}
              onChange={setDisplayName}
              onBlur={() => {
                const next = displayName.trim();
                if (next.length < 2) return;
                updateSessionMeta({ displayName: next });
                onSaved();
              }}
            />
          </Field>
          <Field
            label={t("files.usernameLabel")}
            hint={t("files.usernameHint", { username: username || "…" })}
          >
            <TextInput
              value={username}
              onChange={(v) => {
                setUsername(v);
                setUsernameError(null);
              }}
              onBlur={() => {
                void commitUsername();
              }}
            />
            {usernameError ? (
              <p className="mt-1 text-[12px] text-[var(--panel-danger)]">
                {usernameError}
              </p>
            ) : null}
          </Field>
          <Field
            label={t("settings.email")}
            hint={t("settings.emailLocked")}
            className="sm:col-span-2"
          >
            <TextInput value={email} readOnly />
          </Field>
        </div>
      </SettingsSection>

      <SettingsSection
        title={t("settings.businessSection")}
        hint={t("settings.businessSectionHint")}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t("settings.business")}
            hint={t("settings.businessHint")}
            className="sm:col-span-2"
          >
            <TextInput
              value={businessName}
              onChange={setBusinessName}
              onBlur={() => {
                const next = businessName.trim();
                if (!hasBusinessName(next)) return;
                updateSessionMeta({ businessName: next });
                patchBranding({ businessName: next });
              }}
            />
          </Field>
          <Field label={t("settings.industry")}>
            <AdaptiveSelect
              value={industry}
              placeholder="—"
              options={SERVICE_TYPES.map((id) => ({
                id,
                label: t(SERVICE_KEY[id]),
              }))}
              onChange={(id) => {
                updateSessionMeta({ industry: id });
                onSaved();
              }}
            />
          </Field>
          <Field label={t("settings.country")}>
            <AdaptiveSelect
              value={country}
              options={countries}
              onChange={(code) => {
                onCountry(code);
                patchBranding({ countryCode: code });
              }}
            />
          </Field>
        </div>
      </SettingsSection>

      <SettingsSection
        title={t("settings.detailsSection")}
        hint={t("settings.detailsSectionHint")}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("settings.phone")}>
            <TextInput
              value={phone}
              onChange={setPhone}
              onBlur={() => patchBranding({ phone: phone.trim() })}
            />
          </Field>
          <Field label={t("settings.website")}>
            <TextInput
              value={website}
              onChange={setWebsite}
              onBlur={() => patchBranding({ website: website.trim() })}
            />
          </Field>
          <Field label={t("settings.address")} className="sm:col-span-2">
            <TextInput
              value={address}
              onChange={setAddress}
              onBlur={() => patchBranding({ address: address.trim() })}
            />
          </Field>
          <Field label={t("settings.taxPreset")} className="sm:col-span-2">
            <AdaptiveSelect
              value={taxPreset}
              options={TAX_PRESETS.map((p) => ({
                id: p.id,
                label: t(p.labelKey),
              }))}
              onChange={(id) => {
                const next = id as TaxPresetId;
                const preset = getTaxPreset(next);
                setTaxPreset(next);
                patchBranding({
                  taxPreset: next,
                  countryCode: preset.countryCode || country,
                });
                onCountry(preset.countryCode || country);
              }}
            />
          </Field>
          <Field label={t("settings.taxId")}>
            <TextInput
              value={taxId}
              onChange={setTaxId}
              onBlur={() => patchBranding({ taxId: taxId.trim() })}
              placeholder={t("settings.taxIdPlaceholder")}
            />
          </Field>
          <Field label={t("settings.taxIdSecondary")}>
            <TextInput
              value={taxIdSecondary}
              onChange={setTaxIdSecondary}
              onBlur={() =>
                patchBranding({ taxIdSecondary: taxIdSecondary.trim() })
              }
              placeholder={t("settings.taxIdSecondaryPlaceholder")}
            />
          </Field>
        </div>
      </SettingsSection>
    </div>
  );
}

function SettingsSection({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="panel-lip rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-5 py-5 sm:px-6">
      <div className="mb-4 border-b border-[var(--panel-border)] pb-3">
        <h2 className="font-kraftig text-[15px] tracking-[-0.02em] text-[var(--panel-text)]">
          {title}
        </h2>
        {hint ? (
          <p className="mt-1 text-[12px] leading-5 text-[var(--panel-text-muted)]">
            {hint}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function PaymentsTab({
  stripe,
  onStripe,
  onSaved,
}: {
  stripe: StripeStatus;
  onStripe: (next: StripeStatus) => void;
  onSaved: () => void;
}) {
  const router = useRouter();
  const { t } = usePanelLocale();
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setEmail(ownEmail(readInvoiceBranding().fromEmail));
  }, []);

  async function removeStripe() {
    setBusy(true);
    setNote("");
    try {
      const res = await fetch("/api/billing/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disconnect: true }),
      });
      if (!res.ok) {
        setNote(t("settings.stripeRemoveFailed"));
        return;
      }
      writeSetupChoice({ rail: null, connected: false });
      onStripe({ connected: false, chargesEnabled: false, payoutsEnabled: false });
      setConfirm(false);
      setNote(t("settings.stripeRemoved"));
    } catch {
      setNote(t("settings.stripeRemoveFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <section className="space-y-3">
        <StripeConnectCard
          status={
            stripe.connected && stripe.chargesEnabled
              ? "ready"
              : stripe.connected
                ? "partial"
                : "idle"
          }
          chargesOn={stripe.chargesEnabled}
          busy={busy}
          note={
            stripe.connected
              ? stripe.payoutsEnabled
                ? t("settings.payoutsOn")
                : t("settings.payoutsOff")
              : t("settings.stripeNone")
          }
          onConnect={() => router.push("/onboarding/payments")}
        />
        {stripe.connected && !confirm ? (
          <KivoButton
            compact
            variant="secondary"
            onClick={() => setConfirm(true)}
          >
            {t("settings.removeStripe")}
          </KivoButton>
        ) : null}
        {stripe.connected && confirm ? (
          <div className="rounded-[14px] bg-[var(--panel-card)] px-4 py-3">
            <p className="text-[13px] leading-5 text-[var(--panel-text)]">
              {t("settings.removeStripeHint")}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void removeStripe()}
                className="h-9 rounded-[9px] bg-[var(--panel-danger)] px-3 text-[13px] font-kraftig text-white disabled:opacity-60"
              >
                {busy ? t("settings.liveConnecting") : t("settings.removeStripeConfirm")}
              </button>
              <KivoButton
                compact
                variant="secondary"
                disabled={busy}
                onClick={() => setConfirm(false)}
              >
                {t("settings.cancel")}
              </KivoButton>
            </div>
          </div>
        ) : null}
        {note ? (
          <p className="text-[13px] text-[var(--panel-text-muted)]">{note}</p>
        ) : null}
      </section>

      <section className="panel-lip rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-6">
        <Field label={t("settings.fromEmail")} hint={t("settings.fromEmailHint")}>
          <TextInput
            type="email"
            value={email}
            placeholder="vous@gmail.com"
            onChange={setEmail}
            onBlur={() => {
              const next = ownEmail(email);
              if (!next) return;
              const branding = readInvoiceBranding();
              writeInvoiceBranding({ ...branding, fromEmail: next });
              onSaved();
            }}
          />
        </Field>
      </section>

      <div className="xl:col-span-2">
        <RemindersSettingsCard />
      </div>
    </div>
  );
}

function AppearanceTab({
  preference,
  onPreference,
  lang,
  onLang,
}: {
  preference: PanelThemePreference;
  onPreference: (value: PanelThemePreference) => void;
  lang: "en" | "fr";
  onLang: (value: "en" | "fr") => void;
}) {
  const { t } = usePanelLocale();
  const themes: PanelThemePreference[] = ["light", "dark", "system"];
  return (
    <div className="flex flex-wrap items-end gap-10">
      <div>
        <p className="mb-3 text-[13px] text-[var(--panel-text-muted)]">{t("menus.theme")}</p>
        <SegmentedControl
          layoutId="settings-theme"
          value={preference}
          onChange={onPreference}
          options={themes.map((id) => ({
            id,
            label: t(id === "light" ? "menus.light" : id === "dark" ? "menus.dark" : "menus.system"),
          }))}
        />
      </div>
      <div>
        <p className="mb-3 text-[13px] text-[var(--panel-text-muted)]">{t("menus.language")}</p>
        <SegmentedControl
          layoutId="settings-lang"
          value={lang}
          onChange={onLang}
          options={[
            { id: "fr" as const, label: "Français" },
            { id: "en" as const, label: "English" },
          ]}
        />
      </div>
    </div>
  );
}

function WorkspaceTab({
  demoEnabled,
  demoSource,
  liveHint,
  onDemo,
  onRefresh,
  onSignOut,
}: {
  demoEnabled: boolean;
  demoSource: DemoSource;
  liveHint: string;
  onDemo: () => void;
  onRefresh: () => void;
  onSignOut: () => void;
}) {
  const { t } = usePanelLocale();
  const demoHint =
    demoSource === "invite" ? t("settings.demoOnInvite") : demoEnabled ? t("settings.demoOn") : t("settings.demoOff");

  return (
    <div className="space-y-4">
      <section className="panel-lip divide-y divide-[var(--panel-border)] rounded-[var(--panel-radius-card)] bg-[var(--panel-card)]">
        <Link
          href={`/pricing?return=${encodeURIComponent("/dashboard/settings/workspace")}`}
          className="flex items-center justify-between gap-4 px-5 py-4"
        >
          <div>
            <p className="text-[14px] font-kraftig">{t("settings.plansPricing")}</p>
            <p className="mt-0.5 text-[13px] text-[var(--panel-text-muted)]">{t("settings.plansHint")}</p>
          </div>
          <span className="text-[13px] text-[var(--panel-accent)]">{t("settings.view")}</span>
        </Link>
        {process.env.NODE_ENV !== "production" ? (
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="text-[14px] font-kraftig">{t("settings.demoData")}</p>
            <p className="mt-0.5 text-[13px] text-[var(--panel-text-muted)]">{demoHint}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={demoEnabled}
            onClick={onDemo}
            className={cn(
              "relative h-7 w-11 rounded-full transition-colors",
              demoEnabled ? "bg-[var(--panel-inverse)]" : "bg-[var(--panel-bg)]"
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white transition-transform",
                demoEnabled && "translate-x-4"
              )}
            />
          </button>
        </div>
        ) : null}
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="text-[14px] font-kraftig">{t("settings.liveDatabase")}</p>
            <p className="mt-0.5 text-[13px] text-[var(--panel-text-muted)]">{liveHint}</p>
          </div>
          {!demoEnabled ? (
            <button type="button" onClick={onRefresh} className="text-[13px] text-[var(--panel-accent)]">
              {t("settings.refresh")}
            </button>
          ) : null}
        </div>
      </section>
      <KivoButton variant="secondary" className="w-full" onClick={onSignOut}>
        {t("settings.logOut")}
      </KivoButton>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium leading-none text-[var(--panel-text-muted)]">
        {label}
      </span>
      {hint ? (
        <p className="text-[11px] leading-4 text-[var(--panel-text-muted)]">
          {hint}
        </p>
      ) : null}
      <div className="w-full">{children}</div>
    </div>
  );
}

function TextInput({
  value,
  onChange,
  onBlur,
  readOnly,
  placeholder,
  type = "text",
}: {
  value: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  readOnly?: boolean;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      readOnly={readOnly}
      placeholder={placeholder}
      onChange={onChange ? (event) => onChange(event.target.value) : undefined}
      onBlur={onBlur}
      className={cn(
        "flex h-10 w-full rounded-[12px] border border-[var(--panel-border)] bg-[var(--panel-card)] px-3 text-[14px] text-[var(--panel-text)] outline-none transition-colors placeholder:text-[var(--panel-text-muted)] focus-visible:border-[var(--panel-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--panel-accent)] focus-visible:outline-offset-0",
        readOnly && "text-[var(--panel-text-muted)]"
      )}
    />
  );
}
