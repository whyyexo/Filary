import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CompareCompetitorPage } from "@/components/compare/compare-page";
import {
  allCompetitorSlugs,
  findCompetitor,
} from "@/lib/compare/competitors";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return allCompetitorSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const competitor = findCompetitor(slug);
  if (!competitor) return { title: "Compare" };

  return {
    title: { absolute: competitor.seo.title.en },
    description: competitor.seo.description.en,
    alternates: {
      canonical: `https://getfilary.com/compare/${slug}`,
      languages: {
        en: `https://getfilary.com/compare/${slug}`,
        fr: `https://getfilary.com/compare/${slug}`,
      },
    },
    openGraph: {
      title: competitor.seo.title.en,
      description: competitor.seo.description.en,
      url: `https://getfilary.com/compare/${slug}`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: competitor.seo.title.en,
      description: competitor.seo.description.en,
    },
  };
}

export default async function CompareSlugPage({ params }: Props) {
  const { slug } = await params;
  const competitor = findCompetitor(slug);
  if (!competitor) notFound();
  return <CompareCompetitorPage competitor={competitor} />;
}
