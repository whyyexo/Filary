import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/api/", "/onboarding", "/auth/", "/s/"],
      },
    ],
    sitemap: "https://getfilary.com/sitemap.xml",
    host: "https://getfilary.com",
  };
}
