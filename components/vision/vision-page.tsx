"use client";

import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { authPageHref } from "@/lib/auth/public-url";
import { landingCopy } from "@/lib/landing/copy";
import { usePanelLocale } from "@/lib/panel/panel-locale";

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

export default function VisionPageClient() {
  const router = useRouter();
  const { lang } = usePanelLocale();
  const copy = landingCopy(lang);
  const isFr = lang === "fr";

  useEffect(() => {
    document.title = isFr ? "La carte · Filary" : "The card · Filary";
  }, [isFr]);

  return (
    <div className="landing-protect marketing-dark min-h-dvh bg-[#050507] text-white">
      <button
        type="button"
        onClick={() => router.push("/")}
        className="fixed top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
        aria-label={isFr ? "Fermer" : "Close"}
      >
        <X className="h-5 w-5" strokeWidth={1.75} />
      </button>

      <div className="mx-auto flex min-h-dvh max-w-[1180px] flex-col justify-center px-6 py-20 md:py-24">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-2">
          <div className="max-w-[440px]">
            <h1 className="font-leicht text-[clamp(2rem,5vw,3.75rem)] leading-[1.08] tracking-[-0.03em]">
              {copy.card.titleBefore}{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: PLUS_GRADIENT }}
              >
                {copy.card.titleAccent}
              </span>
            </h1>
            <p className="mt-5 text-[15px] leading-7 text-white/50 sm:text-[16px]">
              {copy.card.body}
            </p>
            <p className="mt-4 text-[14px] leading-6 text-white/40">
              {isFr
                ? "La carte arrive."
                : "The card is on the way."}
            </p>
            <Link href={authPageHref()} className="hero-cta hero-cta--primary mt-8">
              {isFr ? "Commencer" : "Get started"}
            </Link>
          </div>
          <div className="-mx-4 sm:mx-0 lg:-ml-2 lg:origin-left lg:scale-[0.96]">
            <Image
              src="/landing/filary-card-platinum.jpg"
              alt={copy.card.imageAlt}
              width={1600}
              height={1000}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 720px"
              priority
            />
          </div>
        </div>
      </div>
    </div>
  );
}
