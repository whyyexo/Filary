import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DocsPageClient } from "@/components/docs/docs-page-client";
import { getDocsPage } from "@/lib/docs/content";
import { DOCS_SLUGS, findDocsItem } from "@/lib/docs/nav";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return DOCS_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getDocsPage(slug, "en");
  if (!page) return { title: "Docs" };
  return {
    title: page.title,
    description: page.description,
  };
}

export default async function DocsSlugPage({ params }: Props) {
  const { slug } = await params;
  if (!findDocsItem(slug)) notFound();
  return <DocsPageClient slug={slug} />;
}
