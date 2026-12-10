"use client";

import { Suspense } from "react";

import PanelFilesPage from "@/components/panel/files-page";

export default function DashboardFilesRoute() {
  return (
    <Suspense fallback={null}>
      <PanelFilesPage />
    </Suspense>
  );
}
