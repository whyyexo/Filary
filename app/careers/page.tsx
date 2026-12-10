import type { Metadata } from "next";

import CareersPageClient from "@/components/careers/careers-page";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Open roles at Filary — a workspace for freelancers to invoice clients and get paid via Stripe.",
};

export default function CareersPage() {
  return <CareersPageClient />;
}
