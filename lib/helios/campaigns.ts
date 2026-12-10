export const SOCIAL_CAMPAIGN_SLUGS = ["ig", "x", "ds"] as const;

export type SocialCampaignSlug = (typeof SOCIAL_CAMPAIGN_SLUGS)[number];

export type SocialCampaign = {
  slug: SocialCampaignSlug;
  source: "instagram" | "x" | "discord";
  network: string;
  label: string;
  medium: "social";
  /** Clean path on getfilary.com — redirect only, no tracking. */
  path: `/${SocialCampaignSlug}`;
  /** Tracking host: ig.getfilary.com / x.getfilary.com / ds.getfilary.com */
  trackHost: `${SocialCampaignSlug}.getfilary.com`;
  /** External profile / invite destination after (optional) attribution stamp. */
  destination: string;
};

export const SOCIAL_CAMPAIGNS: Record<SocialCampaignSlug, SocialCampaign> = {
  ig: {
    slug: "ig",
    source: "instagram",
    network: "Instagram",
    label: "Instagram",
    medium: "social",
    path: "/ig",
    trackHost: "ig.getfilary.com",
    destination: "https://www.instagram.com/getfilary",
  },
  x: {
    slug: "x",
    source: "x",
    network: "X",
    label: "X",
    medium: "social",
    path: "/x",
    trackHost: "x.getfilary.com",
    destination: "https://x.com/rFX000x0",
  },
  ds: {
    slug: "ds",
    source: "discord",
    network: "Discord",
    label: "Discord",
    medium: "social",
    path: "/ds",
    trackHost: "ds.getfilary.com",
    destination: "https://discord.gg/5EjJzEAfjU",
  },
};

export function isSocialCampaignSlug(value: string | null | undefined): value is SocialCampaignSlug {
  return value === "ig" || value === "x" || value === "ds";
}

/** Resolve campaign from Host header (ig.getfilary.com → ig). */
export function campaignFromHost(host: string | null | undefined): SocialCampaign | undefined {
  const raw = (host || "").split(":")[0]?.toLowerCase() || "";
  if (!raw) return undefined;
  for (const campaign of Object.values(SOCIAL_CAMPAIGNS)) {
    if (raw === campaign.trackHost) return campaign;
    // Local / preview: ig.localhost, ig.filary.local
    if (raw === `${campaign.slug}.localhost` || raw === `${campaign.slug}.filary.local`) {
      return campaign;
    }
  }
  return undefined;
}

export function campaignTrackUrl(slug: SocialCampaignSlug, protocol = "https:"): string {
  const campaign = SOCIAL_CAMPAIGNS[slug];
  return `${protocol}//${campaign.trackHost}`;
}

export function campaignFromSource(source?: string | null): SocialCampaign | undefined {
  if (!source) return undefined;
  const raw = source.toLowerCase();
  if (raw === "ig" || raw === "instagram") return SOCIAL_CAMPAIGNS.ig;
  if (raw === "x" || raw === "twitter" || raw === "tk" || raw === "tiktok") {
    return SOCIAL_CAMPAIGNS.x;
  }
  if (raw === "ds" || raw === "discord") return SOCIAL_CAMPAIGNS.ds;
  return undefined;
}
