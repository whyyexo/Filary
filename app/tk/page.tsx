import { redirect } from "next/navigation";

import { SOCIAL_CAMPAIGNS } from "@/lib/helios/campaigns";

/** Legacy short link → X profile (clean, no tracking). */
export default function TkLinkPage() {
  redirect(SOCIAL_CAMPAIGNS.x.destination);
}