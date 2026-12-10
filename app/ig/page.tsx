import { redirect } from "next/navigation";

import { SOCIAL_CAMPAIGNS } from "@/lib/helios/campaigns";

/** Clean public link — no tracking. Tracking lives on ig.getfilary.com. */
export default function InstagramLinkPage() {
  redirect(SOCIAL_CAMPAIGNS.ig.destination);
}
