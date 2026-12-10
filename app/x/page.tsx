import { redirect } from "next/navigation";

import { SOCIAL_CAMPAIGNS } from "@/lib/helios/campaigns";

/** Clean public link — no tracking. Tracking lives on x.getfilary.com. */
export default function XLinkPage() {
  redirect(SOCIAL_CAMPAIGNS.x.destination);
}
