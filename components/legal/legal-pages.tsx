"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { LegalMarkdown } from "@/components/legal/legal-markdown";
import { LegalShell } from "@/components/legal/legal-shell";
import { LEGAL_DOCUMENTS } from "@/lib/legal/documents";
import type { LegalPolicyDoc } from "@/lib/legal/load-policy";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export function LegalIndexPage() {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";

  return (
    <LegalShell>
      <article className="mx-auto max-w-[720px] pt-6 sm:pt-10">
        <h1 className="legal-title">
          {L === "fr" ? "Documents légaux" : "Legal documents"}
        </h1>
        <p className="legal-muted mx-auto mt-5 max-w-[480px] text-center text-[16px] leading-7">
          {L === "fr"
            ? "Les textes qui encadrent l’usage de Filary, les paiements, la confidentialité et l’IA."
            : "The texts that cover Filary use, payments, privacy, and AI."}
        </p>

        <ul className="legal-rule mt-12 border-t">
          {LEGAL_DOCUMENTS.map((doc) => (
            <li key={doc.slug} className="legal-rule border-b">
              <Link
                href={`/legal/${doc.slug}`}
                className="group flex items-center justify-between gap-6 py-6"
              >
                <span>
                  <span className="legal-ink block font-kraftig text-[18px] tracking-[-0.02em]">
                    {doc.title[L]}
                  </span>
                  <span className="legal-muted mt-1.5 block max-w-[480px] text-[15px] leading-6">
                    {doc.summary[L]}
                  </span>
                </span>
                <ChevronRight
                  className="size-4 shrink-0 text-[#A39E94] transition-transform group-hover:translate-x-0.5 group-hover:text-[#141414]"
                  strokeWidth={1.75}
                />
              </Link>
            </li>
          ))}
        </ul>
      </article>
    </LegalShell>
  );
}

export function LegalDocumentPage({
  en,
  fr,
}: {
  en: LegalPolicyDoc;
  fr: LegalPolicyDoc;
}) {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const doc = L === "fr" ? fr : en;

  return (
    <LegalShell>
      <article className="mx-auto max-w-[720px] pt-8 sm:pt-14">
        <h1 className="legal-title">{doc.title}</h1>

        <div className="legal-rule mt-10 space-y-2 border-b pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-kraftig text-[14px] tracking-[-0.01em]">
              {L === "fr" ? "Date d’entrée en vigueur" : "Effective date"}
              {doc.effectiveDate ? ` · ${doc.effectiveDate}` : null}
            </p>
            <Link
              href="/legal"
              className="legal-ink text-[14px] underline underline-offset-[3px]"
            >
              {L === "fr" ? "Tous les documents" : "All documents"}
            </Link>
          </div>
          {doc.lastUpdated ? (
            <p className="legal-muted text-[13px]">
              {L === "fr" ? "Dernière mise à jour" : "Last updated"} ·{" "}
              {doc.lastUpdated}
            </p>
          ) : null}
        </div>

        <div className="mt-8">
          <LegalMarkdown source={doc.body} />
        </div>

        {doc.relatedDocuments.length > 0 ? (
          <section className="legal-rule mt-14 border-t pt-8">
            <h2 className="font-kraftig text-[16px] tracking-[-0.02em]">
              {L === "fr" ? "Documents connexes" : "Related documents"}
            </h2>
            <ul className="mt-4 space-y-2">
              {doc.relatedDocuments.map((item) => (
                <li key={`${item.href}-${item.label}`}>
                  <Link
                    href={item.href}
                    className="legal-ink text-[15px] underline underline-offset-[3px]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="legal-muted mt-16 text-[15px] leading-7">
          {L === "fr" ? "Une question sur ce document :" : "A question about this document:"}{" "}
          <a
            href={`mailto:security@getfilary.com?subject=${encodeURIComponent(doc.title)}`}
            className="legal-ink underline underline-offset-[3px]"
          >
            security@getfilary.com
          </a>
        </p>
      </article>
    </LegalShell>
  );
}
