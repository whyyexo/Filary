/**
 * Filary Helios client — thin adapter over `@helios/sdk`.
 * Campaigns / attribution stay Filary-specific in ./attribution + ./campaigns.
 */
import {
  getHelios,
  initHelios as initHeliosCore,
  type HeliosClient,
  type HeliosClientOptions,
} from "@helios/sdk";

import {
  markCampaignLanded,
  resolveCampaignFromLocation,
} from "@/lib/helios/attribution";
import { isSocialCampaignSlug } from "@/lib/helios/campaigns";
import { heliosPublicEndpoint } from "@/lib/helios/endpoint";
import filaryAdapter from "../../helios.config";

export type { HeliosAuthResponse, HeliosBotSignals, HeliosEvent } from "@helios/sdk";
export { getHelios };
export type { HeliosClient };

export type FilaryHeliosOptions = Omit<
  HeliosClientOptions,
  "attribution" | "projectId" | "adapter"
> & {
  /** Override; defaults to Filary social attribution. */
  disableAttribution?: boolean;
};

export function initHelios(opts: FilaryHeliosOptions): HeliosClient {
  const { disableAttribution, endpoint, ...rest } = opts;
  return initHeliosCore({
    ...rest,
    endpoint: heliosPublicEndpoint(endpoint),
    projectId: filaryAdapter.projectId || "filary",
    adapter: filaryAdapter,
    storagePrefix: "helios",
    localIngestUrl: opts.localIngestUrl ?? "/api/helios/ingest",
    attribution: disableAttribution
      ? undefined
      : {
          resolve: () => resolveCampaignFromLocation(),
          markLanded: (slug) =>
            isSocialCampaignSlug(slug) ? markCampaignLanded(slug) : false,
          toUtm: (campaign) => ({
            source: typeof campaign.source === "string" ? campaign.source : undefined,
            medium: typeof campaign.medium === "string" ? campaign.medium : "social",
            campaign: typeof campaign.slug === "string" ? campaign.slug : undefined,
            content: typeof campaign.clickId === "string" ? campaign.clickId : undefined,
          }),
        },
  });
}
