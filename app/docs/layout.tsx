import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Docs",
  description: "Documentation for Filary: transparency, fees, security, and product guides.",
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
