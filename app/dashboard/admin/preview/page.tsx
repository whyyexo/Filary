"use client";

import { Suspense } from "react";

import AdminPreviewPage from "@/components/panel/admin-preview-page";

export default function AdminPreviewRoute() {
  return (
    <Suspense fallback={null}>
      <AdminPreviewPage />
    </Suspense>
  );
}
