export type PanelAreaId =
  | "home"
  | "files"
  | "ai"
  | "conversation"
  | "clients"
  | "work"
  | "money"
  | "stats"
  | "sell"
  | "admin"
  | "settings";

export type PanelCreateAction = "client" | "project" | "invoice" | null;

export type PanelNavIconId =
  | "home"
  | "files"
  | "ai"
  | "conversation"
  | "clients"
  | "work"
  | "invoice"
  | "payment"
  | "stats"
  | "earn"
  | "services"
  | "products"
  | "storefront"
  | "helios"
  | "referrals"
  | "links"
  | "preview"
  | "profile"
  | "appearance"
  | "workspace"
  | "overview"
  | "revenue"
  | "advanced"
  | "upcoming"
  | "completed";

export type PanelNavChild = {
  href: string;
  labelKey: string;
  icon: PanelNavIconId;
  exact?: boolean;
  badge?: "plus";
  sectionKey?: string;
};

export type PanelAreaDef = {
  id: PanelAreaId;
  href: string;
  labelKey: string;
  /** Second key after G (Macro-style). */
  shortcut: string;
  adminOnly?: boolean;
  railBottom?: boolean;
  /** Soft Apple-blue notification dot on the rail icon. */
  dot?: boolean;
  create?: PanelCreateAction;
  children: PanelNavChild[];
};

