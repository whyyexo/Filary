"use client";

import type { ReactNode } from "react";

import { DashboardGuard } from "@/components/panel/dashboard-guard";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardGuard>{children}</DashboardGuard>;
}
