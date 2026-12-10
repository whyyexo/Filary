import { LEGAL_POLICY_FILES, type LegalSlug } from "@/lib/legal/policy-catalog";

export type { LegalSlug };

export type LegalDocumentIndex = {
  slug: LegalSlug;
  title: { en: string; fr: string };
  summary: { en: string; fr: string };
};

/** Client-safe index (no filesystem). Full Markdown bodies load on the server. */
export const LEGAL_DOCUMENTS: LegalDocumentIndex[] = LEGAL_POLICY_FILES.map(
  (item) => ({
    slug: item.slug,
    title: { en: item.title.en, fr: item.title.fr },
    summary: { en: item.summary.en, fr: item.summary.fr },
  }),
);

export function findLegalDocument(slug: string) {
  return LEGAL_DOCUMENTS.find((doc) => doc.slug === slug) ?? null;
}
