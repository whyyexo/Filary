"use client";

import { notFound } from "next/navigation";

import { DocsArticle } from "@/components/docs/docs-article";
import { DocsShell } from "@/components/docs/docs-shell";
import { getDocsPage } from "@/lib/docs/content";
import { findDocsItem } from "@/lib/docs/nav";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export function DocsPageClient({ slug }: { slug: string }) {
  const { lang } = usePanelLocale();
  if (!findDocsItem(slug)) notFound();
  const page = getDocsPage(slug, lang === "fr" ? "fr" : "en");
  if (!page) notFound();

  return (
    <DocsShell title={page.title} description={page.description}>
      <DocsArticle blocks={page.blocks} />
    </DocsShell>
  );
}
