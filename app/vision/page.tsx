import type { Metadata } from "next";

import VisionPageClient from "@/components/vision/vision-page";

export const metadata: Metadata = {
  title: "The card",
  description:
    "A Filary card built around the money you earn from your business.",
};

export default function VisionPage() {
  return <VisionPageClient />;
}
