import type { LocaleCode } from '@/lib/i18n/translations';

type ProfileCopy = {
  title: string;
  editProfile: string;
  sections: {
    business: string;
    payments: string;
    kivo: string;
    account: string;
  };
  rows: {
    myBusiness: string;
    storefront: string;
    services: string;
    servicesCount: (count: number) => string;
    payouts: string;
    paymentMethods: string;
    transactions: string;
    kivoPlus: string;
    kivoPlusSubtitle: string;
    ai: string;
    integrations: string;
    notifications: string;
    security: string;
    preferences: string;
    help: string;
    demoData: string;
    demoDataSubtitle: string;
    logOut: string;
  };
  business: {
    back: string;
    live: string;
    viewStorefront: string;
    businessInfo: string;
    branding: string;
    domain: string;
    team: string;
  };
};

const EN: ProfileCopy = {
  title: 'Profile',
  editProfile: 'Edit profile',
  sections: {
    business: 'Business',
    payments: 'Payments',
    kivo: 'Filary',
    account: 'Account',
  },
  rows: {
    myBusiness: 'My business',
    storefront: 'Storefront',
    services: 'Services',
    servicesCount: (count) => `${count} active service${count === 1 ? '' : 's'}`,
    payouts: 'Payouts',
    paymentMethods: 'Payment methods',
    transactions: 'Transactions',
    kivoPlus: 'Filary Plus',
    kivoPlusSubtitle: 'AI advanced · Lower fees',
    ai: 'AI',
    integrations: 'Integrations',
    notifications: 'Notifications',
    security: 'Security',
    preferences: 'Preferences',
    help: 'Help & support',
    demoData: 'Demo data',
    demoDataSubtitle: 'Show sample data across Filary',
    logOut: 'Log out',
  },
  business: {
    back: 'Profile',
    live: 'Live',
    viewStorefront: 'View storefront',
    businessInfo: 'Business information',
    branding: 'Branding',
    domain: 'Domain',
    team: 'Team',
  },
};

const FR: ProfileCopy = {
  title: 'Profil',
  editProfile: 'Modifier le profil',
  sections: {
    business: 'Business',
    payments: 'Paiements',
    kivo: 'Filary',
    account: 'Compte',
  },
  rows: {
    myBusiness: 'Mon business',
    storefront: 'Vitrine',
    services: 'Services',
    servicesCount: (count) => `${count} service${count === 1 ? '' : 's'} actif${count === 1 ? '' : 's'}`,
    payouts: 'Versements',
    paymentMethods: 'Moyens de paiement',
    transactions: 'Transactions',
    kivoPlus: 'Filary Plus',
    kivoPlusSubtitle: 'IA avancée · Frais réduits',
    ai: 'IA',
    integrations: 'Intégrations',
    notifications: 'Notifications',
    security: 'Sécurité',
    preferences: 'Préférences',
    help: 'Aide & support',
    demoData: 'Données démo',
    demoDataSubtitle: 'Afficher des exemples dans Filary',
    logOut: 'Se déconnecter',
  },
  business: {
    back: 'Profil',
    live: 'En ligne',
    viewStorefront: 'Voir la vitrine',
    businessInfo: 'Informations business',
    branding: 'Image de marque',
    domain: 'Domaine',
    team: 'Équipe',
  },
};

export function getProfileCopy(locale: LocaleCode): ProfileCopy {
  return locale === 'fr' ? FR : EN;
}
