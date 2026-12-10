import type { Metadata } from "next";

import BetaPageClient from "@/components/beta/beta-page";

export const metadata: Metadata = {
  title: "Beta",
  description: "Join the Filary beta. Leave your email for early access.",
};

type BetaSearchParams = {
  return?: string;
};

function safeReturnPath(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export default async function BetaPage({
  searchParams,
}: {
  searchParams: Promise<BetaSearchParams>;
}) {
  const params = await searchParams;
  const returnTo = safeReturnPath(params.return);

  return <BetaPageClient returnTo={returnTo} />;
}