export const PANEL_AREAS: PanelAreaDef[] = [
  {
    id: "home",
    href: "/dashboard",
    labelKey: "nav.home",
    shortcut: "h",
    children: [
      {
        href: "/dashboard",
        labelKey: "nav.home",
        icon: "home",
        exact: true,
        sectionKey: "nav.sectionPages",
      },
    ],
  },
  {
    id: "files",
    href: "/dashboard/files",
    labelKey: "nav.files",
    shortcut: "f",
    children: [
      {
        href: "/dashboard/files",
        labelKey: "nav.files",
        icon: "files",
        exact: true,
      },
    ],
  },
  {
    id: "ai",
    href: "/dashboard/ai",
    labelKey: "nav.ai",
    shortcut: "i",
    children: [
      {
        href: "/dashboard/ai",
        labelKey: "nav.ai",
        icon: "ai",
        exact: true,
        sectionKey: "nav.sectionPages",
      },
    ],
  },
  {
    id: "clients",
    href: "/dashboard/clients",
    labelKey: "nav.clients",
    shortcut: "c",
    create: "client",
    children: [
      {
        href: "/dashboard/clients",
        labelKey: "clients.all",
        icon: "clients",
        exact: true,
        sectionKey: "nav.sectionCrm",
      },
      {
        href: "/dashboard/clients/active",
        labelKey: "clients.active",
        icon: "work",
        exact: true,
        sectionKey: "nav.sectionCrm",
      },
      {
        href: "/dashboard/clients/leads",
        labelKey: "clients.leads",
        icon: "upcoming",
        exact: true,
        sectionKey: "nav.sectionCrm",
      },
      {
        href: "/dashboard/clients/balances",
        labelKey: "clients.balancesShort",
        icon: "payment",
        exact: true,
        sectionKey: "nav.sectionCrm",
      },
      {
        href: "/dashboard/clients/inactive",
        labelKey: "clients.inactive",
        icon: "completed",
        exact: true,
        sectionKey: "nav.sectionCrm",
      },
    ],
  },
  {
    id: "work",
    href: "/dashboard/work",
    labelKey: "nav.work",
    shortcut: "w",
    create: "project",
    children: [
      {
        href: "/dashboard/work",
        labelKey: "work.active",
        icon: "work",
        exact: true,
        sectionKey: "nav.sectionStatus",
      },
      {
        href: "/dashboard/work/upcoming",
        labelKey: "work.upcoming",
        icon: "upcoming",
        exact: true,
        sectionKey: "nav.sectionStatus",
      },
      {
        href: "/dashboard/work/completed",
        labelKey: "work.completed",
        icon: "completed",
        exact: true,
        sectionKey: "nav.sectionStatus",
      },
    ],
  },
  {
    id: "money",
    href: "/dashboard/invoices",
    labelKey: "nav.money",
    shortcut: "m",
    create: "invoice",
    children: [
      {
        href: "/dashboard/invoices",
        labelKey: "nav.invoices",
        icon: "invoice",
        sectionKey: "nav.sectionRecords",
      },
      {
        href: "/dashboard/quotes",
        labelKey: "nav.quotes",
        icon: "invoice",
        sectionKey: "nav.sectionRecords",
      },
      {
        href: "/dashboard/payments",
        labelKey: "nav.payments",
        icon: "payment",
        exact: true,
        sectionKey: "nav.sectionRecords",
      },
    ],
  },
  {
    id: "stats",
    href: "/dashboard/stats",
    labelKey: "nav.stats",
    shortcut: "a",
    children: [
      {
        href: "/dashboard/stats",
        labelKey: "stats.tabOverview",
        icon: "overview",
        exact: true,
        sectionKey: "nav.sectionViews",
      },
      {
        href: "/dashboard/stats/revenue",
        labelKey: "stats.tabRevenue",
        icon: "revenue",
        exact: true,
        sectionKey: "nav.sectionViews",
      },
      {
        href: "/dashboard/stats/clients",
        labelKey: "stats.tabClients",
        icon: "clients",
        exact: true,
        sectionKey: "nav.sectionViews",
      },
      {
        href: "/dashboard/stats/work",
        labelKey: "stats.tabWork",
        icon: "work",
        exact: true,
        sectionKey: "nav.sectionViews",
      },
      {
        href: "/dashboard/stats/advanced",
        labelKey: "stats.tabAdvanced",
        icon: "advanced",
        exact: true,
        sectionKey: "nav.sectionViews",
      },
    ],
  },
  {
    id: "sell",
    href: "/dashboard/storefront",
    labelKey: "nav.sell",
    shortcut: "e",
    children: [
      {
        href: "/dashboard/storefront",
        labelKey: "sell.tabOverview",
        icon: "storefront",
        exact: true,
        badge: "plus",
        sectionKey: "nav.sectionCatalog",
      },
      {
        href: "/dashboard/storefront/stats",
        labelKey: "sell.tabStats",
        icon: "stats",
        exact: true,
        badge: "plus",
        sectionKey: "nav.sectionCatalog",
      },
      {
        href: "/dashboard/storefront/clients",
        labelKey: "sell.tabClients",
        icon: "clients",
        exact: true,
        badge: "plus",
        sectionKey: "nav.sectionCatalog",
      },
      {
        href: "/dashboard/storefront/products",
        labelKey: "sell.tabProducts",
        icon: "products",
        exact: true,
        badge: "plus",
        sectionKey: "nav.sectionCatalog",
      },
      {
        href: "/dashboard/storefront/appearance",
        labelKey: "sell.tabAppearance",
        icon: "appearance",
        exact: true,
        badge: "plus",
        sectionKey: "nav.sectionCatalog",
      },
    ],
  },
  {
    id: "admin",
    href: "/dashboard/admin/helios",
    labelKey: "nav.admin",
    shortcut: "d",
    adminOnly: true,
    children: [
      {
        href: "/dashboard/admin/helios",
        labelKey: "nav.helios",
        icon: "helios",
        exact: true,
        sectionKey: "nav.sectionAdmin",
      },
      {
        href: "/dashboard/admin/referrals",
        labelKey: "nav.referrals",
        icon: "referrals",
        exact: true,
        sectionKey: "nav.sectionAdmin",
      },
      {
        href: "/dashboard/admin/links",
        labelKey: "nav.inviteLinks",
        icon: "links",
        exact: true,
        sectionKey: "nav.sectionAdmin",
      },
      {
        href: "/dashboard/admin/preview",
        labelKey: "nav.preview",
        icon: "preview",
        exact: true,
        sectionKey: "nav.sectionAdmin",
      },
    ],
  },
  {
    id: "settings",
    href: "/dashboard/settings",
    labelKey: "menus.settings",
    shortcut: ",",
    railBottom: true,
    children: [
      {
        href: "/dashboard/settings",
        labelKey: "settings.tabProfile",
        icon: "profile",
        exact: true,
        sectionKey: "nav.sectionSettings",
      },
      {
        href: "/dashboard/settings/payments",
        labelKey: "settings.tabPayments",
        icon: "payment",
        exact: true,
        sectionKey: "nav.sectionSettings",
      },
      {
        href: "/dashboard/settings/appearance",
        labelKey: "settings.tabAppearance",
        icon: "appearance",
        exact: true,
        sectionKey: "nav.sectionSettings",
      },
      {
        href: "/dashboard/settings/workspace",
        labelKey: "settings.tabWorkspace",
        icon: "workspace",
        exact: true,
        sectionKey: "nav.sectionSettings",
      },
    ],
  },
];

