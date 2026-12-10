"use client";

import Link from "next/link";

import { authPageHref } from "@/lib/auth/public-url";
import { landingCopy } from "@/lib/landing/copy";
import { usePanelLocale } from "@/lib/panel/panel-locale";

/** Incliné — premier plan (partage QR). */
const QR_PHONE_TILT = "/landing/qr-share-phone-tilt.png?v=6";
/** Droit — derrière, partiellement caché (aperçu après scan). */
const QR_PHONE_BACK = "/landing/qr-scan-phone-front.png?v=6";

function QrPhoneMock({ lang }: { lang: "en" | "fr" }) {
  const fr = lang === "fr";

  return (
    <div
      style={{
        position: "relative",
        width: 360,
        height: 540,
        marginLeft: "auto",
        marginRight: "auto",
      }}
    >
      {/* Droit — derrière */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={QR_PHONE_BACK}
        alt=""
        aria-hidden
        style={{
          position: "absolute",
          top: 0,
          right: -28,
          zIndex: 0,
          height: "88%",
          width: "auto",
          opacity: 0.5,
          pointerEvents: "none",
        }}
      />

      {/* Incliné — premier plan */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={QR_PHONE_TILT}
        alt={fr ? "Partage QR Filary" : "Filary QR share"}
        style={{
          position: "absolute",
          left: -16,
          bottom: 0,
          zIndex: 10,
          height: "100%",
          width: "auto",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}

export function LandingQrShareSection() {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const copy = landingCopy(lang).qrShare;

  return (
    <section id="qr" className="bg-white px-5 pt-14 pb-24 sm:px-6 sm:pt-16 sm:pb-32 md:pt-24 md:pb-40">
      <div className="mx-auto grid max-w-[1100px] items-center gap-12 md:grid-cols-2 md:gap-14 lg:gap-16">
        <div className="min-w-0 text-left md:col-start-1">
          <h2 className="font-leicht text-[clamp(1.85rem,6.5vw,3.75rem)] leading-[1.08] tracking-[-0.03em] text-[#141414]">
            {copy.titleBefore} {copy.titleAccent}
            {copy.titleAfter}
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-7 text-[#6F6C66] sm:text-[16px]">
            {copy.body}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-start gap-2">
            <Link href={authPageHref()} className="hero-cta hero-cta--ink">
              {copy.cta}
            </Link>
          </div>
        </div>

        <div className="flex min-w-0 justify-center md:col-start-2 md:justify-end">
          <QrPhoneMock lang={L} />
        </div>
      </div>
    </section>
  );
}
