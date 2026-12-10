import type { HeliosEvent } from "@/lib/helios/types";
import type { HeliosCampaignTouch } from "@/lib/helios/attribution";

export const FUNNEL_STAGES = [
  { id: "land", label: "Social hit", events: ["campaign_land"] },
  { id: "site", label: "Site", events: ["page_view"] },
  { id: "auth", label: "Auth", events: ["auth_page_view", "email_lookup"] },
  {
    id: "account",
    label: "Account",
    events: ["account_created", "login_success", "identify"],
  },
  {
    id: "onboarding",
    label: "Onboarding",
    events: ["onboarding_started", "onboarding_completed"],
  },
  { id: "dashboard", label: "Dashboard", events: ["dashboard_view"] },
  { id: "plus", label: "Plus", events: ["plus_click", "pricing_view"] },
  {
    id: "invoice",
    label: "Invoice",
    events: ["invoice_created", "invoice_sent"],
  },
  {
    id: "paid",
    label: "Paid",
    events: ["payment_recorded", "subscription_started", "invoice_paid"],
  },
] as const;

export type HeliosJourney = {
  visitorId: string;
  sessionIds: string[];
  email?: string;
  userId?: string;
  campaign?: HeliosCampaignTouch;
  firstAt: number;
  lastAt: number;
  eventCount: number;
  events: Array<HeliosEvent & { visitorId: string; sessionId: string }>;
  stages: Record<string, boolean>;
};
