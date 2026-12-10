import type { Metadata } from "next";

import AboutPageClient from "@/components/about/about-page";

export const metadata: Metadata = {
  title: "About",
  description:
    "Filary is a workspace for freelancers to manage clients, invoices, and Stripe payouts in one place.",
};

export default function AboutPage() {
  return <AboutPageClient />;
}
