import type { Metadata } from "next";

import SalesPageClient from "@/components/contact/sales-page";

export const metadata: Metadata = {
  title: "Sales",
  description: "Talk to Filary sales about a custom setup for your studio or team.",
};

type SalesSearchParams = {
  return?: string;
};

function safeReturnPath(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export default async function SalesPage({
  searchParams,
}: {
  searchParams: Promise<SalesSearchParams>;
}) {
  const params = await searchParams;
  const returnTo = safeReturnPath(params.return);

  return <SalesPageClient returnTo={returnTo} />;
}
