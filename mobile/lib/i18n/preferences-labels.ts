import type { LocaleCode } from '@/lib/i18n/translations';

type PreferencesCopy = {
  back: string;
  title: string;
  sections: {
    appearance: string;
    general: string;
    privacy: string;
  };
  rows: {
    theme: string;
    themeSubtitle: string;
    light: string;
    dark: string;
    language: string;
    languageValue: string;
    currency: string;
    currencyValue: string;
    haptics: string;
    hapticsSubtitle: string;
    reduceMotion: string;
    reduceMotionSubtitle: string;
  };
};

const EN: PreferencesCopy = {
  back: 'Profile',
  title: 'Preferences',
  sections: {
    appearance: 'Appearance',
    general: 'General',
    privacy: 'Privacy',
  },
  rows: {
    theme: 'Theme',
    themeSubtitle: 'Light or dark interface',
    light: 'Light',
    dark: 'Dark',
    language: 'Language',
    languageValue: 'System',
    currency: 'Display currency',
    currencyValue: 'CAD',
    haptics: 'Haptic feedback',
    hapticsSubtitle: 'Vibration on key actions',
    reduceMotion: 'Reduce motion',
    reduceMotionSubtitle: 'Fewer interface animations',
  },
};

const FR: PreferencesCopy = {
  back: 'Profil',
  title: 'Préférences',
  sections: {
    appearance: 'Apparence',
    general: 'Général',
    privacy: 'Confidentialité',
  },
  rows: {
    theme: 'Thème',
    themeSubtitle: 'Interface claire ou sombre',
    light: 'Clair',
    dark: 'Sombre',
    language: 'Langue',
    languageValue: 'Système',
    currency: 'Devise d\'affichage',
    currencyValue: 'CAD',
    haptics: 'Retour haptique',
    hapticsSubtitle: 'Vibrations sur les actions clés',
    reduceMotion: 'Réduire les animations',
    reduceMotionSubtitle: 'Moins d\'animations dans l\'interface',
  },
};

export function getPreferencesCopy(locale: LocaleCode): PreferencesCopy {
  return locale === 'fr' ? FR : EN;
}
