import {
  campaignFromSource,
  isSocialCampaignSlug,
  SOCIAL_CAMPAIGNS,
  type SocialCampaign,
  type SocialCampaignSlug,
} from "@/lib/helios/campaigns";

export const CAMPAIGN_COOKIE = "filary_src";
export const CAMPAIGN_CLICK_COOKIE = "filary_click";
export const CAMPAIGN_STORAGE = "helios_campaign";
const LAND_ONCE = "helios_campaign_landed";

export type HeliosCampaignTouch = {
  slug: SocialCampaignSlug;
  source: SocialCampaign["source"];
  network: string;
  medium: "social";
  firstTouchAt: number;
  lastTouchAt: number;
  clickId: string;
  landingPath: string;
  firstPath: string;
  referrer?: string;
};

function rid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  if (!match) return null;
  return decodeURIComponent(match.slice(name.length + 1));
}

function writeCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function readStoredCampaign(): HeliosCampaignTouch | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = localStorage.getItem(CAMPAIGN_STORAGE);
    if (raw) return JSON.parse(raw) as HeliosCampaignTouch;
  } catch {
    // ignore
  }
  const cookieSlug = readCookie(CAMPAIGN_COOKIE);
  if (!isSocialCampaignSlug(cookieSlug)) return undefined;
  const campaign = SOCIAL_CAMPAIGNS[cookieSlug];
  return {
    slug: campaign.slug,
    source: campaign.source,
    network: campaign.network,
    medium: "social",
    firstTouchAt: Date.now(),
    lastTouchAt: Date.now(),
    clickId: readCookie(CAMPAIGN_CLICK_COOKIE) || rid("clk"),
    landingPath: window.location.pathname,
    firstPath: window.location.pathname,
    referrer: document.referrer || undefined,
  };
}

export function stampCampaign(slug: SocialCampaignSlug, extras?: Partial<HeliosCampaignTouch>) {
  const campaign = SOCIAL_CAMPAIGNS[slug];
  const now = Date.now();
  const existing = readStoredCampaign();
  const next: HeliosCampaignTouch = {
    slug: campaign.slug,
    source: campaign.source,
    network: campaign.network,
    medium: "social",
    firstTouchAt: existing?.firstTouchAt ?? now,
    lastTouchAt: now,
    clickId: extras?.clickId || existing?.clickId || rid("clk"),
    landingPath: extras?.landingPath || `/${slug}`,
    firstPath: existing?.firstPath || extras?.firstPath || `/${slug}`,
    referrer: extras?.referrer || document.referrer || existing?.referrer,
  };
  // First-touch wins for slug/source; last-touch still updates.
  if (existing && existing.slug !== slug) {
    next.slug = existing.slug;
    next.source = existing.source;
    next.network = existing.network;
    next.firstTouchAt = existing.firstTouchAt;
    next.firstPath = existing.firstPath;
    next.clickId = existing.clickId;
    next.landingPath = existing.landingPath;
  }
  try {
    localStorage.setItem(CAMPAIGN_STORAGE, JSON.stringify(next));
  } catch {
    // ignore
  }
  writeCookie(CAMPAIGN_COOKIE, next.slug);
  writeCookie(CAMPAIGN_CLICK_COOKIE, next.clickId);
  return next;
}

export function resolveCampaignFromLocation(): HeliosCampaignTouch | undefined {
  if (typeof window === "undefined") return undefined;
  const params = new URLSearchParams(window.location.search);
  const src = params.get("src") || params.get("utm_source") || params.get("utm_campaign");
  const fromQuery = campaignFromSource(src);
  if (fromQuery) {
    return stampCampaign(fromQuery.slug, {
      landingPath: window.location.pathname + window.location.search,
      referrer: document.referrer || undefined,
    });
  }
  const stored = readStoredCampaign();
  if (stored) {
    writeCookie(CAMPAIGN_COOKIE, stored.slug);
    writeCookie(CAMPAIGN_CLICK_COOKIE, stored.clickId);
  }
  return stored;
}

export function markCampaignLanded(slug: SocialCampaignSlug) {
  if (typeof sessionStorage === "undefined") return false;
  const key = `${LAND_ONCE}:${slug}`;
  if (sessionStorage.getItem(key)) return false;
  sessionStorage.setItem(key, "1");
  return true;
}

export { collectDeviceContext } from "@helios/sdk";
