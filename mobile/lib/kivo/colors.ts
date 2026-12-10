/** Palette de base Filary — alignée panel web. */
export const kivoPalette = {
  black: '#141414',
  white: '#FFFFFF',
  offWhite: '#F7F7F5',
  /** Dark page bg panel */
  night: '#0A0E14',
  /** Dark card panel */
  nightCard: '#161B22',
  /** Dark elevated panel */
  nightElevated: '#1C222D',
  grey: '#6F6C66',
  mutedDark: '#8A94A6',
  lightGrey: '#E6E2D8',
  /** Liens / accent — jamais sur boutons primaires */
  accent: '#E8C56A',
  accentHover: '#C6A03A',
  growth: '#1C8A5C',
  danger: '#C1443A',
} as const;

export type KivoPaletteColor = keyof typeof kivoPalette;
