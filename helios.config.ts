import type { HeliosAdapter } from "@helios/sdk/adapter";

/** Filary host adapter — Helios wraps product routes for funnels. */
const adapter: HeliosAdapter = {
  projectId: "filary",
  mapPath: (path) => path,
  funnels: {
    signup: ["/", "/auth", "/onboarding", "/dashboard"],
    upgrade: ["/pricing", "/dashboard/settings/payments"],
  },
};

export default adapter;