export function isNavChildActive(pathname: string, child: PanelNavChild) {
  if (child.exact) return pathname === child.href;
  return pathname === child.href || pathname.startsWith(`${child.href}/`);
}

export function resolvePanelArea(
  pathname: string,
  opts?: { showAdmin?: boolean }
): PanelAreaDef {
  const areas = PANEL_AREAS.filter(
    (area) => !area.adminOnly || opts?.showAdmin
  );

  if (pathname.startsWith("/dashboard/settings")) {
    return areas.find((a) => a.id === "settings") ?? PANEL_AREAS[0];
  }
  if (pathname.startsWith("/dashboard/admin")) {
    return (
      areas.find((a) => a.id === "admin") ??
      areas.find((a) => a.id === "home") ??
      PANEL_AREAS[0]
    );
  }
  if (pathname.startsWith("/dashboard/stats")) {
    return areas.find((a) => a.id === "stats") ?? PANEL_AREAS[0];
  }
  if (pathname.startsWith("/dashboard/files")) {
    return areas.find((a) => a.id === "files") ?? PANEL_AREAS[0];
  }
  if (pathname.startsWith("/dashboard/ai")) {
    return areas.find((a) => a.id === "ai") ?? PANEL_AREAS[0];
  }
  if (pathname.startsWith("/dashboard/clients")) {
    return areas.find((a) => a.id === "clients") ?? PANEL_AREAS[0];
  }
  if (pathname.startsWith("/dashboard/work")) {
    return areas.find((a) => a.id === "work") ?? PANEL_AREAS[0];
  }
  if (
    pathname.startsWith("/dashboard/invoices") ||
    pathname.startsWith("/dashboard/quotes") ||
    pathname.startsWith("/dashboard/payments") ||
    pathname.startsWith("/dashboard/overview")
  ) {
    return areas.find((a) => a.id === "money") ?? PANEL_AREAS[0];
  }
  if (
    pathname.startsWith("/dashboard/earn") ||
    pathname.startsWith("/dashboard/services") ||
    pathname.startsWith("/dashboard/products") ||
    pathname.startsWith("/dashboard/storefront")
  ) {
    return areas.find((a) => a.id === "sell") ?? PANEL_AREAS[0];
  }

  return areas.find((a) => a.id === "home") ?? PANEL_AREAS[0];
}

export function railAreas(opts?: { showAdmin?: boolean }) {
  return PANEL_AREAS.filter(
    (area) => (!area.adminOnly || opts?.showAdmin) && !area.railBottom
  );
}

export function bottomRailAreas(opts?: { showAdmin?: boolean }) {
  return PANEL_AREAS.filter(
    (area) => (!area.adminOnly || opts?.showAdmin) && area.railBottom
  );
}

export function switchableAreas(opts?: { showAdmin?: boolean }) {
  return PANEL_AREAS.filter((area) => !area.adminOnly || opts?.showAdmin);
}

export function groupNavChildren(children: PanelNavChild[]) {
  const groups: { sectionKey?: string; items: PanelNavChild[] }[] = [];
  for (const child of children) {
    const last = groups[groups.length - 1];
    if (last && last.sectionKey === child.sectionKey) {
      last.items.push(child);
    } else {
      groups.push({ sectionKey: child.sectionKey, items: [child] });
    }
  }
  return groups;
}
