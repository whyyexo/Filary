import { Linking, Platform } from 'react-native';

import { kivoUser } from '@/lib/kivo/user';

export const PROFILE_PATH = `/u/${kivoUser.username}`;
export const PROFILE_PUBLIC_URL = `https://getfilary.com${PROFILE_PATH}`;

/** URL de la page web publique (Next) — aperçu après scan. */
export function getPublicProfilePreviewUrl() {
  if (!__DEV__) return PROFILE_PUBLIC_URL;
  // Next local (landing) — pas le serveur Expo :8081
  return `http://localhost:3000${PROFILE_PATH}`;
}

/**
 * Ouvre la page profil dans le vrai navigateur.
 * Sur Expo web, éviter Linking (Expo Router intercepte et casse sur /u/…).
 */
export async function openPublicProfilePreview() {
  const url = getPublicProfilePreviewUrl();

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }

  const can = await Linking.canOpenURL(url);
  if (can) {
    await Linking.openURL(url);
    return;
  }
  await Linking.openURL(url);
}
