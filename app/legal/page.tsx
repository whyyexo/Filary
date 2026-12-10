import type { Metadata } from "next";

import { LegalIndexPage } from "@/components/legal/legal-pages";

export const metadata: Metadata = {
  title: "Legal",
  description:
    "Terms, privacy, cookies, refunds, billing, AI, security, and related Filary legal documents.",
};

export default function LegalPage() {
  return <LegalIndexPage />;
}
