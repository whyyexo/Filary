import { redirect } from "next/navigation";

import { SOCIAL_CAMPAIGNS } from "@/lib/helios/campaigns";

/** Clean public link — no tracking. Tracking lives on ds.getfilary.com. */
export default function DiscordLinkPage() {
  redirect(SOCIAL_CAMPAIGNS.ds.destination);
}
