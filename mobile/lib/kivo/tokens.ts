import { kivoPalette } from './colors';

export const kivoSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const kivoRadii = {
  sm: 10,
  /** Cards panel — 14px */
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const kivoTypography = {
  logo: {
    fontFamily: 'Sohne-Leicht',
    fontSize: 15,
    letterSpacing: -0.2,
    color: kivoPalette.black,
  },
  body: {
    fontFamily: 'Sohne-Buch',
    fontSize: 15,
    lineHeight: 22,
  },
  label: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 13,
    letterSpacing: 0.1,
  },
} as const;
