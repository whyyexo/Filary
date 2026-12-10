import type { Metadata } from "next";

import ContactPageClient from "@/components/contact/contact-page";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to Filary. A question, a bug, or just a note.",
};

type ContactSearchParams = {
  return?: string;
};

function safeReturnPath(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<ContactSearchParams>;
}) {
  const params = await searchParams;
  const returnTo = safeReturnPath(params.return);

  return <ContactPageClient returnTo={returnTo} />;
}
