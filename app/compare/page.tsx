import type { Metadata } from "next";

import { CompareIndexPage } from "@/components/compare/compare-page";

export const metadata: Metadata = {
  title: {
    absolute: "Filary vs HoneyBook, Bonsai, FreshBooks & more | Compare",
  },
  description:
    "Compare Filary to HoneyBook, Bonsai, FreshBooks, Dubsado, and Wave — pricing, fees, invoicing, and freelance fit.",
  alternates: { canonical: "https://getfilary.com/compare" },
};

export default function ComparePage() {
  return <CompareIndexPage />;
}
