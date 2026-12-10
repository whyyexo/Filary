import type { LocaleCode } from '@/lib/i18n/translations';
import type { ClientFilter, ClientSort, ClientStatus } from '@/lib/kivo/clients';

type ClientsCopy = {
  title: string;
  activeClients: (count: number) => string;
  thisMonth: (amount: string) => string;
  searchPlaceholder: string;
  filters: Record<ClientFilter, string>;
  sort: string;
  sortOptions: Record<ClientSort, string>;
  status: Record<ClientStatus, string>;
  emptyTitle: string;
  emptySubtitle: string;
  emptyAction: string;
  back: string;
  totalRevenue: string;
  outstanding: string;
  currentWork: string;
  activity: string;
  message: string;
  invoice: string;
  hubTabs: string[];
  menu: {
    sortSection: string;
    markersBanners: string;
    clientGroups: string;
    customizeFilters: string;
  };
};

const EN: ClientsCopy = {
  title: 'Clients',
  activeClients: (count) => `${count} active client${count === 1 ? '' : 's'}`,
  thisMonth: (amount) => `${amount} this month`,
  searchPlaceholder: 'Search clients...',
  filters: {
    all: 'All',
    active: 'Active',
    leads: 'Leads',
    inactive: 'Inactive',
  },
  sort: 'Sort',
  sortOptions: {
    recent: 'Recent',
    revenue: 'Revenue',
    name: 'Name',
  },
  status: {
    active: 'Active',
    lead: 'Lead',
    inactive: 'Inactive',
  },
  emptyTitle: 'No clients yet',
  emptySubtitle: 'Your client relationships will appear here.',
  emptyAction: 'Add client',
  back: 'Clients',
  totalRevenue: 'Total revenue',
  outstanding: 'Outstanding',
  currentWork: 'Current work',
  activity: 'Activity',
  message: 'Message',
  invoice: 'Invoice',
  hubTabs: ['Projects', 'Payments', 'Invoices', 'Files', 'Activity'],
  menu: {
    sortSection: 'Sort',
    markersBanners: 'Markers & banners',
    clientGroups: 'Client groups',
    customizeFilters: 'Customize filters',
  },
};

const FR: ClientsCopy = {
  title: 'Clients',
  activeClients: (count) =>
    `${count} client${count === 1 ? '' : 's'} actif${count === 1 ? '' : 's'}`,
  thisMonth: (amount) => `${amount} ce mois-ci`,
  searchPlaceholder: 'Rechercher un client...',
  filters: {
    all: 'Tous',
    active: 'Actifs',
    leads: 'Prospects',
    inactive: 'Inactifs',
  },
  sort: 'Trier',
  sortOptions: {
    recent: 'Récents',
    revenue: 'Revenus',
    name: 'Nom',
  },
  status: {
    active: 'Actif',
    lead: 'Prospect',
    inactive: 'Inactif',
  },
  emptyTitle: 'Aucun client',
  emptySubtitle: 'Vos relations clients apparaîtront ici.',
  emptyAction: 'Ajouter un client',
  back: 'Clients',
  totalRevenue: 'Revenus totaux',
  outstanding: 'En attente',
  currentWork: 'Travail en cours',
  activity: 'Activité',
  message: 'Message',
  invoice: 'Facture',
  hubTabs: ['Projets', 'Paiements', 'Factures', 'Fichiers', 'Activité'],
  menu: {
    sortSection: 'Tri',
    markersBanners: 'Marqueurs & bannières',
    clientGroups: 'Groupes de clients',
    customizeFilters: 'Personnaliser les filtres',
  },
};

export function getClientsCopy(locale: LocaleCode): ClientsCopy {
  return locale === 'fr' ? FR : EN;
}
