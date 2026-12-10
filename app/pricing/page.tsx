import type { Metadata } from "next";

import PricingPageClient from "@/components/pricing/pricing-page";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Transparent Filary pricing for freelancers.",
};

type PricingSearchParams = {
  return?: string;
  checkout?: string;
  connect?: string;
  whop?: string;
};

function safeReturnPath(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<PricingSearchParams>;
}) {
  const params = await searchParams;
  const returnTo = safeReturnPath(params.return);

  return (
    <PricingPageClient
      returnTo={returnTo}
      checkout={params.checkout === "success" || params.checkout === "cancel" ? params.checkout : undefined}
      connect={params.connect === "return" || params.connect === "refresh" ? params.connect : undefined}
      whop={params.whop === "return" || params.whop === "refresh" ? params.whop : undefined}
    />
  );
}
