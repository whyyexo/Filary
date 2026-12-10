import { kivoPalette } from './colors';

export type KivoSemanticColors = {
  background: string;
  surface: string;
  elevated: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  accent: string;
  icon: string;
  success: string;
  growth: string;
  danger: string;
  darkGrey: string;
  buttonSecondary: string;
  buttonPrimary: string;
  buttonPrimaryText: string;
  pill: string;
  hover: string;
};

/** Thème clair — tokens panel (`data-panel-theme="light"`). */
export const kivoLightSemantic: KivoSemanticColors = {
  background: '#FFFFFF',
  surface: '#F7F7F5',
  elevated: '#FFFFFF',
  text: kivoPalette.black,
  textSecondary: kivoPalette.grey,
  textMuted: '#6F6C66',
  border: kivoPalette.lightGrey,
  accent: kivoPalette.black,
  icon: kivoPalette.black,
  success: kivoPalette.growth,
  growth: kivoPalette.growth,
  danger: kivoPalette.danger,
  darkGrey: '#3A3A3A',
  buttonSecondary: '#F1EFEB',
  buttonPrimary: kivoPalette.black,
  buttonPrimaryText: kivoPalette.white,
  pill: 'rgba(10, 10, 10, 0.06)',
  hover: '#EFEDE6',
};

/** Thème sombre — tokens panel (`data-panel-theme="dark"`). */
export const kivoDarkSemantic: KivoSemanticColors = {
  background: kivoPalette.night,
  surface: kivoPalette.nightCard,
  elevated: kivoPalette.nightElevated,
  text: kivoPalette.white,
  textSecondary: kivoPalette.mutedDark,
  textMuted: 'rgba(255, 255, 255, 0.38)',
  border: 'rgba(255, 255, 255, 0.08)',
  accent: '#F0D090',
  icon: kivoPalette.white,
  success: kivoPalette.growth,
  growth: kivoPalette.growth,
  danger: kivoPalette.danger,
  darkGrey: kivoPalette.nightCard,
  buttonSecondary: 'rgba(255, 255, 255, 0.08)',
  buttonPrimary: kivoPalette.white,
  buttonPrimaryText: kivoPalette.black,
  pill: 'rgba(255, 255, 255, 0.08)',
  hover: '#232B39',
};
