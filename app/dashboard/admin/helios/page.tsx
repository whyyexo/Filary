"use client";

import { Suspense } from "react";

import AdminHeliosPage from "@/components/panel/admin-helios-page";

export default function AdminHeliosRoute() {
  return (
    <Suspense fallback={null}>
      <AdminHeliosPage />
    </Suspense>
  );
}
