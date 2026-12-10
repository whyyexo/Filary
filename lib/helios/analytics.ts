import { SOCIAL_CAMPAIGNS, type SocialCampaignSlug } from "@/lib/helios/campaigns";
import { FUNNEL_STAGES, type HeliosJourney } from "@/lib/helios/funnel";

export type HeliosAnalyticsFilters = {
  fromMs: number;
  toMs: number;
  channel?: SocialCampaignSlug | "all";
  cohort: "all" | "identified" | "anonymous";
  event?: string;
};

export type HeliosFunnelStep = {
  id: string;
  label: string;
  count: number;
  conversionFromPrev: number | null;
  conversionFromFirst: number | null;
};

function pct(num: number, den: number): number | null {
  if (den <= 0) return null;
  return Math.round((num / den) * 1000) / 10;
}

export function defaultAnalyticsFilters(): HeliosAnalyticsFilters {
  const now = Date.now();
  return {
    fromMs: now - 30 * 86400_000,
    toMs: now,
    channel: "all",
    cohort: "all",
  };
}

export function parseAnalyticsFilters(
  search: URLSearchParams,
): HeliosAnalyticsFilters {
  const base = defaultAnalyticsFilters();
  const from = Number(search.get("from") || base.fromMs);
  const to = Number(search.get("to") || base.toMs);
  const channelRaw = search.get("channel") || "all";
  const channel =
    channelRaw === "all" || channelRaw in SOCIAL_CAMPAIGNS
      ? (channelRaw as HeliosAnalyticsFilters["channel"])
      : "all";
  const cohortRaw = search.get("cohort") || "all";
  const cohort =
    cohortRaw === "identified" || cohortRaw === "anonymous" ? cohortRaw : "all";
  const event = search.get("event")?.trim() || undefined;
  return {
    fromMs: Number.isFinite(from) ? from : base.fromMs,
    toMs: Number.isFinite(to) ? to : base.toMs,
    channel,
    cohort,
    event,
  };
}

export function filterJourneys(
  journeys: HeliosJourney[],
  filters: HeliosAnalyticsFilters,
): HeliosJourney[] {
  return journeys.filter((j) => {
    if (j.lastAt < filters.fromMs || j.firstAt > filters.toMs) return false;
    if (filters.channel && filters.channel !== "all") {
      if (j.campaign?.slug !== filters.channel) return false;
    }
    if (filters.cohort === "identified" && !(j.email || j.userId)) return false;
    if (filters.cohort === "anonymous" && (j.email || j.userId)) return false;
    if (filters.event) {
      if (!j.events.some((e) => e.name === filters.event)) return false;
    }
    return true;
  });
}

export function buildFunnelSteps(journeys: HeliosJourney[]): HeliosFunnelStep[] {
  const steps: HeliosFunnelStep[] = [];
  let first = 0;
  let prev = 0;
  for (const stage of FUNNEL_STAGES) {
    const count = journeys.filter((j) => j.stages[stage.id]).length;
    if (steps.length === 0) first = count;
    steps.push({
      id: stage.id,
      label: stage.label,
      count,
      conversionFromPrev: steps.length === 0 ? null : pct(count, prev),
      conversionFromFirst: steps.length === 0 ? null : pct(count, first),
    });
    prev = count;
  }
  return steps;
}

export function eventHistogram(journeys: HeliosJourney[], limit = 20) {
  const counts = new Map<string, number>();
  for (const j of journeys) {
    for (const e of j.events) {
      counts.set(e.name, (counts.get(e.name) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}
