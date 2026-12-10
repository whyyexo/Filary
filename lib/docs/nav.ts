export type DocsNavItem = {
  slug: string;
  href: string;
  label: { en: string; fr: string };
  important?: boolean;
};

export type DocsNavGroup = {
  id: string;
  title: { en: string; fr: string };
  items: DocsNavItem[];
};

export const DOCS_NAV: DocsNavGroup[] = [
  {
    id: "important",
    title: { en: "Important", fr: "Important" },
    items: [
      {
        slug: "transparency",
        href: "/docs/transparency",
        label: { en: "Transparency", fr: "Transparence" },
        important: true,
      },
      {
        slug: "fees",
        href: "/docs/fees",
        label: { en: "Fees", fr: "Frais" },
        important: true,
      },
      {
        slug: "security",
        href: "/docs/security",
        label: { en: "Security", fr: "Sécurité" },
        important: true,
      },
    ],
  },
  {
    id: "start",
    title: { en: "Getting started", fr: "Démarrage" },
    items: [
      {
        slug: "introduction",
        href: "/docs/introduction",
        label: { en: "Introduction", fr: "Introduction" },
      },
      {
        slug: "quickstart",
        href: "/docs/quickstart",
        label: { en: "Quickstart", fr: "Démarrage rapide" },
      },
    ],
  },
  {
    id: "product",
    title: { en: "Product", fr: "Produit" },
    items: [
      {
        slug: "clients",
        href: "/docs/clients",
        label: { en: "Clients", fr: "Clients" },
      },
      {
        slug: "work",
        href: "/docs/work",
        label: { en: "Work", fr: "Projets" },
      },
      {
        slug: "invoices",
        href: "/docs/invoices",
        label: { en: "Invoices", fr: "Factures" },
      },
      {
        slug: "payments",
        href: "/docs/payments",
        label: { en: "Payments", fr: "Paiements" },
      },
      {
        slug: "storefront",
        href: "/docs/storefront",
        label: { en: "Storefront", fr: "Vitrine" },
      },
      {
        slug: "stats",
        href: "/docs/stats",
        label: { en: "Stats", fr: "Stats" },
      },
      {
        slug: "filary-intelligence",
        href: "/docs/filary-intelligence",
        label: { en: "Filary Intelligence", fr: "Filary Intelligence" },
      },
    ],
  },
];

export const DOCS_SLUGS = DOCS_NAV.flatMap((group) =>
  group.items.map((item) => item.slug)
);

export function findDocsItem(slug: string): DocsNavItem | undefined {
  for (const group of DOCS_NAV) {
    const item = group.items.find((entry) => entry.slug === slug);
    if (item) return item;
  }
  return undefined;
}
