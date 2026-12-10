import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LegalDocumentPage } from "@/components/legal/legal-pages";
import { findLegalDocument } from "@/lib/legal/documents";
import { allLegalSlugs, loadPolicyPair } from "@/lib/legal/load-policy";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return allLegalSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = findLegalDocument(slug);
  if (!doc) return { title: "Legal" };
  return {
    title: doc.title.en,
    description: doc.summary.en,
    alternates: {
      languages: {
        en: `https://getfilary.com/legal/${slug}`,
        fr: `https://getfilary.com/legal/${slug}`,
      },
    },
  };
}

export default async function LegalSlugPage({ params }: Props) {
  const { slug } = await params;
  const pair = loadPolicyPair(slug);
  if (!pair) notFound();
  return <LegalDocumentPage en={pair.en} fr={pair.fr} />;
}
