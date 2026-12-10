import { kivoBusiness } from './user';

export type StorefrontService = {
  id: string;
  title: string;
  description: string;
  price: number;
  priceSuffix?: string;
  badge?: string;
};

export type StorefrontLink = {
  id: string;
  label: string;
  subtitle?: string;
};

export type StorefrontSocial = {
  id: string;
  label: string;
  handle: string;
};

export type StorefrontData = {
  handle: string;
  bio: string;
  location: string;
  tagline: string;
  stats: {
    clients: number;
    projects: number;
    rating: number;
  };
  socials: StorefrontSocial[];
  services: StorefrontService[];
  links: StorefrontLink[];
};

export const kivoStorefront: StorefrontData = {
  handle: kivoBusiness.storefrontUrl.split('/').pop() ?? 'alexstudio',
  bio:
    'Studio créatif spécialisé en sites web, e-commerce Shopify et intégrations IA pour les marques qui veulent grandir sans friction.',
  location: 'Montréal, QC',
  tagline: 'Web · Shopify · AI',
  stats: {
    clients: 48,
    projects: 126,
    rating: 4.9,
  },
  socials: [
    { id: 'ig', label: 'Instagram', handle: '@alexstudio' },
    { id: 'x', label: 'X', handle: '@getfilary' },
    { id: 'web', label: 'Website', handle: kivoBusiness.website },
  ],
  services: [
    {
      id: 'retainer',
      title: 'Retainer mensuel',
      description: 'Design, dev et support prioritaire. Idéal pour les marques en croissance.',
      price: 3200,
      priceSuffix: '/mo',
      badge: 'Popular',
    },
    {
      id: 'shopify',
      title: 'Shopify launch',
      description: 'Boutique clé en main — thème, paiements, automatisations.',
      price: 4800,
      badge: 'Fixed',
    },
    {
      id: 'audit',
      title: 'Site audit',
      description: 'Revue UX, perf et conversion. Rapport actionnable en 48h.',
      price: 650,
    },
  ],
  links: [
    { id: 'portfolio', label: 'Voir le portfolio', subtitle: '12 projets récents' },
    { id: 'calendar', label: 'Réserver un appel', subtitle: '15 min · gratuit' },
    { id: 'newsletter', label: 'Newsletter', subtitle: '1× par mois' },
  ],
};
