"use client";

import { useEffect } from "react";

import { getHelios } from "@/lib/helios/sdk";

import { useAuth } from "@/components/auth/AuthProvider";
import PanelHomePage from "@/components/panel/home-page";

export default function DashboardPage() {
  const { session } = useAuth();

  useEffect(() => {
    getHelios()?.track("dashboard_view", {
      user_id: session?.userId,
      email: session?.email,
    });
  }, [session?.userId, session?.email]);

  return <PanelHomePage />;
}
