import type { MetadataRoute } from "next";

import { allCompetitorSlugs } from "@/lib/compare/competitors";
import { allLegalSlugs } from "@/lib/legal/load-policy";

const BASE = "https://getfilary.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const paths = [
    "/",
    "/pricing",
    "/about",
    "/careers",
    "/contact",
    "/sales",
    "/compare",
    ...allCompetitorSlugs().map((slug) => `/compare/${slug}`),
    "/docs",
    "/docs/introduction",
    "/docs/quickstart",
    "/docs/transparency",
    "/docs/fees",
    "/docs/security",
    "/legal",
    ...allLegalSlugs().map((slug) => `/legal/${slug}`),
  ];

  return paths.map((path) => ({
    url: `${BASE}${path === "/" ? "" : path}`,
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority:
      path === "/"
        ? 1
        : path.startsWith("/legal")
          ? 0.4
          : path.startsWith("/compare")
            ? 0.8
            : 0.7,
  }));
}
