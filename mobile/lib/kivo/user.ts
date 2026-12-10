/** Profil utilisateur — démo visuelle freelance. */
export const kivoUser = {
  displayName: 'Alex',
  fullName: 'Alex Martin',
  username: 'fx',
  initials: 'AM',
  /** Photo profil (Cursor / Google / GitHub). */
  avatarSource: require('../../assets/profile/demo-avatar.png'),
};

/**
 * Infos visibles après scan — le vendeur choisit quoi afficher.
 * `null` = champ masqué.
 */
export type PublicContactInfo = {
  phone: string | null;
  email: string | null;
  instagram: string | null;
  /** Handle X / Twitter, sans @. */
  x: string | null;
  /** Invite Discord (`discord.gg/…`) ou URL complète. */
  discord: string | null;
};

export const kivoPublicContact: PublicContactInfo = {
  phone: '+1 (514) 555-0142',
  email: 'security@getfilary.com',
  instagram: 'filary',
  x: 'getfilary',
  discord: 'discord.gg/filary',
};

export type StorefrontStatus = 'published' | 'draft';

export type KivoBusiness = {
  name: string;
  website: string;
  storefrontUrl: string;
  storefrontStatus: StorefrontStatus;
  activeServices: number;
  tags: string[];
};

export const kivoBusiness: KivoBusiness = {
  name: 'Filary Studio',
  website: 'getfilary.com',
  storefrontUrl: 'getfilary.com/fx',
  storefrontStatus: 'published',
  activeServices: 5,
  tags: ['Brand', 'Web', 'Shopify'],
};

export function getStorefrontStatusLabel(
  status: StorefrontStatus,
  locale: 'en' | 'fr' = 'en'
): string {
  if (status === 'published') {
    return locale === 'fr' ? 'Publié' : 'Published';
  }
  return locale === 'fr' ? 'Brouillon' : 'Draft';
}
