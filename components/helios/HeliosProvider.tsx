"use client";

import { HeliosProvider as HeliosSdkProvider } from "@helios/sdk/react";

import {
  markCampaignLanded,
  resolveCampaignFromLocation,
} from "@/lib/helios/attribution";
import { isSocialCampaignSlug } from "@/lib/helios/campaigns";
import { heliosPublicEndpoint } from "@/lib/helios/endpoint";

type Props = {
  apiKey?: string;
  endpoint?: string;
};

/**
 * Filary root Helios mount.
 * Boots after idle; wires Filary campaign attribution + local ingest.
 */
export function HeliosProvider({ apiKey, endpoint }: Props) {
  return (
    <HeliosSdkProvider
      apiKey={apiKey || "local"}
      endpoint={heliosPublicEndpoint(endpoint)}
      projectId="filary"
      storagePrefix="helios"
      localIngestUrl="/api/helios/ingest"
      autoPageviews
      flushIntervalMs={5000}
      attribution={{
        resolve: () => resolveCampaignFromLocation(),
        markLanded: (slug) =>
          isSocialCampaignSlug(slug) ? markCampaignLanded(slug) : false,
        toUtm: (campaign) => ({
          source: typeof campaign.source === "string" ? campaign.source : undefined,
          medium: typeof campaign.medium === "string" ? campaign.medium : "social",
          campaign: typeof campaign.slug === "string" ? campaign.slug : undefined,
          content: typeof campaign.clickId === "string" ? campaign.clickId : undefined,
        }),
      }}
    />
  );
}
