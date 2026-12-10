import type { LocaleCode } from '@/lib/i18n/translations';

type StorefrontCopy = {
  back: string;
  share: string;
  edit: string;
  live: string;
  stats: {
    clients: string;
    projects: string;
    rating: string;
  };
  sections: {
    services: string;
    links: string;
  };
  cta: {
    primary: string;
    secondary: string;
  };
  poweredBy: string;
};

const EN: StorefrontCopy = {
  back: 'Back',
  share: 'Share',
  edit: 'Edit',
  live: 'Live',
  stats: {
    clients: 'Clients',
    projects: 'Projects',
    rating: 'Rating',
  },
  sections: {
    services: 'Services',
    links: 'Links',
  },
  cta: {
    primary: 'Book a call',
    secondary: 'Send a message',
  },
  poweredBy: 'Powered by Filary',
};

const FR: StorefrontCopy = {
  back: 'Retour',
  share: 'Partager',
  edit: 'Modifier',
  live: 'En ligne',
  stats: {
    clients: 'Clients',
    projects: 'Projets',
    rating: 'Note',
  },
  sections: {
    services: 'Services',
    links: 'Liens',
  },
  cta: {
    primary: 'Réserver un appel',
    secondary: 'Envoyer un message',
  },
  poweredBy: 'Propulsé par Filary',
};

export function getStorefrontCopy(locale: LocaleCode): StorefrontCopy {
  return locale === 'fr' ? FR : EN;
}
