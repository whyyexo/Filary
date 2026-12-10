"use client";

import Image from "next/image";

import { StudioDisplay } from "@/components/ui/studio-display-02-utils/studio-display";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export function StudioDisplay02() {
  const { lang } = usePanelLocale();
  const fr = lang === "fr";

  return (
    <section className="bg-white px-5 py-16 sm:px-6 sm:py-24 md:py-28">
      <h2 className="sr-only">
        {fr ? "Tableau de bord Filary" : "Filary dashboard"}
      </h2>
      <div className="mx-auto flex w-full max-w-[41.54rem] justify-center">
        <StudioDisplay size="lg" color="light" className="w-full">
          <Image
            src="/landing/dashboard-invoices-light-ui.png"
            alt={
              fr
                ? "Factures dans le tableau de bord Filary"
                : "Invoices in the Filary dashboard"
            }
            fill
            sizes="(min-width: 768px) 665px, 100vw"
            className="object-cover object-top"
          />
        </StudioDisplay>
      </div>
    </section>
  );
}

export default StudioDisplay02;
