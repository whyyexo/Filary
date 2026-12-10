"use client";

import { LandingCodexAgent } from "@/components/ui/landing-codex-agent";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export function LandingCapabilityCards({
  band = "below",
}: {
  band?: "hero" | "below";
}) {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";

  if (band === "hero") return null;

  return (
    <section
      id="explore-ai"
      className="scroll-mt-24 bg-white pt-16 pb-20 sm:pt-20 sm:pb-24 md:pt-24 md:pb-28"
    >
      <div className="mx-auto w-full max-w-[1250px] px-5 md:px-10">
        <div className="mx-auto mb-10 max-w-[560px] text-center sm:mb-12">
          <h2 className="font-leicht text-[clamp(1.65rem,5.5vw,2.75rem)] leading-[1.12] tracking-[-0.03em] text-[#141414]">
            Filary{" "}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)",
              }}
            >
              Intelligence
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-6 text-[#6F6C66]">
            {L === "fr"
              ? "Des brouillons et relances à partir de vos dossiers. Vous validez avant tout envoi."
              : "Drafts and follow-ups from your records. You approve before anything is sent."}
          </p>
          <p className="mt-2 text-[12px] font-kraftig tracking-[0.04em] text-[#A3A3A3] uppercase">
            {L === "fr"
              ? "Exemple illustratif — pas votre espace"
              : "Example conversation — not your workspace"}
          </p>
        </div>
        <div className="mx-auto w-full max-w-[680px]" style={{ height: 668 }}>
          <LandingCodexAgent />
        </div>
      </div>
    </section>
  );
}
