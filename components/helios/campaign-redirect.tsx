"use client";

import { useEffect } from "react";

import { stampCampaign } from "@/lib/helios/attribution";
import type { SocialCampaignSlug } from "@/lib/helios/campaigns";
import { SOCIAL_CAMPAIGNS } from "@/lib/helios/campaigns";

export function CampaignRedirect({ slug }: { slug: SocialCampaignSlug }) {
  const campaign = SOCIAL_CAMPAIGNS[slug];

  useEffect(() => {
    stampCampaign(slug, {
      landingPath: `/${slug}`,
      referrer: document.referrer || undefined,
    });
    window.location.replace(campaign.destination);
  }, [campaign.destination, slug]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white text-[#141414]">
      <p className="text-[14px] text-[#8A857C]">Opening {campaign.label}…</p>
    </div>
  );
}
