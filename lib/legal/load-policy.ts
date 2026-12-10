import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

import {
  isLegalSlug,
  LEGAL_POLICY_FILES,
  stemForSlug,
  type LegalSlug,
} from "@/lib/legal/policy-catalog";

export type LegalLang = "en" | "fr";

export type LegalPolicyDoc = {
  slug: LegalSlug;
  lang: LegalLang;
  title: string;
  summary: string;
  effectiveDate: string;
  lastUpdated: string;
  status: string;
  relatedDocuments: { label: string; href: string }[];
  /** Markdown body with site-local links (no /fr/ prefix). */
  body: string;
};

const ROOT = path.join(process.cwd(), "content", "legal");

function firstParagraph(markdown: string) {
  const lines = markdown
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  for (const line of lines) {
    if (line.startsWith("#")) continue;
    if (line.startsWith("**")) continue;
    if (line.startsWith("|") || line.startsWith("-") || line.startsWith(">")) {
      continue;
    }
    return line.replace(/\*\*/g, "").slice(0, 220);
  }
  return "";
}

function normalizeInternalLinks(markdown: string) {
  return markdown
    .replace(/\]\(\/fr\/legal\//g, "](/legal/")
    .replace(/\(https:\/\/www\.getfilary\.com\/fr\/legal\//g, "(https://www.getfilary.com/legal/")
    .replace(/\(https:\/\/getfilary\.com\/fr\/legal\//g, "(https://getfilary.com/legal/");
}

function parseRelated(raw: unknown): { label: string; href: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item !== "string") return null;
      const match = item.match(/^(.*?)\s*\((\/(?:fr\/)?legal\/[a-z0-9-]+)\)\s*$/i);
      if (!match) return { label: item, href: "/legal" };
      const href = match[2]!.replace(/^\/fr\/legal\//, "/legal/");
      return { label: match[1]!.trim(), href };
    })
    .filter((item): item is { label: string; href: string } => Boolean(item));
}

export function loadPolicy(slug: string, lang: LegalLang): LegalPolicyDoc | null {
  if (!isLegalSlug(slug)) return null;
  const stem = stemForSlug(slug);
  if (!stem) return null;
  const filePath = path.join(ROOT, `${stem}.${lang}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = matter(raw);
  const data = parsed.data as Record<string, unknown>;
  const body = normalizeInternalLinks(parsed.content.trim());

  return {
    slug,
    lang,
    title: String(data.title || slug),
    summary: firstParagraph(body),
    effectiveDate: String(data.effective_date || ""),
    lastUpdated: String(data.last_updated || ""),
    status: String(data.status || ""),
    relatedDocuments: parseRelated(data.related_documents),
    body,
  };
}

export function loadPolicyPair(slug: string) {
  const en = loadPolicy(slug, "en");
  const fr = loadPolicy(slug, "fr");
  if (!en || !fr) return null;
  return { en, fr };
}

export function listLegalPolicies(lang: LegalLang) {
  return LEGAL_POLICY_FILES.map((item) => loadPolicy(item.slug, lang)).filter(
    (doc): doc is LegalPolicyDoc => Boolean(doc),
  );
}

export function allLegalSlugs() {
  return LEGAL_POLICY_FILES.map((item) => item.slug);
}
