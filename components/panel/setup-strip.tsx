"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { KivoButton } from "@/components/ui/kivo-button";
import { PanelModal } from "@/components/ui/panel-modal";
import { useAuth } from "@/components/auth/AuthProvider";
import { updateSessionMeta } from "@/lib/auth/session";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { getPanelIdentity } from "@/lib/panel/identity";
import {
  DEFAULT_INVOICE_BRANDING,
  readInvoiceBranding,
  writeInvoiceBranding,
} from "@/lib/panel/invoice-branding";
import {
  hasBusinessName,
  isServiceType,
  readSetupChoice,
  SERVICE_TYPES,
  type ServiceType,
} from "@/lib/panel/setup";
import { CONNECT_PAYMENTS_EVENT } from "@/lib/panel/stripe-connect";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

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

const PAYMENTS_ONBOARDING = "/onboarding/payments";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ownEmail(value?: string | null) {
  const next = value?.trim() || "";
  if (!EMAIL.test(next)) return "";
  if (next.endsWith("@kivo.local") || next === DEFAULT_INVOICE_BRANDING.fromEmail) return "";
  return next;
}

export function SetupStrip() {
  const router = useRouter();
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const { t } = usePanelLocale();
  const identity = getPanelIdentity(session, demoEnabled);
  const [name, setName] = useState(identity.businessName);
  const [connected, setConnected] = useState(false);
  const [email, setEmail] = useState("");
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  const service = isServiceType(session?.industry) ? session.industry : null;
  const nameOk = hasBusinessName(name);

  useEffect(() => {
    setName(identity.businessName);
  }, [identity.businessName]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("setup") === "pay" || params.get("connect") === "return") {
      const href =
        params.get("connect") === "return"
          ? `${PAYMENTS_ONBOARDING}?connect=return`
          : PAYMENTS_ONBOARDING;
      params.delete("setup");
      params.delete("connect");
      params.delete("whop");
      const cleaned = `${window.location.pathname}${params.toString() ? `?${params}` : ""}`;
      window.history.replaceState(null, "", cleaned);
      router.replace(href);
      return;
    }
    if (params.has("connect") || params.has("whop")) {
      params.delete("connect");
      params.delete("whop");
      const next = `${window.location.pathname}${params.toString() ? `?${params}` : ""}`;
      window.history.replaceState(null, "", next);
      router.replace(PAYMENTS_ONBOARDING);
      return;
    }

    const saved = readSetupChoice();
    setConnected(saved.rail === "stripe" && saved.connected);
    const branding = readInvoiceBranding();
    setEmail(ownEmail(branding.fromEmail) || ownEmail(identity.email));
    setReady(true);
  }, [identity.email, router]);

  useEffect(() => {
    const openPay = () => {
      router.push(PAYMENTS_ONBOARDING);
    };
    window.addEventListener(CONNECT_PAYMENTS_EVENT, openPay);
    return () => window.removeEventListener(CONNECT_PAYMENTS_EVENT, openPay);
  }, [router]);

  const missing = [nameOk, Boolean(service), connected].filter((ok) => !ok).length;
  const done = 3 - missing;
  if (!ready) return null;

  function close() {
    setOpen(false);
    const url = new URL(window.location.href);
    if (!url.searchParams.has("setup")) return;
    url.searchParams.delete("setup");
    const next = url.pathname + (url.searchParams.toString() ? `?${url.searchParams}` : "");
    window.history.replaceState(null, "", next);
  }

  function saveName() {
    const next = name.trim();
    if (!hasBusinessName(next)) return;
    updateSessionMeta({ businessName: next });
  }

  function pickService(id: ServiceType) {
    updateSessionMeta({ industry: id });
  }

  function saveEmail(value: string) {
    const next = ownEmail(value);
    if (!next) return;
    const branding = readInvoiceBranding();
    writeInvoiceBranding({ ...branding, fromEmail: next });
  }

  return (
    <>
      {missing > 0 ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mb-2 flex w-full items-center gap-2.5 rounded-[14px] bg-[var(--panel-card)] px-3 py-2.5 text-left"
        >
          <SetupRing done={done} total={3} />
          <span className="min-w-0 flex-1 text-[12px] leading-4 text-[var(--panel-text)]">
            {missing === 1 ? t("setup.titleOne") : t("setup.title", { n: missing })}
          </span>
        </button>
      ) : null}
      <PanelModal
        open={open}
        onClose={close}
        title={t("setup.modalTitle")}
        description={t("setup.modalHint")}
        wide
      >
        <div className="space-y-6">
          <div>
            <p className="text-[14px] font-kraftig">{t("setup.business")}</p>
            <p className="mt-1 text-[13px] text-[var(--panel-text-muted)]">
              {t("setup.businessHint")}
            </p>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                saveName();
              }}
            >
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                onBlur={saveName}
                placeholder={t("setup.businessPlaceholder")}
                className="h-10 min-w-0 flex-1 rounded-[9px] bg-[var(--panel-card)] px-3 text-[14px] text-[var(--panel-text)] outline-none placeholder:text-[var(--panel-text-muted)]"
              />
              <KivoButton type="submit" disabled={!hasBusinessName(name)}>
                {t("setup.save")}
              </KivoButton>
            </form>
          </div>

          <div>
            <p className="text-[14px] font-kraftig">{t("setup.services")}</p>
            <p className="mt-1 text-[13px] text-[var(--panel-text-muted)]">
              {t("setup.servicesHint")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SERVICE_TYPES.map((id) => {
                const on = service === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => pickService(id)}
                    className={cn(
                      "rounded-[9px] px-3 py-2 text-[13px]",
                      on
                        ? "bg-black text-white"
                        : "bg-[var(--panel-card)] text-[var(--panel-text)]"
                    )}
                  >
                    {t(SERVICE_KEY[id])}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="text-[14px] font-kraftig">{t("setup.emailLabel")}</span>
              <p className="mt-1 text-[13px] leading-5 text-[var(--panel-text-muted)]">
                {t("setup.emailHint")}
              </p>
              <input
                type="email"
                value={email}
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                onBlur={() => saveEmail(email)}
                placeholder={t("setup.emailPlaceholder")}
                className={cn(
                  "mt-3 h-11 w-full rounded-[14px] px-3 text-[14px] text-[var(--panel-text)] outline-none placeholder:text-[var(--panel-text-muted)]",
                  "bg-[var(--panel-card)]"
                )}
              />
            </label>

            <div className="rounded-[14px] bg-[var(--panel-card)] px-4 py-4">
              <p className="text-[14px] font-kraftig text-[var(--panel-text)]">
                {t("setup.payTitle")}
              </p>
              <p className="mt-1 text-[13px] leading-5 text-[var(--panel-text-muted)]">
                {t("setup.payHint")}
              </p>
              <KivoButton
                className="mt-3 w-full"
                onClick={() => {
                  saveEmail(email);
                  close();
                  router.push(PAYMENTS_ONBOARDING);
                }}
              >
                {connected ? t("setup.stripeManage") : t("setup.connectStripe")}
              </KivoButton>
            </div>
          </div>
        </div>
      </PanelModal>
    </>
  );
}

function SetupRing({ done, total }: { done: number; total: number }) {
  const r = 7;
  const c = 2 * Math.PI * r;
  const filled = total === 0 ? 0 : (done / total) * c;
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden className="shrink-0">
      <circle cx="9" cy="9" r={r} fill="none" stroke="currentColor" strokeWidth="2" opacity="0.22" />
      {filled > 0 ? (
        <circle
          cx="9"
          cy="9"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${c}`}
          transform="rotate(-90 9 9)"
        />
      ) : null}
    </svg>
  );
}
