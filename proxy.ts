import { NextResponse, type NextRequest } from "next/server";

import { AUTH_HOST, isLocalHostname } from "@/lib/auth/public-url";
import {
  campaignFromHost,
  isSocialCampaignSlug,
  SOCIAL_CAMPAIGNS,
  type SocialCampaign,
} from "@/lib/helios/campaigns";
import { HELIOS_HOST } from "@/lib/helios/hosts";

function hostname(request: NextRequest) {
  return request.headers.get("host")?.split(":")[0]?.toLowerCase() || "";
}

function clickIdFrom(request: NextRequest) {
  return (
    request.cookies.get("filary_click")?.value ||
    `clk_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
  );
}

/** Parent cookie so attribution survives ig.getfilary.com → Instagram → getfilary.com. */
function cookieDomain(host: string): string | undefined {
  if (host.endsWith(".getfilary.com") || host === "getfilary.com") {
    return ".getfilary.com";
  }
  return undefined;
}

function trackedRedirect(request: NextRequest, campaign: SocialCampaign) {
  const host = hostname(request);
  const clickId = clickIdFrom(request);
  const response = NextResponse.redirect(campaign.destination);
  const domain = cookieDomain(host);
  const base = {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax" as const,
    ...(domain ? { domain } : {}),
  };
  response.cookies.set("filary_src", campaign.slug, base);
  response.cookies.set("filary_click", clickId, base);
  return response;
}

/** Clean public short-link: redirect only, no attribution cookies. */
function cleanRedirect(campaign: SocialCampaign) {
  return NextResponse.redirect(campaign.destination);
}

function authHostName() {
  return (process.env.NEXT_PUBLIC_AUTH_HOST || AUTH_HOST).trim() || AUTH_HOST;
}

/** Map pretty auth-host paths → app/auth/* routes. */
function rewriteAuthPath(path: string): string | null {
  if (path === "/" || path === "") return "/auth";
  if (path === "/callback" || path.startsWith("/callback/")) {
    return `/auth/callback${path.slice("/callback".length)}`;
  }
  if (path === "/reset" || path.startsWith("/reset/")) {
    return `/auth/reset${path.slice("/reset".length)}`;
  }
  if (path === "/auth" || path.startsWith("/auth/")) return path;
  return null;
}

export function proxy(request: NextRequest) {
  const host = hostname(request);
  const path = request.nextUrl.pathname;
  const authHost = authHostName();

  // Tracking subdomains: ig.getfilary.com / x.getfilary.com / ds.getfilary.com
  const hostCampaign = campaignFromHost(host);
  if (hostCampaign) {
    return trackedRedirect(request, hostCampaign);
  }

  // Legacy cutover: keep /v1/* on Filary until DNS for HELIOS_HOST points at
  // the standalone Helios Vercel project (../helios).
  if (host === HELIOS_HOST || host === "helios.localhost") {
    if (path.startsWith("/v1/") || path.startsWith("/api/v1/")) {
      return NextResponse.next();
    }
    if (path === "/health") {
      return NextResponse.json({
        ok: true,
        service: "helios",
        note: "Prefer standalone Helios deploy",
      });
    }
    return NextResponse.json(
      {
        ok: false,
        error: "helios_standalone",
        message: "Point helios.getfilary.com at the Helios app (repo ../helios).",
      },
      { status: 404 }
    );
  }

  // —— auth.getfilary.com ——
  if (host === authHost || host === "auth.localhost") {
    if (path === "/auth" || path === "/auth/") {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      url.search = request.nextUrl.search;
      return NextResponse.redirect(url);
    }
    const rewritten = rewriteAuthPath(path);
    if (rewritten) {
      const url = request.nextUrl.clone();
      url.pathname = rewritten;
      return NextResponse.rewrite(url);
    }
    // APIs + static stay on this host (same Vercel project).
    return NextResponse.next();
  }

  // —— Main site: /auth → auth subdomain (prod) ——
  if (
    !isLocalHostname(host) &&
    (path === "/auth" || path.startsWith("/auth/"))
  ) {
    const suffix =
      path === "/auth" || path === "/auth/"
        ? "/"
        : path.replace(/^\/auth/, "") || "/";
    const target = new URL(`https://${authHost}${suffix}`);
    target.search = request.nextUrl.search;
    return NextResponse.redirect(target, 308);
  }

  // getfilary.com/ig|/x|/ds|/tk → clean social redirect (not tracking)
  const rawSlug = path.replace(/^\//, "");
  const slug = rawSlug === "tk" ? "x" : rawSlug;
  if (isSocialCampaignSlug(slug) && path === `/${rawSlug}`) {
    return cleanRedirect(SOCIAL_CAMPAIGNS[slug]);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/auth",
    "/auth/:path*",
    "/callback",
    "/callback/:path*",
    "/reset",
    "/reset/:path*",
    "/health",
    "/ig",
    "/x",
    "/tk",
    "/ds",
    "/v1/:path*",
    "/((?!_next/static|_next/image|.*\\..*).*)",
  ],
};
