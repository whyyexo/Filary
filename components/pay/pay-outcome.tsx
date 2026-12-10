"use client";

import Link from "next/link";

import { usePanelLocale } from "@/lib/panel/panel-locale";

type Props = {
  kind: "loading" | "missing" | "missing-charge" | "paid" | "unavailable" | "canceled" | "error";
  businessName?: string;
  title?: string;
  amountLabel?: string;
  blocker?: "no_connect" | "bad_status" | null;
  retryHref?: string;
  /** Free plan shows Filary mark; Plus hides it. */
  showPoweredBy?: boolean;
};

export function PayOutcome({
  kind,
  businessName,
  title,
  amountLabel,
  blocker,
  retryHref,
  showPoweredBy = true,
}: Props) {
  const { t, lang } = usePanelLocale();

  let body: string;
  if (kind === "paid") body = t("pay.paid");
  else if (kind === "missing") body = t("pay.missing");
  else if (kind === "missing-charge") body = t("pay.chargeMissing");
  else if (kind === "canceled") body = t("pay.canceled");
  else if (kind === "unavailable") {
    body = blocker === "no_connect" ? t("pay.unavailableConnect") : t("pay.unavailable");
  } else if (kind === "loading") body = t("pay.loading");
  else body = t("pay.notReady");

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-4 py-16 text-[#18181B]">
      <section className="w-full max-w-[420px] rounded-[var(--panel-radius-card)] border border-[#E4E4E7] bg-white p-8 shadow-sm">
        {businessName ? <p className="text-[13px] text-[#71717A]">{businessName}</p> : null}
        {title ? (
          <h1 className="mt-2 font-kraftig text-[28px] tracking-[-0.04em]">{title}</h1>
        ) : null}
        {amountLabel ? (
          <p className="mt-6 font-kraftig text-[40px] tracking-[-0.04em] tabular-nums">{amountLabel}</p>
        ) : null}
        <p className={`text-[14px] ${kind === "paid" ? "mt-4 text-[var(--panel-growth)]" : "mt-4 text-[#71717A]"}`}>
          {body}
        </p>
        {kind === "canceled" && retryHref ? (
          <Link
            href={retryHref}
            className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-black px-5 text-[14px] font-kraftig text-white"
          >
            {t("pay.pay")}
          </Link>
        ) : null}
        {showPoweredBy ? (
          <p className="mt-8 text-center text-[11px] tracking-[0.02em] text-[#A1A1AA]">
            {lang === "fr" ? "Propulsé par Filary" : "Powered by Filary"}
          </p>
        ) : null}
      </section>
    </main>
  );
}
