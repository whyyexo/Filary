"use client";

import { ArrowLeftRight, Building2, Check, ChevronDown } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import { KivoButton } from "@/components/ui/kivo-button";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

function StripeMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden fill="none">
      <rect width="32" height="32" rx="8" fill="#635BFF" />
      <path
        fill="#fff"
        d="M14.08 12.9c0-.74.6-1.03 1.58-1.03 1.4 0 3.16.43 4.55 1.19V9.5A12.3 12.3 0 0 0 15.66 8.4c-3.68 0-6.13 1.93-6.13 5.16 0 4.02 5.53 3.4 5.53 5.14 0 .88-.74 1.16-1.78 1.16-1.53 0-3.5-.63-5.05-1.48v3.62a13.1 13.1 0 0 0 5.18 1.08c3.82 0 6.46-1.9 6.46-5.22 0-4.34-5.55-3.56-5.55-5.16z"
      />
    </svg>
  );
}

type StripeConnectCardProps = {
  status: "idle" | "partial" | "ready";
  chargesOn?: boolean;
  busy?: boolean;
  note?: string | null;
  onConnect: () => void;
  className?: string;
};

export function StripeConnectCard({
  status,
  chargesOn = false,
  busy = false,
  note = null,
  onConnect,
  className,
}: StripeConnectCardProps) {
  const { t, lang } = usePanelLocale();
  const ready = status === "ready";
  const partial = status === "partial";

  const title = ready
    ? t("setup.stripeLinkedTitle")
    : t("setup.stripeLinkTitle");
  const subtitle = ready
    ? t("setup.stripeLinkedHint")
    : t("setup.stripeLinkHint");

  const cta = busy
    ? t("setup.working")
    : ready
      ? t("setup.stripeManage")
      : partial
        ? t("setup.continueConnect")
        : t("setup.connectStripe");

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[22px] bg-[var(--panel-bg)] shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-[var(--panel-border)]",
        className
      )}
    >
      <div className="relative px-5 pb-1 pt-7">
        {/* Soft concave wash behind the logos */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[148px] overflow-hidden"
        >
          <div
            className="absolute inset-x-[-20%] -top-8 h-[160px] rounded-[50%] opacity-90"
            style={{
              background:
                "radial-gradient(ellipse 70% 80% at 50% 20%, var(--panel-hover) 0%, transparent 72%)",
            }}
          />
          <svg
            className="absolute bottom-0 left-1/2 h-[48px] w-[140%] -translate-x-1/2 text-[var(--panel-hover)]"
            viewBox="0 0 600 48"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              fill="currentColor"
              d="M0 48 C150 8 450 8 600 48 L600 48 L0 48 Z"
              opacity="0.55"
            />
          </svg>
        </div>

        <div className="relative flex flex-col items-center text-center">
          <div className="flex items-center justify-center">
            <div className="relative z-[1] flex h-[58px] w-[58px] items-center justify-center rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.07]">
              <Image
                src="/filary-logo-black.png"
                alt="Filary"
                width={80}
                height={24}
                className="h-[15px] w-auto object-contain"
                priority
              />
            </div>
            <div className="relative z-0 -ml-2.5 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.07]">
              <StripeMark className="h-8 w-8" />
            </div>
          </div>

          <h3 className="mt-5 font-kraftig text-[18px] tracking-[-0.02em] text-[var(--panel-text)]">
            {title}
          </h3>
          <p className="mt-1.5 max-w-[300px] text-[13px] leading-5 text-[var(--panel-text-muted)]">
            {subtitle}
          </p>

          {ready ? (
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--panel-growth)_12%,transparent)] px-2.5 py-1 text-[12px] font-kraftig text-[var(--panel-growth)]">
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              {t("setup.stripeLinkedBadge")}
            </span>
          ) : null}
        </div>
      </div>

      <div className="px-5 pb-5 pt-4">
        <div className="overflow-hidden rounded-[14px] ring-1 ring-[var(--panel-border)]">
          <PermissionRow
            icon={<ArrowLeftRight className="h-4 w-4" strokeWidth={1.75} />}
            label={t("setup.stripePermCharges")}
            detail={
              ready
                ? chargesOn
                  ? t("setup.stripePermChargesOn")
                  : t("setup.stripePermChargesPending")
                : t("setup.stripePermChargesHint")
            }
            done={ready && chargesOn}
          />
          <div className="h-px bg-[var(--panel-border)]" />
          <PermissionRow
            icon={<Building2 className="h-4 w-4" strokeWidth={1.75} />}
            label={t("setup.stripePermPayouts")}
            detail={
              ready
                ? t("setup.stripePermPayoutsOn")
                : partial
                  ? t("setup.payoutHold")
                  : t("setup.stripePermPayoutsHint")
            }
            done={ready}
          />
        </div>

        <p className="mt-4 text-center text-[11px] leading-4 text-[var(--panel-text-muted)]">
          {lang === "fr"
            ? "En continuant, vous êtes redirigé vers Stripe pour sécuriser votre compte."
            : "By continuing, you’ll go to Stripe to secure your account."}
        </p>

        <KivoButton className="mt-3 w-full" disabled={busy} onClick={onConnect}>
          {cta}
        </KivoButton>

        {note ? (
          <p className="mt-2 text-center text-[12px] leading-4 text-[var(--panel-text-muted)]">
            {note}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function PermissionRow({
  icon,
  label,
  detail,
  done,
}: {
  icon: ReactNode;
  label: string;
  detail: string;
  done?: boolean;
}) {
  return (
    <details className="group bg-[var(--panel-bg)] open:bg-[var(--panel-card)]">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-3.5 py-3 [&::-webkit-details-marker]:hidden">
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            done
              ? "bg-[color-mix(in_srgb,var(--panel-growth)_14%,transparent)] text-[var(--panel-growth)]"
              : "bg-[var(--panel-hover)] text-[var(--panel-text)]"
          )}
        >
          {done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : icon}
        </span>
        <span className="min-w-0 flex-1 text-left text-[14px] font-kraftig text-[var(--panel-text)]">
          {label}
        </span>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-[var(--panel-text-muted)] transition-transform group-open:rotate-180"
          strokeWidth={1.75}
        />
      </summary>
      <p className="px-3.5 pb-3 pl-[3.35rem] text-[12px] leading-4 text-[var(--panel-text-muted)]">
        {detail}
      </p>
    </details>
  );
}
